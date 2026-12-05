Title: lab01 lesson: Contact and coil
Doc-ID: PLC-11
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab01: Contact and coil

## Purpose

In this lab you use a normally open contact, a normally closed contact, and a coil. You see that a contact reads a bit and a coil writes a bit.

## Safety

WARNING: Use only the 24 V DC output of the sealed plug-in adapter [P-002]. Do not do any mains wiring.

- CAUTION: Unplug the 24 V DC supply before you change any wire.

## Concepts

A contact reads one bit. A normally open (NO) contact passes power when the bit is 1. A normally closed (NC) contact passes power when the bit is 0.

You can also connect the trainer to a wall outlet. A coil writes one bit at the right end of a rung. The controller writes the output terminals at the end of the scan.

An NC contact in the program is not the same as an NC button. The stop button on this trainer is a normally open button.

Ladder:

```text
|  I0                Q0  |
|--| |-------------( )--|
|                         |
|  I0                Q1  |
|--|/|-------------( )--|
```

Structured text:

```text
Q0 := I0;      (* NO contact *)
Q1 := NOT I0;  (* NC contact *)
```

## Wiring

Use the table for your input type in `docs/02-wiring-tables.md`. This lab uses these points:

| point | device | part |
|---|---|---|
| I0 | start button, green | [P-006] |
| Q0 | green lamp | [P-009] |
| Q1 | red lamp | [P-010] |

## Steps

1. Safety: unplug the 24 V DC supply before you change any wire.
2. Connect the points in the Wiring section, if they are not already connected.
3. Connect the 24 V DC supply.
4. Open a new project in the IEC 61131-3 editor of your controller.
5. Read `exercise.md` in this folder.
6. Make rung 1: a normally open contact I0 and a coil Q0.
7. Make rung 2: a normally closed contact I0 and a coil Q1.
8. Download the program to the controller and set the controller to run.
9. Operate the inputs in the order that `inputs.csv` gives, and look at the outputs.

## Check your work

- Run `python tools/plcsim.py run lab01` to see the expected trace.
- If your editor can export a trace, save it as CSV with the columns `cycle`, then the inputs, then the outputs.
- Run `python tools/compare.py labs/lab01/expected.csv mytrace.csv`. It gives the first cycle that differs.
- A real controller does not have a fixed 100 ms scan. Compare the order of events at a timer edge, not only the cycle number.

## If it does not work

- The red lamp is on before you push the button: this is correct. The NC contact passes power when I0 is 0.
- No input comes on: unplug the supply and check the input type against `docs/02-wiring-tables.md`.
- You cannot find the error: run `python tools/plcsim.py run lab01 --solution` and compare the reference model in `solution.py` with your logic.

## References

- IEC 61131-3:2025 (Edition 4.0): programmable controllers, programming languages. The block names in this lab come from it.
- `docs/03-safety.md`, `docs/02-wiring-tables.md`.
