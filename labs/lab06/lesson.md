Title: lab06 lesson: Off-delay and pulse (TOF, TP)
Doc-ID: PLC-16
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab06: Off-delay and pulse (TOF, TP)

## Purpose

In this lab you use an off-delay timer and a pulse timer, and you compare them with the TON of lab05.

## Safety

WARNING: Use only the 24 V DC output of the sealed plug-in adapter [P-002]. Do not do any mains wiring.

- CAUTION: Unplug the 24 V DC supply before you change any wire.

## Concepts

The TOF block sets `Q` to 1 while `IN` is 1. After `IN` goes to 0, `Q` stays 1 for `PT` ms. `ET` counts after the fall.

The TP block makes one pulse of `PT` ms on a rising edge of `IN`. A new edge during the pulse has no effect.

A TOF can keep a fan on for a short time after a stop. A TP can give a pulse of fixed length from a push of any length.

Ladder:

```text
|  I0      +-----+       Q0  |
|--| |-----|IN  Q|------( )--|
|  T#800ms |PT ET|  (TOF T1)  |
|          +-----+            |
|  I1      +-----+       Q1  |
|--| |-----|IN  Q|------( )--|
|  T#500ms |PT ET|  (TP T2)   |
|          +-----+            |
```

Structured text:

```text
T1(IN := I0, PT := T#800MS);   (* TOF *)
Q0 := T1.Q;
T2(IN := I1, PT := T#500MS);   (* TP *)
Q1 := T2.Q;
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
6. Add a TOF block instance T1 with PT = T#800MS. Connect I0 to IN and Q to Q0.
7. Add a TP block instance T2 with PT = T#500MS. Connect I1 to IN and Q to Q1.
8. Show T1.ET and T2.ET in a watch table.
9. Download the program to the controller and set the controller to run.
10. Operate the inputs in the order that `inputs.csv` gives, and look at the outputs.

## Check your work

- Run `python tools/plcsim.py run lab06` to see the expected trace.
- If your editor can export a trace, save it as CSV with the columns `cycle`, then the inputs, then the outputs.
- Run `python tools/compare.py labs/lab06/expected.csv mytrace.csv`. It gives the first cycle that differs.
- A real controller does not have a fixed 100 ms scan. Compare the order of events at a timer edge, not only the cycle number.

## If it does not work

- Q1 stays on while you hold I1: you used TON or a contact, not TP.
- No input comes on: unplug the supply and check the input type against `docs/02-wiring-tables.md`.
- You cannot find the error: run `python tools/plcsim.py run lab06 --solution` and compare the reference model in `solution.py` with your logic.

## References

- IEC 61131-3:2025 (Edition 4.0): programmable controllers, programming languages. The block names in this lab come from it.
- `docs/03-safety.md`, `docs/02-wiring-tables.md`.
