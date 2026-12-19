import { readFileSync } from 'node:fs';
import { afterEach, expect, test, vi } from 'vitest';
import { parse } from 'yaml';

type Step = { id?: string; if?: string; uses?: string; run?: string; with?: Record<string, string>; env?: Record<string, string> };
type Workflow = {
  on: Record<string, object | null>;
  jobs: {
    verify: { steps: Step[]; permissions: Record<string, string> };
    deploy?: { steps: Step[]; if: string; needs: string; permissions: Record<string, string>; environment: { name: string } };
  };
  permissions: Record<string, string>;
};
const workflow: Workflow = parse(readFileSync('.github/workflows/ci.yml', 'utf8'));
const manualMain = "github.event_name == 'workflow_dispatch' && github.ref == 'refs/heads/main'";

test('verification keeps push and PR checks and times a single public build', () => {
  expect(Object.keys(workflow.on)).toEqual(['push', 'pull_request', 'workflow_dispatch']);
  expect(workflow.jobs.verify.steps.filter(step => step.run?.includes('npm run build'))).toEqual([
    expect.objectContaining({ run: 'time timeout 180s npm run build' }),
  ]);
});

test('only a successful manual main dispatch can hand verified dist to the Pages job', () => {
  const { verify, deploy } = workflow.jobs;
  expect(deploy).toBeDefined();
  expect(deploy).toMatchObject({
    if: manualMain, needs: 'verify',
    permissions: { pages: 'write', 'id-token': 'write' },
    environment: { name: 'github-pages' },
  });
  expect(deploy?.steps).toEqual([expect.objectContaining({ uses: expect.stringMatching(/^actions\/deploy-pages@/) })]);
  expect(workflow.permissions).toEqual({ contents: 'read' });
  expect(verify.permissions).toEqual({ contents: 'read', pages: 'read' });
  const uploads = verify.steps.filter(step => step.uses?.startsWith('actions/upload-pages-artifact@'));
  expect(uploads).toEqual([expect.objectContaining({ if: manualMain, with: { path: 'dist/' } })]);
  const scan = verify.steps.findIndex(step => step.run?.includes('tools/verify-public-artifact.ts'));
  expect(scan).toBeGreaterThan(verify.steps.findIndex(step => step.run === 'npm run test:e2e'));
  expect(verify.steps.indexOf(uploads[0])).toBeGreaterThan(scan);
});

test('the release base comes from the Pages configuration in that dispatch', () => {
  expect(workflow.jobs.verify.steps).toContainEqual(expect.objectContaining({
    id: 'pages', if: manualMain, uses: expect.stringMatching(/^actions\/configure-pages@/),
  }));
  expect(workflow.jobs.verify.steps.find(step => step.run?.includes('npm run build'))?.env?.PORTFOLIO_BASE_PATH)
    .toBe('$' + '{{ steps.pages.outputs.base_path }}');
});

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

test.each([['/portfolio', '/portfolio'], ['', '/']])('static configuration uses Pages base %j', async (base, expected) => {
  vi.stubEnv('PORTFOLIO_BASE_PATH', base);
  const { default: config } = await import('../../astro.config.mjs');
  expect(config).toMatchObject({ output: 'static', base: expected });
});
