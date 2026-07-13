# Supabase

## Aplicar el esquema al proyecto cloud

1. Instalar la CLI: `npm install -g supabase` (o ver [supabase.com/docs/guides/cli](https://supabase.com/docs/guides/cli)).
2. `supabase login`
3. `supabase link --project-ref <tu-project-ref>` (Project Settings > General en el dashboard).
4. `supabase db push` — aplica todas las migraciones de `migrations/` en orden.
5. Opcional para desarrollo: `supabase db reset` aplica migraciones + `seed.sql` contra la BD local si usas `supabase start`.

## Contenido

- `migrations/` — esquema completo, acumulativo, en 9 archivos ordenados por fecha. No editar migraciones ya aplicadas en producción; crear una nueva.
- `seed.sql` — franjas horarias y contenido del sitio de arranque para desarrollo local. No incluye datos reales del negocio (fotos, textos definitivos), esos se cargan desde el panel admin.

## Notas

- La creación de pedidos pasa siempre por la función `create_order()` (ver `20260713120600_create_order_rpc.sql`), no por INSERT directo — necesario porque un rol anónimo no tiene permiso de lectura sobre `orders`/`order_items`.
- Los roles de admin se asignan manualmente insertando en `user_roles` (no hay signup público de admin, ver `docs/DECISIONS.md`).

## Crear la primera cuenta de admin

No hay signup público en `/auth` — hay que crear la cuenta manualmente:

1. Dashboard de Supabase > Authentication > Users > "Add user" (con email/contraseña, o invitar por email).
2. Copiar el UUID del usuario creado.
3. En el SQL Editor del dashboard:
   ```sql
   insert into user_roles (user_id, role) values ('<uuid-del-usuario>', 'admin');
   ```
4. Ya puede iniciar sesión en `/auth` y acceder a `/admin`.

## Bucket de imágenes del menú

La migración `20260713120800_menu_images_storage.sql` crea el bucket público `menu-images` con sus políticas. No requiere pasos manuales adicionales al hacer `supabase db push`.

## Emails transaccionales (Resend)

Al crear un pedido (`create_order()`), un trigger de Postgres invoca vía `pg_net` la Edge Function `send-order-emails`, que manda el email de confirmación al cliente y el aviso al propietario. Pasos para activarlo:

1. Crear cuenta en [resend.com](https://resend.com), verificar un dominio propio (o usar el dominio de pruebas de Resend mientras tanto) y generar una API key.
2. Desplegar la función: `supabase functions deploy send-order-emails`.
3. Configurar los secrets de la función:
   ```bash
   supabase secrets set RESEND_API_KEY=<tu-api-key>
   supabase secrets set RESEND_FROM_ADDRESS="Arroces Braun <pedidos@tudominio.com>"
   ```
   (`SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` los inyecta Supabase automáticamente en toda Edge Function, no hace falta configurarlos.)
4. Configurar el trigger de Postgres para que sepa a qué URL llamar — en el SQL Editor del dashboard:
   ```sql
   alter database postgres set app.settings.edge_function_base_url = 'https://<project-ref>.supabase.co/functions/v1';
   alter database postgres set app.settings.service_role_key = '<tu-service-role-key>';
   ```
   Sin este paso, los pedidos se siguen creando con normalidad — el trigger detecta la configuración ausente y simplemente no dispara el email (no bloquea el pedido), útil en desarrollo local antes de tener Resend configurado.
5. El email al propietario se envía a la dirección configurada en `site_content` bajo la clave `notifications.owner_email` (editable desde el panel admin, pestaña Contenido), no hardcodeada.

**Arquitectura**: envío síncrono con reintento simple (hasta 3 intentos con backoff exponencial, solo para errores reintentables — 429/5xx; un rechazo de payload no se reintenta). Sin cola ni worker cron, adecuado para el volumen de un negocio nuevo — ver `docs/DECISIONS.md` Fase 6 para el razonamiento y cuándo evolucionar a una cola.
