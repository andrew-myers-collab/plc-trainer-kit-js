Title: lab04 lesson: SR latch with reset priority
Doc-ID: PLC-14
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab04: SR latch with reset priority

## Purpose

In this lab you use the RS block (reset priority) and compare it with the SR block (set priority).

## Safety

WARNING: Use only the 24 V DC output of the sealed plug-in adapter [P-002]. Do not do any mains wiring.

- CAUTION: Unplug the 24 V DC supply before you change any wire.

## Concepts

A latch keeps its output after the set signal goes away. The output `Q1` stays the same from scan to scan until a reset.

The RS block has reset priority: when set and reset are 1 together, the output is 0.

The SR block has set priority: when set and reset are 1 together, the output is 1.

Use reset priority when the reset is a stop or a fault reset that must win.

Ladder:

```text
|  I0      +------+      Q0  |
|--| |-----| S RS |-----( )--|
|  I1      |      |          |
|--| |-----| R1   |          |
|          +------+          |
```

Structured text:

```text
RS_1(S := I0, R1 := I1);
Q0 := RS_1.Q1;
SR_1(S1 := I0, R := I1);
Q1 := SR_1.Q1;
```

## Wiring

Use the table for your input type in `docs/02-wiring-tables.md`. This lab uses these points:

| point | device | part |
|---|---|---|
| I0 | start button, green | [P-006] |
| I1 | stop button, red | [P-006] |
| Q0 | green lamp | [P-009] |
| Q1 | red lamp | [P-010] |

## Steps

1. Safety: unplug the 24 V DC supply before you change any wire.
2. Connect the points in the Wiring section, if they are not already connected.
3. Connect the 24 V DC supply.
4. Open a new project in the IEC 61131-3 editor of your controller.
5. Read `exercise.md` in this folder.
6. Add an RS block instance. Connect I0 to S and I1 to R1. Connect Q1 of the block to Q0.
7. Add an SR block instance. Connect I0 to S1 and I1 to R. Connect Q1 of the block to Q1.
8. Download the program to the controller and set the controller to run.
9. Operate the inputs in the order that `inputs.csv` gives, and look at the outputs.

## Check your work

- Run `python tools/plcsim.py run lab04` to see the expected trace.
- If your editor can export a trace, save it as CSV with the columns `cycle`, then the inputs, then the outputs.
- Run `python tools/compare.py labs/lab04/expected.csv mytrace.csv`. It gives the first cycle that differs.
- A real controller does not have a fixed 100 ms scan. Compare the order of events at a timer edge, not only the cycle number.

## If it does not work

- The two lamps always agree: you used the same block type twice. Use one RS and one SR.
- No input comes on: unplug the supply and check the input type against `docs/02-wiring-tables.md`.
- You cannot find the error: run `python tools/plcsim.py run lab04 --solution` and compare the reference model in `solution.py` with your logic.

## References

- IEC 61131-3:2025 (Edition 4.0): programmable controllers, programming languages. The block names in this lab come from it.
- `docs/03-safety.md`, `docs/02-wiring-tables.md`.
