---
status: Accepted
owner: "Tech Lead"
reviewers: ["Portfolio owner", "Security Lead"]
updated_at: "2026-12-19"
feature_size: "M"
ticket: ""
---

# 0005 — Write a temporary PDF before replacing the current CV

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Tech Lead and Portfolio owner

## Context

The Portfolio owner needs to distinguish the last successful CV from a failed refresh. Rendering directly over the current file could leave it incomplete or destroy it when the browser, process, or filesystem operation fails. The current CV tool already writes a temporary PDF and renames it only after rendering succeeds.

## Decision drivers

- Report every unsuccessful generation attempt without showing it as refreshed.
- Preserve the last successfully generated document when a refresh fails.
- Keep CV generation local and avoid exposing the document to public outputs.

## Considered options

1. **Write a temporary PDF and replace after success** — render to a temporary file, then rename it to the current CV path only after rendering completes.
2. **Write directly to the current PDF path** — render into the existing output path and report any failure.

## Decision outcome

**Chosen:** Write a temporary PDF and replace after success. The current document remains intact through validation and rendering; only a completed output replaces it.

## Consequences

**Positive**
- A failed attempt cannot overwrite the last successful PDF with a partial document.
- The success message follows the final rename, so it identifies a refreshed file.

**Negative**
- Generation needs a temporary file and enough local space for both files during replacement.

**Neutral**
- The temporary and final paths remain inside the Git-ignored private output directory.

## Links

- Spec: [[../spec.md]]
- SAD: [[../sad.md]] §6
- Related ADR: [[0003-require-explicit-per-output-clearance]]
