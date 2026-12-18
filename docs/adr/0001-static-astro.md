---
status: Accepted
owner: "Portfolio owner"
reviewers: []
updated_at: "2026-12-18"
feature_size: ""
ticket: ""
---

# 0001 — Generate the public portfolio with Astro and TypeScript

- **Status** Accepted
- **Date** 2026-12-18
- **Deciders** Portfolio owner

## Context

Recruiters need to review experience and contact the owner through email or LinkedIn. The public page has no server-side submission workflow.

## Decision drivers

- Keep hosting simple and catch content errors before publication.

## Considered options

1. A static Astro site with typed build tooling and local Playwright PDF generation.

## Decision outcome

Use static Astro output. Run type checks, ESLint, Vitest, the public build and Playwright smoke tests in GitHub Actions. Exercise PDF generation with fictional data only.

## Consequences

- **Positive** The public site can run on static hosting.
- **Negative** Updates require rebuilding and publishing the site. Browser tests require Chromium.
- **Neutral** The hosting provider remains open.

## Links

- [Portfolio brief, section 7](../idea-brief.md#7-recommendation)
- [Foundation map](../architecture-map.md)
- [Related decision 0002](0002-module-boundaries.md)
