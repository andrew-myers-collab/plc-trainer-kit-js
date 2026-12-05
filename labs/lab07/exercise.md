Title: lab07 exercise: Counter (CTU, CTD) with reset
Doc-ID: PLC-27
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab07 exercise: Counter (CTU, CTD) with reset

## Goal

In this lab you count button pushes with an up counter and a down counter, and you reset and load them.

## Inputs and outputs

| signal | direction | meaning |
|---|---|---|
| I0 | input | start button: count up |
| I1 | input | stop button: count down |
| I2 | input | reset button: reset C1 and load C2 |
| Q0 | output | green lamp: CTU output (3 counts) |
| Q1 | output | red lamp: CTD output (count is 0) |

## Required behavior

- Q0 goes to 1 on the third push of I0.
- A push of I2 sets C1.CV to 0 and C2.CV to 2.
- Q1 goes to 1 on the second push of I1 after a load.
- A button held for many scans counts one time.

## Hints

- Watch `CV` to see each count.
- At the start, C2.CV is 0, so Q1 is 1 before the first load.

## Expected trace

Run `python tools/plcsim.py run lab07` to see the expected trace. It has 28 cycles of 100 ms. The columns are in `expected.csv`.

Key points:

- Cycle 2: I2 loads C2, so Q1 goes to 0.
- Cycle 8: the third rising edge of I0, so Q0 goes to 1.
- Cycles 12 to 14: I0 is held; it counts one time.
- Cycle 16: I2 resets C1, so Q0 goes to 0.
- Cycle 21: the second rising edge of I1, so Q1 goes to 1.
