import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { PublicFact } from '../../src/content-data/facts';
import { expect, readPdfText, runPortfolioCommand, test, writeJson } from './workspace';

test('one frontend-led CV retains full-stack and teaching highlights and adjacent additions', async ({ workspace }) => {
  test.setTimeout(90_000);
  const input = 'content/public/facts.json';
  const facts = JSON.parse(await readFile(join(workspace, input), 'utf8')) as PublicFact[];
  const visible = ['full-stack', 'teaching'];
  await writeJson(workspace, input, [
    ...facts.filter(fact => visible.includes(fact.id)),
    ...facts.filter(fact => !visible.includes(fact.id)),
  ]);
  const result = runPortfolioCommand(workspace, 'portfolio');
  expect(result.status, result.stderr).toBe(0);

  const output = join(workspace, 'private/output');
  expect(await readdir(output)).toEqual(['cv.pdf']);
  const text = await readPdfText(join(output, 'cv.pdf'));
  expect(text).toContain('Frontend CV');
  expect(text).toContain('Full-stack platform work');
  expect(text).toContain('JavaScript teaching');
  expect(text).toContain('PrivateMarkerStandalone');
  expect(text).toMatch(/SharedExample\s+PrivateMarkerLinked/);
  expect(text.indexOf('SharedExample')).toBeLessThan(text.indexOf('Full-stack platform work'));
  expect(text.indexOf('Full-stack platform work')).toBeLessThan(text.indexOf('JavaScript teaching'));
  expect(text).toContain('https://example.test/private-source');
  expect(text).not.toContain('https://example.test/review-required');
  expect(text).not.toContain('HeldByParent');
});
