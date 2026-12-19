import { spawnSync } from 'node:child_process';
import { generateCv } from './render';

try {
  const npm = process.env.npm_execpath;
  if (!npm) throw new Error('Run this command through npm.');
  const build = spawnSync(process.execPath, [npm, 'run', 'build'], { stdio: 'inherit' });
  if (build.error) throw build.error;
  if (build.status !== 0) throw new Error('The public build did not complete.');
  await generateCv();
} catch (error) {
  console.error('CV was not refreshed.', error instanceof Error ? error.message : 'Generation failed');
  process.exitCode = 1;
}
