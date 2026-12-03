import type { Check } from '@/compatibility/types'
import {
  compatible,
  defineCheck,
  incompatible,
  missingSpecs,
  needsVerification,
} from '@/compatibility/verdict'

/** Rough allowance for motherboard, memory, drives and fans. */
const OTHER_PARTS_W = 75
/** Recommended capacity relative to the estimated load, for power spikes. */
const HEADROOM = 1.3

export const psuWattage: Check = {
  parts: ['psu', 'cpu', 'gpu'],
  evaluate({ psu, cpu, gpu }) {
    if (!psu || !cpu) return null
    // Without a graphics card the load is only final if the CPU can drive a
    // display; otherwise a card is still to come.
    if (!gpu && !cpu.integratedGraphics) return null
    const gpuPower = gpu ? gpu.powerW : 0

    const load =
      (cpu.maxPowerW ?? cpu.tdpW ?? 0) + (gpuPower ?? 0) + OTHER_PARTS_W
    const recommended = Math.ceil(load * HEADROOM)

    // What is known for certain is enough to rule a power supply out.
    if (psu.wattageW && psu.wattageW < load) {
      return incompatible('psuInsufficient', { load, wattage: psu.wattageW })
    }
    if (!psu.wattageW || !cpu.maxPowerW || gpuPower === undefined) {
      return missingSpecs({
        'psu.wattageW': psu.wattageW,
        'cpu.maxPowerW': cpu.maxPowerW,
        'gpu.powerW': gpuPower,
      })
    }
    const values = { load, recommended, wattage: psu.wattageW }
    return psu.wattageW >= recommended
      ? compatible('psuSufficient', values)
      : needsVerification('psuLowHeadroom', values)
  },
}

export const gpuConnectors = defineCheck(['psu', 'gpu'], ({ psu, gpu }) => {
  if (!gpu.powerConnectors) {
    return missingSpecs({ 'gpu.powerConnectors': undefined })
  }
  const { sixPin, eightPin, twelveVhpwr } = gpu.powerConnectors
  const needed = { eightPin: sixPin + eightPin, twelveVhpwr }
  const { eightPinConnectors, twelveVhpwrConnectors } = psu

  if (
    eightPinConnectors !== undefined &&
    eightPinConnectors < needed.eightPin
  ) {
    return incompatible('connectorsShort', needed)
  }
  if (
    twelveVhpwrConnectors !== undefined &&
    twelveVhpwrConnectors < twelveVhpwr
  ) {
    // Cards with this socket often ship with an adapter for 8-pin cables.
    return eightPinConnectors === 0
      ? incompatible('connectorsShort', needed)
      : needsVerification('connectorsNeedAdapter', needed)
  }
  // A connector the card does not use does not need to be known.
  const unknown = missingSpecs({
    'psu.eightPinConnectors': needed.eightPin ? eightPinConnectors : 0,
    'psu.twelveVhpwrConnectors': twelveVhpwr ? twelveVhpwrConnectors : 0,
  })
  return unknown.missing.length > 0
    ? unknown
    : compatible('connectorsPresent', needed)
})
