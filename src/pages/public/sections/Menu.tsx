import { useMenuItems } from '../../../domains/menu/hooks/useMenuItems'
import { useSiteContent } from '../../../domains/site-content/hooks/useSiteContent'
import { Kicker } from '../../../components/ui/Kicker'
import { formatPrice } from '../../../lib/utils'

export function Menu() {
  const { data: items, isLoading } = useMenuItems()
  const { data: content } = useSiteContent()

  const rices = items?.filter((item) => item.category === 'rice') ?? []
  const extras = items?.filter((item) => item.category === 'extra') ?? []
  const localMin = content?.['zones.local_min_people'] ?? '4'
  const extendedMin = content?.['zones.extended_min_people'] ?? '7'

  return (
    <section id="carta" className="px-6 py-24 md:px-24 md:py-32">
      <div className="mx-auto max-w-6xl">
        <Kicker>Nuestra selección</Kicker>
        <h2 className="mt-2 font-serif text-4xl font-light text-foreground md:text-6xl">La Carta</h2>

        {isLoading && <p className="mt-12 text-sm text-muted">Cargando la carta…</p>}

        <div className="mt-12 grid gap-x-16 gap-y-8 md:grid-cols-2">
          {rices.map((item) => (
            <div key={item.id} className="border-b border-accent/10 pb-6">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-serif text-xl font-light text-foreground">{item.name}</h3>
                <span className="shrink-0 text-accent">{formatPrice(item.price)}/pers.</span>
              </div>
              {item.description && <p className="mt-2 text-sm text-muted">{item.description}</p>}
            </div>
          ))}
        </div>

        {extras.length > 0 && (
          <div className="mt-16">
            <Kicker>Extras</Kicker>
            <div className="mt-4 flex flex-col gap-3">
              {extras.map((extra) => (
                <div key={extra.id} className="flex items-baseline justify-between border-b border-accent/10 pb-2 text-sm">
                  <span className="text-foreground">{extra.name}</span>
                  <span className="text-accent">{formatPrice(extra.price)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="mt-8 text-xs text-muted">
          Pedido mínimo: {localMin} personas en zona local, {extendedMin} en zona extendida.
        </p>
      </div>
    </section>
  )
}
