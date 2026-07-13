import { useQuery } from '@tanstack/react-query'
import { fetchActiveMenuItems } from '../api'

export function useMenuItems() {
  return useQuery({
    queryKey: ['menu-items'],
    queryFn: fetchActiveMenuItems,
  })
}
