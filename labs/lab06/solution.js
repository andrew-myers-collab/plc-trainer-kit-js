'use strict';
// lab06 reference: off-delay (TOF, 800 ms) and pulse (TP, 500 ms).
const { TOF, TP, block } = require('../../src/blocks');

function scan(state, inputs) {
  const t1 = block(state, 't1', TOF, 800);
  const t2 = block(state, 't2', TP, 500);
  const q0 = t1.update(inputs.I0);
  const q1 = t2.update(inputs.I1);
  return { Q0: q0, Q1: q1, T1_ET: t1.ET, T2_ET: t2.ET };
}

module.exports = { scan };
