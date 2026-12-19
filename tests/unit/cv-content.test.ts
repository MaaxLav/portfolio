import { expect, test } from 'vitest';
import { parsePublicFacts } from '../../src/content-data/facts';
import { parseCvFacts, selectCvFacts } from '../../tools/cv/content';

const shared = parsePublicFacts([
  { id: 'project', kind: 'project', text: 'Public project', publicCleared: true, cvCleared: true },
  { id: 'only-public', kind: 'experience', text: 'Public job', publicCleared: true },
  { id: 'skill', kind: 'skill', text: 'Shared skill', publicCleared: true, cvCleared: true },
]);
const link = { kind: 'demo', url: 'https://example.test/cv-demo', cvCleared: true };
const addition = { id: 'project', kind: 'addition', text: 'Private addition', cvCleared: true };

test('joins private additions and selects standalone facts with independent CV clearance', () => {
  const inputs = parseCvFacts([
    { ...addition, links: [link, { ...link, cvCleared: false }, { kind: 'repository', url: 'https://example.test/held' }] },
    { id: 'only-public', kind: 'addition', text: 'Held by parent', cvCleared: true },
    { id: 'standalone', kind: 'experience', text: 'Private standalone', focus: ['teaching'], cvCleared: true },
    { id: 'false-approval', kind: 'skill', text: 'False clearance', cvCleared: false },
    { id: 'missing-approval', kind: 'skill', text: 'Missing clearance' },
  ], shared);
  const selected = selectCvFacts(shared, inputs);
  expect(selected.map(item => item.fact.id)).toEqual(['project', 'skill', 'standalone']);
  expect(selected[0].addition?.text).toBe('Private addition');
  expect(selected[0].addition?.links).toEqual([link]);
  expect(selected[1].addition).toBeUndefined();
});

test.each([
  [[{ ...addition, id: 'dangling' }], 'id'],
  [[addition, addition], 'id'],
  [[{ ...addition, id: 'skill', links: [link] }], 'links'],
  [[{ ...addition, kind: 'skill' }], 'id'],
  [[{ ...addition, publicCleared: true }], 'publicCleared'],
  [[{ ...addition, links: [{ ...link, url: 'https://secret@example.test/cv' }] }], 'links.0.url'],
] as const)('rejects invalid private material before selecting any data', (input, field) => {
  const parse = () => parseCvFacts(input, shared);
  expect(parse).toThrow(/^private\/cv\.json:/);
  expect(parse).toThrow(field);
  expect(parse).not.toThrow(/Private addition|secret@example|dangling/);
});
