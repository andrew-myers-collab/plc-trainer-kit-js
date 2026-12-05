Title: lab08 lesson: Edge detection one-shots
Doc-ID: PLC-18
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab08: Edge detection one-shots

## Purpose

In this lab you use R_TRIG and F_TRIG to make one-scan pulses, and you use a pulse to toggle a lamp.

## Safety

WARNING: Use only the 24 V DC output of the sealed plug-in adapter [P-002]. Do not do any mains wiring.

- CAUTION: Unplug the 24 V DC supply before you change any wire.

## Concepts

The R_TRIG block sets `Q` to 1 for one scan when `CLK` goes from 0 to 1. The F_TRIG block does the same when `CLK` goes from 1 to 0.

The first scan never gives an edge. The block starts with the stored value equal to the first input.

A one-shot lets one push do one action. A toggle changes a bit on each push.

Ladder:

```text
|  I0      +--------+     Q0  |
|--| |-----|CLK R_TRIG|---( )--|
|          +--------+          |
|  I0      +--------+     Q1  |
|--| |-----|CLK F_TRIG|---( )--|
|          +--------+          |
```

Structured text:

```text
R1(CLK := I0);
F1(CLK := I0);
Q0 := R1.Q;
Q1 := F1.Q;
IF R1.Q THEN
  Q2 := NOT Q2;  (* toggle *)
END_IF;
```

## Wiring

Use the table for your input type in `docs/02-wiring-tables.md`. This lab uses these points:

| point | device | part |
|---|---|---|
| I0 | start button, green | [P-006] |
| Q0 | green lamp | [P-009] |
| Q1 | red lamp | [P-010] |
| Q2 | yellow lamp | [P-011] |

## Steps

1. Safety: unplug the 24 V DC supply before you change any wire.
2. Connect the points in the Wiring section, if they are not already connected.
3. Connect the 24 V DC supply.
4. Open a new project in the IEC 61131-3 editor of your controller.
5. Read `exercise.md` in this folder.
6. Add an R_TRIG instance R1 and an F_TRIG instance F1. Connect I0 to CLK of each.
7. Connect R1.Q to Q0 and F1.Q to Q1.
8. Add the toggle: when R1.Q is 1, set Q2 to NOT Q2.
9. Download the program to the controller and set the controller to run.
10. Operate the inputs in the order that `inputs.csv` gives, and look at the outputs.

## Check your work

- Run `python tools/plcsim.py run lab08` to see the expected trace.
- If your editor can export a trace, save it as CSV with the columns `cycle`, then the inputs, then the outputs.
- Run `python tools/compare.py labs/lab08/expected.csv mytrace.csv`. It gives the first cycle that differs.
- A real controller does not have a fixed 100 ms scan. Compare the order of events at a timer edge, not only the cycle number.

## If it does not work

- Q2 flickers while you hold the button: the toggle uses I0, not R1.Q.
- No input comes on: unplug the supply and check the input type against `docs/02-wiring-tables.md`.
- You cannot find the error: run `python tools/plcsim.py run lab08 --solution` and compare the reference model in `solution.py` with your logic.

## References

- IEC 61131-3:2025 (Edition 4.0): programmable controllers, programming languages. The block names in this lab come from it.
- `docs/03-safety.md`, `docs/02-wiring-tables.md`.
