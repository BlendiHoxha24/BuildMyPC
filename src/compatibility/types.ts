import type { SpecRef, Specs } from '@/catalogue/specs'
import type { ComponentCategory } from '@/types/component'

/** Ordered from worst to best. */
export const COMPATIBILITY_STATUSES = [
  'incompatible',
  'needs-verification',
  'compatible',
] as const

export type CompatibilityStatus = (typeof COMPATIBILITY_STATUSES)[number]

/** Why a check ended as it did. The wording for each lives in i18n. */
export type ReasonCode =
  | 'missingSpecs'
  | 'socketMatch'
  | 'socketMismatch'
  | 'cpuListed'
  | 'cpuNeedsBios'
  | 'cpuNotListed'
  | 'chipsetOnly'
  | 'chipsetUnsupported'
  | 'ramTypeMatch'
  | 'ramTypeMismatch'
  | 'ramFits'
  | 'ramTooManyModules'
  | 'ramTooLarge'
  | 'cpuRamSupported'
  | 'cpuRamUnsupported'
  | 'storageSupported'
  | 'storageUnsupported'
  | 'boardFits'
  | 'boardDoesNotFit'
  | 'gpuFits'
  | 'gpuTooLong'
  | 'gpuThicknessFits'
  | 'gpuTooThick'
  | 'coolerFits'
  | 'coolerTooTall'
  | 'radiatorFits'
  | 'radiatorUnsupported'
  | 'coolerMounts'
  | 'coolerDoesNotMount'
  | 'coolerSufficient'
  | 'coolerInsufficient'
  | 'psuSufficient'
  | 'psuLowHeadroom'
  | 'psuInsufficient'
  | 'connectorsPresent'
  | 'connectorsNeedAdapter'
  | 'connectorsShort'
  | 'psuFits'
  | 'psuDoesNotFit'

export interface Verdict {
  status: CompatibilityStatus
  reason: ReasonCode
  /** Facts to insert into the explanation. */
  values: Record<string, string | number>
  /** Specifications that were needed but unknown. */
  missing: SpecRef[]
}

/** Specifications of the parts chosen so far. */
export type BuildSpecs = { [C in ComponentCategory]?: Specs[C] }

export interface Check {
  /** The first part is compared against each of the others. */
  parts: readonly ComponentCategory[]
  /** Returns null while the parts it needs have not been chosen. */
  evaluate: (build: BuildSpecs) => Verdict | null
}
