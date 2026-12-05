Title: lab03 exercise: Seal-in start/stop
Doc-ID: PLC-23
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab03 exercise: Seal-in start/stop

## Goal

In this lab you make a start/stop circuit that keeps the fan on after you release the start button.

## Inputs and outputs

| signal | direction | meaning |
|---|---|---|
| I0 | input | start button |
| I1 | input | stop button |
| Q0 | output | green lamp: run |
| Q3 | output | fan: on when run |

## Required behavior

- A push of I0 sets Q0 and Q3 to 1.
- Q0 and Q3 stay 1 after you release I0.
- A push of I1 sets Q0 and Q3 to 0.
- When I0 and I1 are 1 in the same scan, Q0 and Q3 are 0 (stop priority).

## Hints

- The seal-in contact reads the value of Q0 from the last scan.
- Put the stop contact after the parallel branch, not inside it.

## Expected trace

Run `python tools/plcsim.py run lab03` to see the expected trace. It has 12 cycles of 100 ms. The columns are in `expected.csv`.

Key points:

- Cycle 2: start, so Q0 and Q3 go to 1.
- Cycles 4 and 5: the start button is released, and Q0 stays 1.
- Cycle 6: stop, so Q0 goes to 0.
- Cycle 8: start and stop together, so Q0 stays 0.
