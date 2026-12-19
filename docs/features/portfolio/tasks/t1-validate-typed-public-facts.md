---
id: T1
title: "Validate typed public facts"
layer: "domain"
deps: []
blocks: ["T3","T4"]
acs: ["AC-08","AC-09"]
files_hint: ["src/content-data/facts.ts","tests/unit/content.test.ts"]
owner: "Tech Lead"
estimate: "5h"
context_budget: "M"
status: "done"
step: "COMMIT"
dod: "Vitest verifies strict typed public facts, independent clearance, and value-free file, record, and field diagnostics."
file: "docs/features/portfolio/tasks/t1-validate-typed-public-facts.md"
---

# T1 — Validate typed public facts

## Place in the sequence

- **Blocked by** —
- **Blocks** T3 — Validate and select private CV input, T4 — Switch both outputs to typed facts
- **Wave 1** The typed reader can be introduced without changing existing callers.
- **Lane** T4 shares `src/content-data/facts.ts`, `tests/unit/content.test.ts`. Shared paths are serialized.

## Why (user story)

> **As a** Portfolio owner
> **I want** to update shared professional facts in one place
> **So that** I do not need to maintain the portfolio and CV independently.
>
> — `spec.md §4, US-04, verbatim` · full text [spec.md](../spec.md#4-user-stories)

Introduce the typed public reader ahead of the renderer cutover.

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

> Deny by default per output; keep CV-only source local; scan `dist` and public CI artifacts with a synthetic private marker.
>
> — `sad.md §11, Unapproved professional material, verbatim` · full text [sad.md](../sad.md#11-risks-and-technical-debt)

If a slice is insufficient, ambiguous, or conflicts with the code, open its linked source and follow the full text.

## Data delta

No DB changes.

> Stable unique kebab-style `id`; required `kind` (`intro`, `experience`, `project`, `skill`, `education`, `certificate`, `email`, `linkedin`); trimmed nonempty `text`; optional unique `focus` (`frontend`, `full-stack`, `teaching`); optional project-only `links`. For contact facts, validate an email address or an absolute HTTPS URL on `linkedin.com` or `www.linkedin.com`. Only explicit `true` grants the corresponding `publicCleared` or `cvCleared` permission.
>
> — `data-model.md §Entities, Public fact, abridged` · full text [data-model.md](../data-model.md#public-fact)

> A `demo` or `repository` link has an absolute HTTPS `url` and independent public and CV clearance. Both the link and owning project need clearance. A project may render with zero links.
>
> — `data-model.md §Entities, Public project link, abridged` · full text [data-model.md](../data-model.md#public-project-link)

> Validate strict records and nested objects before selection. Reject wrong types, unknown fields, duplicates, broken references, and credentials in URLs. Report file, record index, and field path without values. Include only records and links with explicit clearance for that output. Preserve author order within groups and place linked additions adjacent to their parent. An empty public selection builds and an empty CV selection fails.
>
> — `data-model.md §Entities, Validation and output selection, abridged` · full text [data-model.md](../data-model.md#validation-and-output-selection)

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

- [x] Add typed public parsing and output selection in `src/content-data/facts.ts` using the existing validation helpers. Keep the current entry points working until T4.
- [x] In `tests/unit/content.test.ts`, cover strict record and link validation, contact destinations, stable unique IDs, optional focus, and independent explicit clearance.

## Edge cases

| Case | Behaviour |
|---|---|
| Invalid contact, link, duplicate ID, or unknown nested field | Reject the input and report its file, record index, and field path without the value. |
| Missing or false clearance on a fact or link | Withhold it from the relevant output and retain other cleared entries. |

— `spec.md §5, AC-08, AC-09, abridged` · full text [spec.md](../spec.md#5-acceptance-criteria)

— `sad.md §5, Building block boundaries, abridged` · full text [sad.md](../sad.md#5-building-block-view)

## Definition of Done

- [x] Vitest verifies strict typed public facts, independent clearance, and value-free file, record, and field diagnostics.
- [x] The task’s inlined hard rules hold.
- [x] `npm run lint` and `npm run check` pass.
