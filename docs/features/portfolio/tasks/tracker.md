# Tracker — portfolio

> Status values are `todo`, `in_progress`, `blocked`, `review`, and `done`.
> Step values are `SELECT`, `RED`, `GREEN`, `REFACTOR`, `GATE`, `REVIEW`, and `COMMIT`. A dash marks work that has yet to start. A blocked step records the reason.

| # | Task | Layer | Owner | Estimate | Blocked by | Status | Step |
|---|---|---|---|---|---|---|---|
| T1 | [Validate typed public facts](./t1-validate-typed-public-facts.md) | domain | Tech Lead | 5h | — | done | COMMIT |
| T2 | [Preserve the last successful CV on failure](./t2-preserve-last-successful-cv.md) | ports | Tech Lead | 4h | — | done | COMMIT |
| T3 | [Validate and select private CV input](./t3-validate-and-select-private-cv-input.md) | app | Tech Lead | 6h | T1 | done | COMMIT |
| T4 | [Switch both outputs to typed facts](./t4-switch-both-outputs-to-typed-facts.md) | wiring | Tech Lead | 7h | T1, T2, T3 | done | COMMIT |
| T5 | [Render the frontend-led portfolio and evidence sections](./t5-render-portfolio-evidence.md) | ui | Tech Lead | 7h | T4 | done | COMMIT |
| T6 | [Render cleared professional contact choices](./t6-render-professional-contact.md) | ui | Tech Lead | 3h | T5 | done | COMMIT |
| T7 | [Format a frontend-focused private CV](./t7-format-frontend-focused-cv.md) | app | Tech Lead | 6h | T4 | done | COMMIT |
| T8 | [Gate the public build artifact on privacy verification](./t8-gate-public-artifact-on-privacy.md) | tests | Security Lead | 6h | T4 | done | COMMIT |
| T9 | [Wire verified manual publication to GitHub Pages](./t9-wire-manual-pages-publication.md) | wiring | Tech Lead | 6h | T8 | done | COMMIT |
| T10 | [Verify one shared edit across both refreshed outputs](./t10-verify-one-edit-refresh.md) | tests | Tech Lead | 5h | T6, T7, T8 | done | COMMIT |
| T11 | [Document owner-operated release and private CV delivery](./t11-document-owner-release-and-delivery.md) | docs | Portfolio owner | 4h | T9, T10 | in_progress | RED |

**Total** 11 tasks, 59 estimated hours (about 7.4 person-days).
