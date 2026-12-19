---
id: T5
title: "Render the frontend-led portfolio and evidence sections"
layer: "ui"
deps: ["T4"]
blocks: ["T6"]
acs: ["AC-01","AC-02"]
files_hint: ["src/pages/index.astro","tests/e2e/site.spec.ts","tests/e2e/workspace.ts"]
owner: "Tech Lead"
estimate: "7h"
context_budget: "M"
status: "done"
step: "COMMIT"
dod: "Playwright verifies the frontend-first introduction and ordered evidence sections with discoverable full-stack and teaching work, including the empty-source build."
file: "docs/features/portfolio/tasks/t5-render-portfolio-evidence.md"
---

# T5 — Render the frontend-led portfolio and evidence sections

## Place in the sequence

- **Blocked by** T4 — Switch both outputs to typed facts
- **Blocks** T6 — Render cleared professional contact choices
- **Wave 4** The page can now compose typed, cleared evidence.
- **Lane** T4 shares `src/pages/index.astro` · T6 shares `src/pages/index.astro`. Shared paths are serialized.

## Why (user story)

> **As a** Recruiter
> **I want** to review the owner's experience, projects, skills, education, and certificates
> **So that** I can decide whether to discuss a suitable opportunity.
>
> — `spec.md §4, US-01, verbatim` · full text [spec.md](../spec.md#4-user-stories)

> **As a** Recruiter
> **I want** to see frontend work first while still finding full-stack and teaching highlights
> **So that** I can assess the owner for each relevant opportunity.
>
> — `spec.md §4, US-02, verbatim` · full text [spec.md](../spec.md#4-user-stories)

Build the recruiter-facing introduction and evidence sections.

## Inlined context

> The portfolio owner needs a shareable, current view of professional experience, personal projects, skills, education, and certificates.
>
> — `spec.md §1, Committed approach, abridged` · full text [spec.md](../spec.md#1-context)

> **Chosen:** Web frontend and CLI. Both surfaces are explicit in the architecture so the public experience and owner-operated private generation receive separate containers and downstream contract/task coverage.
>
> — `adr/0001-support-the-web-frontend-and-cli-surfaces.md §Decision outcome, ADR-0001, verbatim` · full text [0001-support-the-web-frontend-and-cli-surfaces.md](../adr/0001-support-the-web-frontend-and-cli-surfaces.md#decision-outcome)

> The Astro page and local CV command use the shared public reader via direct imports. Only the local CV tool may open private JSON, and its PDF remains local and Git-ignored.
>
> — `sad.md §5, Building block boundaries, abridged` · full text [sad.md](../sad.md#5-building-block-view)

> The visitor receives static published assets, sees frontend as the lead focus, and can find commercial experience, personal projects, skills, education and certificates alongside full-stack and teaching highlights.
>
> — `sad.md §6, Browse the public portfolio, abridged` · full text [sad.md](../sad.md#browse-the-public-portfolio)

> Measure mobile Largest Contentful Paint during the first 28 days after publication. The target is 3 seconds or less.
>
> — `spec.md §6, Public page load, abridged` · full text [spec.md](../spec.md#6-non-functional-requirements)

> Reuse the shared page layout, typography, color and spacing variables, and semantic HTML. Scope any styling locally.
>
> — `architecture-map.md §Frontend / UI foundation, Existing frontend foundation, abridged` · full text [architecture-map.md](../../../architecture-map.md#frontend--ui-foundation)

If a slice is insufficient, ambiguous, or conflicts with the code, open its linked source and follow the full text.

## Data delta

No DB changes.

> Render public-cleared `intro`, `experience`, `project`, `skill`, `education`, and `certificate` facts. Lead with `frontend` and preserve author order within focus groups. Paid teaching is an `experience` fact with `teaching` focus.
>
> — `data-model.md §Entities, Public fact, abridged` · full text [data-model.md](../data-model.md#public-fact)

> A `demo` or `repository` link has an absolute HTTPS `url` and independent public and CV clearance. Both the link and owning project need clearance. A project may render with zero links.
>
> — `data-model.md §Entities, Public project link, abridged` · full text [data-model.md](../data-model.md#public-project-link)

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 (US-01) — happy

> **Given** a recruiter is considering the portfolio owner's professional fit
> **When** the recruiter reviews the public portfolio
> **Then** the recruiter can find the owner's commercial experience, selected personal projects, skills, education, and certificates.
>
> — `spec.md §5, AC-01, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

### AC-02 (US-02) — happy

> **Given** a recruiter is reviewing the public portfolio
> **When** the recruiter scans the introduction and relevant work evidence
> **Then** frontend is presented as the lead focus and full-stack and teaching experience remain discoverable.
>
> — `spec.md §5, AC-02, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

## Checklist

- [x] Compose the public-selected professional evidence in `src/pages/index.astro` using the existing `Layout.astro`, semantic headings and lists, scoped CSS and `tokens.css`. Lead with frontend, preserve author order within focus groups, and include independently cleared project links.
- [x] In `tests/e2e/site.spec.ts`, use synthetic inputs to verify introduction, experience, projects, skills, education and certificates, role order, and rendering without facts or links.

## Edge cases

| Case | Behaviour |
|---|---|
| A project has zero cleared destinations | Render the cleared evidence without destination links. |
| A category has no public facts | Omit the empty section and keep the page usable. |

— `spec.md §5, AC-01, AC-02, abridged` · full text [spec.md](../spec.md#5-acceptance-criteria)

— `sad.md §6, Browse the public portfolio, abridged` · full text [sad.md](../sad.md#browse-the-public-portfolio)

## Definition of Done

- [x] Playwright verifies the frontend-first introduction and ordered evidence sections with discoverable full-stack and teaching work, including the empty-source build.
- [x] The task’s inlined hard rules hold.
- [x] `npm run lint` and `npm run check` pass.
