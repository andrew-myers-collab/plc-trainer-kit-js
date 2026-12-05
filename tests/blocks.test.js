'use strict';
// Rule tests for the simulator rules SIM001 to SIM008 and the lab key points.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { TON, TOF, TP, CTU, CTD, SR, RS, R_TRIG, F_TRIG, NO, NC, block } = require('../src/blocks');
const sim = require('../src/sim');
const { REPO, run, spawnCli, tmpDir, writeFile } = require('./helpers');

const feed = (b, values) => values.map((v) => Number(b.update(v)));
const labRows = (id) => sim.flatRows(sim.runLab(path.join(REPO, 'labs', id)));

test('contacts: NO and NC', () => {
  assert.deepStrictEqual([NO(1), NO(0), NC(1), NC(0)], [true, false, false, true]);
});

test('SIM002 TON: Q rises at ET = PT, the scan of the rise has ET = 0', () => {
  const t = new TON(1500);
  const q = [];
  const et = [];
  for (let i = 0; i < 20; i++) {
    q.push(Number(t.update(i >= 1)));
    et.push(t.ET);
  }
  assert.strictEqual(et[1], 0);
  assert.strictEqual(q.indexOf(1), 16);
  assert.strictEqual(et[16], 1500);
});

test('SIM002 TON: a fall of IN resets ET and Q', () => {
  const t = new TON(300);
  feed(t, [1, 1, 1, 1]);
  assert.strictEqual(t.Q, true);
  t.update(0);
  assert.deepStrictEqual([t.Q, t.ET], [false, 0]);
});

test('SIM003 TOF: Q stays high PT ms after IN falls', () => {
  assert.deepStrictEqual(feed(new TOF(300), [1, 0, 0, 0, 0, 0]), [1, 1, 1, 1, 0, 0]);
});

test('SIM003 TOF: PT = 0 gives no hold time', () => {
  assert.deepStrictEqual(feed(new TOF(0), [1, 0, 0]), [1, 0, 0]);
});

test('SIM004 TP: pulse of PT ms on a rising edge', () => {
  assert.deepStrictEqual(feed(new TP(300), [0, 1, 1, 1, 1, 1, 0]), [0, 1, 1, 1, 0, 0, 0]);
});

test('SIM004 TP: a new edge during the pulse has no effect', () => {
  assert.deepStrictEqual(feed(new TP(500), [1, 0, 1, 0, 1, 0, 0, 0]), [1, 1, 1, 1, 1, 0, 0, 0]);
});

test('SIM005 CTU: counts rising edges, R resets', () => {
  const c = new CTU(2);
  const q = [[1, 0], [1, 0], [0, 0], [1, 0], [0, 0], [1, 1]].map(([cu, r]) => Number(c.update(cu, r)));
  assert.deepStrictEqual(q, [0, 0, 0, 1, 1, 0]);
  assert.strictEqual(c.CV, 0);
});

test('SIM005 CTD: LD loads PV, counts down on edges', () => {
  const c = new CTD(2);
  assert.strictEqual(c.Q, true);
  assert.strictEqual(c.update(0, 1), false);
  assert.strictEqual(c.CV, 2);
  c.update(1, 0);
  assert.strictEqual(c.Q, false);
  c.update(0, 0);
  assert.strictEqual(c.update(1, 0), true);
  assert.strictEqual(c.CV, 0);
});

test('SIM006 SR: set priority', () => {
  assert.strictEqual(new SR().update(1, 1), true);
});

test('SIM006 RS: reset priority', () => {
  assert.strictEqual(new RS().update(1, 1), false);
});

test('SIM006 SR and RS keep Q1 from scan to scan', () => {
  const sr = new SR();
  const rs = new RS();
  assert.deepStrictEqual(feed(sr, [1, 0, 0]).concat(), [1, 1, 1]);
  sr.update(0, 1);
  assert.strictEqual(sr.Q1, false);
  rs.update(1, 0);
  assert.strictEqual(rs.update(0, 0), true);
});

test('SIM007 R_TRIG: first scan gives no edge, then one scan per edge', () => {
  assert.deepStrictEqual(feed(new R_TRIG(), [1, 1, 0, 1, 1]), [0, 0, 0, 1, 0]);
});

test('SIM007 F_TRIG: first scan gives no edge, then one scan per fall', () => {
  assert.deepStrictEqual(feed(new F_TRIG(), [0, 1, 0, 0]), [0, 0, 1, 0]);
});

test('block() makes a block once', () => {
  const state = {};
  assert.strictEqual(block(state, 'a', TON, 100), block(state, 'a', TON, 100));
});

test('SIM008 step: an input other than 0 or 1 stops the run', () => {
  const s = new sim.Simulator(() => ({}));
  assert.throws(() => s.step({ I0: 2 }), /input I0 has value 2; use 0 or 1/);
  assert.throws(() => s.step({ I0: 0.5 }), sim.PlcSimError);
});

