'use strict';
// Rule tests for doclint: each rule fires on a defect and stays silent on a clean file.
const test = require('node:test');
const assert = require('node:assert');
const { lintCodes, lesson, HEADER } = require('./helpers');

const codesOf = (files, args) => lintCodes(files, args).codes;
const PARTS_OK = 'part_id,name,spec,qty,unit,safety_note,alt_ok\n' +
  'P-001,Fuse,"5 x 20 mm fuse, 1 A",1,pcs,Use the same rating.,yes\n' +
  'P-002,Lamp,24 V DC lamp,4,pcs,Use 24 V DC only.,no\n';

test('a clean lesson has no finding', () => {
  assert.deepStrictEqual(codesOf({ 'lab01/lesson.md': lesson() }, []).filter((c) => c !== 'DOC013'), []);
});

test('DOC001 fires on a missing header key', () => {
  const header = HEADER.replace('Revision: A\n', '');
  assert.ok(codesOf({ 'lesson.md': lesson({ header }) }).includes('DOC001'));
});

test('DOC001 fires on a bad Doc-ID and a bad Hazard-Class', () => {
  const header = HEADER.replace('PLC-01', 'X1').replace('low-voltage-dc', 'mains');
  assert.strictEqual(codesOf({ 'lesson.md': lesson({ header }) }).filter((c) => c === 'DOC001').length, 2);
});

test('DOC001 fires on a header with no end line', () => {
  assert.ok(codesOf({ 'lesson.md': 'Title: x\n## Purpose\nx\n' }).includes('DOC001'));
});

test('DOC002 fires when Status is reviewed without a reviewer', () => {
  const header = HEADER.replace('Status: draft', 'Status: reviewed');
  assert.ok(codesOf({ 'lesson.md': lesson({ header }) }).includes('DOC002'));
});

test('DOC002 stays silent when the review is complete', () => {
  const header = HEADER.replace('Status: draft', 'Status: reviewed')
    .replace('Reviewed-By: ', 'Reviewed-By: A. Person').replace('Reviewed-Date: ', 'Reviewed-Date: 2026-01-02');
  assert.ok(!codesOf({ 'lesson.md': lesson({ header }) }).includes('DOC002'));
});

test('DOC003 fires on a missing section and on a wrong order', () => {
  const missing = lesson().replace('## Concepts\nx\n', '');
  assert.ok(codesOf({ 'lesson.md': missing }).includes('DOC003'));
  const swapped = lesson().replace('## Concepts\nx\n## Wiring\nx\n', '## Wiring\nx\n## Concepts\nx\n');
  assert.ok(codesOf({ 'lesson.md': swapped }).includes('DOC003'));
});

test('DOC004 fires when Safety does not start with WARNING: or CAUTION:', () => {
  assert.ok(codesOf({ 'lesson.md': lesson({ safety: 'Be careful.' }) }).includes('DOC004'));
});

test('DOC004 stays silent for CAUTION: and for a list marker', () => {
  assert.ok(!codesOf({ 'lesson.md': lesson({ safety: '- CAUTION: Protect the fuse.' }) }).includes('DOC004'));
});

test('DOC004 fires on an empty Safety section', () => {
  assert.ok(codesOf({ 'lesson.md': lesson({ safety: '' }) }).includes('DOC004'));
});

test('DOC005 fires when step 1 does not start with Safety:', () => {
  assert.ok(codesOf({ 'lesson.md': lesson({ steps: '1. Push the button.' }) }).includes('DOC005'));
});

test('DOC005 fires when there is no numbered step', () => {
  assert.ok(codesOf({ 'lesson.md': lesson({ steps: 'Push the button.' }) }).includes('DOC005'));
});

test('DOC006 fires on a step number gap', () => {
  const steps = '1. Safety: Read.\n2. Push.\n4. Release.';
  const r = lintCodes({ 'lesson.md': lesson({ steps }) });
  assert.deepStrictEqual(r.report.findings.filter((f) => f.code === 'DOC006').map((f) => f.message), ['step 4 found, step 3 expected']);
});

test('DOC007 fires on a part that is not in parts.csv', () => {
  const r = codesOf({ 'parts.csv': PARTS_OK, 'lesson.md': lesson({ extra: 'Use [P-001] and [P-002] and [P-009].\n' }) });
  assert.deepStrictEqual(r.filter((c) => c === 'DOC007'), ['DOC007']);
});

