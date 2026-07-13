import heroImage from '../../../assets/images/arroz-banda.jpg'
import { useSiteContent } from '../../../domains/site-content/hooks/useSiteContent'
import { LinkButton } from '../../../components/ui/Button'

export function Hero() {
  const { data: content } = useSiteContent()
  const tagline = content?.['hero.tagline'] ?? 'Paellas artesanales · Sierra de Madrid'

  return (
    <section className="relative flex h-screen items-end overflow-hidden">
      <img
        src={heroImage}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        width={1600}
        height={1000}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/10" />

      <div className="relative flex w-full flex-col gap-6 px-6 pb-24 md:px-24 md:pb-32">
        <h1 className="font-serif text-6xl font-light text-foreground md:text-8xl">
          <span aria-hidden="true">Arroces Braun</span>
          <span className="sr-only">Arroces Braun — {tagline}</span>
        </h1>
        <p aria-hidden="true" className="text-sm tracking-wide text-muted md:text-base">
          {tagline}
        </p>
        <div className="mt-4 flex items-center gap-8">
          <LinkButton href="#carta">La Carta</LinkButton>
          <LinkButton href="/pedido" variant="outline">
            Hacer un Pedido
          </LinkButton>
        </div>
      </div>
    </section>
  )
}
