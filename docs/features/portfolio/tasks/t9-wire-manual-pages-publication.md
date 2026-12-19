---
id: T9
title: "Wire verified manual publication to GitHub Pages"
layer: "wiring"
deps: ["T8"]
blocks: ["T11"]
acs: ["AC-04b","AC-07"]
files_hint: [".github/workflows/ci.yml","astro.config.mjs","tests/unit/pages-workflow.test.ts"]
owner: "Tech Lead"
estimate: "6h"
context_budget: "M"
status: "done"
step: "COMMIT"
dod: "Workflow tests verify that pushes, pull requests, non-main dispatches, and a failed verification cannot publish, and that a main dispatch uses verified dist with job-scoped Pages permissions."
file: "docs/features/portfolio/tasks/t9-wire-manual-pages-publication.md"
---

# T9 — Wire verified manual publication to GitHub Pages

## Place in the sequence

- **Blocked by** T8 — Gate the public build artifact on privacy verification
- **Blocks** T11 — Document owner-operated release and private CV delivery
- **Wave 5** The verified artifact is available for release wiring.
- **Lane** T8 shares `.github/workflows/ci.yml`. Shared paths are serialized.

## Why (user story)

> **As a** Portfolio owner
> **I want** to update shared professional facts in one place
> **So that** I do not need to maintain the portfolio and CV independently.
>
> — `spec.md §4, US-04, verbatim` · full text [spec.md](../spec.md#4-user-stories)

> **As a** Portfolio owner
> **I want** private CV content and uncleared details excluded from the public portfolio
> **So that** I control what is publicly disclosed.
>
> — `spec.md §4, US-06, verbatim` · full text [spec.md](../spec.md#4-user-stories)

Keep the deployed site on its last successful release until the owner initiates a verified replacement.

## Inlined context

> The owner edits shared facts once so both outputs can be refreshed without manually duplicating them.
>
> — `spec.md §1, Committed approach, abridged` · full text [spec.md](../spec.md#1-context)

> **Chosen:** Manual GitHub Actions deployment. A deployment job runs only for a manual workflow dispatch on `main`, depends on the successful verification job, and publishes its `dist` artifact to GitHub Pages. The deployment job receives only the permissions required for Pages publication.
>
> — `adr/0002-require-manual-github-pages-deployment.md §Decision outcome, ADR-0002, verbatim` · full text [0002-require-manual-github-pages-deployment.md](../adr/0002-require-manual-github-pages-deployment.md#decision-outcome)

> **Chosen:** GitHub Pages. The site is statically generated and published there through the owner-triggered GitHub Actions deployment described in ADR-0002.
>
> — `adr/0004-host-the-static-portfolio-on-github-pages.md §Decision outcome, ADR-0004, verbatim` · full text [0004-host-the-static-portfolio-on-github-pages.md](../adr/0004-host-the-static-portfolio-on-github-pages.md#decision-outcome)

> Verification runs for pushes and pull requests. Manual deployment from `main` uses the verified `dist` artifact, the GitHub Actions publishing source, and Pages plus identity-token write permissions on the deployment job.
>
> — `sad.md §7, GitHub Actions publication, abridged` · full text [sad.md](../sad.md#7-deployment-view)

> An invalid input or failed build is reported and blocks publication. A failed publication leaves the prior site served. A successful deployment confirms the refreshed static site.
>
> — `sad.md §6, Refresh and publish the public portfolio, abridged` · full text [sad.md](../sad.md#6-runtime-view)

> Set the Astro base path for the selected Pages URL and verify the deployed site.
>
> — `sad.md §11, Pages base path, verbatim` · full text [sad.md](../sad.md#11-risks-and-technical-debt)

> Measure the public build duration per CI run. The target is 3 minutes or less.
>
> — `spec.md §6, Public build completion, abridged` · full text [spec.md](../spec.md#6-non-functional-requirements)

If a slice is insufficient, ambiguous, or conflicts with the code, open its linked source and follow the full text.

## Data delta

No DB changes.

## API contract

No HTTP API. The existing npm commands are the CLI entry points.

> `npm run build` validates public content and builds the static site into `dist/`.
>
> — `architecture-map.md §Stack, npm command contract, abridged` · full text [architecture-map.md](../../../architecture-map.md#stack)

## Acceptance criteria

### AC-04b (US-04) — public refresh failure

> **Given** a public portfolio refresh does not complete
> **When** the refresh attempt ends unsuccessfully
> **Then** the last successfully published portfolio remains available and is not represented as reflecting the failed refresh.
>
> — `spec.md §5, AC-04b, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

### AC-07 (US-06) — authorization

> **Given** a public visitor has access to the portfolio
> **When** the visitor browses or downloads the public site materials
> **Then** private CV content and the CV document are absent from the published site and public CI artifacts.
>
> — `spec.md §5, AC-07, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

## Checklist

- [x] In `.github/workflows/ci.yml`, retain push and pull-request checks, add owner-triggered dispatch, and limit upload and deployment to the verified main dispatch. Gate the deploy job on verification and scope Pages and identity-token write permissions to that job.
- [x] In `astro.config.mjs`, account for the selected Pages site base so static assets and navigation resolve from the deployed path. Avoid assuming a custom domain.
- [x] In `tests/unit/pages-workflow.test.ts`, check trigger and dependency conditions, verified `dist/` artifact scope, permissions, and the nonpublication branches. Include the static build timing observation specified for CI.

## Edge cases

| Case | Behaviour |
|---|---|
| Push, pull request, or dispatch outside main | Verification can run without replacing the served site. |
| Build, privacy verification, or Pages deployment fails | Report failure and leave the last successfully published site current. |

— `spec.md §5, AC-04b, AC-07, abridged` · full text [spec.md](../spec.md#5-acceptance-criteria)

— `sad.md §6, Refresh and publish the public portfolio, abridged` · full text [sad.md](../sad.md#6-runtime-view)

## Definition of Done

- [x] Workflow tests verify that pushes, pull requests, non-main dispatches, and a failed verification cannot publish, and that a main dispatch uses verified dist with job-scoped Pages permissions.
- [x] The task’s inlined hard rules hold.
- [x] `npm run lint` and `npm run check` pass.
