'use strict';
// lab01 reference: contact and coil.
const { NC, NO } = require('../../src/blocks');

function scan(state, inputs) {
  const i0 = inputs.I0;
  return {
    Q0: NO(i0), // green lamp: normally open contact
    Q1: NC(i0), // red lamp: normally closed contact
  };
}

module.exports = { scan };
