import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { OfferEditor } from '@/components/admin/OfferEditor'
import { ProductForm } from '@/components/admin/ProductForm'
import { SaveNotice } from '@/components/admin/SaveNotice'
import { secondaryButton } from '@/components/ui/buttonStyles'
import { SelectField } from '@/components/ui/Field'
import { MessagePage } from '@/components/ui/MessagePage'
import { Page } from '@/components/ui/Page'
import { useLocale } from '@/hooks/useLocale'
import { useSave } from '@/hooks/useSave'
import { backend } from '@/services/api'
import { catalogueQuery } from '@/services/api/queries'
import { COMPONENT_CATEGORIES, type ComponentCategory } from '@/types/component'

export function ProductEditPage() {
  const { admin, catalogue: text, parts } = useLocale().messages
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: catalogue } = useSuspenseQuery(catalogueQuery)
  const [newCategory, setNewCategory] = useState<ComponentCategory>('cpu')
  const remove = useSave()
  const { products } = catalogue
  const product = products.find((other) => other.id === id)

  if (id !== 'new' && !product) {
    return (
      <MessagePage
        title={text.notFound}
        body={text.notFoundBody}
        link={{ to: '/admin/products', label: admin.products }}
      />
    )
  }
  if (!product) {
    return (
      <Page title={admin.newProduct}>
        <div className="mt-8 max-w-sm">
          <SelectField
            label={admin.kind}
            value={newCategory}
            onChange={({ target }) =>
              setNewCategory(target.value as ComponentCategory)
            }
          >
            {COMPONENT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {parts[category]}
              </option>
            ))}
          </SelectField>
        </div>
        <ProductForm
          key={newCategory}
          category={newCategory}
          products={products}
        />
      </Page>
    )
  }
  return (
    <Page title={product.name} intro={parts[product.category]}>
      <ProductForm
        key={product.id}
        category={product.category}
        product={product}
        products={products}
      />
      <OfferEditor product={product} catalogue={catalogue} />
      <div className="mt-14 flex flex-wrap items-center gap-4 border-t border-edge pt-8">
        <button
          type="button"
          className={secondaryButton}
          disabled={remove.isPending}
          onClick={() => {
            if (!window.confirm(admin.confirmDelete(product.name))) return
            remove.mutate(() => backend.deleteProduct(product.id), {
              onSuccess: () => void navigate('/admin/products'),
            })
          }}
        >
          {admin.delete}
        </button>
        <SaveNotice save={remove} failed={admin.inUse} />
      </div>
    </Page>
  )
}
