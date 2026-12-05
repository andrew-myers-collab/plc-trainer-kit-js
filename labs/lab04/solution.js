'use strict';
// lab04 reference: SR latch with reset priority (RS), compared with SR.
const { RS, SR, block } = require('../../src/blocks');

function scan(state, inputs) {
  const { I0: s, I1: r } = inputs;
  return {
    Q0: block(state, 'rs', RS).update(s, r), // reset priority
    Q1: block(state, 'sr', SR).update(s, r), // set priority, for comparison
  };
}

module.exports = { scan };
