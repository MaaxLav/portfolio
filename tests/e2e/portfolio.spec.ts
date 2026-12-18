import { execFileSync } from 'node:child_process';
import { cp, mkdir, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

test('shared facts reach both outputs and private text stays in the PDF', async ({}, info) => {
  test.setTimeout(90000);
  const cwd = info.outputPath('workspace');
  for (const file of ['package.json', 'astro.config.mjs', 'tsconfig.json', 'src', 'tools']) {
    await cp(file, join(cwd, file), { recursive: true });
  }
  await mkdir(join(cwd, 'content/public'), { recursive: true });
  await mkdir(join(cwd, 'private'));
  await cp('tests/fixtures/public.json', join(cwd, 'content/public/facts.json'));
  await cp('tests/fixtures/cv.json', join(cwd, 'private/cv.json'));

  execFileSync(process.execPath, [process.env.npm_execpath!, 'run', 'portfolio'], { cwd });
  const dist = join(cwd, 'dist');
  expect(await readFile(join(dist, 'index.html'), 'utf8')).toContain('SharedExample');
  for (const entry of await readdir(dist, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    expect(entry.name).not.toMatch(/\.pdf$|^cv\.json$/i);
    const bytes = await readFile(join(entry.parentPath, entry.name));
    expect(bytes.includes('PrivateMarker')).toBe(false);
    expect(bytes.includes('%PDF-')).toBe(false);
  }

  const data = new Uint8Array(await readFile(join(cwd, 'private/output/cv.pdf')));
  const task = getDocument({ data });
  try {
    const pdf = await task.promise;
    const page = await pdf.getPage(1);
    const { items } = await page.getTextContent();
    const text = items.map(item => 'str' in item ? item.str : '').join('');
    expect(text).toContain('SharedExample');
    expect(text).toContain('PrivateMarker');
  } finally {
    await task.destroy();
  }
});
