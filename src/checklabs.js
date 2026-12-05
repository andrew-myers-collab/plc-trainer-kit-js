'use strict';
// Run each lab reference solution and compare it with expected.csv.
// Exit 0: all labs pass. Exit 1: one or more labs fail. Exit 2: usage.
const fs = require('node:fs');
const path = require('node:path');
const sim = require('./sim');

// Return { ok, cycles, message } for one lab folder.
function checkLab(labDir) {
  try {
    const trace = sim.runLab(labDir);
    const exp = sim.readIntCsv(path.join(labDir, 'expected.csv'));
    const diff = sim.firstDifference(exp.header.slice(1), exp.rows, sim.flatRows(trace));
    return { ok: diff === null, cycles: trace.length, message: diff || '' };
  } catch (e) {
    // a broken lab must fail, not stop the run
    return { ok: false, cycles: 0, message: `${e.name}: ${e.message}` };
  }
}

function main(argv, io) {
  if (argv.length > 1 || (argv.length === 1 && argv[0].startsWith('-'))) {
    io.err('usage: node bin/cli.js checklabs [labs_dir]');
    return 2;
  }
  const labsDir = argv.length ? argv[0] : sim.LABS_DIR;
  if (!fs.existsSync(labsDir) || !fs.statSync(labsDir).isDirectory()) {
    io.err(`error: not a folder: ${labsDir}`);
    return 2;
  }
  const labs = fs.readdirSync(labsDir)
    .filter((d) => /^lab\d\d$/.test(d) && fs.statSync(path.join(labsDir, d)).isDirectory())
    .sort();
  if (labs.length === 0) {
    io.err(`error: no labNN folders in ${labsDir}`);
    return 2;
  }
  let passed = 0;
  for (const lab of labs) {
    const r = checkLab(path.join(labsDir, lab));
    if (r.ok) {
      passed += 1;
      io.out(`${lab} PASS cycles=${r.cycles}`);
    } else {
      io.out(`${lab} FAIL ${r.message}`);
    }
  }
  const failed = labs.length - passed;
  io.out(`labs=${labs.length} pass=${passed} fail=${failed}`);
  return failed === 0 ? 0 : 1;
}

module.exports = { checkLab, main };
