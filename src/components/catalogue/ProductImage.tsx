import type { Product } from '@/catalogue/schemas'
import { PartGlyph } from '@/components/board/PartGlyph'

/** The product's picture, or a drawing of its kind of part. */
export function ProductImage({ product }: { product: Product }) {
  return (
    <div className="flex aspect-square items-center justify-center overflow-hidden rounded-md bg-aluminium text-board">
      {product.imageUrl ? (
        <img
          src={product.imageUrl}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="size-full bg-white object-contain"
        />
      ) : (
        <PartGlyph part={product.category} />
      )}
    </div>
  )
}
