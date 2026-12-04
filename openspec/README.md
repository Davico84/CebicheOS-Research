# OpenSpec

Entregables del proyecto en formato [OpenSpec](https://github.com/Fission-AI/OpenSpec).

- `project.md` — contexto, stack y convenciones.
- `changes/<id>/` — cambio en curso: `proposal.md` (por qué/qué), `design.md` (decisiones),
  `tasks.md` (entregables y criterios de aceptación), `specs/` (deltas de requisitos).
- `specs/` — verdad actual. Se llena al archivar un cambio terminado.

Cambios activos:
- `add-research-mvp`: pendiente verificación en tablet Android real (3.9–3.11).
- `simplify-questions-and-gps`: pendiente prueba de GPS en tablet real en modo avión (4.2).
- `add-pain-frequency`: implementado; listo para archivar.
- `improve-form-section-tabs`: implementado; listo para archivar.
- `add-github-pages-deploy`: workflow listo; pendiente activar Pages e instalar en tablet (1.3, 1.4).

Con la CLI (opcional, no es dependencia del proyecto):

```bash
npm i -g @fission-ai/openspec
openspec list                         # cambios activos
openspec validate add-research-mvp --strict
openspec archive add-research-mvp     # al completar tasks.md: mueve deltas a specs/
```
