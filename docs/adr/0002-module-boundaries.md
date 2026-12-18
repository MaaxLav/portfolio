---
status: Accepted
owner: "Portfolio owner"
reviewers: []
updated_at: "2026-12-18"
feature_size: ""
ticket: ""
---

# 0002 — Separate public rendering from private CV tooling

- **Status** Accepted
- **Date** 2026-12-18
- **Deciders** Portfolio owner

## Context

One edit should update two outputs. A recruiter can request a CV, but the site must never distribute it.

## Decision drivers

- Reuse approved facts while keeping private inputs outside the public dependency graph.

## Considered options

1. Separate page, component, content and local PDF modules with one shared public reader.

## Decision outcome

Pages compose Astro components through typed props. Use scoped CSS and shared custom properties. Both renderers call the public reader directly. Only the local PDF tool can load private inputs.

## Consequences

- **Positive** A public build can run without any private files.
- **Negative** Two layouts need separate visual checks.
- **Neutral** Keep both renderers in this repository.

## Links

- [Portfolio brief, section 7](../idea-brief.md#7-recommendation)
- [Foundation map](../architecture-map.md)
- [Related decision 0003](0003-content.md)
