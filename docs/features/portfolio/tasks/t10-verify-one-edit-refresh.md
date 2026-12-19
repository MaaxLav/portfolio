---
id: T10
title: "Verify one shared edit across both refreshed outputs"
layer: "tests"
deps: ["T6","T7","T8"]
blocks: ["T11"]
acs: ["AC-04","AC-06","AC-07","AC-09"]
files_hint: ["tests/e2e/portfolio.spec.ts","package.json","tools/cv/portfolio.ts","tools/cv/render.ts"]
owner: "Tech Lead"
estimate: "5h"
context_budget: "M"
status: "done"
step: "COMMIT"
dod: "Playwright changes a synthetic shared fact once, reads the changed text in both refreshed outputs, and proves that a later invalid CV refresh preserves the prior PDF."
file: "docs/features/portfolio/tasks/t10-verify-one-edit-refresh.md"
---

# T10 — Verify one shared edit across both refreshed outputs

## Place in the sequence

- **Blocked by** T6 — Render cleared professional contact choices, T7 — Format a frontend-focused private CV, T8 — Gate the public build artifact on privacy verification
- **Blocks** T11 — Document owner-operated release and private CV delivery
- **Wave 6** Both finished outputs and the privacy gate can be exercised together.
- **Lane** T4 shares `tests/e2e/portfolio.spec.ts` · T8 shares `tests/e2e/portfolio.spec.ts`. Shared paths are serialized.

## Why (user story)

> **As a** Portfolio owner
> **I want** to update shared professional facts in one place
> **So that** I do not need to maintain the portfolio and CV independently.
>
> — `spec.md §4, US-04, verbatim` · full text [spec.md](../spec.md#4-user-stories)

Verify the owner workflow across the public build and local PDF boundaries.

## Inlined context

> The owner edits shared facts once so both outputs can be refreshed without manually duplicating them.
>
> — `spec.md §1, Committed approach, abridged` · full text [spec.md](../spec.md#1-context)

> Save a cleared shared fact once. Each output reads that edit independently. A failure reports the invalid file and field when applicable, and the previous successful output remains in place.
>
> — `sad.md §6, Update a shared fact and refresh both outputs, abridged` · full text [sad.md](../sad.md#update-a-shared-fact-and-refresh-both-outputs)

> Verify with a synthetic changed fact. All changed shared facts must appear in both successfully refreshed outputs.
>
> — `spec.md §6, Shared-fact consistency, abridged` · full text [spec.md](../spec.md#6-non-functional-requirements)

> The CLI validates the shared and private inputs, joins additions by stable ID, and renders a temporary PDF. Invalid content, unmatched IDs, and render failures leave the previous successful PDF in place. Report the refreshed local path only after replacement succeeds.
>
> — `sad.md §6, Generate the private CV, abridged` · full text [sad.md](../sad.md#6-runtime-view)

> Search `dist` and public CI artifacts for a unique synthetic private marker and the CV document; both must be absent.
>
> — `sad.md §10, QG-1, verbatim` · full text [sad.md](../sad.md#10-quality-requirements)

> **Chosen:** Write a temporary PDF and replace after success. The current document remains intact through validation and rendering; only a completed output replaces it.
>
> — `adr/0005-write-a-temporary-pdf-before-replacing-the-current-cv.md §Decision outcome, ADR-0005, verbatim` · full text [0005-write-a-temporary-pdf-before-replacing-the-current-cv.md](../adr/0005-write-a-temporary-pdf-before-replacing-the-current-cv.md#decision-outcome)

If a slice is insufficient, ambiguous, or conflicts with the code, open its linked source and follow the full text.

## Data delta

No DB changes.

> Both renderers read the shared text from one source. A failed refresh preserves the last published site or last successful PDF as applicable. The public artifact is verified `dist/`, and the generated private file is `private/output/cv.pdf`.
>
> — `data-model.md §Entities, Validation and output selection, abridged` · full text [data-model.md](../data-model.md#validation-and-output-selection)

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

### AC-07 (US-06) — authorization

> **Given** a public visitor has access to the portfolio
> **When** the visitor browses or downloads the public site materials
> **Then** private CV content and the CV document are absent from the published site and public CI artifacts.
>
> — `spec.md §5, AC-07, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

### AC-09 (US-04) — error

> **Given** a shared fact is incomplete or invalid for use in the portfolio or CV
> **When** the portfolio owner refreshes an output
> **Then** the owner is told which fact needs correction and the affected output is not presented as current.
>
> — `spec.md §5, AC-09, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

## Checklist

- [x] Extend `tests/e2e/portfolio.spec.ts` to edit one dual-cleared fact inside its disposable workspace and run both normal commands again. Assert the old text is absent and the new text appears in the generated HTML and extracted PDF.
- [x] In the same test file, verify standalone and linked private markers stay out of the public artifacts. Invalidate a field, exercise the public failure and local CV failure as applicable, and compare the prior successful PDF bytes.

- [x] Make the existing combined command report that the CV was not refreshed when its public build fails. Keep the local PDF unchanged.

## Edge cases

| Case | Behaviour |
|---|---|
| The second refresh is invalid | The affected command identifies the file and field, reports failure, and does not call the old PDF current. |
| Several facts are cleared for different outputs | The changed shared fact reaches both, while output-specific text stays in its allowed output. |

— `spec.md §5, AC-04, AC-06, AC-07, AC-09, abridged` · full text [spec.md](../spec.md#5-acceptance-criteria)

— `sad.md §6, Update a shared fact and refresh both outputs, abridged` · full text [sad.md](../sad.md#update-a-shared-fact-and-refresh-both-outputs)

## Definition of Done

- [x] Playwright changes a synthetic shared fact once, reads the changed text in both refreshed outputs, and proves that a later invalid CV refresh preserves the prior PDF.
- [x] The task’s inlined hard rules hold.
- [x] `npm run lint` and `npm run check` pass.
