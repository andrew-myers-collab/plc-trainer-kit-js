'use strict';
// lab02 reference: AND, OR, NOT.

function scan(state, inputs) {
  const { I0: i0, I1: i1, I2: i2 } = inputs;
  return {
    Q0: Boolean(i0 && i1), // AND: two contacts in series
    Q1: Boolean(i0 || i1), // OR: two contacts in parallel
    Q2: Boolean((i0 || i1) && !i2), // OR, then a NOT contact in series
  };
}

module.exports = { scan };
