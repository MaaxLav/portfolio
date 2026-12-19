---
status: Draft
owner: "Tech Lead"
reviewers: ["Portfolio owner", "Security Lead"]
updated_at: "2026-12-19"
feature_size: "M"
target_surfaces: [web-frontend, cli]
---

# Software Architecture Document — portfolio




## 1. Introduction and goals



**Intent.** Build a public portfolio that helps recruiters assess the portfolio owner's frontend fit, find full-stack and teaching evidence, and choose a professional contact path. The owner maintains shared facts once and uses them to refresh the public site and generate a private frontend-focused CV for personal delivery.

**Top-3 quality goals (1-liners; full scenarios in §10):**

1. Keep private CV material out of public site files and public CI artifacts.
2. Keep shared facts consistent across successfully refreshed public and private outputs.
3. Report failed CV generation clearly and preserve the last successfully generated document.

**Stakeholders.**

| Role | Interest | Sign-off owner? |
|---|---|---|
| Portfolio owner | Maintains content and controls CV sharing | No |
| Recruiter | Evaluates fit and contacts the owner | No |
| Tech Lead | SAD architecture sign-off | Yes |
| Security Lead | Privacy review | No |



## 2. Constraints



**Technical.**
- Node.js 26.13.1 and TypeScript 5.9.3.
- Astro 7.5.2 produces the static public site; Zod 4.6.7 validates content.
- Approved shared facts are stored in versioned JSON. Private CV additions and generated documents remain local; no database or migration tool is used.
- The public site and local CV tool are separate modules with a shared public-content reader; only the CV tool may load private inputs.

**Organisational.**
- The spec states no delivery deadline, effort budget, or team-size constraint.

**Conventions.**
- Follow the [architecture map](../../architecture-map.md) and accepted project ADRs for static Astro output, module boundaries, and content handling.
- Use strict typed validation, stable kebab-style IDs, reject duplicates and broken references, and report errors by file and field without values.

**Regulatory / external.**
- No specific regulatory framework is named. Apply the spec's privacy boundary: include only owner-cleared material in its intended output, and keep private CV data and generated PDFs out of public site files and CI artifacts.

## 3. Context and scope



The Portfolio helps Recruiters assess the Portfolio owner's frontend fit, discover full-stack and teaching evidence, and find approved professional contact choices. The Portfolio owner maintains shared facts for the public site and a private CV, then personally sends the CV when requested. Public visitors and CI artifacts must never receive private CV content or uncleared facts.

<!-- brownfield: Existing Astro starter with implemented page, content reader, local CV renderer, CI, and unit/E2E tests; architecture map is stale but its planned module layout is present. -->

**External systems (in / out):**

| Actor or system | Type | Interaction |
|---|---|---|
| Portfolio owner | Person | Maintains shared facts, builds the site, generates the private CV, and sends it personally. |
| Recruiter | Person | Browses the public site and contacts the owner about a role or CV. |
| Email and LinkedIn | System (external) | Carry recruiter inquiries to the owner. |

**C4 Context (L1):** 

```mermaid
C4Context
    title Portfolio — System Context

    Person(owner, "Portfolio owner", "Maintains content and controls CV sharing")
    Person(recruiter, "Recruiter", "Reviews fit and requests contact")
    System(portfolio, "Portfolio", "Publishes approved facts and creates a private CV locally")
    System_Ext(contact, "Email and LinkedIn", "Carry professional inquiries")

    Rel(owner, portfolio, "Maintains facts, builds site, generates CV")
    Rel(recruiter, portfolio, "Browses approved public material")
    Rel(recruiter, contact, "Contacts owner or requests CV")
    Rel(contact, owner, "Delivers inquiry")
    Rel(owner, recruiter, "Sends private CV personally")
```

## 4. Solution strategy



**Top strategic choices (the seeds for ADRs):**

