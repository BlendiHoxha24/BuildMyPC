import { z } from 'zod'
import type { Catalogue, Offer, Product, Store } from '@/catalogue/schemas'
import type { BuildDraft, SavedBuild, SharedBuild } from '@/types/build'
import type { ComponentCategory } from '@/types/component'

export const priceRecordSchema = z.object({
  storeId: z.string(),
  price: z.number(),
  recordedAt: z.string(),
})

export const importRunSchema = z.object({
  id: z.number(),
  kind: z.enum(['products', 'offers']),
  source: z.string(),
  storeId: z.string().nullable(),
  accepted: z.number(),
  rejected: z.number(),
  errors: z.array(z.string()),
  createdAt: z.string(),
})

export const auditEntrySchema = z.object({
  id: z.number(),
  table: z.string(),
  rowId: z.string(),
  action: z.string(),
  changed: z.array(z.string()),
  createdAt: z.string(),
})

export type PriceRecord = z.infer<typeof priceRecordSchema>
export type ImportRun = z.infer<typeof importRunSchema>
export type AuditEntry = z.infer<typeof auditEntrySchema>
export type NewImportRun = Omit<ImportRun, 'id' | 'createdAt'>

/**
 * Everything the app reads and writes. Implemented by Supabase, and by browser
 * storage while no database is connected.
 */
export interface Backend {
  catalogue: () => Promise<Catalogue>
  priceHistory: (productId: string) => Promise<PriceRecord[]>

  listBuilds: () => Promise<SavedBuild[]>
  /** Creates the build, or replaces the one with the same id. */
  saveBuild: (build: BuildDraft) => Promise<string>
  renameBuild: (id: string, name: string) => Promise<void>
  deleteBuild: (id: string) => Promise<void>
  /** Returns the share token, or null once sharing is off. */
  setBuildSharing: (id: string, isShared: boolean) => Promise<string | null>
  sharedBuild: (token: string) => Promise<SharedBuild | null>

  saveProducts: (products: Product[], run?: NewImportRun) => Promise<void>
  deleteProduct: (id: string) => Promise<void>
  saveStore: (store: Store) => Promise<void>
  deleteStore: (id: string) => Promise<void>
  saveOffers: (offers: Offer[], run?: NewImportRun) => Promise<void>
  deleteOffer: (productId: string, storeId: string) => Promise<void>
  setCategoryVisible: (
    category: ComponentCategory,
    isVisible: boolean,
  ) => Promise<void>
  importRuns: () => Promise<ImportRun[]>
  auditLog: () => Promise<AuditEntry[]>
}
