import type { Sort } from '@/catalogue/search'
import type { Offer } from '@/catalogue/schemas'

const sorts: Record<Sort, string> = {
  name: 'Name',
  cheapest: 'Lowest price',
  dearest: 'Highest price',
}
const availability: Record<Offer['availability'], string> = {
  'in-stock': 'In stock',
  'out-of-stock': 'Sold out',
  unknown: 'Ask the store',
}

export const catalogue = {
  title: 'Components',
  intro:
    'Exact models, with prices from stores in Kosovo. You buy from the store, not from us.',
  demoNotice:
    'Sample data. The products, specifications and prices marked “Sample” are invented.',
  sample: 'Sample',
  all: 'All parts',
  categories: 'Categories',
  search: 'Search',
  searchHint: 'Brand, model or part number',
  brand: 'Brand',
  anyBrand: 'Any brand',
  minPrice: 'Price from (€)',
  maxPrice: 'Price to (€)',
  sort: 'Sort by',
  sorts,
  clear: 'Clear filters',
  count: (n: number) => (n === 1 ? '1 part' : `${n} parts`),
  noResults: 'No parts match these filters.',
  empty: 'The catalogue has no parts yet.',
  pages: 'Pages',
  page: (page: number, total: number) => `Page ${page} of ${total}`,
  previous: 'Previous',
  next: 'Next',
  from: 'From',
  noPrice: 'No price',
  storeCount: (n: number) => (n === 1 ? '1 store' : `${n} stores`),

  compare: 'Compare',
  compareTitle: 'Compare parts',
  compareSelected: (n: number) => `Compare ${n} parts`,
  compareHint: 'Select up to 4 parts to compare them.',
  compareEmpty:
    'Choose a category in the catalogue, then select the parts to compare.',
  browse: 'Browse components',
  remove: 'Remove',

  specs: 'Specifications',
  specSource: 'Source of these specifications',
  unknownSpec: 'Not specified',
  yes: 'Yes',
  no: 'No',
  none: 'None',
  partNumber: 'Part number',
  barcode: 'Barcode',
  fit: 'With your build',
  fitEmpty: 'Choose other parts to see whether this one fits them.',

  offers: 'Prices',
  noOffers: 'No store in the catalogue lists this part.',
  store: 'Store',
  price: 'Price',
  stock: 'Availability',
  availability,
  checked: 'Last checked',
  outdated: 'Outdated',
  verified: 'Price checked by us',
  unverified: 'Not yet checked by us',
  visit: 'View at store',
  sampleOffer: 'Sample, no real page',
  newTab: '(opens in a new tab)',
  lowest: 'Lowest',
  history: 'Price changes',
  priceNote:
    'Prices and stock can change at any time. Confirm them with the store before buying.',
  notFound: 'This part is not in the catalogue',
  notFoundBody: 'It may have been removed. Look for another one.',
}

export const stores = {
  title: 'Stores',
  intro:
    'Stores in Kosovo that sell PC components. We are not affiliated with them.',
  offers: (n: number) =>
    n === 0
      ? 'No prices imported yet'
      : n === 1
        ? '1 price in the catalogue'
        : `${n} prices in the catalogue`,
  visit: 'Visit store',
  note: 'Prices come from files provided by a store or entered by an administrator. We do not collect them automatically.',
}
