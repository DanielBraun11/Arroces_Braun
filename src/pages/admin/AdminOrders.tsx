import { useMemo, useState } from 'react'
import { useOrders, useUpdateOrderStatus } from '../../domains/orders/hooks/useOrders'
import { AdminOrderCard } from '../../domains/orders/components/AdminOrderCard'
import type { OrderStatus } from '../../domains/orders/types'
import { TextField } from '../../components/ui/Field'

type StatusFilter = 'all' | OrderStatus

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'pending', label: 'Pendientes' },
  { value: 'confirmed', label: 'Confirmados' },
  { value: 'completed', label: 'Completados' },
  { value: 'cancelled', label: 'Cancelados' },
]

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

export function AdminOrders() {
  const { data: orders, isLoading } = useOrders()
  const updateStatus = useUpdateOrderStatus()
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [search, setSearch] = useState('')

  const counts = useMemo(() => {
    const result: Record<StatusFilter, number> = { all: 0, pending: 0, confirmed: 0, completed: 0, cancelled: 0 }
    for (const order of orders ?? []) {
      result.all += 1
      result[order.status] += 1
    }
    return result
  }, [orders])

  const todayPeopleCount = useMemo(() => {
    const today = todayIso()
    return (orders ?? [])
      .filter((o) => o.deliveryDate === today && o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.totalPeople, 0)
  }, [orders])

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase()
    return (orders ?? []).filter((order) => {
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter
      const matchesSearch =
        query === '' ||
        order.customerName.toLowerCase().includes(query) ||
        order.deliveryDate.includes(query)
      return matchesStatus && matchesSearch
    })
  }, [orders, statusFilter, search])

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-serif text-2xl font-light text-foreground">Pedidos</h2>
        <p className="text-xs text-muted">
          Comensales hoy: <span className="text-accent">{todayPeopleCount}</span>
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-6">
        <div className="flex flex-wrap gap-4 text-xs tracking-wide uppercase">
          {FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setStatusFilter(filter.value)}
              className={statusFilter === filter.value ? 'text-accent' : 'text-muted hover:text-foreground'}
            >
              {filter.label} ({counts[filter.value]})
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 max-w-xs">
        <TextField
          label="Buscar por nombre o fecha (AAAA-MM-DD)"
          name="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="mt-6">
        {isLoading && <p className="text-sm text-muted">Cargando pedidos…</p>}
        {!isLoading && filteredOrders.length === 0 && (
          <p className="text-sm text-muted">No hay pedidos que coincidan.</p>
        )}
        {filteredOrders.map((order) => (
          <AdminOrderCard
            key={order.id}
            order={order}
            isUpdating={updateStatus.isPending}
            onChangeStatus={(status) => updateStatus.mutate({ orderId: order.id, status })}
          />
        ))}
      </div>
    </div>
  )
}
