# Project Context

## Purpose
CebicheOS Research: herramienta interna de investigación de mercado para registrar entrevistas a
propietarios/administradores de cebicherías en La Florida, Atico (Caravelí, Arequipa, Perú).
No es el producto comercial CebicheOS.

## Tech Stack
- React 19 + TypeScript (strict) + Vite 8
- Tailwind CSS 4 (`@tailwindcss/vite`)
- Dexie 4 + dexie-react-hooks (IndexedDB `cebicheos_research`)
- lucide-react (iconos)
- vite-plugin-pwa (generateSW, Workbox)

## Project Conventions

### Code Style
- Interfaz y textos en español (es-PE). Moneda: soles (S/).
- Código e identificadores en inglés; comentarios en español.
- Sin backend, sin APIs externas, sin servicios de IA, sin dependencias innecesarias.

### Architecture Patterns
- `src/db/` única puerta a IndexedDB (repositorio). Las páginas no usan `db` directamente.
- `src/services/` exportación/importación/almacenamiento.
- Enrutado por hash propio (`src/hooks/useHashRoute.ts`), sin react-router.
- Toda creación/edición se escribe en IndexedDB; el estado de React nunca es la única copia
  (borradores autoguardados en la tabla `drafts`).

### Testing Strategy
- `npm run typecheck` + `npm run build`.
- Prueba E2E manual o con Chromium headless vía CDP sobre `npm run preview`.
- Verificación final en tablet Android real (instalación PWA y uso táctil).

### Git Workflow
- Rama `main`. Commits convencionales (`feat:`, `fix:`, `docs:`…).

## Domain Context
- Una "entrevista" (survey) = una visita a un restaurante. Un restaurante puede tener varias.
- Indicadores del dashboard se cuentan por restaurante (nombre normalizado sin tildes/mayúsculas).
- Solo el nombre del restaurante es obligatorio; se admiten respuestas parciales.

## Important Constraints
- 100 % offline tras la primera carga.
- Datos solo en el dispositivo: el respaldo JSON es la única copia externa.
- Uso en exteriores: alto contraste, objetivos táctiles ≥ 48 px, sin depender de animaciones.

## External Dependencies
Ninguna en tiempo de ejecución.
