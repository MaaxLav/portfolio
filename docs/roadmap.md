---
status: living
updated_at: "2026-12-18"
---

# Roadmap — Personal portfolio

> This roadmap describes the order of work. Sizes are relative estimates, and the waves carry no delivery dates. Feature specifications hold the implementation details.

## Destination

Recruiters can assess the owner’s frontend experience, ask about a role or request a private CV, while the owner keeps the public portfolio and CV current with one edit.

## Steps

| # | Step | Source | Size | Status |
|---|---|---|:---:|---|
| 1 | Scaffold the project — build and preview the site, run tests and generate an isolated sample PDF. | [architecture-map.md § Stack](architecture-map.md#stack) | M | idea |
| 2 | Introduction and contact — lead with frontend, mention full-stack and teaching, and offer email and LinkedIn for jobs and CV requests. | [idea-brief.md § 7. Recommendation](idea-brief.md#7-recommendation) · [portfolio spec](features/portfolio/spec.md) | S | building |
| 3 | Commercial experience — show professional work, including the JS Lecturer role. | [idea-brief.md § 7. Recommendation](idea-brief.md#7-recommendation) · [portfolio spec](features/portfolio/spec.md) | S | building |
| 4 | Personal projects — let recruiters explore selected work through approved demos and source links. | [idea-brief.md § 2. Problem](idea-brief.md#2-problem) · [portfolio spec](features/portfolio/spec.md) | S | building |
| 5 | Skills, education and certificates — show relevant skills and qualifications together. | [idea-brief.md § 2. Problem](idea-brief.md#2-problem) and [idea-brief.md § 6. Risks](idea-brief.md#6-risks) · [portfolio spec](features/portfolio/spec.md) | S | building |
| 6 | Private CV generation from shared content — produce one frontend-focused PDF locally for personal delivery and verify a shared edit updates both outputs. | [idea-brief.md § 7. Recommendation](idea-brief.md#7-recommendation) · [portfolio spec](features/portfolio/spec.md) | S | building |
| 7 | Publish the public portfolio — verify contact links and release only approved public files, excluding the CV and private data. | [architecture-map.md § Constraints & known tech-debt](architecture-map.md#constraints--known-tech-debt) | S | building |

## Not yet specified

No unsized areas remain. The publication decisions below have specific questions and owners.

## Out of scope

- Public CV downloads — the owner chooses who receives the PDF.
- Separate role-specific CVs — one frontend-focused document covers all three paths for this release.
- Manual duplication of shared facts — the owner maintains one source for both outputs.

## Open decisions

| # | Question | Type | Owner | Blocks |
|---|---|:---:|:---:|---|
| D1 | Which professional email, LinkedIn profile, work details, credentials, demos and repositories may appear publicly? | grilling | human | 7 — withhold anything uncleared from public files and version control. |
| D2 | Which static host should serve the approved site? | grilling | human | 7 — deployment configuration. |

## Decisions so far

- Lead with frontend and make job inquiries the primary action. [Portfolio brief](idea-brief.md#7-recommendation)
- Share the CV personally and keep one version. [Scope](idea-brief.md#5-out-of-scope)
- Build static pages in Astro and TypeScript. [ADR 0001](adr/0001-static-astro.md)
- Separate public rendering from local PDF generation. [ADR 0002](adr/0002-module-boundaries.md)
- Validate shared facts and keep private additions local. [ADR 0003](adr/0003-content.md)

## Dependency graph

```mermaid
flowchart LR
  s1["1 · Scaffold the project"]
  s2["2 · Introduction and contact"]
  s3["3 · Commercial experience"]
  s4["4 · Personal projects"]
  s5["5 · Skills, education and certificates"]
  s6["6 · Private CV generation from shared content"]
  s7["7 · Publish the public portfolio"]
  s1 -->|Provides the page entry point and content reader| s2
  s2 -->|Reserves the work history section| s3
  s2 -->|Reserves the project section| s4
  s2 -->|Reserves the qualifications section| s5
  s3 -->|Supplies CV employment and teaching records| s6
  s4 -->|Supplies selected project facts for the CV| s6
  s5 -->|Supplies skills and education for the CV| s6
  s3 -->|Completes the public work history| s7
  s4 -->|Completes the project showcase| s7
  s5 -->|Completes the public qualifications| s7
```

## Execution path

| Wave | Steps | Zone per step (why parallel-safe) | Unlocks |
|:---:|---|---|---|
| 1 | 1 | 1 — [scaffold plan](features/_scaffold/tasks.json) across the project root `.` | A working preview and isolated sample PDF |
| 2 | 2 | 2 — `src/pages/index.astro` (new), `src/styles/` (new) and shared wiring in `src/content-data/` (new) | A contactable profile with independent section entry points |
| 3 | 3 ∥ 4 ∥ 5 | 3 — `src/components/experience/` (new), `content/public/experience.json` (new) · 4 — `src/components/projects/` (new), `content/public/projects.json` (new) · 5 — `src/components/qualifications/` (new), `content/public/qualifications.json` (new) | Reviewed evidence for both outputs |
| 4 | 6 ∥ 7 | 6 — `tools/cv/` (new) and `private/` (new) · 7 — `.github/workflows/` (new) and public output `dist/` (new) | A private PDF ready to send and a live public portfolio |

Keep section-specific readers and tests in separate files named for each section. If two lanes need the same shared file, coordinate that change before parallel edits. Use fictional data until public material is cleared. Keep the publication check independent of the real CV by using the scaffold’s synthetic private marker.

## Shipped

| Step | Shipped | Link |
|---|---|---|
