# survey-capture Specification

## Purpose
Registro de entrevistas por secciones, con respuestas parciales, borradores y GPS sin internet.

## Requirements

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

### Requirement: Preguntas operativas de selección múltiple
Las preguntas sobre comunicación de pedidos a cocina, manejo de pedidos adicionales, quién verifica
los pagos y cómo se identifica la mesa de cada pago SHALL responderse con opciones de selección
múltiple y una nota opcional. En "¿Quién verifica los pagos?" la opción "Nadie" MUST ser excluyente.

#### Scenario: Respuesta rápida
- **WHEN** el entrevistador marca "Lo dicen de voz" y "WhatsApp o mensaje"
- **THEN** ambas opciones se guardan sin necesidad de escribir texto

#### Scenario: Registro anterior
- **WHEN** se abre una entrevista guardada antes de este cambio con texto libre en esas preguntas
- **THEN** el texto aparece como nota y las opciones quedan sin marcar

### Requirement: Ubicación GPS sin internet
El formulario SHALL permitir capturar latitud, longitud, precisión y hora usando el GPS del equipo,
sin conexión de datos, y conservar la lectura más precisa obtenida.

#### Scenario: Captura en modo avión
- **WHEN** el entrevistador pulsa "Capturar ubicación GPS" al aire libre sin datos móviles
- **THEN** se muestran las coordenadas con su precisión en metros y se guardan con la entrevista

#### Scenario: Permiso denegado
- **WHEN** el usuario rechaza el permiso de ubicación
- **THEN** se muestra cómo habilitarlo y la entrevista puede guardarse sin coordenadas

#### Scenario: Ver en Google Maps
- **WHEN** una entrevista tiene coordenadas
- **THEN** el detalle muestra un enlace "Abrir en Google Maps" con esas coordenadas

### Requirement: Frecuencia de problemas
El formulario SHALL preguntar con una escala única (Nunca, Rara vez, Cada semana, Todos los días,
No sabe) con qué frecuencia cocina prepara algo equivocado u olvida un pedido, se olvida cobrar un
adicional y no se sabe a qué mesa corresponde un pago.

#### Scenario: Respuesta de frecuencia
- **WHEN** el entrevistador marca "Cada semana" en adicionales sin cobrar
- **THEN** la respuesta se guarda y cuenta en la sección A

### Requirement: Solución actual y pago previo
"¿Qué solución utilizan actualmente?" SHALL responderse con opciones múltiples y nota opcional, y el
formulario SHALL preguntar si alguna vez pagaron por un sistema o app para esto (Sí/No).

#### Scenario: Registro anterior
- **WHEN** se abre una entrevista con la solución actual escrita como texto libre
- **THEN** el texto aparece como nota y las opciones quedan sin marcar

### Requirement: Momento de verificación del pago
El formulario SHALL preguntar cuándo se verifica el pago: al momento de pagar, al cierre del día o no verifican.

#### Scenario: Verificación al cierre
- **WHEN** el entrevistador marca "Al cierre del día"
- **THEN** la respuesta se guarda en la sección C

### Requirement: Pestañas de sección sin scroll
Las pestañas de sección SHALL mostrarse todas a la vez, sin desplazamiento horizontal, desde 375 px de
ancho. Cada pestaña MUST tener ícono, nombre accesible con su avance y estado (completa, con error)
indicado con ícono además de color. El tooltip SHALL ser solo complementario.

#### Scenario: Teléfono
- **WHEN** el formulario se abre en una pantalla de 375 px
- **THEN** se ven las 6 pestañas con ícono y avance, sin barra de scroll

#### Scenario: Tooltip
- **WHEN** se pasa el puntero o se enfoca con teclado una pestaña
- **THEN** aparece un tooltip con el nombre completo y "n de m respondidas"
