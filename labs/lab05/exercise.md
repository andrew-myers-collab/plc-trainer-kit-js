Title: lab05 exercise: On-delay timer (TON)
Doc-ID: PLC-25
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab05 exercise: On-delay timer (TON)

## Goal

In this lab you use an on-delay timer. The lamp comes on only after the button is held for 1500 ms.

## Inputs and outputs

| signal | direction | meaning |
|---|---|---|
| I0 | input | start button |
| Q0 | output | green lamp: TON output |
| T1_ET | output | elapsed time of the timer, in ms |

## Required behavior

- Q0 goes to 1 when I0 has been 1 for 1500 ms.
- Q0 goes to 0 in the same scan in which I0 goes to 0.
- A push shorter than 1500 ms does not set Q0.

## Hints

- Use the time literal `T#1500MS`.
- Watch `ET` in the editor while you hold the button.

## Expected trace

Run `python tools/plcsim.py run lab05` to see the expected trace. It has 31 cycles of 100 ms. The columns are in `expected.csv`.

Key points:

- Cycle 1: I0 rises, T1_ET is 0.
- Cycle 15: T1_ET is 1400 and Q0 is 0.
- Cycle 16: T1_ET is 1500 and Q0 goes to 1.
- Cycles 24 to 28: a short push of 500 ms; Q0 stays 0.
