'use strict';
// doclint: check the trainer docs, labs, and parts list (rules DOC001 to DOC016).
// Exit 0: no errors. Exit 1: one or more errors. Exit 2: usage.
// Warnings (DOC008, DOC016) do not change the exit code, except with --strict.
const fs = require('node:fs');
const path = require('node:path');
const { parseCsv } = require('./csv');

const HEADER_KEYS = ['Title', 'Doc-ID', 'Revision', 'Status', 'Hazard-Class', 'Reviewed-By', 'Reviewed-Date'];
const LESSON_SECTIONS = ['Purpose', 'Safety', 'Concepts', 'Wiring', 'Steps', 'Check your work',
  'If it does not work', 'References'];
const EXERCISE_SECTIONS = ['Goal', 'Inputs and outputs', 'Required behavior', 'Hints', 'Expected trace'];
const BUILD_SECTIONS = ['Purpose', 'Safety', 'Parts and tools', 'Steps', 'Check your work',
  'If it does not work', 'References'];
const PARTS_HEADER = ['part_id', 'name', 'spec', 'qty', 'unit', 'safety_note', 'alt_ok'];
const WIRING_COLUMNS = ['point', 'type', 'device', 'terminal', 'voltage', 'sink_or_source'];
const WIRING_VOLTAGES = new Set(['24 V DC', '0 V']);
const LAB_FILES = ['lesson.md', 'exercise.md', 'inputs.csv', 'expected.csv', 'solution.js'];
const READ_FIRST_LINES = ['Status: not tested by an instructor',
  'This kit teaches logic; it is not safety training.'];

const FORBIDDEN = /\b(mains|120\s?V|230\s?V|240\s?V|wall outlet|breakers?|contactors?|backfeed\w*)\b/i;
const CLAIM = /\b(certified|compliant|approved)\b/gi;
const NEGATION = /\b(not|no|never|nor|without)\b/i;
const PART_REF = /\[(P-\d{3})\]/g;
const VOLTAGE = /(\d+(?:\.\d+)?)\s*(kV|V)\b/g;
const CURRENT = /(\d+(?:\.\d+)?)\s*(mA|A)\b/g;
const STEP = /^(\d+)\.\s+(.*)$/;
const WARNING_RULES = new Set(['DOC008', 'DOC016']);

// ---- helpers ---------------------------------------------------------------

// Split text into lines. A final line end does not make an empty last line.
function splitLines(text) {
  const lines = text.split(/\r\n|\n|\r/);
  if (lines.length && lines[lines.length - 1] === '') lines.pop();
  return lines;
}

const stripMarker = (text) => text.replace(/^\s*(?:[-*>]\s*)*/, '');
const isWarningLine = (text) => stripMarker(text).startsWith('WARNING:');
const splitRow = (text) => text.trim().replace(/^\|+|\|+$/g, '').split('|').map((c) => c.trim());
const readLines = (file) => splitLines(fs.readFileSync(file, 'utf8'));
const sameList = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const pad3 = (n) => String(n).padStart(3, '0');

// Return the '## ' sections with their {line number, text} lines. Skip code fences.
function parseSections(lines, start) {
  const sections = [];
  let fence = false;
  for (let i = start; i < lines.length; i++) {
    const text = lines[i];
    if (text.trim().startsWith('```')) {
      fence = !fence;
    } else if (fence) {
      continue;
    } else if (text.startsWith('## ')) {
      sections.push({ name: text.slice(3).trim(), line: i + 1, lines: [] });
    } else if (sections.length) {
      sections[sections.length - 1].lines.push({ n: i + 1, text });
    }
  }
  return sections;
}

// Return each table as { start, rows: [{ n, cells }] }.
function parseTables(lines, start) {
  const tables = [];
  let rows = [];
  for (let i = start; i <= lines.length; i++) {
    const text = i < lines.length ? lines[i] : '';
    if (text.trim().startsWith('|')) {
      rows.push({ n: i + 1, cells: splitRow(text) });
    } else if (rows.length) {
      tables.push({ start: rows[0].n, rows });
      rows = [];
    }
  }
  return tables;
}

