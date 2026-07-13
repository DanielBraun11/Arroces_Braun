import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createDeliverySlot,
  deleteDeliverySlot,
  fetchAllDeliverySlots,
  toggleDeliverySlotActive,
} from '../api'

export function useAdminDeliverySlots() {
  return useQuery({
    queryKey: ['admin-delivery-slots'],
    queryFn: fetchAllDeliverySlots,
  })
}

function useInvalidateSlots() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: ['admin-delivery-slots'] })
    queryClient.invalidateQueries({ queryKey: ['delivery-slots'] })
  }
}

export function useCreateDeliverySlot() {
  const invalidate = useInvalidateSlots()
  return useMutation({
    mutationFn: ({ time, displayOrder }: { time: string; displayOrder: number }) =>
      createDeliverySlot(time, displayOrder),
    onSuccess: invalidate,
  })
}

export function useToggleDeliverySlotActive() {
  const invalidate = useInvalidateSlots()
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => toggleDeliverySlotActive(id, isActive),
    onSuccess: invalidate,
  })
}

export function useDeleteDeliverySlot() {
  const invalidate = useInvalidateSlots()
  return useMutation({
    mutationFn: deleteDeliverySlot,
    onSuccess: invalidate,
  })
}
