# CebicheOS Research

Aplicación web instalable (PWA) para registrar entrevistas a propietarios o administradores de
cebicherías en La Florida, Atico (Caravelí, Arequipa). Funciona completamente sin internet y guarda
los datos en la tablet (IndexedDB). Herramienta interna de investigación; no es el producto CebicheOS.

## Requisitos

- Node.js 20.19+ (probado con Node 24) y npm.

## Instalar dependencias

```bash
npm install
```

## Desarrollo

```bash
npm run dev
```

Abre `http://localhost:5173`. Para verla en la tablet dentro de la misma red Wi-Fi, usa la URL
"Network" que imprime Vite (`http://192.168.x.x:5173`). En desarrollo el Service Worker está
desactivado: el modo offline se prueba con el build.

## Build de producción

```bash
npm run build     # verifica tipos y genera dist/
npm run preview   # sirve dist/ en http://localhost:4173 (y en la red local)
```

`dist/` es un sitio estático: puede publicarse en cualquier hosting HTTPS (Netlify, Cloudflare Pages,
GitHub Pages, Vercel…), en la raíz o en una subcarpeta.

Otros comandos: `npm run typecheck`, `npm run icons` (regenera los iconos PNG de `public/`).

## Publicar en GitHub Pages

El workflow `.github/workflows/deploy-pages.yml` genera y publica `dist/` en cada push a `main`
(o a mano: Actions › Deploy GitHub Pages › Run workflow).

1. Una sola vez: en GitHub, **Settings › Pages › Build and deployment › Source = GitHub Actions**.
2. Integra a `main`; al terminar el workflow la app queda en
   `https://<usuario>.github.io/<repositorio>/` (la URL exacta aparece en el resumen del workflow).
3. Instala la PWA en cada tablet desde esa URL (siguiente sección). Usa siempre la misma URL.

- Pages en un repositorio **privado** requiere GitHub Pro/Team/Enterprise. Con plan Free, haz público
  el repositorio o sube `dist/` a otro hosting estático HTTPS (Netlify, Cloudflare Pages).
- Pages solo sirve archivos: las entrevistas siguen guardadas únicamente en cada tablet.
- Si un build falla (por ejemplo, error de tipos), no se publica y queda la versión anterior.

## Instalar la PWA en Android

El Service Worker y la instalación **requieren HTTPS** (o `localhost`). Por `http://192.168…` la app
abre pero no se instala ni funciona offline.

1. Publica `dist/` en un hosting HTTPS. Alternativa sin hosting: conecta la tablet por USB, activa
   depuración USB y en el PC ejecuta `adb reverse tcp:4173 tcp:4173` con `npm run preview` corriendo;
   en la tablet abre `http://localhost:4173`.
2. Abre la URL en **Chrome** para Android y espera a que cargue por completo (con internet).
3. Menú ⋮ → **Instalar aplicación** (o "Agregar a pantalla principal").
4. Abre "CebicheOS Research" desde el icono. Tras el aviso "Lista para usarse sin conexión", ya
   funciona en modo avión.
5. En **Respaldo** verifica "Persistente: Sí". Si no, pulsa "Solicitar almacenamiento persistente".

Actualizaciones: al publicar un build nuevo, la app muestra "Hay una nueva versión". Guarda la
entrevista en curso y pulsa **Actualizar**.

## Respaldar y recuperar entrevistas

**Respaldar** (recomendado al final de cada jornada): Respaldo → **Descargar respaldo JSON**. El
archivo queda en *Descargas* de la tablet; cópialo fuera (correo, Drive, USB). El inicio avisa
cuando hay entrevistas sin respaldar.

**Analizar en Excel**: Respaldo → **Descargar CSV para Excel**. Si Excel muestra todo en una sola
columna, vuelve a exportar con el otro separador (";" o ",").

**Recuperar**: Respaldo → **Elegir archivo de respaldo** → revisa el resumen (nuevas, existentes,
inválidas) → **Importar** → confirma.
- Las entrevistas se identifican por su UUID: reimportar el mismo archivo no duplica nada.
- Por defecto se conservan las entrevistas que ya están en la tablet; puedes elegir reemplazarlas.
- Los registros con formato inválido se omiten y se listan.
- Sirve también para juntar en un solo equipo las entrevistas de varias tablets.

## Limitaciones del almacenamiento local

- Los datos existen **solo en esa tablet y ese navegador**. No hay sincronización ni copia en la nube.
- **Se pierden** si se borran los datos de Chrome / del sitio, se desinstala la PWA, se restablece
  la tablet o se usa modo incógnito. El respaldo JSON es la única protección.
- Sin almacenamiento persistente concedido, Android puede borrar los datos si falta espacio.
  Chrome suele concederlo a PWAs instaladas.
- Instalar desde otra URL (otro dominio o subcarpeta) crea una base de datos distinta y vacía:
  usa siempre la misma URL o importa un respaldo.
- La fecha de registro es la del reloj de la tablet: mantenla con fecha y hora correctas.

## Ubicación GPS

En "Datos del establecimiento", **Capturar ubicación GPS** guarda latitud, longitud y precisión
usando el GPS de la tablet, **sin datos móviles**.

- Captúrala en la puerta del local, con cielo abierto. Sin datos, la primera lectura puede tardar
  hasta 2 minutos; se detiene sola al llegar a ±20 m, o pulsa "Usar esta ubicación".
- Android pide permiso de ubicación la primera vez. Si se negó: Ajustes › Aplicaciones › Chrome ›
  Permisos › Ubicación.
- Solo funciona con la app instalada o abierta por HTTPS.
- No hay mapa offline: se guardan las coordenadas. El enlace "Abrir en Google Maps" (detalle y CSV)
  funciona cuando haya internet.

## Estructura

```
src/
  components/   UI reutilizable (botones, campos, diálogo, toast, layout, aviso de actualización)
  pages/        Dashboard, SurveyForm (nueva/editar), SurveyList, SurveyDetail, Backup
  db/           database.ts (Dexie), surveyRepository.ts (única puerta a IndexedDB)
  hooks/        enrutado por hash, consultas en vivo, autoguardado de borradores, estado de red
  services/     exportService, importService, storageService
  types/        survey.ts (modelo de datos)
  utils/        opciones, formato, mapeo formulario ↔ modelo, indicadores, UUID
openspec/       especificación y entregables en formato OpenSpec
scripts/        generate-icons.mjs
```
