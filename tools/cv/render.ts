import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { readFacts } from '../../src/content-data/facts';

async function generate() {
  const facts = readFacts();
  const extras = new Map(readFacts('private/cv.json').map(({ id, text }) => [id, text]));
  const lines = facts.flatMap(({ id, text }) => {
    const extra = extras.get(id);
    extras.delete(id);
    return extra ? [text, extra] : [text];
  });
  if (extras.size) throw new Error('private/cv.json: id has no matching public fact');
  if (!lines.length) throw new Error('content/public/facts.json: no CV entries');

  const browser = await chromium.launch();
  let pdf: Buffer;
  try {
    const page = await browser.newPage();
    await page.evaluate((entries) => {
      for (const line of entries) {
        const p = document.createElement('p');
        p.textContent = line;
        document.body.append(p);
      }
    }, lines);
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

generate().catch((error: unknown) => {
  console.error('CV was not refreshed.', error instanceof Error ? error.message : 'Generation failed');
  process.exitCode = 1;
});
