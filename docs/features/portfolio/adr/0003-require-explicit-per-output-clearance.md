---
status: Accepted
owner: "Tech Lead"
reviewers: ["Portfolio owner", "Security Lead"]
updated_at: "2026-12-19"
feature_size: "M"
ticket: ""
---

# 0003 — Require explicit clearance for each output

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Tech Lead and Portfolio owner

## Context

Professional facts can be suitable for the public Portfolio, the private CV, both, or neither. The current fact schema stores only an ID and text, so it cannot distinguish permission for these uses. The spec requires uncleared material to be withheld from each output independently.

## Decision drivers

- Withhold any fact not cleared for its intended output.
- Keep private CV values out of the public site and CI artifacts.
- Preserve one edit for shared facts while allowing different public and CV selections.

## Considered options

1. **Explicit per-output clearance** — represent public and CV clearance independently and include a fact only in outputs for which it is explicitly cleared.
2. **Separate output allowlists** — keep separate lists of approved fact IDs for the public site and CV, and have each renderer consult its list.

## Decision outcome

**Chosen:** Explicit per-output clearance with deny-by-default behavior. A missing or false clearance excludes the fact from that output. The public source contains only public-cleared facts; CV-only values stay in the private supplement and require CV clearance. The data-model stage defines the serialized fields and validation rules.

## Consequences

**Positive**
- The two outputs can enforce independent owner decisions without duplicating shared fact text.
- Missing approval cannot silently include a fact.

**Negative**
- The owner must review clearance for each intended output when maintaining facts.
- Both renderers and schemas must enforce the policy consistently.

**Neutral**
- Adding or changing a clearance value requires updating the fact schema and its tests.

## Links

- Spec: [[../spec.md]]
- SAD: [[../sad.md]] §8
- Related ADR: [[../../../adr/0003-content]]