// ---- linter ----------------------------------------------------------------

class Linter {
  constructor() {
    this.findings = [];
    this.files = 0;
    this.partIds = new Map(); // part_id -> { path, line }
    this.cited = new Set(); // part ids cited in markdown
    this.refs = []; // { path, line, id }
    this.mdCount = 0;
  }

  add(file, line, code, message) {
    const severity = WARNING_RULES.has(code) ? 'warning' : 'error';
    this.findings.push({ path: file, line, code, severity, message });
  }

  lintPaths(paths) {
    for (const p of paths) {
      if (fs.statSync(p).isDirectory()) this.walk(p);
      else this.lintFile(p);
    }
    this.checkPartRefs();
  }

  // Top-down walk. Folders and files are in sorted order.
  walk(dir) {
    if (/^lab\d\d$/.test(path.basename(dir))) this.checkLabDir(dir);
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const names = (dirs) => entries.filter((e) => e.isDirectory() === dirs).map((e) => e.name).sort();
    for (const name of names(false)) this.lintFile(path.join(dir, name));
    for (const name of names(true)) this.walk(path.join(dir, name));
  }

  lintFile(file) {
    const name = path.basename(file).toLowerCase();
    if (name.endsWith('.md')) {
      this.files += 1;
      this.mdCount += 1;
      this.lintMarkdown(file);
    } else if (name.endsWith('parts.csv')) {
      this.files += 1;
      this.lintParts(file);
    }
  }

  // ---- markdown ----

  lintMarkdown(file) {
    const lines = readLines(file);
    const name = path.basename(file).toLowerCase();
    const bodyStart = this.checkHeader(file, lines);
    const sections = parseSections(lines, bodyStart);

    lines.forEach((line, idx) => {
      const n = idx + 1;
      for (const m of line.matchAll(PART_REF)) {
        this.cited.add(m[1]);
        this.refs.push({ path: file, line: n, id: m[1] });
      }
      if (!isWarningLine(line)) {
        const m = FORBIDDEN.exec(line);
        if (m) this.add(file, n, 'DOC010', `forbidden word '${m[0]}' outside a WARNING: line`);
      }
      for (const m of line.matchAll(CLAIM)) {
        if (!NEGATION.test(line.slice(0, m.index))) {
          this.add(file, n, 'DOC016', `claim word '${m[0]}' without a negation`);
        }
      }
    });

    let required = null;
    if (name.endsWith('lesson.md')) required = LESSON_SECTIONS;
    else if (name.endsWith('exercise.md')) required = EXERCISE_SECTIONS;
    else if (name.includes('build') || name.includes('wiring')) required = BUILD_SECTIONS;
    if (required) this.checkSections(file, sections, required);
    const byName = new Map(sections.map((s) => [s.name, s]));
    if (byName.has('Safety')) this.checkSafety(file, byName.get('Safety'));
    if (byName.has('Steps')) this.checkSteps(file, byName.get('Steps'));
    if (name.includes('wiring')) this.checkWiringTables(file, lines, bodyStart);
    if (name.endsWith('exercise.md')) this.checkExpectedColumns(file, byName.get('Inputs and outputs'));
    if (name === '00-read-first.md') {
      const stripped = new Set(lines.slice(bodyStart).map((l) => l.trim()));
      for (const want of READ_FIRST_LINES) {
        if (!stripped.has(want)) this.add(file, 1, 'DOC015', `missing line '${want}'`);
      }
    }
  }

