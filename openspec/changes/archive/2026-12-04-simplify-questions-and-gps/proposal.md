# Change: Simplificar preguntas abiertas operativas y agregar ubicación GPS

## Why
Las preguntas abiertas de operación y cobros alargan la entrevista y producen respuestas que no se
pueden comparar ni contar. Además falta una ubicación precisa del local que funcione sin datos móviles.

## What Changes
- "¿Cómo comunican los pedidos a cocina?", "¿Qué sucede cuando un cliente agrega más platos o
  bebidas?", "¿Cómo identifican a qué mesa corresponde cada pago?" y "¿Quién verifica los pagos?"
  pasan a selección múltiple con nota opcional.
- Captura de coordenadas GPS sin internet, con enlace a Google Maps.
- CSV con columnas de opciones, notas y GPS. Importación acepta los campos nuevos.
- Compatibilidad: el texto ya guardado en esas preguntas queda como nota; no hay migración.

## Impact
- Specs: survey-capture, data-portability.
- Código: types/survey.ts, utils/options.ts, utils/surveyMapper.ts, pages/SurveyForm.tsx,
  pages/SurveyDetail.tsx, services/exportService.ts, services/importService.ts,
  components/GeoField.tsx (nuevo).
