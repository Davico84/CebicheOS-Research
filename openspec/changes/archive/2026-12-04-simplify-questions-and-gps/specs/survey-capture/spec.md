## ADDED Requirements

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
