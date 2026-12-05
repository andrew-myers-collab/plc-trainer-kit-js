'use strict';
// Golden tests: the output of the port equals the output of the original.
const test = require('node:test');
const assert = require('node:assert');
const { norm, readGolden, run, spawnCli } = require('./helpers');

const LABS = Array.from({ length: 10 }, (_, i) => `lab${String(i + 1).padStart(2, '0')}`);

for (const lab of LABS) {
  test(`golden trace CSV of ${lab} equals the original`, () => {
    const r = run(['run', lab, '--solution', '--csv']);
    assert.strictEqual(r.code, 0);
    assert.strictEqual(r.out, readGolden(`trace-${lab}.csv`));
  });
}

test('golden table of lab03 reference solution', () => {
  const r = run(['run', 'lab03', '--solution']);
  assert.strictEqual(r.out, readGolden('table-lab03-solution.txt'));
});

test('golden table of lab05 expected trace', () => {
  const r = run(['run', 'lab05']);
  assert.strictEqual(r.out, readGolden('table-lab05-expected.txt'));
});

test('golden checklabs output and exit 0', () => {
  const r = run(['checklabs']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.out, readGolden('checklabs.txt'));
});

test('golden doclint JSON, clean case', () => {
  const r = spawnCli(['doclint', '--json', 'docs', 'labs', 'parts']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.out, readGolden('doclint-clean.json'));
});

test('golden doclint --strict on the clean case', () => {
  const r = spawnCli(['doclint', '--strict', 'docs', 'labs', 'parts']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.out, readGolden('doclint-clean-strict.txt'));
});

test('golden doclint JSON, planted defects (exit 1)', () => {
  const r = spawnCli(['doclint', '--json', 'samples/bad']);
  assert.strictEqual(r.code, 1);
  const fixPaths = (rep) => ({ ...rep, findings: rep.findings.map((f) => ({ ...f, path: norm(f.path) })) });
  assert.deepStrictEqual(fixPaths(JSON.parse(r.raw)), JSON.parse(readGolden('doclint-bad.json')));
});

test('golden doclint text, planted defects (exit 1)', () => {
  const r = spawnCli(['doclint', 'samples/bad']);
  assert.strictEqual(r.code, 1);
  assert.strictEqual(r.out, readGolden('doclint-bad.txt'));
});

const COMPARE_CASES = [
  ['good', 'lab03-good', 0],
  ['diff', 'lab03-diff', 1],
  ['short', 'lab03-short', 1],
  ['gap', 'lab03-gap', 2],
];
for (const [name, file, code] of COMPARE_CASES) {
  test(`golden compare, edge case ${name} (exit ${code})`, () => {
    const r = spawnCli(['compare', 'labs/lab03/expected.csv', `samples/trace/${file}.csv`]);
    assert.strictEqual(r.code, code);
    assert.strictEqual(r.out + r.err, readGolden(`compare-${name}.txt`));
  });
}

test('golden compare, corrupt expected file (exit 2)', () => {
  const r = spawnCli(['compare', 'labs/lab03/expected.csv', 'samples/bad/expected-corrupt.csv']);
  assert.strictEqual(r.code, 2);
  assert.strictEqual(r.err, readGolden('compare-corrupt.txt'));
});
