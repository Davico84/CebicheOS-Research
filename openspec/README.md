# OpenSpec

Entregables del proyecto en formato [OpenSpec](https://github.com/Fission-AI/OpenSpec).

- `project.md` — contexto, stack y convenciones.
- `changes/<id>/` — cambio en curso: `proposal.md` (por qué/qué), `design.md` (decisiones),
  `tasks.md` (entregables y criterios de aceptación), `specs/` (deltas de requisitos).
- `specs/` — verdad actual. Se llena al archivar un cambio terminado.

Cambios activos: ninguno.

Archivados (2026-12-04) en `changes/archive/`: `add-research-mvp`, `simplify-questions-and-gps`,
`add-pain-frequency`, `improve-form-section-tabs`, `add-github-pages-deploy`. Sus requisitos están en
`specs/`: survey-capture, survey-history, dashboard, data-portability, offline-pwa, deployment.

Con la CLI (opcional, no es dependencia del proyecto):

```bash
npm i -g @fission-ai/openspec
openspec list                         # cambios activos
openspec validate add-research-mvp --strict
openspec archive add-research-mvp     # al completar tasks.md: mueve deltas a specs/
```
