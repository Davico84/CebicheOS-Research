## ADDED Requirements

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
