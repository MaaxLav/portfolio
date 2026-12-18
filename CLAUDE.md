# Portfolio development

Read [the architecture map](docs/architecture-map.md), [decisions](docs/adr/) and
[roadmap](docs/roadmap.md) before changing the project. The initial page is a
smoke-test target. Real portfolio sections belong to the feature steps.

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
for editing and `npm run preview` after building for manual inspection.
The browser suite starts and stops its own preview. Run it through npm so
the disposable workspace can use the same npm executable.

## Code and content

- Keep Astro pages static. Pass validated facts to components as typed props.
  Reuse the layout and CSS variables. Scope component styles locally.
- Keep TypeScript strict. Use Vitest for reader rules and Playwright for
  browser and PDF checks. Add a failing test before changing behavior.
- The baseline public input is an array in `content/public/facts.json`.
  Each record has a stable lowercase hyphenated string `id` and nonempty
  `text`. Keep IDs unique. An empty public list is valid for the site.
- Change JSON and its schema together. There is no database or migration command.
  Validation errors identify the file and field without printing record values.

## Private CV

Only commit facts cleared for publication. The public reader and site must
never import CV tooling or private files. Only deploy `dist/`. Keep the original
CV, private additions and PDFs outside version control and back them up separately.

`npm run test:e2e` copies synthetic fixtures into a disposable workspace,
runs `npm run portfolio`, reads the actual PDF and checks all public files
for the private marker and PDF data. No real CV input is needed.

For local generation, add public facts and create ignored `private/cv.json`
using the same record shape. Each supplement ID must match a public fact.
Use an empty array for no additions. Run `npm run portfolio` to rebuild the
site and generate `private/output/cv.pdf`. The baseline PDF is plain text.
If either stage fails, treat any existing PDF as stale. Inspect the PDF before
sending it personally. Never upload private files as CI artifacts.
