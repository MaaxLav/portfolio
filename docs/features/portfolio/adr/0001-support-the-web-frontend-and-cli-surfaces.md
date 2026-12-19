---
status: Accepted
owner: "Tech Lead"
reviewers: ["Portfolio owner", "Security Lead"]
updated_at: "2026-12-19"
feature_size: "M"
ticket: ""
---

# 0001 — Support the web frontend and CLI surfaces

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Tech Lead and Portfolio owner

## Context

The Portfolio serves Recruiters through a public site and lets the Portfolio owner generate a private CV locally. The system therefore has two distinct interaction surfaces: a browser-facing site and a command-line operation for local publication and PDF generation.

## Decision drivers

- Keep private CV material out of public site files and public CI artifacts.
- Support recruiters reviewing approved material and contacting the owner.
- Let the owner generate and control delivery of a private CV.

## Considered options

1. **Web frontend and CLI** — expose the public portfolio in a browser and keep local build/CV generation operations on the command line.
2. **Web frontend only** — model the recruiter-facing site and leave the owner's local CV operation outside the feature's declared surfaces.

## Decision outcome

**Chosen:** Web frontend and CLI. Both surfaces are explicit in the architecture so the public experience and owner-operated private generation receive separate containers and downstream contract/task coverage.

## Consequences

**Positive**
- The public site and local CV operation have clear boundaries and responsibilities.
- Private generation remains an owner-operated local action.

**Negative**
- Architecture and downstream work must cover two surfaces.

**Neutral**
- The CLI is local tooling; it does not create a public server endpoint.

## Links

- Spec: [[../spec.md]]
- SAD: [[../sad.md]] §4
- Related ADR: [[../../../adr/0001-static-astro]]
