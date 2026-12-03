import { writeCsv } from '@/import/csv'
import type { ImportIssue, ImportPreview, ImportRow } from '@/import/types'
import type { Messages } from '@/i18n/en'

type Words = Pick<Messages, 'admin'>

export const describeIssue = (
  { code, column = '', value = '' }: ImportIssue,
  { admin }: Words,
) =>
  admin.issues[code].replace('{column}', column).replace('{value}', () => value)

export const describeRow = (row: ImportRow<unknown>, words: Words) =>
  row.issues.map((issue) => describeIssue(issue, words)).join(' ')

export const rejectedRows = (preview: ImportPreview<unknown>) =>
  preview.rows.filter(({ status }) => status === 'rejected')

/** The rejected rows as a file, for whoever has to correct them. */
export const issuesToCsv = (preview: ImportPreview<unknown>, words: Words) =>
  writeCsv(
    [words.admin.row, words.admin.item, words.admin.issueNote],
    rejectedRows(preview).map((row) => [
      String(row.row),
      row.label,
      describeRow(row, words),
    ]),
  )
