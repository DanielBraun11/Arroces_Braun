-- Tabla de códigos postales conocidos cercanos a Collado Villalba (ubicación
-- base del negocio), usada para determinar la zona (local/extended) de un
-- pedido. Editable desde el admin en el futuro si hace falta ampliar cobertura.
create table public.postal_code_zones (
  postal_code text primary key check (postal_code ~ '^[0-9]{5}$'),
  locality text not null,
  zone public.order_zone not null
);

alter table public.postal_code_zones enable row level security;

create policy "lectura pública de zonas por CP"
  on public.postal_code_zones for select
  using (true);

create policy "solo admins gestionan zonas por CP"
  on public.postal_code_zones for all
  using (public.is_admin())
  with check (public.is_admin());

-- Zona local: Collado Villalba y municipios colindantes inmediatos.
-- Zona extendida: resto de la Sierra de Madrid cubierta por el negocio.
-- Cualquier CP fuera de esta tabla se trata como 'extended' por defecto
-- en la capa de aplicación (ver domains/delivery/zones.ts).
insert into public.postal_code_zones (postal_code, locality, zone) values
  ('28400', 'Collado Villalba', 'local'),
  ('28409', 'Collado Villalba (La Navata)', 'local'),
  ('28430', 'Alpedrete', 'local'),
  ('28410', 'Manzanares el Real', 'extended'),
  ('28411', 'Moralzarzal', 'local'),
  ('28470', 'Cercedilla', 'extended'),
  ('28460', 'Los Molinos', 'extended'),
  ('28440', 'Guadarrama', 'local'),
  ('28450', 'Collado Mediano', 'local'),
  ('28210', 'Valdemorillo', 'extended'),
  ('28250', 'Torrelodones', 'extended'),
  ('28230', 'Las Rozas de Madrid', 'extended'),
  ('28220', 'Majadahonda', 'extended'),
  ('28280', 'El Escorial', 'extended'),
  ('28290', 'Las Matas', 'extended');

-- Determina la zona a partir de un código postal. Si no se reconoce,
-- devuelve 'extended' por defecto (política de negocio: se le pide al
-- usuario llamar para confirmar si no se reconoce en absoluto).
create or replace function public.resolve_order_zone(_postal_code text)
returns public.order_zone
language sql
stable
as $$
  select coalesce(
    (select zone from public.postal_code_zones where postal_code = _postal_code),
    'extended'
  )
$$;
