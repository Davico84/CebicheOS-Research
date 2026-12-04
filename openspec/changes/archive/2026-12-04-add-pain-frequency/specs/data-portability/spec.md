## ADDED Requirements

### Requirement: Campos de frecuencia en CSV e importación
El CSV SHALL incluir columnas para las frecuencias, el momento de verificación, la solución actual
(opciones y nota) y el pago previo; la importación SHALL validarlas cuando existan.

#### Scenario: Respaldo sin campos nuevos
- **WHEN** se importa un respaldo anterior
- **THEN** se importa sin errores y los campos nuevos quedan vacíos
