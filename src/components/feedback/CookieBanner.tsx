import { useCookieConsent } from '../../lib/useCookieConsent'

export function CookieBanner() {
  const { showBanner, accept, reject } = useCookieConsent()

  if (!showBanner) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-accent/20 bg-background px-6 py-4 md:px-24">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
        <p className="text-xs text-muted">
          Usamos Google Analytics para entender cómo usas el sitio. Puedes aceptar o rechazar.
        </p>
        <div className="flex shrink-0 gap-4 text-xs">
          <button type="button" onClick={reject} className="text-muted hover:text-foreground">
            Rechazar
          </button>
          <button
            type="button"
            onClick={accept}
            className="border border-accent px-4 py-2 text-accent hover:bg-accent hover:text-background"
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  )
}
