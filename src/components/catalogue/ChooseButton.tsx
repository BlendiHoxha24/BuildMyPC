import type { Listing } from '@/catalogue/view'
import { primaryButton, secondaryButton } from '@/components/ui/buttonStyles'
import { useLocale } from '@/hooks/useLocale'
import { useBuilderStore } from '@/state/builderStore'

/** Adds a part to the build, or removes it again. */
export function ChooseButton({ product, lowest }: Listing) {
  const { builder } = useLocale().messages
  const { selection, selectPart, removePart } = useBuilderStore()
  const current = selection[product.category]?.product.id
  const isChosen = current === product.id
  return (
    <button
      type="button"
      onClick={() =>
        isChosen
          ? removePart(product.category)
          : selectPart(product, lowest?.price)
      }
      className={isChosen ? secondaryButton : primaryButton}
    >
      {isChosen ? builder.remove : current ? builder.replace : builder.choose}
      <span className="sr-only">: {product.name}</span>
    </button>
  )
}
