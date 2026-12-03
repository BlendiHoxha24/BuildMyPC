import { account, builds } from '@/i18n/enAccount'
import { admin } from '@/i18n/enAdmin'
import { assistant } from '@/i18n/enAssistant'
import { builder, questionnaire } from '@/i18n/enBuilder'
import { catalogue, stores } from '@/i18n/enCatalogue'
import {
  checks,
  missingSpec,
  reasons,
  specs,
  specValues,
  statuses,
} from '@/i18n/enCompatibility'
import { legal } from '@/i18n/enLegal'
import { summary } from '@/i18n/enSummary'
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

export const en = {
  parts,
  checks,
  missingSpec,
  reasons,
  specs,
  specValues,
  statuses,
  catalogue,
  stores,
  account,
  builds,
  summary,
  admin,
  assistant,
  legal,
  loading: 'Loading',
  questionnaire,
  builder,
  nav: {
    label: 'Main',
    home: 'BuildMyPC home',
    howItWorks: 'How it works',
    components: 'Components',
    stores: 'Stores',
    builds: 'My builds',
    admin: 'Admin',
    startBuild: 'Start a build',
    menu: 'Menu',
    language: 'Language',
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
  notFound: {
    title: 'Page not found',
    body: 'Check the address, or go back to the homepage.',
  },
  error: {
    title: 'This page could not be displayed',
    body: 'Check your connection, then reload the page.',
    reload: 'Reload',
  },
  backHome: 'Go to homepage',
}

/** Every locale must provide this shape. */
export type Messages = typeof en
