---
status: Accepted
owner: "Portfolio owner"
reviewers: []
updated_at: "2026-12-18"
feature_size: ""
ticket: ""
---

# 0003 — Store validated public JSON and isolate private CV data

- **Status** Accepted
- **Date** 2026-12-18
- **Deciders** Portfolio owner

## Context

The owner wants to edit shared facts once and send one CV personally. Commercial disclosures must be reviewed individually.

## Decision drivers

- Keep shared facts consistent and prevent publication of private details.

## Considered options

1. Versioned JSON for approved content plus an ignored local supplement for CV-only fields.

## Decision outcome

Validate JSON against explicit schemas. Use unique stable string IDs to join private additions to public entries. Reject unknown fields, duplicate IDs and broken references. Report the file and field without values. No database or migrations are needed.

## Consequences

- **Positive** Git records public changes and the owner can regenerate a PDF locally.
- **Negative** The owner must back up private data separately and review disclosures before committing public facts.
- **Neutral** Schema changes update the reader and data together.

## Links

- [Portfolio brief, section 7](../idea-brief.md#7-recommendation)
- [Foundation map](../architecture-map.md)
- [Related decision 0001](0001-static-astro.md)
