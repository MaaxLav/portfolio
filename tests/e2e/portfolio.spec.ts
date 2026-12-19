import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, readPdfText, runPortfolioCommand, test } from './workspace';

test('typed shared facts reach both outputs and private content stays in the PDF', async ({ workspace }) => {
  test.setTimeout(90_000);
  const result = runPortfolioCommand(workspace, 'portfolio');
  expect(result.status, result.stderr).toBe(0);

  const dist = join(workspace, 'dist');
  const html = await readFile(join(dist, 'index.html'), 'utf8');
  expect(html).toContain('SharedExample');
  expect(html).toContain('PublicOnlyEducation');
  expect(html).not.toContain('UnclearedProject');
  for (const entry of await readdir(dist, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    expect(entry.name).not.toMatch(/\.pdf$|^cv\.json$/i);
    const bytes = await readFile(join(entry.parentPath, entry.name));
    expect(bytes.includes('PrivateMarker')).toBe(false);
    expect(bytes.includes('%PDF-')).toBe(false);
  }

  const text = await readPdfText(join(workspace, 'private/output/cv.pdf'));
  expect(text).toContain('SharedExample');
  expect(text).toContain('PrivateMarkerLinked');
  expect(text).toContain('PrivateMarkerStandalone');
  expect(text).not.toContain('HeldByParent');
  expect(text).not.toContain('PublicOnlyEducation');
});
