import { expect, test } from 'vitest'
import { requirementsSchema } from '@/types/requirements'

const valid = {
  budget: '1200',
  usage: 'gaming',
  cpuPlatform: 'any',
  gpuBrand: 'NVIDIA',
  priority: 'balanced',
  software: '  Blender ',
  notes: '',
}

test('accepts complete answers and cleans them up', () => {
  expect(requirementsSchema.parse(valid)).toEqual({
    ...valid,
    budget: 1200,
    software: 'Blender',
  })
})

test.each(['', '99', '50001', '-500', '1e3', '1,200', '1200.50', 'abc'])(
  'rejects the budget "%s"',
  (budget) => {
    expect(requirementsSchema.safeParse({ ...valid, budget }).success).toBe(
      false,
    )
  },
)

test.each([
  ['usage', undefined],
  ['usage', 'mining'],
  ['cpuPlatform', 'VIA'],
  ['gpuBrand', ''],
  ['priority', 'cheap'],
  ['notes', 'x'.repeat(501)],
])('rejects %s = %s', (field, value) => {
  const result = requirementsSchema.safeParse({ ...valid, [field]: value })
  expect(result.error?.issues[0]?.path).toEqual([field])
})
