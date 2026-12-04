# survey-history Specification

## Purpose
Consulta, búsqueda, edición y eliminación de las entrevistas guardadas.

## Requirements

### Requirement: Listado ordenado
El historial SHALL mostrar todas las entrevistas de la más reciente a la más antigua, con nombre,
fecha de registro, entrevistado, nivel de interés y disposición de pago.

#### Scenario: Ver historial
- **WHEN** el usuario abre Historial
- **THEN** ve las entrevistas ordenadas por `createdAt` descendente y el total mostrado

### Requirement: Búsqueda y filtros
El sistema SHALL permitir buscar por nombre del restaurante (sin distinguir tildes ni mayúsculas),
filtrar por nivel de interés (incluido "Sin respuesta") y por rango de fechas.

#### Scenario: Búsqueda sin tildes
- **WHEN** se busca "nato atico"
- **THEN** aparece "Cebichería El Ñato Ático"

### Requirement: Detalle y edición
El sistema SHALL mostrar el detalle completo de una entrevista y permitir editarla con el mismo formulario.

#### Scenario: Editar
- **WHEN** se modifica y guarda una entrevista existente
- **THEN** el detalle muestra los nuevos valores y la fecha de edición

### Requirement: Eliminación con confirmación
Eliminar SHALL requerir confirmación en un diálogo modal.

#### Scenario: Eliminar
- **WHEN** el usuario confirma la eliminación
- **THEN** la entrevista y su borrador se borran de IndexedDB y se vuelve al historial
