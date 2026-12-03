import Papa from 'papaparse'

export const MAX_FILE_BYTES = 5 * 1024 * 1024
export const MAX_ROWS = 10_000

export interface CsvRow {
  /** Line in the spreadsheet; the header is row 1. */
  row: number
  values: Record<string, string>
  /** The row has more or fewer cells than the header. */
  isMalformed: boolean
}

export interface CsvTable {
  columns: string[]
  rows: CsvRow[]
}

export function readCsv(text: string): CsvTable {
  const { data } = Papa.parse<string[]>(text, { skipEmptyLines: false })
  const columns = (data[0] ?? []).map((header) => header.trim())
  const rows = data.slice(1).flatMap((cells, index) => {
    if (cells.every((cell) => !cell.trim())) return []
    const values = Object.fromEntries(
      columns.map((column, i) => [column, (cells[i] ?? '').trim()]),
    )
    return [
      { row: index + 2, values, isMalformed: cells.length !== columns.length },
    ]
  })
  return { columns, rows }
}

/** Cells a spreadsheet would run as a formula are neutralised. */
export function writeCsv(columns: string[], rows: string[][]): string {
  return Papa.unparse([columns, ...rows], { escapeFormulae: true })
}
