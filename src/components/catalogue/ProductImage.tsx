import { useState } from 'react'
import type { Product } from '@/catalogue/schemas'
import { PartGlyph } from '@/components/board/PartGlyph'

interface ProductImageProps {
  product: Pick<Product, 'category' | 'imageUrl'>
  /** Width and other layout classes from the caller. */
  className?: string
}

/**
 * The product's picture, or a drawing of its kind of part when it has none or
 * the picture fails to load. Decorative: the name is always written beside it.
 */
export function ProductImage({ product, className = '' }: ProductImageProps) {
  const { imageUrl } = product
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const showImage = imageUrl !== undefined && failedUrl !== imageUrl
  return (
    <div
      className={`flex aspect-square shrink-0 items-center justify-center self-start overflow-hidden rounded-md bg-aluminium text-board ${className}`}
    >
      {showImage ? (
        <img
          src={imageUrl}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailedUrl(imageUrl)}
          className="size-full bg-white object-contain p-1"
          data-testid="product-image"
        />
      ) : (
        <PartGlyph part={product.category} />
      )}
    </div>
  )
}
