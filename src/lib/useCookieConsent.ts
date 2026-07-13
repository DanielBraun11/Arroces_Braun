import { useEffect, useState } from 'react'
import { loadAnalytics } from './analytics'

type ConsentStatus = 'accepted' | 'rejected'

const STORAGE_KEY = 'cookie-consent'

function readStoredConsent(): ConsentStatus | null {
  const value = localStorage.getItem(STORAGE_KEY)
  return value === 'accepted' || value === 'rejected' ? value : null
}

export function useCookieConsent() {
  const [status, setStatus] = useState<ConsentStatus | null>(() => readStoredConsent())

  useEffect(() => {
    if (status === 'accepted') loadAnalytics()
  }, [status])

  function accept() {
    localStorage.setItem(STORAGE_KEY, 'accepted')
    setStatus('accepted')
  }

  function reject() {
    localStorage.setItem(STORAGE_KEY, 'rejected')
    setStatus('rejected')
  }

  return { status, accept, reject, showBanner: status === null }
}
