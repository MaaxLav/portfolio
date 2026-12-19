---
id: T4
title: "Switch both outputs to typed facts"
layer: "wiring"
deps: ["T1","T2","T3"]
blocks: ["T5","T7","T8"]
acs: ["AC-04","AC-06","AC-08","AC-09"]
files_hint: ["src/content-data/facts.ts","src/pages/index.astro","tools/cv/render.ts","tests/unit/content.test.ts","tests/fixtures/public.json","tests/fixtures/cv.json","tests/e2e/portfolio.spec.ts","tests/e2e/cv-refresh.spec.ts","tests/e2e/workspace.ts"]
owner: "Tech Lead"
estimate: "7h"
context_budget: "M"
status: "done"
step: "COMMIT"
dod: "The static build and Playwright PDF smoke test pass with one set of typed fixtures, and the failed-refresh test passes against the typed CLI."
file: "docs/features/portfolio/tasks/t4-switch-both-outputs-to-typed-facts.md"
---

# T4 — Switch both outputs to typed facts

## Place in the sequence

- **Blocked by** T1 — Validate typed public facts, T2 — Preserve the last successful CV on failure, T3 — Validate and select private CV input
- **Blocks** T5 — Render the frontend-led portfolio and evidence sections, T7 — Format a frontend-focused private CV, T8 — Gate the public build artifact on privacy verification
- **Wave 3** Both typed readers and the failure-preserving writer are available.
- **Lane** T1 shares `src/content-data/facts.ts`, `tests/unit/content.test.ts` · T2 shares `tools/cv/render.ts`, `tests/e2e/cv-refresh.spec.ts` · T5 shares `src/pages/index.astro` · T6 shares `src/pages/index.astro` · T7 shares `tools/cv/render.ts` · T8 shares `tests/e2e/portfolio.spec.ts` · T10 shares `tests/e2e/portfolio.spec.ts`. Shared paths are serialized.

## Why (user story)

