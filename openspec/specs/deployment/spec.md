# deployment Specification

## Purpose
Publicación del build por HTTPS en GitHub Pages.

## Requirements

### Requirement: Publicación automática por HTTPS
El sistema SHALL publicar el build de producción en GitHub Pages por HTTPS en cada push a `main`,
y MUST permitir lanzarlo manualmente.

#### Scenario: Push a main
- **WHEN** se integra un cambio en `main`
- **THEN** el workflow verifica tipos, genera `dist/` y lo publica en la URL de Pages

#### Scenario: Error de tipos
- **WHEN** `npm run build` falla
- **THEN** no se despliega y la versión publicada anterior sigue disponible

### Requirement: Instalación offline desde la URL publicada
La aplicación publicada SHALL poder instalarse como PWA y funcionar sin conexión desde la subcarpeta
de Pages, sin cambiar rutas ni el manifest.

#### Scenario: Instalar en tablet
- **WHEN** se abre la URL de Pages en Chrome para Android con internet y se instala
- **THEN** la app abre desde el ícono en modo avión y conserva las entrevistas en IndexedDB

#### Scenario: Nueva versión
- **WHEN** se publica un despliegue nuevo y la app instalada abre con internet
- **THEN** muestra "Hay una nueva versión" y solo se actualiza al pulsar Actualizar
