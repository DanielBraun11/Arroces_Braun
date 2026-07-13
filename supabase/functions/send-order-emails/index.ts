import { createClient } from 'jsr:@supabase/supabase-js@2'
import { sendEmailWithRetry } from '../_shared/resend.ts'
import { orderClientConfirmationHtml } from '../_shared/email-templates/orderClientConfirmation.ts'
import { orderOwnerNotificationHtml } from '../_shared/email-templates/orderOwnerNotification.ts'
import type { OrderEmailData } from '../_shared/email-templates/types.ts'

interface RequestBody {
  order_id: string
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  let body: RequestBody
  try {
    body = await req.json()
  } catch {
    return new Response('Invalid JSON body', { status: 400 })
  }

  if (!body.order_id) {
    return new Response('order_id is required', { status: 400 })
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select(
      `customer_name, customer_phone, customer_email, address, locality, postal_code,
       delivery_mode, delivery_date, delivery_time, notes, final_price,
       order_items ( item_name, unit_price, people, quantity )`,
    )
    .eq('id', body.order_id)
    .single()

  if (orderError || !order) {
    return new Response(`Order not found: ${orderError?.message ?? 'unknown'}`, { status: 404 })
  }

  const { data: ownerEmailSetting } = await supabase
    .from('site_content')
    .select('value')
    .eq('key', 'notifications.owner_email')
    .single()

  const { data: ownerPhoneSetting } = await supabase
    .from('site_content')
    .select('value')
    .eq('key', 'contact.phone')
    .single()

  const ownerEmail = ownerEmailSetting?.value
  if (!ownerEmail) {
    return new Response('notifications.owner_email not configured in site_content', { status: 500 })
  }

  const emailData: OrderEmailData = {
    customerName: order.customer_name,
    customerPhone: order.customer_phone,
    customerEmail: order.customer_email,
    address: order.address,
    locality: order.locality,
    postalCode: order.postal_code,
    deliveryMode: order.delivery_mode,
    deliveryDate: order.delivery_date,
    deliveryTime: (order.delivery_time as string).slice(0, 5),
    notes: order.notes,
    finalPrice: order.final_price,
    items: (order.order_items as { item_name: string; unit_price: number; people: number | null; quantity: number | null }[]).map(
      (item) => ({
        itemName: item.item_name,
        unitPrice: item.unit_price,
        people: item.people,
        quantity: item.quantity,
      }),
    ),
    ownerPhone: ownerPhoneSetting?.value ?? '',
  }

  const results = await Promise.allSettled([
    sendAndLog(supabase, {
      orderId: body.order_id,
      template: 'order_client_confirmation',
      recipient: order.customer_email,
      subject: 'Pedido recibido — Arroces Braun',
      html: orderClientConfirmationHtml(emailData),
    }),
    sendAndLog(supabase, {
      orderId: body.order_id,
      template: 'order_owner_notification',
      recipient: ownerEmail,
      subject: 'Nuevo pedido pendiente de confirmar',
      html: orderOwnerNotificationHtml(emailData),
    }),
  ])

  const clientSent = results[0].status === 'fulfilled'
  const ownerSent = results[1].status === 'fulfilled'

  if (clientSent) {
    await supabase.from('orders').update({ confirmation_email_sent: true }).eq('id', body.order_id)
  }

  return new Response(
    JSON.stringify({ clientEmailSent: clientSent, ownerEmailSent: ownerSent }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  )
})

interface SendAndLogParams {
  orderId: string
  template: 'order_client_confirmation' | 'order_owner_notification'
  recipient: string
  subject: string
  html: string
}

async function sendAndLog(
  supabase: ReturnType<typeof createClient>,
  params: SendAndLogParams,
): Promise<void> {
  try {
    await sendEmailWithRetry({ to: params.recipient, subject: params.subject, html: params.html })
    await supabase.from('email_log').insert({
      order_id: params.orderId,
      template: params.template,
      recipient: params.recipient,
      status: 'sent',
      attempts: 1,
      sent_at: new Date().toISOString(),
    })
  } catch (err) {
    await supabase.from('email_log').insert({
      order_id: params.orderId,
      template: params.template,
      recipient: params.recipient,
      status: 'failed',
      error: err instanceof Error ? err.message : String(err),
      attempts: 1,
    })
    throw err
  }
}
