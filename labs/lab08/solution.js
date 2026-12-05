'use strict';
// lab08 reference: edge detection one-shots and a toggle.
const { F_TRIG, R_TRIG, block } = require('../../src/blocks');

function scan(state, inputs) {
  const rise = block(state, 'rise', R_TRIG).update(inputs.I0);
  const fall = block(state, 'fall', F_TRIG).update(inputs.I0);
  if (rise) state.toggle = !state.toggle; // flip on each press
  return { Q0: rise, Q1: fall, Q2: Boolean(state.toggle) };
}

module.exports = { scan };
