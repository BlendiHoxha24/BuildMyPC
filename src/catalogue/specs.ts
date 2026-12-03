import { z } from 'zod'
import type { ComponentCategory } from '@/types/component'

// Every property is optional: leave out what the manufacturer does not state.
// An absent value means "unknown", while 0 or [] means "known to have none".
//
// Values that get compared are enums, so a spelling difference in imported data
// is rejected instead of being reported as an incompatibility.

const socket = z.enum(['AM4', 'AM5', 'LGA1700', 'LGA1851'])
const memoryType = z.enum(['DDR4', 'DDR5'])
const boardFormFactor = z.enum(['ATX', 'Micro-ATX', 'Mini-ITX'])
const psuFormFactor = z.enum(['ATX', 'SFX'])
const storageInterface = z.enum(['M.2 NVMe', 'M.2 SATA', 'SATA'])
const cpuSeries = z.enum([
  'Ryzen 5000',
  'Ryzen 7000',
  'Ryzen 9000',
  'Core 12th gen',
  'Core 13th gen',
  'Core 14th gen',
  'Core Ultra 200S',
])
const chipset = z.enum([
  'B550',
  'X570',
  'A620',
  'B650',
  'X670',
  'B850',
  'X870',
  'H610',
  'B760',
  'Z790',
  'B860',
  'Z890',
])
const amount = z.number().positive()
const count = z.int().nonnegative()

export const specSchemas = {
  cpu: z.strictObject({
    chipMaker: z.enum(['AMD', 'Intel']).optional(),
    series: cpuSeries.optional(),
    socket: socket.optional(),
    supportedChipsets: z.array(chipset).optional(),
    memoryTypes: z.array(memoryType).optional(),
    tdpW: amount.optional(),
    /** Highest sustained draw, which is usually well above TDP. */
    maxPowerW: amount.optional(),
    integratedGraphics: z.boolean().optional(),
  }),
  motherboard: z.strictObject({
    socket: socket.optional(),
    chipset: chipset.optional(),
    /** The maker's complete CPU support list. */
    cpuSupport: z
      .array(
        z.strictObject({ series: cpuSeries, minBios: z.string().optional() }),
      )
      .optional(),
    formFactor: boardFormFactor.optional(),
    memoryType: memoryType.optional(),
    memorySlots: count.optional(),
    maxMemoryGb: amount.optional(),
    /** Connectors per interface. An interface left out is unknown. */
    storageConnectors: z.partialRecord(storageInterface, count).optional(),
  }),
  ram: z.strictObject({
    memoryType: memoryType.optional(),
    /** Total for the kit, not per module. */
    capacityGb: amount.optional(),
    modules: count.optional(),
    speedMts: amount.optional(),
  }),
  gpu: z.strictObject({
    chipMaker: z.enum(['NVIDIA', 'AMD', 'Intel']).optional(),
    lengthMm: amount.optional(),
    slots: amount.optional(),
    powerW: amount.optional(),
    powerConnectors: z
      .strictObject({ sixPin: count, eightPin: count, twelveVhpwr: count })
      .optional(),
  }),
  storage: z.strictObject({
    interface: storageInterface.optional(),
    formFactor: z.enum(['M.2', '2.5-inch', '3.5-inch']).optional(),
    capacityGb: amount.optional(),
  }),
  psu: z.strictObject({
    wattageW: amount.optional(),
    formFactor: psuFormFactor.optional(),
    /** PCIe 6+2-pin connectors; each can also power a 6-pin socket. */
    eightPinConnectors: count.optional(),
    twelveVhpwrConnectors: count.optional(),
  }),
  case: z.strictObject({
    motherboardFormFactors: z.array(boardFormFactor).optional(),
    maxGpuLengthMm: amount.optional(),
    /** Thickest card that fits, in expansion slots. */
    maxGpuSlots: amount.optional(),
    maxCoolerHeightMm: amount.optional(),
    radiatorSizesMm: z.array(amount).optional(),
    psuFormFactors: z.array(psuFormFactor).optional(),
  }),
  cooler: z.strictObject({
    type: z.enum(['air', 'liquid']).optional(),
    sockets: z.array(socket).optional(),
    maxTdpW: amount.optional(),
    heightMm: amount.optional(),
    /** Radiator length, for liquid coolers. */
    radiatorMm: amount.optional(),
  }),
} satisfies Record<ComponentCategory, z.ZodType>

export type Specs = {
  [C in ComponentCategory]: z.infer<(typeof specSchemas)[C]>
}

/** Names one specification, for example "cpu.socket". */
export type SpecRef = {
  [C in ComponentCategory]: `${C}.${keyof Specs[C] & string}`
}[ComponentCategory]
