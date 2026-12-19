import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { readPublicFacts } from '../../src/content-data/facts';
import { readCvFacts, selectCvFacts } from './content';

async function generate() {
  const publicFacts = readPublicFacts();
  const entries = selectCvFacts(publicFacts, readCvFacts(publicFacts));
  const lines = entries.flatMap(({ fact, addition }) => [
    fact.text,
    ...(fact.links ?? []).map(link => link.url),
    ...(addition ? [addition.text, ...(addition.links ?? []).map(link => link.url)] : []),
  ]);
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
