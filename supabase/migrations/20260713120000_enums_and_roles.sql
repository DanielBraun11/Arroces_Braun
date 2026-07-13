-- Extensiones necesarias
create extension if not exists "pgcrypto";

-- Enums del dominio
create type public.order_zone as enum ('local', 'extended');
create type public.delivery_mode as enum ('delivery', 'onsite');
create type public.order_status as enum ('pending', 'confirmed', 'completed', 'cancelled');
create type public.menu_category as enum ('rice', 'extra');
create type public.app_role as enum ('admin', 'user');

-- Roles de acceso, en tabla separada de auth.users (no en un campo del usuario)
-- para evitar que un usuario se autoasigne admin editando su propio perfil.
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

alter table public.user_roles enable row level security;

-- SECURITY DEFINER evita la recursión de políticas RLS que se produciría
-- si una policy sobre user_roles tuviera que consultar user_roles para
-- decidir si el usuario puede leer user_roles.
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = _user_id
      and role = _role
  )
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role(auth.uid(), 'admin')
$$;

grant execute on function public.is_admin to anon, authenticated;

create policy "admins pueden leer todos los roles"
  on public.user_roles for select
  using (public.is_admin());

create policy "un usuario puede leer su propio rol"
  on public.user_roles for select
  using (auth.uid() = user_id);

create policy "solo admins gestionan roles"
  on public.user_roles for all
  using (public.is_admin())
  with check (public.is_admin());
