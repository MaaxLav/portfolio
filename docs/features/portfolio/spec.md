---
status: Draft
owner: "Portfolio owner"
reviewers: ["Tech Lead", "Security Lead"]
updated_at: "2026-12-19"
feature_size: "M"
---

# Spec — portfolio

> **Glossary:** [CONTEXT](./CONTEXT.md)
> **Reference module / docs / channels used:** [Idea brief](../../idea-brief.md); [Architecture map](../../architecture-map.md). Extra source channels: none selected; assumed none.

## 1. Context

The portfolio owner needs a shareable, current view of professional experience, personal projects, skills, education, and certificates. Recruiters need enough evidence to identify a potential fit and a clear way to contact the owner about an opportunity.

The brief establishes no external deadline or triggering incident. The need is ongoing: keep the material ready to share as the owner's experience changes.

The feature combines a public portfolio with one private, frontend-focused CV built from shared facts and sent personally by the owner after a request. Frontend work leads; full-stack experience and teaching remain visible. The owner edits shared facts once so both outputs can be refreshed without manually duplicating them.

The portfolio brief and architecture map define the constraints: the CV stays private, public content requires owner clearance, and a failed CV generation must not be represented as a refreshed document. The brief does not establish recruiter feedback or publication permissions for specific real-world details.

## 2. Goals

- Help recruiters identify the owner's frontend fit and find relevant full-stack or teaching evidence.
- Give recruiters clear professional contact choices for job inquiries and CV requests.
- Let the owner maintain shared facts once and refresh both the public portfolio and private CV while preserving the CV's privacy.

## 3. Non-goals

- Public CV download: the owner chose to send the CV personally after a request.
- Separate role-specific CVs: the first release uses one frontend-focused CV with full-stack and teaching highlights.
- Manual duplicate editing of shared facts: the owner chose one source of shared facts for both outputs.
- Publishing uncleared project details or private CV fields: permissions and sensitive content must be reviewed before release.

## 4. User stories

### US-01: Assess professional fit
**As a** Recruiter
**I want** to review the owner's experience, projects, skills, education, and certificates
**So that** I can decide whether to discuss a suitable opportunity.

### US-02: Understand role focus
**As a** Recruiter
**I want** to see frontend work first while still finding full-stack and teaching highlights
**So that** I can assess the owner for each relevant opportunity.

### US-03: Contact the owner
**As a** Recruiter
**I want** to contact the owner through professional email or LinkedIn
**So that** I can ask about a role or request the private CV.

### US-04: Maintain shared facts once
**As a** Portfolio owner
**I want** to update shared professional facts in one place
**So that** I do not need to maintain the portfolio and CV independently.

### US-05: Generate and send the private CV
**As a** Portfolio owner
**I want** to generate one frontend-focused CV from shared facts and private additions
**So that** I can send a current document to a recruiter who requests it.

### US-06: Keep private material private
**As a** Portfolio owner
**I want** private CV content and uncleared details excluded from the public portfolio
**So that** I control what is publicly disclosed.

## 5. Acceptance criteria

### AC-01 (US-01) — happy
**Given** a recruiter is considering the portfolio owner's professional fit
**When** the recruiter reviews the public portfolio
**Then** the recruiter can find the owner's commercial experience, selected personal projects, skills, education, and certificates.

### AC-02 (US-02) — happy
**Given** a recruiter is reviewing the public portfolio
**When** the recruiter scans the introduction and relevant work evidence
**Then** frontend is presented as the lead focus and full-stack and teaching experience remain discoverable.

### AC-03 (US-03) — happy
**Given** a recruiter wants to discuss a job opportunity or request the CV
**When** the recruiter chooses a contact option
**Then** the portfolio provides professional email and LinkedIn contact choices.

### AC-04 (US-04) — cross-context
**Given** the portfolio owner changes a shared professional fact
**When** the owner successfully refreshes the public portfolio and successfully generates the private CV
**Then** each successfully refreshed output reflects the changed fact without requiring a second edit to that fact.

### AC-04b (US-04) — public refresh failure
**Given** a public portfolio refresh does not complete
**When** the refresh attempt ends unsuccessfully
**Then** the last successfully published portfolio remains available and is not represented as reflecting the failed refresh.

### AC-05 (US-05) — happy
**Given** a recruiter has requested the CV
**When** the portfolio owner generates and sends it
**Then** the owner can provide one frontend-focused CV with full-stack and teaching highlights.

