export function download(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

// The byte order mark makes Excel read the file as UTF-8.
export const downloadCsv = (text: string, fileName: string) =>
  download(
    new Blob(['\uFEFF', text], { type: 'text/csv;charset=utf-8' }),
    fileName,
  )
