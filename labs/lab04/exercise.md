Title: lab04 exercise: SR latch with reset priority
Doc-ID: PLC-24
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab04 exercise: SR latch with reset priority

## Goal

In this lab you use the RS block (reset priority) and compare it with the SR block (set priority).

## Inputs and outputs

| signal | direction | meaning |
|---|---|---|
| I0 | input | start button: set |
| I1 | input | stop button: reset |
| Q0 | output | green lamp: RS output (reset priority) |
| Q1 | output | red lamp: SR output (set priority) |

## Required behavior

- A push of I0 sets Q0 and Q1 to 1. They stay 1 after you release I0.
- A push of I1 sets Q0 and Q1 to 0.
- When I0 and I1 are 1 together, Q0 is 0 and Q1 is 1.

## Hints

- Each block instance keeps its own `Q1`.
- Push the two buttons together to see the difference.

## Expected trace

Run `python tools/plcsim.py run lab04` to see the expected trace. It has 20 cycles of 100 ms. The columns are in `expected.csv`.

Key points:

- Cycle 2: set, so Q0 and Q1 go to 1.
- Cycle 8: reset, so Q0 and Q1 go to 0.
- Cycles 13 to 15: set and reset together; Q0 is 0 and Q1 is 1.
