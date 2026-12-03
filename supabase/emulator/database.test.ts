// @vitest-environment node
import { readFile } from 'node:fs/promises'
import { createClient } from '@supabase/supabase-js'
import { beforeAll, describe, expect, test } from 'vitest'
import { demoCatalogue, demoOffers, realProducts } from '@/catalogue/demoData'
import { demoProducts } from '@/catalogue/demoProducts'
import { createSupabaseBackend } from '@/services/api/supabaseBackend'
import { KNOWN_STORES } from '@/store-integrations/stores'
import type { BuildDraft } from '@/types/build'
import { createEmulator } from './emulator.ts'

type Emulator = Awaited<ReturnType<typeof createEmulator>>
let emulator: Emulator

async function connect(email?: string) {
  const client = createClient('http://emulator.test', 'publishable-key', {
    global: { fetch: emulator.fetch },
    auth: { persistSession: false, autoRefreshToken: false },
  })
  if (email) {
    const { error } = await client.auth.signUp({
      email,
      password: 'secret-123',
    })
    expect(error).toBeNull()
  }
  return createSupabaseBackend(client)
}
type Connection = Awaited<ReturnType<typeof connect>>

let visitor: Connection
let ana: Connection
let ben: Connection
let admin: Connection

const draft: BuildDraft = {
  name: 'Gaming PC',
  requirements: {
    budget: 1200,
    usage: 'gaming',
    cpuPlatform: 'any',
    gpuBrand: 'any',
    priority: 'balanced',
    software: 'secret project',
    notes: 'private note',
  },
  items: [
    { productId: 'demo-cpu', price: 190 },
    { productId: 'demo-case-glass' },
  ],
  messages: [{ role: 'user', text: 'private chat' }],
}

beforeAll(async () => {
  emulator = await createEmulator()
  visitor = await connect()
  ana = await connect('ana@example.com')
  ben = await connect('ben@example.com')
  admin = await connect('admin@example.com')
  await emulator.makeAdmin('admin@example.com')
  for (const store of demoCatalogue.stores) await admin.saveStore(store)
  await admin.saveProducts(demoProducts)
  await admin.saveOffers(demoOffers)
}, 60_000)

describe('catalogue', () => {
  test('survives the round trip through the database unchanged', async () => {
    const { products, offers, stores } = await visitor.catalogue()
    const byId = (a: { id: string }, b: { id: string }) =>
      a.id.localeCompare(b.id)
    expect(products.sort(byId)).toEqual([...demoProducts].sort(byId))
    expect(stores.sort(byId)).toEqual([...demoCatalogue.stores].sort(byId))
    expect(offers).toHaveLength(demoOffers.length)
  })

  test('drafts and their offers are visible to administrators only', async () => {
    const product = demoProducts[0]!
    await admin.saveProducts([{ ...product, status: 'draft' }])
    const seen = await visitor.catalogue()
    expect(seen.products.some(({ id }) => id === product.id)).toBe(false)
    expect(seen.offers.some((o) => o.productId === product.id)).toBe(false)
    expect(await visitor.priceHistory(product.id)).toEqual([])
    const all = await admin.catalogue()
    expect(all.products.some(({ id }) => id === product.id)).toBe(true)
    await admin.saveProducts([product])
  })

  test('a changed price is added to the history once', async () => {
    const offer = { ...demoOffers[0]!, price: 175 }
    await admin.saveOffers([offer])
    await admin.saveOffers([offer])
    const prices = (await visitor.priceHistory(offer.productId))
      .filter(({ storeId }) => storeId === offer.storeId)
      .map(({ price }) => price)
    expect(prices).toEqual([175, 200])
  })

  test('the database rejects a second product with the same identifiers', async () => {
    const product = { ...demoProducts[0]!, mpn: 'ABC-1', gtin: '12345678' }
    await admin.saveProducts([product])
    await expect(
      admin.saveProducts([{ ...product, id: 'copy', gtin: undefined }]),
    ).rejects.toThrow(/products_brand_mpn/)
    await expect(
      admin.saveProducts([{ ...product, id: 'copy', mpn: undefined }]),
    ).rejects.toThrow(/gtin/)
  })
})

describe('administration', () => {
  test.each([
    ['saveProducts', (b: Connection) => b.saveProducts(demoProducts)],
    ['deleteProduct', (b: Connection) => b.deleteProduct('demo-cpu')],
    ['saveStore', (b: Connection) => b.saveStore(demoCatalogue.stores[0]!)],
    ['deleteStore', (b: Connection) => b.deleteStore('store-a')],
    ['saveOffers', (b: Connection) => b.saveOffers(demoOffers)],
    ['deleteOffer', (b: Connection) => b.deleteOffer('demo-cpu', 'store-a')],
    [
      'setCategoryVisible',
      (b: Connection) => b.setCategoryVisible('cpu', false),
    ],
  ])('%s is refused to visitors and ordinary users', async (_name, action) => {
    await expect(action(visitor)).rejects.toThrow(/permission denied/)
    await expect(action(ana)).rejects.toThrow(/Administrator access required/)
  })

  test('row security holds even without the functions', async () => {
    const user = (await emulator.findUser('email', 'ana@example.com'))!
    const as = (sql: string) => emulator.queryAs(user.id, sql)
    await as("update public.products set name = 'hacked'")
    await as('delete from public.product_offers')
    const { products, offers } = await visitor.catalogue()
    expect(products.some(({ name }) => name === 'hacked')).toBe(false)
    expect(offers.length).toBeGreaterThan(0)
    await expect(
      as("update public.profiles set role = 'admin'"),
    ).rejects.toThrow(/permission denied/)
    await expect(as('select * from public.assistant_usage')).rejects.toThrow(
      /permission denied/,
    )
  })

  test('imports are logged and changes audited, for administrators only', async () => {
    await admin.saveOffers([{ ...demoOffers[0]!, price: 170 }], {
      kind: 'offers',
      source: 'csv',
      storeId: 'store-a',
      accepted: 1,
      rejected: 2,
      errors: ['row 3'],
    })
    expect((await admin.importRuns())[0]).toMatchObject({
      accepted: 1,
      rejected: 2,
      errors: ['row 3'],
    })
    expect((await admin.auditLog())[0]).toMatchObject({
      table: 'product_offers',
      action: 'update',
    })
    expect((await admin.auditLog())[0]?.changed).toContain('price')
    expect(await ana.importRuns()).toEqual([])
    expect(await ana.auditLog()).toEqual([])
  })

  test('categories can be hidden', async () => {
    await admin.setCategoryVisible('cooler', false)
    expect((await visitor.catalogue()).hiddenCategories).toEqual(['cooler'])
    await admin.setCategoryVisible('cooler', true)
  })
})

