-- Pedidos
create table public.orders (
  id uuid primary key default gen_random_uuid(),

  -- Datos de cliente
  customer_name text not null check (char_length(customer_name) between 1 and 200),
  customer_phone text not null check (char_length(customer_phone) between 1 and 30),
  customer_email text not null check (char_length(customer_email) between 1 and 255),
  address text not null check (char_length(address) between 1 and 300),
  locality text not null check (char_length(locality) between 1 and 150),
  postal_code text not null check (postal_code ~ '^[0-9]{5}$'),

  zone public.order_zone not null,
  delivery_mode public.delivery_mode not null,

  total_people integer not null check (total_people > 0),

  -- estimated_price: lo calcula el cliente, es solo referencia de UX.
  -- final_price: recalculado en servidor a partir de order_items, es la fuente de verdad.
  -- Ver trigger recalculate_order_price más abajo — corrige el defecto del proyecto
  -- original donde el precio lo fijaba el cliente sin verificación real.
  estimated_price numeric(10, 2) check (estimated_price >= 0 and estimated_price < 100000),
  final_price numeric(10, 2) not null default 0 check (final_price >= 0 and final_price < 100000),

  delivery_date date not null,
  delivery_time time not null,

  notes text check (char_length(notes) <= 2000),

  gdpr_consent boolean not null check (gdpr_consent = true),

  status public.order_status not null default 'pending',
  confirmation_email_sent boolean not null default false,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint delivery_date_not_in_past check (delivery_date >= current_date)
);

create index orders_status_idx on public.orders (status);
create index orders_delivery_slot_idx on public.orders (delivery_date, delivery_time);
create index orders_created_at_idx on public.orders (created_at desc);

-- Líneas de pedido: arroces y extras elegidos, normalizado en vez de JSON suelto
-- para poder hacer JOIN con menu_items y mantener integridad referencial.
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  menu_item_id uuid not null references public.menu_items (id) on delete restrict,

  -- Copia del nombre/precio en el momento del pedido: si el admin cambia el
  -- precio de un plato después, los pedidos históricos no deben mutar.
  item_name text not null,
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  category public.menu_category not null,

  -- personas solo aplica a arroces; quantity solo aplica a extras
  people integer check (people is null or people > 0),
  quantity integer check (quantity is null or quantity > 0),

  created_at timestamptz not null default now(),

  constraint people_or_quantity_set check (
    (category = 'rice' and people is not null and quantity is null)
    or (category = 'extra' and quantity is not null and people is null)
  )
);

create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_menu_item_id_idx on public.order_items (menu_item_id);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- No hay policy de INSERT público: la creación de pedidos pasa siempre por
-- la función public.create_order() (SECURITY DEFINER, ver migración de
-- reglas de negocio), que crea orders+order_items en una única transacción
-- atómica y devuelve el id. Esto evita el problema de que un cliente anónimo
-- no pueda leer de vuelta el id de un INSERT directo bloqueado por RLS, y
-- evita el riesgo de order_items huérfanas si el segundo INSERT fallara.
create policy "solo admins leen pedidos"
  on public.orders for select
  using (public.is_admin());

create policy "solo admins leen líneas de pedido"
  on public.order_items for select
  using (public.is_admin());

comment on table public.order_items is
  'Sin policy de INSERT: las líneas se crean únicamente vía public.create_order().';

create policy "solo admins actualizan pedidos"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "solo admins borran pedidos"
  on public.orders for delete
  using (public.is_admin());
