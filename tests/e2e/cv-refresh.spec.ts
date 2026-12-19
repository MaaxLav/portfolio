import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, runPortfolioCommand, test } from './workspace';

test('failed rendering preserves the last PDF and reports a failed refresh', async ({ workspace }) => {
  test.setTimeout(90_000);
  const first = runPortfolioCommand(workspace, 'portfolio');
  expect(first.status, first.stderr).toBe(0);
  const file = join(workspace, 'private/output/cv.pdf');
  const previous = await readFile(file);
  expect(previous.subarray(0, 5).toString()).toBe('%PDF-');

  const failed = runPortfolioCommand(workspace, 'portfolio', {
    ...process.env, PLAYWRIGHT_BROWSERS_PATH: join(workspace, 'empty-browser-cache'),
  });
  expect(failed.status).not.toBe(0);
  expect(failed.stderr).toContain('CV was not refreshed.');
  expect(failed.stdout).not.toContain('Updated private/output/cv.pdf');
  expect(await readFile(file)).toEqual(previous);
});

test('failed replacement removes its own temporary output', async ({ workspace }) => {
  test.setTimeout(90_000);
  const output = join(workspace, 'private/output');
  await mkdir(join(output, 'cv.pdf'), { recursive: true });
  await writeFile(join(output, 'cv.pdf', 'existing'), 'Preserve this path');

  const failed = runPortfolioCommand(workspace, 'portfolio');
  expect(failed.status).not.toBe(0);
  expect(failed.stderr).toContain('CV was not refreshed.');
  expect(failed.stdout).not.toContain('Updated private/output/cv.pdf');
  expect(await readFile(join(output, 'cv.pdf', 'existing'), 'utf8')).toBe('Preserve this path');
  expect(await readdir(output)).toEqual(['cv.pdf']);
});