1. **Declare web frontend and CLI surfaces** — Recruiters use the public web frontend; the Portfolio owner uses a local CLI operation to build the site and generate the private CV. This makes both interaction paths explicit and keeps private generation owner-operated. See [ADR 0001](adr/0001-support-the-web-frontend-and-cli-surfaces.md).
2. **Publish a statically generated Astro site** — Keep the public site deployable as static files, with no runtime service or public CV endpoint. This inherits the approved project architecture and limits public output to the build artifact.
3. **Share validated public facts while isolating private CV inputs** — Both renderers use the validated shared-fact reader; only the local CV tool can load the private supplement. This follows the existing module and content decisions in [project ADR 0002](../../adr/0002-module-boundaries.md) and [project ADR 0003](../../adr/0003-content.md).

Each tactical decision in later sections should trace to one of these seeds. Tactical decisions that *contradict* a strategic choice are red flags — surface them in §11.

## 5. Building block view



The system uses a small static-site and local-tool layout. The public Astro page and the owner-operated CLI are separate containers that share the validated public-fact reader through direct imports; the public page cannot import or read private CV files. JSON files hold approved public facts and the private CV supplement, while the generated PDF remains local and Git-ignored.

**Internal decomposition:**

```
src/
├── pages/index.astro       # Public portfolio composition
├── components/             # Typed presentation components
├── content-data/facts.ts   # Validated public-fact reader
└── styles/tokens.css       # Shared visual tokens
content/public/facts.json   # Versioned public facts
tools/cv/render.ts          # Local CV generation command
private/
├── cv.json                 # Git-ignored private supplement
└── output/cv.pdf           # Git-ignored generated document
```

**C4 Container (L2):** 

```mermaid
C4Container
    title Portfolio — Containers

    Person(owner, "Portfolio owner")
    Person(recruiter, "Recruiter")

    Container_Boundary(app, "Portfolio") {
        Container(web, "Public portfolio", "Astro 7.5.2 / static HTML", "Builds approved professional facts into dist")
        Container(cli, "Portfolio CLI", "Node.js 26.13.1 / TypeScript 5.9.3 / Playwright", "Builds the site and generates the private CV locally")
        Container(reader, "Shared fact reader", "TypeScript 5.9.3 / Zod 4.6.7", "Validates public facts used by both outputs")
    }

    ContainerDb(facts, "Approved public facts", "Versioned JSON", "Facts cleared for public use")
    ContainerDb(privateData, "Private CV supplement", "Local JSON", "Git-ignored CV-only fields")
    ContainerDb(pdf, "Private CV PDF", "PDF file", "Generated locally and Git-ignored")
    System_Ext(host, "Static hosting", "Serves only the published dist directory")
    System_Ext(contact, "Email and LinkedIn", "Owner-approved professional contact channels")

    Rel(owner, cli, "Builds the site and generates the CV", "npm scripts")
    Rel(cli, web, "Builds static public files")
    Rel(web, reader, "Loads approved facts")
    Rel(cli, reader, "Loads shared facts")
    Rel(reader, facts, "Reads and validates")
    Rel(cli, privateData, "Reads private additions")
    Rel(cli, pdf, "Writes after successful generation")
    Rel(owner, host, "Publishes only dist")
    Rel(recruiter, host, "Browses the public site", "HTTPS")
    Rel(recruiter, contact, "Contacts the owner")
```

## 6. Runtime view



**Critical flow 1: Generate the private CV**

```mermaid
sequenceDiagram
    actor Owner as Portfolio owner
    participant CLI as Portfolio CLI
    participant Reader as Shared fact reader
    participant PublicFacts as Approved public facts
    participant PrivateData as Private CV supplement
    participant PDF as Private CV PDF
    Owner->>CLI: Request local CV generation
    CLI->>Reader: Read and validate shared facts
    Reader->>PublicFacts: Load public facts
    PublicFacts-->>Reader: Validated facts
    Reader-->>CLI: Shared facts
    CLI->>PrivateData: Load private additions
    PrivateData-->>CLI: Private fields
    CLI->>CLI: Match additions by stable fact ID and render temporary PDF
    alt Invalid content, unmatched ID, or render failure
        CLI-->>Owner: Report failure, last successful PDF remains unchanged
    else Generation succeeds
        CLI->>PDF: Replace current PDF after temporary file succeeds
        PDF-->>CLI: Updated local document
        CLI-->>Owner: Confirm refreshed CV path
    end
```