test('SIM008 inputs.csv: a gap in cycle stops the run', () => {
  const dir = tmpDir();
  const file = writeFile(dir, 'inputs.csv', 'cycle,I0\n0,0\n2,1\n');
  assert.throws(() => sim.readInputs(file), /cycle 2 found, 1 expected/);
});

test('SIM008 inputs.csv: value 2 is rejected', () => {
  const dir = tmpDir();
  const file = writeFile(dir, 'inputs.csv', 'cycle,I0\n0,2\n');
  assert.throws(() => sim.readInputs(file), /input I0 is 2; use 0 or 1/);
});

test('key point: lab03 seal-in', () => {
  const rows = labRows('lab03');
  assert.strictEqual(rows.length, 12);
  assert.deepStrictEqual(rows.map((r) => r.Q0), [0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1]);
});

test('key point: lab05 Q high at cycle 16', () => {
  const rows = labRows('lab05');
  assert.deepStrictEqual([rows[0].I0, rows[1].I0], [0, 1]);
  assert.deepStrictEqual([rows[15].Q0, rows[16].Q0, rows[16].T1_ET], [0, 1, 1500]);
});

test('key point: lab06 TOF and TP', () => {
  const rows = labRows('lab06');
  assert.deepStrictEqual([7, 14, 15].map((c) => rows[c].Q0), [1, 1, 0]);
  assert.deepStrictEqual(rows.slice(3, 9).map((r) => r.Q1), [1, 1, 1, 1, 1, 0]);
  assert.deepStrictEqual(rows.slice(13, 19).map((r) => r.Q1), [1, 1, 1, 1, 1, 0]);
});

test('key point: lab08 no edge on the first scan', () => {
  const rows = labRows('lab08');
  assert.deepStrictEqual([rows[0].I0, rows[0].Q0], [1, 0]);
  assert.deepStrictEqual([rows[2].Q1, rows[4].Q0, rows[4].Q2], [1, 1, 1]);
});

test('key point: lab09 one lamp at a time', () => {
  const rows = labRows('lab09');
  assert.ok(rows.every((r) => r.Q0 + r.Q1 + r.Q2 === 1));
  assert.deepStrictEqual([rows[22].Q1, rows[23].Q0, rows[44].Q2, rows[55].Q1], [1, 1, 1, 1]);
});

test('key point: lab10 faults', () => {
  const rows = labRows('lab10');
  assert.deepStrictEqual([rows[54].Q1, rows[55].Q1, rows[55].Q3], [0, 1, 0]);
  assert.deepStrictEqual([rows[60].Q1, rows[60].Q3], [0, 1]);
  assert.deepStrictEqual([rows[69].Q1, rows[72].Q1], [1, 1]);
});

test('gen writes expected.csv that equals the committed file', () => {
  const dir = tmpDir();
  // the solution loads ../../src/blocks, so copy src too
  fs.cpSync(path.join(REPO, 'src'), path.join(dir, 'src'), { recursive: true });
  const lab = path.join(dir, 'labs', 'lab07');
  fs.cpSync(path.join(REPO, 'labs', 'lab07'), lab, { recursive: true });
  const before = fs.readFileSync(path.join(lab, 'expected.csv'), 'utf8');
  fs.writeFileSync(path.join(lab, 'expected.csv'), 'cycle,Q0\n0,0\n');
  assert.strictEqual(sim.writeExpected(lab), 28);
  assert.strictEqual(fs.readFileSync(path.join(lab, 'expected.csv'), 'utf8'), before);
});

test('checklabs fails a lab with a corrupted expected.csv (exit 1)', () => {
  const dir = tmpDir();
  fs.cpSync(path.join(REPO, 'labs', 'lab03'), path.join(dir, 'lab03'), { recursive: true });
  fs.copyFileSync(path.join(REPO, 'samples', 'bad', 'expected-corrupt.csv'), path.join(dir, 'lab03', 'expected.csv'));
  const r = run(['checklabs', dir]);
  assert.strictEqual(r.code, 1);
  assert.match(r.out, /lab03 FAIL/);
  assert.match(r.out, /labs=1 pass=0 fail=1/);
});

test('checklabs fails a lab whose trace differs from expected.csv', () => {
  const dir = tmpDir();
  fs.cpSync(path.join(REPO, 'labs', 'lab03'), path.join(dir, 'lab03'), { recursive: true });
  const exp = path.join(dir, 'lab03', 'expected.csv');
  fs.writeFileSync(exp, fs.readFileSync(exp, 'utf8').replace('\n6,0,0', '\n6,1,1'));
  const r = run(['checklabs', dir]);
  assert.strictEqual(r.code, 1);
  assert.match(r.out, /lab03 FAIL first difference at cycle 6: Q0 expected 1, got 0/);
});

test('run lab03 as a child process prints 12 rows', () => {
  const r = spawnCli(['run', 'lab03', '--solution']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.out.split('\n').filter((l) => /^\s*\d/.test(l)).length, 12);
});
