import { secondaryButton } from '@/components/ui/buttonStyles'
import { Page } from '@/components/ui/Page'
import { useCatalogue } from '@/hooks/useCatalogue'
import { useLocale } from '@/hooks/useLocale'

export function StoresPage() {
  const { catalogue, stores: text } = useLocale().messages
  const { listings, stores } = useCatalogue()
  const offers = listings.flatMap((listing) => listing.offers)
  return (
    <Page title={text.title} intro={text.intro}>
      <ul className="mt-8">
        {[...stores.values()]
          .filter((store) => !store.isDemo)
          .map((store) => (
            <li
              key={store.id}
              className="flex flex-wrap items-center justify-between gap-4 border-b border-edge py-5"
            >
              <div>
                <h2 className="text-lg font-semibold">{store.name}</h2>
                <p className="text-ink-soft">
                  {text.offers(
                    offers.filter(({ storeId }) => storeId === store.id).length,
                  )}
                </p>
              </div>
              {store.website && (
                <a
                  href={store.componentsUrl ?? store.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={secondaryButton}
                >
                  {text.visit}
                  <span className="sr-only">
                    : {store.name} {catalogue.newTab}
                  </span>
                </a>
              )}
            </li>
          ))}
      </ul>
      <p className="mt-8 max-w-prose text-ink-soft">{text.note}</p>
    </Page>
  )
}
