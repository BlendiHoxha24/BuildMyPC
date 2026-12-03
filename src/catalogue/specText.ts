import { z } from 'zod'
import { specSchemas, type SpecRef, type Specs } from '@/catalogue/specs'
import type { ComponentCategory } from '@/types/component'

// Specifications as plain text, for CSV cells and form fields:
//   lists       "AM4; AM5"
//   yes/no      "yes"
//   counts      "M.2 NVMe=2; SATA=4"
//   CPU support "Ryzen 7000; Ryzen 9000@2.0" (series@minimum BIOS)

const SEPARATOR = ';'

function unwrap(schema: z.ZodType): z.ZodType {
  return schema instanceof z.ZodOptional
    ? unwrap(schema.unwrap() as z.ZodType)
    : schema
}

function schemaOf(category: ComponentCategory, key: string): z.ZodType {
  const shape = specSchemas[category].shape as Record<string, z.ZodType>
  const schema = shape[key]
  if (!schema) throw new Error(`Unknown specification ${category}.${key}`)
  return unwrap(schema)
}

export interface SpecField {
  key: string
  ref: SpecRef
  /** Allowed values, when there is a fixed list. */
  options: string[]
  /** Accepts several values separated by semicolons. */
  isList: boolean
}

export function specFields(category: ComponentCategory): SpecField[] {
  return Object.keys(specSchemas[category].shape).map((key) => {
    const schema = schemaOf(category, key)
    const item =
      schema instanceof z.ZodArray ? (schema.element as z.ZodType) : schema
    return {
      key,
      ref: `${category}.${key}` as SpecRef,
      options: item instanceof z.ZodEnum ? item.options.map(String) : [],
      isList: !(
        schema instanceof z.ZodEnum ||
        schema instanceof z.ZodNumber ||
        schema instanceof z.ZodBoolean
      ),
    }
  })
}

export function specToText(value: unknown): string {
  if (value === undefined || value === null) return ''
  if (typeof value === 'boolean') return value ? 'yes' : 'no'
  if (Array.isArray(value)) {
    return value
      .map((item: unknown) => {
        if (typeof item !== 'object' || item === null) return String(item)
        const { series, minBios } = item as { series: string; minBios?: string }
        return minBios ? `${series}@${minBios}` : series
      })
      .join(`${SEPARATOR} `)
  }
  if (typeof value === 'object') {
    return Object.entries(value)
      .map(([key, count]) => `${key}=${count}`)
      .join(`${SEPARATOR} `)
  }
  return typeof value === 'string' ? value : JSON.stringify(value)
}

const toNumber = (text: string) => (/^\d+(\.\d+)?$/.test(text) ? +text : text)

/** Invalid text comes back unconverted, so that the schema rejects it. */
function textToSpec(schema: z.ZodType, text: string): unknown {
  if (schema instanceof z.ZodNumber) return toNumber(text)
  if (schema instanceof z.ZodBoolean) {
    return { yes: true, no: false }[text.toLowerCase()] ?? text
  }
  if (schema instanceof z.ZodEnum) return text

  // "none" records that there are none, as opposed to leaving a cell empty.
  const parts =
    text.toLowerCase() === 'none'
      ? []
      : text.split(SEPARATOR).map((part) => part.trim())
  if (schema instanceof z.ZodArray) {
    const element = schema.element as z.ZodType
    return parts.map((part) => {
      if (!(element instanceof z.ZodObject)) return textToSpec(element, part)
      const [series, minBios] = part.split('@')
      return minBios ? { series, minBios } : { series }
    })
  }
  return Object.fromEntries(
    parts.map((part) => {
      const [key = '', count = ''] = part.split('=')
      return [key.trim(), toNumber(count.trim())]
    }),
  )
}

export interface SpecIssue {
  key: string
  text: string
}

/** Reads the specifications found in `texts`; blank ones are left unknown. */
export function parseSpecs<C extends ComponentCategory>(
  category: C,
  texts: Record<string, string | undefined>,
): { specs: Specs[C]; issues: SpecIssue[] } {
  const specs: Record<string, unknown> = {}
  const issues: SpecIssue[] = []
  for (const key of Object.keys(specSchemas[category].shape)) {
    const text = texts[key]?.trim()
    if (!text) continue
    const schema = schemaOf(category, key)
    const result = schema.safeParse(textToSpec(schema, text))
    if (result.success) specs[key] = result.data
    else issues.push({ key, text })
  }
  return { specs: specs, issues }
}
