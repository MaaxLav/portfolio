---
status: current
mode: greenfield-bootstrap
updated_at: "2026-12-18"
reflects_commit: "32d3993"
language: "TypeScript"
build_cmd: "npm run build"
test_cmd: "npm test"
lint_cmd: "npm run lint"
migration_tool: ""
frontend: "Astro + scoped CSS"
---

# Architecture map — Personal portfolio

This target baseline records the foundation approved on 2026-12-18. Paths and commands describe the planned skeleton. The [brief](idea-brief.md) defines the audience and the private CV policy.

## Stack

Astro generates static HTML with TypeScript and scoped CSS. Node.js and npm run the tools. Pin compatible versions and commit the lockfile during scaffolding. See [ADR 0001](adr/0001-static-astro.md).

| Command | Contract |
|---|---|
| `npm run build` | Validate public content and build only the site into `dist/`. |
| `npm run portfolio` | Run the public build, then generate a local PDF using Playwright Chromium. Report failure if either step fails. |
| `npm run preview` | Serve the built site locally. |
| `npm run check` | Check Astro and TypeScript types. |
| `npm run lint` | Run ESLint over Astro and TypeScript. |
| `npm test` | Run Vitest once. |
| `npm run test:e2e` | Run Playwright against the built preview and exercise PDF generation with synthetic data. |

## C4 — target system

```mermaid
C4Context
    Person(owner, "Owner", "Maintains content and sends the CV")
    Person(reader, "Recruiter", "Evaluates the portfolio")
    System(portfolio, "Portfolio", "Static site and local publication tools")
    System_Ext(contact, "Email and LinkedIn", "Direct communication")
    Rel(owner, portfolio, "Builds the site and generates the private CV")
    Rel(reader, portfolio, "Browses published pages")
    Rel(reader, contact, "Asks about a role or requests a CV")
    Rel(contact, owner, "Delivers inquiries")
    Rel(owner, reader, "Shares the CV personally")
```

```mermaid
C4Container
    Person(visitor, "Recruiter", "Public visitor")
    Person(editor, "Owner", "Local operator")
    ContainerDb(facts, "Approved content", "JSON", "Versioned public facts")
    ContainerDb(local, "Private supplement", "Local JSON", "CV-only fields")
    Container(builder, "Site builder", "Astro", "Validates and renders public pages")
    Container(site, "Published site", "Static hosting", "Only the dist directory")
    Container(pdf, "CV generator", "Playwright", "Local PDF output")
    Rel(editor, facts, "Updates shared facts")
    Rel(editor, local, "Maintains private details")
    Rel(builder, facts, "Reads public content")
    Rel(builder, site, "Produces files for publication")
    Rel(visitor, site, "Reads via HTTPS")
    Rel(pdf, facts, "Reads shared facts")
    Rel(pdf, local, "Reads private fields locally")
    Rel(pdf, editor, "Writes the private PDF locally")
```

## Module inventory

| Module | Target path | Entry and responsibility |
|---|---|---|
| Site | `src/pages/index.astro` | Load validated public data and compose sections. |
| UI | `src/components/`, `src/styles/` | Render typed props with shared styles. |
| Content | `content/public/`, `src/content-data/` | Store approved facts and expose the validated public reader. |
| CV | `tools/cv/` | Join public facts and private fields locally and print to PDF. |
| Verification | `tests/unit/`, `tests/e2e/`, `tests/fixtures/` | Check schemas, page boot and output isolation. |
| Automation | `.github/workflows/ci.yml` | Run checks with a clean checkout and synthetic fixtures. |

## Conventions (cited — the rules a new feature must match)

- **Wiring and communication** Use direct imports and typed props. Public modules must never import the CV tool or read its files. See `docs/adr/0002-module-boundaries.md:30`.
- **Errors and IDs** Fail validation with file and field names. Keep stable IDs across edits and reject duplicates. See `docs/adr/0003-content.md:30`.
- **Persistence and migrations** Update JSON and schemas together. No migration tool applies. See `docs/adr/0003-content.md:30`.
- **Tests and CI** Use Vitest for reader rules and Playwright for browser and PDF checks. See `docs/adr/0001-static-astro.md:30`.
- **Styling** Share CSS custom properties and scope component rules. See `docs/adr/0002-module-boundaries.md:30`.

## Datastores

Only reviewed facts belong in versioned public JSON. Keep `private/cv.json` and generated `private/output/cv.pdf` under a Git-ignored directory outside public assets. Never copy these into the public build or CI artifacts. The owner manages private backups. A failed PDF run must clearly report that the CV was not refreshed. See [ADR 0003](adr/0003-content.md).

## Frontend / UI foundation

Define typography, color and spacing variables in `src/styles/tokens.css`. Start with a shared page layout and semantic HTML. Reuse components before adding new ones. Visual values and individual portfolio sections remain open. See [ADR 0002](adr/0002-module-boundaries.md).

## Where things live / closest precedents

There is no implemented screen yet. The [scaffold plan](features/_scaffold/tasks.json) establishes the first page and reader. Future sections belong in components, with facts supplied by the page. Keep PDF presentation in the local tool.

## Constraints & known tech-debt

Publish only `dist/`. Check that a synthetic private marker and CV files are absent there. Before publishing real content, the owner reviews project permissions, links and public contact details. Email and LinkedIn handle requests. The owner sends the CV directly.

## Reconciliation with the authored architecture doc

No prior architecture document, application source or ADRs existed at the baseline commit. The [brief](idea-brief.md) sections 5–8 govern privacy and the shared editing workflow.
