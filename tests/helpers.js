'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const cli = require('../src/cli');

const REPO = path.dirname(__dirname);

// Normalize line ends and path separators so output compares on every OS.
const BACKSLASH = String.fromCharCode(92);
const norm = (text) => text.split('\r\n').join('\n').split(BACKSLASH).join('/');
const readGolden = (name) => norm(fs.readFileSync(path.join(REPO, 'golden', name), 'utf8'));

// Run the CLI in this process. Return { code, out, err }.
function run(argv) {
  let out = '';
  let err = '';
  const io = {
    out: (t) => { out += `${t}\n`; },
    write: (t) => { out += t; },
    err: (t) => { err += `${t}\n`; },
  };
  const code = cli.main(argv, io);
  return { code, out: norm(out), err: norm(err) };
}

// Run bin/cli.js as a child process from the repo root.
function spawnCli(args) {
  const r = spawnSync(process.execPath, [path.join(REPO, 'bin', 'cli.js'), ...args], { cwd: REPO, encoding: 'utf8' });
  return { code: r.status, out: norm(r.stdout), err: norm(r.stderr), raw: r.stdout };
}

function tmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'plckit-'));
}

function writeFile(dir, rel, text) {
  const file = path.join(dir, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
}

// Lint files given as { relativeName: text }. Return the rule codes found, in order.
function lintCodes(files, extraArgs = []) {
  const dir = tmpDir();
  for (const [rel, text] of Object.entries(files)) writeFile(dir, rel, text);
  const r = run(['doclint', '--json', ...extraArgs, dir]);
  return { code: r.code, report: JSON.parse(r.out), codes: JSON.parse(r.out).findings.map((f) => f.code) };
}

const HEADER = [
  'Title: T', 'Doc-ID: PLC-01', 'Revision: A', 'Status: draft', 'Hazard-Class: low-voltage-dc',
  'Reviewed-By: ', 'Reviewed-Date: ', '---', '',
].join('\n');

// A lesson file that passes every rule. A test changes one part of it.
function lesson(parts = {}) {
  const p = {
    header: HEADER,
    safety: 'WARNING: Use 24 V DC only.',
    steps: '1. Safety: Read the warning.\n2. Push the button.',
    extra: '',
    ...parts,
  };
  return `${p.header}\n## Purpose\nTeach lab01.\n## Safety\n${p.safety}\n## Concepts\nx\n## Wiring\nx\n` +
    `## Steps\n${p.steps}\n## Check your work\nx\n## If it does not work\nx\n## References\nx\n${p.extra}`;
}

module.exports = { REPO, norm, readGolden, run, spawnCli, tmpDir, writeFile, lintCodes, lesson, HEADER };
