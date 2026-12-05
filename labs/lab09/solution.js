'use strict';
// lab09 reference: traffic light sequencer.
// Selector I3 on: red 2000 ms, green 2000 ms, yellow 1000 ms, repeat.
// Selector I3 off: red only.
const { TON, block } = require('../../src/blocks');

const RED = 0;
const GREEN = 1;
const YELLOW = 2;

function scan(state, inputs) {
  const run = Boolean(inputs.I3);
  let step = state.step ?? RED;
  const tRed = block(state, 't_red', TON, 2000);
  const tGreen = block(state, 't_green', TON, 2000);
  const tYellow = block(state, 't_yellow', TON, 1000);
  tRed.update(run && step === RED);
  tGreen.update(run && step === GREEN);
  tYellow.update(run && step === YELLOW);
  if (!run) step = RED;
  else if (step === RED && tRed.Q) step = GREEN;
  else if (step === GREEN && tGreen.Q) step = YELLOW;
  else if (step === YELLOW && tYellow.Q) step = RED;
  state.step = step;
  return { Q0: run && step === GREEN, Q1: step === RED, Q2: run && step === YELLOW };
}

module.exports = { scan };
