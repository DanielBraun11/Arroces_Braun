import { useState } from 'react'
import type { FormEvent } from 'react'
import { deliveryDetailsSchema, type DeliveryDetails } from '../validation/schemas'
import { isKnownPostalCode, resolveZone } from '../../delivery/zones'
import { TextField, TextAreaField, SelectField } from '../../../components/ui/Field'
import { Button } from '../../../components/ui/Button'

interface Props {
  initialValues: Partial<DeliveryDetails>
  onSubmit: (values: DeliveryDetails) => void
}

export function StepDeliveryDetails({ initialValues, onSubmit }: Props) {
  const [values, setValues] = useState<Partial<DeliveryDetails>>(initialValues)
  const [errors, setErrors] = useState<Partial<Record<keyof DeliveryDetails, string>>>({})

  const postalCode = values.postalCode ?? ''
  const zone = postalCode.length === 5 ? resolveZone(postalCode) : null
  const postalCodeKnown = postalCode.length === 5 ? isKnownPostalCode(postalCode) : true

  function handleChange<K extends keyof DeliveryDetails>(field: K, value: DeliveryDetails[K]) {
    setValues((prev) => ({ ...prev, [field]: value }))
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const result = deliveryDetailsSchema.safeParse(values)

    if (!result.success) {
      const fieldErrors: Partial<Record<keyof DeliveryDetails, string>> = {}
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof DeliveryDetails
        fieldErrors[field] = issue.message
      }
      setErrors(fieldErrors)
      return
    }

    setErrors({})
    onSubmit(result.data)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <TextField
        label="Nombre completo"
        name="customerName"
        value={values.customerName ?? ''}
        onChange={(e) => handleChange('customerName', e.target.value)}
        error={errors.customerName}
        required
      />
      <div className="grid gap-6 md:grid-cols-2">
        <TextField
          label="Teléfono"
          name="customerPhone"
          type="tel"
          value={values.customerPhone ?? ''}
          onChange={(e) => handleChange('customerPhone', e.target.value)}
          error={errors.customerPhone}
          required
        />
        <TextField
          label="Email"
          name="customerEmail"
          type="email"
          value={values.customerEmail ?? ''}
          onChange={(e) => handleChange('customerEmail', e.target.value)}
          error={errors.customerEmail}
          required
        />
      </div>
      <TextField
        label="Dirección"
        name="address"
        value={values.address ?? ''}
        onChange={(e) => handleChange('address', e.target.value)}
        error={errors.address}
        required
      />
      <div className="grid gap-6 md:grid-cols-2">
        <TextField
          label="Localidad"
          name="locality"
          value={values.locality ?? ''}
          onChange={(e) => handleChange('locality', e.target.value)}
          error={errors.locality}
          required
        />
        <div className="flex flex-col gap-1.5">
          <TextField
            label="Código postal"
            name="postalCode"
            inputMode="numeric"
            maxLength={5}
            value={values.postalCode ?? ''}
            onChange={(e) => handleChange('postalCode', e.target.value.replace(/\D/g, ''))}
            error={errors.postalCode}
            required
          />
          {zone && (
            <p className="text-xs text-muted">
              Zona {zone === 'local' ? 'local' : 'extendida'}
              {!postalCodeKnown && ' (código postal no reconocido — llámanos para confirmar)'}
            </p>
          )}
        </div>
      </div>

      <SelectField
        label="Modo de entrega"
        name="deliveryMode"
        value={values.deliveryMode ?? 'delivery'}
        onChange={(e) => handleChange('deliveryMode', e.target.value as DeliveryDetails['deliveryMode'])}
      >
        <option value="delivery">A domicilio</option>
        <option value="onsite">Cocinado in situ</option>
      </SelectField>

      <TextAreaField
        label="Notas o alergias (opcional)"
        name="notes"
        value={values.notes ?? ''}
        onChange={(e) => handleChange('notes', e.target.value)}
        error={errors.notes}
      />

      <div className="mt-4">
        <Button type="submit">Siguiente</Button>
      </div>
    </form>
  )
}
