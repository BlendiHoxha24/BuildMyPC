import { expect, test } from 'vitest'
import { checksFor, CHECK_IDS, CHECKS } from '@/compatibility/checks'
import { TRACES } from '@/components/board/boardLayout'

test('checksFor finds a part on either side of a check', () => {
  expect(checksFor('storage')).toEqual([
    { id: 'storageInterface', otherPart: 'motherboard' },
  ])
  expect(checksFor('gpu')).toEqual([
    { id: 'gpuClearance', otherPart: 'case' },
    { id: 'gpuThickness', otherPart: 'case' },
    { id: 'psuWattage', otherPart: 'psu' },
    { id: 'gpuConnectors', otherPart: 'psu' },
  ])
})

test('the board draws exactly the pairs that are checked', () => {
  const key = (...parts: string[]) => parts.sort().join('+')
  const drawn = TRACES.map(({ parts }) => key(...parts))
  const checked = CHECK_IDS.flatMap((id) => {
    const [first, ...others] = CHECKS[id].parts
    return others.map((other) => key(first ?? '', other))
  })
  expect(new Set(drawn)).toEqual(new Set(checked))
})
