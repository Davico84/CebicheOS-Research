# Change: Despliegue en GitHub Pages

## Why
La PWA solo se instala, funciona offline y captura GPS por HTTPS. Sin hosting, cada tablet necesita
USB + `adb reverse`, y las actualizaciones requieren volver a conectarla.

## What Changes
- Workflow de GitHub Actions que verifica tipos, genera `dist/` y lo publica en GitHub Pages en cada
  push a `main` (y manualmente con `workflow_dispatch`).
- Guía en el readme: activar Pages, URL de instalación, cómo llegan las actualizaciones.

## Impact
- Specs: deployment (nuevo). Código: `.github/workflows/deploy-pages.yml`, `readme.md`.
- Sin cambios en la app: `base: './'` y el manifest con `start_url`/`scope` relativos ya funcionan en
  la subcarpeta `/<repo>/`.
- Los datos siguen solo en cada tablet; Pages sirve archivos estáticos y no recibe entrevistas.
- GitHub Pages en un repositorio **privado** requiere plan GitHub Pro/Team/Enterprise. Con plan Free
  hay que hacer público el repo o usar otro hosting estático (Netlify, Cloudflare Pages).
