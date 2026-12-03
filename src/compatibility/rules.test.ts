import { describe, expect, test } from 'vitest'
import {
  CHECK_IDS,
  CHECKS,
  type CompatibilityCheckId,
} from '@/compatibility/checks'
import {
  COMPATIBILITY_STATUSES,
  type BuildSpecs,
  type CompatibilityStatus,
  type ReasonCode,
} from '@/compatibility/types'
import { en } from '@/i18n/en'
import { explain } from '@/utils/explain'

const OK = 'compatible'
const NO = 'incompatible'
const VERIFY = 'needs-verification'

type Case = [BuildSpecs, CompatibilityStatus, ReasonCode]

const gpuNeeding = (sixPin: number, eightPin: number, twelveVhpwr: number) => ({
  powerConnectors: { sixPin, eightPin, twelveVhpwr },
})
const cpu100 = { maxPowerW: 100 }
const gpu225 = { powerW: 225 } // With cpu100 and the allowance: 400 W load.

const CASES: Record<CompatibilityCheckId, Case[]> = {
  cpuSocket: [
    [
      { cpu: { socket: 'AM5' }, motherboard: { socket: 'AM5' } },
      OK,
      'socketMatch',
    ],
    [
      { cpu: { socket: 'AM5' }, motherboard: { socket: 'AM4' } },
      NO,
      'socketMismatch',
    ],
    [{ cpu: {}, motherboard: { socket: 'AM5' } }, VERIFY, 'missingSpecs'],
    [{ cpu: {}, motherboard: {} }, VERIFY, 'missingSpecs'],
  ],
  cpuSupport: [
    [
      {
        cpu: { series: 'Ryzen 7000' },
        motherboard: { cpuSupport: [{ series: 'Ryzen 7000' }] },
      },
      OK,
      'cpuListed',
    ],
    [
      {
        cpu: { series: 'Ryzen 9000' },
        motherboard: { cpuSupport: [{ series: 'Ryzen 9000', minBios: '2.0' }] },
      },
      VERIFY,
      'cpuNeedsBios',
    ],
    [
      // The board's list outranks a chipset that would otherwise be fine.
      {
        cpu: { series: 'Ryzen 9000', supportedChipsets: ['B650'] },
        motherboard: {
          chipset: 'B650',
          cpuSupport: [{ series: 'Ryzen 7000' }],
        },
      },
      NO,
      'cpuNotListed',
    ],
    [
      {
        cpu: { supportedChipsets: ['B650'] },
        motherboard: { chipset: 'B650' },
      },
      VERIFY,
      'chipsetOnly',
    ],
    [
      {
        cpu: { supportedChipsets: ['B650'] },
        motherboard: { chipset: 'B550' },
      },
      NO,
      'chipsetUnsupported',
    ],
    [
      { cpu: { series: 'Ryzen 7000' }, motherboard: {} },
      VERIFY,
      'missingSpecs',
    ],
  ],
  ramGeneration: [
    [
      { ram: { memoryType: 'DDR5' }, motherboard: { memoryType: 'DDR5' } },
      OK,
      'ramTypeMatch',
    ],
    [
      { ram: { memoryType: 'DDR4' }, motherboard: { memoryType: 'DDR5' } },
      NO,
      'ramTypeMismatch',
    ],
    [{ ram: { memoryType: 'DDR5' }, motherboard: {} }, VERIFY, 'missingSpecs'],
  ],
  ramCapacity: [
    [
      {
        ram: { modules: 2, capacityGb: 64 },
        motherboard: { memorySlots: 2, maxMemoryGb: 64 },
      },
      OK,
      'ramFits',
    ],
    [
      { ram: { modules: 4 }, motherboard: { memorySlots: 2 } },
      NO,
      'ramTooManyModules',
    ],
    [
      { ram: { capacityGb: 128 }, motherboard: { maxMemoryGb: 64 } },
      NO,
      'ramTooLarge',
    ],
    [
      { ram: { modules: 2, capacityGb: 32 }, motherboard: { memorySlots: 2 } },
      VERIFY,
      'missingSpecs',
    ],
  ],
  cpuMemory: [
    [
      { cpu: { memoryTypes: ['DDR4', 'DDR5'] }, ram: { memoryType: 'DDR4' } },
      OK,
      'cpuRamSupported',
    ],
    [
      { cpu: { memoryTypes: ['DDR5'] }, ram: { memoryType: 'DDR4' } },
      NO,
      'cpuRamUnsupported',
    ],
    [{ cpu: {}, ram: { memoryType: 'DDR4' } }, VERIFY, 'missingSpecs'],
  ],
  storageInterface: [
    [
      {
        storage: { interface: 'SATA' },
        motherboard: { storageConnectors: { SATA: 4 } },
      },
      OK,
      'storageSupported',
    ],
    [
      {
        storage: { interface: 'M.2 SATA' },
        motherboard: { storageConnectors: { 'M.2 SATA': 0 } },
      },
      NO,
      'storageUnsupported',
    ],
    [
      // Other interfaces being listed says nothing about this one.
      {
        storage: { interface: 'M.2 SATA' },
        motherboard: { storageConnectors: { SATA: 4 } },
      },
      VERIFY,
      'missingSpecs',
    ],
    [
      { storage: {}, motherboard: { storageConnectors: { SATA: 4 } } },
      VERIFY,
      'missingSpecs',
    ],
  ],
  formFactor: [
    [
      {
        motherboard: { formFactor: 'ATX' },
        case: { motherboardFormFactors: ['ATX'] },
      },
      OK,
      'boardFits',
    ],
    [
      {
        motherboard: { formFactor: 'ATX' },
        case: { motherboardFormFactors: ['Mini-ITX'] },
      },
      NO,
      'boardDoesNotFit',
    ],
    [{ motherboard: { formFactor: 'ATX' }, case: {} }, VERIFY, 'missingSpecs'],
  ],
  gpuClearance: [
    [{ gpu: { lengthMm: 300 }, case: { maxGpuLengthMm: 300 } }, OK, 'gpuFits'],
    [
      { gpu: { lengthMm: 301 }, case: { maxGpuLengthMm: 300 } },
      NO,
      'gpuTooLong',
    ],
    [{ gpu: { lengthMm: 300 }, case: {} }, VERIFY, 'missingSpecs'],
  ],
  gpuThickness: [
    [{ gpu: { slots: 2.5 }, case: { maxGpuSlots: 3 } }, OK, 'gpuThicknessFits'],
    [{ gpu: { slots: 2.5 }, case: { maxGpuSlots: 2 } }, NO, 'gpuTooThick'],
    [{ gpu: { slots: 2.5 }, case: {} }, VERIFY, 'missingSpecs'],
  ],
  coolerClearance: [
    [
      {
        cooler: { type: 'air', heightMm: 160 },
        case: { maxCoolerHeightMm: 160 },
      },
      OK,
      'coolerFits',
    ],
    [
      {
        cooler: { type: 'air', heightMm: 161 },
        case: { maxCoolerHeightMm: 160 },
      },
      NO,
      'coolerTooTall',
    ],
    [
      { cooler: { type: 'air' }, case: { maxCoolerHeightMm: 160 } },
      VERIFY,
      'missingSpecs',
    ],
    [
      {
        cooler: { type: 'liquid', radiatorMm: 360 },
        case: { radiatorSizesMm: [240, 360] },
      },
      OK,
      'radiatorFits',
    ],
    [
      {
        cooler: { type: 'liquid', radiatorMm: 360 },
        case: { radiatorSizesMm: [] },
      },
      NO,
      'radiatorUnsupported',
    ],
    [
      // A low pump must not pass on height when radiator support is unknown.
      {
        cooler: { type: 'liquid', heightMm: 50, radiatorMm: 360 },
        case: { maxCoolerHeightMm: 160 },
      },
      VERIFY,
      'missingSpecs',
    ],
    [
      { cooler: { heightMm: 50 }, case: { maxCoolerHeightMm: 160 } },
      VERIFY,
      'missingSpecs',
    ],
  ],
  coolerSocket: [
    [
      { cooler: { sockets: ['AM4', 'AM5'] }, cpu: { socket: 'AM5' } },
      OK,
      'coolerMounts',
    ],
    [
      { cooler: { sockets: ['AM4'] }, cpu: { socket: 'AM5' } },
      NO,
      'coolerDoesNotMount',
    ],
    [{ cooler: {}, cpu: { socket: 'AM5' } }, VERIFY, 'missingSpecs'],
  ],
  coolerCapacity: [
    [{ cooler: { maxTdpW: 120 }, cpu: { tdpW: 120 } }, OK, 'coolerSufficient'],
    [{ cooler: { maxTdpW: 95 }, cpu: { tdpW: 120 } }, NO, 'coolerInsufficient'],
    [{ cooler: {}, cpu: { tdpW: 120 } }, VERIFY, 'missingSpecs'],
  ],
  psuWattage: [
    [{ psu: { wattageW: 520 }, cpu: cpu100, gpu: gpu225 }, OK, 'psuSufficient'],
    [
      { psu: { wattageW: 519 }, cpu: cpu100, gpu: gpu225 },
      VERIFY,
      'psuLowHeadroom',
    ],
    [
      { psu: { wattageW: 399 }, cpu: cpu100, gpu: gpu225 },
      NO,
      'psuInsufficient',
    ],
    [{ psu: { wattageW: 850 }, cpu: cpu100, gpu: {} }, VERIFY, 'missingSpecs'],
    // TDP understates peak draw, so it can fail a power supply but not pass it.
    [
      { psu: { wattageW: 850 }, cpu: { tdpW: 65 }, gpu: gpu225 },
      VERIFY,
      'missingSpecs',
    ],
    [
      { psu: { wattageW: 200 }, cpu: { tdpW: 65 }, gpu: gpu225 },
      NO,
      'psuInsufficient',
    ],
    [
      { psu: { wattageW: 400 }, cpu: { ...cpu100, integratedGraphics: true } },
      OK,
      'psuSufficient',
    ],
  ],
  gpuConnectors: [
    [
      { psu: { eightPinConnectors: 2 }, gpu: gpuNeeding(1, 1, 0) },
      OK,
      'connectorsPresent',
    ],
    [{ psu: {}, gpu: gpuNeeding(0, 0, 0) }, OK, 'connectorsPresent'],
    [
      { psu: { eightPinConnectors: 1 }, gpu: gpuNeeding(1, 1, 0) },
      NO,
      'connectorsShort',
    ],
    [
      {
        psu: { eightPinConnectors: 0, twelveVhpwrConnectors: 0 },
        gpu: gpuNeeding(0, 0, 1),
      },
      NO,
      'connectorsShort',
    ],
    [
      {
        psu: { eightPinConnectors: 3, twelveVhpwrConnectors: 0 },
        gpu: gpuNeeding(0, 0, 1),
      },
      VERIFY,
      'connectorsNeedAdapter',
    ],
    [
      { psu: { eightPinConnectors: 3 }, gpu: gpuNeeding(0, 0, 1) },
      VERIFY,
      'missingSpecs',
    ],
    [{ psu: { eightPinConnectors: 3 }, gpu: {} }, VERIFY, 'missingSpecs'],
  ],
  psuFormFactor: [
    [
      { psu: { formFactor: 'SFX' }, case: { psuFormFactors: ['SFX'] } },
      OK,
      'psuFits',
    ],
    [
      { psu: { formFactor: 'ATX' }, case: { psuFormFactors: ['SFX'] } },
      NO,
      'psuDoesNotFit',
    ],
    [{ psu: {}, case: { psuFormFactors: ['SFX'] } }, VERIFY, 'missingSpecs'],
  ],
}

