import type { Product } from '@/catalogue/schemas'

// DEMO DATA. These products do not exist. Their specifications are plausible
// but invented, and some are left out on purpose to exercise "Needs
// verification". Anything that renders them must label them as sample data.

type DemoProduct = Product extends infer P
  ? P extends Product
    ? Omit<P, 'brand' | 'status' | 'isDemo'>
    : never
  : never

const products: DemoProduct[] = [
  {
    id: 'demo-cpu',
    category: 'cpu',
    name: 'Sample 6-core AM5 processor',
    specs: {
      chipMaker: 'AMD',
      series: 'Ryzen 7000',
      socket: 'AM5',
      supportedChipsets: ['A620', 'B650', 'X670', 'B850', 'X870'],
      memoryTypes: ['DDR5'],
      tdpW: 65,
      maxPowerW: 88,
      integratedGraphics: true,
    },
  },
  {
    id: 'demo-cpu-8core',
    category: 'cpu',
    name: 'Sample 8-core AM5 processor',
    specs: {
      chipMaker: 'AMD',
      series: 'Ryzen 9000',
      socket: 'AM5',
      supportedChipsets: ['A620', 'B650', 'X670', 'B850', 'X870'],
      memoryTypes: ['DDR5'],
      tdpW: 120,
      maxPowerW: 162,
      integratedGraphics: true,
    },
  },
  {
    id: 'demo-cpu-intel',
    category: 'cpu',
    name: 'Sample 10-core LGA1700 processor',
    specs: {
      chipMaker: 'Intel',
      series: 'Core 14th gen',
      socket: 'LGA1700',
      supportedChipsets: ['H610', 'B760', 'Z790'],
      memoryTypes: ['DDR4', 'DDR5'],
      tdpW: 65,
      maxPowerW: 148,
      integratedGraphics: false,
    },
  },
  {
    id: 'demo-board',
    category: 'motherboard',
    name: 'Sample AM5 ATX motherboard',
    specs: {
      socket: 'AM5',
      chipset: 'B650',
      cpuSupport: [
        { series: 'Ryzen 7000' },
        { series: 'Ryzen 9000', minBios: '2.0' },
      ],
      formFactor: 'ATX',
      memoryType: 'DDR5',
      memorySlots: 4,
      maxMemoryGb: 192,
      storageConnectors: { 'M.2 NVMe': 2, 'M.2 SATA': 0, SATA: 4 },
    },
  },
  {
    id: 'demo-board-matx',
    category: 'motherboard',
    name: 'Sample AM5 Micro-ATX motherboard',
    specs: {
      socket: 'AM5',
      chipset: 'B850',
      formFactor: 'Micro-ATX',
      memoryType: 'DDR5',
      memorySlots: 2,
      storageConnectors: { 'M.2 NVMe': 2, SATA: 4 },
    },
  },
  {
    id: 'demo-board-intel',
    category: 'motherboard',
    name: 'Sample LGA1700 Micro-ATX motherboard',
    specs: {
      socket: 'LGA1700',
      chipset: 'B760',
      cpuSupport: [
        { series: 'Core 12th gen' },
        { series: 'Core 13th gen' },
        { series: 'Core 14th gen' },
      ],
      formFactor: 'Micro-ATX',
      memoryType: 'DDR4',
      memorySlots: 2,
      maxMemoryGb: 64,
      storageConnectors: { 'M.2 NVMe': 1, 'M.2 SATA': 1, SATA: 4 },
    },
  },
  {
    id: 'demo-ram',
    category: 'ram',
    name: 'Sample 32 GB DDR5 kit',
    specs: { memoryType: 'DDR5', capacityGb: 32, modules: 2, speedMts: 6000 },
  },
  {
    id: 'demo-ram-64',
    category: 'ram',
    name: 'Sample 64 GB DDR5 kit',
    specs: { memoryType: 'DDR5', capacityGb: 64, modules: 4, speedMts: 5600 },
  },
  {
    id: 'demo-ram-ddr4',
    category: 'ram',
    name: 'Sample 16 GB DDR4 kit',
    specs: { memoryType: 'DDR4', capacityGb: 16, modules: 2, speedMts: 3200 },
  },
  {
    id: 'demo-gpu',
    category: 'gpu',
    name: 'Sample mid-range NVIDIA card',
    specs: {
      chipMaker: 'NVIDIA',
      lengthMm: 245,
      slots: 2,
      powerW: 160,
      powerConnectors: { sixPin: 0, eightPin: 1, twelveVhpwr: 0 },
    },
  },
  {
    id: 'demo-gpu-amd',
    category: 'gpu',
    name: 'Sample upper-range AMD card',
    specs: {
      chipMaker: 'AMD',
      lengthMm: 320,
      slots: 2.5,
      powerW: 260,
      powerConnectors: { sixPin: 0, eightPin: 2, twelveVhpwr: 0 },
    },
  },
  {
    id: 'demo-gpu-high',
    category: 'gpu',
    name: 'Sample high-end NVIDIA card',
    specs: {
      chipMaker: 'NVIDIA',
      lengthMm: 340,
      slots: 3,
      powerW: 360,
      powerConnectors: { sixPin: 0, eightPin: 0, twelveVhpwr: 1 },
    },
  },
  {
    id: 'demo-ssd',
    category: 'storage',
    name: 'Sample 1 TB NVMe SSD',
    specs: { interface: 'M.2 NVMe', formFactor: 'M.2', capacityGb: 1000 },
  },
  {
    id: 'demo-ssd-sata',
    category: 'storage',
    name: 'Sample 1 TB SATA SSD',
    specs: { interface: 'SATA', formFactor: '2.5-inch', capacityGb: 1000 },
  },
  {
    id: 'demo-ssd-m2-sata',
    category: 'storage',
    name: 'Sample 500 GB M.2 SATA SSD',
    specs: { interface: 'M.2 SATA', formFactor: 'M.2', capacityGb: 500 },
  },
  {
    id: 'demo-psu',
    category: 'psu',
    name: 'Sample 550 W power supply',
    specs: {
      wattageW: 550,
      formFactor: 'ATX',
      eightPinConnectors: 2,
      twelveVhpwrConnectors: 0,
    },
  },
  {
    id: 'demo-psu-850',
    category: 'psu',
    name: 'Sample 850 W power supply',
    specs: {
      wattageW: 850,
      formFactor: 'ATX',
      eightPinConnectors: 4,
      twelveVhpwrConnectors: 1,
    },
  },
  {
    id: 'demo-psu-sfx',
    category: 'psu',
    name: 'Sample 650 W SFX power supply',
    specs: { wattageW: 650, formFactor: 'SFX' },
  },
  {
    id: 'demo-case',
    category: 'case',
    name: 'Sample mid-tower case',
    specs: {
      motherboardFormFactors: ['ATX', 'Micro-ATX', 'Mini-ITX'],
      maxGpuLengthMm: 360,
      maxGpuSlots: 4,
      maxCoolerHeightMm: 165,
      radiatorSizesMm: [240, 280, 360],
      psuFormFactors: ['ATX'],
    },
  },
  {
    id: 'demo-case-compact',
    category: 'case',
    name: 'Sample compact case',
    specs: {
      motherboardFormFactors: ['Micro-ATX', 'Mini-ITX'],
      maxGpuLengthMm: 300,
      maxGpuSlots: 2,
      maxCoolerHeightMm: 140,
      radiatorSizesMm: [240],
      psuFormFactors: ['SFX'],
    },
  },
  {
    id: 'demo-case-glass',
    category: 'case',
    name: 'Sample glass-panel case',
    specs: {
      motherboardFormFactors: ['ATX', 'Micro-ATX'],
      psuFormFactors: ['ATX'],
    },
  },
  {
    id: 'demo-cooler',
    category: 'cooler',
    name: 'Sample tower air cooler',
    specs: {
      type: 'air',
      sockets: ['AM4', 'AM5', 'LGA1700'],
      maxTdpW: 180,
      heightMm: 155,
    },
  },
  {
    id: 'demo-cooler-low',
    category: 'cooler',
    name: 'Sample low-profile air cooler',
    specs: {
      type: 'air',
      sockets: ['AM4', 'AM5'],
      maxTdpW: 95,
      heightMm: 65,
    },
  },
  {
    id: 'demo-cooler-liquid',
    category: 'cooler',
    name: 'Sample 360 mm liquid cooler',
    specs: {
      type: 'liquid',
      sockets: ['AM5', 'LGA1700', 'LGA1851'],
      heightMm: 55,
      radiatorMm: 360,
    },
  },
]

const BRANDS = ['Demo North', 'Demo South', 'Demo West']

export const demoProducts = products.map((product, index) => ({
  ...product,
  brand: BRANDS[index % BRANDS.length],
  status: 'approved',
  isDemo: true,
})) as Product[]
