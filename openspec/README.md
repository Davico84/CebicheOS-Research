# OpenSpec

Entregables del proyecto en formato [OpenSpec](https://github.com/Fission-AI/OpenSpec).

- `project.md` — contexto, stack y convenciones.
- `changes/<id>/` — cambio en curso: `proposal.md` (por qué/qué), `design.md` (decisiones),
  `tasks.md` (entregables y criterios de aceptación), `specs/` (deltas de requisitos).
- `specs/` — verdad actual. Se llena al archivar un cambio terminado.

Cambio activo: `add-research-mvp` (pendiente verificación en tablet Android real, tareas 3.9–3.11).

Con la CLI (opcional, no es dependencia del proyecto):

```bash
npm i -g @fission-ai/openspec
openspec list                         # cambios activos
openspec validate add-research-mvp --strict
openspec archive add-research-mvp     # al completar tasks.md: mueve deltas a specs/
```
