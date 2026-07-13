import { useState } from 'react'
import {
  useAdminMenuItems,
  useCreateMenuItem,
  useDeleteMenuItem,
  useToggleMenuItemActive,
  useUpdateMenuItem,
} from '../../domains/menu/hooks/useAdminMenuItems'
import { MenuItemForm } from '../../domains/menu/components/MenuItemForm'
import type { MenuItem } from '../../domains/menu/types'
import { formatPrice } from '../../lib/utils'
import { Button } from '../../components/ui/Button'

export function AdminMenu() {
  const { data: items, isLoading } = useAdminMenuItems()
  const createMutation = useCreateMenuItem()
  const updateMutation = useUpdateMenuItem()
  const toggleMutation = useToggleMenuItemActive()
  const deleteMutation = useDeleteMenuItem()

  const [editingItem, setEditingItem] = useState<MenuItem | 'new' | null>(null)

  function handleSubmit(input: Parameters<typeof createMutation.mutate>[0]) {
    if (editingItem === 'new') {
      createMutation.mutate(input, { onSuccess: () => setEditingItem(null) })
    } else if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, input }, { onSuccess: () => setEditingItem(null) })
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl font-light text-foreground">Menú</h2>
        {editingItem === null && (
          <Button type="button" onClick={() => setEditingItem('new')}>
            Añadir plato
          </Button>
        )}
      </div>

      {editingItem !== null && (
        <div className="mt-6">
          <MenuItemForm
            initialValues={editingItem === 'new' ? undefined : editingItem}
            onSubmit={handleSubmit}
            onCancel={() => setEditingItem(null)}
            isSaving={createMutation.isPending || updateMutation.isPending}
          />
        </div>
      )}

      <div className="mt-8">
        {isLoading && <p className="text-sm text-muted">Cargando carta…</p>}
        {items?.map((item) => (
          <div key={item.id} className="flex items-center justify-between border-b border-accent/10 py-4">
            <div className={item.isActive ? '' : 'opacity-40'}>
              <p className="text-foreground">
                {item.name} <span className="text-accent">{formatPrice(item.price)}</span>
              </p>
              <p className="text-xs text-muted">
                {item.category === 'rice' ? 'Arroz' : 'Extra'}
                {!item.isActive && ' · Oculto'}
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <button
                type="button"
                onClick={() => setEditingItem(item)}
                className="text-muted hover:text-accent"
              >
                Editar
              </button>
              <button
                type="button"
                onClick={() => toggleMutation.mutate({ id: item.id, isActive: !item.isActive })}
                className="text-muted hover:text-accent"
              >
                {item.isActive ? 'Ocultar' : 'Mostrar'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm(`¿Borrar «${item.name}» definitivamente?`)) {
                    deleteMutation.mutate(item.id)
                  }
                }}
                className="text-destructive hover:underline"
              >
                Borrar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
