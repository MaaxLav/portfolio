---
id: T2
title: "Preserve the last successful CV on failure"
layer: "ports"
deps: []
blocks: ["T4"]
acs: ["AC-06"]
files_hint: ["tools/cv/render.ts","tests/e2e/cv-refresh.spec.ts","tests/e2e/workspace.ts"]
owner: "Tech Lead"
estimate: "4h"
context_budget: "S"
status: "done"
step: "COMMIT"
dod: "Playwright forces generation failure, asserts a nonzero exit and no current-success message, and verifies that the prior PDF bytes survive."
file: "docs/features/portfolio/tasks/t2-preserve-last-successful-cv.md"
---

# T2 — Preserve the last successful CV on failure

## Place in the sequence

- **Blocked by** —
- **Blocks** T4 — Switch both outputs to typed facts
- **Wave 1** The failure path can be verified against the current command.
- **Lane** T4 shares `tools/cv/render.ts`, `tests/e2e/cv-refresh.spec.ts` · T7 shares `tools/cv/render.ts`. Shared paths are serialized.

## Why (user story)

> **As a** Portfolio owner
> **I want** to generate one frontend-focused CV from shared facts and private additions
> **So that** I can send a current document to a recruiter who requests it.
>
> — `spec.md §4, US-05, verbatim` · full text [spec.md](../spec.md#4-user-stories)

Make local CV replacement and failure reporting testable at the command entry point.

## Inlined context

> The portfolio brief and architecture map define the constraints: the CV stays private, public content requires owner clearance, and a failed CV generation must not be represented as a refreshed document.
>
> — `spec.md §1, Committed approach, abridged` · full text [spec.md](../spec.md#1-context)

> The Astro page and local CV command use the shared public reader via direct imports. Only the local CV tool may open private JSON, and its PDF remains local and Git-ignored.
>
> — `sad.md §5, Building block boundaries, abridged` · full text [sad.md](../sad.md#5-building-block-view)

> The CLI validates the shared and private inputs, joins additions by stable ID, and renders a temporary PDF. Invalid content, unmatched IDs, and render failures leave the previous successful PDF in place. Report the refreshed local path only after replacement succeeds.
>
> — `sad.md §6, Generate the private CV, abridged` · full text [sad.md](../sad.md#6-runtime-view)

> Use synthetic content and a forced failure to verify every unsuccessful generation is reported and none is shown as refreshed.
>
> — `spec.md §6, CV generation feedback, abridged` · full text [spec.md](../spec.md#6-non-functional-requirements)

If a slice is insufficient, ambiguous, or conflicts with the code, open its linked source and follow the full text.

## Data delta

No DB changes.

## API contract

No HTTP API. The existing npm commands are the CLI entry points.

> `npm run build` builds only the public site. `npm run portfolio` builds the site and then generates the local PDF. It reports failure if either step fails.
>
> — `architecture-map.md §Stack, npm command contract, abridged` · full text [architecture-map.md](../../../architecture-map.md#stack)

## Acceptance criteria

### AC-06 (US-05) — error

> **Given** the portfolio owner attempts to generate the CV but generation does not complete
> **When** the attempt ends unsuccessfully
> **Then** the owner is told the CV was not refreshed and can distinguish it from the last successfully generated document.
>
> — `spec.md §5, AC-06, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

## Checklist

- [x] In `tools/cv/render.ts`, keep temporary output under `private/output/`, prevent intermediate writes from replacing the PDF, and report success only after the final rename. Clean up a failed attempt’s temporary file.
- [x] In `tests/e2e/cv-refresh.spec.ts`, use a disposable workspace and a prior PDF sentinel. Force a failure at or after rendering and assert that the prior output remains usable.

## Edge cases

| Case | Behaviour |
|---|---|
| Invalid input, rendering, or final replacement fails | Return nonzero, report that the CV was not refreshed, and keep the last successful PDF. |
| First attempt fails | Report failure without creating a current PDF. |

— `spec.md §5, AC-06, abridged` · full text [spec.md](../spec.md#5-acceptance-criteria)

— `sad.md §6, Generate the private CV, abridged` · full text [sad.md](../sad.md#6-runtime-view)

## Definition of Done

- [x] Playwright forces generation failure, asserts a nonzero exit and no current-success message, and verifies that the prior PDF bytes survive.
- [x] The task’s inlined hard rules hold.
- [x] `npm run lint` and `npm run check` pass.
