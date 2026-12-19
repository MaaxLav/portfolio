# Epic — portfolio

> **Spec** [spec.md](../spec.md) · **Design** [sad.md](../sad.md) · **Data model** [data-model.md](../data-model.md) · **ADRs** [adr/](../adr/)

## Goal

Help recruiters assess the owner's frontend fit, discover full-stack and teaching evidence, and make contact. Let the owner maintain shared facts once, clear facts for each output, and generate a private frontend-focused CV for personal delivery.

## Scope

- **In** Typed JSON validation and clearance, Astro presentation, local CV generation, synthetic verification, owner-triggered Pages publication, and owner-operated private delivery.
- **Out** Public CV downloads, role-specific CV variants, and separate copies of shared facts.

## Task map

```mermaid
flowchart LR
    T1["T1 · Typed public reader"]
    T2["T2 · CV replacement safety"]
    T3["T3 · Private validation and selection"]
    T4["T4 · Typed reader cutover"]
    T5["T5 · Portfolio evidence"]
    T6["T6 · Contact choices"]
    T7["T7 · CV presentation"]
    T8["T8 · Public artifact verification"]
    T9["T9 · Manual Pages deployment"]
    T10["T10 · Shared-edit verification"]
    T11["T11 · Owner runbook"]
    T1 --> T3
    T1 --> T4
    T2 --> T4
    T3 --> T4
    T4 --> T5
    T5 --> T6
    T4 --> T7
    T4 --> T8
    T8 --> T9
    T6 --> T10
    T7 --> T10
    T8 --> T10
    T9 --> T11
    T10 --> T11
```

T1 and T2 can start independently. After T4, portfolio presentation, CV presentation, and artifact verification can proceed in parallel. T4 coordinates both typed readers, their consumers, and the fixtures in one change.

## Tasks

See [tracker.md](./tracker.md) for status and [tasks.json](../tasks.json) for the implementation manifest.

| # | Task | Layer | Blocked by | DoD (short) |
|---|---|---|---|---|
| T1 | [Validate typed public facts](./t1-validate-typed-public-facts.md) | domain | — | Vitest verifies strict typed public facts, independent clearance, and value-free file, record, and field diagnostics. |
| T2 | [Preserve the last successful CV on failure](./t2-preserve-last-successful-cv.md) | ports | — | Playwright forces generation failure, asserts a nonzero exit and no current-success message, and verifies that the prior PDF bytes survive. |
| T3 | [Validate and select private CV input](./t3-validate-and-select-private-cv-input.md) | app | T1 | Vitest verifies private record validation, parent and link clearance, stable-ID joins, and omission of uncleared content. |
| T4 | [Switch both outputs to typed facts](./t4-switch-both-outputs-to-typed-facts.md) | wiring | T1, T2, T3 | The static build and Playwright PDF smoke test pass with one set of typed fixtures, and the failed-refresh test passes against the typed CLI. |
| T5 | [Render the frontend-led portfolio and evidence sections](./t5-render-portfolio-evidence.md) | ui | T4 | Playwright verifies the frontend-first introduction and ordered evidence sections with discoverable full-stack and teaching work, including the empty-source build. |
| T6 | [Render cleared professional contact choices](./t6-render-professional-contact.md) | ui | T5 | Playwright verifies the approved mailto and LinkedIn links, the omitted-approval state, and the absence of a public CV download. |
| T7 | [Format a frontend-focused private CV](./t7-format-frontend-focused-cv.md) | app | T4 | Playwright and PDF text extraction verify one PDF with frontend first, discoverable full-stack and teaching highlights, and cleared additions adjacent to their parents. |
| T8 | [Gate the public build artifact on privacy verification](./t8-gate-public-artifact-on-privacy.md) | tests | T4 | Scanner tests reject synthetic private content and CV files, and CI verifies the synthetic build and the actual dist payload before it can be uploaded. |
| T9 | [Wire verified manual publication to GitHub Pages](./t9-wire-manual-pages-publication.md) | wiring | T8 | Workflow tests verify that pushes, pull requests, non-main dispatches, and a failed verification cannot publish, and that a main dispatch uses verified dist with job-scoped Pages permissions. |
| T10 | [Verify one shared edit across both refreshed outputs](./t10-verify-one-edit-refresh.md) | tests | T6, T7, T8 | Playwright changes a synthetic shared fact once, reads the changed text in both refreshed outputs, and proves that a later invalid CV refresh preserves the prior PDF. |
| T11 | [Document owner-operated release and private CV delivery](./t11-document-owner-release-and-delivery.md) | docs | T9, T10 | A synthetic release and delivery walkthrough covers setup, approval, successful generation, failure reporting, and personal retry using the documented commands and channel behavior. |

## Risks / Hard rules

- Only explicit clearance permits each output. Keep CV-only inputs and PDFs local, scan public output for synthetic private content, and complete security review before release. [Clearance ADR](../adr/0003-require-explicit-per-output-clearance.md) · [Spec §6.1](../spec.md#61-security--privacy)
- Preserve the previous successful PDF on generation failure. Publish only verified `dist/` through manual dispatch on `main`, and verify the Pages base path. [SAD §6](../sad.md#6-runtime-view) · [SAD §11](../sad.md#11-risks-and-technical-debt)
- Measure the public CI build against the three-minute target and mobile Largest Contentful Paint against the three-second target in the first 28 days after publication. Recruiter-study targets remain provisional pending owner review. [Spec §6–8](../spec.md#6-non-functional-requirements)
- Withhold real details and destinations until the owner reviews them per output. Identify invalid records by file, record index, and field path while protecting values. [Data model](../data-model.md#validation-and-output-selection)
