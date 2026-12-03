import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { search } from '@/catalogue/search'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { TextField } from '@/components/ui/Field'
import { Page } from '@/components/ui/Page'
import { Tag } from '@/components/ui/Tag'
import { useLocale } from '@/hooks/useLocale'
import { catalogueQuery } from '@/services/api/queries'

const SHOWN = 50

export function ProductsPage() {
  const { admin, catalogue: text, parts } = useLocale().messages
  const { data: catalogue } = useSuspenseQuery(catalogueQuery)
  const [query, setQuery] = useState('')
  const listings = catalogue.products.map((product) => ({
    product,
    offers: [],
    lowest: undefined,
  }))
  const found = search(listings, { query, brand: '', sort: 'name' })
  return (
    <Page title={admin.products}>
      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div className="w-80 max-w-full">
          <TextField
            label={text.search}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <ButtonLink to="/admin/products/new">{admin.newProduct}</ButtonLink>
      </div>
      <p className="mt-6 font-semibold">{text.count(found.length)}</p>
      <ul className="mt-2 border-t border-edge">
        {found.slice(0, SHOWN).map(({ product }) => (
          <li
            key={product.id}
            className="flex flex-wrap items-center justify-between gap-x-6 border-b border-edge py-2"
          >
            <Link
              to={`/admin/products/${product.id}`}
              className="flex min-h-11 items-center font-medium underline-offset-4 hover:underline"
            >
              {product.brand} {product.name}
            </Link>
            <span className="flex gap-2 text-ink-soft">
              {product.isDemo && <Tag>{text.sample}</Tag>}
              {product.status === 'draft' && <Tag>{admin.statuses.draft}</Tag>}
              {parts[product.category]}
            </span>
          </li>
        ))}
      </ul>
      {found.length > SHOWN && (
        <p className="mt-4 text-ink-soft">
          {admin.andMore(found.length - SHOWN)}
        </p>
      )}
    </Page>
  )
}
