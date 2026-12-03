import type { Messages } from '@/i18n/en'

export const checks: Messages['checks'] = {
  cpuSocket: 'Soketi',
  cpuSupport: 'Mbështetja e procesorit',
  ramGeneration: 'Gjenerata DDR',
  ramCapacity: 'Vendet dhe kapaciteti i memories',
  cpuMemory: 'Memoria që mbështet procesori',
  storageInterface: 'Lidhësi i diskut',
  formFactor: 'Madhësia e pllakës amë',
  gpuClearance: 'Gjatësia e kartës grafike',
  gpuThickness: 'Trashësia e kartës grafike',
  coolerClearance: 'Madhësia e ftohësit',
  coolerSocket: 'Montimi i ftohësit',
  coolerCapacity: 'Fuqia ftohëse',
  psuWattage: 'Fuqia dhe rezerva',
  gpuConnectors: 'Lidhësit e rrymës për kartën grafike',
  psuFormFactor: 'Madhësia e ushqyesit',
}

export const statuses: Messages['statuses'] = {
  compatible: 'Përputhet',
  incompatible: 'Nuk përputhet',
  'needs-verification': 'Duhet verifikuar',
}

export const reasons: Messages['reasons'] = {
  missingSpecs: 'Nuk ka të dhëna të mjaftueshme. Kontrollo së pari: {missing}.',
  socketMatch: 'Procesori dhe pllaka amë përdorin të dy soketin {cpu}.',
  socketMismatch:
    'Procesori kërkon soketin {cpu}, por pllaka amë ka {motherboard}.',
  cpuListed: 'Pllaka amë i përmend procesorët {series} si të mbështetur.',
  cpuNeedsBios:
    'Pllaka amë i mbështet procesorët {series} nga BIOS-i {bios}. Pyet dyqanin cili version është i instaluar.',
  cpuNotListed: 'Pllaka amë nuk i përmend procesorët {series}.',
  chipsetOnly:
    'Çipseti {chipset} punon me këtë procesor, por lista e procesorëve të mbështetur nga kjo pllakë amë mungon.',
  chipsetUnsupported: 'Procesori nuk e mbështet çipsetin {chipset}.',
  ramTypeMatch: 'Memoria dhe pllaka amë janë të dyja {ram}.',
  ramTypeMismatch: 'Memoria është {ram}, por pllaka amë pranon {motherboard}.',
  ramFits:
    'Kompleti ka {modules} module për {slots} vende dhe {capacity} GB nga {max} GB që lejon pllaka amë.',
  ramTooManyModules:
    'Kompleti ka {modules} module, por pllaka amë ka {slots} vende.',
  ramTooLarge:
    'Kompleti ka {capacity} GB, por pllaka amë lejon më së shumti {max} GB.',
  cpuRamSupported: 'Procesori e mbështet memorien {ram}.',
  cpuRamUnsupported: 'Procesori nuk e mbështet memorien {ram}.',
  storageSupported: 'Pllaka amë ka lidhës për disqe {interface}.',
  storageUnsupported: 'Pllaka amë nuk ka lidhës për disqe {interface}.',
  boardFits: 'Kasa pranon pllaka amë {size}.',
  boardDoesNotFit: 'Kasa nuk pranon pllaka amë {size}.',
  gpuFits: 'Karta grafike është {length} mm e gjatë dhe kasa lejon {max} mm.',
  gpuTooLong:
    'Karta grafike është {length} mm e gjatë, por kasa lejon {max} mm.',
  gpuThicknessFits: 'Karta grafike zë {slots} vende dhe kasa lejon {max}.',
  gpuTooThick: 'Karta grafike zë {slots} vende, por kasa lejon {max}.',
  coolerFits: 'Ftohësi është {height} mm i lartë dhe kasa lejon {max} mm.',
  coolerTooTall: 'Ftohësi është {height} mm i lartë, por kasa lejon {max} mm.',
  radiatorFits: 'Kasa pranon radiator {radiator} mm.',
  radiatorUnsupported: 'Kasa nuk pranon radiator {radiator} mm.',
  coolerMounts: 'Ftohësi montohet në soketin {socket}.',
  coolerDoesNotMount: 'Ftohësi nuk montohet në soketin {socket}.',
  coolerSufficient:
    'Ftohësi është për {max} W dhe TDP-ja e procesorit është {tdp} W.',
  coolerInsufficient:
    'Ftohësi është për {max} W, por TDP-ja e procesorit është {tdp} W.',
  psuSufficient:
    'Ngarkesa e vlerësuar është {load} W. Me rezervë duhen {recommended} W, dhe ushqyesi ka {wattage} W.',
  psuLowHeadroom:
    'Ngarkesa e vlerësuar është {load} W. Sugjerojmë {recommended} W për rezervë, por ushqyesi ka {wattage} W.',
  psuInsufficient:
    'Ngarkesa e vlerësuar është së paku {load} W, por ushqyesi ka {wattage} W.',
  connectorsPresent: 'Ushqyesi i ka lidhësit që kërkon karta grafike.',
  connectorsNeedAdapter:
    'Karta grafike përdor lidhësin 12VHPWR, të cilin ushqyesi nuk e ka. Kontrollo nëse karta vjen me përshtatës.',
  connectorsShort:
    'Ushqyesit i mungojnë lidhës. Karta grafike kërkon {eightPin} × 8-pin dhe {twelveVhpwr} × 12VHPWR.',
  psuFits: 'Kasa pranon ushqyes {size}.',
  psuDoesNotFit: 'Kasa nuk pranon ushqyes {size}.',
}

