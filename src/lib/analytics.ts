declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

const MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID
let isLoaded = false

/** Carga el script de GA4 solo tras el consentimiento de cookies, y solo si
 * hay un Measurement ID configurado (si no, la app funciona igual sin
 * analítica — ver useCookieConsent). */
export function loadAnalytics() {
  if (isLoaded || !MEASUREMENT_ID) return
  isLoaded = true

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`
  document.head.appendChild(script)

  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer!.push(args)
  }
  window.gtag('js', new Date())
  window.gtag('config', MEASUREMENT_ID)
}

function track(eventName: string, params?: Record<string, unknown>) {
  if (!isLoaded || !window.gtag) return
  window.gtag('event', eventName, params)
}

export const analytics = {
  orderStarted: () => track('order_started'),
  orderStepCompleted: (step: number) => track('order_step_completed', { step }),
  orderSubmitted: (params: { value: number; currency: 'EUR'; people: number; zone: string }) =>
    track('order_submitted', params),
  phoneClick: () => track('phone_click'),
  emailClick: () => track('email_click'),
}