test('DOC008 is a warning for a part that no document cites', () => {
  const r = lintCodes({ 'parts.csv': PARTS_OK, 'lesson.md': lesson({ extra: 'Use [P-001].\n' }) });
  const f = r.report.findings.find((x) => x.code === 'DOC008');
  assert.strictEqual(f.severity, 'warning');
  assert.strictEqual(f.message, 'part P-002 is not cited in any document');
  assert.strictEqual(r.code, 0);
});

test('DOC008 becomes an error with --strict (exit 1)', () => {
  const r = lintCodes({ 'parts.csv': PARTS_OK, 'lesson.md': lesson({ extra: 'Use [P-001].\n' }) }, ['--strict']);
  assert.strictEqual(r.code, 1);
  assert.strictEqual(r.report.warnings, 0);
});

test('DOC007 and DOC008 stay silent when every part is cited', () => {
  const r = codesOf({ 'parts.csv': PARTS_OK, 'lesson.md': lesson({ extra: 'Use [P-001] and [P-002].\n' }) });
  assert.ok(!r.includes('DOC007') && !r.includes('DOC008'));
});

test('DOC009 fires on a wrong parts header', () => {
  assert.deepStrictEqual(codesOf({ 'parts.csv': 'id,name\nP-001,x\n' }), ['DOC009']);
});

test('DOC009 fires on a duplicate part id, a gap, and a bad qty', () => {
  const csv = 'part_id,name,spec,qty,unit,safety_note,alt_ok\n' +
    'P-001,A,s,1,pcs,n,yes\nP-001,B,s,1,pcs,n,yes\nP-004,C,s,0,pcs,n,yes\n';
  const msgs = lintCodes({ 'parts.csv': csv }).report.findings.map((f) => f.message);
  assert.deepStrictEqual(msgs, ['duplicate part_id P-001', 'gap: P-004 found, P-002 expected', "P-004 qty '0' is not a positive integer"]);
});

test('DOC009 fires on an empty safety note, a bad alt_ok, and a short row', () => {
  const csv = 'part_id,name,spec,qty,unit,safety_note,alt_ok\nP-001,A,s,1,pcs,,maybe\nP-002,B\n';
  const msgs = lintCodes({ 'parts.csv': csv }).report.findings.map((f) => f.message);
  assert.deepStrictEqual(msgs, ['P-001 has an empty safety_note', "P-001 alt_ok 'maybe' is not yes or no", 'row has 2 values, 7 expected']);
});

test('DOC010 fires on a forbidden word outside a WARNING: line', () => {
  assert.ok(codesOf({ 'lesson.md': lesson({ extra: 'Plug it in the wall outlet.\n' }) }).includes('DOC010'));
});

test('DOC010 stays silent inside a WARNING: line', () => {
  assert.ok(!codesOf({ 'lesson.md': lesson({ extra: 'WARNING: Never use the wall outlet.\n' }) }).includes('DOC010'));
});

test('DOC010 fires on a forbidden word in parts.csv', () => {
  const csv = PARTS_OK.replace('Use the same rating.', 'Fit a breaker.');
  assert.ok(codesOf({ 'parts.csv': csv }).includes('DOC010'));
});

test('DOC011 fires on a voltage above 24 V DC in a step', () => {
  const steps = '1. Safety: Read.\n2. Set the supply to 48 V.';
  assert.ok(codesOf({ 'lesson.md': lesson({ steps }) }).includes('DOC011'));
});

test('DOC011 fires on a current above 2 A, not on 500 mA', () => {
  const high = lesson({ steps: '1. Safety: Read.\n2. Use a 3 A fuse.' });
  const low = lesson({ steps: '1. Safety: Read.\n2. Use a 500 mA fuse.' });
  assert.ok(codesOf({ 'lesson.md': high }).includes('DOC011'));
  assert.ok(!codesOf({ 'lesson.md': low }).includes('DOC011'));
});

test('DOC011 fires on a voltage above 24 V in the parts spec', () => {
  assert.ok(codesOf({ 'parts.csv': PARTS_OK.replace('24 V DC lamp', '120 V lamp') }).includes('DOC011'));
});

