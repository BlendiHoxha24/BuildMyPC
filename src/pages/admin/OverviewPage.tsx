import { useSuspenseQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { reviewCatalogue, type QualityReport } from '@/catalogue/quality'
import { textLink } from '@/components/ui/buttonStyles'
import { Page } from '@/components/ui/Page'
import { useLocale } from '@/hooks/useLocale'
import { useSave } from '@/hooks/useSave'
import { backend } from '@/services/api'
import { catalogueQuery } from '@/services/api/queries'
import { COMPONENT_CATEGORIES } from '@/types/component'

const SHOWN = 20

export function OverviewPage() {
  const { admin, parts } = useLocale().messages
  const { data: catalogue } = useSuspenseQuery(catalogueQuery)
  const save = useSave()
  const names = new Map(catalogue.products.map(({ id, name }) => [id, name]))
  const report = reviewCatalogue(catalogue)
  const groups = (Object.keys(report) as (keyof QualityReport)[])
    .map((key) => ({
      key,
      ids: report[key].map((item) =>
        'productId' in item ? item.productId : item.id,
      ),
    }))
    .filter(({ ids }) => ids.length > 0)

  return (
    <Page title={admin.title}>
      <div className="mt-8 grid gap-x-16 gap-y-12 md:grid-cols-[1.6fr_1fr]">
        <section aria-labelledby="quality">
          <h2 id="quality" className="text-2xl font-bold tracking-tight">
            {admin.qualityTitle}
          </h2>
          {groups.length === 0 && <p className="mt-3">{admin.allGood}</p>}
          {groups.map(({ key, ids }) => (
            <details key={key} className="border-b border-edge">
              <summary className="min-h-12 cursor-pointer py-3 font-medium">
                {admin.quality[key]}: {ids.length}
              </summary>
              <ul className="pb-4 pl-4">
                {ids.slice(0, SHOWN).map((id, index) => (
                  <li key={`${id}-${index}`}>
                    <Link to={`/admin/products/${id}`} className={textLink}>
                      {names.get(id) ?? id}
                    </Link>
                  </li>
                ))}
                {ids.length > SHOWN && (
                  <li>{admin.andMore(ids.length - SHOWN)}</li>
                )}
              </ul>
            </details>
          ))}
        </section>
        <fieldset disabled={save.isPending}>
          <legend className="text-2xl font-bold tracking-tight">
            {admin.categories}
          </legend>
          {COMPONENT_CATEGORIES.map((category) => (
            <label
              key={category}
              className="flex min-h-11 cursor-pointer items-center gap-3"
            >
              <input
                type="checkbox"
                className="size-5 accent-board"
                checked={!catalogue.hiddenCategories.includes(category)}
                onChange={({ target }) =>
                  save.mutate(() =>
                    backend.setCategoryVisible(category, target.checked),
                  )
                }
              />
              {parts[category]}
            </label>
          ))}
          {save.isError && (
            <p role="alert" className="font-medium text-incompatible">
              {admin.failed}
            </p>
          )}
        </fieldset>
      </div>
    </Page>
  )
}
