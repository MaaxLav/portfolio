import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { verifyPublicArtifact } from '../../tools/verify-public-artifact';

const cases = [
  ['index.html', '<h1>Cleared portfolio</h1>', undefined],
  ['assets/nested/cv.json', '[]', 'CV file'],
  ['assets/nested/cv.pdf', 'surrogate data', 'CV file'],
  ['assets/nested/document.bin', '%PDF-1.7', 'PDF data'],
  ['assets/nested/page.html', 'contains PrivateMarkerStandalone', 'private marker'],
] as const;

test.each(cases)('scans %s in the exact publish directory', async (file, contents, expected) => {
  const root = await mkdtemp(join(tmpdir(), 'portfolio-artifact-'));
  try {
    await mkdir(join(root, 'assets/nested'), { recursive: true });
    await writeFile(join(root, file), contents);
    if (expected) {
      await expect(verifyPublicArtifact(root)).rejects.toThrow(expected);
    } else {
      await expect(verifyPublicArtifact(root)).resolves.toBeUndefined();
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