const WIRING = (voltage) => `${HEADER}\n## Purpose\nx\n## Safety\nWARNING: x\n## Parts and tools\nx\n## Steps\n1. Safety: x\n` +
  `## Check your work\nx\n## If it does not work\nx\n## References\nx\n\n` +
  `| point | type | device | terminal | voltage | sink_or_source |\n|---|---|---|---|---|---|\n` +
  `| I0 | input | button | 1 | ${voltage} | sink |\n`;

test('DOC012 fires on a wiring voltage that is not 24 V DC or 0 V', () => {
  assert.ok(codesOf({ '02-wiring-tables.md': WIRING('12 V DC') }).includes('DOC012'));
});

test('DOC012 stays silent for 24 V DC', () => {
  assert.deepStrictEqual(codesOf({ '02-wiring-tables.md': WIRING('24 V DC') }), []);
});

test('DOC012 fires on wrong table columns', () => {
  assert.ok(codesOf({ '02-wiring-tables.md': WIRING('0 V').replace('terminal', 'pin') }).includes('DOC012'));
});

test('DOC013 fires when a lab folder lacks a file', () => {
  const r = lintCodes({ 'lab05/lesson.md': lesson().replace('lab01', 'lab05') });
  assert.strictEqual(r.codes.filter((c) => c === 'DOC013').length, 4);
});

test('DOC013 fires when the lesson does not name its lab id', () => {
  const r = lintCodes({ 'lab05/lesson.md': lesson().replace('lab01', 'labXX') });
  assert.ok(r.report.findings.some((f) => f.message === "lesson does not name its lab id 'lab05'"));
});

test('DOC013 stays silent for a complete lab folder', () => {
  const files = { 'lab05/lesson.md': lesson().replace('lab01', 'lab05'), 'lab05/exercise.md': '', 'lab05/inputs.csv': '',
    'lab05/expected.csv': '', 'lab05/solution.js': '' };
  assert.ok(!codesOf(files).includes('DOC013'));
});

const EXERCISE = (outputs) => `${HEADER}\n## Goal\nx\n## Inputs and outputs\n| name | role |\n|---|---|\n${outputs}\n` +
  '## Required behavior\nx\n## Hints\nx\n## Expected trace\nx\n';

test('DOC014 fires when exercise outputs differ from expected.csv', () => {
  const files = { 'exercise.md': EXERCISE('| Q0 | lamp |\n| Q1 | lamp |'), 'expected.csv': 'cycle,Q0,Q2\n0,0,0\n' };
  assert.ok(codesOf(files).includes('DOC014'));
});

test('DOC014 stays silent when the outputs match, in any order', () => {
  const files = { 'exercise.md': EXERCISE('| Q1 | lamp |\n| Q0 | lamp |'), 'expected.csv': 'cycle,Q0,Q1\n0,0,0\n' };
  assert.ok(!codesOf(files).includes('DOC014'));
});

test('DOC014 fires when the expected.csv header does not start with cycle', () => {
  const files = { 'exercise.md': EXERCISE('| Q0 | lamp |'), 'expected.csv': 'step,Q0\n0,0\n' };
  assert.ok(codesOf(files).includes('DOC014'));
});

test('DOC015 fires when 00-read-first.md lacks a required line', () => {
  const text = `${HEADER}\n## Purpose\nx\n`;
  assert.deepStrictEqual(codesOf({ '00-read-first.md': text }), ['DOC015', 'DOC015']);
});

test('DOC015 stays silent when both lines are present', () => {
  const text = `${HEADER}\nStatus: not tested by an instructor\nThis kit teaches logic; it is not safety training.\n`;
  assert.deepStrictEqual(codesOf({ '00-read-first.md': text }), []);
});

test('DOC016 is a warning for a claim word without a negation', () => {
  const r = lintCodes({ 'lesson.md': lesson({ extra: 'This kit is certified.\n' }) });
  const f = r.report.findings.find((x) => x.code === 'DOC016');
  assert.strictEqual(f.severity, 'warning');
});

test('DOC016 stays silent when a negation comes before the claim word', () => {
  assert.ok(!codesOf({ 'lesson.md': lesson({ extra: 'This kit is not certified.\n' }) }).includes('DOC016'));
});

test('doclint --json keeps the key order of the original', () => {
  const r = lintCodes({ 'parts.csv': 'bad\n' });
  assert.deepStrictEqual(Object.keys(r.report), ['files', 'errors', 'warnings', 'findings']);
  assert.deepStrictEqual(Object.keys(r.report.findings[0]), ['path', 'line', 'code', 'severity', 'message']);
});