**Critical flow 2: Refresh and publish the public portfolio**

```mermaid
sequenceDiagram
    actor Owner as Portfolio owner
    participant CLI as Portfolio CLI
    participant Reader as Shared fact reader
    participant PublicFacts as Approved public facts
    participant Web as Public portfolio
    participant Host as Static hosting
    actor Recruiter
    Owner->>CLI: Request public refresh
    CLI->>Reader: Load and validate public facts
    Reader->>PublicFacts: Read versioned JSON
    PublicFacts-->>Reader: Approved public facts
    Reader-->>CLI: Validated facts
    CLI->>Web: Build static pages into dist
    alt Invalid or uncleared facts, or build failure
        CLI-->>Owner: Report failure, do not publish, and keep the last site available
    else Build succeeds
        Owner->>Host: Publish only dist
        Host-->>Recruiter: Serve approved portfolio over HTTPS
        Host-->>Owner: Confirm publication
    end
```

## 7. Deployment view

GitHub Actions runs the existing verification workflow on pushes and pull requests. A separate deployment job is manually triggered from `main` only after verification succeeds; it publishes the verified `dist` artifact to GitHub Pages. The CV CLI runs on the Portfolio owner's machine, and private inputs and generated PDFs never enter CI or the Pages artifact. GitHub Pages is configured to use GitHub Actions as its publishing source; its deployment job requires `pages: write` and `id-token: write` permissions ([GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)).

**Monitoring:**
- Measure mobile Largest Contentful Paint during the first 28 days after publication; target: `Mobile Largest Contentful Paint ≤ 3 seconds` (spec §6).
- Measure build duration per CI run; target: `≤ 3 minutes per CI run` (spec §6).
- Report any failed CV generation to the CLI operator; automated checks use synthetic content and a forced failure (spec §6).
- Use CI failure status and the CLI's non-zero exit code as failure signals; no always-on service or tracing backend exists.

**Scaling thresholds:**
- No application replicas or scale-out threshold: the deployed output is static files served by GitHub Pages.
- No traffic or storage threshold is specified; provider capacity remains outside the application topology.
## 8. Crosscutting concepts



| Concept | Convention | Where defined |
|---|---|---|
| Content clearance | Require explicit per-output clearance; missing or false clearance excludes a fact. | ADR-0003; spec §6.1 |
| Authentication and authorization | The public site is read-only and requires no application sign-in. Private CV inputs are local to the Portfolio owner; GitHub account access controls the manual Pages release. | Spec §6.1; ADR-0002 |
| Error handling | Reject invalid content with file and field context, without printing private values. On CV failure, report that it was not refreshed and preserve the last successful PDF. | `src/content-data/facts.ts`; `tools/cv/render.ts`; project ADR-0003 |
| ID strategy | Use stable kebab-style string IDs; reject duplicate IDs and broken CV references. | `src/content-data/facts.ts`; project ADR-0003 |
| Internationalisation | No translation framework is introduced; the owner supplies reviewed content in the chosen language. | Content policy |
| Observability | Measure mobile LCP and CI build duration as specified; use CI status and CLI errors for failure signals. No tracing service is needed. | Spec §6; §7 Deployment |
| Events and rate limiting | Not applicable: the system has no request-time API, event bus, or public write operation. | §3 Context; §5 Building blocks |
| Caching | No application cache; the static host serves the built site. | §7 Deployment |

## 9. Architecture decisions



