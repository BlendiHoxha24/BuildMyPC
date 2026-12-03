import {
  compatible,
  defineCheck,
  incompatible,
  missingSpecs,
} from '@/compatibility/verdict'

export const ramGeneration = defineCheck(
  ['ram', 'motherboard'],
  ({ ram, motherboard }) => {
    if (!ram.memoryType || !motherboard.memoryType) {
      return missingSpecs({
        'ram.memoryType': ram.memoryType,
        'motherboard.memoryType': motherboard.memoryType,
      })
    }
    const values = { ram: ram.memoryType, motherboard: motherboard.memoryType }
    return ram.memoryType === motherboard.memoryType
      ? compatible('ramTypeMatch', values)
      : incompatible('ramTypeMismatch', values)
  },
)

export const ramCapacity = defineCheck(
  ['ram', 'motherboard'],
  ({ ram, motherboard }) => {
    const { modules, capacityGb: capacity } = ram
    const { memorySlots: slots, maxMemoryGb: max } = motherboard

    // One known violation settles it, even if the other limit is unknown.
    if (modules !== undefined && slots !== undefined && modules > slots) {
      return incompatible('ramTooManyModules', { modules, slots })
    }
    if (capacity !== undefined && max !== undefined && capacity > max) {
      return incompatible('ramTooLarge', { capacity, max })
    }
    if (
      modules === undefined ||
      slots === undefined ||
      capacity === undefined ||
      max === undefined
    ) {
      return missingSpecs({
        'ram.modules': modules,
        'ram.capacityGb': capacity,
        'motherboard.memorySlots': slots,
        'motherboard.maxMemoryGb': max,
      })
    }
    return compatible('ramFits', { modules, slots, capacity, max })
  },
)

export const cpuMemory = defineCheck(['cpu', 'ram'], ({ cpu, ram }) => {
  if (!cpu.memoryTypes || !ram.memoryType) {
    return missingSpecs({
      'cpu.memoryTypes': cpu.memoryTypes,
      'ram.memoryType': ram.memoryType,
    })
  }
  const values = { ram: ram.memoryType }
  return cpu.memoryTypes.includes(ram.memoryType)
    ? compatible('cpuRamSupported', values)
    : incompatible('cpuRamUnsupported', values)
})
