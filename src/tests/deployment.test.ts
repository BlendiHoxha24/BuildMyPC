import { expect, test } from 'vitest'
import netlify from '../../netlify.toml?raw'
import vercel from '../../vercel.json'

test('both hosts send the same headers', () => {
  for (const { key, value } of vercel.headers.flatMap((rule) => rule.headers)) {
    expect(netlify).toContain(`${key} = "${value}"`)
  }
})
