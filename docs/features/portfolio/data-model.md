---
status: Draft
owner: "Backend Lead"
reviewers: []
updated_at: "2026-12-19"
feature_size: "M"
---

# Data model — portfolio

## ER diagram

```mermaid
erDiagram
    PUBLIC_FACT {
        string id PK
        string kind
        string text
        array focus
        boolean publicCleared
        boolean cvCleared
    }
    PUBLIC_PROJECT_LINK {
        string kind
        string url
        boolean publicCleared
        boolean cvCleared
    }
    CV_ONLY_FACT {
        string id PK
        string kind
        string text
        array focus
        boolean cvCleared
    }
    CV_ONLY_PROJECT_LINK {
        string kind
        string url
        boolean cvCleared
    }
    CV_ADDITION {
        string id PK, FK
        string kind
        string text
        boolean cvCleared
    }
    PUBLIC_FACT ||--o{ PUBLIC_PROJECT_LINK : embeds
    CV_ONLY_FACT o|--o{ CV_ONLY_PROJECT_LINK : embeds
    PUBLIC_FACT ||--|o CV_ADDITION : extends_locally
    CV_ADDITION o|--o{ CV_ONLY_PROJECT_LINK : embeds
```

The diagram uses key markers for JSON identity and references. Fact records own their embedded links. A CV addition depends on a public fact. A CV-only project link is embedded in either a CV-only fact or an addition to a public project.

## Entities

The Portfolio owner maintains two UTF-8 JSON arrays. The public reader in `src/content-data/facts.ts` validates `content/public/facts.json` for both outputs. The local CV tool in `tools/cv/render.ts` alone reads `private/cv.json`. The owner supplies `[]` when there are no additions. This follows the [architecture map](../../architecture-map.md#datastores), [project content ADR](../../adr/0003-content.md), and [feature clearance ADR](adr/0003-require-explicit-per-output-clearance.md).

### Public fact

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | String | Required, unique, matches `^[a-z0-9]+(?:-[a-z0-9]+)*$` | Keep the ID stable across edits. CV additions refer to this key. |
| `kind` | String enum | Required | `intro`, `experience`, `project`, `skill`, `education`, `certificate`, `email`, or `linkedin`. |
| `text` | String | Required, trimmed, nonempty | Render as plain text. For `email`, store one valid email address and derive the mail link. For `linkedin`, store an absolute HTTPS URL on `linkedin.com` or `www.linkedin.com`. |
| `focus` | Array of string enums | Optional, unique values | `frontend`, `full-stack`, or `teaching`. The renderers lead with frontend and preserve author order within each group. |
| `links` | Array of public project links | Optional, allowed on `project` | Demo and repository destinations can be approved individually. |
| `publicCleared` | Boolean | Optional, only `true` grants public use | Commit only facts and nested links the owner has cleared for public use. |
| `cvCleared` | Boolean | Optional, only `true` grants CV use | Approval is independent of `publicCleared`. |

A paid teaching role is an `experience` fact with `teaching` focus. Each contact destination is an independently cleared fact. This covers the sections, role evidence, and contact paths in [spec §5](spec.md#5-acceptance-criteria).

### Public project link

| Field | Type | Constraints |
|---|---|---|
| `kind` | String enum | Required. `demo` or `repository`. |
| `url` | String | Required, valid absolute HTTPS URL. |
| `publicCleared` | Boolean | Optional, only `true` grants public use. |
| `cvCleared` | Boolean | Optional, only `true` grants CV use. |

A link appears only when both the link and its owning project have clearance for that output. A project may render with zero links. Store any CV-only destination in the private supplement.

### CV-only fact

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | String | Required, same format as a public ID | Unique in `private/cv.json`. Must differ from every public ID. |
| `kind`, `text`, `focus` | Same as public fact | Same validation | Represents standalone CV material. |
| `links` | Array of CV-only project links | Optional, allowed on `project` | Embedded links have the fields below. |
| `cvCleared` | Boolean | Optional, only `true` grants CV use | A nested link also needs its own CV clearance. |

### CV addition

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | String | Required, same format as a public ID | Must match an existing public fact. Unique across the private array, with at most one addition per public fact. |
| `kind` | String literal | Required, `addition` | Distinguishes a linked addition from a standalone fact. |
| `text` | String | Required, trimmed, nonempty | Extends the matching fact in the CV. |
| `links` | Array of CV-only project links | Optional, allowed when the matching fact is a `project` | Allows a public project to have a private destination. |
| `cvCleared` | Boolean | Optional, only `true` grants CV use | The matching fact also needs CV clearance. |

### CV-only project link

| Field | Type | Constraints |
|---|---|---|
| `kind` | String enum | Required. `demo` or `repository`. |
| `url` | String | Required, valid absolute HTTPS URL. |
| `cvCleared` | Boolean | Optional, only `true` grants CV use. The owning record also needs CV clearance. |

### Validation and output selection

- Validate strict objects throughout. Reject unknown fields, wrong types, duplicate IDs, and broken references before selection. Reject credentials embedded in URLs. Private records and their links have only CV clearance fields. Report the file, record index, and field path without logging values.
- The public build reads the public array and selects facts and links with `publicCleared === true`. The local CV also validates the private array and selects records and links with `cvCleared === true`. An addition and any links on it require the referenced fact to be selected for the CV. A missing or false flag omits the item from that output. Withhold uncleared values from versioned content during authoring, including when changing an approval.
- Both renderers read shared text from its one source. Preserve array order within render groups and emit linked additions next to their parent. A public build may succeed with an empty selection. If the CV selection is empty, the CLI reports that the CV was not refreshed.
- The derived public artifact is verified `dist/`, which the owner publishes to GitHub Pages through manual deployment. The derived private artifact is `private/output/cv.pdf`. A successful local run replaces the current PDF using a temporary file. A failed refresh preserves the last published site or the last successful PDF, as applicable. See [SAD §6](sad.md#6-runtime-view) and [the PDF replacement ADR](adr/0005-write-a-temporary-pdf-before-replacing-the-current-cv.md).

## Indexes

| Index | Columns | Query it serves |
|---|---|---|
| In-memory ID lookup | Public fact `id` | Validate and resolve each private addition to its public fact during CV generation in SAD §6. Build the lookup from the validated public array for each local run. |

The public build and CV generation scan the ordered JSON arrays. There are zero persisted indexes.

## File schema rollout

Update the readers, renderers, and synthetic JSON together during implementation. The tracked public array is empty and already validates under the target shape. For any existing local `{id, text}` records, retain the IDs, assign the appropriate `kind`, and set each clearance only after owner review. In the old private array, each record represents a linked addition and gains `kind: "addition"`. Back up local inputs before editing them. Existing approvals are never inferred from a legacy record. There is no SQL or migration sequence.

## Test fixtures

- Update the existing synthetic arrays in `tests/fixtures/public.json` and `tests/fixtures/cv.json` during implementation. Include a shared fact cleared for both outputs, a public-only fact, and cleared private markers in both a linked addition and a standalone fact. Use `example.test` for invented email or project destinations.
- Exercise missing and false clearance independently, including nested links and additions whose parents lack clearance. Cover malformed records, unknown fields, duplicate IDs, and dangling additions. The existing Playwright workspace copy can check that a shared edit reaches both outputs, excluded markers stay out of the affected output, and a failed CV run preserves the previous PDF.
