import { z } from 'zod';
import {
  parseRecords, professionalFact, projectLink, readJson, selectPublicFacts, validateProfessionalFact,
  type PublicFact,
} from '../../src/content-data/facts';

const privateFile = 'private/cv.json';
const clearance = { cvCleared: z.boolean().optional(), links: z.array(projectLink).optional() };
const standalone = professionalFact.extend(clearance).superRefine(validateProfessionalFact);
const addition = professionalFact.pick({ id: true, text: true }).extend({
  kind: z.literal('addition'),
  ...clearance,
});
const privateRecord = z.discriminatedUnion('kind', [standalone, addition]);

type PrivateRecord = z.infer<typeof privateRecord>;
type CvFact = PublicFact | z.infer<typeof standalone>;
type Addition = z.infer<typeof addition>;

export function parseCvFacts(input: unknown, publicFacts: PublicFact[]) {
  const records = parseRecords(privateRecord, input, privateFile);
  const publicById = new Map(publicFacts.map(fact => [fact.id, fact]));
  for (const [index, record] of records.entries()) {
    const parent = publicById.get(record.id);
    if (record.kind === 'addition') {
      if (!parent) throw new Error(privateFile + ': invalid id at record ' + index + ' (unmatched addition)');
      if (record.links !== undefined && parent.kind !== 'project') {
        throw new Error(privateFile + ': invalid links at record ' + index + ' (parent is not a project)');
      }
    } else if (parent) {
      throw new Error(privateFile + ': duplicate id at record ' + index);
    }
  }
  return records;
}

export function readCvFacts(publicFacts: PublicFact[]) {
  return parseCvFacts(readJson(privateFile), publicFacts);
}

function clearedLinks<T extends PrivateRecord>(record: T) {
  return { ...record, links: record.links?.filter(link => link.cvCleared === true) };
}

export function selectCvFacts(publicFacts: PublicFact[], privateFacts: PrivateRecord[]) {
  const extras = new Map<string, Addition>();
  const standaloneFacts: CvFact[] = [];
  for (const record of privateFacts) {
    if (record.cvCleared !== true) continue;
    if (record.kind === 'addition') extras.set(record.id, clearedLinks(record));
    else standaloneFacts.push(clearedLinks(record));
  }

  return [...selectPublicFacts(publicFacts, 'cvCleared'), ...standaloneFacts]
    .map(fact => ({ fact, addition: extras.get(fact.id) }));
}
