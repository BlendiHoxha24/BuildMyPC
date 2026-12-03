import { z } from 'zod'
import { specSchemas } from '@/catalogue/specs'
import type { ComponentCategory } from '@/types/component'

const productOf = <C extends ComponentCategory>(category: C) =>
  z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    category: z.literal(category),
    specs: specSchemas[category],
  })

/** A canonical product, independent of any store that sells it. */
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
  id: z.string().min(1),
  name: z.string().min(1),
})

/** One store's listing of a canonical product. */
export const offerSchema = z.object({
  productId: z.string().min(1),
  storeId: z.string().min(1),
  price: z.number().positive(),
  currency: z.literal('EUR'),
  availability: z.enum(['in-stock', 'out-of-stock', 'unknown']),
  // Rendered as a link, so only web URLs are accepted (no javascript: etc.).
  productUrl: z.url({ protocol: /^https?$/ }),
  lastCheckedAt: z.iso.datetime(),
})

export type Product = z.infer<typeof productSchema>
export type Store = z.infer<typeof storeSchema>
export type Offer = z.infer<typeof offerSchema>
