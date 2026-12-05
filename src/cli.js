'use strict';
// Command dispatch. Each command returns its exit code.
const path = require('node:path');
const sim = require('./sim');
const checklabs = require('./checklabs');
const compare = require('./compare');
const doclint = require('./doclint');

const USAGE = `usage: node bin/cli.js <command> [options]
commands:
  run <lab_id> [--solution] [--csv]   print the trace of a lab
  gen <lab_id>                        write expected.csv from the reference solution
  checklabs [labs_dir]                run every lab and compare with expected.csv
  compare <expected.csv> <trace.csv>  give the first cycle that differs
  doclint [--json] [--strict] PATH..  check docs, labs, and parts
  demo                                run the checks on the sample labs and docs`;

function cmdRun(argv, io) {
  const flags = new Set();
  const ids = [];
  for (const a of argv) {
    if (a === '--solution' || a === '--csv') flags.add(a);
    else if (a.startsWith('-')) {
      io.err(`error: unrecognized argument ${a}\n${USAGE}`);
      return 2;
    } else ids.push(a);
  }
  if (ids.length !== 1) {
    io.err(USAGE);
    return 2;
  }
  try {
    const dir = sim.labPath(ids[0]);
    const solution = flags.has('--solution');
    const trace = solution ? sim.runLab(dir) : sim.expectedTrace(dir);
    if (flags.has('--csv')) {
      io.write(sim.traceToCsv(trace));
    } else {
      const source = solution ? 'reference solution' : 'expected.csv';
      io.out(sim.formatTable(trace, `${sim.labTitle(dir) || ids[0]} (${source}, scan ${sim.SCAN_MS} ms)`));
    }
    return 0;
  } catch (e) {
    if (!(e instanceof sim.PlcSimError)) throw e;
    io.err(`error: ${e.message}`);
    return 1;
  }
}

function cmdGen(argv, io) {
  if (argv.length !== 1 || argv[0].startsWith('-')) {
    io.err(USAGE);
    return 2;
  }
  try {
    const n = sim.writeExpected(sim.labPath(argv[0]));
    io.out(`${argv[0]}: wrote expected.csv, cycles=${n}`);
    return 0;
  } catch (e) {
    if (!(e instanceof sim.PlcSimError)) throw e;
    io.err(`error: ${e.message}`);
    return 1;
  }
}

// The demo runs the lab check, one trace, and the doc lint. It exits 0 when all three pass.
function cmdDemo(argv, io) {
  if (argv.length) {
    io.err(USAGE);
    return 2;
  }
  const codes = [
    checklabs.main([], io),
    cmdRun(['lab03', '--solution'], io),
    doclint.main(['docs', 'labs', 'parts'].map((d) => path.join(sim.REPO_DIR, d)), io),
  ];
  return codes.every((c) => c === 0) ? 0 : 1;
}

const COMMANDS = { run: cmdRun, gen: cmdGen, checklabs: checklabs.main, compare: compare.main, doclint: doclint.main, demo: cmdDemo };

const consoleIo = {
  out: (text) => process.stdout.write(`${text}\n`),
  write: (text) => process.stdout.write(text),
  err: (text) => process.stderr.write(`${text}\n`),
};

function main(argv, io = consoleIo) {
  const [command, ...rest] = argv;
  if (command === '-h' || command === '--help') {
    io.out(USAGE);
    return 0;
  }
  if (!command || !(command in COMMANDS)) {
    io.err(USAGE);
    return 2;
  }
  return COMMANDS[command](rest, io);
}

module.exports = { main, USAGE };
