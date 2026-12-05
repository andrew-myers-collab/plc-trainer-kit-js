'use strict';
// lab05 reference: on-delay timer (TON), PT = 1500 ms.
const { TON, block } = require('../../src/blocks');

function scan(state, inputs) {
  const t1 = block(state, 't1', TON, 1500);
  const q = t1.update(inputs.I0);
  return { Q0: q, T1_ET: t1.ET };
}

module.exports = { scan };
