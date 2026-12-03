import type { Offer, Product, Store } from '@/catalogue/schemas'

// DEMO DATA. Products, stores and prices are invented. Anything that renders
// this must label it as sample data.

export const demoStores: Store[] = [
  { id: 'store-a', name: 'Store A' },
  { id: 'store-b', name: 'Store B' },
  { id: 'store-c', name: 'Store C' },
]

export const demoProducts: Product[] = [
  { id: 'demo-cpu', category: 'cpu', name: 'Sample processor' },
  { id: 'demo-board', category: 'motherboard', name: 'Sample motherboard' },
  { id: 'demo-gpu', category: 'gpu', name: 'Sample graphics card' },
  { id: 'demo-psu', category: 'psu', name: 'Sample power supply' },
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
]
