import { queryOptions } from '@tanstack/react-query'
import { toView } from '@/catalogue/view'
import { backend } from '@/services/api'

export const catalogueQuery = queryOptions({
  queryKey: ['catalogue'],
  queryFn: backend.catalogue,
})

/** The catalogue as visitors see it. */
export const catalogueViewQuery = queryOptions({
  ...catalogueQuery,
  select: toView,
})

export const priceHistoryQuery = (productId: string) =>
  queryOptions({
    queryKey: ['price-history', productId],
    queryFn: () => backend.priceHistory(productId),
  })
