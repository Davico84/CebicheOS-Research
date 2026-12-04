## ADDED Requirements

### Requirement: Frecuencia de problemas en el dashboard
El dashboard SHALL mostrar, entre las entrevistas que respondieron cada pregunta, cuántas reportan el
problema cada semana o todos los días, cuántas verifican el pago al cierre o no lo verifican, y cuántas
pagaron antes por una solución.

#### Scenario: Cálculo
- **WHEN** 2 de 4 entrevistas que respondieron marcan "Cada semana" o "Todos los días" en adicionales
- **THEN** la tarjeta muestra "2 de 4" con su porcentaje
