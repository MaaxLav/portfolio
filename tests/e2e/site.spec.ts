import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { PublicFact } from '../../src/content-data/facts';
import { expect, previewWorkspace, test, writeJson } from './workspace';

test('the empty static site boots', async ({ page }) => {
  const { preview } = await import('astro');
  const server = await preview({ server: { host: '127.0.0.1', port: 0 } });
  try {
    expect((await page.goto('http://127.0.0.1:' + server.port + '/'))?.status()).toBe(200);
    await expect(page.getByRole('main')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(0);
  } finally {
    await server.stop();
  }
});

test('frontend leads and recruiters can discover all cleared evidence', async ({ page, workspace }) => {
  const file = 'content/public/facts.json';
  const inputs = JSON.parse(await readFile(join(workspace, file), 'utf8')) as PublicFact[];
  const lowerPriority = inputs.filter(fact => fact.focus?.includes('full-stack') || fact.focus?.includes('teaching'));
  await writeJson(workspace, file, [
    ...lowerPriority,
    ...inputs.filter(fact => !lowerPriority.includes(fact)),
    { id: 'extra-project', kind: 'project', text: 'Project without an approved link', publicCleared: true },
  ]);

  await page.setViewportSize({ width: 390, height: 844 });
  const server = await previewWorkspace(workspace);
  try {
    await page.goto('http://127.0.0.1:' + server.port + '/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/frontend/i);
    await expect(page.getByText('Frontend developer building clear, accessible web experiences.')).toBeVisible();
    const experience = page.getByRole('region', { name: 'Experience' });
    await expect(experience.getByRole('listitem')).toHaveText([
      /SharedExample/, /Full-stack platform work/, /JavaScript teaching/,
    ]);
    for (const title of ['Projects', 'Skills', 'Education', 'Certificates']) {
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
    }
    const projects = page.getByRole('region', { name: 'Projects' });
    await expect(projects.getByRole('link', { name: 'Demo' })).toHaveAttribute('href', 'https://example.test/demo');
    await expect(projects.getByText('Project without an approved link')).toBeVisible();
    await expect(projects.getByRole('link')).toHaveCount(1);
    await expect(page.getByText('UnclearedProject')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  } finally {
    await server.stop();
  }
});
