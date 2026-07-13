import arrozNegro from '../../../assets/images/arroz-negro.jpg'
import carrillera from '../../../assets/images/carrillera.png'
import paellaVerduras from '../../../assets/images/paella-verduras.jpg'

const PLATES = [
  { image: arrozNegro, alt: 'Arroz negro con calamar', quote: 'Elaborado al momento. Entregado en paellera.' },
  { image: carrillera, alt: 'Arroz meloso de carrillera y boletus', quote: 'Sabor que habla por sí solo.' },
  { image: paellaVerduras, alt: 'Paella de verduras', quote: 'Del fuego a tu mesa.' },
]

export function Gallery() {
  return (
    <section className="px-6 py-24 md:px-24 md:py-32">
      <div className="mx-auto flex max-w-6xl flex-col gap-16">
        {PLATES.map((plate) => (
          <figure key={plate.alt} className="grid items-center gap-8 md:grid-cols-2">
            <img
              src={plate.image}
              alt={plate.alt}
              loading="lazy"
              width={800}
              height={600}
              className="aspect-[4/3] w-full rounded object-cover"
            />
            <figcaption className="font-serif text-3xl font-light text-foreground md:text-4xl">
              {plate.quote}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
