import type { SpecRef, Specs } from '@/catalogue/specs'
import type {
  BuildSpecs,
  Check,
  ReasonCode,
  Verdict,
} from '@/compatibility/types'
import type { ComponentCategory } from '@/types/component'

const verdict =
  (status: Verdict['status']) =>
  (reason: ReasonCode, values: Verdict['values'] = {}): Verdict => ({
    status,
    reason,
    values,
    missing: [],
  })

export const compatible = verdict('compatible')
export const incompatible = verdict('incompatible')
export const needsVerification = verdict('needs-verification')

/** "Needs verification", naming whichever of the given specs are undefined. */
export function missingSpecs(
  specs: Partial<Record<SpecRef, unknown>>,
): Verdict {
  const missing = (Object.keys(specs) as SpecRef[]).filter(
    (ref) => specs[ref] === undefined,
  )
  return { ...needsVerification('missingSpecs'), missing }
}

/** A check that runs once all of its parts have been chosen. */
export function defineCheck<const P extends readonly ComponentCategory[]>(
  parts: P,
  evaluate: (build: { [C in P[number]]: Specs[C] }) => Verdict,
): Check {
  return {
    parts,
    evaluate: (build: BuildSpecs) =>
      parts.every((part) => build[part] !== undefined)
        ? evaluate(build as { [C in P[number]]: Specs[C] })
        : null,
  }
}
