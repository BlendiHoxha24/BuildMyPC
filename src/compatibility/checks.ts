import { coolerCapacity, coolerSocket } from '@/compatibility/rules/cooling'
import {
  coolerClearance,
  formFactor,
  gpuClearance,
  gpuThickness,
  psuFormFactor,
} from '@/compatibility/rules/fit'
import {
  cpuMemory,
  ramCapacity,
  ramGeneration,
} from '@/compatibility/rules/memory'
import {
  cpuSocket,
  cpuSupport,
  storageInterface,
} from '@/compatibility/rules/platform'
import { gpuConnectors, psuWattage } from '@/compatibility/rules/power'
import type { Check } from '@/compatibility/types'
import type { ComponentCategory } from '@/types/component'

/** Every compatibility check the application knows. */
export const CHECKS = {
  cpuSocket,
  cpuSupport,
  ramGeneration,
  ramCapacity,
  cpuMemory,
  storageInterface,
  formFactor,
  gpuClearance,
  gpuThickness,
  coolerClearance,
  coolerSocket,
  coolerCapacity,
  psuWattage,
  gpuConnectors,
  psuFormFactor,
} satisfies Record<string, Check>

export type CompatibilityCheckId = keyof typeof CHECKS
export const CHECK_IDS = Object.keys(CHECKS) as CompatibilityCheckId[]

export interface RelatedCheck {
  id: CompatibilityCheckId
  otherPart: ComponentCategory
}

/** Every check involving `part`, paired with the part it is compared against. */
export function checksFor(part: ComponentCategory): RelatedCheck[] {
  return CHECK_IDS.flatMap((id) => {
    const [first, ...others] = CHECKS[id].parts
    if (first === part) return others.map((otherPart) => ({ id, otherPart }))
    return first && others.includes(part) ? [{ id, otherPart: first }] : []
  })
}
