interface SendEmailParams {
  to: string
  subject: string
  html: string
}

const RESEND_API_URL = 'https://api.resend.com/emails'
const MAX_ATTEMPTS = 3
const BASE_BACKOFF_MS = 500

class NonRetryableError extends Error {}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** Envío síncrono con reintento simple (2-3 intentos, backoff exponencial).
 * Sin cola ni worker — ver docs/DECISIONS.md Fase 6 para el razonamiento
 * (volumen bajo de un negocio nuevo, se puede evolucionar a cola después). */
export async function sendEmailWithRetry(params: SendEmailParams): Promise<void> {
  const apiKey = Deno.env.get('RESEND_API_KEY')
  const fromAddress = Deno.env.get('RESEND_FROM_ADDRESS')

  if (!apiKey || !fromAddress) {
    throw new Error('Faltan RESEND_API_KEY o RESEND_FROM_ADDRESS en el entorno de la función')
  }

  let lastError: unknown

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const response = await fetch(RESEND_API_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: params.to,
          subject: params.subject,
          html: params.html,
        }),
      })

      if (response.ok) return

      // 429 (rate limit) y 5xx son reintentables; el resto no (payload inválido, etc)
      // — se lanza NonRetryableError para salir del bucle sin gastar reintentos.
      if (response.status !== 429 && response.status < 500) {
        const body = await response.text()
        throw new NonRetryableError(`Resend rechazó el email (${response.status}): ${body}`)
      }

      lastError = new Error(`Resend devolvió ${response.status}`)
    } catch (err) {
      if (err instanceof NonRetryableError) throw err
      lastError = err
    }

    if (attempt < MAX_ATTEMPTS) {
      await sleep(BASE_BACKOFF_MS * 2 ** (attempt - 1))
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Fallo desconocido enviando email')
}
