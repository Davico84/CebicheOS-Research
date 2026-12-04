# Design: Despliegue en GitHub Pages

## Decisiones
- **Acciones oficiales de Pages** (`configure-pages`, `upload-pages-artifact`, `deploy-pages`) en vez
  de una rama `gh-pages`: no se versiona `dist/` y no hace falta un token propio.
- **Build en CI con `npm ci`** sobre el lockfile y Node 24 (el mismo usado en desarrollo). `npm run build`
  incluye `tsc -b`: un error de tipos bloquea el despliegue.
- **`.nojekyll`** en `dist/` para que Pages no procese el sitio con Jekyll.
- **Sin cambiar `base`**: rutas relativas (`./`) + enrutado por hash evitan 404 al recargar en
  subcarpeta y no requieren `404.html`.
- **`concurrency: pages` sin cancelar**: dos pushes seguidos se despliegan en orden, nunca a medias.

## Actualizaciones en tablets
El Service Worker usa `registerType: 'prompt'`: tras un despliegue, la app instalada muestra
"Hay una nueva versión" la próxima vez que abra con internet. Sin internet sigue con la versión
cacheada. La URL no debe cambiar: otra URL crea una base de datos distinta y vacía.
