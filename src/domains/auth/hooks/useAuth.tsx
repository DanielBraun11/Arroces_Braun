import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from '../../../lib/supabase/client'
import { isCurrentUserAdmin } from '../api'
import type { AuthUser } from '../types'

interface AuthContextValue {
  user: AuthUser | null
  isAdmin: boolean
  isLoading: boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    async function syncAdminStatus(currentUser: AuthUser | null) {
      if (!currentUser) {
        if (isMounted) setIsAdmin(false)
        return
      }
      const admin = await isCurrentUserAdmin()
      if (isMounted) setIsAdmin(admin)
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      const currentUser = session?.user ? { id: session.user.id, email: session.user.email ?? null } : null
      if (isMounted) {
        setUser(currentUser)
        setIsLoading(false)
      }
      syncAdminStatus(currentUser)
    })

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ? { id: session.user.id, email: session.user.email ?? null } : null
      setUser(currentUser)
      syncAdminStatus(currentUser)
    })

    return () => {
      isMounted = false
      subscription.subscription.unsubscribe()
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, isAdmin, isLoading }}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return context
}
