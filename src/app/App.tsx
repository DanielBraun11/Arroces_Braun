import { RouterProvider } from 'react-router-dom'
import { Providers } from './providers'
import { router } from './router'
import { CookieBanner } from '../components/feedback/CookieBanner'

export function App() {
  return (
    <Providers>
      <RouterProvider router={router} />
      <CookieBanner />
    </Providers>
  )
}
