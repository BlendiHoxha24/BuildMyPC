import { useSuspenseQuery } from '@tanstack/react-query'
import { Page } from '@/components/ui/Page'
import { useLocale } from '@/hooks/useLocale'
import { auditLogQuery, importRunsQuery } from '@/services/api/queries'
import { formatDateTime } from '@/utils/formatDate'

export function ActivityPage() {
  const { locale, messages } = useLocale()
  const { admin } = messages
  const { data: runs } = useSuspenseQuery(importRunsQuery)
  const { data: audit } = useSuspenseQuery(auditLogQuery)
  const heading = 'text-2xl font-bold tracking-tight'
  return (
    <Page title={admin.activity}>
      <section aria-labelledby="runs" className="mt-8">
        <h2 id="runs" className={heading}>
          {admin.runs}
        </h2>
        {runs.length === 0 && <p className="mt-3">{admin.noRuns}</p>}
        <ul className="mt-3">
          {runs.map((run) => (
            <li key={run.id} className="border-b border-edge py-3">
              <p className="font-medium break-words">{run.source}</p>
              <p className="text-ink-soft">
                {formatDateTime(run.createdAt, locale)}.{' '}
                {admin.runResult(run.accepted, run.rejected)}
              </p>
              {run.errors.length > 0 && (
                <details>
                  <summary className="min-h-11 cursor-pointer py-2.5">
                    {admin.issueNote}
                  </summary>
                  <ul className="pb-2 pl-4 text-sm">
                    {run.errors.map((error) => (
                      <li key={error} className="py-0.5 break-words">
                        {error}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="audit" className="mt-12">
        <h2 id="audit" className={heading}>
          {admin.audit}
        </h2>
        {audit.length === 0 && <p className="mt-3">{admin.noAudit}</p>}
        <ul className="mt-3 text-sm">
          {audit.map((entry) => (
            <li
              key={entry.id}
              className="grid gap-x-6 border-b border-edge py-2 sm:grid-cols-[11rem_12rem_1fr]"
            >
              <span>{formatDateTime(entry.createdAt, locale)}</span>
              <span className="font-medium">
                {entry.table}, {entry.action}
              </span>
              <span className="break-words text-ink-soft">
                {entry.rowId}
                {entry.changed.length > 0 && `: ${entry.changed.join(', ')}`}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  )
}
