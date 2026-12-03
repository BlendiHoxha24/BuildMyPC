/** Reads "1,299.00", "1.299,00" and "1299" as the same number. */
function numbersIn(text: string): string[] {
  return (text.match(/\d+(?:[.,]\d+)*/g) ?? []).map((match) =>
    match
      .replace(/[.,](?=\d{3}(?!\d))/g, '')
      .replace(',', '.')
      .replace(/\.0+$/, ''),
  )
}

/**
 * Whether every number in an answer appears in what the assistant was given.
 * Prices and specifications that it made up are caught this way.
 */
export function isGrounded(answer: string, sources: readonly string[]) {
  const known = new Set(sources.flatMap(numbersIn))
  return numbersIn(answer).every(
    (number) => known.has(number) || /^\d$/.test(number),
  )
}
