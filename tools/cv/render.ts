import { mkdir, rename, writeFile } from 'node:fs/promises';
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
  await mkdir('private/output', { recursive: true });
  await writeFile('private/output/cv.tmp', pdf);
  await rename('private/output/cv.tmp', 'private/output/cv.pdf');
  console.log('Updated private/output/cv.pdf');
}

generate().catch((error: unknown) => {
  console.error('CV was not refreshed.', error instanceof Error ? error.message : 'Generation failed');
  process.exitCode = 1;
});
