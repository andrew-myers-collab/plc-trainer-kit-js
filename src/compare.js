'use strict';
// Compare a learner trace with the expected trace of a lab. Only the columns of the expected file count.
// Exit 0: traces agree. Exit 1: they differ. Exit 2: usage or file error.
const sim = require('./sim');

// Return null when the traces agree, else the first difference.
function compareFiles(expectedPath, tracePath) {
  const exp = sim.readIntCsv(expectedPath);
  const trace = sim.readIntCsv(tracePath);
  return sim.firstDifference(exp.header.slice(1), exp.rows, trace.rows);
}

function main(argv, io) {
  if (argv.length !== 2) {
    io.err('usage: node bin/cli.js compare <expected.csv> <trace.csv>');
    return 2;
  }
  let diff;
  try {
    diff = compareFiles(argv[0], argv[1]);
  } catch (e) {
    if (!(e instanceof sim.PlcSimError)) throw e;
    io.err(`error: ${e.message}`);
    return 2;
  }
  if (diff) {
    io.out(diff);
    return 1;
  }
  io.out(`match: ${sim.readIntCsv(argv[0]).rows.length} cycles agree`);
  return 0;
}

module.exports = { compareFiles, main };
