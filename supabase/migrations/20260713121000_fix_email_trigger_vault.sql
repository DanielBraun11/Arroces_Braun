-- Corrige trigger_order_emails: Supabase Cloud no permite `alter database
-- set app.settings.*` (ERROR 42501: permission denied), ese comando requiere
-- superusuario y Supabase no lo concede ni al dueño del proyecto. Se
-- descubrió al desplegar contra un proyecto real (funcionaba en Postgres
-- local de pruebas, donde sí había superusuario).
--
-- La alternativa soportada es Supabase Vault (vault.decrypted_secrets),
-- pensado exactamente para este caso: secrets accesibles desde SQL sin
-- privilegios de superusuario. Los valores se guardan con
-- vault.create_secret() (ver supabase/README.md), no con ALTER DATABASE.
create or replace function public.trigger_order_emails()
returns trigger
language plpgsql
security definer
set search_path = public, extensions, vault
as $$
declare
  function_url text;
  service_role_key text;
begin
  select decrypted_secret into function_url
  from vault.decrypted_secrets
  where name = 'edge_function_base_url';

  select decrypted_secret into service_role_key
  from vault.decrypted_secrets
  where name = 'service_role_key';

  if function_url is null or service_role_key is null then
    -- Secrets no configurados aún en Vault: no bloquea la creación del
    -- pedido, solo no envía email (útil antes de tener Resend configurado).
    return new;
  end if;

  perform net.http_post(
    url := function_url || '/send-order-emails',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || service_role_key
    ),
    body := jsonb_build_object('order_id', new.id)
  );

  return new;
end;
$$;
