---
id: T8
title: "Gate the public build artifact on privacy verification"
layer: "tests"
deps: ["T4"]
blocks: ["T9","T10"]
acs: ["AC-07","AC-08"]
files_hint: ["tools/verify-public-artifact.ts","tests/unit/public-artifact.test.ts","tests/e2e/portfolio.spec.ts",".github/workflows/ci.yml"]
owner: "Security Lead"
estimate: "6h"
context_budget: "M"
status: "done"
step: "COMMIT"
dod: "Scanner tests reject synthetic private content and CV files, and CI verifies the synthetic build and the actual dist payload before it can be uploaded."
file: "docs/features/portfolio/tasks/t8-gate-public-artifact-on-privacy.md"
---

# T8 — Gate the public build artifact on privacy verification

## Place in the sequence

- **Blocked by** T4 — Switch both outputs to typed facts
- **Blocks** T9 — Wire verified manual publication to GitHub Pages, T10 — Verify one shared edit across both refreshed outputs
- **Wave 4** The typed synthetic fixture and real public artifact can be scanned.
- **Lane** T4 shares `tests/e2e/portfolio.spec.ts` · T9 shares `.github/workflows/ci.yml` · T10 shares `tests/e2e/portfolio.spec.ts`. Shared paths are serialized.

## Why (user story)

> **As a** Portfolio owner
> **I want** private CV content and uncleared details excluded from the public portfolio
> **So that** I control what is publicly disclosed.
>
> — `spec.md §4, US-06, verbatim` · full text [spec.md](../spec.md#4-user-stories)

Make privacy verification a prerequisite for publishing the public output.

## Inlined context

> The portfolio brief and architecture map define the constraints: the CV stays private, public content requires owner clearance, and a failed CV generation must not be represented as a refreshed document.
>
> — `spec.md §1, Committed approach, abridged` · full text [spec.md](../spec.md#1-context)

> The Astro page and local CV command use the shared public reader via direct imports. Only the local CV tool may open private JSON, and its PDF remains local and Git-ignored.
>
> — `sad.md §5, Building block boundaries, abridged` · full text [sad.md](../sad.md#5-building-block-view)

> The build reads the public source only. Check public files and public build artifacts for a synthetic private marker and the CV file. A privacy verification failure blocks release. A verified artifact is ready for manual publication.
>
> — `sad.md §6, Check clearance for each output, abridged` · full text [sad.md](../sad.md#check-clearance-for-each-output)

> Exclude private additions and generated CV files from public materials, verify with a synthetic marker, and obtain security review for the public-private boundary.
>
> — `spec.md §6.1, Private CV exposure and review, abridged` · full text [spec.md](../spec.md#61-security--privacy)

> Search `dist` and public CI artifacts for a unique synthetic private marker and the CV document; both must be absent.
>
> — `sad.md §10, QG-1, verbatim` · full text [sad.md](../sad.md#10-quality-requirements)

> Deny by default per output; keep CV-only source local; scan `dist` and public CI artifacts with a synthetic private marker.
>
> — `sad.md §11, Unapproved professional material, verbatim` · full text [sad.md](../sad.md#11-risks-and-technical-debt)

If a slice is insufficient, ambiguous, or conflicts with the code, open its linked source and follow the full text.

## Data delta

No DB changes.

> The public build reads the public array and selects explicitly public-cleared records and links. The public artifact is verified `dist/`. The private artifact is local `private/output/cv.pdf`.
>
> — `data-model.md §Entities, Validation and output selection, abridged` · full text [data-model.md](../data-model.md#validation-and-output-selection)

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-07 (US-06) — authorization

> **Given** a public visitor has access to the portfolio
> **When** the visitor browses or downloads the public site materials
> **Then** private CV content and the CV document are absent from the published site and public CI artifacts.
>
> — `spec.md §5, AC-07, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

### AC-08 (US-06) — domain invariant

> **Given** a project, credential, contact detail, or other professional fact has not been cleared for public sharing
> **When** the portfolio owner prepares the public portfolio or private CV for release or distribution
> **Then** that material is withheld from the public portfolio or private CV until the owner reviews and clears it for that use, while other cleared material may be included in the release.
>
> — `spec.md §5, AC-08, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

## Checklist

- [x] Extract or reuse the existing artifact-scan logic in `tools/verify-public-artifact.ts` and `tests/e2e/portfolio.spec.ts`. In `tests/unit/public-artifact.test.ts`, prove recursively nested forbidden filenames, PDF content and synthetic marker bytes cause a failure.
- [x] In `.github/workflows/ci.yml`, run the synthetic isolation test and scan the actual `dist/` after the static build. Keep private CI inputs fictional and disposable, and limit the release payload to the exact verified directory.

## Edge cases

| Case | Behaviour |
|---|---|
| Scan detects the synthetic marker, CV JSON file, or CV PDF | Fail verification before artifact upload or deployment. |
| A real local CV exists on an owner machine | The public build reads the public source alone. |

— `spec.md §5, AC-07, AC-08, abridged` · full text [spec.md](../spec.md#5-acceptance-criteria)

— `sad.md §6, Check clearance for each output, abridged` · full text [sad.md](../sad.md#check-clearance-for-each-output)

## Definition of Done

- [x] Scanner tests reject synthetic private content and CV files, and CI verifies the synthetic build and the actual dist payload before it can be uploaded.
- [x] The task’s inlined hard rules hold.
- [x] `npm run lint` and `npm run check` pass.
