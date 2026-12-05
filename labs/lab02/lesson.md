Title: lab02 lesson: AND, OR, NOT
Doc-ID: PLC-12
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab02: AND, OR, NOT

## Purpose

In this lab you put contacts in series (AND), in parallel (OR), and use a normally closed contact (NOT).

## Safety

WARNING: Use only the 24 V DC output of the sealed plug-in adapter [P-002]. Do not do any mains wiring.

- CAUTION: Unplug the 24 V DC supply before you change any wire.

## Concepts

Two contacts in series make an AND. The coil is on only when the two contacts pass power.

Two contacts in parallel make an OR. The coil is on when one or the two contacts pass power.

A normally closed contact makes a NOT. You can put it in series after an OR branch.

Ladder:

```text
|  I0    I1          Q0  |
|--| |---| |-------( )--|
|                         |
|  I0                 Q1  |
|--+-| |-+----------( )--|
|  | I1  |                |
|  +-| |-+                |
|                         |
|  I0         I2      Q2  |
|--+-| |-+---|/|----( )--|
|  | I1  |                |
|  +-| |-+                |
```

Structured text:

```text
Q0 := I0 AND I1;
Q1 := I0 OR I1;
Q2 := (I0 OR I1) AND NOT I2;
```

## Wiring

Use the table for your input type in `docs/02-wiring-tables.md`. This lab uses these points:

| point | device | part |
|---|---|---|
| I0 | start button, green | [P-006] |
| I1 | stop button, red | [P-006] |
| I2 | reset button, black | [P-006] |
| Q0 | green lamp | [P-009] |
| Q1 | red lamp | [P-010] |
| Q2 | yellow lamp | [P-011] |

## Steps

1. Safety: unplug the 24 V DC supply before you change any wire.
2. Connect the points in the Wiring section, if they are not already connected.
3. Connect the 24 V DC supply.
4. Open a new project in the IEC 61131-3 editor of your controller.
5. Read `exercise.md` in this folder.
6. Make rung 1: contacts I0 and I1 in series, then coil Q0.
7. Make rung 2: contacts I0 and I1 in parallel, then coil Q1.
8. Make rung 3: the OR branch of rung 2, an NC contact I2 in series, then coil Q2.
9. Download the program to the controller and set the controller to run.
10. Operate the inputs in the order that `inputs.csv` gives, and look at the outputs.

## Check your work

- Run `python tools/plcsim.py run lab02` to see the expected trace.
- If your editor can export a trace, save it as CSV with the columns `cycle`, then the inputs, then the outputs.
- Run `python tools/compare.py labs/lab02/expected.csv mytrace.csv`. It gives the first cycle that differs.
- A real controller does not have a fixed 100 ms scan. Compare the order of events at a timer edge, not only the cycle number.

## If it does not work

- Q0 comes on with one button only: you put the contacts in parallel. Put them in series.
- No input comes on: unplug the supply and check the input type against `docs/02-wiring-tables.md`.
- You cannot find the error: run `python tools/plcsim.py run lab02 --solution` and compare the reference model in `solution.py` with your logic.

## References

- IEC 61131-3:2025 (Edition 4.0): programmable controllers, programming languages. The block names in this lab come from it.
- `docs/03-safety.md`, `docs/02-wiring-tables.md`.
