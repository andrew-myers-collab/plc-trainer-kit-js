Title: lab10 exercise: Tank fill with level switches and a fault latch
Doc-ID: PLC-30
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab10 exercise: Tank fill with level switches and a fault latch

## Goal

In this lab you control a pump (the fan) that fills a tank between a low and a high level switch. A fault latch stops the pump on a fault.

## Inputs and outputs

| signal | direction | meaning |
|---|---|---|
| I0 | input | start button: auto mode on |
| I1 | input | stop button: auto mode off |
| I2 | input | reset button: fault reset |
| I3 | input | selector switch: fill enable |
| I4 | input | toggle A: low level switch, 1 = level at or above it |
| I5 | input | toggle B: high level switch, 1 = level at or above it |
| Q0 | output | green lamp: auto mode |
| Q1 | output | red lamp: fault |
| Q2 | output | yellow lamp: level below low switch |
| Q3 | output | fan: pump |

## Required behavior

- The pump Q3 starts when auto is on, I3 is 1, and the level is below the low switch.
- The pump keeps on until the high switch I5 comes on.
- A fill timeout (pump on for 3000 ms) or a sensor fault (I5 on and I4 off for 500 ms) sets the fault lamp Q1 and stops the pump.
- The reset button I2 clears the fault only when the fault condition is gone.
- Q2 shows that the level is below the low switch.

## Hints

- Compute the fault before the pump rung, and use the pump value of the last scan for the timeout timer.
- Test each fault alone first.

## Expected trace

Run `python tools/plcsim.py run lab10` to see the expected trace. It has 79 cycles of 100 ms. The columns are in `expected.csv`.

Key points:

- Cycle 2: start; the pump comes on.
- Cycle 14: the high switch comes on; the pump stops.
- Cycle 24: the level is below the low switch; the pump starts again.
- Cycle 55: fill timeout; the fault lamp comes on and the pump stops.
- Cycle 60: reset; the fault clears and the pump starts.
- Cycle 69: sensor fault after 500 ms; the reset at cycle 72 does not clear it.
- Cycle 75: stop; auto mode goes off.
