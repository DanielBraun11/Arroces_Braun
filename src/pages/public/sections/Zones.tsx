import { useSiteContent } from '../../../domains/site-content/hooks/useSiteContent'
import { Kicker } from '../../../components/ui/Kicker'
import { LinkButton } from '../../../components/ui/Button'

export function Zones() {
  const { data: content } = useSiteContent()

  return (
    <section className="px-6 py-24 md:px-24 md:py-32">
      <div className="mx-auto max-w-6xl">
        <Kicker>Entrega</Kicker>
        <h2 className="mt-2 font-serif text-4xl font-light text-foreground md:text-6xl">
          Zonas y logística
        </h2>

        <div className="mt-12 grid gap-12 md:grid-cols-2">
          <div className="border-b border-accent/10 pb-6 md:border-b-0 md:border-r md:pr-12 md:pb-0">
            <h3 className="text-sm tracking-wide text-accent uppercase">Zona local</h3>
            <p className="mt-3 text-sm text-muted">{content?.['zones.local_description']}</p>
            <p className="mt-3 text-sm text-foreground">
              Mínimo {content?.['zones.local_min_people'] ?? '4'} personas
            </p>
          </div>
          <div>
            <h3 className="text-sm tracking-wide text-accent uppercase">Zona extendida</h3>
            <p className="mt-3 text-sm text-muted">{content?.['zones.extended_description']}</p>
            <p className="mt-3 text-sm text-foreground">
              Mínimo {content?.['zones.extended_min_people'] ?? '7'} personas
            </p>
          </div>
        </div>

        <div className="mt-16">
          <LinkButton href="/pedido" variant="outline">
            Hacer un Pedido
          </LinkButton>
        </div>
      </div>
    </section>
  )
}