  // DOC001, DOC002. Return the index of the first body line.
  checkHeader(file, lines) {
    const header = {};
    let end = null;
    for (let i = 0; i < Math.min(20, lines.length); i++) {
      if (lines[i].trim() === '---') {
        end = i;
        break;
      }
      const m = /^([A-Za-z-]+):\s*(.*)$/.exec(lines[i]);
      if (m) header[m[1]] = { value: m[2].trim(), line: i + 1 };
    }
    if (end === null) {
      this.add(file, 1, 'DOC001', "header block is not ended by '---'");
      return 0;
    }
    for (const key of HEADER_KEYS) {
      if (!(key in header)) this.add(file, 1, 'DOC001', `header key '${key}' missing`);
    }
    const docId = header['Doc-ID'];
    if (docId && !/^PLC-\d{2}$/.test(docId.value)) {
      this.add(file, docId.line, 'DOC001', `Doc-ID '${docId.value}' is not PLC-NN`);
    }
    const hz = header['Hazard-Class'];
    if (hz && hz.value !== 'low-voltage-dc') {
      this.add(file, hz.line, 'DOC001', `Hazard-Class '${hz.value}' is not low-voltage-dc`);
    }
    for (const key of ['Title', 'Revision', 'Status']) {
      if (key in header && !header[key].value) this.add(file, header[key].line, 'DOC001', `header key '${key}' is empty`);
    }
    const status = header.Status;
    if (status && status.value.toLowerCase() === 'reviewed') {
      const by = header['Reviewed-By'] ? header['Reviewed-By'].value : '';
      const date = header['Reviewed-Date'] ? header['Reviewed-Date'].value : '';
      if (!by || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        this.add(file, status.line, 'DOC002', 'Status: reviewed needs Reviewed-By and Reviewed-Date (YYYY-MM-DD)');
      }
    }
    return end + 1;
  }

  // DOC003: the required sections are all present, in this order.
  checkSections(file, sections, required) {
    const names = sections.map((s) => s.name);
    const missing = required.filter((r) => !names.includes(r));
    if (missing.length) {
      this.add(file, 1, 'DOC003', `missing section(s): ${missing.join(', ')}`);
      return;
    }
    const order = required.map((r) => names.indexOf(r));
    if (!sameList(order, [...order].sort((a, b) => a - b))) {
      this.add(file, 1, 'DOC003', `sections not in order: ${required.join(', ')}`);
    }
  }

  // DOC004: the first line under Safety starts WARNING: or CAUTION:.
  checkSafety(file, section) {
    for (const { n, text } of section.lines) {
      if (text.trim()) {
        const first = stripMarker(text);
        if (!first.startsWith('WARNING:') && !first.startsWith('CAUTION:')) {
          this.add(file, n, 'DOC004', "first line under Safety must start 'WARNING:' or 'CAUTION:'");
        }
        return;
      }
    }
    this.add(file, section.line, 'DOC004', 'Safety section is empty');
  }

  // DOC005, DOC006, DOC011.
  checkSteps(file, section) {
    const steps = [];
    for (const { n, text } of section.lines) {
      const m = STEP.exec(text);
      if (m) steps.push({ n, num: Number(m[1]), text: m[2] });
    }
    if (steps.length === 0) {
      this.add(file, section.line, 'DOC005', 'Steps section has no numbered step');
      return;
    }
    if (!steps[0].text.startsWith('Safety:')) this.add(file, steps[0].n, 'DOC005', "the first step must start 'Safety:'");
    for (let i = 0; i < steps.length; i++) {
      if (steps[i].num !== i + 1) {
        this.add(file, steps[i].n, 'DOC006', `step ${steps[i].num} found, step ${i + 1} expected`);
        break;
      }
    }
    for (const s of steps) {
      for (const m of s.text.matchAll(VOLTAGE)) {
        if (Number(m[1]) * (m[2] === 'kV' ? 1000 : 1) > 24) this.add(file, s.n, 'DOC011', `voltage ${m[0]} is above 24 V DC`);
      }
      for (const m of s.text.matchAll(CURRENT)) {
        if (Number(m[1]) / (m[2] === 'mA' ? 1000 : 1) > 2) this.add(file, s.n, 'DOC011', `current ${m[0]} is above 2 A`);
      }
    }
  }