| # | Title | Status | Section |
|---|---|---|---|
| 0001 | Support the web frontend and CLI surfaces | Accepted | §4 |
| 0002 | Require a manual trigger for GitHub Pages deployment | Accepted | §7 |
| 0003 | Require explicit clearance for each output | Accepted | §8 |
| 0004 | Host the static portfolio on GitHub Pages | Accepted | §7 |
| 0005 | Write a temporary PDF before replacing the current CV | Accepted | §6 |

Feature ADR files live under `docs/features/portfolio/adr/`.

## 10. Quality requirements



Each top-3 goal from §1 expanded into a full scenario:

**QG-1. Privacy isolation**
- **When:** A public build or CI artifact is produced with synthetic private content present in the test fixture.
- **Then:** Private CV content and the CV document are absent from the published site and public CI artifacts.
- **How verify:** Search `dist` and public CI artifacts for a unique synthetic private marker and the CV document; both must be absent.

**QG-2. Shared-fact consistency**
- **When:** The Portfolio owner changes a shared fact and both outputs refresh successfully.
- **Then:** 100% of changed shared facts appear in both successfully refreshed outputs.
- **How verify:** Change a synthetic fact, refresh the site and CV, and compare the fact in both outputs.

**QG-3. CV generation feedback**
- **When:** CV generation ends unsuccessfully.
- **Then:** Failure is reported in every unsuccessful generation attempt; no failed attempt is shown as refreshed.
- **How verify:** Force a generation failure using synthetic content; verify the error is reported and the prior successful PDF remains unchanged.

**QG-4. Public page load**
- **When:** A Recruiter opens the published Portfolio on a mobile device during the first 28 days after publication.
- **Then:** Mobile Largest Contentful Paint ≤ 3 seconds.
- **How verify:** Measure mobile Largest Contentful Paint during the first 28 days after publication and compare it with the target in spec §6.

**QG-5. Public build completion**
- **When:** CI builds the public site.
- **Then:** ≤ 3 minutes per CI run.
- **How verify:** Measure the public build duration in each CI run and compare it with the target in spec §6.

## 11. Risks and technical debt





| Risk / debt | Severity | Mitigation | Owner |
|---|---|---|---|
| Unapproved professional material could enter a public or private output. | High | Deny by default per output; keep CV-only source local; scan `dist` and public CI artifacts with a synthetic private marker. | Security Lead |
| Incorrect GitHub Pages base path could break site assets or navigation after publication. | Medium | Set the Astro base path for the selected Pages URL and verify the deployed site. | Tech Lead |
| The architecture map reflects an older commit even though the planned module layout now exists in code. | Low | Refresh the map with `survey` before the next architecture change. | Tech Lead |
| Which professional contact details, work facts, credentials, demos, repositories, and CV-only additions are cleared for each output? | Open question | Withhold each item until separately reviewed for public and CV use; owner: Portfolio owner; due: before publication and before first CV generation. | Portfolio owner |
| Proposed recruiter-study participant count and success thresholds remain unapproved. | Open question | Keep the values in spec §7 provisional until the Portfolio owner confirms or revises them; owner: Portfolio owner; due: before the first recruiter evaluation. | Portfolio owner |

**Accepted debt (acceptable in v1, plan to fix later):**
- None accepted in this design.

## 12. Glossary



| Term | Meaning |
|---|---|
| CV | The Portfolio owner's private, frontend-focused professional document, sent personally after a Recruiter requests it. |
| Portfolio owner | The person whose professional experience, projects, skills, education, and CV are represented and maintained. |
| Recruiter | A person evaluating the Portfolio owner's fit for a frontend, full-stack, or teaching opportunity and contacting the owner about a role or CV. |
| Shared fact | A professional fact maintained once and used by each output for which it has explicit clearance. |
| Public fact | A fact cleared for publication on the public Portfolio. |
| Private CV supplement | Local CV-only information that is excluded from public site and CI artifacts. |
| Output clearance | The Portfolio owner's explicit approval for a fact to appear in a specific output; missing approval means the fact is withheld. |


