## ADDED Requirements

### Requirement: Formulario por secciones
El sistema SHALL presentar el formulario en seis secciones navegables: Datos del establecimiento,
A. Operación diaria, B. Problemas y pérdidas, C. Cobros, D. Tecnología y E. Validación comercial.

#### Scenario: Navegar entre secciones
- **WHEN** el usuario toca una sección en la barra de pasos o los botones Anterior/Siguiente
- **THEN** se muestra esa sección conservando las respuestas ya ingresadas

### Requirement: Respuestas parciales
El sistema SHALL exigir únicamente el nombre del restaurante; todas las demás preguntas MUST ser opcionales.

#### Scenario: Guardar sin nombre
- **WHEN** el usuario pulsa Guardar con el nombre del restaurante vacío
- **THEN** se muestra un error en ese campo, se vuelve a la primera sección y no se guarda nada

#### Scenario: Guardar parcial
- **WHEN** el usuario guarda solo con el nombre del restaurante
- **THEN** la entrevista se guarda y las demás respuestas aparecen como "Sin respuesta"

### Requirement: Identificador y fechas automáticas
Cada entrevista SHALL recibir un UUID v4 y la fecha/hora de registro automáticamente; la edición
MUST conservar `id` y `createdAt` y actualizar `updatedAt`.

#### Scenario: Crear
- **WHEN** se guarda una entrevista nueva
- **THEN** se asigna un UUID y `createdAt = updatedAt = ahora`

### Requirement: Persistencia inmediata y borradores
El sistema SHALL escribir en IndexedDB al guardar y SHALL autoguardar un borrador (tabla `drafts`)
mientras se llena el formulario y al ocultar la app.

#### Scenario: Cierre accidental
- **WHEN** la app se cierra con un formulario sin guardar
- **THEN** al volver a "Nueva entrevista" (o a editar esa entrevista) se recupera el borrador con aviso

#### Scenario: Confirmación visual
- **WHEN** el guardado termina
- **THEN** se muestra el mensaje "Entrevista guardada" / "Cambios guardados" y se abre el detalle

### Requirement: Selección múltiple de problemas
La sección B SHALL permitir varios problemas; "Ningún problema importante identificado" MUST ser excluyente.

#### Scenario: Marcar "Ningún problema"
- **WHEN** se marca "Ningún problema importante identificado"
- **THEN** se desmarcan los demás problemas
