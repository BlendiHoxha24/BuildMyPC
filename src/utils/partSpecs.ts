import type { Product } from '@/catalogue/schemas'
import { specFields, specToText } from '@/catalogue/specText'
import type { SpecRef, Specs } from '@/catalogue/specs'
import type { Messages } from '@/i18n/en'
import type { ComponentCategory } from '@/types/component'

/** The specifications worth showing in a list of options. */
const HIGHLIGHTS: {
  [C in ComponentCategory]: readonly (keyof Specs[C] & string)[]
} = {
  cpu: ['socket', 'tdpW', 'memoryTypes'],
  motherboard: ['socket', 'memoryType', 'formFactor'],
  ram: ['memoryType', 'capacityGb', 'modules'],
  gpu: ['lengthMm', 'powerW'],
  storage: ['interface', 'capacityGb'],
  psu: ['wattageW', 'formFactor'],
  case: ['maxGpuLengthMm', 'maxCoolerHeightMm'],
  cooler: ['heightMm', 'maxTdpW'],
}

// Spec names end in their unit, for example "lengthMm".
const UNITS: readonly (readonly [RegExp, string])[] = [
  [/W$/, ' W'],
  [/Mm$/, ' mm'],
  [/Gb$/, ' GB'],
  [/Mts$/, ' MT/s'],
]

type Words = Pick<Messages, 'catalogue' | 'specValues'>

function formatItem(item: unknown): string {
  if (typeof item !== 'object' || item === null) return String(item)
  const { series, minBios } = item as { series: string; minBios?: string }
  return minBios ? `${series} (BIOS ${minBios}+)` : series
}

function format(key: string, value: unknown, words: Words): string | undefined {
  const { yes, no, none } = words.catalogue
  const labels: Record<string, string> = words.specValues
  const unit = UNITS.find(([pattern]) => pattern.test(key))?.[1] ?? ''
  if (value === undefined) return undefined
  if (typeof value === 'boolean') return value ? yes : no
  if (Array.isArray(value)) {
    return value.map((item) => `${formatItem(item)}${unit}`).join(', ') || none
  }
  if (typeof value === 'object' && value !== null) {
    const counts = Object.entries(value).filter(([, count]) => count !== 0)
    return (
      counts
        .map(([name, count]) => `${count} × ${labels[name] ?? name}`)
        .join(', ') || none
    )
  }
  const text = specToText(value)
  return `${labels[text] ?? text}${unit}`
}

export interface PartSpec {
  ref: SpecRef
  /** Undefined when the manufacturer's value is not known. */
  value: string | undefined
}

function describe({ category, specs }: Product, keys: string[], words: Words) {
  const values: Record<string, unknown> = specs
  return keys.map((key): PartSpec => ({
    ref: `${category}.${key}` as SpecRef,
    value: format(key, values[key], words),
  }))
}

export const highlightedSpecs = (product: Product, words: Words) =>
  describe(product, [...HIGHLIGHTS[product.category]], words)

export const allSpecs = (product: Product, words: Words) =>
  describe(
    product,
    specFields(product.category).map(({ key }) => key),
    words,
  )
