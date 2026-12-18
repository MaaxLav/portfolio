import { readFileSync } from 'node:fs';
import { z } from 'zod';

const fact = z.strictObject({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  text: z.string().trim().min(1),
});

const publicFile = 'content/public/facts.json';

export function parseFacts(input: unknown, file = publicFile) {
  const result = z.array(fact).safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    const field = issue.code === 'unrecognized_keys' ? issue.keys[0] : issue.path[1];
    throw new Error(`${file}: invalid ${String(field ?? 'record')} at ${String(issue.path[0] ?? 'root')}`);
  }

  const ids = new Set<string>();
  for (const [index, item] of result.data.entries()) {
    if (ids.has(item.id)) throw new Error(`${file}: duplicate id at ${index}`);
    ids.add(item.id);
  }
  return result.data;
}

export function readFacts(file = publicFile) {
  let input: unknown;
  try {
    input = JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    throw new Error(`${file}: missing or unreadable JSON`);
  }
  return parseFacts(input, file);
}
