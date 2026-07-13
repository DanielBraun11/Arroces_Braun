-- Fuerza status = 'pending' en cada INSERT sin importar lo que mande el cliente
-- en el body de la petición. Nunca confiar en que el cliente no manipule el
-- estado inicial (defecto a corregir del proyecto original).
create or replace function public.force_pending_status()
returns trigger
language plpgsql
as $$
begin
  new.status := 'pending';
  new.confirmation_email_sent := false;
  return new;
end;
$$;

create trigger orders_force_pending_status
  before insert on public.orders
  for each row
  execute function public.force_pending_status();

-- Máximo 3 pedidos activos (no cancelados) por combinación fecha+hora, para no
-- saturar la cocina. Se comprueba en BEFORE INSERT para evitar condiciones de
-- carrera entre dos pedidos que llegan casi a la vez para el mismo slot.
create or replace function public.check_delivery_slot_capacity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  active_orders_count integer;
begin
  select count(*)
  into active_orders_count
  from public.orders
  where delivery_date = new.delivery_date
    and delivery_time = new.delivery_time
    and status <> 'cancelled'
    and id <> new.id;

  if active_orders_count >= 3 then
    raise exception 'La franja de % a las % ya está completa (máximo 3 pedidos)',
      new.delivery_date, new.delivery_time
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;

create trigger orders_check_slot_capacity
  before insert or update of delivery_date, delivery_time, status
  on public.orders
  for each row
  execute function public.check_delivery_slot_capacity();

-- Recalcula final_price en servidor a partir de order_items, para que el
-- precio persistido no dependa nunca de un valor calculado por el cliente
-- (defecto a corregir: en el original, estimated_price se guardaba tal cual).
create or replace function public.recalculate_order_price()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_order_id uuid;
  new_total numeric(10, 2);
begin
  target_order_id := coalesce(new.order_id, old.order_id);

  select coalesce(sum(unit_price * coalesce(people, quantity, 1)), 0)
  into new_total
  from public.order_items
  where order_id = target_order_id;

  update public.orders
  set final_price = new_total,
      updated_at = now()
  where id = target_order_id;

  return coalesce(new, old);
end;
$$;

create trigger order_items_recalculate_price
  after insert or update or delete on public.order_items
  for each row
  execute function public.recalculate_order_price();

-- Congela item_name/unit_price/category en el momento del pedido copiándolos
-- desde menu_items, para que un cambio de precio posterior no altere pedidos
-- ya realizados.
create or replace function public.snapshot_menu_item_on_order()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  source public.menu_items;
begin
  select * into source from public.menu_items where id = new.menu_item_id;

  if not found then
    raise exception 'El plato % no existe', new.menu_item_id;
  end if;

  new.item_name := source.name;
  new.unit_price := source.price;
  new.category := source.category;

  return new;
end;
$$;

create trigger order_items_snapshot_menu_item
  before insert on public.order_items
  for each row
  execute function public.snapshot_menu_item_on_order();

-- updated_at automático
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger orders_set_updated_at
  before update on public.orders
  for each row
  execute function public.set_updated_at();

create trigger menu_items_set_updated_at
  before update on public.menu_items
  for each row
  execute function public.set_updated_at();
