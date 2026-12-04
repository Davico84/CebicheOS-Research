# Change: Medir frecuencia y costo de los problemas

## Why
Las preguntas operativas describen cómo trabaja el local, pero no cuánto le duele. Para validar el
negocio se necesita la frecuencia de los problemas y qué hacen o pagan hoy para resolverlos,
preguntado sobre hechos y no sobre opiniones.

## What Changes
- "¿Qué solución utilizan actualmente?" pasa a selección múltiple con nota opcional.
- Nueva pregunta Sí/No: "¿Han pagado alguna vez por un sistema o app para esto?".
- Frecuencia (Nunca, Rara vez, Cada semana, Todos los días, No sabe) para: errores de cocina,
  adicionales sin cobrar y pagos sin mesa identificada.
- "¿Cuándo verifican el pago?": al momento de pagar, al cierre del día, no verifican.
- Nueva opción en comunicación a cocina: "Cocina está a la vista: escucha directo".
- Dashboard: tarjeta "Frecuencia de problemas". CSV e importación con los campos nuevos.

## Impact
- Specs: survey-capture, dashboard, data-portability.
- Compatibilidad: campos opcionales; registros anteriores quedan con esos campos vacíos.
