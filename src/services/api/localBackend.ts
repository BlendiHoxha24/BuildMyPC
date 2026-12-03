import { z } from 'zod'
import { localCatalogue } from '@/catalogue/demoData'
import { catalogueSchema, type Catalogue } from '@/catalogue/schemas'
import {
  auditEntrySchema,
  importRunSchema,
  priceRecordSchema,
  type Backend,
  type NewImportRun,
} from '@/services/api/backend'
import { savedBuildSchema } from '@/types/build'

const STORAGE_KEY = 'buildmypc.local'

const databaseSchema = z.object({
  /** Absent until an administrator changes the demo catalogue. */
  catalogue: catalogueSchema.optional(),
  prices: z.array(priceRecordSchema.extend({ productId: z.string() })),
  builds: z.array(savedBuildSchema),
  runs: z.array(importRunSchema),
  audit: z.array(auditEntrySchema),
})
type Database = z.infer<typeof databaseSchema>

const empty = (): Database => ({ prices: [], builds: [], runs: [], audit: [] })

function read(storage: Storage): Database {
  const text = storage.getItem(STORAGE_KEY)
  if (!text) return empty()
  try {
    return databaseSchema.parse(JSON.parse(text))
  } catch (error) {
    // Keep the unreadable data for recovery instead of overwriting it.
    console.error('Saved data could not be read and was set aside', error)
    storage.setItem(`${STORAGE_KEY}.unreadable`, text)
    storage.removeItem(STORAGE_KEY)
    return empty()
  }
}

/** Keeps everything in this browser, starting from the demo catalogue. */
export function createLocalBackend(storage: Storage): Backend {
  const now = () => new Date().toISOString()
  const catalogueOf = (db: Database) => db.catalogue ?? localCatalogue

  async function update<T>(change: (db: Database) => T): Promise<T> {
    const db = read(storage)
    const result = change(db)
    storage.setItem(STORAGE_KEY, JSON.stringify(db))
    return Promise.resolve(result)
  }

  function log(db: Database, table: string, rowId: string, action: string) {
    const id = (db.audit[0]?.id ?? 0) + 1
    const entry = { id, table, rowId, action, changed: [], createdAt: now() }
    db.audit = [entry, ...db.audit].slice(0, 200)
  }

  function logRun(db: Database, run: NewImportRun | undefined) {
    if (!run) return
    const id = (db.runs[0]?.id ?? 0) + 1
    db.runs = [{ ...run, id, createdAt: now() }, ...db.runs].slice(0, 100)
  }

  const updateCatalogue = (change: (c: Catalogue, db: Database) => Catalogue) =>
    update((db) => {
      db.catalogue = change(catalogueOf(db), db)
    })

  const updateBuild = (id: string, change: Partial<Database['builds'][0]>) =>
    update((db) => {
      db.builds = db.builds.map((build) =>
        build.id === id ? { ...build, ...change } : build,
      )
    })

  return {
    catalogue: () => Promise.resolve(catalogueOf(read(storage))),
    priceHistory: (productId) =>
      Promise.resolve(
        read(storage).prices.filter((record) => record.productId === productId),
      ),

    listBuilds: () => Promise.resolve(read(storage).builds),
    saveBuild: (build) =>
      update((db) => {
        const existing = db.builds.find(({ id }) => id === build.id)
        const id = existing?.id ?? crypto.randomUUID()
        const shareToken = existing?.shareToken ?? null
        const saved = { ...build, id, shareToken, updatedAt: now() }
        db.builds = [saved, ...db.builds.filter((other) => other.id !== id)]
        return id
      }),
    renameBuild: (id, name) => updateBuild(id, { name, updatedAt: now() }),
    deleteBuild: (id) =>
      update((db) => {
        db.builds = db.builds.filter((build) => build.id !== id)
      }),
    setBuildSharing: async (id, isShared) => {
      const shareToken = isShared ? crypto.randomUUID() : null
      await updateBuild(id, { shareToken })
      return shareToken
    },
    sharedBuild: (token) => {
      const build = read(storage).builds.find((b) => b.shareToken === token)
      if (!build) return Promise.resolve(null)
      const { name, requirements, items, updatedAt } = build
      return Promise.resolve({
        name,
        budget: requirements.budget,
        items,
        updatedAt,
      })
    },

    saveProducts: (products, run) =>
      updateCatalogue((catalogue, db) => {
        logRun(db, run)
        for (const { id } of products) log(db, 'products', id, 'save')
        const ids = new Set(products.map(({ id }) => id))
        const others = catalogue.products.filter(({ id }) => !ids.has(id))
        return { ...catalogue, products: [...others, ...products] }
      }),
    deleteProduct: (id) =>
      updateCatalogue((catalogue, db) => {
        log(db, 'products', id, 'delete')
        return {
          ...catalogue,
          products: catalogue.products.filter((product) => product.id !== id),
          offers: catalogue.offers.filter((offer) => offer.productId !== id),
        }
      }),
    saveStore: (store) =>
      updateCatalogue((catalogue, db) => {
        log(db, 'stores', store.id, 'save')
        const others = catalogue.stores.filter(({ id }) => id !== store.id)
        return { ...catalogue, stores: [...others, store] }
      }),
    deleteStore: (id) =>
      updateCatalogue((catalogue, db) => {
        log(db, 'stores', id, 'delete')
        return {
          ...catalogue,
          stores: catalogue.stores.filter((store) => store.id !== id),
          offers: catalogue.offers.filter((offer) => offer.storeId !== id),
        }
      }),
    saveOffers: (offers, run) =>
      updateCatalogue((catalogue, db) => {
        logRun(db, run)
        const key = (o: { productId: string; storeId: string }) =>
          `${o.productId} @ ${o.storeId}`
        const previous = new Map(catalogue.offers.map((o) => [key(o), o]))
        for (const offer of offers) {
          const { productId, storeId, price, lastCheckedAt } = offer
          if (previous.get(key(offer))?.price !== price) {
            db.prices.unshift({
              productId,
              storeId,
              price,
              recordedAt: lastCheckedAt,
            })
          }
          log(db, 'product_offers', key(offer), 'save')
          previous.set(key(offer), offer)
        }
        return { ...catalogue, offers: [...previous.values()] }
      }),
    deleteOffer: (productId, storeId) =>
      updateCatalogue((catalogue, db) => {
        log(db, 'product_offers', `${productId} @ ${storeId}`, 'delete')
        return {
          ...catalogue,
          offers: catalogue.offers.filter(
            (o) => o.productId !== productId || o.storeId !== storeId,
          ),
        }
      }),
    setCategoryVisible: (category, isVisible) =>
      updateCatalogue((catalogue, db) => {
        log(db, 'categories', category, 'update')
        const others = catalogue.hiddenCategories.filter((c) => c !== category)
        return {
          ...catalogue,
          hiddenCategories: isVisible ? others : [...others, category],
        }
      }),
    importRuns: () => Promise.resolve(read(storage).runs),
    auditLog: () => Promise.resolve(read(storage).audit),
  }
}
