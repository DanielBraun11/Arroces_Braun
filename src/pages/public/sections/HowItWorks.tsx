import { Kicker } from '../../../components/ui/Kicker'

const STEPS = [
  { number: '01', title: 'Elige arroz y fecha', description: 'Selecciona tus platos favoritos y la fecha de entrega con antelación.' },
  { number: '02', title: 'Lo cocinamos al momento', description: 'Preparamos tu pedido artesanalmente el mismo día de la entrega.' },
  { number: '03', title: 'Lo entregamos en tu puerta', description: 'Recibe tu paella recién hecha, lista para disfrutar.' },
]

export function HowItWorks() {
  return (
    <section className="px-6 py-24 md:px-24 md:py-32">
      <div className="mx-auto max-w-6xl">
        <Kicker>El proceso</Kicker>
        <h2 className="mt-2 font-serif text-4xl font-light text-foreground md:text-6xl">Cómo funciona</h2>

        <div className="mt-16 grid gap-12 md:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.number}>
              <span className="font-serif text-5xl font-light text-accent">{step.number}</span>
              <h3 className="mt-4 text-lg font-medium text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm text-muted">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
