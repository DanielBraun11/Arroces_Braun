import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signOut } from '../../domains/auth/api'
import { useAuth } from '../../domains/auth/hooks/useAuth'
import { AdminOrders } from './AdminOrders'
import { AdminMenu } from './AdminMenu'
import { AdminContent } from './AdminContent'

type Tab = 'orders' | 'menu' | 'content'

const TABS: { value: Tab; label: string }[] = [
  { value: 'orders', label: 'Pedidos' },
  { value: 'menu', label: 'Menú' },
  { value: 'content', label: 'Contenido' },
]

export function AdminDashboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState<Tab>('orders')
  const navigate = useNavigate()

  function handleSignOut() {
    // Navegar primero: signOut() dispara onAuthStateChange de forma síncrona
    // con React, y si seguimos montados en /admin cuando user pasa a null,
    // RequireAdmin gana la carrera y redirige a /auth antes de que este
    // navigate('/') se procese.
    navigate('/', { replace: true })
    void signOut()
  }

  return (
    <div className="min-h-screen px-6 py-12 md:px-16">
      <div className="flex items-center justify-between border-b border-accent/10 pb-6">
        <div>
          <h1 className="font-serif text-3xl font-light text-foreground">Panel Arroces Braun</h1>
          <p className="mt-1 text-xs text-muted">{user?.email}</p>
        </div>
        <button type="button" onClick={handleSignOut} className="text-sm text-muted hover:text-accent">
          Cerrar sesión
        </button>
      </div>

      <nav className="mt-8 flex gap-8 text-sm tracking-wide uppercase">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setTab(t.value)}
            className={tab === t.value ? 'text-accent' : 'text-muted hover:text-foreground'}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <div className="mt-10">
        {tab === 'orders' && <AdminOrders />}
        {tab === 'menu' && <AdminMenu />}
        {tab === 'content' && <AdminContent />}
      </div>
    </div>
  )
}
