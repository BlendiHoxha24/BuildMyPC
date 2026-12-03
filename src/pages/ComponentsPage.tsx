import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { MAX_COMPARED, readFilters, search } from '@/catalogue/search'
import { CategoryNav } from '@/components/catalogue/CategoryNav'
import { ChooseButton } from '@/components/catalogue/ChooseButton'
import { FilterForm } from '@/components/catalogue/FilterForm'
import { ListingRow } from '@/components/catalogue/ListingRow'
import { primaryButton, secondaryButton } from '@/components/ui/buttonStyles'
import { Page } from '@/components/ui/Page'
import { Tag } from '@/components/ui/Tag'
import { useCatalogue } from '@/hooks/useCatalogue'
import { useLocale } from '@/hooks/useLocale'

const PAGE_SIZE = 24

export function ComponentsPage() {
  const { catalogue } = useLocale().messages
  const { listings, hasDemoData } = useCatalogue()
  const [params, setParams] = useSearchParams()
  const [clears, setClears] = useState(0)

  const filters = readFilters(params)
  const { category } = filters
  const found = search(listings, filters)
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE))
  const page = Math.min(Math.max(1, Number(params.get('page')) || 1), pages)
  const shown = found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const compared = params.get('compare')?.split(',').filter(Boolean) ?? []

  function update(changes: Record<string, string>) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        for (const [name, value] of Object.entries(changes)) {
          if (value) next.set(name, value)
          else next.delete(name)
        }
        return next
      },
      { replace: true, preventScrollReset: !('page' in changes) },
    )
  }
  const pageLink = (target: number) => {
    const next = new URLSearchParams(params)
    next.set('page', String(target))
    return `?${next}`
  }

  return (
    <Page title={catalogue.title} intro={catalogue.intro}>
      {hasDemoData && (
        <p className="mt-6">
          <Tag>{catalogue.demoNotice}</Tag>
        </p>
      )}
      <CategoryNav current={category} />
      <FilterForm
        // A new category or cleared filters start with fresh fields.
        key={`${category}-${clears}`}
        filters={filters}
        listings={listings}
        onChange={(name, value) => update({ [name]: value, page: '' })}
      />
      <div className="mt-8 flex min-h-11 flex-wrap items-center justify-between gap-4 border-b-2 border-ink pb-2">
        <p aria-live="polite" className="font-semibold">
          {catalogue.count(found.length)}
        </p>
        {category && found.length > 1 && compared.length < 2 && (
          <p className="text-sm text-ink-soft">{catalogue.compareHint}</p>
        )}
        {compared.length > 1 && (
          <Link
            to={`/compare?ids=${compared.join(',')}`}
            className={primaryButton}
          >
            {catalogue.compareSelected(compared.length)}
          </Link>
        )}
      </div>

      {found.length === 0 && (
        <div className="py-10">
          <p className="text-lg">
            {listings.length === 0 ? catalogue.empty : catalogue.noResults}
          </p>
          {listings.length > 0 && (
            <button
              type="button"
              className={`mt-4 ${secondaryButton}`}
              onClick={() => {
                setClears(clears + 1)
                setParams({}, { replace: true })
              }}
            >
              {catalogue.clear}
            </button>
          )}
        </div>
      )}
      <ul>
        {shown.map((listing) => {
          const { id, name } = listing.product
          const isCompared = compared.includes(id)
          return (
            <ListingRow key={id} listing={listing}>
              {category && (
                <label className="flex min-h-11 cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    className="size-5 accent-board"
                    checked={isCompared}
                    disabled={!isCompared && compared.length >= MAX_COMPARED}
                    onChange={() =>
                      update({
                        compare: (isCompared
                          ? compared.filter((other) => other !== id)
                          : [...compared, id]
                        ).join(','),
                      })
                    }
                  />
                  {catalogue.compare}
                  <span className="sr-only">: {name}</span>
                </label>
              )}
              <ChooseButton {...listing} />
            </ListingRow>
          )
        })}
      </ul>

      {pages > 1 && (
        <nav
          aria-label={catalogue.pages}
          className="mt-8 flex items-center justify-between gap-4"
        >
          {page > 1 ? (
            <Link to={pageLink(page - 1)} className={secondaryButton}>
              {catalogue.previous}
            </Link>
          ) : (
            <span />
          )}
          <p>{catalogue.page(page, pages)}</p>
          {page < pages ? (
            <Link to={pageLink(page + 1)} className={secondaryButton}>
              {catalogue.next}
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </Page>
  )
}
