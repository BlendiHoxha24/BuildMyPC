import { brandsOf, SORTS, type Filters } from '@/catalogue/search'
import type { Listing } from '@/catalogue/view'
import { SelectField, TextField } from '@/components/ui/Field'
import { useLocale } from '@/hooks/useLocale'

interface FilterFormProps {
  filters: Filters
  listings: Listing[]
  onChange: (name: string, value: string) => void
}

/** The fields keep their own text; the address holds the filters. */
export function FilterForm({ filters, listings, onChange }: FilterFormProps) {
  const { catalogue } = useLocale().messages
  const { category, query, brand, minPrice, maxPrice, sort } = filters
  return (
    <form
      role="search"
      onSubmit={(event) => event.preventDefault()}
      onChange={({ target }) => {
        const { name, value } = target as unknown as HTMLInputElement
        onChange(name, value)
      }}
      className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]"
    >
      <div className="col-span-2 md:col-span-4 lg:col-span-1">
        <TextField
          label={catalogue.search}
          name="q"
          type="search"
          placeholder={catalogue.searchHint}
          defaultValue={query}
        />
      </div>
      <SelectField label={catalogue.brand} name="brand" defaultValue={brand}>
        <option value="">{catalogue.anyBrand}</option>
        {brandsOf(listings, category).map((name) => (
          <option key={name}>{name}</option>
        ))}
      </SelectField>
      <SelectField label={catalogue.sort} name="sort" defaultValue={sort}>
        {SORTS.map((value) => (
          <option key={value} value={value}>
            {catalogue.sorts[value]}
          </option>
        ))}
      </SelectField>
      <TextField
        label={catalogue.minPrice}
        name="min"
        inputMode="decimal"
        defaultValue={minPrice}
      />
      <TextField
        label={catalogue.maxPrice}
        name="max"
        inputMode="decimal"
        defaultValue={maxPrice}
      />
    </form>
  )
}
