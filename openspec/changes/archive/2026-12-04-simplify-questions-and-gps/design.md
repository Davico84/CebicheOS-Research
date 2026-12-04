# Design

## Modelo
Campos nuevos opcionales (no indexados, sin cambio de versión de Dexie):
- `operation.kitchenCommunicationMethods: string[]`
- `operation.additionalOrderHandling: string[]`
- `payments.verifiedBy: string[]` ("nadie" es excluyente)
- `payments.tableIdentificationMethods: string[]`
- `geo: { latitude, longitude, accuracy, capturedAt }`

Los campos de texto existentes (`kitchenCommunication`, `additionalOrders`, `verificationMethod`,
`tableIdentification`) se conservan como nota opcional: los registros antiguos se leen sin migrar.
`SCHEMA_VERSION` pasa a 2 (informativo; la importación acepta 1 y 2).

## GPS
- `navigator.geolocation.watchPosition` con `enableHighAccuracy`, sin red (GPS del equipo).
- Se conserva la lectura más precisa; se detiene sola al llegar a ±20 m o a los 2 minutos,
  o cuando el usuario pulsa "Usar esta ubicación".
- Requiere contexto seguro (HTTPS/PWA instalada) y permiso de ubicación.
- Sin mapa offline: se guardan coordenadas y se ofrece enlace
  `https://www.google.com/maps/search/?api=1&query=lat,lng` (abre cuando haya internet).

## CSV
- Opciones unidas con " | " y nota en columna aparte.
- Latitud/longitud como número (decimal con coma si el separador es ";"); la protección contra
  inyección de fórmulas se aplica solo a texto, para no convertir coordenadas negativas en texto.
