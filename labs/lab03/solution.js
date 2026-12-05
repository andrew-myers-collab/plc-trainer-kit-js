'use strict';
// lab03 reference: seal-in start/stop.

function scan(state, inputs) {
  const { I0: start, I1: stop } = inputs;
  const run = Boolean((start || state.run) && !stop); // stop wins
  state.run = run;
  return { Q0: run, Q3: run }; // Q0 run lamp, Q3 fan
}

module.exports = { scan };
