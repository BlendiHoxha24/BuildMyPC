import { useState, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router'
import type { Product } from '@/catalogue/schemas'
import { specFields, specToText, type SpecField } from '@/catalogue/specText'
import { SaveNotice } from '@/components/admin/SaveNotice'
import { primaryButton } from '@/components/ui/buttonStyles'
import { SelectField, TextField } from '@/components/ui/Field'
import { useLocale } from '@/hooks/useLocale'
import { useSave } from '@/hooks/useSave'
import { isSameProduct, parseProduct } from '@/import/products'
import { backend } from '@/services/api'
import type { ComponentCategory } from '@/types/component'

interface ProductFormProps {
  category: ComponentCategory
  /** Absent for a new product. */
  product?: Product
  products: Product[]
}

export function ProductForm({ category, product, products }: ProductFormProps) {
  const { messages } = useLocale()
  const { admin, catalogue, specs, specValues } = messages
  const labels: Record<string, string> = specValues
  const navigate = useNavigate()
  const save = useSave()
  const [errors, setErrors] = useState<Record<string, string>>({})
  const values: Record<string, unknown> = { ...product, ...product?.specs }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const entries = Object.fromEntries(new FormData(form)) as Record<
      string,
      string
    >
    const parsed = parseProduct(category, { ...entries, id: product?.id ?? '' })
    const found = Object.fromEntries(
      parsed.problems.map(({ code, column = 'name' }) => [
        column,
        code === 'required' ? admin.required : admin.invalid,
      ]),
    )
    if (
      parsed.product &&
      products.some(
        (other) =>
          other.id !== product?.id && isSameProduct(other, parsed.product!),
      )
    ) {
      found.name = admin.duplicateProduct
    }
    setErrors(found)
    const [first] = Object.keys(found)
    if (first || !parsed.product) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    const saved: Product = {
      ...parsed.product,
      status: entries.status === 'draft' ? 'draft' : 'approved',
      isDemo: product?.isDemo ?? false,
    }
    save.mutate(() => backend.saveProducts([saved]), {
      onSuccess: () => {
        if (!product) void navigate(`/admin/products/${saved.id}`)
      },
    })
  }

  const text = (name: string, label: string, hint?: string) => (
    <TextField
      label={label}
      name={name}
      hint={hint}
      error={errors[name]}
      defaultValue={specToText(values[name])}
    />
  )

  function specField({ key, ref, options, isList }: SpecField) {
    const label = specs[ref].replace(/^./, (first) => first.toUpperCase())
    const isBoolean = key === 'integratedGraphics'
    const choices = isBoolean ? ['yes', 'no'] : options
    if (choices.length > 0 && !isList) {
      return (
        <SelectField
          key={key}
          label={label}
          name={key}
          error={errors[key]}
          defaultValue={specToText(values[key])}
        >
          <option value="">{admin.unknown}</option>
          {choices.map((option) => (
            <option key={option} value={option}>
              {isBoolean
                ? catalogue[option as 'yes' | 'no']
                : (labels[option] ?? option)}
            </option>
          ))}
        </SelectField>
      )
    }
    const { list, ...special } = admin.specHints
    const hints: Record<string, string> = special
    return (
      <div key={key}>
        {text(
          key,
          label,
          hints[key] ?? (isList ? list(options.join(', ')) : undefined),
        )}
      </div>
    )
  }

  const columns = 'mt-5 grid items-start gap-x-8 gap-y-5 sm:grid-cols-2'
  return (
    <form noValidate onSubmit={handleSubmit} className="max-w-4xl">
      <div className={columns}>
        {text('brand', catalogue.brand)}
        {text('name', admin.name)}
        {text('mpn', catalogue.partNumber)}
        {text('gtin', catalogue.barcode)}
        {text('imageUrl', admin.imageUrl, admin.imageHint)}
        {text('sourceUrl', admin.sourceUrl)}
        <SelectField
          label={admin.status}
          name="status"
          defaultValue={product?.status ?? 'draft'}
        >
          <option value="draft">{admin.statuses.draft}</option>
          <option value="approved">{admin.statuses.approved}</option>
        </SelectField>
      </div>
      <h2 className="mt-10 text-2xl font-bold tracking-tight">
        {admin.specsTitle}
      </h2>
      <p className="mt-2 text-ink-soft">{admin.specsNote}</p>
      <div className={columns}>{specFields(category).map(specField)}</div>
      <div className="mt-8 flex items-center gap-4">
        <button
          type="submit"
          className={primaryButton}
          disabled={save.isPending}
        >
          {admin.save}
        </button>
        <SaveNotice save={save} />
      </div>
    </form>
  )
}
