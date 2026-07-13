-- Permite al formulario público consultar cuántos pedidos activos hay ya
-- por franja horaria en una fecha, para marcar como agotadas (>= 3) las
-- franjas llenas en el Paso 3 del pedido, sin exponer ningún dato de los
-- pedidos en sí (nombre, dirección, etc.) a un cliente anónimo.
create or replace function public.slot_availability(_delivery_date date)
returns table (delivery_time time, active_orders_count bigint)
language sql
stable
security definer
set search_path = public
as $$
  select delivery_time, count(*) as active_orders_count
  from public.orders
  where delivery_date = _delivery_date
    and status <> 'cancelled'
  group by delivery_time
$$;

grant execute on function public.slot_availability to anon, authenticated;