export const specs: Messages['specs'] = {
  'cpu.chipMaker': 'prodhuesi i çipit',
  'cpu.series': 'seria',
  'cpu.socket': 'soketi',
  'cpu.supportedChipsets': 'çipsetet e mbështetura',
  'cpu.memoryTypes': 'memoria e mbështetur',
  'cpu.tdpW': 'TDP',
  'cpu.maxPowerW': 'fuqia maksimale',
  'cpu.integratedGraphics': 'grafikë e integruar',
  'motherboard.socket': 'soketi',
  'motherboard.chipset': 'çipseti',
  'motherboard.cpuSupport': 'lista e procesorëve të mbështetur',
  'motherboard.formFactor': 'madhësia',
  'motherboard.memoryType': 'lloji i memories',
  'motherboard.memorySlots': 'vendet e memories',
  'motherboard.maxMemoryGb': 'memoria maksimale',
  'motherboard.storageConnectors': 'lidhësit e disqeve',
  'ram.memoryType': 'lloji',
  'ram.capacityGb': 'kapaciteti',
  'ram.modules': 'modulet',
  'ram.speedMts': 'shpejtësia',
  'gpu.chipMaker': 'prodhuesi i çipit',
  'gpu.lengthMm': 'gjatësia',
  'gpu.slots': 'trashësia në vende',
  'gpu.powerW': 'fuqia',
  'gpu.powerConnectors': 'lidhësit e rrymës',
  'storage.interface': 'ndërfaqja',
  'storage.formFactor': 'madhësia',
  'storage.capacityGb': 'kapaciteti',
  'psu.wattageW': 'fuqia',
  'psu.formFactor': 'madhësia',
  'psu.eightPinConnectors': 'lidhësit 8-pin',
  'psu.twelveVhpwrConnectors': 'lidhësit 12VHPWR',
  'case.motherboardFormFactors': 'madhësitë e pllakës amë',
  'case.maxGpuLengthMm': 'hapësira për kartën grafike',
  'case.maxGpuSlots': 'trashësia e lejuar e kartës grafike, në vende',
  'case.maxCoolerHeightMm': 'hapësira për ftohësin',
  'case.radiatorSizesMm': 'madhësitë e radiatorit',
  'case.psuFormFactors': 'madhësitë e ushqyesit',
  'cooler.type': 'lloji',
  'cooler.sockets': 'soketet e mbështetura',
  'cooler.maxTdpW': 'TDP-ja e deklaruar',
  'cooler.heightMm': 'lartësia',
  'cooler.radiatorMm': 'madhësia e radiatorit',
}

export const missingSpec: Messages['missingSpec'] = (part, spec) =>
  `${spec} (${part.toLowerCase()})`

export const specValues: Messages['specValues'] = {
  air: 'me ajër',
  liquid: 'me lëng',
  sixPin: '6-pin',
  eightPin: '8-pin',
  twelveVhpwr: '12VHPWR',
}
