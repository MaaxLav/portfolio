---
id: T6
title: "Render cleared professional contact choices"
layer: "ui"
deps: ["T5"]
blocks: ["T10"]
acs: ["AC-03","AC-08","AC-10"]
files_hint: ["src/pages/index.astro","tests/e2e/contact.spec.ts"]
owner: "Tech Lead"
estimate: "3h"
context_budget: "M"
status: "done"
step: "COMMIT"
dod: "Playwright verifies the approved mailto and LinkedIn links, the omitted-approval state, and the absence of a public CV download."
file: "docs/features/portfolio/tasks/t6-render-professional-contact.md"
---

# T6 — Render cleared professional contact choices

## Place in the sequence

- **Blocked by** T5 — Render the frontend-led portfolio and evidence sections
- **Blocks** T10 — Verify one shared edit across both refreshed outputs
- **Wave 5** Contact binds to the completed page composition.
- **Lane** T4 shares `src/pages/index.astro` · T5 shares `src/pages/index.astro`. Shared paths are serialized.

## Why (user story)

> **As a** Recruiter
> **I want** to contact the owner through professional email or LinkedIn
> **So that** I can ask about a role or request the private CV.
>
> — `spec.md §4, US-03, verbatim` · full text [spec.md](../spec.md#4-user-stories)

> **As a** Portfolio owner
> **I want** private CV content and uncleared details excluded from the public portfolio
> **So that** I control what is publicly disclosed.
>
> — `spec.md §4, US-06, verbatim` · full text [spec.md](../spec.md#4-user-stories)

Give recruiters a clear way to request a CV or discuss a role.

## Inlined context

> Recruiters need enough evidence to identify a potential fit and a clear way to contact the owner about an opportunity.
>
> — `spec.md §1, Committed approach, abridged` · full text [spec.md](../spec.md#1-context)

> **Chosen:** Web frontend and CLI. Both surfaces are explicit in the architecture so the public experience and owner-operated private generation receive separate containers and downstream contract/task coverage.
>
> — `adr/0001-support-the-web-frontend-and-cli-surfaces.md §Decision outcome, ADR-0001, verbatim` · full text [0001-support-the-web-frontend-and-cli-surfaces.md](../adr/0001-support-the-web-frontend-and-cli-surfaces.md#decision-outcome)

> Show cleared professional email and LinkedIn choices. Email opens a composer for the approved address, LinkedIn opens the approved profile, and the owner controls the response and any CV send.
>
> — `sad.md §6, Contact the owner, abridged` · full text [sad.md](../sad.md#contact-the-owner)

> **Chosen:** Explicit per-output clearance with deny-by-default behavior. A missing or false clearance excludes the fact from that output. The public source contains only public-cleared facts; CV-only values stay in the private supplement and require CV clearance. The data-model stage defines the serialized fields and validation rules.
>
> — `adr/0003-require-explicit-per-output-clearance.md §Decision outcome, ADR-0003, verbatim` · full text [0003-require-explicit-per-output-clearance.md](../adr/0003-require-explicit-per-output-clearance.md#decision-outcome)

> Show only owner-approved professional email and LinkedIn destinations. Confirm their values before publication.
>
> — `spec.md §6.1, Misuse of contact options, abridged` · full text [spec.md](../spec.md#61-security--privacy)

> Reuse the shared page layout, typography, color and spacing variables, and semantic HTML. Scope any styling locally.
>
> — `architecture-map.md §Frontend / UI foundation, Existing frontend foundation, abridged` · full text [architecture-map.md](../../../architecture-map.md#frontend--ui-foundation)

> Deny by default per output; keep CV-only source local; scan `dist` and public CI artifacts with a synthetic private marker.
>
> — `sad.md §11, Unapproved professional material, verbatim` · full text [sad.md](../sad.md#11-risks-and-technical-debt)

If a slice is insufficient, ambiguous, or conflicts with the code, open its linked source and follow the full text.

## Data delta

No DB changes.

> `email` stores a validated address used to derive a mail link. `linkedin` stores a validated absolute HTTPS URL on `linkedin.com` or `www.linkedin.com`. Each contact is independently public-cleared.
>
> — `data-model.md §Entities, Public fact, abridged` · full text [data-model.md](../data-model.md#public-fact)

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-03 (US-03) — happy

> **Given** a recruiter wants to discuss a job opportunity or request the CV
> **When** the recruiter chooses a contact option
> **Then** the portfolio provides professional email and LinkedIn contact choices.
>
> — `spec.md §5, AC-03, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

### AC-08 (US-06) — domain invariant

> **Given** a project, credential, contact detail, or other professional fact has not been cleared for public sharing
> **When** the portfolio owner prepares the public portfolio or private CV for release or distribution
> **Then** that material is withheld from the public portfolio or private CV until the owner reviews and clears it for that use, while other cleared material may be included in the release.
>
> — `spec.md §5, AC-08, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

### AC-10 (US-03) — domain invariant

> **Given** a recruiter requests the CV
> **When** the owner responds to the request
> **Then** the owner remains in control of sending the private CV and no public CV download is offered.
>
> — `spec.md §5, AC-10, verbatim` · full text [spec.md](../spec.md#5-acceptance-criteria)

## Checklist

- [x] In `src/pages/index.astro`, use semantic anchors under the existing `Layout.astro` and reuse `tokens.css` for typography, ink, surface and spacing. Build the `mailto:` destination from the validated email and link to the validated LinkedIn profile.
- [x] In `tests/e2e/contact.spec.ts`, use synthetic approved and unapproved destinations. Verify the links and the absence of a public CV download.

## Edge cases

| Case | Behaviour |
|---|---|
| One contact path lacks approval | Show only the approved contact option. |
| No channel is approved | Omit contact links until the owner supplies cleared destinations. |

— `spec.md §5, AC-03, AC-08, AC-10, abridged` · full text [spec.md](../spec.md#5-acceptance-criteria)

— `sad.md §6, Contact the owner, abridged` · full text [sad.md](../sad.md#contact-the-owner)

## Definition of Done

- [x] Playwright verifies the approved mailto and LinkedIn links, the omitted-approval state, and the absence of a public CV download.
- [x] The task’s inlined hard rules hold.
- [x] `npm run lint` and `npm run check` pass.
