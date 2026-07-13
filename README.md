# Arroces Braun

Web de Arroces Braun — paellas y arroces artesanales a domicilio en la Sierra de Madrid.

## Stack

Vite · React · TypeScript · Tailwind CSS · Supabase

## Desarrollo

```bash
npm install
cp .env.example .env   # rellenar con las credenciales de Supabase
npm run dev
```

## Scripts

- `npm run dev` — servidor de desarrollo
- `npm run build` — build de producción
- `npm run lint` — ESLint
- `npm run format` — Prettier
- `npm test` — Vitest

## Estructura

Organizado por dominio de negocio en `src/domains/` (menu, orders, delivery, site-content, auth, notifications), no por tipo de archivo. Ver `docs/DECISIONS.md` para el detalle de decisiones de arquitectura.
