import type { Offer, Store } from '@/catalogue/schemas'
import {
  readMerchantFeed,
  readOfferCsv,
  readShopifyExport,
  type RawOfferFile,
} from '@/store-integrations/formats'

// Stores confirmed on 2026-12-03 to sell PC components in Kosovo. None of them
// has permitted automated price collection, so every adapter reads a file that the
// store or an administrator provides. See docs/store-integrations.md.

export const KNOWN_STORES: Store[] = [
  {
    id: 'gjirafa50',
    name: 'Gjirafa50',
    website: 'https://gjirafa50.com',
    componentsUrl: 'https://gjirafa50.com/pjese-per-kompjuter',
    isDemo: false,
  },
  {
    id: 'buton',
    name: 'Buton',
    website: 'https://butonks.com',
    componentsUrl: 'https://butonks.com/pjese-per-kompjuter/',
    isDemo: false,
  },
  {
    id: 'egs',
    name: 'EGS',
    website: 'https://egs-ks.com',
    componentsUrl: 'https://egs-ks.com/collections/pjese-per-desktop',
    isDemo: false,
  },
  {
    id: 'betatech',
    name: 'BetaTech',
    website: 'https://betatech-ks.net',
    componentsUrl: 'https://betatech-ks.net/collections/pjese-per-pc',
    isDemo: false,
  },
  {
    id: 'startech24',
    name: 'Star Tech',
    website: 'https://startech24.com',
    isDemo: false,
  },
]

export type OfferFormat = Extract<
  Offer['source'],
  'csv' | 'google-merchant' | 'shopify'
>

export interface StoreAdapter {
  /** File formats this store can provide, the preferred one first. */
  formats: readonly OfferFormat[]
  read: (format: OfferFormat, text: string) => RawOfferFile
}

const read =
  (store: Store): StoreAdapter['read'] =>
  (format, text) => {
    if (format === 'shopify') return readShopifyExport(text, store.website)
    if (format === 'google-merchant') return readMerchantFeed(text)
    return readOfferCsv(text)
  }

// Assumed from the platform each site appears to run on; no store has confirmed
// which export it can provide.
const FORMATS: Record<string, readonly OfferFormat[]> = {
  gjirafa50: ['google-merchant', 'csv'],
  buton: ['google-merchant', 'csv'],
  egs: ['shopify', 'google-merchant', 'csv'],
  betatech: ['shopify', 'google-merchant', 'csv'],
  startech24: ['csv'],
}

export function adapterFor(store: Store): StoreAdapter {
  return {
    formats: FORMATS[store.id] ?? ['csv', 'google-merchant', 'shopify'],
    read: read(store),
  }
}
