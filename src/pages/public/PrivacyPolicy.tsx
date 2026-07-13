import { Header } from '../../components/layout/Header/Header'
import { Footer } from '../../components/layout/Footer/Footer'
import { useSeo } from '../../lib/useSeo'
import { useSiteContent } from '../../domains/site-content/hooks/useSiteContent'
import { Kicker } from '../../components/ui/Kicker'

export function PrivacyPolicy() {
  useSeo({
    title: 'Política de privacidad — Arroces Braun',
    description: 'Información sobre el tratamiento de datos personales en Arroces Braun.',
  })

  const { data: content } = useSiteContent()
  const contactEmail = content?.['contact.email'] ?? 'arroces.braun@gmail.com'
  const contactPhone = content?.['contact.phone'] ?? ''

  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-6 pt-32 pb-24 md:px-24">
        <Kicker>Legal</Kicker>
        <h1 className="mt-2 font-serif text-4xl font-light text-foreground">Política de privacidad</h1>

        <div className="mt-8 flex flex-col gap-6 text-sm leading-relaxed text-muted">
          <section>
            <h2 className="mb-2 text-foreground">Responsable del tratamiento</h2>
            <p>
              Arroces Braun es el responsable del tratamiento de los datos personales que nos facilitas a
              través de este sitio web. Puedes contactarnos en {contactEmail}
              {contactPhone && ` o en el teléfono ${contactPhone}`}.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-foreground">Datos que recogemos</h2>
            <p>
              Al realizar un pedido recogemos: nombre completo, teléfono, email, dirección de entrega,
              localidad, código postal, y opcionalmente notas o información sobre alergias que nos
              proporciones voluntariamente.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-foreground">Finalidad</h2>
            <p>
              Usamos tus datos exclusivamente para gestionar tu pedido: confirmar disponibilidad,
              coordinar la entrega o elaboración in situ, y contactarte en caso necesario. No usamos tus
              datos con fines de marketing sin tu consentimiento explícito.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-foreground">Base legal</h2>
            <p>
              El tratamiento de tus datos se basa en la ejecución del contrato (tu pedido) y, cuando
              proceda, en tu consentimiento explícito (por ejemplo, para el uso de cookies analíticas).
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-foreground">Plazo de conservación</h2>
            <p>
              Conservamos los datos de tus pedidos durante el tiempo necesario para cumplir con
              obligaciones legales y fiscales, y no más allá de lo estrictamente necesario para la
              finalidad para la que se recogieron.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-foreground">Tus derechos</h2>
            <p>
              Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación del
              tratamiento y portabilidad de tus datos escribiéndonos a {contactEmail}.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-foreground">Reclamaciones</h2>
            <p>
              Si consideras que el tratamiento de tus datos no se ajusta a la normativa vigente, tienes
              derecho a presentar una reclamación ante la Agencia Española de Protección de Datos
              (www.aepd.es).
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-foreground">Cookies</h2>
            <p>
              Usamos cookies analíticas (Google Analytics) solo tras tu consentimiento explícito, que
              puedes gestionar en cualquier momento desde el enlace "Gestionar cookies" en el pie de
              página.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
