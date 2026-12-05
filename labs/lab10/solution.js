'use strict';
// lab10 reference: tank fill with low and high level switches and a fault latch.
// I0 start, I1 stop (auto mode seal-in), I2 fault reset, I3 fill enable,
// I4 low level switch (1 = liquid at or above it), I5 high level switch.
// Q0 auto lamp, Q1 fault lamp, Q2 low level lamp, Q3 pump (the fan).
const { SR, TON, block } = require('../../src/blocks');

function scan(state, inputs) {
  const { I0: start, I1: stop, I2: reset, I3: enable, I4: low, I5: high } = inputs;
  const pumpPrev = Boolean(state.pump);

  const auto = Boolean((start || state.auto) && !stop);
  const sensorBad = block(state, 't1', TON, 500).update(high && !low); // high on, low off
  const fillTimeout = block(state, 't2', TON, 3000).update(pumpPrev); // pump runs too long
  const fault = block(state, 'fault', SR).update(sensorBad || fillTimeout, reset);

  const pump = auto && Boolean(enable) && !fault && !high && (!low || pumpPrev);
  state.auto = auto;
  state.pump = pump;
  return { Q0: auto, Q1: fault, Q2: !low, Q3: pump };
}

module.exports = { scan };
