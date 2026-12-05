'use strict';
// IEC 61131-3 style blocks. The scan time is fixed at 100 ms (SIM001).
// This is a teaching model, not a conformance test of any runtime.

const SCAN_MS = 100;

// Contacts and compare functions.
const NO = (x) => Boolean(x); // passes power when the bit is 1
const NC = (x) => !x; // passes power when the bit is 0
const GT = (a, b) => a > b;
const GE = (a, b) => a >= b;
const EQ = (a, b) => a === b;
const NE = (a, b) => a !== b;
const LE = (a, b) => a <= b;
const LT = (a, b) => a < b;

// SIM007: one-scan edge pulses. The first scan never gives an edge.
class EdgeBlock {
  constructor() {
    this.prev = null;
    this.Q = false;
  }
  update(clk) {
    const now = Boolean(clk);
    if (this.prev === null) this.prev = now;
    this.Q = this.detect(now, this.prev);
    this.prev = now;
    return this.Q;
  }
}
class R_TRIG extends EdgeBlock {
  detect(now, prev) {
    return now && !prev;
  }
}
class F_TRIG extends EdgeBlock {
  detect(now, prev) {
    return prev && !now;
  }
}

// SIM006: bistables. SR has set priority, RS has reset priority.
class SR {
  constructor() {
    this.Q1 = false;
  }
  update(s1, r) {
    this.Q1 = Boolean(s1) || (this.Q1 && !r);
    return this.Q1;
  }
}
class RS {
  constructor() {
    this.Q1 = false;
  }
  update(s, r1) {
    this.Q1 = !r1 && (Boolean(s) || this.Q1);
    return this.Q1;
  }
}

// SIM002 to SIM004: timers. ET is the time since the start event.
// The scan of the start event has ET = 0; each later scan adds 100 ms.
class TON {
  constructor(pt) {
    this.PT = Math.trunc(pt);
    this.ET = 0;
    this.Q = false;
    this.prevIn = false;
  }
  update(inp) {
    const now = Boolean(inp);
    this.ET = now && this.prevIn ? Math.min(this.ET + SCAN_MS, this.PT) : 0;
    this.prevIn = now;
    this.Q = now && this.ET >= this.PT;
    return this.Q;
  }
}

class TOF {
  constructor(pt) {
    this.PT = Math.trunc(pt);
    this.ET = 0;
    this.Q = false;
    this.prevIn = false;
  }
  update(inp) {
    const now = Boolean(inp);
    if (now) {
      this.ET = 0;
      this.Q = true;
    } else if (this.prevIn) {
      // IN fell in this scan
      this.ET = 0;
      this.Q = this.PT > 0;
    } else if (this.Q) {
      this.ET = Math.min(this.ET + SCAN_MS, this.PT);
      this.Q = this.ET < this.PT;
    }
    this.prevIn = now;
    return this.Q;
  }
}

class TP {
  constructor(pt) {
    this.PT = Math.trunc(pt);
    this.ET = 0;
    this.Q = false;
    this.prevIn = false;
  }
  update(inp) {
    const now = Boolean(inp);
    if (this.Q) {
      this.ET = Math.min(this.ET + SCAN_MS, this.PT);
      if (this.ET >= this.PT) this.Q = false;
    } else if (now && !this.prevIn) {
      this.ET = 0;
      this.Q = this.PT > 0;
    } else if (!now) {
      this.ET = 0;
    }
    this.prevIn = now;
    return this.Q;
  }
}

// SIM005: counters count rising edges, not scans.
class CTU {
  constructor(pv) {
    this.PV = Math.trunc(pv);
    this.CV = 0;
    this.Q = false;
    this.prevCu = false;
  }
  update(cu, r = false) {
    const now = Boolean(cu);
    if (r) this.CV = 0;
    else if (now && !this.prevCu) this.CV += 1;
    this.prevCu = now;
    this.Q = this.CV >= this.PV;
    return this.Q;
  }
}

class CTD {
  constructor(pv) {
    this.PV = Math.trunc(pv);
    this.CV = 0;
    this.Q = true;
    this.prevCd = false;
  }
  update(cd, ld = false) {
    const now = Boolean(cd);
    if (ld) this.CV = this.PV;
    else if (now && !this.prevCd) this.CV -= 1;
    this.prevCd = now;
    this.Q = this.CV <= 0;
    return this.Q;
  }
}

// Return the block stored in state[name]. Make it on first use.
function block(state, name, Cls, ...args) {
  if (!(name in state)) state[name] = new Cls(...args);
  return state[name];
}

module.exports = {
  SCAN_MS, NO, NC, GT, GE, EQ, NE, LE, LT,
  R_TRIG, F_TRIG, SR, RS, TON, TOF, TP, CTU, CTD, block,
};
