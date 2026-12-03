import type { Product } from '@/catalogue/schemas'
import type { SpecRef, Specs } from '@/catalogue/specs'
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
]

function format(key: string, value: unknown): string | undefined {
  if (Array.isArray(value)) return value.join(', ')
  if (typeof value !== 'string' && typeof value !== 'number') return undefined
  const unit = UNITS.find(([pattern]) => pattern.test(key))?.[1] ?? ''
  return `${value}${unit}`
}

export interface PartSpec {
  ref: SpecRef
  /** Undefined when the manufacturer's value is not known. */
  value: string | undefined
}

export function highlightedSpecs({ category, specs }: Product): PartSpec[] {
  const values: Record<string, unknown> = specs
  return HIGHLIGHTS[category].map((key) => ({
    ref: `${category}.${key}` as SpecRef,
    value: format(key, values[key]),
  }))
}
