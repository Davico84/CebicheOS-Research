# Change: Implementar MVP de CebicheOS Research

## Why
Se necesita registrar entrevistas a cebicherías de La Florida (Atico) durante visitas presenciales,
sin conectividad garantizada, y analizar después los resultados.

## What Changes
- PWA offline con React + TS + Vite + Tailwind + Dexie.
- Formulario de entrevista en seis secciones con respuestas parciales y borradores autoguardados.
- Historial con búsqueda, filtros, detalle, edición y eliminación confirmada.
- Dashboard con indicadores por restaurante.
- Exportación CSV (Excel) y JSON; importación JSON validada sin duplicados.

## Impact
- Specs nuevas: survey-capture, survey-history, dashboard, data-portability, offline-pwa.
- Código: proyecto completo bajo `src/`.
