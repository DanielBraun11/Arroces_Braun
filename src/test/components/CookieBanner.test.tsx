import { describe, expect, it, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { CookieBanner } from '../../components/feedback/CookieBanner'

describe('CookieBanner + useCookieConsent', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('muestra el banner cuando no hay consentimiento guardado', () => {
    render(<CookieBanner />)
    expect(screen.getByText(/Usamos Google Analytics/)).toBeTruthy()
  })

  it('oculta el banner y guarda "accepted" al aceptar', () => {
    render(<CookieBanner />)
    fireEvent.click(screen.getByText('Aceptar'))
    expect(localStorage.getItem('cookie-consent')).toBe('accepted')
    expect(screen.queryByText(/Usamos Google Analytics/)).toBeNull()
  })

  it('oculta el banner y guarda "rejected" al rechazar', () => {
    render(<CookieBanner />)
    fireEvent.click(screen.getByText('Rechazar'))
    expect(localStorage.getItem('cookie-consent')).toBe('rejected')
    expect(screen.queryByText(/Usamos Google Analytics/)).toBeNull()
  })

  it('no muestra el banner si ya hay consentimiento guardado', () => {
    localStorage.setItem('cookie-consent', 'accepted')
    render(<CookieBanner />)
    expect(screen.queryByText(/Usamos Google Analytics/)).toBeNull()
  })
})