> **As a** Portfolio owner
> **I want** to update shared professional facts in one place
> **So that** I do not need to maintain the portfolio and CV independently.
>
> — `spec.md §4, US-04, verbatim` · full text [spec.md](../spec.md#4-user-stories)

Wire both existing renderers to the same typed public source in one reviewable change.

## Inlined context

> The feature combines a public portfolio with one private, frontend-focused CV built from shared facts and sent personally by the owner after a request. Frontend work leads; full-stack experience and teaching remain visible. The owner edits shared facts once so both outputs can be refreshed without manually duplicating them.
>
> — `spec.md §1, Committed approach, verbatim` · full text [spec.md](../spec.md#1-context)

> The Astro page and local CV command use the shared public reader via direct imports. Only the local CV tool may open private JSON, and its PDF remains local and Git-ignored.
>
> — `sad.md §5, Building block boundaries, abridged` · full text [sad.md](../sad.md#5-building-block-view)

> **Chosen:** Explicit per-output clearance with deny-by-default behavior. A missing or false clearance excludes the fact from that output. The public source contains only public-cleared facts; CV-only values stay in the private supplement and require CV clearance. The data-model stage defines the serialized fields and validation rules.
>
> — `adr/0003-require-explicit-per-output-clearance.md §Decision outcome, ADR-0003, verbatim` · full text [0003-require-explicit-per-output-clearance.md](../adr/0003-require-explicit-per-output-clearance.md#decision-outcome)

> Save a cleared shared fact once. Each output reads that edit independently. A failure reports the invalid file and field when applicable, and the previous successful output remains in place.
>
> — `sad.md §6, Update a shared fact and refresh both outputs, abridged` · full text [sad.md](../sad.md#update-a-shared-fact-and-refresh-both-outputs)

> The CLI validates the shared and private inputs, joins additions by stable ID, and renders a temporary PDF. Invalid content, unmatched IDs, and render failures leave the previous successful PDF in place. Report the refreshed local path only after replacement succeeds.
>
> — `sad.md §6, Generate the private CV, abridged` · full text [sad.md](../sad.md#6-runtime-view)

> Deny by default per output; keep CV-only source local; scan `dist` and public CI artifacts with a synthetic private marker.
>
> — `sad.md §11, Unapproved professional material, verbatim` · full text [sad.md](../sad.md#11-risks-and-technical-debt)

> **Chosen:** Write a temporary PDF and replace after success. The current document remains intact through validation and rendering; only a completed output replaces it.
>
> — `adr/0005-write-a-temporary-pdf-before-replacing-the-current-cv.md §Decision outcome, ADR-0005, verbatim` · full text [0005-write-a-temporary-pdf-before-replacing-the-current-cv.md](../adr/0005-write-a-temporary-pdf-before-replacing-the-current-cv.md#decision-outcome)

If a slice is insufficient, ambiguous, or conflicts with the code, open its linked source and follow the full text.

## Data delta

No DB changes.

> Both outputs read the same text for shared facts. Public builds select public-cleared records and links. Local generation selects CV-cleared shared and private records and only includes an addition when the parent is selected. The public build accepts an empty selection. Generation reports that the CV was not refreshed when the CV selection is empty.
>
> — `data-model.md §Entities, Validation and output selection, abridged` · full text [data-model.md](../data-model.md#validation-and-output-selection)

> Update readers, renderers and fictional fixtures together. The tracked public array is empty and still valid. Back up legacy local records, keep IDs, assign `kind`, and review clearance explicitly. Convert existing private rows to `kind: "addition"` when they extend public facts. No legacy approval is inferred.
>
> — `data-model.md §File schema rollout, File schema rollout, abridged` · full text [data-model.md](../data-model.md#file-schema-rollout)

> Use `tests/fixtures/public.json` and `tests/fixtures/cv.json` with a dual-cleared fact, a public-only fact, and cleared standalone and linked private markers. Use `example.test` for synthetic email and project destinations.
>
> — `data-model.md §Test fixtures, Test fixtures, abridged` · full text [data-model.md](../data-model.md#test-fixtures)

## API contract

No HTTP API. The existing npm commands are the CLI entry points.

> `npm run build` builds only the public site. `npm run portfolio` builds the site and then generates the local PDF. It reports failure if either step fails.
>
> — `architecture-map.md §Stack, npm command contract, abridged` · full text [architecture-map.md](../../../architecture-map.md#stack)

## Acceptance criteria

### AC-04 (US-04) — cross-context

> **Given** the portfolio owner changes a shared professional fact
> **When** the owner successfully refreshes the public portfolio and successfully generates the private CV
> **Then** each successfully refreshed output reflects the changed fact without requiring a second edit to that fact.
>
> — `spec.md §5, AC-04, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

### AC-06 (US-05) — error

> **Given** the portfolio owner attempts to generate the CV but generation does not complete
> **When** the attempt ends unsuccessfully
> **Then** the owner is told the CV was not refreshed and can distinguish it from the last successfully generated document.
>
> — `spec.md §5, AC-06, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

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

- [x] Switch `src/pages/index.astro` to public-selected facts and `tools/cv/render.ts` to the validated public reader plus the local CV selector, preserving its replacement and failure path.
- [x] In `src/content-data/facts.ts` and `tests/unit/content.test.ts`, retire the legacy reader and tests after both callers have moved. Keep the checked-in empty public array valid.
- [x] Update `tests/fixtures/public.json`, `tests/fixtures/cv.json`, and the fixture-dependent cases in `tests/e2e/portfolio.spec.ts` and `tests/e2e/cv-refresh.spec.ts` together. Keep fictional private inputs in disposable workspaces.

## Edge cases

| Case | Behaviour |
|---|---|
| Tracked public source is empty | The site builds successfully with an empty selection. |
| CV selection is empty or a shared entity is invalid | Report the affected failure and leave the prior PDF intact. |
| A shared fact is approved for both outputs | Read its text from its single source in both commands. |

— `spec.md §5, AC-04, AC-06, AC-08, AC-09, abridged` · full text [spec.md](../spec.md#5-acceptance-criteria)

— `sad.md §6, Update a shared fact and refresh both outputs, abridged` · full text [sad.md](../sad.md#update-a-shared-fact-and-refresh-both-outputs)

## Definition of Done

- [x] The static build and Playwright PDF smoke test pass with one set of typed fixtures, and the failed-refresh test passes against the typed CLI.
- [x] The task’s inlined hard rules hold.
- [x] `npm run lint` and `npm run check` pass.
