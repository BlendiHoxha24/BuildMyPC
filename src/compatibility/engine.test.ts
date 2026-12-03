import { expect, test } from 'vitest'
import { CHECK_IDS } from '@/compatibility/checks'
import { checkBuild, worstStatus } from '@/compatibility/engine'
import { COMPONENT_CATEGORIES } from '@/types/component'

test('an empty build has no results', () => {
  expect(checkBuild({})).toEqual([])
  expect(worstStatus([])).toBeUndefined()
})

test('parts without any specifications are never called compatible', () => {
  const blank = Object.fromEntries(COMPONENT_CATEGORIES.map((c) => [c, {}]))
  const results = checkBuild(blank)
  expect(results.map((result) => result.id)).toEqual(CHECK_IDS)
  expect(new Set(results.map((result) => result.status))).toEqual(
    new Set(['needs-verification']),
  )
})

test('worstStatus reports the most serious result for the given parts', () => {
  const results = checkBuild({
    cpu: { socket: 'AM5' },
    motherboard: { socket: 'AM4', memoryType: 'DDR5' },
    ram: { memoryType: 'DDR5', modules: 2 },
  })
  expect(worstStatus(results)).toBe('incompatible')
  expect(worstStatus(results, 'ram', 'motherboard')).toBe('needs-verification')
  expect(worstStatus(results, 'gpu')).toBeUndefined()
})
