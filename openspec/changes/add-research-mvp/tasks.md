# Tasks

## 1. Base
- [x] 1.1 Scaffold Vite + React + TS strict + Tailwind 4
- [x] 1.2 Dexie: BD `cebicheos_research`, tablas `surveys` y `drafts`
- [x] 1.3 Tipos `Survey`, opciones y mapeo formulario ↔ modelo
- [x] 1.4 Iconos PWA generados sin dependencias (`npm run icons`)

## 2. Funcionalidad
- [x] 2.1 Formulario en 6 secciones, validación, borradores autoguardados
- [x] 2.2 Historial: búsqueda, filtro por interés y fechas, orden por fecha
- [x] 2.3 Detalle, edición, eliminación con confirmación
- [x] 2.4 Dashboard con indicadores y problemas frecuentes
- [x] 2.5 Exportación CSV (BOM, separador elegible) y JSON
- [x] 2.6 Importación JSON validada, sin duplicados, con confirmación
- [x] 2.7 PWA: manifest, precache, aviso de actualización, `storage.persist()`

## 3. Criterios de aceptación
- [x] 3.1 Crear entrevista (E2E Chromium headless)
- [x] 3.2 Persiste tras recargar (E2E)
- [x] 3.3 Funciona sin internet: abrir, crear, consultar (E2E con red offline)
- [x] 3.4 Editar entrevistas (E2E)
- [x] 3.5 Eliminar con confirmación (E2E)
- [x] 3.6 Dashboard refleja datos (E2E)
- [x] 3.7 Exportar CSV y JSON (E2E: BOM, escapado, estructura)
- [x] 3.8 Recuperar desde respaldo JSON sin duplicados (E2E)
- [ ] 3.9 Instalar PWA en tablet Android real (pendiente: requiere HTTPS y dispositivo)
- [ ] 3.10 Uso táctil en tablet real, vertical y horizontal (pendiente: probado solo en emulación)
- [ ] 3.11 Abrir CSV en el Excel del equipo de análisis y confirmar separador
