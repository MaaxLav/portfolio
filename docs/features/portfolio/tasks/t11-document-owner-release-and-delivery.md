---
id: T11
title: "Document owner-operated release and private CV delivery"
layer: "docs"
deps: ["T9","T10"]
blocks: []
acs: ["AC-04b","AC-05","AC-05b","AC-10"]
files_hint: ["CLAUDE.md"]
owner: "Portfolio owner"
estimate: "4h"
context_budget: "M"
status: "done"
step: "COMMIT"
dod: "A synthetic release and delivery walkthrough covers setup, approval, successful generation, failure reporting, and personal retry using the documented commands and channel behavior."
file: "docs/features/portfolio/tasks/t11-document-owner-release-and-delivery.md"
---

# T11 — Document owner-operated release and private CV delivery

## Place in the sequence

- **Blocked by** T9 — Wire verified manual publication to GitHub Pages, T10 — Verify one shared edit across both refreshed outputs
- **Blocks** —
- **Wave 7** The release and verification paths are ready to document.
- **Lane** Own lane.

## Why (user story)

> **As a** Portfolio owner
> **I want** to generate one frontend-focused CV from shared facts and private additions
> **So that** I can send a current document to a recruiter who requests it.
>
> — `spec.md §4, US-05, verbatim` · full text [spec.md](../spec.md#4-user-stories)

> **As a** Recruiter
> **I want** to contact the owner through professional email or LinkedIn
> **So that** I can ask about a role or request the private CV.
>
> — `spec.md §4, US-03, verbatim` · full text [spec.md](../spec.md#4-user-stories)

> **As a** Portfolio owner
> **I want** to update shared professional facts in one place
> **So that** I do not need to maintain the portfolio and CV independently.
>
> — `spec.md §4, US-04, verbatim` · full text [spec.md](../spec.md#4-user-stories)

Document the owner’s workflow for sharing a current CV and acting on delivery failures.

## Inlined context

> The feature combines a public portfolio with one private, frontend-focused CV built from shared facts and sent personally by the owner after a request.
>
> — `spec.md §1, Committed approach, abridged` · full text [spec.md](../spec.md#1-context)

> The portfolio owner alone controls private CV generation and distribution. No public CV access is provided.
>
> — `spec.md §6.1, AuthZ/AuthN impact, verbatim` · full text [spec.md](../spec.md#61-security--privacy)

> After a request and successful generation, the owner selects the local frontend-focused PDF and sends it through a private contact channel. The channel reports delivery failure and the owner chooses whether to retry.
>
> — `sad.md §6, Send the private CV to a recruiter, abridged` · full text [sad.md](../sad.md#send-the-private-cv-to-a-recruiter)

> **Chosen:** GitHub Pages. The site is statically generated and published there through the owner-triggered GitHub Actions deployment described in ADR-0002.
>
> — `adr/0004-host-the-static-portfolio-on-github-pages.md §Decision outcome, ADR-0004, verbatim` · full text [0004-host-the-static-portfolio-on-github-pages.md](../adr/0004-host-the-static-portfolio-on-github-pages.md#decision-outcome)

> **Chosen:** Manual GitHub Actions deployment. A deployment job runs only for a manual workflow dispatch on `main`, depends on the successful verification job, and publishes its `dist` artifact to GitHub Pages. The deployment job receives only the permissions required for Pages publication.
>
> — `adr/0002-require-manual-github-pages-deployment.md §Decision outcome, ADR-0002, verbatim` · full text [0002-require-manual-github-pages-deployment.md](../adr/0002-require-manual-github-pages-deployment.md#decision-outcome)

> Measure mobile Largest Contentful Paint during the first 28 days after publication. The target is 3 seconds or less.
>
> — `spec.md §6, Public page load, abridged` · full text [spec.md](../spec.md#6-non-functional-requirements)

> Measure the public build duration per CI run. The target is 3 minutes or less.
>
> — `spec.md §6, Public build completion, abridged` · full text [spec.md](../spec.md#6-non-functional-requirements)

> The owner reviews clearance independently for public and CV use before publication and first CV generation. The owner confirms or revises the proposed recruiter study values before the first evaluation.
>
> — `sad.md §11, Clearance and recruiter-study decisions, abridged` · full text [sad.md](../sad.md#11-risks-and-technical-debt)

> **Chosen:** Write a temporary PDF and replace after success. The current document remains intact through validation and rendering; only a completed output replaces it.
>
> — `adr/0005-write-a-temporary-pdf-before-replacing-the-current-cv.md §Decision outcome, ADR-0005, verbatim` · full text [0005-write-a-temporary-pdf-before-replacing-the-current-cv.md](../adr/0005-write-a-temporary-pdf-before-replacing-the-current-cv.md#decision-outcome)

If a slice is insufficient, ambiguous, or conflicts with the code, open its linked source and follow the full text.

## Data delta

No DB changes.

> Update readers, renderers and fictional fixtures together. The tracked public array is empty and still valid. Back up legacy local records, keep IDs, assign `kind`, and review clearance explicitly. Convert existing private rows to `kind: "addition"` when they extend public facts. No legacy approval is inferred.
>
> — `data-model.md §File schema rollout, File schema rollout, abridged` · full text [data-model.md](../data-model.md#file-schema-rollout)

## API contract

No HTTP API. The existing npm commands are the CLI entry points.

> `npm run build` builds only the public site. `npm run portfolio` builds the site and then generates the local PDF. It reports failure if either step fails.
>
> — `architecture-map.md §Stack, npm command contract, abridged` · full text [architecture-map.md](../../../architecture-map.md#stack)

## Acceptance criteria

### AC-04b (US-04) — public refresh failure

> **Given** a public portfolio refresh does not complete
> **When** the refresh attempt ends unsuccessfully
> **Then** the last successfully published portfolio remains available and is not represented as reflecting the failed refresh.
>
> — `spec.md §5, AC-04b, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

### AC-05 (US-05) — happy

> **Given** a recruiter has requested the CV
> **When** the portfolio owner generates and sends it
> **Then** the owner can provide one frontend-focused CV with full-stack and teaching highlights.
>
> — `spec.md §5, AC-05, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

### AC-05b (US-05) — delivery failure

> **Given** the portfolio owner has generated a CV for a recruiter who requested it
> **When** the owner cannot send the CV successfully
> **Then** the owner is told that delivery failed and can try sending it again.
>
> — `spec.md §5, AC-05b, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

### AC-10 (US-03) — domain invariant

> **Given** a recruiter requests the CV
> **When** the owner responds to the request
> **Then** the owner remains in control of sending the private CV and no public CV download is offered.
>
> — `spec.md §5, AC-10, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

## Checklist

- [x] Update `CLAUDE.md` with the actual local generation and public build commands, typed-file examples using synthetic values, and the procedure for converting backed-up legacy records after owner review.
- [x] In `CLAUDE.md`, document GitHub Actions Pages source setup, base-path smoke verification, owner-triggered main publication, last-successful behavior, build-duration checks and mobile LCP measurement in the first 28 days after publication.
- [x] Describe how the owner checks the current PDF, sends it privately on request, reads the contact channel’s delivery failure and retries personally. Validate with synthetic content and a simulated failure or tabletop check. The owner reviews publication and CV materials, and the Security Lead reviews isolation before live release.

## Edge cases

| Case | Behaviour |
|---|---|
| Shared or private details await approval | Withhold them until the owner grants the relevant permission. |
| The channel reports failed delivery | The owner can retry personally through the channel. |
| Verification failed or metrics lack a live site | Use workflow status for the release result and begin the post-publication LCP window after the first successful release. |

— `spec.md §5, AC-04b, AC-05, AC-05b, AC-10, abridged` · full text [spec.md](../spec.md#5-acceptance-criteria)

— `sad.md §6, Send the private CV to a recruiter, abridged` · full text [sad.md](../sad.md#send-the-private-cv-to-a-recruiter)

## Definition of Done

- [x] A synthetic release and delivery walkthrough covers setup, approval, successful generation, failure reporting, and personal retry using the documented commands and channel behavior.
- [x] The task’s inlined hard rules hold.
- [x] `npm run lint` and `npm run check` pass.
