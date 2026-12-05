'use strict';
// Input tests (missing file, empty file, bad value, wrong option) and the demo.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { REPO, run, spawnCli, tmpDir, writeFile } = require('./helpers');

const EXPECTED = 'labs/lab03/expected.csv';

test('checklabs: too many arguments gives exit 2', () => {
  assert.strictEqual(run(['checklabs', 'a', 'b']).code, 2);
});

test('checklabs: an option gives exit 2', () => {
  assert.strictEqual(run(['checklabs', '--x']).code, 2);
});

test('checklabs: a missing folder gives exit 2', () => {
  assert.strictEqual(run(['checklabs', 'no-such-folder']).code, 2);
});

test('checklabs: a folder without labNN gives exit 2', () => {
  assert.strictEqual(run(['checklabs', tmpDir()]).code, 2);
});

test('compare: wrong argument count gives exit 2', () => {
  assert.strictEqual(run(['compare', 'a']).code, 2);
});

test('compare: a missing file gives exit 2', () => {
  assert.strictEqual(run(['compare', EXPECTED, 'no-such-file.csv']).code, 2);
});

test('compare: an empty file gives exit 2', () => {
  const file = writeFile(tmpDir(), 'empty.csv', '');
  const r = run(['compare', EXPECTED, file]);
  assert.strictEqual(r.code, 2);
  assert.match(r.err, /file is empty/);
});

test('compare: a bad value gives exit 2', () => {
  const file = writeFile(tmpDir(), 'bad.csv', 'cycle,I0\n0,x\n');
  const r = run(['compare', EXPECTED, file]);
  assert.strictEqual(r.code, 2);
  assert.match(r.err, /value 'x' is not an integer/);
});

test('compare: a header without cycle gives exit 2', () => {
  const file = writeFile(tmpDir(), 'bad.csv', 'step,I0\n0,1\n');
  assert.match(run(['compare', EXPECTED, file]).err, /header must start with 'cycle'/);
});

test('compare: a duplicate column gives exit 2', () => {
  const file = writeFile(tmpDir(), 'bad.csv', 'cycle,I0,I0\n0,1,1\n');
  assert.match(run(['compare', EXPECTED, file]).err, /duplicate column/);
});

test('compare: a trace without the expected column is a difference (exit 1)', () => {
  const file = writeFile(tmpDir(), 'trace.csv', 'cycle,Q3\n0,0\n');
  const r = run(['compare', EXPECTED, file]);
  assert.strictEqual(r.code, 1);
  assert.match(r.out, /trace has no column Q0/);
});

test('compare: a longer trace is a difference (exit 1)', () => {
  const good = fs.readFileSync(path.join(REPO, 'samples', 'trace', 'lab03-good.csv'), 'utf8').split('\r\n').join('\n');
  const file = writeFile(tmpDir(), 'trace.csv', `${good}12,0,0,1,1\n13,0,0,1,1\n`);
  assert.match(run(['compare', EXPECTED, file]).out, /trace has 14 cycles, expected 12/);
});

test('compare: a file with no data rows gives exit 2', () => {
  const file = writeFile(tmpDir(), 'trace.csv', 'cycle,Q0\n');
  assert.match(run(['compare', EXPECTED, file]).err, /no data rows/);
});

test('compare: a short row gives exit 2', () => {
  const file = writeFile(tmpDir(), 'trace.csv', 'cycle,Q0,Q3\n0,0\n');
  assert.match(run(['compare', EXPECTED, file]).err, /expected 3 values, found 2/);
});

test('run: an unknown lab gives exit 1', () => {
  const r = run(['run', 'lab99']);
  assert.strictEqual(r.code, 1);
  assert.match(r.err, /lab not found/);
});

test('run: a wrong option gives exit 2', () => {
  assert.strictEqual(run(['run', 'lab03', '--bogus']).code, 2);
});

test('run: no lab id gives exit 2', () => {
  assert.strictEqual(run(['run']).code, 2);
});

test('gen: an unknown lab gives exit 1', () => {
  assert.strictEqual(run(['gen', 'lab99']).code, 1);
});

test('doclint: no path gives exit 2', () => {
  assert.strictEqual(run(['doclint']).code, 2);
});

test('doclint: a missing path gives exit 2', () => {
  assert.strictEqual(run(['doclint', 'no-such-path']).code, 2);
});

test('doclint: an unknown option gives exit 2', () => {
  assert.strictEqual(run(['doclint', '--bogus', 'docs']).code, 2);
});

test('no command gives exit 2; an unknown command gives exit 2', () => {
  assert.strictEqual(run([]).code, 2);
  assert.strictEqual(run(['nope']).code, 2);
});

test('--help gives exit 0', () => {
  assert.strictEqual(run(['--help']).code, 0);
});

test('demo exits 0 and prints the summary lines', () => {
  const r = spawnCli(['demo']);
  assert.strictEqual(r.code, 0, r.err);
  assert.match(r.out, /labs=10 pass=10 fail=0/);
  assert.match(r.out, /files=26 errors=0 warnings=0/);
  assert.match(r.out, /lab03 lesson: Seal-in start\/stop \(reference solution, scan 100 ms\)/);
});

test('demo with an argument gives exit 2', () => {
  assert.strictEqual(run(['demo', 'x']).code, 2);
});
