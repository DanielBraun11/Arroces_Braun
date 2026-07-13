import { useQuery } from '@tanstack/react-query'
import { fetchActiveDeliverySlots, fetchSlotAvailability } from '../api'

export function useDeliverySlots() {
  return useQuery({
    queryKey: ['delivery-slots'],
    queryFn: fetchActiveDeliverySlots,
  })
}

export function useSlotAvailability(deliveryDate: string | null) {
  return useQuery({
    queryKey: ['slot-availability', deliveryDate],
    queryFn: () => fetchSlotAvailability(deliveryDate as string),
    enabled: deliveryDate !== null,
  })
}
