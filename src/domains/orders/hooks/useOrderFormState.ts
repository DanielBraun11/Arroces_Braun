import { useState } from 'react'
import type { DeliveryDetails, MenuSelection, Schedule } from '../validation/schemas'

export interface OrderFormState {
  step: 1 | 2 | 3 | 4
  deliveryDetails: Partial<DeliveryDetails>
  menuSelection: MenuSelection
  schedule: Partial<Schedule>
}

const initialState: OrderFormState = {
  step: 1,
  deliveryDetails: { deliveryMode: 'delivery' },
  menuSelection: { rices: [], extras: [] },
  schedule: {},
}

export function useOrderFormState() {
  const [state, setState] = useState<OrderFormState>(initialState)

  function goToStep(step: OrderFormState['step']) {
    setState((prev) => ({ ...prev, step }))
  }

  function nextStep() {
    setState((prev) => ({ ...prev, step: Math.min(prev.step + 1, 4) as OrderFormState['step'] }))
  }

  function previousStep() {
    setState((prev) => ({ ...prev, step: Math.max(prev.step - 1, 1) as OrderFormState['step'] }))
  }

  function updateDeliveryDetails(patch: Partial<DeliveryDetails>) {
    setState((prev) => ({ ...prev, deliveryDetails: { ...prev.deliveryDetails, ...patch } }))
  }

  function updateMenuSelection(selection: MenuSelection) {
    setState((prev) => ({ ...prev, menuSelection: selection }))
  }

  function updateSchedule(patch: Partial<Schedule>) {
    setState((prev) => ({ ...prev, schedule: { ...prev.schedule, ...patch } }))
  }

  return {
    state,
    goToStep,
    nextStep,
    previousStep,
    updateDeliveryDetails,
    updateMenuSelection,
    updateSchedule,
  }
}
