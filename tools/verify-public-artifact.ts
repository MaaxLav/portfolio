import { lstat, readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

export async function verifyPublicArtifact(root: string) {
  if (!(await lstat(root)).isDirectory()) throw new Error('Expected a public build directory');
  for (const entry of await readdir(root, { recursive: true, withFileTypes: true })) {
    const path = join(entry.parentPath, entry.name);
    const location = relative(root, path);
    if (entry.isDirectory()) continue;
    if (!entry.isFile()) throw new Error('Public artifact contains a non-file entry: ' + location);
    if (/\.pdf$|^cv\.json$/i.test(entry.name)) {
      throw new Error('Public artifact contains a CV file: ' + location);
    }
    const bytes = await readFile(path);
    if (bytes.includes('%PDF-')) throw new Error('Public artifact contains PDF data: ' + location);
    if (bytes.includes('PrivateMarker')) throw new Error('Public artifact contains a private marker: ' + location);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await verifyPublicArtifact('dist');
  console.log('Public artifact verified.');
}
