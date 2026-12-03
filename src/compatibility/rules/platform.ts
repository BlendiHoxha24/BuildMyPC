import {
  compatible,
  defineCheck,
  incompatible,
  missingSpecs,
  needsVerification,
} from '@/compatibility/verdict'

export const cpuSocket = defineCheck(
  ['cpu', 'motherboard'],
  ({ cpu, motherboard }) => {
    if (!cpu.socket || !motherboard.socket) {
      return missingSpecs({
        'cpu.socket': cpu.socket,
        'motherboard.socket': motherboard.socket,
      })
    }
    const values = { cpu: cpu.socket, motherboard: motherboard.socket }
    return cpu.socket === motherboard.socket
      ? compatible('socketMatch', values)
      : incompatible('socketMismatch', values)
  },
)

export const cpuSupport = defineCheck(
  ['cpu', 'motherboard'],
  ({ cpu, motherboard }) => {
    // The board maker's own list is the authority when there is one.
    if (cpu.series && motherboard.cpuSupport) {
      const entry = motherboard.cpuSupport.find((e) => e.series === cpu.series)
      if (!entry) return incompatible('cpuNotListed', { series: cpu.series })
      return entry.minBios
        ? needsVerification('cpuNeedsBios', {
            series: cpu.series,
            bios: entry.minBios,
          })
        : compatible('cpuListed', { series: cpu.series })
    }
    // A chipset can rule a CPU out, but cannot confirm this particular board.
    if (cpu.supportedChipsets && motherboard.chipset) {
      const values = { chipset: motherboard.chipset }
      return cpu.supportedChipsets.includes(motherboard.chipset)
        ? needsVerification('chipsetOnly', values)
        : incompatible('chipsetUnsupported', values)
    }
    return missingSpecs({
      'cpu.series': cpu.series,
      'motherboard.cpuSupport': motherboard.cpuSupport,
    })
  },
)

export const storageInterface = defineCheck(
  ['storage', 'motherboard'],
  ({ storage, motherboard }) => {
    if (!storage.interface) {
      return missingSpecs({ 'storage.interface': undefined })
    }
    const connectors = motherboard.storageConnectors?.[storage.interface]
    if (connectors === undefined) {
      return missingSpecs({ 'motherboard.storageConnectors': undefined })
    }
    const values = { interface: storage.interface }
    return connectors > 0
      ? compatible('storageSupported', values)
      : incompatible('storageUnsupported', values)
  },
)
