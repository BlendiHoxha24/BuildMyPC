import { useMutation, useQueryClient } from '@tanstack/react-query'

/** Runs a change to the catalogue, then reloads whatever shows it. */
export function useSave() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (change: () => Promise<unknown>) => change(),
    onSuccess: () => queryClient.invalidateQueries(),
  })
}
