'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { parseCsv } = require('./csv');
const { SCAN_MS } = require('./blocks');

const REPO_DIR = path.dirname(__dirname);
const LABS_DIR = path.join(REPO_DIR, 'labs');

// A bad input file, a bad value, or a bad trace.
class PlcSimError extends Error {
  constructor(message) {
    super(message);
    this.name = 'PlcSimError';
  }
}

const toInt = (v) => (typeof v === 'boolean' ? Number(v) : Math.trunc(Number(v)));

// SIM001 and SIM008: run one scan function, one scan at a time.
class Simulator {
  constructor(scanFn) {
    this.scanFn = scanFn;
    this.state = {};
  }
  step(inputs) {
    const image = {};
    for (const [name, value] of Object.entries(inputs)) {
      const ok = typeof value === 'boolean' || (Number.isInteger(value) && (value === 0 || value === 1));
      if (!ok) throw new PlcSimError(`input ${name} has value ${JSON.stringify(value)}; use 0 or 1`);
      image[name] = toInt(value);
    }
    const result = this.scanFn(this.state, image);
    const outputs = {};
    for (const [k, v] of Object.entries(result)) outputs[k] = toInt(v);
    return outputs;
  }
}

function readText(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new PlcSimError(`${file}: cannot read file (${e.code || e.message})`);
  }
}

// Read a CSV of integers whose first column is 'cycle'. The cycles must be 0, 1, 2 ...
function readIntCsv(file) {
  const records = parseCsv(readText(file));
  if (records.length === 0) throw new PlcSimError(`${file}: file is empty`);
  const header = records[0].map((h) => h.trim());
  if (header.length === 0 || header[0] !== 'cycle' || header.length < 2) {
    throw new PlcSimError(`${file}: header must start with 'cycle' and name at least one column`);
  }
  if (new Set(header).size !== header.length) throw new PlcSimError(`${file}: duplicate column in header`);
  const rows = [];
  records.slice(1).forEach((raw, idx) => {
    const lineno = idx + 2;
    if (raw.length === 0 || raw.every((c) => c.trim() === '')) return;
    if (raw.length !== header.length) {
      throw new PlcSimError(`${file}:${lineno}: expected ${header.length} values, found ${raw.length}`);
    }
    const row = {};
    header.forEach((name, i) => {
      const cell = raw[i].trim();
      if (!/^-?\d+$/.test(cell)) {
        throw new PlcSimError(`${file}:${lineno}: ${name} value '${cell}' is not an integer`);
      }
      row[name] = Number(cell) + 0; // + 0 turns -0 into 0
    });
    if (row.cycle !== rows.length) {
      throw new PlcSimError(`${file}:${lineno}: cycle ${row.cycle} found, ${rows.length} expected (gap or bad order)`);
    }
    rows.push(row);
  });
  if (rows.length === 0) throw new PlcSimError(`${file}: no data rows`);
  return { header, rows };
}

// Read inputs.csv. Every value other than cycle must be 0 or 1.
function readInputs(file) {
  const { header, rows } = readIntCsv(file);
  rows.forEach((row, i) => {
    for (const name of header.slice(1)) {
      if (row[name] !== 0 && row[name] !== 1) {
        throw new PlcSimError(`${file}: cycle ${i}: input ${name} is ${row[name]}; use 0 or 1`);
      }
    }
  });
  return { header, rows };
}

function labPath(labId, labsDir = LABS_DIR) {
  const dir = path.join(labsDir, labId);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) throw new PlcSimError(`lab not found: ${dir}`);
  return dir;
}

// Load labs/<id>/solution.js and return its scan function.
function loadSolution(labDir) {
  const file = path.resolve(labDir, 'solution.js');
  if (!fs.existsSync(file)) throw new PlcSimError(`${file}: no reference solution`);
  return require(file).scan;
}

function runRows(scanFn, header, rows) {
  const sim = new Simulator(scanFn);
  return rows.map((row) => {
    const inputs = {};
    for (const name of header.slice(1)) inputs[name] = row[name];
    return { cycle: row.cycle, inputs, outputs: sim.step(inputs) };
  });
}

function runLab(labDir) {
  const { header, rows } = readInputs(path.join(labDir, 'inputs.csv'));
  return runRows(loadSolution(labDir), header, rows);
}

