---
id: T7
title: "Format a frontend-focused private CV"
layer: "app"
deps: ["T4"]
blocks: ["T10"]
acs: ["AC-05","AC-08"]
files_hint: ["tools/cv/render.ts","tests/e2e/cv-layout.spec.ts"]
owner: "Tech Lead"
estimate: "6h"
context_budget: "M"
status: "done"
step: "COMMIT"
dod: "Playwright and PDF text extraction verify one PDF with frontend first, discoverable full-stack and teaching highlights, and cleared additions adjacent to their parents."
file: "docs/features/portfolio/tasks/t7-format-frontend-focused-cv.md"
---

# T7 — Format a frontend-focused private CV

## Place in the sequence

- **Blocked by** T4 — Switch both outputs to typed facts
- **Blocks** T10 — Verify one shared edit across both refreshed outputs
- **Wave 4** The CV renderer has typed, cleared input to lay out.
- **Lane** T2 shares `tools/cv/render.ts` · T4 shares `tools/cv/render.ts`. Shared paths are serialized.

## Why (user story)

> **As a** Portfolio owner
> **I want** to generate one frontend-focused CV from shared facts and private additions
> **So that** I can send a current document to a recruiter who requests it.
>
> — `spec.md §4, US-05, verbatim` · full text [spec.md](../spec.md#4-user-stories)

Turn selected facts into an ordered CV the owner can review and send privately.

## Inlined context

> The feature combines a public portfolio with one private, frontend-focused CV built from shared facts and sent personally by the owner after a request. Frontend work leads; full-stack experience and teaching remain visible.
>
> — `spec.md §1, Committed approach, abridged` · full text [spec.md](../spec.md#1-context)

> **Chosen:** Web frontend and CLI. Both surfaces are explicit in the architecture so the public experience and owner-operated private generation receive separate containers and downstream contract/task coverage.
>
> — `adr/0001-support-the-web-frontend-and-cli-surfaces.md §Decision outcome, ADR-0001, verbatim` · full text [0001-support-the-web-frontend-and-cli-surfaces.md](../adr/0001-support-the-web-frontend-and-cli-surfaces.md#decision-outcome)

> The Astro page and local CV command use the shared public reader via direct imports. Only the local CV tool may open private JSON, and its PDF remains local and Git-ignored.
>
> — `sad.md §5, Building block boundaries, abridged` · full text [sad.md](../sad.md#5-building-block-view)

> The CLI validates the shared and private inputs, joins additions by stable ID, and renders a temporary PDF. Invalid content, unmatched IDs, and render failures leave the previous successful PDF in place. Report the refreshed local path only after replacement succeeds.
>
> — `sad.md §6, Generate the private CV, abridged` · full text [sad.md](../sad.md#6-runtime-view)

> After a request and successful generation, the owner selects the local frontend-focused PDF and sends it through a private contact channel. The channel reports delivery failure and the owner chooses whether to retry.
>
> — `sad.md §6, Send the private CV to a recruiter, abridged` · full text [sad.md](../sad.md#send-the-private-cv-to-a-recruiter)

> **Chosen:** Explicit per-output clearance with deny-by-default behavior. A missing or false clearance excludes the fact from that output. The public source contains only public-cleared facts; CV-only values stay in the private supplement and require CV clearance. The data-model stage defines the serialized fields and validation rules.
>
> — `adr/0003-require-explicit-per-output-clearance.md §Decision outcome, ADR-0003, verbatim` · full text [0003-require-explicit-per-output-clearance.md](../adr/0003-require-explicit-per-output-clearance.md#decision-outcome)

> Deny by default per output; keep CV-only source local; scan `dist` and public CI artifacts with a synthetic private marker.
>
> — `sad.md §11, Unapproved professional material, verbatim` · full text [sad.md](../sad.md#11-risks-and-technical-debt)

> **Chosen:** Write a temporary PDF and replace after success. The current document remains intact through validation and rendering; only a completed output replaces it.
>
> — `adr/0005-write-a-temporary-pdf-before-replacing-the-current-cv.md §Decision outcome, ADR-0005, verbatim` · full text [0005-write-a-temporary-pdf-before-replacing-the-current-cv.md](../adr/0005-write-a-temporary-pdf-before-replacing-the-current-cv.md#decision-outcome)

If a slice is insufficient, ambiguous, or conflicts with the code, open its linked source and follow the full text.

## Data delta

No DB changes.

> Both renderers read shared text from the same source. Keep author order within groups and emit an eligible addition next to its parent. An empty CV selection reports that the CV was not refreshed.
>
> — `data-model.md §Entities, Validation and output selection, abridged` · full text [data-model.md](../data-model.md#validation-and-output-selection)

> `kind` is `addition`. A unique `id` must match an existing public fact. `text` is trimmed and nonempty. Links are allowed for a referenced project. Both the addition and the referenced fact need CV clearance.
>
> — `data-model.md §Entities, CV addition, abridged` · full text [data-model.md](../data-model.md#cv-addition)

## API contract

No HTTP API. The existing npm commands are the CLI entry points.

> `npm run build` builds only the public site. `npm run portfolio` builds the site and then generates the local PDF. It reports failure if either step fails.
>
> — `architecture-map.md §Stack, npm command contract, abridged` · full text [architecture-map.md](../../../architecture-map.md#stack)

## Acceptance criteria

### AC-05 (US-05) — happy

> **Given** a recruiter has requested the CV
> **When** the portfolio owner generates and sends it
> **Then** the owner can provide one frontend-focused CV with full-stack and teaching highlights.
>
> — `spec.md §5, AC-05, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

### AC-08 (US-06) — domain invariant

> **Given** a project, credential, contact detail, or other professional fact has not been cleared for public sharing
> **When** the portfolio owner prepares the public portfolio or private CV for release or distribution
> **Then** that material is withheld from the public portfolio or private CV until the owner reviews and clears it for that use, while other cleared material may be included in the release.
>
> — `spec.md §5, AC-08, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

## Checklist

- [x] In `tools/cv/render.ts`, group the selected facts into a readable frontend-led PDF, retaining full-stack and teaching highlights and author order within groups. Render cleared linked additions adjacent to their parent and keep presentation inside the CV module.
- [x] In `tests/e2e/cv-layout.spec.ts`, extract text from a synthetic PDF and verify order, the standalone private fact, adjacent additions, and approved project destinations.

## Edge cases

| Case | Behaviour |
|---|---|
| Optional focus, additions, or links are absent | Render the remaining cleared text without empty link placeholders. |
| A private standalone or addition is uncleared | Its text does not appear in the PDF. |

— `spec.md §5, AC-05, AC-08, abridged` · full text [spec.md](../spec.md#5-acceptance-criteria)

— `sad.md §6, Generate the private CV, abridged` · full text [sad.md](../sad.md#6-runtime-view)

## Definition of Done

- [x] Playwright and PDF text extraction verify one PDF with frontend first, discoverable full-stack and teaching highlights, and cleared additions adjacent to their parents.
- [x] The task’s inlined hard rules hold.
- [x] `npm run lint` and `npm run check` pass.
