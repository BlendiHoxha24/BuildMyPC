import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import type { Offer, Product } from '@/catalogue/schemas'
import { ImportPreviewTable } from '@/components/admin/ImportPreviewTable'
import { SaveNotice } from '@/components/admin/SaveNotice'
import { primaryButton, secondaryButton } from '@/components/ui/buttonStyles'
import { SelectField, TextField } from '@/components/ui/Field'
import { Page } from '@/components/ui/Page'
import { RadioGroup } from '@/components/ui/RadioGroup'
import { useLocale } from '@/hooks/useLocale'
import { useSave } from '@/hooks/useSave'
import { MAX_FILE_BYTES, MAX_ROWS } from '@/import/csv'
import { offerTemplate, previewOffers } from '@/import/offers'
import { previewProducts, productsToCsv } from '@/import/products'
import { describeRow, rejectedRows } from '@/import/report'
import { acceptedItems, type ImportPreview } from '@/import/types'
import { backend } from '@/services/api'
import { catalogueQuery } from '@/services/api/queries'
import { adapterFor, type OfferFormat } from '@/store-integrations/stores'
import { COMPONENT_CATEGORIES, type ComponentCategory } from '@/types/component'
import { downloadCsv } from '@/utils/download'

const MAX_LOGGED_ERRORS = 100

type Preview =
  | { kind: 'products'; result: ImportPreview<Product> }
  | { kind: 'offers'; result: ImportPreview<Offer> }

export function ImportPage() {
  const { messages } = useLocale()
  const { admin, parts } = messages
  const { data: catalogue } = useSuspenseQuery(catalogueQuery)
  const stores = catalogue.stores.filter(({ isDemo }) => !isDemo)
  const [kind, setKind] = useState<Preview['kind']>('products')
  const [category, setCategory] = useState<ComponentCategory>('cpu')
  const [storeId, setStoreId] = useState(stores[0]?.id)
  const [chosenFormat, setFormat] = useState<OfferFormat>()
  const [file, setFile] = useState<{ name: string; preview: Preview }>()
  const [error, setError] = useState('')
  const save = useSave()

  const store = stores.find(({ id }) => id === storeId)
  const formats = store ? adapterFor(store).formats : []
  const format = formats.find((f) => f === chosenFormat) ?? formats[0]

  /** A preview only holds for the choices it was made with. */
  function change(apply: () => void) {
    apply()
    setFile(undefined)
    setError('')
    save.reset()
  }

  async function open(upload: File) {
    change(() => undefined)
    if (upload.size > MAX_FILE_BYTES) return setError(admin.tooLarge)
    try {
      const text = await upload.text()
      let preview: Preview
      if (kind === 'products') {
        const result = previewProducts(category, text, catalogue.products)
        preview = { kind, result }
      } else {
        if (!store || !format) return
        const { products, offers } = catalogue
        const now = new Date().toISOString()
        const options = { format, store, products, offers, now }
        preview = { kind, result: previewOffers(text, options) }
      }
      if (preview.result.rows.length > MAX_ROWS) {
        return setError(admin.tooLarge)
      }
      setFile({ name: upload.name, preview })
    } catch {
      setError(admin.unreadable)
    }
  }

  function commit({ name, preview }: { name: string; preview: Preview }) {
    const rejected = rejectedRows(preview.result)
    const run = {
      kind: preview.kind,
      source: name,
      storeId: preview.kind === 'offers' ? (store?.id ?? null) : null,
      accepted: acceptedItems<unknown>(preview.result).length,
      rejected: rejected.length,
      errors: rejected
        .slice(0, MAX_LOGGED_ERRORS)
        .map((row) => `${row.row}: ${describeRow(row, messages)}`),
    }
    save.mutate(() =>
      preview.kind === 'products'
        ? backend.saveProducts(acceptedItems(preview.result), run)
        : backend.saveOffers(acceptedItems(preview.result), run),
    )
  }

  const accepted = file ? acceptedItems<unknown>(file.preview.result).length : 0
  return (
    <Page title={admin.importTitle}>
      <div
        className="mt-8 max-w-2xl space-y-6"
        onChange={({ target }) => {
          const input = target as unknown as HTMLInputElement
          if (input.name === 'kind') {
            change(() => setKind(input.value as Preview['kind']))
          }
        }}
      >
        <RadioGroup
          name="kind"
          legend={admin.what}
          options={['products', 'offers']}
          labels={{
            products: admin.importProducts,
            offers: admin.importOffers,
          }}
          defaultValue={kind}
        />
        {kind === 'products' ? (
          <SelectField
            label={admin.kind}
            value={category}
            onChange={({ target }) =>
              change(() => setCategory(target.value as ComponentCategory))
            }
          >
            {COMPONENT_CATEGORIES.map((id) => (
              <option key={id} value={id}>
                {parts[id]}
              </option>
            ))}
          </SelectField>
        ) : (
          <>
            <SelectField
              label={admin.store}
              value={storeId}
              onChange={({ target }) => change(() => setStoreId(target.value))}
            >
              {stores.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </SelectField>
            <SelectField
              label={admin.format}
              value={format}
              onChange={({ target }) =>
                change(() => setFormat(target.value as OfferFormat))
              }
            >
              {formats.map((id) => (
                <option key={id} value={id}>
                  {admin.formats[id]}
                </option>
              ))}
            </SelectField>
          </>
        )}
        <div className="flex flex-wrap gap-3">
          {(kind === 'products' || format === 'csv') && (
            <button
              type="button"
              className={secondaryButton}
              onClick={() =>
                kind === 'products'
                  ? downloadCsv(productsToCsv(category), `${category}.csv`)
                  : downloadCsv(offerTemplate(), 'prices.csv')
              }
            >
              {admin.template}
            </button>
          )}
          {kind === 'products' && (
            <button
              type="button"
              className={secondaryButton}
              onClick={() =>
                downloadCsv(
                  productsToCsv(category, catalogue.products),
                  `${category}-products.csv`,
                )
              }
            >
              {admin.export}
            </button>
          )}
        </div>
        <TextField
          // Emptied with the preview, so the same file can be chosen again.
          key={`${kind}-${category}-${storeId}-${format}`}
          label={admin.file}
          hint={admin.fileHint}
          error={error}
          type="file"
          accept=".csv,.xml,text/csv,text/xml"
          onClick={({ currentTarget }) => {
            currentTarget.value = ''
          }}
          onChange={({ target }) => {
            const [upload] = target.files ?? []
            if (upload) void open(upload)
          }}
        />
      </div>
      {file && (
        <div className="mt-10">
          <ImportPreviewTable preview={file.preview.result} />
          <div className="mt-6 flex flex-wrap items-center gap-4">
            {accepted === 0 ? (
              <p className="font-medium">{admin.nothingToImport}</p>
            ) : (
              !save.isSuccess && (
                <button
                  type="button"
                  className={primaryButton}
                  disabled={save.isPending}
                  onClick={() => commit(file)}
                >
                  {admin.commit(accepted)}
                </button>
              )
            )}
            {save.isSuccess ? (
              <p role="status" className="font-medium text-compatible">
                {admin.imported(
                  accepted,
                  rejectedRows(file.preview.result).length,
                )}
              </p>
            ) : (
              <SaveNotice save={save} />
            )}
          </div>
        </div>
      )}
    </Page>
  )
}
