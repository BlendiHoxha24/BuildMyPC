import { secondaryButton } from '@/components/ui/buttonStyles'
import { useLocale } from '@/hooks/useLocale'
import { describeRow, issuesToCsv, rejectedRows } from '@/import/report'
import type { ImportPreview } from '@/import/types'
import { downloadCsv } from '@/utils/download'

const SHOWN = 200

export function ImportPreviewTable({
  preview,
}: {
  preview: ImportPreview<unknown>
}) {
  const { messages } = useLocale()
  const { admin } = messages
  const { rows, missingColumns, unknownColumns } = preview
  const rejected = rejectedRows(preview)
  const ordered = [
    ...rejected,
    ...rows.filter(({ status }) => status !== 'rejected'),
  ]
  return (
    <div>
      {missingColumns.length > 0 && (
        <p role="alert" className="font-medium text-incompatible">
          {admin.missingColumns(missingColumns.join(', '))}
        </p>
      )}
      {unknownColumns.length > 0 && (
        <p className="font-medium text-verify">
          {admin.unknownColumns(unknownColumns.join(', '))}
        </p>
      )}
      <ul className="my-4 flex flex-wrap gap-x-6 gap-y-1 font-medium">
        {(['new', 'update', 'unchanged', 'rejected'] as const).map((status) => (
          <li key={status}>
            {admin.rowStatuses[status]}:{' '}
            {rows.filter((row) => row.status === status).length}
          </li>
        ))}
      </ul>
      {rejected.length > 0 && (
        <button
          type="button"
          className={secondaryButton}
          onClick={() =>
            downloadCsv(issuesToCsv(preview, messages), 'rejected-rows.csv')
          }
        >
          {admin.downloadIssues}
        </button>
      )}
      {rows.length > SHOWN && (
        <p className="mt-4">{admin.shownOf(SHOWN, rows.length)}</p>
      )}
      {rows.length > 0 && (
        <table className="mt-4 w-full text-left text-sm">
          <thead>
            <tr className="border-b-2 border-ink">
              {[admin.row, admin.item, admin.result].map((head) => (
                <th key={head} scope="col" className="py-2 pr-4 font-semibold">
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ordered.slice(0, SHOWN).map((row) => (
              <tr key={row.row} className="border-b border-edge align-top">
                <td className="py-2 pr-4 tabular-nums">{row.row}</td>
                <td className="py-2 pr-4 break-words">{row.label}</td>
                <td className="py-2 break-words">
                  <span
                    className={`font-medium ${row.status === 'rejected' ? 'text-incompatible' : ''}`}
                  >
                    {admin.rowStatuses[row.status]}
                  </span>
                  {row.issues.length > 0 && (
                    <span className="block">{describeRow(row, messages)}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
