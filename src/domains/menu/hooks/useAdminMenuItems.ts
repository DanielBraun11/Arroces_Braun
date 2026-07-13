import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createMenuItem,
  deleteMenuItem,
  fetchAllMenuItems,
  toggleMenuItemActive,
  updateMenuItem,
  type MenuItemInput,
} from '../api'

export function useAdminMenuItems() {
  return useQuery({
    queryKey: ['admin-menu-items'],
    queryFn: fetchAllMenuItems,
  })
}

export function useCreateMenuItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createMenuItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-menu-items'] })
      queryClient.invalidateQueries({ queryKey: ['menu-items'] })
    },
  })
}

export function useUpdateMenuItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<MenuItemInput> }) => updateMenuItem(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-menu-items'] })
      queryClient.invalidateQueries({ queryKey: ['menu-items'] })
    },
  })
}

export function useToggleMenuItemActive() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => toggleMenuItemActive(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-menu-items'] })
      queryClient.invalidateQueries({ queryKey: ['menu-items'] })
    },
  })
}

export function useDeleteMenuItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteMenuItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-menu-items'] })
      queryClient.invalidateQueries({ queryKey: ['menu-items'] })
    },
  })
}
