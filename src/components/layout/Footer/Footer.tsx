import { Link } from 'react-router-dom'
import { useSiteContent } from '../../../domains/site-content/hooks/useSiteContent'
import { Kicker } from '../../ui/Kicker'
import { analytics } from '../../../lib/analytics'

const ALLERGENS = [
  'Gluten', 'Crustáceos', 'Huevos', 'Pescado', 'Cacahuetes', 'Soja', 'Lácteos',
  'Frutos de cáscara', 'Apio', 'Mostaza', 'Sésamo', 'Sulfitos', 'Altramuces', 'Moluscos',
]

function reopenCookieBanner() {
  localStorage.removeItem('cookie-consent')
  window.location.reload()
}

export function Footer() {
  const { data: content } = useSiteContent()

  return (
    <footer className="border-t border-accent/10 px-6 py-16 md:px-24 md:py-24">
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-3">
        <div>
          <Kicker>Contacto</Kicker>
          <ul className="mt-3 flex flex-col gap-1 text-sm text-muted">
            {content?.['contact.phone'] && (
              <li>
                <a
                  href={`tel:${content['contact.phone']}`}
                  onClick={() => analytics.phoneClick()}
                  className="hover:text-accent"
                >
                  {content['contact.phone']}
                </a>
              </li>
            )}
            {content?.['contact.email'] && (
              <li>
                <a
                  href={`mailto:${content['contact.email']}`}
                  onClick={() => analytics.emailClick()}
                  className="hover:text-accent"
                >
                  {content['contact.email']}
                </a>
              </li>
            )}
            {content?.['contact.instagram'] && <li>{content['contact.instagram']}</li>}
          </ul>
        </div>

        <div>
          <Kicker>Zonas de entrega</Kicker>
          <ul className="mt-3 flex flex-col gap-2 text-sm text-muted">
            {content?.['zones.local_description'] && <li>{content['zones.local_description']}</li>}
            {content?.['zones.extended_description'] && <li>{content['zones.extended_description']}</li>}
          </ul>
        </div>

        <div>
          <Kicker>Alérgenos</Kicker>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Nuestros platos pueden contener trazas de: {ALLERGENS.join(', ')}. Consulta con nosotros
            ante cualquier alergia o intolerancia.
          </p>
        </div>
      </div>

      <div className="mx-auto mt-16 flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-accent/10 pt-8 text-xs text-muted md:flex-row">
        <p>{content?.['footer.copyright'] ?? '© Arroces Braun'}</p>
        <div className="flex items-center gap-6">
          <Link to="/privacidad" className="hover:text-accent">
            Política de privacidad
          </Link>
          <button type="button" onClick={reopenCookieBanner} className="hover:text-accent">
            Gestionar cookies
          </button>
          <Link to="/auth" className="hover:text-accent">
            Acceso equipo
          </Link>
        </div>
      </div>
    </footer>
  )
}
