-- Punto de entrada único para crear un pedido desde el cliente público.
-- SECURITY DEFINER: crea orders + order_items en una sola transacción
-- atómica y devuelve el id, evitando que un cliente anónimo necesite
-- permisos de SELECT directos sobre las tablas (ver discusión en Fase 2:
-- un INSERT ... RETURNING evalúa RLS de SELECT y fallaría para 'anon').
--
-- Valida en servidor el mínimo de personas por zona (regla de negocio que
-- en el proyecto original solo se comprobaba en el cliente).
create or replace function public.create_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_address text,
  p_locality text,
  p_postal_code text,
  p_delivery_mode public.delivery_mode,
  p_delivery_date date,
  p_delivery_time time,
  p_notes text,
  p_gdpr_consent boolean,
  p_estimated_price numeric,
  -- items: [{ "menu_item_id": "uuid", "people": 4 }, { "menu_item_id": "uuid", "quantity": 2 }, ...]
  p_items jsonb
)
returns table (order_id uuid, final_price numeric, zone public.order_zone)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_zone public.order_zone;
  v_order_id uuid;
  v_total_people integer;
  v_min_people integer;
  v_item jsonb;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'El pedido debe incluir al menos un plato';
  end if;

  v_zone := public.resolve_order_zone(p_postal_code);

  v_min_people := case
    when v_zone = 'local' then
      (select value::integer from public.site_content where key = 'zones.local_min_people')
    else
      (select value::integer from public.site_content where key = 'zones.extended_min_people')
  end;
  v_min_people := coalesce(v_min_people, case when v_zone = 'local' then 4 else 7 end);

  select coalesce(sum(
    case
      when (elem->>'people') is not null then (elem->>'people')::integer
      else 0
    end
  ), 0)
  into v_total_people
  from jsonb_array_elements(p_items) as elem;

  if v_total_people < v_min_people then
    raise exception 'El pedido no alcanza el mínimo de % personas para la zona %',
      v_min_people, v_zone;
  end if;

  insert into public.orders (
    customer_name, customer_phone, customer_email, address, locality, postal_code,
    zone, delivery_mode, total_people, estimated_price, delivery_date, delivery_time,
    notes, gdpr_consent
  ) values (
    p_customer_name, p_customer_phone, p_customer_email, p_address, p_locality, p_postal_code,
    v_zone, p_delivery_mode, v_total_people, p_estimated_price, p_delivery_date, p_delivery_time,
    p_notes, p_gdpr_consent
  )
  returning id into v_order_id;

  -- category/item_name/unit_price los rellena automáticamente el trigger
  -- order_items_snapshot_menu_item a partir de menu_item_id.
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    insert into public.order_items (order_id, menu_item_id, people, quantity)
    values (
      v_order_id,
      (v_item->>'menu_item_id')::uuid,
      (v_item->>'people')::integer,
      (v_item->>'quantity')::integer
    );
  end loop;

  return query
    select o.id, o.final_price, o.zone
    from public.orders o
    where o.id = v_order_id;
end;
$$;

-- Permite a cualquiera (incluido anon) ejecutar la función, aunque las
-- tablas subyacentes no tengan policy de INSERT/SELECT para ese rol —
-- SECURITY DEFINER hace que corra con los privilegios del owner.
grant execute on function public.create_order to anon, authenticated;
