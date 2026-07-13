import { useState, type FormEvent } from 'react'
import type { MenuItem } from '../types'
import type { MenuItemInput } from '../api'
import { uploadMenuItemImage } from '../api'
import { TextField, TextAreaField, SelectField } from '../../../components/ui/Field'
import { Button } from '../../../components/ui/Button'

interface Props {
  initialValues?: MenuItem
  onSubmit: (input: MenuItemInput) => void
  onCancel: () => void
  isSaving: boolean
}

export function MenuItemForm({ initialValues, onSubmit, onCancel, isSaving }: Props) {
  const [name, setName] = useState(initialValues?.name ?? '')
  const [description, setDescription] = useState(initialValues?.description ?? '')
  const [price, setPrice] = useState(initialValues?.price?.toString() ?? '')
  const [category, setCategory] = useState<'rice' | 'extra'>(initialValues?.category ?? 'rice')
  const [minPeople, setMinPeople] = useState(initialValues?.minPeople?.toString() ?? '')
  const [displayOrder, setDisplayOrder] = useState(initialValues?.displayOrder?.toString() ?? '0')
  const [imageUrl, setImageUrl] = useState(initialValues?.imageUrl ?? '')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  async function handleImageChange(file: File | undefined) {
    if (!file) return
    setUploadError(null)
    setIsUploading(true)
    try {
      const url = await uploadMenuItemImage(file)
      setImageUrl(url)
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'No se ha podido subir la imagen.')
    } finally {
      setIsUploading(false)
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    onSubmit({
      name,
      description: description || null,
      price: Number(price),
      category,
      minPeople: category === 'rice' && minPeople ? Number(minPeople) : null,
      displayOrder: Number(displayOrder) || 0,
      imageUrl: imageUrl || null,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 border border-accent/10 p-6">
      <TextField label="Nombre" name="name" value={name} onChange={(e) => setName(e.target.value)} required />
      <TextAreaField
        label="Descripción"
        name="description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <div className="grid gap-6 md:grid-cols-3">
        <TextField
          label="Precio (€)"
          name="price"
          type="number"
          step="0.01"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />
        <SelectField
          label="Categoría"
          name="category"
          value={category}
          onChange={(e) => setCategory(e.target.value as 'rice' | 'extra')}
        >
          <option value="rice">Arroz</option>
          <option value="extra">Extra</option>
        </SelectField>
        {category === 'rice' && (
          <TextField
            label="Mínimo de personas"
            name="minPeople"
            type="number"
            min="1"
            value={minPeople}
            onChange={(e) => setMinPeople(e.target.value)}
          />
        )}
      </div>
      <TextField
        label="Orden de aparición"
        name="displayOrder"
        type="number"
        value={displayOrder}
        onChange={(e) => setDisplayOrder(e.target.value)}
      />

      <div className="flex flex-col gap-2">
        <label className="text-xs tracking-wide text-muted uppercase">Imagen (JPG, PNG o WEBP, máx. 5MB)</label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => handleImageChange(e.target.files?.[0])}
        />
        {isUploading && <p className="text-xs text-muted">Subiendo imagen…</p>}
        {uploadError && <p className="text-xs text-destructive">{uploadError}</p>}
        {imageUrl && <img src={imageUrl} alt="" className="mt-2 h-24 w-24 object-cover" />}
      </div>

      <div className="flex gap-6">
        <button type="button" onClick={onCancel} className="text-sm text-muted hover:text-accent">
          Cancelar
        </button>
        <Button type="submit" disabled={isSaving || isUploading} className="disabled:opacity-40">
          {isSaving ? 'Guardando…' : 'Guardar'}
        </Button>
      </div>
    </form>
  )
}
