import type { QualityReport } from '@/catalogue/quality'
import type { IssueCode, ImportRow } from '@/import/types'
import type { OfferFormat } from '@/store-integrations/stores'

const issues: Record<IssueCode, string> = {
  malformed: 'The row has more or fewer cells than the header.',
  invalid: '{column}: “{value}” is not valid.',
  required: '{column} is missing.',
  duplicate: 'An earlier row in this file is the same product.',
  conflict:
    'It matches more than one product, or a different kind of part: {value}',
  unmatched: 'No product in the catalogue is this exact model: {value}',
  ambiguous: 'Several products match “{value}”. Add a barcode or part number.',
  wrongSite: 'The link is not on this store’s website: {value}',
}
const rowStatuses: Record<ImportRow<never>['status'], string> = {
  new: 'New',
  update: 'Update',
  unchanged: 'No change',
  rejected: 'Rejected',
}
const formats: Record<OfferFormat, string> = {
  csv: 'BuildMyPC template (CSV)',
  shopify: 'Shopify product export (CSV)',
  'google-merchant': 'Google Merchant feed (XML)',
}
const quality: Record<keyof QualityReport, string> = {
  drafts: 'Drafts, hidden from visitors',
  unidentified: 'No barcode or part number',
  incomplete: 'Missing specifications',
  unlisted: 'No store lists it',
  staleOffers: 'Outdated prices',
  unverifiedOffers: 'Prices not yet checked by us',
}

export const admin = {
  title: 'Administration',
  localNote:
    'No database is connected. Changes here stay in this browser and nobody else sees them.',
  nav: 'Administration pages',
  overview: 'Overview',
  products: 'Products',
  stores: 'Stores',
  import: 'Import',
  activity: 'Activity',

  quality,
  qualityTitle: 'Data quality',
  allGood: 'Nothing needs attention.',
  andMore: (n: number) => `and ${n} more`,
  categories: 'Categories shown to visitors',

  newProduct: 'New product',
  editProduct: 'Edit product',
  kind: 'Kind of part',
  name: 'Exact model name',
  status: 'Status',
  statuses: {
    approved: 'Approved, visible to visitors',
    draft: 'Draft, hidden',
  },
  imageUrl: 'Image link',
  imageHint: 'Only images you are allowed to use. Must start with https://',
  sourceUrl: 'Link to the manufacturer’s specifications',
  specsTitle: 'Specifications',
  specsNote:
    'Copy values from the manufacturer. Leave a field empty if it is unknown, and write “none” or 0 if there are none.',
  specHints: {
    list: (options: string) =>
      options
        ? `Separate with semicolons. Allowed: ${options}`
        : 'Separate with semicolons.',
    cpuSupport: 'For example: Ryzen 7000; Ryzen 9000@2.0 (series@minimum BIOS)',
    storageConnectors: 'For example: M.2 NVMe=2; SATA=4',
    powerConnectors: 'For example: sixPin=0; eightPin=2; twelveVhpwr=0',
  },
  unknown: 'Unknown',
  save: 'Save',
  saved: 'Saved',
  delete: 'Delete',
  edit: 'Edit',
  confirmDelete: (name: string) => `Delete “${name}”? This cannot be undone.`,
  inUse:
    'This could not be deleted. If saved builds use it, set it to draft instead.',
  invalid: 'Check this value.',
  required: 'Fill this in.',
  duplicateProduct: 'Another product is the same exact model.',
  failed: 'The change was not saved. Try again.',

  offersTitle: 'Store prices',
  noStores: 'Add a store first.',
  addOffer: 'Add or replace a price',
  productUrl: 'Link to the product on the store’s site',
  sku: 'Store’s product code',
  wrongSite: 'The link must be on the store’s website.',
  confirmOffer: 'I checked it: price is correct today',
  checkedByUs: 'Checked by us',

  newStore: 'New store',
  storeName: 'Store name',
  website: 'Website',
  componentsUrl: 'Link to its PC components',
  offerCount: (n: number) => (n === 1 ? '1 price' : `${n} prices`),

  importTitle: 'Import a file',
  importProducts: 'Products',
  importOffers: 'Store prices',
  what: 'What does the file contain?',
  store: 'Store',
  format: 'File format',
  template: 'Download empty template',
  export: 'Download current products',
  file: 'File',
  fileHint: 'CSV or XML, up to 5 MB and 10,000 rows. Nothing is saved yet.',
  tooLarge: 'The file is larger than 5 MB or has more than 10,000 rows.',
  unreadable: 'The file could not be read.',
  missingColumns: (names: string) =>
    `Nothing can be imported. Missing: ${names}`,
  unknownColumns: (names: string) => `Ignored columns: ${names}`,
  row: 'Row',
  item: 'Item',
  result: 'Result',
  rowStatuses,
  issues,
  issueNote: 'Details',
  commit: (n: number) => (n === 1 ? 'Import 1 row' : `Import ${n} rows`),
  nothingToImport: 'There is nothing to import.',
  imported: (accepted: number, rejected: number) =>
    `Imported: ${accepted}. Rejected: ${rejected}.`,
  shownOf: (shown: number, total: number) =>
    `Showing the first ${shown} of ${total} rows, rejected rows first.`,
  downloadIssues: 'Download rejected rows',
  formats,

  runs: 'Imports',
  noRuns: 'No imports yet.',
  runResult: (accepted: number, rejected: number) =>
    `${accepted} imported, ${rejected} rejected`,
  audit: 'Changes',
  noAudit: 'No changes yet.',
}
