Title: lab08 exercise: Edge detection one-shots
Doc-ID: PLC-28
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab08 exercise: Edge detection one-shots

## Goal

In this lab you use R_TRIG and F_TRIG to make one-scan pulses, and you use a pulse to toggle a lamp.

## Inputs and outputs

| signal | direction | meaning |
|---|---|---|
| I0 | input | start button |
| Q0 | output | green lamp: rising edge one-shot |
| Q1 | output | red lamp: falling edge one-shot |
| Q2 | output | yellow lamp: toggle |

## Required behavior

- Q0 is 1 for one scan after I0 goes from 0 to 1.
- Q1 is 1 for one scan after I0 goes from 1 to 0.
- Q2 changes state on each push of I0.
- If I0 is 1 on the first scan, there is no edge.

## Hints

- A one-scan pulse is too short to see on a lamp. Use a watch table or a trace.
- Put the toggle logic after the R_TRIG call.

## Expected trace

Run `python tools/plcsim.py run lab08` to see the expected trace. It has 20 cycles of 100 ms. The columns are in `expected.csv`.

Key points:

- Cycle 0: I0 is 1, but Q0 is 0 (no edge on the first scan).
- Cycle 2: I0 falls, so Q1 is 1 for one scan.
- Cycle 4: I0 rises, so Q0 is 1 for one scan and Q2 goes to 1.
- Cycle 9: the next rising edge, so Q2 goes to 0.
