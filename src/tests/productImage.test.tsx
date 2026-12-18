import { readFileSync } from 'node:fs'
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import products from '@/catalogue/products.json'
import { productSchema } from '@/catalogue/schemas'
import { ProductImage } from '@/components/catalogue/ProductImage'

test('a picture that fails to load is replaced by a drawing of the part', () => {
  const { container } = render(
    <ProductImage
      product={{ category: 'gpu', imageUrl: 'https://example.com/gone.png' }}
    />,
  )
  fireEvent.error(screen.getByTestId('product-image'))
  expect(screen.queryByTestId('product-image')).toBeNull()
  expect(container.querySelector('svg')).not.toBeNull()
})

test('a part without a picture shows the drawing', () => {
  const { container } = render(<ProductImage product={{ category: 'ram' }} />)
  expect(screen.queryByTestId('product-image')).toBeNull()
  expect(container.querySelector('svg')).not.toBeNull()
})

test('real products link only to pictures on their makers’ sites', () => {
  const makers =
    /^https:\/\/(dlcdnwebimgs\.asus\.com|assets\.corsair\.com|res\.cloudinary\.com\/corsair-pwa|images\.samsung\.com|www\.bequiet\.com|assets\.fractal-design\.com|www\.arctic\.de)\//
  for (const product of productSchema.array().parse(products)) {
    if (product.imageUrl) expect(product.imageUrl).toMatch(makers)
  }
})

test('the image migration sets the same pictures as products.json', () => {
  // Tests run from the project's root folder.
  const migration = readFileSync(
    'supabase/migrations/20261218000001_product_images.sql',
    'utf8',
  )
  const rows = [...migration.matchAll(/\('([^']+)', '([^']+)'\)/g)]
  const fromMigration = Object.fromEntries(
    rows.map((row): [string, string] => [row[1] ?? '', row[2] ?? '']),
  )
  const fromJson = Object.fromEntries(
    productSchema
      .array()
      .parse(products)
      .flatMap(({ id, imageUrl }): [string, string][] =>
        imageUrl ? [[id, imageUrl]] : [],
      ),
  )
  expect(fromMigration).toEqual(fromJson)
})
