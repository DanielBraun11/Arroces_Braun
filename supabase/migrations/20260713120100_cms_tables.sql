-- Carta: arroces y extras
create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  description text check (char_length(description) <= 1000),
  price numeric(10, 2) not null check (price >= 0 and price < 100000),
  category public.menu_category not null,
  min_people integer check (min_people is null or min_people > 0),
  is_active boolean not null default true,
  display_order integer not null default 0,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index menu_items_category_active_idx on public.menu_items (category, is_active, display_order);

alter table public.menu_items enable row level security;

create policy "lectura pública de platos activos"
  on public.menu_items for select
  using (is_active or public.is_admin());

create policy "solo admins escriben en la carta"
  on public.menu_items for insert
  with check (public.is_admin());

create policy "solo admins actualizan la carta"
  on public.menu_items for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "solo admins borran de la carta"
  on public.menu_items for delete
  using (public.is_admin());

-- Mini-CMS de textos editables (contacto, tagline, footer, etc.)
create table public.site_content (
  key text primary key,
  value text not null,
  label text not null,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

create policy "lectura pública del contenido del sitio"
  on public.site_content for select
  using (true);

create policy "solo admins escriben contenido del sitio"
  on public.site_content for insert
  with check (public.is_admin());

create policy "solo admins actualizan contenido del sitio"
  on public.site_content for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "solo admins borran contenido del sitio"
  on public.site_content for delete
  using (public.is_admin());

-- Franjas horarias de entrega
create table public.delivery_slots (
  id uuid primary key default gen_random_uuid(),
  time time not null,
  is_active boolean not null default true,
  display_order integer not null default 0,
  unique (time)
);

alter table public.delivery_slots enable row level security;

create policy "lectura pública de franjas activas"
  on public.delivery_slots for select
  using (is_active or public.is_admin());

create policy "solo admins gestionan franjas"
  on public.delivery_slots for all
  using (public.is_admin())
  with check (public.is_admin());
