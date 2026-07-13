import { Header } from '../../components/layout/Header/Header'
import { Footer } from '../../components/layout/Footer/Footer'
import { useSeo } from '../../lib/useSeo'
import { Hero } from './sections/Hero'
import { Menu } from './sections/Menu'
import { Gallery } from './sections/Gallery'
import { HowItWorks } from './sections/HowItWorks'
import { Zones } from './sections/Zones'

export function Home() {
  useSeo({
    title: 'Arroces Braun — Paellas artesanales en la Sierra de Madrid',
    description:
      'Paellas y arroces artesanales a domicilio en Collado Villalba, Moralzarzal, Alpedrete y la Sierra de Madrid. Pedidos por encargo, cocinados al momento.',
    canonical: 'https://arrocesbraun.com/',
  })

  return (
    <>
      <Header />
      <main>
        <Hero />
        <Menu />
        <Gallery />
        <HowItWorks />
        <Zones />
      </main>
      <Footer />
    </>
  )
}
