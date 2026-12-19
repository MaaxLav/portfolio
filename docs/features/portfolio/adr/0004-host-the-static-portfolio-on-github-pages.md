---
status: Accepted
owner: "Tech Lead"
reviewers: ["Portfolio owner", "Security Lead"]
updated_at: "2026-12-19"
feature_size: "M"
ticket: ""
---

# 0004 — Host the static portfolio on GitHub Pages

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Tech Lead and Portfolio owner

## Context

The public site is statically generated and must publish only approved files from `dist`. The spec left the static host open; the Portfolio owner selected GitHub Pages. The repository already uses GitHub Actions for CI, and private CV generation remains local.

## Decision drivers

- Serve the public static site over HTTPS.
- Keep public publication limited to the built `dist` output.
- Reuse the repository's existing GitHub Actions verification workflow.

## Considered options

1. **GitHub Pages** — host the static output in the repository's GitHub Pages site.
2. **Another static host** — publish the same static output to a separate hosting provider.

## Decision outcome

**Chosen:** GitHub Pages. The site is statically generated and published there through the owner-triggered GitHub Actions deployment described in ADR-0002.

## Consequences

**Positive**
- The static site and its verification/deployment workflows stay with the source repository.
- No request-time application service is required.

**Negative**
- The public URL and deployment setup depend on GitHub Pages configuration.

**Neutral**
- A custom domain, if desired, remains a publication configuration decision.

## Links

- Spec: [[../spec.md]]
- SAD: [[../sad.md]] §7
- Related ADR: [[0002-require-manual-github-pages-deployment]]
- [Configuring a GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