describe('saved builds', () => {
  test('can be saved, reopened, renamed, replaced and deleted', async () => {
    const id = await ana.saveBuild(draft)
    const [saved] = await ana.listBuilds()
    expect(saved).toMatchObject({ ...draft, id, shareToken: null })
    await ana.renameBuild(id, '  New name ')
    await ana.saveBuild({ ...draft, id, name: 'Third', items: [] })
    expect(await ana.listBuilds()).toMatchObject([{ name: 'Third', items: [] }])
    await ana.deleteBuild(id)
    expect(await ana.listBuilds()).toEqual([])
  })

  test('are limited in number, but can still be saved again', async () => {
    const { id: userId } = (await emulator.findUser(
      'email',
      'ben@example.com',
    ))!
    const id = await ben.saveBuild(draft)
    await emulator.db.query(
      `insert into public.builds (user_id, name, requirements)
       select $1, 'Filler', '{}' from generate_series(2, 200)`,
      [userId],
    )
    await expect(ben.saveBuild(draft)).rejects.toThrow()
    expect(await ben.saveBuild({ ...draft, id, name: 'Again' })).toBe(id)
    await emulator.db.query('delete from public.builds where user_id = $1', [
      userId,
    ])
  })

  test('are out of reach for everyone else', async () => {
    const id = await ana.saveBuild(draft)
    expect(await ben.listBuilds()).toEqual([])
    expect(await admin.listBuilds()).toEqual([])
    await ben.renameBuild(id, 'stolen')
    await ben.deleteBuild(id)
    expect(await ben.setBuildSharing(id, true)).toBeNull()
    await expect(ben.saveBuild({ ...draft, id })).rejects.toThrow(/row-level/)
    await expect(visitor.saveBuild(draft)).rejects.toThrow(/permission denied/)
    expect(await ana.listBuilds()).toMatchObject([{ ...draft, id }])
    await ana.deleteBuild(id)
  })

  test('shared links reveal only the parts, and can be revoked', async () => {
    const id = await ana.saveBuild(draft)
    const token = (await ana.setBuildSharing(id, true))!
    expect(await ana.setBuildSharing(id, true)).toBe(token)

    const shared = await visitor.sharedBuild(token)
    expect(shared).toMatchObject({ name: 'Gaming PC', budget: 1200 })
    expect(shared?.items).toHaveLength(2)
    const raw = await emulator.queryAs(
      '',
      'select public.get_shared_build($1)',
      [token],
    )
    expect(JSON.stringify(raw)).not.toMatch(/private|secret|user|ana/i)

    expect(await ana.setBuildSharing(id, false)).toBeNull()
    expect(await visitor.sharedBuild(token)).toBeNull()
    expect(await ana.setBuildSharing(id, true)).not.toBe(token)
    await ana.deleteBuild(id)
  })

  test('a product used in a build can be archived but not deleted', async () => {
    const id = await ana.saveBuild(draft)
    await expect(admin.deleteProduct('demo-cpu')).rejects.toThrow(/foreign key/)
    await ana.deleteBuild(id)
  })
})

test('the assistant quota is per user and runs out', async () => {
  const take = async (email: string) => {
    const user = await emulator.findUser('email', email)
    const [row] = await emulator.queryAs<{ ok: boolean }>(
      user!.id,
      'select public.take_assistant_quota() as ok',
    )
    return row?.ok
  }
  for (let i = 0; i < 40; i++) expect(await take('ana@example.com')).toBe(true)
  expect(await take('ana@example.com')).toBe(false)
  expect(await take('ben@example.com')).toBe(true)
})

test('deleting an account removes its private data', async () => {
  const leaver = await connect('leaver@example.com')
  await leaver.saveBuild(draft)
  const user = (await emulator.findUser('email', 'leaver@example.com'))!
  await emulator.queryAs(user.id, 'select public.delete_account()')
  const { rows } = await emulator.db.query(
    'select 1 from public.builds where user_id = $1',
    [user.id],
  )
  expect(rows).toEqual([])
})

test('a new database starts with the real stores and products', async () => {
  const fresh = await createEmulator()
  for (const file of ['seed.sql', 'products.sql']) {
    const path = new URL(`../${file}`, import.meta.url)
    await fresh.db.exec(await readFile(path, 'utf8'))
  }
  const client = createClient('http://emulator.test', 'publishable-key', {
    global: { fetch: fresh.fetch },
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { products, stores } = await createSupabaseBackend(client).catalogue()
  const byId = (a: { id: string }, b: { id: string }) =>
    a.id.localeCompare(b.id)
  expect(products.sort(byId)).toEqual(realProducts.toSorted(byId))
  expect(stores.sort(byId)).toEqual(KNOWN_STORES.toSorted(byId))
})
