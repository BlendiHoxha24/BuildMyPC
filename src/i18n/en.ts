import type { CompatibilityCheckId } from '@/compatibility/checks'
import type { ComponentCategory } from '@/types/component'

const parts: Record<ComponentCategory, string> = {
  cpu: 'Processor',
  motherboard: 'Motherboard',
  ram: 'Memory',
  gpu: 'Graphics card',
  storage: 'Storage',
  psu: 'Power supply',
  case: 'Case',
  cooler: 'Cooler',
}

const checks: Record<CompatibilityCheckId, string> = {
  cpuSocket: 'Same socket',
  cpuChipset: 'Chipset supports the processor',
  ramGeneration: 'Same DDR generation',
  storageInterface: 'A free slot of the right type',
  formFactor: 'Board size fits the case',
  gpuClearance: 'Enough length for the card',
  coolerClearance: 'Enough height for the cooler',
  gpuPower: 'Enough watts and the right connectors',
  cpuPower: 'Enough watts and the right connectors',
}

export const en = {
  parts,
  checks,
  nav: {
    label: 'Main',
    home: 'BuildMyPC home',
    howItWorks: 'How it works',
    components: 'Components',
    startBuild: 'Start a build',
    menu: 'Menu',
    skip: 'Skip to content',
  },
  footer: {
    noSales:
      'BuildMyPC does not sell parts. You buy directly from the store you choose.',
  },
  home: {
    title: 'BuildMyPC: compatible PC parts at Kosovo prices',
    heading: 'PC parts that fit together, at Kosovo prices',
    intro:
      'Set a budget and say what the PC is for. You get one suggestion at a time, checked against the parts you already picked.',
  },
  board: {
    label: 'PC parts',
    hint: 'Select a part to see what it has to fit.',
    mustMatch: (part: string) => `What we check for: ${part.toLowerCase()}`,
  },
  steps: {
    heading: 'How it works',
    items: [
      {
        title: 'Set your budget',
        body: 'Enter an amount in euros, what you will use the PC for, and any brands you prefer.',
      },
      {
        title: 'Choose part by part',
        body: 'The assistant suggests one component. Accept it, reject it, or ask for an alternative.',
      },
      {
        title: 'Take your list shopping',
        body: 'Get exact models, specifications, store prices and links. Save it, share it, or export a PDF.',
      },
    ],
    verification:
      'The assistant only makes suggestions. Fixed rules decide whether parts fit, and when a specification is missing the part is marked “Needs verification”.',
  },
  prices: {
    heading: 'See which store is cheapest for each part',
    body: 'The lowest available price is marked. You buy from the store, not from us.',
    demoNotice: 'Sample data. These products, stores and prices are invented.',
    part: 'Part',
    lowest: 'Lowest',
    notListed: 'Not listed',
    soldOut: 'Sold out',
    total: 'Total at the lowest prices',
  },
  build: {
    title: 'Start a build',
    body: 'The guided builder is still being developed. It will ask for your budget first, then suggest parts one at a time.',
  },
  components: {
    title: 'Components',
    body: 'The catalogue is still being developed. You will be able to browse parts here and compare store prices.',
  },
  notFound: {
    title: 'Page not found',
    body: 'Check the address, or go back to the homepage.',
  },
  error: {
    title: 'This page could not be displayed',
    body: 'Reload to try again, or go back to the homepage.',
  },
  backHome: 'Go to homepage',
}

/** Every locale must provide this shape. */
export type Messages = typeof en
