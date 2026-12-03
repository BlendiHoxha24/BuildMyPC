import { worstStatus, type CheckResult } from '@/compatibility/engine'
import { COMPATIBILITY_STATUSES } from '@/compatibility/types'
import { StatusIcon } from '@/components/ui/StatusIcon'
import { useLocale } from '@/hooks/useLocale'
import { explain } from '@/utils/explain'

export function CompatibilityReport({ results }: { results: CheckResult[] }) {
  const { messages } = useLocale()
  const { builder, checks, statuses } = messages
  const groups = COMPATIBILITY_STATUSES.map((status) => ({
    status,
    results: results.filter((result) => result.status === status),
  })).filter((group) => group.results.length > 0)

  return (
    <section aria-labelledby="report-heading">
      <h2 id="report-heading" className="text-2xl font-bold tracking-tight">
        {builder.reportHeading}
      </h2>
      <p aria-live="polite" className="mt-2 text-ink-soft">
        {worstStatus(results)
          ? groups
              .map(
                (group) => `${statuses[group.status]}: ${group.results.length}`,
              )
              .join(', ')
          : builder.reportEmpty}
      </p>
      {groups.map((group) => (
        <div key={group.status} className="mt-6">
          <h3 className="flex items-center gap-2 font-semibold">
            <StatusIcon status={group.status} />
            {statuses[group.status]}
          </h3>
          <ul className="mt-1 pl-7 text-sm">
            {group.results.map((result) => (
              <li key={result.id} className="py-1.5">
                <span className="font-medium">{checks[result.id]}</span>
                <span className="block text-ink-soft">
                  {explain(result, messages)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="mt-6 text-sm text-ink-soft">{builder.reportNote}</p>
    </section>
  )
}