  // DOC012: each table has the wiring columns and a 24 V DC or 0 V voltage.
  checkWiringTables(file, lines, bodyStart) {
    for (const { start, rows } of parseTables(lines, bodyStart)) {
      if (!sameList(rows[0].cells.map((c) => c.toLowerCase()), WIRING_COLUMNS)) {
        this.add(file, start, 'DOC012', `table columns must be ${WIRING_COLUMNS.join(',')}`);
        continue;
      }
      for (const { n, cells } of rows.slice(2)) {
        if (cells.length !== WIRING_COLUMNS.length) {
          this.add(file, n, 'DOC012', `row has ${cells.length} cells, 6 expected`);
        } else if (!WIRING_VOLTAGES.has(cells[4])) {
          this.add(file, n, 'DOC012', `voltage '${cells[4]}' must be '24 V DC' or '0 V'`);
        }
      }
    }
  }

  // DOC014: expected.csv columns match the outputs in exercise.md.
  checkExpectedColumns(file, section) {
    const expPath = path.join(path.dirname(file), 'expected.csv');
    if (!fs.existsSync(expPath)) return;
    const named = [];
    if (section) {
      for (const { text } of section.lines) {
        const cells = text.trim().startsWith('|') ? splitRow(text) : [];
        if (cells.length && /^(Q\d+|T\d+_ET)$/.test(cells[0])) named.push(cells[0]);
      }
    }
    const header = parseCsv(fs.readFileSync(expPath, 'utf8'))[0] || [];
    const cols = header[0] === 'cycle' ? header.slice(1).map((h) => h.trim()) : null;
    if (cols === null) {
      this.add(expPath, 1, 'DOC014', "expected.csv header must start with 'cycle'");
    } else if (!sameList([...cols].sort(), [...named].sort())) {
      this.add(file, section ? section.line : 1, 'DOC014',
        `outputs in exercise (${named.join(', ') || 'none'}) differ from expected.csv (${cols.join(', ')})`);
    }
  }

  // ---- labs and parts ----

  // DOC013: five files; the lesson names the lab id.
  checkLabDir(labDir) {
    const labId = path.basename(labDir);
    for (const name of LAB_FILES) {
      if (!fs.existsSync(path.join(labDir, name)) || !fs.statSync(path.join(labDir, name)).isFile()) {
        this.add(path.join(labDir, name), 1, 'DOC013', `${labId} has no ${name}`);
      }
    }
    const lesson = path.join(labDir, 'lesson.md');
    if (fs.existsSync(lesson) && fs.statSync(lesson).isFile() && !fs.readFileSync(lesson, 'utf8').includes(labId)) {
      this.add(lesson, 1, 'DOC013', `lesson does not name its lab id '${labId}'`);
    }
  }

