import { z } from 'zod'

// Paso 1 — Datos de entrega y contacto
export const deliveryDetailsSchema = z.object({
  customerName: z.string().trim().min(1, 'Indica tu nombre completo').max(200),
  customerPhone: z.string().trim().min(6, 'Indica un teléfono válido').max(30),
  customerEmail: z.string().trim().email('Indica un email válido').max(255),
  address: z.string().trim().min(1, 'Indica la dirección de entrega').max(300),
  locality: z.string().trim().min(1, 'Indica la localidad').max(150),
  postalCode: z.string().trim().regex(/^\d{5}$/, 'El código postal debe tener 5 dígitos'),
  deliveryMode: z.enum(['delivery', 'onsite']),
  notes: z.string().trim().max(2000).optional().or(z.literal('')),
})

export type DeliveryDetails = z.infer<typeof deliveryDetailsSchema>

// Paso 2 — Selección de arroces y extras
export const riceSelectionSchema = z.object({
  menuItemId: z.string().uuid(),
  people: z.number().int().min(1),
})

export const extraSelectionSchema = z.object({
  menuItemId: z.string().uuid(),
  quantity: z.number().int().min(1),
})

export const menuSelectionSchema = z.object({
  rices: z.array(riceSelectionSchema),
  extras: z.array(extraSelectionSchema),
})

export type MenuSelection = z.infer<typeof menuSelectionSchema>

// Paso 3 — Fecha y hora
export const scheduleSchema = z.object({
  deliveryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida'),
  deliveryTime: z.string().regex(/^\d{2}:\d{2}$/, 'Hora inválida'),
  gdprConsent: z.literal(true, { message: 'Debes aceptar la política de privacidad' }),
})

export type Schedule = z.infer<typeof scheduleSchema>

// Payload completo enviado a create_order()
export const createOrderInputSchema = deliveryDetailsSchema
  .omit({ notes: true })
  .extend({
    notes: z.string().trim().max(2000).nullable(),
    ...scheduleSchema.shape,
    items: z.array(
      z.object({
        menuItemId: z.string().uuid(),
        people: z.number().int().min(1).optional(),
        quantity: z.number().int().min(1).optional(),
      }),
    ).min(1, 'El pedido debe incluir al menos un plato'),
    estimatedPrice: z.number().min(0).max(99999.99),
  })

export type CreateOrderInput = z.infer<typeof createOrderInputSchema>
