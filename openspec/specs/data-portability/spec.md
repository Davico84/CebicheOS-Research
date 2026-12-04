# data-portability Specification

## Purpose
Exportación CSV/JSON e importación validada sin duplicados.

## Requirements

### Requirement: Exportación CSV compatible con Excel
El sistema SHALL descargar un CSV en UTF-8 con BOM, saltos CRLF, separador elegible (";" por defecto, o ","),
celdas escapadas y protección contra inyección de fórmulas.

#### Scenario: Tildes y separadores
- **WHEN** se abre el CSV en Excel
- **THEN** tildes y "ñ" se ven correctamente y los textos con separador, comillas o saltos de línea quedan en una sola celda

### Requirement: Respaldo JSON completo
El sistema SHALL descargar un JSON `{ app, schemaVersion, exportedAt, count, surveys }` con todas las entrevistas.

#### Scenario: Exportar JSON
- **WHEN** el usuario pulsa "Descargar respaldo JSON"
- **THEN** se descarga `cebicheos-research_respaldo_<fecha>.json` con `count` igual al total guardado

### Requirement: Importación validada
El sistema SHALL validar el archivo antes de escribir: estructura del respaldo, UUID, nombre, fechas y tipos
de cada campo. Los registros inválidos MUST omitirse e informarse.

#### Scenario: Archivo ajeno
- **WHEN** se elige un JSON que no es un respaldo de CebicheOS Research
- **THEN** se muestra un error y no se modifica la base de datos

### Requirement: Sin duplicados y con confirmación
La importación SHALL identificar registros por `id`; por defecto MUST conservar los existentes y agregar solo
los nuevos, con opción explícita de reemplazarlos, y SHALL pedir confirmación antes de escribir.
La escritura MUST ser atómica (todo o nada).

#### Scenario: Reimportar el mismo respaldo
- **WHEN** se importa un respaldo cuyas entrevistas ya existen
- **THEN** no se crean duplicados ("Nada que importar")

### Requirement: Descarga local
Los archivos SHALL generarse en el navegador y descargarse al dispositivo, también sin conexión.

#### Scenario: Exportar offline
- **WHEN** el dispositivo está sin conexión y se exporta CSV o JSON
- **THEN** el archivo se descarga igualmente

### Requirement: Columnas de opciones y GPS en CSV
El CSV SHALL incluir para cada pregunta de selección múltiple una columna con las opciones (unidas por
" | ") y otra con la nota, y columnas de latitud, longitud, precisión y enlace a Google Maps.
Las coordenadas MUST exportarse como números.

#### Scenario: Coordenadas negativas
- **WHEN** se exporta una entrevista con latitud -15.8
- **THEN** la celda contiene un número (-15,8 con separador ";"), no texto con apóstrofo

### Requirement: Importación compatible
La importación SHALL validar los campos nuevos cuando existan y SHALL aceptar respaldos que no los tengan.

#### Scenario: Respaldo antiguo
- **WHEN** se importa un respaldo de la versión 1
- **THEN** las entrevistas se importan y los campos nuevos quedan vacíos

### Requirement: Campos de frecuencia en CSV e importación
El CSV SHALL incluir columnas para las frecuencias, el momento de verificación, la solución actual
(opciones y nota) y el pago previo; la importación SHALL validarlas cuando existan.

#### Scenario: Respaldo sin campos nuevos
- **WHEN** se importa un respaldo anterior
- **THEN** se importa sin errores y los campos nuevos quedan vacíos
