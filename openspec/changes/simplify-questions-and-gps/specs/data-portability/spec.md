## ADDED Requirements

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
