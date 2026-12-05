'use strict';
// lab07 reference: counters (CTU PV=3, CTD PV=2) with reset and load.
const { CTD, CTU, block } = require('../../src/blocks');

function scan(state, inputs) {
  const c1 = block(state, 'c1', CTU, 3);
  const c2 = block(state, 'c2', CTD, 2);
  const q0 = c1.update(inputs.I0, inputs.I2);
  const q1 = c2.update(inputs.I1, inputs.I2);
  return { Q0: q0, Q1: q1 };
}

module.exports = { scan };
