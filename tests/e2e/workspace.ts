import { spawnSync } from 'node:child_process';
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test as base } from '@playwright/test';

export { expect } from '@playwright/test';

export const test = base.extend<{ workspace: string }>({
  workspace: async ({}, use, info) => {
    const root = info.outputPath('workspace');
    try {
      await mkdir(join(root, 'content/public'), { recursive: true });
      await mkdir(join(root, 'private'));
      for (const file of ['package.json', 'astro.config.mjs', 'tsconfig.json', 'src', 'tools']) {
        await cp(file, join(root, file), { recursive: true });
      }
      await cp('tests/fixtures/public.json', join(root, 'content/public/facts.json'));
      await cp('tests/fixtures/cv.json', join(root, 'private/cv.json'));
      await use(root);
    } finally {
      await rm(root, { recursive: true, force: true, maxRetries: 3 });
    }
  },
});

export function runPortfolioCommand(cwd: string, script: 'build' | 'portfolio', env = process.env) {
  const npm = process.env.npm_execpath;
  if (!npm) throw new Error('Run the browser suite through npm');
  const result = spawnSync(process.execPath, [npm, 'run', script], { cwd, env, encoding: 'utf8' });
  if (result.error) throw result.error;
  return result;
}

export function writeJson(root: string, path: string, value: unknown) {
  return writeFile(join(root, path), JSON.stringify(value), 'utf8');
}

export async function readPdfText(file: string) {
  const { readFile } = await import('node:fs/promises');
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const data = new Uint8Array(await readFile(file));
  const task = getDocument({ data });
  try {
    const pdf = await task.promise;
    const pages = [];
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const { items } = await page.getTextContent();
      pages.push(items.map(item => 'str' in item ? item.str : '').join('\n'));
    }
    return pages.join('\n');
  } finally {
    await task.destroy();
  }
}

export async function previewWorkspace(workspace: string) {
  const build = runPortfolioCommand(workspace, 'build');
  expect(build.status, build.stderr).toBe(0);
  const { preview } = await import('astro');
  return preview({ root: workspace, server: { host: '127.0.0.1', port: 0 } });
}
