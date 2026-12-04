# dashboard Specification

## Purpose
Indicadores agregados de las entrevistas para priorizar el problema a resolver.

## Requirements

### Requirement: Indicadores
El dashboard SHALL mostrar: total de entrevistas, restaurantes entrevistados (únicos por nombre
normalizado), restaurantes interesados (interés alto/medio o "sí" a probar) y restaurantes dispuestos
a pagar ("Sí"), indicando aparte cuántos respondieron "Depende del precio".

#### Scenario: Datos actualizados
- **WHEN** se crea, edita, importa o elimina una entrevista
- **THEN** los indicadores se recalculan sin recargar la página

### Requirement: Problemas más frecuentes
El dashboard SHALL listar los problemas ordenados por frecuencia, excluyendo "Ningún problema".

#### Scenario: Ranking
- **WHEN** dos entrevistas marcan "Diferencias de caja" y una "Demoras en cocina"
- **THEN** "Diferencias de caja" aparece primero con 2 de N entrevistas

### Requirement: Accesos directos
El dashboard SHALL ofrecer un botón destacado "Nueva entrevista", acceso al historial y un aviso
cuando existan entrevistas sin respaldo JSON posterior.

#### Scenario: Aviso de respaldo
- **WHEN** hay entrevistas creadas o editadas después del último respaldo JSON
- **THEN** el dashboard muestra un aviso con enlace a Respaldo

### Requirement: Frecuencia de problemas en el dashboard
El dashboard SHALL mostrar, entre las entrevistas que respondieron cada pregunta, cuántas reportan el
problema cada semana o todos los días, cuántas verifican el pago al cierre o no lo verifican, y cuántas
pagaron antes por una solución.

#### Scenario: Cálculo
- **WHEN** 2 de 4 entrevistas que respondieron marcan "Cada semana" o "Todos los días" en adicionales
- **THEN** la tarjeta muestra "2 de 4" con su porcentaje
