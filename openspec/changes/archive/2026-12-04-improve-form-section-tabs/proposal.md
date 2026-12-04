# Change: Navegación por secciones sin desplazamiento horizontal

## Why
Las pestañas de secciones del formulario requieren desplazamiento horizontal: en tablets y teléfonos
se ocultan secciones y aparece una barra de scroll.

## What Changes
- Pestañas en grilla de 6 columnas que siempre caben: ícono, nombre corto (desde 640 px), minibarra
  de avance e insignia de completo o con error.
- Tooltip con nombre completo y avance al pasar el puntero o al enfocar con teclado; en pantallas
  táctiles el nombre de la sección se muestra en el encabezado (no se depende del hover).

## Impact
- Specs: survey-capture. Código: pages/SurveyForm.tsx, components/SectionTabs.tsx (nuevo).
