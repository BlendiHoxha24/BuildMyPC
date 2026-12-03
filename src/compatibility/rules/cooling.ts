import {
  compatible,
  defineCheck,
  incompatible,
  missingSpecs,
} from '@/compatibility/verdict'

export const coolerSocket = defineCheck(
  ['cooler', 'cpu'],
  ({ cooler, cpu }) => {
    if (!cooler.sockets || !cpu.socket) {
      return missingSpecs({
        'cooler.sockets': cooler.sockets,
        'cpu.socket': cpu.socket,
      })
    }
    const values = { socket: cpu.socket }
    return cooler.sockets.includes(cpu.socket)
      ? compatible('coolerMounts', values)
      : incompatible('coolerDoesNotMount', values)
  },
)

export const coolerCapacity = defineCheck(
  ['cooler', 'cpu'],
  ({ cooler, cpu }) => {
    if (!cooler.maxTdpW || !cpu.tdpW) {
      return missingSpecs({
        'cooler.maxTdpW': cooler.maxTdpW,
        'cpu.tdpW': cpu.tdpW,
      })
    }
    const values = { max: cooler.maxTdpW, tdp: cpu.tdpW }
    return cpu.tdpW <= cooler.maxTdpW
      ? compatible('coolerSufficient', values)
      : incompatible('coolerInsufficient', values)
  },
)
