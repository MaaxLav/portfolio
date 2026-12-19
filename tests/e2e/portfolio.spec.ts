import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { verifyPublicArtifact } from '../../tools/verify-public-artifact';
import { expect, readPdfText, runPortfolioCommand, test, writeJson } from './workspace';

test('typed shared facts reach both outputs and private content stays in the PDF', async ({ workspace }) => {
  test.setTimeout(90_000);
  const result = runPortfolioCommand(workspace, 'portfolio');
  expect(result.status, result.stderr).toBe(0);

  const dist = join(workspace, 'dist');
  const html = await readFile(join(dist, 'index.html'), 'utf8');
  expect(html).toContain('SharedExample');
  expect(html).toContain('PublicOnlyEducation');
  expect(html).not.toContain('UnclearedProject');
  await verifyPublicArtifact(dist);

  const text = await readPdfText(join(workspace, 'private/output/cv.pdf'));
  expect(text).toContain('SharedExample');
  expect(text).toContain('PrivateMarkerLinked');
  expect(text).toContain('PrivateMarkerStandalone');
  expect(text).not.toContain('HeldByParent');
  expect(text).not.toContain('PublicOnlyEducation');
});

test('one edit refreshes both outputs and an invalid refresh leaves the last PDF', async ({ workspace }) => {
  test.setTimeout(90_000);
  const input = 'content/public/facts.json';
  const pdf = join(workspace, 'private/output/cv.pdf');
  const html = join(workspace, 'dist/index.html');
  const original = JSON.parse(await readFile(join(workspace, input), 'utf8')) as { id: string; text: string; kind: string }[];
  const initial = runPortfolioCommand(workspace, 'portfolio');
  expect(initial.status, initial.stderr).toBe(0);
  expect(await readPdfText(pdf)).toContain('SharedExample');

  const changed = original.map(fact => fact.id === 'shared' ? { ...fact, text: 'UpdatedSharedExample' } : fact);
  await writeJson(workspace, input, changed);
  const refreshed = runPortfolioCommand(workspace, 'portfolio');
  expect(refreshed.status, refreshed.stderr).toBe(0);
  const newHtml = await readFile(html, 'utf8');
  const newPdfText = await readPdfText(pdf);
  expect(newHtml).toContain('UpdatedSharedExample');
  expect(newPdfText).toContain('UpdatedSharedExample');
  expect(newHtml).not.toMatch(/\bSharedExample\b/);
  expect(newPdfText).not.toMatch(/\bSharedExample\b/);
  await verifyPublicArtifact(join(workspace, 'dist'));
  expect(newPdfText).toContain('PrivateMarkerStandalone');
  expect(newPdfText).toContain('PrivateMarkerLinked');

  const previous = await readFile(pdf);
  await writeJson(workspace, input, changed.map(fact => fact.id === 'shared' ? { ...fact, kind: 'SensitiveInvalidKind' } : fact));
  const rejected = runPortfolioCommand(workspace, 'build');
  expect(rejected.status).not.toBe(0);
  expect(rejected.stderr).toContain('content/public/facts.json: invalid kind at record 1');
  const failed = runPortfolioCommand(workspace, 'portfolio');
  expect(failed.status).not.toBe(0);
  expect(failed.stderr).toContain('content/public/facts.json: invalid kind at record 1');
  expect(failed.stderr).not.toContain('SensitiveInvalidKind');
  expect(failed.stdout).not.toContain('Updated private/output/cv.pdf');
  expect(await readFile(pdf)).toEqual(previous);
  expect(failed.stderr).toContain('CV was not refreshed.');
});
