import { useState, type SubmitEvent } from 'react'
import {
  offerSchema,
  type Catalogue,
  type Offer,
  type Product,
} from '@/catalogue/schemas'
import { SaveNotice } from '@/components/admin/SaveNotice'
import { OfferChecked } from '@/components/catalogue/OfferTable'
import { secondaryButton, textLink } from '@/components/ui/buttonStyles'
import { SelectField, TextField } from '@/components/ui/Field'
import { useLocale } from '@/hooks/useLocale'
import { useSave } from '@/hooks/useSave'
import { isOnStoreSite } from '@/import/offers'
import { backend } from '@/services/api'
import { formatPrice } from '@/utils/formatPrice'

interface OfferEditorProps {
  product: Product
  catalogue: Catalogue
}

/** The prices stores ask for one product. */
export function OfferEditor({ product, catalogue }: OfferEditorProps) {
  const { locale, messages } = useLocale()
  const { admin, catalogue: text } = messages
  const save = useSave()
  const [errors, setErrors] = useState<Record<string, string>>({})
  const offers = catalogue.offers.filter((o) => o.productId === product.id)
  // Invented products are only sold by invented stores.
  const choices = catalogue.stores.filter((s) => s.isDemo === product.isDemo)
  const stores = new Map(catalogue.stores.map((store) => [store.id, store]))

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form)) as Record<
      string,
      string
    >
    const result = offerSchema.safeParse({
      ...values,
      productId: product.id,
      price: Number(values.price?.replace(',', '.')),
      sku: values.sku || undefined,
      currency: 'EUR',
      // Someone who types in a price has just seen it, unless it is invented.
      source: product.isDemo ? 'demo' : 'manual',
      isVerified: !product.isDemo,
      lastCheckedAt: new Date().toISOString(),
    })
    const found = Object.fromEntries(
      (result.error?.issues ?? []).map(({ path }) => [
        String(path[0]),
        admin.invalid,
      ]),
    )
    const store = stores.get(values.storeId ?? '')
    if (result.data && store && !isOnStoreSite(result.data.productUrl, store)) {
      found.productUrl = admin.wrongSite
    }
    setErrors(found)
    if (!result.data || Object.keys(found).length > 0) return
    save.mutate(() => backend.saveOffers([result.data]), {
      onSuccess: () => form.reset(),
    })
  }

  const confirm = (offer: Offer) =>
    save.mutate(() =>
      backend.saveOffers([
        { ...offer, isVerified: true, lastCheckedAt: new Date().toISOString() },
      ]),
    )

  return (
    <section aria-labelledby="prices" className="mt-14 max-w-4xl">
      <h2 id="prices" className="text-2xl font-bold tracking-tight">
        {admin.offersTitle}
      </h2>
      <ul className="mt-3">
        {offers.map((offer) => {
          const name = stores.get(offer.storeId)?.name ?? offer.storeId
          return (
            <li
              key={offer.storeId}
              className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1 border-b border-edge py-3"
            >
              <p className="min-w-40">
                <span className="font-semibold">{name}</span>
                <span className="block">
                  {formatPrice(offer.price, locale)}
                </span>
              </p>
              <div>
                <OfferChecked offer={offer} />
              </div>
              <div className="flex flex-wrap gap-x-5">
                {offer.source !== 'demo' && (
                  <>
                    <a
                      href={offer.productUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={textLink}
                    >
                      {text.visit}
                      <span className="sr-only"> {text.newTab}</span>
                    </a>
                    <button
                      type="button"
                      className={textLink}
                      onClick={() => confirm(offer)}
                    >
                      {admin.confirmOffer}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className={textLink}
                  onClick={() => {
                    if (window.confirm(admin.confirmDelete(name))) {
                      save.mutate(() =>
                        backend.deleteOffer(product.id, offer.storeId),
                      )
                    }
                  }}
                >
                  {admin.delete}
                  <span className="sr-only">: {name}</span>
                </button>
              </div>
            </li>
          )
        })}
      </ul>
      <h3 className="mt-8 text-lg font-semibold">{admin.addOffer}</h3>
      {choices.length === 0 ? (
        <p className="mt-2">{admin.noStores}</p>
      ) : (
        <form
          noValidate
          onSubmit={handleSubmit}
          className="mt-3 grid items-start gap-x-8 gap-y-5 sm:grid-cols-2"
        >
          <SelectField label={text.store} name="storeId">
            {choices.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </SelectField>
          <TextField
            label={`${text.price} (€)`}
            name="price"
            inputMode="decimal"
            error={errors.price}
          />
          <TextField
            label={admin.productUrl}
            name="productUrl"
            type="url"
            error={errors.productUrl}
          />
          <SelectField label={text.stock} name="availability">
            {Object.entries(text.availability).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
          <TextField label={admin.sku} name="sku" error={errors.sku} />
          <div className="flex items-center gap-4 sm:pt-7">
            <button
              type="submit"
              className={secondaryButton}
              disabled={save.isPending}
            >
              {admin.save}
            </button>
            <SaveNotice save={save} />
          </div>
        </form>
      )}
    </section>
  )
}
