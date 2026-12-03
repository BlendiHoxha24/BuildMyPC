import type { ComponentCategory } from '@/types/component'

/**
 * The checks the compatibility engine will run, and the two parts each one
 * compares. This is the rule inventory only; evaluation arrives with the engine.
 */
export const COMPATIBILITY_CHECKS = [
  { id: 'cpuSocket', parts: ['cpu', 'motherboard'] },
  { id: 'cpuChipset', parts: ['cpu', 'motherboard'] },
  { id: 'ramGeneration', parts: ['ram', 'motherboard'] },
  { id: 'storageInterface', parts: ['storage', 'motherboard'] },
  { id: 'formFactor', parts: ['motherboard', 'case'] },
  { id: 'gpuClearance', parts: ['gpu', 'case'] },
  { id: 'coolerClearance', parts: ['cooler', 'case'] },
  { id: 'gpuPower', parts: ['psu', 'gpu'] },
  { id: 'cpuPower', parts: ['psu', 'cpu'] },
] as const satisfies readonly {
  id: string
  parts: readonly [ComponentCategory, ComponentCategory]
}[]

export type CompatibilityCheck = (typeof COMPATIBILITY_CHECKS)[number]
export type CompatibilityCheckId = CompatibilityCheck['id']

export interface RelatedCheck {
  id: CompatibilityCheckId
  otherPart: ComponentCategory
}

/** Every check involving `part`, paired with the part it is compared against. */
export function checksFor(part: ComponentCategory): RelatedCheck[] {
  return COMPATIBILITY_CHECKS.flatMap<RelatedCheck>(({ id, parts: [a, b] }) => {
    if (a === part) return [{ id, otherPart: b }]
    if (b === part) return [{ id, otherPart: a }]
    return []
  })
}
