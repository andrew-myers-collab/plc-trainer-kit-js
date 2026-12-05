Title: lab02 exercise: AND, OR, NOT
Doc-ID: PLC-22
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab02 exercise: AND, OR, NOT

## Goal

In this lab you put contacts in series (AND), in parallel (OR), and use a normally closed contact (NOT).

## Inputs and outputs

| signal | direction | meaning |
|---|---|---|
| I0 | input | start button (signal A) |
| I1 | input | stop button (signal B) |
| I2 | input | reset button (signal C, the block signal) |
| Q0 | output | green lamp: A AND B |
| Q1 | output | red lamp: A OR B |
| Q2 | output | yellow lamp: (A OR B) AND NOT C |

## Required behavior

- Q0 is 1 only when I0 and I1 are 1.
- Q1 is 1 when I0 or I1 is 1.
- Q2 is the same as Q1, but it is 0 when I2 is 1.

## Hints

- Write a truth table with 8 rows before you write the rungs.
- The trace gives each of the 8 input sets for 2 scans.

## Expected trace

Run `python tools/plcsim.py run lab02` to see the expected trace. It has 16 cycles of 100 ms. The columns are in `expected.csv`.

Key points:

- Cycles 6 and 7: I0 and I1 are 1, so Q0, Q1, and Q2 are 1.
- Cycles 14 and 15: I2 is 1, so Q2 is 0 although Q1 is 1.
