-- Infraestructura de email transaccional, simplificada respecto al original:
-- sin cola pgmq ni worker cron (innecesario para el volumen de un negocio
-- familiar nuevo) — envío síncrono con reintento simple desde la Edge
-- Function, y esta tabla solo registra el resultado para trazabilidad y para
-- poder reenviar manualmente desde el admin si un email se perdió.
create type public.email_status as enum (
  'pending', 'sent', 'suppressed', 'failed', 'bounced', 'complained'
);

create type public.email_template as enum (
  'order_client_confirmation', 'order_owner_notification'
);

create table public.email_log (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders (id) on delete set null,
  template public.email_template not null,
  recipient text not null,
  status public.email_status not null default 'pending',
  error text,
  attempts integer not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create index email_log_order_id_idx on public.email_log (order_id);
create index email_log_status_idx on public.email_log (status);

alter table public.email_log enable row level security;

create policy "solo admins leen el log de emails"
  on public.email_log for select
  using (public.is_admin());

-- Solo la Edge Function (con service role, que ignora RLS) escribe aquí;
-- no se necesita policy de insert/update para clientes anónimos ni admins.

-- Lista de supresión: emails que no deben recibir más envíos (baja o rebote).
create table public.suppressed_emails (
  email text primary key,
  reason text not null check (reason in ('unsubscribe', 'bounce', 'complaint')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.suppressed_emails enable row level security;

create policy "solo admins leen supresiones"
  on public.suppressed_emails for select
  using (public.is_admin());

-- Tokens de baja de un solo uso para enlaces de unsubscribe en emails.
create table public.email_unsubscribe_tokens (
  token uuid primary key default gen_random_uuid(),
  email text not null,
  created_at timestamptz not null default now(),
  used_at timestamptz
);

alter table public.email_unsubscribe_tokens enable row level security;

create policy "solo admins leen tokens de baja"
  on public.email_unsubscribe_tokens for select
  using (public.is_admin());
