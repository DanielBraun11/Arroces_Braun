-- Bucket público para las imágenes de la carta (arroces y extras), subidas
-- desde el panel admin. Público en lectura porque las imágenes se muestran
-- en la landing sin autenticación; solo admins pueden subir/borrar.
insert into storage.buckets (id, name, public)
values ('menu-images', 'menu-images', true)
on conflict (id) do nothing;

create policy "lectura pública de imágenes de la carta"
  on storage.objects for select
  using (bucket_id = 'menu-images');

create policy "solo admins suben imágenes de la carta"
  on storage.objects for insert
  with check (bucket_id = 'menu-images' and public.is_admin());

create policy "solo admins actualizan imágenes de la carta"
  on storage.objects for update
  using (bucket_id = 'menu-images' and public.is_admin())
  with check (bucket_id = 'menu-images' and public.is_admin());

create policy "solo admins borran imágenes de la carta"
  on storage.objects for delete
  using (bucket_id = 'menu-images' and public.is_admin());