  // DOC009: header, duplicate id, gap, empty safety_note, bad qty; DOC010, DOC011.
  lintParts(file) {
    const rows = parseCsv(fs.readFileSync(file, 'utf8'));
    if (rows.length === 0 || !sameList(rows[0].map((h) => h.trim()), PARTS_HEADER)) {
      this.add(file, 1, 'DOC009', `header must be ${PARTS_HEADER.join(',')}`);
      return;
    }
    let expectedNum = 1;
    rows.slice(1).forEach((row, idx) => {
      const n = idx + 2;
      if (!row.some((c) => c.trim())) return;
      if (row.length !== PARTS_HEADER.length) {
        this.add(file, n, 'DOC009', `row has ${row.length} values, ${PARTS_HEADER.length} expected`);
        return;
      }
      const rec = Object.fromEntries(PARTS_HEADER.map((k, i) => [k, row[i].trim()]));
      const pid = rec.part_id;
      const m = /^P-(\d{3})$/.exec(pid);
      if (!m) {
        this.add(file, n, 'DOC009', `part_id '${pid}' is not P-nnn`);
      } else if (this.partIds.has(pid)) {
        this.add(file, n, 'DOC009', `duplicate part_id ${pid}`);
      } else {
        if (Number(m[1]) !== expectedNum) this.add(file, n, 'DOC009', `gap: ${pid} found, P-${pad3(expectedNum)} expected`);
        expectedNum = Number(m[1]) + 1;
        this.partIds.set(pid, { path: file, line: n });
      }
      if (!rec.safety_note) this.add(file, n, 'DOC009', `${pid} has an empty safety_note`);
      if (!/^[1-9]\d*$/.test(rec.qty)) this.add(file, n, 'DOC009', `${pid} qty '${rec.qty}' is not a positive integer`);
      if (rec.alt_ok !== 'yes' && rec.alt_ok !== 'no') this.add(file, n, 'DOC009', `${pid} alt_ok '${rec.alt_ok}' is not yes or no`);
      const fm = FORBIDDEN.exec(row.join(','));
      if (fm) this.add(file, n, 'DOC010', `forbidden word '${fm[0]}'`);
      for (const vm of rec.spec.matchAll(VOLTAGE)) {
        if (Number(vm[1]) * (vm[2] === 'kV' ? 1000 : 1) > 24) this.add(file, n, 'DOC011', `${pid} voltage ${vm[0]} is above 24 V DC`);
      }
      for (const cm of rec.spec.matchAll(CURRENT)) {
        if (Number(cm[1]) / (cm[2] === 'mA' ? 1000 : 1) > 2) this.add(file, n, 'DOC011', `${pid} current ${cm[0]} is above 2 A`);
      }
    });
  }

  // DOC007: each [P-nnn] exists; DOC008: each part is cited.
  checkPartRefs() {
    if (this.partIds.size === 0) return;
    for (const r of this.refs) {
      if (!this.partIds.has(r.id)) this.add(r.path, r.line, 'DOC007', `part ${r.id} is not in parts.csv`);
    }
    if (this.mdCount) {
      for (const [pid, where] of this.partIds) {
        if (!this.cited.has(pid)) this.add(where.path, where.line, 'DOC008', `part ${pid} is not cited in any document`);
      }
    }
  }
}

// JSON with ASCII-only output, as the original prints it.
function toJson(obj) {
  return JSON.stringify(obj, null, 2).replace(/[\u007f-￿]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
}

function main(argv, io) {
  const flags = new Set();
  const paths = [];
  for (const a of argv) {
    if (a === '--json' || a === '--strict') flags.add(a);
    else if (a.startsWith('-') && a.length > 1) {
      io.err(`usage: node bin/cli.js doclint [--json] [--strict] PATH [PATH ...] (unknown option ${a})`);
      return 2;
    } else paths.push(a);
  }
  if (paths.length === 0) {
    io.err('usage: node bin/cli.js doclint [--json] [--strict] PATH [PATH ...]');
    return 2;
  }
  for (const p of paths) {
    if (!fs.existsSync(p)) {
      io.err(`error: path not found: ${p}`);
      return 2;
    }
  }
  const lint = new Linter();
  lint.lintPaths(paths);
  if (flags.has('--strict')) for (const f of lint.findings) f.severity = 'error';
  const errors = lint.findings.filter((f) => f.severity === 'error').length;
  const warnings = lint.findings.length - errors;
  if (flags.has('--json')) {
    io.out(toJson({ files: lint.files, errors, warnings, findings: lint.findings }));
  } else {
    for (const f of lint.findings) io.out(`${f.path}:${f.line}: ${f.code} ${f.severity}: ${f.message}`);
    io.out(`files=${lint.files} errors=${errors} warnings=${warnings}`);
  }
  return errors ? 1 : 0;
}

module.exports = { Linter, main, splitLines };
