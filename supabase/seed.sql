-- Datos de arranque para desarrollo local (supabase db reset los aplica
-- automáticamente después de las migraciones). No incluye datos reales del
-- negocio (fotos, textos definitivos) — esos se cargan desde el admin.

insert into public.delivery_slots (time, display_order) values
  ('12:00', 1), ('12:30', 2), ('13:00', 3), ('13:30', 4),
  ('14:00', 5), ('14:30', 6), ('20:00', 7), ('20:30', 8),
  ('21:00', 9), ('21:30', 10);

insert into public.site_content (key, value, label) values
  ('contact.phone', '+34 600 000 000', 'Teléfono de contacto'),
  ('contact.email', 'arroces.braun@gmail.com', 'Email de contacto'),
  ('contact.instagram', '@arrocesbraun', 'Instagram'),
  ('hero.tagline', 'Paellas artesanales · Sierra de Madrid', 'Tagline del hero'),
  ('zones.local_min_people', '4', 'Mínimo de personas en zona local'),
  ('zones.extended_min_people', '7', 'Mínimo de personas en zona extendida'),
  ('zones.local_description', 'Collado Villalba, Alpedrete, Moralzarzal, Guadarrama y Collado Mediano.', 'Descripción zona local'),
  ('zones.extended_description', 'Torrelodones, Las Rozas, Majadahonda, El Escorial y resto de la Sierra de Madrid.', 'Descripción zona extendida'),
  ('footer.copyright', '© 2026 Arroces Braun', 'Texto de copyright del footer'),
  ('notifications.owner_email', 'arroces.braun@gmail.com', 'Email al que llegan las notificaciones de nuevo pedido');

-- Carta de ejemplo (datos verosímiles del prompt maestro), a sustituir/ampliar
-- desde el panel admin cuando el negocio confirme la carta definitiva.
insert into public.menu_items (name, description, price, category, min_people, display_order, image_url, is_active) values
  ('Paella de marisco', 'Arroz con marisco fresco de lonja, azafrán y sofrito de la casa.', 16.50, 'rice', 3, 1, 'paella-marisco.png', true),
  ('Arroz negro', 'Arroz en su tinta con calamar y alioli casero.', 15.00, 'rice', 3, 2, 'arroz-negro.jpg', true),
  ('Arroz a banda', 'Arroz caldoso de pescado de roca, el clásico de la casa.', 15.00, 'rice', 3, 3, 'arroz-banda.jpg', true),
  ('Paella de verduras', 'Arroz vegetal de temporada, sin marisco ni carne.', 13.50, 'rice', 3, 4, 'paella-verduras.jpg', true),
  ('Arroz meloso de carrillera y boletus', 'Carrillera ibérica a baja temperatura con boletus edulis.', 17.50, 'rice', 3, 5, 'carrillera.png', true),
  ('Arroz caldoso de la sierra', 'Arroz caldoso con setas de temporada y caldo de ave.', 14.50, 'rice', 3, 6, 'arroz-caldo.jpg', true),
  ('Limón', 'Medio limón fresco.', 0.50, 'extra', null, 1, null, true),
  ('Alioli casero', 'Alioli artesanal elaborado en casa.', 2.50, 'extra', null, 2, null, true),
  ('Tabla de jamón ibérico', 'Selección de jamón ibérico cortado a cuchillo.', 12.00, 'extra', null, 3, null, true);
