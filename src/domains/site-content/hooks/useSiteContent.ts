import { useQuery } from '@tanstack/react-query'
import { fetchSiteContent } from '../api'

export function useSiteContent() {
  return useQuery({
    queryKey: ['site-content'],
    queryFn: fetchSiteContent,
    staleTime: 5 * 60 * 1000,
  })
}
