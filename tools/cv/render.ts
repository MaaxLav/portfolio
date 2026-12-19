import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { readPublicFacts } from '../../src/content-data/facts';
import { readCvFacts, selectCvFacts } from './content';

export async function generateCv() {
  const publicFacts = readPublicFacts();
  const entries = selectCvFacts(publicFacts, readCvFacts(publicFacts));
  if (!entries.length) throw new Error('content/public/facts.json: no CV entries');
  const rank = ({ fact }: (typeof entries)[number]) => Number(fact.focus?.includes('frontend') ?? false);
  const ordered = entries.toSorted((left, right) => rank(right) - rank(left));

  const browser = await chromium.launch();
  let pdf: Buffer;
  try {
    const page = await browser.newPage();
    await page.addStyleTag({ content: [
      'body { margin: 0; color: #19242f; font: 11pt/1.45 system-ui, sans-serif; }',
      'h1 { margin: 0 0 18pt; font-size: 30pt; line-height: 1.1; }',
      'section { margin-block: 0 10pt; padding-block-start: 6pt; border-block-start: 1px solid #c4cbd1; break-inside: avoid; }',
      'p { margin: 0 0 3pt; overflow-wrap: anywhere; }',
      '.focus { font-size: 9pt; font-weight: 650; }',
      '.addition { margin-inline-start: 10pt; }',
      'a { color: #19242f; }',
    ].join('\n') });
    await page.evaluate((entries) => {
      document.documentElement.lang = 'en';
      document.title = 'Frontend CV';
      const title = document.createElement('h1');
      title.textContent = document.title;
      document.body.append(title);
      const focusLabels = { frontend: 'Frontend', 'full-stack': 'Full-stack', teaching: 'Teaching' };
      for (const { fact, addition } of entries) {
        const section = document.createElement('section');
        if (fact.focus?.length) {
          const focus = document.createElement('p');
          focus.className = 'focus';
          focus.textContent = fact.focus.map(value => focusLabels[value]).join(' · ');
          section.append(focus);
        }
        for (const record of [fact, addition]) {
          if (!record) continue;
          const paragraph = document.createElement('p');
          paragraph.textContent = record.text;
          if (record.kind === 'addition') paragraph.className = 'addition';
          section.append(paragraph);
        }
        for (const { kind, url } of [...(fact.links ?? []), ...(addition?.links ?? [])]) {
          const line = document.createElement('p');
          const anchor = document.createElement('a');
          anchor.href = url;
          anchor.textContent = (kind === 'demo' ? 'Demo' : 'Repository') + ' · ' + url;
          line.append(anchor);
          section.append(line);
        }
        document.body.append(section);
      }
    }, ordered);
    pdf = await page.pdf({ format: 'A4', margin: { top: '18mm', left: '18mm', right: '18mm', bottom: '18mm' } });
  } finally {
    await browser.close();
  }

  const output = 'private/output';
  await mkdir(output, { recursive: true });
  const staging = await mkdtemp(join(output, '.cv-'));
  const temporary = join(staging, 'cv.pdf');
  try {
    await writeFile(temporary, pdf);
    await rename(temporary, join(output, 'cv.pdf'));
  } finally {
    await rm(staging, { recursive: true, force: true }).catch(() => {
      console.warn('Could not clean up the private CV staging directory.');
    });
  }
  console.log('Updated private/output/cv.pdf');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await generateCv().catch((error: unknown) => {
    console.error('CV was not refreshed.', error instanceof Error ? error.message : 'Generation failed');
    process.exitCode = 1;
  });
}
