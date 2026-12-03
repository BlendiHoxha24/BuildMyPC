import { useSuspenseQuery } from '@tanstack/react-query'
import { catalogueViewQuery } from '@/services/api/queries'

/** The catalogue. Shows the nearest loading or error state until it is ready. */
export const useCatalogue = () => useSuspenseQuery(catalogueViewQuery).data
