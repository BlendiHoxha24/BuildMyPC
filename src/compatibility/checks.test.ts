import { expect, test } from 'vitest'
import { TRACES } from '@/components/home/boardLayout'
import { checksFor, COMPATIBILITY_CHECKS } from '@/compatibility/checks'

test('checksFor finds a part on either side of a check', () => {
  expect(checksFor('case')).toEqual([
    { id: 'formFactor', otherPart: 'motherboard' },
    { id: 'gpuClearance', otherPart: 'gpu' },
    { id: 'coolerClearance', otherPart: 'cooler' },
  ])
})

test('the homepage board draws exactly the pairs that are checked', () => {
  const pairs = (items: readonly { parts: readonly string[] }[]) =>
    new Set(items.map(({ parts }) => [...parts].sort().join('+')))
  expect(pairs(TRACES)).toEqual(pairs(COMPATIBILITY_CHECKS))
})
