import { useEffect, useState } from 'react'
import { Header } from '../../components/layout/Header/Header'
import { Footer } from '../../components/layout/Footer/Footer'
import { useSeo } from '../../lib/useSeo'
import { analytics } from '../../lib/analytics'
import { useOrderFormState } from '../../domains/orders/hooks/useOrderFormState'
import { resolveZone } from '../../domains/delivery/zones'
import { StepIndicator } from '../../domains/orders/components/StepIndicator'
import { StepDeliveryDetails } from '../../domains/orders/components/StepDeliveryDetails'
import { StepMenuSelection } from '../../domains/orders/components/StepMenuSelection'
import { StepSchedule } from '../../domains/orders/components/StepSchedule'
import { StepReview } from '../../domains/orders/components/StepReview'
import { OrderConfirmation } from '../../domains/orders/components/OrderConfirmation'
import type { DeliveryDetails, MenuSelection, Schedule } from '../../domains/orders/validation/schemas'

export function OrderFlow() {
  useSeo({
    title: 'Hacer un pedido — Arroces Braun',
    description: 'Encarga tu paella artesanal para la fecha que elijas. Pedido mínimo por zona.',
  })

  const { state, nextStep, previousStep, updateDeliveryDetails, updateMenuSelection, updateSchedule } =
    useOrderFormState()
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null)

  useEffect(() => {
    analytics.orderStarted()
  }, [])

  if (confirmedOrderId) {
    return (
      <>
        <Header />
        <main className="min-h-screen px-6 pt-32 pb-24 md:px-24">
          <OrderConfirmation />
        </main>
        <Footer />
      </>
    )
  }

  const zone = state.deliveryDetails.postalCode?.length === 5
    ? resolveZone(state.deliveryDetails.postalCode)
    : 'local'

  return (
    <>
      <Header />
      <main className="min-h-screen px-6 pt-32 pb-24 md:px-24">
        <div className="mx-auto max-w-xl">
          <StepIndicator currentStep={state.step} />

          <div className="mt-12">
            {state.step === 1 && (
              <StepDeliveryDetails
                initialValues={state.deliveryDetails}
                onSubmit={(values: DeliveryDetails) => {
                  updateDeliveryDetails(values)
                  analytics.orderStepCompleted(1)
                  nextStep()
                }}
              />
            )}

            {state.step === 2 && (
              <StepMenuSelection
                zone={zone}
                initialValues={state.menuSelection}
                onSubmit={(selection: MenuSelection) => {
                  updateMenuSelection(selection)
                  analytics.orderStepCompleted(2)
                  nextStep()
                }}
                onBack={previousStep}
              />
            )}

            {state.step === 3 && (
              <StepSchedule
                initialValues={state.schedule}
                onSubmit={(values: Schedule) => {
                  updateSchedule(values)
                  analytics.orderStepCompleted(3)
                  nextStep()
                }}
                onBack={previousStep}
              />
            )}

            {state.step === 4 && (
              <StepReview
                deliveryDetails={state.deliveryDetails as DeliveryDetails}
                menuSelection={state.menuSelection}
                schedule={state.schedule as Schedule}
                onBack={previousStep}
                onSuccess={setConfirmedOrderId}
              />
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
