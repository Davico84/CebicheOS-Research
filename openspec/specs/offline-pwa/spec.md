# offline-pwa Specification

## Purpose
Instalación como PWA, funcionamiento sin conexión y almacenamiento persistente.

## Requirements

### Requirement: Instalable
La app SHALL incluir manifest (nombre, colores, `display: standalone`, iconos 192/512 y maskable) y Service Worker.

#### Scenario: Instalar en Android
- **WHEN** se abre la app servida por HTTPS en Chrome para Android
- **THEN** Chrome ofrece "Instalar aplicación" y la app abre en pantalla completa con su icono

### Requirement: Offline tras la primera carga
Todos los recursos estáticos SHALL precachearse; la app MUST abrir, crear, consultar, editar, eliminar
y exportar sin conexión, sin llamadas a servicios externos.

#### Scenario: Sin internet
- **WHEN** el dispositivo está sin conexión y se abre la app
- **THEN** la app carga desde caché, muestra "Sin conexión" y todas las funciones operan

### Requirement: Actualización controlada
Ante una nueva versión, la app SHALL mostrar un aviso y actualizar solo cuando el usuario lo pida.

#### Scenario: Nueva versión
- **WHEN** se publica un build nuevo y la app detecta el cambio
- **THEN** aparece el aviso "Hay una nueva versión" con botones Después/Actualizar

### Requirement: Almacenamiento persistente
Al iniciar, la app SHALL solicitar `navigator.storage.persist()` cuando exista, y mostrar su estado en Respaldo.

#### Scenario: Persistencia concedida
- **WHEN** el navegador concede almacenamiento persistente
- **THEN** Respaldo muestra "Persistente: Sí"
