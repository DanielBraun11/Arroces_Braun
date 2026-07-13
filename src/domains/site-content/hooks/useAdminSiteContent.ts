import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchSiteContentEntries, updateSiteContentValue } from '../api'

export function useAdminSiteContent() {
  return useQuery({
    queryKey: ['admin-site-content'],
    queryFn: fetchSiteContentEntries,
  })
}

export function useUpdateSiteContentValue() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ key, value }: { key: string; value: string }) => updateSiteContentValue(key, value),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-site-content'] })
      queryClient.invalidateQueries({ queryKey: ['site-content'] })
    },
  })
}