describe.each(CHECK_IDS)('%s', (id) => {
  test.each(CASES[id])('%j is %s (%s)', (build, status, reason) => {
    const verdict = CHECKS[id].evaluate(build)
    expect(verdict).toMatchObject({ status, reason })
    // Missing data must always be named, and never be reported otherwise.
    expect(verdict?.missing.length !== 0).toBe(reason === 'missingSpecs')
  })

  test('covers all three results', () => {
    const covered = new Set(CASES[id].map(([, status]) => status))
    expect(covered).toEqual(new Set(COMPATIBILITY_STATUSES))
  })

  test('every explanation fills in its values', () => {
    for (const [build] of CASES[id]) {
      const verdict = CHECKS[id].evaluate(build)
      expect(verdict && explain(verdict, en)).not.toMatch(/[{}]|undefined/)
    }
  })

  test('waits until its parts are chosen', () => {
    expect(CHECKS[id].evaluate({})).toBeNull()
  })
})

test('every reason is covered by a case', () => {
  const covered = Object.values(CASES).flatMap((cases) =>
    cases.map(([, , reason]) => reason),
  )
  expect(new Set(covered)).toEqual(new Set(Object.keys(en.reasons)))
})

test('power is not judged while a graphics card is still to be chosen', () => {
  const build: BuildSpecs = { psu: { wattageW: 850 }, cpu: cpu100 }
  expect(CHECKS.psuWattage.evaluate(build)).toBeNull()
})
