export type IssueCode =
  | 'malformed'
  | 'invalid'
  | 'required'
  | 'duplicate'
  | 'conflict'
  | 'unmatched'
  | 'ambiguous'
  | 'wrongSite'

export interface ImportIssue {
  code: IssueCode
  column?: string
  value?: string
}

export interface ImportRow<T> {
  row: number
  label: string
  /** Rejected rows are reported and never imported. */
  status: 'new' | 'update' | 'unchanged' | 'rejected'
  issues: ImportIssue[]
  item?: T
}

export interface ImportPreview<T> {
  /** Required columns the file does not have; nothing can be imported then. */
  missingColumns: string[]
  /** Columns that will be ignored, so that typos are noticed. */
  unknownColumns: string[]
  rows: ImportRow<T>[]
}

export function acceptedItems<T>({ rows }: ImportPreview<T>): T[] {
  return rows.flatMap(({ status, item }) =>
    item && (status === 'new' || status === 'update') ? [item] : [],
  )
}
