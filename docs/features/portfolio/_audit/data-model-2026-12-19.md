# Data model audit — portfolio

Date 2026-12-19. Feature size M, standard route. Surfaces are web frontend and CLI.

## Staging and promotion

| Item | Result |
|---|---|
| Staged migration paths | None. The project uses JSON inputs and generated files. |
| Promotion hint | N/A. No migration tool, numbering scheme, or SQL promotion applies. |
| Breaking-change decomposition | N/A for SQL. Update the readers and tracked fixtures together. The owner reviews and updates any legacy private input locally before generation. |
| Convention deviations | None. The model keeps strict JSON, stable kebab-style IDs, and file and field diagnostics without values. |
| Bootstrap and lookup seeds | None. Use synthetic fixtures for verification. |
| Open model decisions | None. Spec §8 still assigns real content clearance and recruiter evaluation decisions to the owner. |

## Drift and implementation deltas

The baseline public array and synthetic fixtures match the existing strict `id` and `text` parser. There is no relational schema for field, type, or nullability comparison. The following are intended changes from the scaffold to the target model.

| Area | Baseline | Target |
|---|---|---|
| Public content | [The parser](../../../../src/content-data/facts.ts) accepts `id` and `text`. [The smoke-test page](../../../../src/pages/index.astro) renders all parsed text. | Add structured fact categories, role focus, individually cleared destinations, and per-output selection. |
| Private supplement | [The CV tool](../../../../tools/cv/render.ts) uses the public parser and requires every private ID to match a public fact. | Give private records their own schema, retain ID matching for linked additions, and allow standalone CV-only facts. |
| Outputs | The site builds to `dist/`. The CV tool writes a temporary PDF and renames it on success. | Keep those output boundaries and verify clearance and isolation with updated synthetic fixtures before release. |

The [file schema rollout](../data-model.md#file-schema-rollout) covers existing records. SQL drift fixes are inapplicable.

## Structural self-check

| Check | Result |
|---|---|
| Naming | Pass. Existing file paths and ID format are retained. |
| Down reversibility | N/A. There is no DDL or migration pair. |
| Foreign-key indexes | N/A for SQL. The CV join has a justified in-memory ID lookup. |
| Convention adherence | Pass. The design follows [project ADR 0003](../../../adr/0003-content.md), [feature ADR 0003](../adr/0003-require-explicit-per-output-clearance.md), and the [SAD](../sad.md). |
| ER diagram | Pass. Structural lint validated the Mermaid block and its relationships. |
| Drift detection | Pass. Compared the current reader, fixtures, and renderers with the target model above. |

The next stage is `/sdd:api portfolio` for the declared CLI surface.
