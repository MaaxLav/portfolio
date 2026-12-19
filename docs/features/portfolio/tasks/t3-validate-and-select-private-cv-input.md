---
id: T3
title: "Validate and select private CV input"
layer: "app"
deps: ["T1"]
blocks: ["T4"]
acs: ["AC-08","AC-09"]
files_hint: ["tools/cv/content.ts","tests/unit/cv-content.test.ts"]
owner: "Tech Lead"
estimate: "6h"
context_budget: "M"
status: "done"
step: "COMMIT"
dod: "Vitest verifies private record validation, parent and link clearance, stable-ID joins, and omission of uncleared content."
file: "docs/features/portfolio/tasks/t3-validate-and-select-private-cv-input.md"
---

# T3 — Validate and select private CV input

## Place in the sequence

- **Blocked by** T1 — Validate typed public facts
- **Blocks** T4 — Switch both outputs to typed facts
- **Wave 2** The public type is available for private validation and joins.
- **Lane** Own lane.

## Why (user story)

> **As a** Portfolio owner
> **I want** private CV content and uncleared details excluded from the public portfolio
> **So that** I control what is publicly disclosed.
>
> — `spec.md §4, US-06, verbatim` · full text [spec.md](../spec.md#4-user-stories)

Implement private-only parsing and selection for use by the local CV renderer in T4.

## Inlined context

> The owner edits shared facts once so both outputs can be refreshed without manually duplicating them.
>
> — `spec.md §1, Committed approach, abridged` · full text [spec.md](../spec.md#1-context)

> **Chosen:** Explicit per-output clearance with deny-by-default behavior. A missing or false clearance excludes the fact from that output. The public source contains only public-cleared facts; CV-only values stay in the private supplement and require CV clearance. The data-model stage defines the serialized fields and validation rules.
>
> — `adr/0003-require-explicit-per-output-clearance.md §Decision outcome, ADR-0003, verbatim` · full text [0003-require-explicit-per-output-clearance.md](../adr/0003-require-explicit-per-output-clearance.md#decision-outcome)

> The Astro page and local CV command use the shared public reader via direct imports. Only the local CV tool may open private JSON, and its PDF remains local and Git-ignored.
>
> — `sad.md §5, Building block boundaries, abridged` · full text [sad.md](../sad.md#5-building-block-view)

> Use stable kebab-style string IDs and reject duplicate IDs and broken CV references. Report the invalid file and field without exposing the underlying values.
>
> — `sad.md §8, Error handling and ID strategy, abridged` · full text [sad.md](../sad.md#8-crosscutting-concepts)

> The CLI validates the shared and private inputs, joins additions by stable ID, and renders a temporary PDF. Invalid content, unmatched IDs, and render failures leave the previous successful PDF in place. Report the refreshed local path only after replacement succeeds.
>
> — `sad.md §6, Generate the private CV, abridged` · full text [sad.md](../sad.md#6-runtime-view)

> Deny by default per output; keep CV-only source local; scan `dist` and public CI artifacts with a synthetic private marker.
>
> — `sad.md §11, Unapproved professional material, verbatim` · full text [sad.md](../sad.md#11-risks-and-technical-debt)

If a slice is insufficient, ambiguous, or conflicts with the code, open its linked source and follow the full text.

## Data delta

No DB changes.

> Required unique `id` uses the public format and differs from public IDs. `kind`, `text`, and `focus` follow the public shape. Only projects may own links. The standalone record and link each need CV clearance.
>
> — `data-model.md §Entities, CV-only fact, abridged` · full text [data-model.md](../data-model.md#cv-only-fact)

> `kind` is `addition`. A unique `id` must match an existing public fact. `text` is trimmed and nonempty. Links are allowed for a referenced project. Both the addition and the referenced fact need CV clearance.
>
> — `data-model.md §Entities, CV addition, abridged` · full text [data-model.md](../data-model.md#cv-addition)

> `kind` is `demo` or `repository` and `url` is absolute HTTPS. Both link and owner need CV clearance. There are no public clearance fields on private links.
>
> — `data-model.md §Entities, CV-only project link, abridged` · full text [data-model.md](../data-model.md#cv-only-project-link)

> Validate strict records and nested objects before selection. Reject wrong types, unknown fields, duplicates, broken references, and credentials in URLs. Report file, record index, and field path without values. Include only records and links with explicit clearance for that output. Preserve author order within groups and place linked additions adjacent to their parent. An empty public selection builds and an empty CV selection fails.
>
> — `data-model.md §Entities, Validation and output selection, abridged` · full text [data-model.md](../data-model.md#validation-and-output-selection)

> Build an in-memory public ID lookup per CV run. There are zero persisted indexes.
>
> — `data-model.md §Indexes, Indexes, abridged` · full text [data-model.md](../data-model.md#indexes)

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-08 (US-06) — domain invariant

> **Given** a project, credential, contact detail, or other professional fact has not been cleared for public sharing
> **When** the portfolio owner prepares the public portfolio or private CV for release or distribution
> **Then** that material is withheld from the public portfolio or private CV until the owner reviews and clears it for that use, while other cleared material may be included in the release.
>
> — `spec.md §5, AC-08, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

### AC-09 (US-04) — error

> **Given** a shared fact is incomplete or invalid for use in the portfolio or CV
> **When** the portfolio owner refreshes an output
> **Then** the owner is told which fact needs correction and the affected output is not presented as current.
>
> — `spec.md §5, AC-09, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

## Checklist

- [x] Add a local-only reader and selector in `tools/cv/content.ts`. Use the validated public array and a per-run ID lookup to validate all private rows before selecting CV facts, additions, and links.
- [x] In `tests/unit/cv-content.test.ts`, cover cleared standalones and additions, private ID collisions, dangling IDs, duplicate rows, nonproject link parents, invalid URLs, and omitted clearances.

## Edge cases

| Case | Behaviour |
|---|---|
| Private addition has no referenced public ID | Fail validation with a value-free location before any selection. |
| Parent or owned link lacks CV clearance | Withhold dependent material and keep other eligible records. |

— `spec.md §5, AC-08, AC-09, abridged` · full text [spec.md](../spec.md#5-acceptance-criteria)

— `sad.md §6, Generate the private CV, abridged` · full text [sad.md](../sad.md#6-runtime-view)

## Definition of Done

- [x] Vitest verifies private record validation, parent and link clearance, stable-ID joins, and omission of uncleared content.
- [x] The task’s inlined hard rules hold.
- [x] `npm run lint` and `npm run check` pass.
