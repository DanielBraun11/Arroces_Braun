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

export function orderClientConfirmationHtml(data: OrderEmailData): string {
  const deliveryModeLabel = data.deliveryMode === 'delivery' ? 'a domicilio' : 'cocinado in situ'

  const body = `
    <h1 style="margin:0 0 16px;font-size:22px;font-weight:400;color:#f2ece0">Pedido recibido</h1>
    <p style="margin:0 0 16px">Hola ${escapeHtml(data.customerName)}, hemos recibido tu pedido correctamente.</p>

    <table role="presentation" width="100%" style="margin:16px 0;border-top:1px solid rgba(203,144,42,0.15);border-bottom:1px solid rgba(203,144,42,0.15);padding:8px 0">
      ${itemsListHtml(data)}
      <tr>
        <td style="padding:8px 0 0;font-weight:600;color:#f2ece0">Total estimado</td>
        <td style="padding:8px 0 0;text-align:right;font-weight:600;color:#cb902a">${formatEuros(data.finalPrice)}</td>
      </tr>
    </table>

    <p style="margin:16px 0 4px"><strong>Entrega:</strong> ${escapeHtml(data.deliveryDate)} a las ${escapeHtml(data.deliveryTime)} (${deliveryModeLabel})</p>
    <p style="margin:0 0 4px">${escapeHtml(data.address)}, ${escapeHtml(data.locality)} (${escapeHtml(data.postalCode)})</p>
    ${data.notes ? `<p style="margin:0 0 16px"><strong>Notas:</strong> ${escapeHtml(data.notes)}</p>` : ''}

    <p style="margin:16px 0">El chef confirmará la disponibilidad en las próximas horas por teléfono o email. Te recordamos pedir con antelación (2-3 días recomendados).</p>

    <p style="margin:16px 0"><strong>Pago:</strong> Bizum al ${escapeHtml(data.ownerPhone)} o efectivo en la entrega. No se realiza ningún cargo hasta la confirmación del pedido.</p>

    <p style="margin:16px 0 0;color:#b8b2a6;font-size:12px">¿Dudas? Llámanos al ${escapeHtml(data.ownerPhone)}.</p>
  `

  return emailLayout('Pedido recibido — Arroces Braun', body)
}
