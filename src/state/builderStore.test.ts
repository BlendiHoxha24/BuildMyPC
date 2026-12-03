import { beforeEach, expect, test } from 'vitest'
import type { Product } from '@/catalogue/schemas'
import { useBuilderStore } from '@/state/builderStore'
import {
  getCompatibility,
  getRemaining,
  getTotal,
  previewPart,
} from '@/state/selection'

const base = { brand: 'Test', status: 'approved', isDemo: false } as const
const cpu: Product = {
  ...base,
  id: 'cpu-am5',
  name: 'CPU',
  category: 'cpu',
  specs: { socket: 'AM5' },
}
const otherCpu: Product = { ...cpu, id: 'cpu-am4', specs: { socket: 'AM4' } }
const board: Product = {
  ...base,
  id: 'board',
  name: 'Board',
  category: 'motherboard',
  specs: { socket: 'AM5' },
}

const store = useBuilderStore.getState
beforeEach(() => store().reset())

test('stores budget, usage and preferences', () => {
  const preferences = {
    cpuPlatform: 'AMD',
    gpuBrand: 'any',
    priority: 'performance',
    software: 'Blender',
    notes: '',
  } as const
  store().setBudget(1200)
  store().setUsage('gaming')
  store().setPreferences(preferences)
  expect(store()).toMatchObject({ budget: 1200, usage: 'gaming', preferences })
})

test('selects, replaces and removes a part', () => {
  store().selectPart(cpu, 200)
  store().selectPart(otherCpu, 150)
  expect(store().selection).toEqual({ cpu: { product: otherCpu, price: 150 } })
  store().removePart('cpu')
  expect(store().selection).toEqual({})
})

test('total and remaining follow the selection, to the cent', () => {
  expect(getRemaining(store())).toBeNull()
  store().setBudget(100)
  store().selectPart(cpu, 0.1)
  store().selectPart(board, 0.2)
  expect(getTotal(store())).toBe(0.3)
  expect(getRemaining(store())).toBe(99.7)
  store().selectPart(board, 150)
  expect(getRemaining(store())).toBe(-50.1)
})

test('a part without a price adds nothing to the total', () => {
  store().selectPart(cpu)
  store().selectPart(board, 140)
  expect(getTotal(store())).toBe(140)
})

test('compatibility follows the selection', () => {
  const socketStatus = () =>
    getCompatibility(store()).find(({ id }) => id === 'cpuSocket')?.status
  store().selectPart(board)
  expect(socketStatus()).toBeUndefined()
  store().selectPart(cpu)
  expect(socketStatus()).toBe('compatible')
  store().selectPart(otherCpu)
  expect(socketStatus()).toBe('incompatible')
})

test('previewing a part does not select it', () => {
  store().selectPart(board)
  const preview = previewPart(store().selection, otherCpu)
  expect(preview[0]).toMatchObject({ id: 'cpuSocket', status: 'incompatible' })
  expect(store().selection.cpu).toBeUndefined()
})

test('reset clears everything', () => {
  store().setBudget(1200)
  store().setUsage('office')
  store().selectPart(cpu, 200)
  store().reset()
  expect(store()).toMatchObject({ budget: null, usage: null, selection: {} })
})