const traceColumns = (trace) => ['cycle', ...Object.keys(trace[0].inputs), ...Object.keys(trace[0].outputs)];
const flatRows = (trace) => trace.map((t) => ({ cycle: t.cycle, ...t.inputs, ...t.outputs }));

function traceToCsv(trace) {
  const cols = traceColumns(trace);
  const lines = [cols.join(',')];
  for (const row of flatRows(trace)) lines.push(cols.map((c) => row[c]).join(','));
  return lines.join('\n') + '\n';
}

// Fixed-width trace table: cycle | inputs | outputs.
function formatTable(trace, title = '') {
  const ins = Object.keys(trace[0].inputs);
  const outs = Object.keys(trace[0].outputs);
  const width = {};
  for (const c of [...ins, ...outs]) width[c] = Math.max(c.length, 1);
  for (const t of trace) for (const c of outs) width[c] = Math.max(width[c], String(t.outputs[c]).length);
  const cells = (names, values) => names.map((n) => String(values[n]).padStart(width[n])).join(' ');
  const head = `cycle | ${ins.map((n) => n.padStart(width[n])).join(' ')} | ${outs.map((n) => n.padStart(width[n])).join(' ')}`;
  const lines = title ? [title] : [];
  lines.push(head, '-'.repeat(head.length));
  for (const t of trace) {
    lines.push(`${String(t.cycle).padStart(5)} | ${cells(ins, t.inputs)} | ${cells(outs, t.outputs)}`);
  }
  return lines.join('\n');
}

// Compare rows on the expected columns. Return null when they agree, else a text.
function firstDifference(expectedCols, expectedRows, actualRows) {
  if (actualRows.length > 0) {
    const missing = expectedCols.filter((c) => !(c in actualRows[0]));
    if (missing.length > 0) return `trace has no column ${missing.join(', ')}`;
  }
  for (let i = 0; i < expectedRows.length; i++) {
    const exp = expectedRows[i];
    if (i >= actualRows.length) {
      return `first difference at cycle ${exp.cycle}: trace ends after ${actualRows.length} cycles`;
    }
    for (const c of expectedCols) {
      if (exp[c] !== actualRows[i][c]) {
        return `first difference at cycle ${exp.cycle}: ${c} expected ${exp[c]}, got ${actualRows[i][c]}`;
      }
    }
  }
  if (actualRows.length > expectedRows.length) {
    return `first difference at cycle ${expectedRows.length}: trace has ${actualRows.length} cycles, expected ${expectedRows.length}`;
  }
  return null;
}

function labTitle(labDir) {
  try {
    for (const line of fs.readFileSync(path.join(labDir, 'lesson.md'), 'utf8').split(/\r\n|\n|\r/)) {
      if (line.startsWith('Title:')) return line.slice(line.indexOf(':') + 1).trim();
      if (line.trim() === '---') break;
    }
  } catch (e) {
    // no lesson file: no title
  }
  return '';
}

// Join inputs.csv and expected.csv into one trace (no solution run).
function expectedTrace(labDir) {
  const { header, rows } = readInputs(path.join(labDir, 'inputs.csv'));
  const exp = readIntCsv(path.join(labDir, 'expected.csv'));
  if (exp.rows.length !== rows.length) throw new PlcSimError('inputs.csv and expected.csv have a different number of cycles');
  return rows.map((r, i) => ({
    cycle: r.cycle,
    inputs: Object.fromEntries(header.slice(1).map((n) => [n, r[n]])),
    outputs: Object.fromEntries(exp.header.slice(1).map((n) => [n, exp.rows[i][n]])),
  }));
}

// Run the reference solution and write expected.csv (outputs only).
function writeExpected(labDir) {
  const trace = runLab(labDir);
  const outs = Object.keys(trace[0].outputs);
  const lines = [['cycle', ...outs].join(',')];
  for (const t of trace) lines.push([t.cycle, ...outs.map((c) => t.outputs[c])].join(','));
  fs.writeFileSync(path.join(labDir, 'expected.csv'), lines.join('\n') + '\n');
  return trace.length;
}

module.exports = {
  SCAN_MS, LABS_DIR, REPO_DIR, PlcSimError, Simulator, readIntCsv, readInputs, labPath, loadSolution,
  runRows, runLab, traceColumns, flatRows, traceToCsv, formatTable, firstDifference, labTitle,
  expectedTrace, writeExpected,
};
