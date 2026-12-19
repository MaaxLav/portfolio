---
status: Approved
owner: "QA"
reviewers: ["Implementing engineer", "Tech Lead", "Security Lead"]
updated_at: "2026-12-19"
feature_size: "M"
---

# Test plan — portfolio

Verify that recruiters can assess fit and contact the owner, that one edit updates both outputs, and that the owner controls clearance, publication and private CV delivery. The checks follow [spec §5–6](spec.md#5-acceptance-criteria), the [SAD runtime flows](sad.md#6-runtime-view), and the [implementation tasks](tasks/_epic.md).

## Levels

| Level | Scope | Strategy |
|---|---|---|
| unit | Record parsing, clearance, ordering rules and artifact scan predicates | Use synthetic inputs to exercise each positive and negative rule in isolation. |
| integration | Build output, local PDF writes and artifact admission | Use real temporary files, the static builder and a real PDF renderer. |
| contract | Verified artifact handoff and release workflow conditions | Check the actual workflow and artifact payload against the accepted deployment and privacy rules. |
| e2e | Owner refresh, publication and private delivery | Exercise the normal entry points in an isolated workspace. The owner exercises the external send and release checks during a controlled rehearsal. |
| e2e-through-UI | Recruiter browsing and contact | Serve the generated static files to a browser and exercise the page through its visible sections and links. |
| load | Mobile rendering, build duration and repeated refresh checks | Use the scenario-specific pacing and measurements below. |

<!-- N/A: component and visual-regression. The current UI tasks compose one static page using the shared layout, with no separate component states or approved visual baseline. Use the SAD §6 flows for browser coverage. -->

## AC coverage

| AC (spec.md §5) | Test name (intent-based) | Level | Expected outcome |
|---|---|---|---|
| AC-01 | Recruiter finds all five evidence categories | e2e-through-UI | Commercial experience, personal projects, skills, education and certificates are discoverable on the rendered site. |
| AC-02 | Frontend leads and other work stays discoverable | e2e-through-UI | The introduction and evidence lead with frontend. Full-stack and teaching highlights remain reachable and entries preserve author order within their groups. |
| AC-03 | Approved email and LinkedIn paths are usable | e2e-through-UI | The page offers both cleared destinations, with the correct email composer address and professional profile link. |
| AC-04 | One shared edit appears in the refreshed site and PDF | e2e | Edit one dual-cleared fact once, invoke both normal refresh commands and read the resulting HTML and PDF. Both contain the changed text and omit the prior text; the remaining facts match their selected output. |
| AC-04b | Failed public refresh leaves the previous site current | contract + e2e | Build, privacy verification or deployment failure reports failure. The previously published revision remains available, and a failed candidate is never marked published. |
| AC-05 | Current frontend-focused CV is ready for personal delivery | integration + e2e | The local command produces one readable PDF with frontend first and full-stack and teaching highlights visible. The owner selects that file for a private delivery rehearsal after a request. |
| AC-05b | Delivery failure reaches the owner and can be retried | e2e | In an owner-run rehearsal with a controlled test recipient or simulated channel failure, the channel reports a failed send and the owner can retry the same private delivery personally. |
| AC-06 | Failed CV refresh preserves the last successful PDF | integration + e2e | Invalid data or forced generation or replacement failure reports that the CV was not refreshed, exits unsuccessfully and preserves the previous PDF bytes and readability. A first failure leaves no current PDF. |
| AC-07 | Public files and release artifact exclude the private CV | integration + contract | Scan generated files and the exact public CI payload for synthetic standalone and linked private markers, private CV input files and the generated PDF. An injected forbidden file or marker blocks publication. |
| AC-08 | Every fact, addition and project link requires its own clearance | unit + integration | Missing or false approval omits the item only from the affected output. Project links and CV additions also require parent clearance. Other approved records remain present. |
| AC-09 | Invalid shared facts identify the correction and fail the affected refresh | unit + e2e | Report file, record index and field path without values. Failed public validation blocks publication and failed private validation leaves the last successful PDF distinguishable. |
| AC-10 | CV requests leave delivery under owner control | e2e-through-UI + e2e | The public route permits an inquiry and offers no CV download. Only the owner initiates the private send in the rehearsal. |

## Edge cases / error paths

| Case | Expected outcome |
|---|---|
| AC-01 / AC-03. Public input is empty, or one of two contacts lacks approval. | The site still renders. Evidence and contact sections expose only available cleared records. |
| AC-04b. A push, pull request, dispatch from another branch, failed verification or failed deployment occurs with a previous version already served. | Only an eligible owner-triggered main-branch dispatch with successful verification can publish. The failure cases retain the prior served revision and report failure. |
| AC-05b. The first send fails through the test contact channel. | The owner observes the channel's failure message and can manually retry with the current local PDF. |
| AC-06. Rendering or final replacement fails after an earlier success, or the CV selection is empty. | The command reports that the CV was not refreshed. A prior PDF remains intact. An unsuccessful first run leaves no current PDF. |
| AC-07. A nested public file contains a private marker, a CV input filename, or PDF bytes. | The scan fails and admission to the public artifact is blocked. The actual verified payload is the only eligible release input. |
| AC-08. Record and link approvals vary independently, or a linked addition has an uncleared parent. | Both clearance decisions apply. Unapproved records and links are withheld from that output while unrelated approved material is preserved. |
| AC-09. Invalid ID, duplicate ID, unknown field, wrong type, malformed contact, URL credentials, invalid nested link or dangling addition. | Reject before selection, identify the location without printing values, and fail the affected refresh. Cover missing or unreadable JSON at the command boundary. |
| AC-10. A visitor follows a contact link, then attempts to fetch a CV from the public site. | Contact remains available and the published files provide no CV download or generated document. |

## Test data

- Seed versioned synthetic fixtures matching the [data model](data-model.md#test-fixtures). Include all evidence and focus groups, a dual-cleared fact, a public-only fact, a CV-only standalone, a linked CV addition and project links. Use independent distinctive markers for private records and rejected content. Use fictional destinations for profile, contact and project assertions.
- Each integration test creates an isolated workspace with real UTF-8 JSON, static output, and an ignored private directory. Use the real static builder, local PDF renderer and filesystem. Seed a known-good PDF with a successful run before forcing a refresh failure, and compare bytes and text. The static artifact is served from a local ephemeral origin for browser tests.
- For the publish check, validate workflow trigger, branch, dependency, permission and payload contracts in CI. In a release rehearsal use an isolated owner-authorized publication target and distinct baseline and candidate revisions. Observe the public revision after a controlled verification or deployment failure. For delivery use a controlled test recipient or a simulated channel failure during the owner walkthrough. Synthetic material alone is used in CI or rehearsals.
- Create fresh inputs and files per test and discard generated workspaces, PDF outputs, and test logs at teardown. Stop the ephemeral origin and close renderer processes on both success and failure. Remove temporary release artifacts and messages within the test environment under the owner's control. Keep live personal data and production CV files outside the test boundary.

## NFR validation (load)

| Requirement | Scenario, pacing and duration | Metric and threshold |
|---|---|---|
| Mobile page load | Pre-release, perform one cold mobile navigation at a time for ten synthetic-page loads under a fixed mobile device and network profile, with each load measured through its final LCP observation. After the first publication, collect real mobile observations from actual visits for 28 days and report the sample size. | Compare measured Largest Contentful Paint (LCP, the render time of the main visible content) against **≤ 3 seconds**. Record each synthetic measurement and report the production observations separately. |
| Public build completion | Time one clean public build per CI run, from the build command start to exit. Review the measurement on each run and inspect three consecutive clean runs before release. | The full public build completes in **≤ 3 minutes per CI run**. Record elapsed build time independently of installation, PDF generation and publication. |
| Shared-fact consistency | Apply one dual-cleared synthetic edit, then run one public build and one local generation sequentially. Measure from the edit through completion of both refreshes and inspect both artifacts. | **100%** of changed shared facts appear with the updated values in both successful outputs. |
| CV generation feedback | Execute one attempt at a time through completion for each forced failure case, covering validation, rendering and final file replacement. Run the scenarios against prior-success state and include a first-run failure. | **Every** unsuccessful attempt reports failure and **zero** failed attempts are shown as refreshed. Preserve prior bytes wherever a successful CV exists. |

The pacing above defines test execution. Production traffic volume has no target in spec §6. A post-publication sample with insufficient mobile observations stays unverified, with the sample size recorded.

## CI placement

- On every pull request and push, run fast unit and workflow contract checks, the static build with timing, and the existing synthetic browser and PDF suite, including the privacy scan. Keep release admission dependent on successful verification.
- Pre-release, run the controlled publication and delivery walkthroughs, the fixed-profile mobile series, and the Security Lead's review of the public/private boundary. Record the publication revision, channel result and artifact checks with synthetic data.
- After publication, observe mobile LCP for the first 28 days. Keep performance observations separate from functional CI pass criteria and record the production sample size.