### AC-05b (US-05) — delivery failure
**Given** the portfolio owner has generated a CV for a recruiter who requested it
**When** the owner cannot send the CV successfully
**Then** the owner is told that delivery failed and can try sending it again.

### AC-06 (US-05) — error
**Given** the portfolio owner attempts to generate the CV but generation does not complete
**When** the attempt ends unsuccessfully
**Then** the owner is told the CV was not refreshed and can distinguish it from the last successfully generated document.

### AC-07 (US-06) — authorization
**Given** a public visitor has access to the portfolio
**When** the visitor browses or downloads the public site materials
**Then** private CV content and the CV document are absent from the published site and public CI artifacts.

### AC-08 (US-06) — domain invariant
**Given** a project, credential, contact detail, or other professional fact has not been cleared for public sharing
**When** the portfolio owner prepares the public portfolio or private CV for release or distribution
**Then** that material is withheld from the public portfolio or private CV until the owner reviews and clears it for that use, while other cleared material may be included in the release.

### AC-09 (US-04) — error
**Given** a shared fact is incomplete or invalid for use in the portfolio or CV
**When** the portfolio owner refreshes an output
**Then** the owner is told which fact needs correction and the affected output is not presented as current.

### AC-10 (US-03) — domain invariant
**Given** a recruiter requests the CV
**When** the owner responds to the request
**Then** the owner remains in control of sending the private CV and no public CV download is offered.

## 6. Non-functional requirements

| Aspect | Target | Measurement |
|---|---|---|
| Public page load | TBD — owner-approved numeric target required | Measure mobile Largest Contentful Paint during the first 28 days after publication; set the target before design is complete. |
| Public build completion | TBD — owner-approved numeric target required | Measure build duration per CI run; set the target before design is complete. |
| CV generation feedback | Failure is reported in every unsuccessful generation attempt; no failed attempt is shown as refreshed | Automated generation checks with synthetic content and a forced failure. |
| Shared-fact consistency | 100% of changed shared facts appear in both successfully refreshed outputs | Automated check using a synthetic changed fact. |

## 6.1 Security / privacy

- **Data classification:** Confidential for the private CV and private additions; public for facts explicitly reviewed and approved for publication.
- **Personal data touched:** Professional contact details, work history, education, certificates, and CV-only details. Contact details are personal data; CV-only fields are private.
- **AuthZ/AuthN impact:** Public visitors may view approved public facts. The portfolio owner alone controls private CV generation and distribution. No public CV access is provided.
- **Abuse cases:**
  - Private CV exposure: exclude private additions and generated CV files from public materials; verify with a synthetic private marker.
  - Unapproved disclosure: withhold project, credential, demo, repository, or contact details until the owner confirms permission and accuracy.
  - Misuse of contact options: show only the owner-approved professional email and LinkedIn destinations; their exact values remain to be confirmed before publication.
  - Stale CV after generation failure: clearly report failure and preserve the distinction between the last successful CV and a current one.
- **Security review:** Required because the feature handles private personal information and separates public from private material.

## 7. Metrics / KPIs

- **Recruiter role-fit comprehension** — baseline: TBD; measure with a short task-based review by five recruiters before release; proposed target pending owner confirmation: at least four identify frontend as the lead focus and locate full-stack and teaching evidence within three minutes in the first review round.
- **Contact-path completion** — baseline: 0 before publication; measure recruiter feedback and confirmed inquiry paths; proposed target pending owner confirmation: at least four of five task-based reviewers can find an appropriate email or LinkedIn contact choice within one minute before release.
- **Shared-fact consistency** — baseline: TBD; compare a synthetic changed fact across the public output and generated CV; target: 100% match after both outputs are successfully refreshed in each release verification run.

## 8. Open questions

- [ ] Which professional email, LinkedIn profile, work details, credentials, demos, repositories, and private CV additions are approved for their intended use? Default now: withhold each item until the portfolio owner separately reviews public and private use; private CV contents must be reviewed before generation. — owner: Portfolio owner, due: before publication and before first CV generation.
- [ ] Which static host should serve the approved public portfolio? Default now: hosting choice remains open and does not change the product behavior in this spec. — owner: Portfolio owner, due: before publication configuration.
- [ ] What numeric mobile page-load and public-build duration targets should apply? Default now: measure both and defer target values. — owner: Portfolio owner, due: before design is complete.
- [ ] Are the proposed recruiter-study participant count and success thresholds suitable? Default now: use them only as proposed targets and confirm before evaluation. — owner: Portfolio owner, due: before the first recruiter evaluation.

