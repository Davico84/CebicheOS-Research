# Design

## Decisiones
- **Enrutado por hash propio** en vez de react-router: una dependencia menos y funciona en cualquier
  hosting estático y offline sin reglas de reescritura.
- **`base: './'`** en Vite: el build se puede servir en raíz o subcarpeta.
- **Formulario como texto, modelo tipado**: los números se editan como texto (`SurveyFormValues`) y se
  convierten en `formToSurveyData`; evita saltos de cursor de `type=number` y acepta coma decimal.
- **Borradores en IndexedDB** (`drafts`, clave `new` o id): cumple "no guardar solo en estado de React".
- **Sí/No tri-estado** (`true | false | undefined`): distinguir "No" de "sin respuesta".
- **Indicadores por restaurante**, nombre normalizado: varias visitas al mismo local cuentan una vez.
- **CSV**: BOM + separador elegible. Excel decide el separador según la configuración regional; no hay
  un valor universal, por eso se ofrece ";" (defecto) y ",".
- **Importación**: validación campo a campo, normalización (descarta claves desconocidas), dedupe por id
  dentro del archivo (gana `updatedAt` mayor), `bulkPut` en transacción.
- **PWA**: `registerType: 'prompt'` para no recargar en medio de una entrevista.
- **UUID**: `crypto.randomUUID` con respaldo `getRandomValues` (contextos no seguros al probar por IP).

## Riesgos
- El navegador puede borrar IndexedDB si no concede almacenamiento persistente → `persist()` + aviso de respaldo.
- Borrar datos de Chrome o desinstalar la PWA elimina las entrevistas → respaldo JSON frecuente.
- Service Worker e instalación requieren HTTPS (o localhost).
