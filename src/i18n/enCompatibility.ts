import type { SpecRef } from '@/catalogue/specs'
import type { CompatibilityCheckId } from '@/compatibility/checks'
import type { CompatibilityStatus, ReasonCode } from '@/compatibility/types'

/** What each check looks at. Neutral, because it also titles failed checks. */
export const checks: Record<CompatibilityCheckId, string> = {
  cpuSocket: 'Socket',
  cpuSupport: 'Processor support',
  ramGeneration: 'DDR generation',
  ramCapacity: 'Memory slots and capacity',
  cpuMemory: 'Memory supported by the processor',
  storageInterface: 'Storage connector',
  formFactor: 'Motherboard size',
  gpuClearance: 'Graphics card length',
  gpuThickness: 'Graphics card thickness',
  coolerClearance: 'Cooler size',
  coolerSocket: 'Cooler mounting',
  coolerCapacity: 'Cooling capacity',
  psuWattage: 'Wattage and headroom',
  gpuConnectors: 'Graphics card power connectors',
  psuFormFactor: 'Power supply size',
}

export const statuses: Record<CompatibilityStatus, string> = {
  compatible: 'Compatible',
  incompatible: 'Incompatible',
  'needs-verification': 'Needs verification',
}

/** Text in {braces} is replaced by values from the check. */
export const reasons: Record<ReasonCode, string> = {
  missingSpecs: 'Not enough information. Check these first: {missing}.',
  socketMatch: 'The processor and motherboard both use socket {cpu}.',
  socketMismatch:
    'The processor needs socket {cpu}, but the motherboard has {motherboard}.',
  cpuListed: 'The motherboard lists {series} processors as supported.',
  cpuNeedsBios:
    'The motherboard supports {series} processors from BIOS {bios}. Ask the store which version is installed.',
  cpuNotListed: 'The motherboard does not list {series} processors.',
  chipsetOnly:
    'The {chipset} chipset works with this processor, but this motherboard’s own support list is not available.',
  chipsetUnsupported: 'The processor does not support the {chipset} chipset.',
  ramTypeMatch: 'The memory and motherboard are both {ram}.',
  ramTypeMismatch:
    'The memory is {ram}, but the motherboard takes {motherboard}.',
  ramFits:
    'The kit has {modules} modules for {slots} slots, and {capacity} GB of the {max} GB the motherboard allows.',
  ramTooManyModules:
    'The kit has {modules} modules, but the motherboard has {slots} slots.',
  ramTooLarge:
    'The kit is {capacity} GB, but the motherboard allows {max} GB at most.',
  cpuRamSupported: 'The processor supports {ram} memory.',
  cpuRamUnsupported: 'The processor does not support {ram} memory.',
  storageSupported: 'The motherboard has a connector for {interface} drives.',
  storageUnsupported:
    'The motherboard has no connector for {interface} drives.',
  boardFits: 'The case takes {size} motherboards.',
  boardDoesNotFit: 'The case does not take {size} motherboards.',
  gpuFits:
    'The graphics card is {length} mm long and the case allows {max} mm.',
  gpuTooLong:
    'The graphics card is {length} mm long, but the case allows {max} mm.',
  gpuThicknessFits:
    'The graphics card is {slots} slots thick and the case allows {max}.',
  gpuTooThick:
    'The graphics card is {slots} slots thick, but the case allows {max}.',
  coolerFits: 'The cooler is {height} mm tall and the case allows {max} mm.',
  coolerTooTall:
    'The cooler is {height} mm tall, but the case allows {max} mm.',
  radiatorFits: 'The case takes a {radiator} mm radiator.',
  radiatorUnsupported: 'The case does not take a {radiator} mm radiator.',
  coolerMounts: 'The cooler mounts on socket {socket}.',
  coolerDoesNotMount: 'The cooler does not mount on socket {socket}.',
  coolerSufficient:
    'The cooler is rated for {max} W and the processor’s TDP is {tdp} W.',
  coolerInsufficient:
    'The cooler is rated for {max} W, but the processor’s TDP is {tdp} W.',
  psuSufficient:
    'Estimated load is {load} W. With headroom that calls for {recommended} W, and the power supply has {wattage} W.',
  psuLowHeadroom:
    'Estimated load is {load} W. We suggest {recommended} W for headroom, but the power supply has {wattage} W.',
  psuInsufficient:
    'Estimated load is at least {load} W, but the power supply has {wattage} W.',
  connectorsPresent:
    'The power supply has the connectors the graphics card needs.',
  connectorsNeedAdapter:
    'The graphics card uses a 12VHPWR connector the power supply does not have. Check whether the card includes a suitable adapter.',
  connectorsShort:
    'The power supply is missing connectors. The graphics card needs {eightPin} × 8-pin and {twelveVhpwr} × 12VHPWR.',
  psuFits: 'The case takes {size} power supplies.',
  psuDoesNotFit: 'The case does not take {size} power supplies.',
}

export const specs: Record<SpecRef, string> = {
  'cpu.chipMaker': 'chip maker',
  'cpu.series': 'series',
  'cpu.socket': 'socket',
  'cpu.supportedChipsets': 'supported chipsets',
  'cpu.memoryTypes': 'supported memory',
  'cpu.tdpW': 'TDP',
  'cpu.maxPowerW': 'maximum power',
  'cpu.integratedGraphics': 'integrated graphics',
  'motherboard.socket': 'socket',
  'motherboard.chipset': 'chipset',
  'motherboard.cpuSupport': 'processor support list',
  'motherboard.formFactor': 'size',
  'motherboard.memoryType': 'memory type',
  'motherboard.memorySlots': 'memory slots',
  'motherboard.maxMemoryGb': 'maximum memory',
  'motherboard.storageConnectors': 'storage connectors',
  'ram.memoryType': 'type',
  'ram.capacityGb': 'capacity',
  'ram.modules': 'modules',
  'ram.speedMts': 'speed',
  'gpu.chipMaker': 'chip maker',
  'gpu.lengthMm': 'length',
  'gpu.slots': 'thickness in slots',
  'gpu.powerW': 'power',
  'gpu.powerConnectors': 'power connectors',
  'storage.interface': 'interface',
  'storage.formFactor': 'size',
  'storage.capacityGb': 'capacity',
  'psu.wattageW': 'wattage',
  'psu.formFactor': 'size',
  'psu.eightPinConnectors': '8-pin connectors',
  'psu.twelveVhpwrConnectors': '12VHPWR connectors',
  'case.motherboardFormFactors': 'motherboard sizes',
  'case.maxGpuLengthMm': 'graphics card clearance',
  'case.maxGpuSlots': 'graphics card thickness allowed, in slots',
  'case.maxCoolerHeightMm': 'cooler clearance',
  'case.radiatorSizesMm': 'radiator sizes',
  'case.psuFormFactors': 'power supply sizes',
  'cooler.type': 'type',
  'cooler.sockets': 'supported sockets',
  'cooler.maxTdpW': 'rated TDP',
  'cooler.heightMm': 'height',
  'cooler.radiatorMm': 'radiator size',
}

/** One specification that is missing, for a list inside a sentence. */
export const missingSpec = (part: string, spec: string) =>
  `${part.toLowerCase()} ${spec}`

/** Specification values that are words rather than model codes. */
export const specValues = {
  air: 'air',
  liquid: 'liquid',
  sixPin: '6-pin',
  eightPin: '8-pin',
  twelveVhpwr: '12VHPWR',
}
