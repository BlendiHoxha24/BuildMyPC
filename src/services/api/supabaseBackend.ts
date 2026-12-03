import type { SupabaseClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { catalogueSchema } from '@/catalogue/schemas'
import {
  auditEntrySchema,
  importRunSchema,
  priceRecordSchema,
  type Backend,
} from '@/services/api/backend'
import { savedBuildSchema, sharedBuildSchema } from '@/types/build'

/** Thin client for the SQL functions in supabase/migrations. */
export function createSupabaseBackend(client: SupabaseClient): Backend {
  async function call(name: string, args: object = {}): Promise<unknown> {
    const response = await client.rpc(name, args)
    const { error } = response
    if (error) throw new Error(error.message, { cause: error })
    return response.data
  }
  async function run(name: string, args: object): Promise<void> {
    await call(name, args)
  }

  return {
    catalogue: async () => catalogueSchema.parse(await call('get_catalogue')),
    priceHistory: async (product) =>
      priceRecordSchema
        .array()
        .parse(await call('get_price_history', { product })),

    listBuilds: async () =>
      savedBuildSchema.array().parse(await call('list_builds')),
    saveBuild: async (build) =>
      z.string().parse(await call('save_build', { build })),
    renameBuild: (build, name) =>
      run('rename_build', { build, new_name: name }),
    deleteBuild: (build) => run('delete_build', { build }),
    setBuildSharing: async (build, shared) =>
      z
        .string()
        .nullable()
        .parse(await call('set_build_sharing', { build, shared })),
    sharedBuild: async (token) => {
      // Postgres rejects anything that is not a UUID; here it is just unknown.
      if (!z.uuid().safeParse(token).success) return null
      const build = await call('get_shared_build', { token })
      return sharedBuildSchema.nullable().parse(build)
    },

    saveProducts: (products, importRun) =>
      run('save_products', { products, run: importRun ?? null }),
    deleteProduct: (product) => run('delete_product', { product }),
    saveStore: (store) => run('save_store', { store }),
    deleteStore: (store) => run('delete_store', { store }),
    saveOffers: (offers, importRun) =>
      run('save_offers', { offers, run: importRun ?? null }),
    deleteOffer: (product, store) => run('delete_offer', { product, store }),
    setCategoryVisible: (category, visible) =>
      run('set_category_visible', { category, visible }),
    importRuns: async () =>
      importRunSchema.array().parse(await call('list_import_runs')),
    auditLog: async () =>
      auditEntrySchema.array().parse(await call('list_audit_log')),
  }
}
