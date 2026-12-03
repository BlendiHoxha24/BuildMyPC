import type { Verdict } from '@/compatibility/types'
import type { Messages } from '@/i18n/en'
import type { ComponentCategory } from '@/types/component'

/** Turns a check's verdict into a sentence. */
export function explain(
  { reason, values, missing }: Verdict,
  {
    parts,
    reasons,
    specs,
    missingSpec,
  }: Pick<Messages, 'parts' | 'reasons' | 'specs' | 'missingSpec'>,
): string {
  const facts: Verdict['values'] = {
    ...values,
    missing: missing
      .map((ref) => {
        const part = parts[ref.split('.')[0] as ComponentCategory]
        return missingSpec(part, specs[ref])
      })
      .join(', '),
  }
  return reasons[reason].replace(/\{(\w+)\}/g, (placeholder, key: string) =>
    String(facts[key] ?? placeholder),
  )
}
