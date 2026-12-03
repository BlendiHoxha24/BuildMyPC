import { demoProducts } from '@/catalogue/demoProducts'
import products from '@/catalogue/products.json'
import {
  productSchema,
  type Catalogue,
  type Offer,
  type Store,
} from '@/catalogue/schemas'
import { KNOWN_STORES } from '@/store-integrations/stores'

/**
 * Real products, with specifications read from the page in `sourceUrl`. What
 * that page does not state is left out. They have no prices.
 */
export const realProducts = productSchema.array().parse(products)

// DEMO DATA. Stores, prices and availability are invented. Anything that
// renders this must label it as sample data.

export const demoStores: Store[] = [
  { id: 'store-a', name: 'Demo store A', isDemo: true },
  { id: 'store-b', name: 'Demo store B', isDemo: true },
  { id: 'store-c', name: 'Demo store C', isDemo: true },
]

function demoOffer(
  productId: string,
  storeId: string,
  price: number,
  availability: Offer['availability'] = 'in-stock',
): Offer {
  return {
    productId,
    storeId,
    price,
    currency: 'EUR',
    availability,
    productUrl: `https://example.com/${storeId}/${productId}`,
    source: 'demo',
    isVerified: false,
    lastCheckedAt: '2026-01-01T00:00:00Z',
  }
}

export const demoOffers: Offer[] = [
  demoOffer('demo-cpu', 'store-a', 200),
  demoOffer('demo-cpu', 'store-b', 190),
  demoOffer('demo-cpu', 'store-c', 210),
  demoOffer('demo-board', 'store-a', 140),
  demoOffer('demo-board', 'store-b', 155),
  demoOffer('demo-gpu', 'store-a', 340),
  demoOffer('demo-gpu', 'store-b', 350),
  demoOffer('demo-gpu', 'store-c', 320),
  demoOffer('demo-psu', 'store-a', 80),
  demoOffer('demo-psu', 'store-b', 70, 'out-of-stock'),
  demoOffer('demo-psu', 'store-c', 85),
  demoOffer('demo-cpu-8core', 'store-a', 360),
  demoOffer('demo-cpu-intel', 'store-b', 175),
  demoOffer('demo-board-matx', 'store-c', 115),
  demoOffer('demo-board-intel', 'store-a', 105),
  demoOffer('demo-ram', 'store-b', 110),
  demoOffer('demo-ram-64', 'store-a', 205),
  demoOffer('demo-ram-ddr4', 'store-c', 45),
  demoOffer('demo-gpu-amd', 'store-b', 540),
  demoOffer('demo-gpu-high', 'store-a', 1050),
  demoOffer('demo-ssd', 'store-a', 75),
  demoOffer('demo-ssd-sata', 'store-b', 65),
  demoOffer('demo-ssd-m2-sata', 'store-c', 40),
  demoOffer('demo-psu-850', 'store-a', 130),
  demoOffer('demo-psu-sfx', 'store-c', 120),
  demoOffer('demo-case', 'store-b', 85),
  demoOffer('demo-case-compact', 'store-a', 95),
  // demo-case-glass has no offers, to exercise a part without a price.
  demoOffer('demo-cooler', 'store-a', 40),
  demoOffer('demo-cooler-low', 'store-b', 45),
  demoOffer('demo-cooler-liquid', 'store-c', 120),
]

/** Sample parts and prices, with the real stores. */
export const demoCatalogue: Catalogue = {
  products: demoProducts,
  stores: [...demoStores, ...KNOWN_STORES],
  offers: demoOffers,
  hiddenCategories: [],
}

/** The catalogue used while no database is connected. */
export const localCatalogue: Catalogue = {
  ...demoCatalogue,
  products: [...realProducts, ...demoProducts],
}
