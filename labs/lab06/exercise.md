Title: lab06 exercise: Off-delay and pulse (TOF, TP)
Doc-ID: PLC-26
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab06 exercise: Off-delay and pulse (TOF, TP)

## Goal

In this lab you use an off-delay timer and a pulse timer, and you compare them with the TON of lab05.

## Inputs and outputs

| signal | direction | meaning |
|---|---|---|
| I0 | input | start button: TOF input |
| I1 | input | stop button: TP input |
| Q0 | output | green lamp: TOF output |
| Q1 | output | red lamp: TP output |
| T1_ET | output | elapsed time of the TOF, in ms |
| T2_ET | output | elapsed time of the TP, in ms |

## Required behavior

- Q0 is 1 while I0 is 1, and for 800 ms after I0 goes to 0.
- If I0 comes back before the 800 ms end, Q0 stays 1 and the delay starts again at the next fall.
- Q1 is 1 for 500 ms after each rising edge of I1. A new edge during the pulse has no effect.
- Q1 is 500 ms long also when you hold I1 for a longer time.

## Hints

- Draw the expected trace on squared paper before you test.
- The two timers are independent. Test them one at a time.

## Expected trace

Run `python tools/plcsim.py run lab06` to see the expected trace. It has 40 cycles of 100 ms. The columns are in `expected.csv`.

Key points:

- Cycle 7: I0 falls; Q0 stays 1 until cycle 14 and goes to 0 at cycle 15.
- Cycle 3: I1 rises; Q1 is 1 from cycle 3 to cycle 7. The edge at cycle 6 has no effect.
- Cycles 13 to 20: I1 is held; Q1 is 1 only from cycle 13 to cycle 17.
