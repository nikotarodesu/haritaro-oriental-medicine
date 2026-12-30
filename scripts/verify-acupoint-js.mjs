/**
 * Verify the public HARITARO catalog against a pinned Acupoint JS checkout.
 * Read-only: does not import clinical content, modify catalog records, or deploy.
 * Usage: node scripts/verify-acupoint-js.mjs /absolute/path/to/acupoint-js/src/index.js
 */
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const modulePath = process.argv[2];
if (!modulePath || process.argv.length !== 3) {
  console.error('Usage: node scripts/verify-acupoint-js.mjs /path/to/acupoint-js/src/index.js');
  process.exit(2);
}
const {resolveCodes, count} = await import(pathToFileURL(resolve(modulePath)));
const source = readFileSync(new URL('../src/data/acupointLookup.ts', import.meta.url), 'utf8');
const array = source.match(/export const ACUPOINT_LOOKUP = (\[[\s\S]*\]) as const;\s*$/u);
assert.ok(array, 'Unexpected generated catalog format; review the verifier');
const rows = JSON.parse(array[1]).map(({code, name}) => ({code, name}));

assert.equal(rows.length, count, 'Point count differs');
let names = 0;
const resolved = resolveCodes(rows.map(row => row.code));
const codes = new Set();
for (const [i, result] of resolved.entries()) {
  const {code, name} = rows[i];
  assert.equal(result.status, 'match', 'Unknown code: '+code);
  assert.ok(!codes.has(result.point.code), 'Duplicate canonical code: '+result.point.code);
  codes.add(result.point.code);
  assert.equal(result.point.nameJa, name, 'Japanese name mismatch: '+code);
  names++;
}
assert.equal(codes.size, count, 'Catalog coverage differs');
console.log(JSON.stringify({records:rows.length, uniqueCodes:codes.size, matchingJapaneseNames:names, status:'pass'}));
