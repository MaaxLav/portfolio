import { readFileSync } from 'node:fs';
import { z } from 'zod';

const publicFile = 'content/public/facts.json';
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = z.string().trim().min(1);
const legacyFact = z.strictObject({ id, text });

const httpsUrl = z.url({ protocol: /^https$/ }).refine(value => {
  const url = new URL(value);
  return /^https:\/\//i.test(value) && !url.username && !url.password;
});
const email = z.email();
const linkedin = httpsUrl.refine(value => {
  const { hostname } = new URL(value);
  return hostname === 'linkedin.com' || hostname === 'www.linkedin.com';
});

export const professionalFact = z.strictObject({
  id,
  kind: z.enum(['intro', 'experience', 'project', 'skill', 'education', 'certificate', 'email', 'linkedin']),
  text,
  focus: z.array(z.enum(['frontend', 'full-stack', 'teaching']))
    .refine(values => new Set(values).size === values.length)
    .optional(),
});

export const projectLink = z.strictObject({
  kind: z.enum(['demo', 'repository']),
  url: httpsUrl,
  cvCleared: z.boolean().optional(),
});

const publicProjectLink = projectLink.extend({ publicCleared: z.boolean().optional() });
const publicFact = professionalFact.extend({
  links: z.array(publicProjectLink).optional(),
  publicCleared: z.boolean().optional(),
  cvCleared: z.boolean().optional(),
}).superRefine(validateProfessionalFact);

export type PublicFact = z.infer<typeof publicFact>;

export function validateProfessionalFact(
  record: z.infer<typeof professionalFact> & { links?: unknown[] },
  context: z.RefinementCtx,
) {
  if ((record.kind === 'email' && !email.safeParse(record.text).success) ||
      (record.kind === 'linkedin' && !linkedin.safeParse(record.text).success)) {
    context.addIssue({ code: 'custom', path: ['text'], message: 'Invalid contact destination' });
  }
  if (record.kind !== 'project' && record.links !== undefined) {
    context.addIssue({ code: 'custom', path: ['links'], message: 'Only projects can have links' });
  }
}

export function parseRecords<T extends { id: string }>(schema: z.ZodType<T>, input: unknown, file: string) {
  const result = z.array(schema).safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    const [index, ...path] = issue.path;
    if (issue.code === 'unrecognized_keys') path.push(issue.keys[0]);
    const field = path.map(String).join('.') || 'record';
    throw new Error(file + ': invalid ' + field + ' at record ' + String(index ?? 'root'));
  }

  const ids = new Set<string>();
  for (const [index, item] of result.data.entries()) {
    if (ids.has(item.id)) throw new Error(file + ': duplicate id at record ' + index);
    ids.add(item.id);
  }
  return result.data;
}

export function readJson(file: string): unknown {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    throw new Error(file + ': missing or unreadable JSON');
  }
}

export function parsePublicFacts(input: unknown) {
  return parseRecords(publicFact, input, publicFile);
}

export function readPublicFacts() {
  return parsePublicFacts(readJson(publicFile));
}

export function selectPublicFacts(facts: PublicFact[], clearance: 'publicCleared' | 'cvCleared') {
  return facts.filter(fact => fact[clearance] === true).map(fact => ({
    ...fact,
    links: fact.links?.filter(link => link[clearance] === true),
  }));
}

export function parseFacts(input: unknown, file = publicFile) {
  return parseRecords(legacyFact, input, file);
}

export function readFacts(file = publicFile) {
  return parseFacts(readJson(file), file);
}
