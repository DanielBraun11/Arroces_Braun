-- Dispara el envío de emails (confirmación cliente + aviso propietario) tras
-- crear un pedido, invocando la Edge Function send-order-emails vía pg_net
-- (HTTP asíncrono desde Postgres). Se hace con un trigger en vez de que el
-- cliente invoque la función tras create_order(), porque si el navegador se
-- cierra o pierde conexión justo después de enviar el pedido, el email no se
-- dispararía nunca — con el trigger, el envío no depende del cliente.
create extension if not exists pg_net;

-- URL base y clave de servicio se leen de Supabase Vault (ver migración
-- 20260713121000_fix_email_trigger_vault.sql, que reemplaza esta función:
-- `alter database set app.settings.*` no está permitido en Supabase Cloud,
-- solo funcionaba en Postgres local de pruebas con superusuario). No
-- hardcodeadas en la migración — se configuran tras el despliegue, ver
-- supabase/README.md.
create or replace function public.trigger_order_emails()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  function_url text;
  service_role_key text;
begin
  function_url := current_setting('app.settings.edge_function_base_url', true) || '/send-order-emails';
  service_role_key := current_setting('app.settings.service_role_key', true);

  if function_url is null or service_role_key is null then
    -- Configuración no disponible (p.ej. en desarrollo local sin Vault
    -- configurado): no bloquea la creación del pedido, solo no envía email.
    return new;
  end if;

  perform net.http_post(
    url := function_url,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || service_role_key
    ),
    body := jsonb_build_object('order_id', new.id)
  );

  return new;
end;
$$;

create trigger orders_send_confirmation_emails
  after insert on public.orders
  for each row
  execute function public.trigger_order_emails();
