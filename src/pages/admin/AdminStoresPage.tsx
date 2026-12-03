import { useSuspenseQuery } from '@tanstack/react-query'
import { useState, type SubmitEvent } from 'react'
import { storeSchema, type Store } from '@/catalogue/schemas'
import { SaveNotice } from '@/components/admin/SaveNotice'
import { secondaryButton } from '@/components/ui/buttonStyles'
import { TextField } from '@/components/ui/Field'
import { Page } from '@/components/ui/Page'
import { Tag } from '@/components/ui/Tag'
import { useLocale } from '@/hooks/useLocale'
import { useSave } from '@/hooks/useSave'
import { slug } from '@/import/products'
import { backend } from '@/services/api'
import { catalogueQuery } from '@/services/api/queries'

function StoreForm({ store }: { store?: Store }) {
  const { admin } = useLocale().messages
  const save = useSave()
  const [errors, setErrors] = useState<ReadonlySet<PropertyKey>>(new Set())

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form)) as Record<
      string,
      string
    >
    const result = storeSchema.safeParse({
      id: store?.id ?? slug(values.name ?? '').slice(0, 40),
      name: values.name,
      website: values.website || undefined,
      componentsUrl: values.componentsUrl || undefined,
      isDemo: store?.isDemo ?? false,
    })
    setErrors(
      new Set(result.error?.issues.map(({ path }) => path[0] ?? 'name')),
    )
    if (!result.success) return
    save.mutate(() => backend.saveStore(result.data), {
      onSuccess: () => {
        if (!store) form.reset()
      },
    })
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4 py-4">
      <div className="grid items-start gap-5 md:grid-cols-3">
        <TextField
          label={admin.storeName}
          name="name"
          defaultValue={store?.name}
          error={
            errors.has('name') || errors.has('id') ? admin.invalid : undefined
          }
        />
        <TextField
          label={admin.website}
          name="website"
          placeholder="https://"
          defaultValue={store?.website}
          error={errors.has('website') ? admin.invalid : undefined}
        />
        <TextField
          label={admin.componentsUrl}
          name="componentsUrl"
          placeholder="https://"
          defaultValue={store?.componentsUrl}
          error={errors.has('componentsUrl') ? admin.invalid : undefined}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className={secondaryButton}
          disabled={save.isPending}
        >
          {admin.save}
        </button>
        {store && (
          <button
            type="button"
            className={secondaryButton}
            disabled={save.isPending}
            onClick={() => {
              if (window.confirm(admin.confirmDelete(store.name))) {
                save.mutate(() => backend.deleteStore(store.id))
              }
            }}
          >
            {admin.delete}
          </button>
        )}
        <SaveNotice save={save} />
      </div>
    </form>
  )
}

export function AdminStoresPage() {
  const { admin, catalogue: text } = useLocale().messages
  const { data: catalogue } = useSuspenseQuery(catalogueQuery)
  const summary =
    'flex min-h-12 cursor-pointer flex-wrap items-center gap-3 py-3 font-medium'
  return (
    <Page title={admin.stores}>
      <div className="mt-8">
        {catalogue.stores.map((store) => (
          <details key={store.id} className="border-b border-edge">
            <summary className={summary}>
              {store.name}
              <span className="text-ink-soft">
                {admin.offerCount(
                  catalogue.offers.filter((o) => o.storeId === store.id).length,
                )}
              </span>
              {store.isDemo && <Tag>{text.sample}</Tag>}
            </summary>
            <StoreForm store={store} />
          </details>
        ))}
        <details className="border-b border-edge">
          <summary className={summary}>{admin.newStore}</summary>
          <StoreForm />
        </details>
      </div>
    </Page>
  )
}
