import type { Offer } from '@/catalogue/schemas'
import { useLocale } from '@/hooks/useLocale'
import { formatPrice } from '@/utils/formatPrice'

interface PriceCellProps {
  offer: Offer | undefined
  isLowest: boolean
}

export function PriceCell({ offer, isLowest }: PriceCellProps) {
  const { locale, messages } = useLocale()
  const { prices } = messages

  if (!offer || offer.availability === 'out-of-stock') {
    return (
      <td className="py-4 pl-2 text-right text-ink-soft">
        {offer ? prices.soldOut : prices.notListed}
      </td>
    )
  }
  return (
    <td
      className={`py-4 pl-2 text-right ${isLowest ? 'font-bold text-board' : ''}`}
    >
      {isLowest && (
        <span className="block text-xs font-medium sm:mr-2 sm:inline sm:text-sm">
          {prices.lowest}
        </span>
      )}
      {formatPrice(offer.price, locale)}
    </td>
  )
}
