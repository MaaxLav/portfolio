import { expect, test } from 'vitest';
import * as facts from '../../src/content-data/facts';

test('the skeleton supports empty legacy content', () => {
  expect(facts.parseFacts([])).toEqual([]);
});

const legacy = { id: 'sample', text: 'Example' };

test.each([
  [[{ text: 'Example' }], /invalid id/],
  [[{ ...legacy, id: ' ' }], /invalid id/],
  [[legacy, legacy], /duplicate id/],
  [[{ ...legacy, text: '' }], /invalid text/],
  [[{ ...legacy, secret: 'sensitive' }], /invalid secret/],
] as const)('rejects malformed legacy records without logging values', (records, message) => {
  expect(() => facts.parseFacts(records)).toThrow(message);
  expect(() => facts.parseFacts(records)).not.toThrow(/sensitive|Example/);
});

const project = { id: 'sample-project', kind: 'project', text: '  Example project  ', focus: ['frontend'] };
const demo = { kind: 'demo', url: 'https://example.test/demo' };

test('only explicit record and link clearance permits each output', () => {
  expect(facts.parsePublicFacts, 'typed public parser').toBeTypeOf('function');
  const records = facts.parsePublicFacts([
    { ...project, publicCleared: true, cvCleared: true, links: [
      { ...demo, publicCleared: true, cvCleared: false },
      { kind: 'repository', url: 'https://example.test/source', publicCleared: false, cvCleared: true },
      { ...demo, url: 'https://example.test/hold' },
    ] },
    { id: 'public-only', kind: 'skill', text: 'Public skill', publicCleared: true },
    { id: 'held', kind: 'education', text: 'Held education', publicCleared: false },
    { id: 'unreviewed', kind: 'certificate', text: 'Unreviewed certificate' },
  ]);

  const [publicProject, publicSkill] = facts.selectPublicFacts(records, 'publicCleared');
  const [cvProject, ...otherCvFacts] = facts.selectPublicFacts(records, 'cvCleared');
  expect(publicProject).toMatchObject({ text: 'Example project', links: [{ url: demo.url }] });
  expect(publicProject.links).toHaveLength(1);
  expect(publicSkill.id).toBe('public-only');
  expect(cvProject.links?.map(link => link.url)).toEqual(['https://example.test/source']);
  expect(otherCvFacts).toEqual([]);
  expect(records[0].links).toHaveLength(3);
  expect(facts.parsePublicFacts([])).toEqual([]);
});

test('accepts independently cleared professional destinations', () => {
  expect(facts.parsePublicFacts([
    { id: 'email', kind: 'email', text: 'owner@example.test', publicCleared: true },
    { id: 'profile', kind: 'linkedin', text: 'https://www.linkedin.com/in/synthetic', cvCleared: true },
  ])).toHaveLength(2);
});

test.each([
  [[{ ...project, kind: 'invalid' }], 'kind'],
  [[{ ...project, id: 'Invalid ID' }], 'id'],
  [[project, project], 'id'],
  [[{ ...project, text: '  ' }], 'text'],
  [[{ ...project, kind: 'email', text: 'hidden@example.test?subject=secret' }], 'text'],
  [[{ ...project, kind: 'linkedin', text: 'https://linkedin.com.example.test/private' }], 'text'],
  [[{ ...project, cvCleared: 'true' }], 'cvCleared'],
  [[{ ...project, focus: ['teaching', 'teaching'] }], 'focus'],
  [[{ ...project, kind: 'intro', links: [demo] }], 'links'],
  [[{ ...project, links: [{ ...demo, hidden: 'private-value' }] }], 'links.0.hidden'],
  [[{ ...project, links: [{ ...demo, url: 'https://secret:credential@example.test' }] }], 'links.0.url'],
] as const)('reports invalid typed records without logging values', (records, field) => {
  const parse = () => facts.parsePublicFacts(records);
  expect(parse).toThrow(/^content\/public\/facts\.json:/);
  expect(parse).toThrow(field);
  expect(parse).not.toThrow(/Example project|hidden@example|secret|credential|private-value/);
});
