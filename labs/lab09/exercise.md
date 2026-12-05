Title: lab09 exercise: Traffic light sequencer
Doc-ID: PLC-29
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab09 exercise: Traffic light sequencer

## Goal

In this lab you make a sequence of steps with timers: red, green, yellow, then red again.

## Inputs and outputs

| signal | direction | meaning |
|---|---|---|
| I3 | input | selector switch: 1 = run |
| Q0 | output | green lamp |
| Q1 | output | red lamp |
| Q2 | output | yellow lamp |

## Required behavior

- When I3 is 0, only the red lamp Q1 is on.
- When I3 is 1, the lamps go red (2000 ms), green, yellow, red, and so on.
- Only one lamp is on in each scan.
- When I3 goes to 0, the red lamp comes on in the same scan.

## Hints

- Call all three timers in each scan, in the same order.
- Do the step change after the timer calls.

## Expected trace

Run `python tools/plcsim.py run lab09` to see the expected trace. It has 78 cycles of 100 ms. The columns are in `expected.csv`.

Key points:

- Cycle 3: I3 goes to 1; red stays on.
- Cycle 23: green comes on.
- Cycle 44: yellow comes on.
- Cycle 55: red comes on again.
- Cycle 63: I3 goes to 0; red stays on.
