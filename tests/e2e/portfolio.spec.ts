import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { verifyPublicArtifact } from '../../tools/verify-public-artifact';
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
  await verifyPublicArtifact(dist);

  const text = await readPdfText(join(workspace, 'private/output/cv.pdf'));
  expect(text).toContain('SharedExample');
  expect(text).toContain('PrivateMarkerLinked');
  expect(text).toContain('PrivateMarkerStandalone');
  expect(text).not.toContain('HeldByParent');
  expect(text).not.toContain('PublicOnlyEducation');
});
