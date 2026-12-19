---
status: Accepted
owner: "Tech Lead"
reviewers: ["Portfolio owner", "Security Lead"]
updated_at: "2026-12-19"
feature_size: "M"
ticket: ""
---

# 0002 — Require a manual trigger for GitHub Pages deployment

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Tech Lead and Portfolio owner

## Context

The public Portfolio is a statically generated site hosted on GitHub Pages. The current CI workflow verifies changes on pushes and pull requests but does not publish the site. Publication must preserve owner control and ensure that a failed build cannot replace the last successful site.

## Decision drivers

- Keep the Portfolio owner in control of publication.
- Preserve the last successfully published site when checks or deployment preparation fail.
- Publish only the static `dist` output and exclude private CV files.

## Considered options

1. **Manual GitHub Actions deployment** — allow the owner to trigger publication from `main` after the verification job succeeds.
2. **Automatic deployment after each successful `main` update** — publish every verified change without an explicit owner action.

## Decision outcome

**Chosen:** Manual GitHub Actions deployment. A deployment job runs only for a manual workflow dispatch on `main`, depends on the successful verification job, and publishes its `dist` artifact to GitHub Pages. The deployment job receives only the permissions required for Pages publication.

## Consequences

**Positive**
- The owner explicitly controls when a public change is released.
- Verification completes before the existing site can be replaced.
- Pull requests and routine pushes do not publish public content.

**Negative**
- A verified update remains unpublished until the owner triggers the deployment.

**Neutral**
- GitHub Pages requires the repository's Pages source to use GitHub Actions and the deployment job to have `pages: write` and `id-token: write` permissions.

## Links

- Spec: [[../spec.md]]
- SAD: [[../sad.md]] §7
- Related ADR: [[0001-support-the-web-frontend-and-cli-surfaces]]
- [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
