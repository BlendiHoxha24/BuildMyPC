import { productSchema, type Product } from '@/catalogue/schemas'
import { parseSpecs, specFields, specToText } from '@/catalogue/specText'
import { readCsv, writeCsv, type CsvRow } from '@/import/csv'
import type { ImportIssue, ImportPreview, ImportRow } from '@/import/types'
import type { ComponentCategory } from '@/types/component'

const REQUIRED = ['brand', 'name']
const BASE_COLUMNS = ['id', ...REQUIRED, 'mpn', 'gtin', 'imageUrl', 'sourceUrl']

const columnsFor = (category: ComponentCategory) => [
  ...BASE_COLUMNS,
  ...specFields(category).map(({ key }) => key),
]

/** A CSV of the given products, or an empty template without any. */
export function productsToCsv(
  category: ComponentCategory,
  products: readonly Product[] = [],
): string {
  const columns = columnsFor(category)
  const rows = products
    .filter((product) => product.category === category)
    .map((product) => {
      const values: Record<string, unknown> = { ...product, ...product.specs }
      return columns.map((column) => specToText(values[column]))
    })
  return writeCsv(columns, rows)
}

export function slug(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120)
}

export const normalizeModel = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]/g, '')

/** Whether two records describe the same exact model. Never a fuzzy match. */
export function isSameProduct(
  a: Pick<Product, 'id' | 'gtin' | 'brand' | 'mpn'>,
  b: Pick<Product, 'id' | 'gtin' | 'brand' | 'mpn'>,
): boolean {
  if (a.id === b.id) return true
  if (a.gtin && a.gtin === b.gtin) return true
  return (
    !!a.mpn &&
    !!b.mpn &&
    normalizeModel(a.mpn) === normalizeModel(b.mpn) &&
    normalizeModel(a.brand) === normalizeModel(b.brand)
  )
}

/** Reads a product from text, such as a CSV row or a form. */
export function parseProduct(
  category: ComponentCategory,
  values: CsvRow['values'],
) {
  const cell = (column: string) => values[column] || undefined
  const { specs, issues } = parseSpecs(category, values)
  const result = productSchema.safeParse({
    id: cell('id') ?? slug(`${values.brand} ${values.name}`),
    category,
    brand: values.brand,
    name: values.name,
    mpn: cell('mpn'),
    gtin: cell('gtin'),
    imageUrl: cell('imageUrl'),
    sourceUrl: cell('sourceUrl'),
    specs,
    status: 'approved',
    isDemo: false,
  })
  const problems: ImportIssue[] = issues.map(({ key, text }) => ({
    code: 'invalid',
    column: key,
    value: text,
  }))
  for (const issue of result.error?.issues ?? []) {
    const column = String(issue.path[0])
    problems.push({
      code: values[column] ? 'invalid' : 'required',
      column,
      value: values[column],
    })
  }
  return { product: result.data, problems }
}

export function previewProducts(
  category: ComponentCategory,
  text: string,
  existing: readonly Product[],
): ImportPreview<Product> {
  const table = readCsv(text)
  const known = columnsFor(category)
  const missingColumns = REQUIRED.filter((c) => !table.columns.includes(c))
  const unknownColumns = table.columns.filter((c) => c && !known.includes(c))
  if (missingColumns.length > 0) {
    return { missingColumns, unknownColumns, rows: [] }
  }

  const seen: Product[] = []
  const rows = table.rows.map((csvRow): ImportRow<Product> => {
    const { row, values } = csvRow
    const { product, problems } = parseProduct(category, values)
    const label = values.name ?? ''
    const reject = (issues: ImportIssue[]): ImportRow<Product> => ({
      row,
      label,
      status: 'rejected',
      issues,
    })
    if (csvRow.isMalformed) return reject([{ code: 'malformed' }])
    if (problems.length > 0 || !product) return reject(problems)
    if (seen.some((other) => isSameProduct(other, product))) {
      return reject([{ code: 'duplicate' }])
    }

    const matches = existing.filter((other) => isSameProduct(other, product))
    const [match] = matches
    // Two existing products, or one of another kind, cannot both be this one.
    if (matches.length > 1 || (match && match.category !== category)) {
      return reject([{ code: 'conflict', value: match?.name }])
    }
    seen.push(product)
    if (!match) return { row, label, status: 'new', issues: [], item: product }
    const item = { ...product, id: match.id, status: match.status }
    const isUnchanged =
      productsToCsv(category, [item]) === productsToCsv(category, [match])
    return {
      row,
      label,
      status: isUnchanged ? 'unchanged' : 'update',
      issues: [],
      item,
    }
  })
  return { missingColumns, unknownColumns, rows }
}
