import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    // Store prices change daily at most, so refetching on every focus is waste.
    queries: { staleTime: 5 * 60 * 1000, refetchOnWindowFocus: false },
  },
})
