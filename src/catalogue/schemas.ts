import { z } from 'zod'
import { specSchemas } from '@/catalogue/specs'
import { COMPONENT_CATEGORIES, type ComponentCategory } from '@/types/component'

const id = z.string().regex(/^[a-z0-9-]{2,120}$/)
const httpsUrl = z.url({ protocol: /^https$/ })

const productOf = <C extends ComponentCategory>(category: C) =>
  z.object({
    id,
    category: z.literal(category),
    /** Who makes this exact product, such as the card's maker, not the chip's. */
    brand: z.string().trim().min(1).max(60),
    /** The full, exact model name. */
    name: z.string().trim().min(1).max(200),
    /** Manufacturer part number. */
    mpn: z.string().trim().min(1).max(80).optional(),
    gtin: z
      .string()
      .regex(/^\d{8,14}$/)
      .optional(),
    specs: specSchemas[category],
    imageUrl: httpsUrl.optional(),
    /** Where the specifications were taken from. */
    sourceUrl: httpsUrl.optional(),
    status: z.enum(['draft', 'approved']),
    isDemo: z.boolean(),
  })

/** A canonical product: one exact model, independent of any store. */
export const productSchema = z.discriminatedUnion('category', [
  productOf('cpu'),
  productOf('motherboard'),
  productOf('ram'),
  productOf('gpu'),
  productOf('storage'),
  productOf('psu'),
  productOf('case'),
  productOf('cooler'),
])

export const storeSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{2,40}$/),
  name: z.string().trim().min(1).max(80),
  website: httpsUrl.optional(),
  componentsUrl: httpsUrl.optional(),
  isDemo: z.boolean(),
})

/** One store's listing of a canonical product. */
export const offerSchema = z.object({
  productId: id,
  storeId: z.string().min(1),
  price: z.number().positive().max(99_999_999),
  currency: z.literal('EUR'),
  availability: z.enum(['in-stock', 'out-of-stock', 'unknown']),
  // Rendered as a link, so only web URLs are accepted (no javascript: etc.).
  productUrl: z.url({ protocol: /^https?$/ }),
  sku: z.string().min(1).max(80).optional(),
  source: z.enum(['demo', 'manual', 'csv', 'google-merchant', 'shopify']),
  /** An administrator has compared this listing with the store's page. */
  isVerified: z.boolean(),
  lastCheckedAt: z.iso.datetime({ offset: true }),
})

export const catalogueSchema = z.object({
  products: z.array(productSchema),
  stores: z.array(storeSchema),
  offers: z.array(offerSchema),
  hiddenCategories: z.array(z.enum(COMPONENT_CATEGORIES)),
})

export type Product = z.infer<typeof productSchema>
export type Store = z.infer<typeof storeSchema>
export type Offer = z.infer<typeof offerSchema>
export type Catalogue = z.infer<typeof catalogueSchema>
