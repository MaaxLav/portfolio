import { expect, test } from 'vitest';
import { parseFacts } from '../../src/content-data/facts';

test('the skeleton supports empty public content', () => {
  expect(parseFacts([])).toEqual([]);
});

const valid = { id: 'sample', text: 'Example' };

test.each([
  [[{ text: 'Example' }], 'invalid id'],
  [[{ ...valid, id: ' ' }], 'invalid id'],
  [[valid, valid], 'duplicate id'],
  [[{ ...valid, text: '' }], 'invalid text'],
  [[{ ...valid, secret: 'sensitive' }], 'invalid secret'],
] as const)('rejects malformed records without logging values', (records, message) => {
  expect(() => parseFacts(records)).toThrow(new RegExp(`^content/public/facts.json: .*${message}`));
  expect(() => parseFacts(records)).not.toThrow(/sensitive|Example/);
});
