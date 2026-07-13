import { emailLayout, escapeHtml } from './layout.ts'
import { formatEuros, type OrderEmailData } from './types.ts'

function itemsListHtml(data: OrderEmailData): string {
  return data.items
    .map((item) => {
      const qty = item.people ?? item.quantity ?? 1
      const unit = item.people !== null ? 'pers.' : 'ud.'
      return `<tr>
        <td style="padding:4px 0;color:#f2ece0">${escapeHtml(item.itemName)} × ${qty} ${unit}</td>
        <td style="padding:4px 0;text-align:right;color:#cb902a">${formatEuros(item.unitPrice * qty)}</td>
      </tr>`
    })
    .join('')
}

export function orderOwnerNotificationHtml(data: OrderEmailData): string {
  const deliveryModeLabel = data.deliveryMode === 'delivery' ? 'a domicilio' : 'cocinado in situ'

  const body = `
    <h1 style="margin:0 0 16px;font-size:22px;font-weight:400;color:#f2ece0">Nuevo pedido pendiente de confirmar</h1>

    <p style="margin:0 0 4px"><strong>${escapeHtml(data.customerName)}</strong></p>
    <p style="margin:0 0 4px">
      <a href="tel:${escapeHtml(data.customerPhone)}" style="color:#cb902a">${escapeHtml(data.customerPhone)}</a>
      · <a href="mailto:${escapeHtml(data.customerEmail)}" style="color:#cb902a">${escapeHtml(data.customerEmail)}</a>
    </p>

    <table role="presentation" width="100%" style="margin:16px 0;border-top:1px solid rgba(203,144,42,0.15);border-bottom:1px solid rgba(203,144,42,0.15);padding:8px 0">
      ${itemsListHtml(data)}
      <tr>
        <td style="padding:8px 0 0;font-weight:600;color:#f2ece0">Total</td>
        <td style="padding:8px 0 0;text-align:right;font-weight:600;color:#cb902a">${formatEuros(data.finalPrice)}</td>
      </tr>
    </table>

    <p style="margin:16px 0 4px"><strong>Entrega:</strong> ${escapeHtml(data.deliveryDate)} a las ${escapeHtml(data.deliveryTime)} (${deliveryModeLabel})</p>
    <p style="margin:0 0 16px">${escapeHtml(data.address)}, ${escapeHtml(data.locality)} (${escapeHtml(data.postalCode)})</p>
    ${data.notes ? `<p style="margin:0 0 16px"><strong>Notas:</strong> ${escapeHtml(data.notes)}</p>` : ''}

    <p style="margin:16px 0;font-weight:600;color:#cb902a">Recuerda contactar al cliente para confirmar antes de que se realice el pago.</p>
  `

  return emailLayout('Nuevo pedido — Arroces Braun', body)
}
