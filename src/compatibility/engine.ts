import {
  CHECK_IDS,
  CHECKS,
  type CompatibilityCheckId,
} from '@/compatibility/checks'
import {
  COMPATIBILITY_STATUSES,
  type BuildSpecs,
  type CompatibilityStatus,
  type Verdict,
} from '@/compatibility/types'
import type { ComponentCategory } from '@/types/component'

export interface CheckResult extends Verdict {
  id: CompatibilityCheckId
  parts: readonly ComponentCategory[]
}

/** Runs every check whose parts have been chosen. */
export function checkBuild(build: BuildSpecs): CheckResult[] {
  return CHECK_IDS.flatMap((id) => {
    const verdict = CHECKS[id].evaluate(build)
    return verdict ? [{ id, parts: CHECKS[id].parts, ...verdict }] : []
  })
}

/** The most serious status among the results that involve all given parts. */
export function worstStatus(
  results: readonly CheckResult[],
  ...parts: readonly ComponentCategory[]
): CompatibilityStatus | undefined {
  const relevant = results.filter((result) =>
    parts.every((part) => result.parts.includes(part)),
  )
  return COMPATIBILITY_STATUSES.find((status) =>
    relevant.some((result) => result.status === status),
  )
}
