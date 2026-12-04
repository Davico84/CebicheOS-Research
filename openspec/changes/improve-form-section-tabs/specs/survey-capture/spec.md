## ADDED Requirements

### Requirement: Pestañas de sección sin scroll
Las pestañas de sección SHALL mostrarse todas a la vez, sin desplazamiento horizontal, desde 375 px de
ancho. Cada pestaña MUST tener ícono, nombre accesible con su avance y estado (completa, con error)
indicado con ícono además de color. El tooltip SHALL ser solo complementario.

#### Scenario: Teléfono
- **WHEN** el formulario se abre en una pantalla de 375 px
- **THEN** se ven las 6 pestañas con ícono y avance, sin barra de scroll

#### Scenario: Tooltip
- **WHEN** se pasa el puntero o se enfoca con teclado una pestaña
- **THEN** aparece un tooltip con el nombre completo y "n de m respondidas"
