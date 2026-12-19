# Portfolio development

Read [the architecture map](docs/architecture-map.md), [project decisions](docs/adr/),
and [portfolio tasks](docs/features/portfolio/tasks/_epic.md) before changing the project.

## Local checks

Use Node.js 26.13.1 and npm with the committed lockfile. In a clean checkout run

```sh
npm ci
npx playwright install chromium --only-shell
npm run lint
npm run check
npm test
npm run build
npm run test:e2e
```

On Linux CI, include `--with-deps` when installing Chromium. On Windows, close
tools holding native dependencies open before reinstalling. Use `npm run dev`
for editing and `npm run preview` after building. The browser suite uses
disposable workspaces and starts its own static preview. Run it through npm.

## Code and content

- Keep Astro pages static. Reuse the shared layout and CSS variables, and
  scope styles locally.
- Add a failing test before changing behavior. Exercise reader rules in unit
  tests and the rendered browser and PDF outputs in the browser suite.
- Keep IDs unique and stable. Use [the data model](docs/features/portfolio/data-model.md)
  for supported kinds, clearance fields, and link rules. Validation errors
  identify the file, record, and field without printing values.

Edit shared facts in `content/public/facts.json`. Review public and CV
clearance independently for each fact and project link. Commit only
public-cleared values. Keep CV-only facts and destinations in the ignored
`private/cv.json`, alongside any CV additions. A missing or false flag withholds
the item from that output. A project link also needs its parent to be cleared.

For example, this synthetic public record is cleared for both outputs.

```json
[
  {
    "id": "sample-project",
    "kind": "project",
    "text": "Example accessibility project",
    "focus": ["frontend"],
    "publicCleared": true,
    "cvCleared": true
  }
]
```

A synthetic private addition uses the same ID and a CV clearance flag.

```json
[
  {
    "id": "sample-project",
    "kind": "addition",
    "text": "Example private detail",
    "cvCleared": true
  }
]
```

Back up legacy files before converting them. Retain each record ID, assign
the appropriate kind, and review clearance for every value. Convert legacy
private rows that extend public records to `kind: "addition"`. Use `[]` for an
empty file. A private standalone uses a distinct ID. The public build accepts
an empty public list.

## Generate and deliver the private CV

1. Review shared facts and private additions for CV use before generation.
   Keep private inputs, backups, and generated PDFs outside version control.
2. Run `npm run portfolio`. It builds the public site, then generates the
   local `private/output/cv.pdf`. A successful run prints the refreshed path.
   An unsuccessful run reports that the CV was not refreshed. Any previous
   successful PDF stays in place and represents that earlier run.
3. After a recruiter requests the CV, open the newly generated PDF and check
   that it leads with frontend and includes the cleared full-stack and
   teaching evidence. Attach it personally to a private reply to the
   requesting recruiter.
4. If the contact channel reports a failed delivery, check the intended
   recipient and attachment, then decide when to retry the private send.
   The public page offers email and LinkedIn contact paths.

## Publish the public portfolio

1. Confirm which facts, professional contact destinations, and project links
   are approved for public use. Verify the contact choices and have the Security
   Lead review public artifact isolation before the first release.
2. In GitHub repository Settings → Pages, choose GitHub Actions as the
   publishing source. Review the `github-pages` environment's branch protection.
   [GitHub Pages publishing setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
3. Once the approved changes are on `main`, use Actions → Portfolio checks →
   Run workflow and select `main`. The workflow times the public build, scans
   `dist/`, and hands that exact directory to Pages after verification. Failed
   checks or deployment leave the last successfully published site in place.
4. Open the URL recorded by the successful deployment. Check the deployed
   base path, page assets, and contact destinations. The public build target
   is at most three minutes per CI run. Measure mobile Largest Contentful
   Paint against the three-second target during the first 28 days after
   publication and record the number of measured visits.

For a local artifact check after a build, run
`node --import tsx tools/verify-public-artifact.ts`. The browser suite builds
from synthetic fixtures, scans public files and reads the actual PDF in the
disposable workspace.

Rehearse publication using synthetic revisions on an owner-authorized test
target. Verify that a deliberately unsuccessful candidate leaves the
previous version served. Walk through private delivery with a controlled
test recipient or simulate the channel reporting a failed send and walk
through the manual retry. See the [test plan](docs/features/portfolio/test-plan.md)
for fixture, performance, and release checks.
