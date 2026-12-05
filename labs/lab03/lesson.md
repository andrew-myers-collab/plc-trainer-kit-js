Title: lab03 lesson: Seal-in start/stop
Doc-ID: PLC-13
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab03: Seal-in start/stop

## Purpose

In this lab you make a start/stop circuit that keeps the fan on after you release the start button.

## Safety

WARNING: Use only the 24 V DC output of the sealed plug-in adapter [P-002]. Do not do any mains wiring.

- CAUTION: Unplug the 24 V DC supply before you change any wire.
- WARNING: Keep fingers and hair away from the fan blades. Install the finger guard before power-on.

## Concepts

A seal-in contact is a contact of the output in parallel with the start button. It keeps the coil on after the start button opens.

The stop contact is in series after the parallel branch. When the stop and the start buttons are pushed in the same scan, the output goes off. This is stop priority.

On a real machine, the stop button is a normally closed button, so that a broken wire stops the machine. This trainer uses a normally open stop button to keep the trace simple.

Ladder:

```text
|  I0          I1       Q0  |
|--+-| |-+----|/|-----( )--|
|  |  Q0  |                 |
|  +-| |--+                 |
|                           |
|  Q0                   Q3  |
|--| |----------------( )--|
```

Structured text:

```text
Q0 := (I0 OR Q0) AND NOT I1;  (* seal-in, stop priority *)
Q3 := Q0;                      (* fan *)
```

## Wiring

Use the table for your input type in `docs/02-wiring-tables.md`. This lab uses these points:

| point | device | part |
|---|---|---|
| I0 | start button, green | [P-006] |
| I1 | stop button, red | [P-006] |
| Q0 | green lamp | [P-009] |
| Q3 | fan | [P-012] |

## Steps

1. Safety: unplug the 24 V DC supply before you change any wire.
2. Connect the points in the Wiring section, if they are not already connected.
3. Connect the 24 V DC supply.
4. Open a new project in the IEC 61131-3 editor of your controller.
5. Read `exercise.md` in this folder.
6. Make rung 1: I0 in parallel with a contact of Q0, then an NC contact I1 in series, then coil Q0.
7. Make rung 2: a contact Q0 and coil Q3.
8. Download the program to the controller and set the controller to run.
9. Operate the inputs in the order that `inputs.csv` gives, and look at the outputs.

## Check your work

- Run `python tools/plcsim.py run lab03` to see the expected trace.
- If your editor can export a trace, save it as CSV with the columns `cycle`, then the inputs, then the outputs.
- Run `python tools/compare.py labs/lab03/expected.csv mytrace.csv`. It gives the first cycle that differs.
- A real controller does not have a fixed 100 ms scan. Compare the order of events at a timer edge, not only the cycle number.

## If it does not work

- The fan stops when you release the start button: the seal-in contact Q0 is missing or not in parallel with I0.
- Start and stop together turn the fan on: the stop contact is inside the parallel branch. Move it after the branch.
- No input comes on: unplug the supply and check the input type against `docs/02-wiring-tables.md`.
- You cannot find the error: run `python tools/plcsim.py run lab03 --solution` and compare the reference model in `solution.py` with your logic.

## References

- IEC 61131-3:2025 (Edition 4.0): programmable controllers, programming languages. The block names in this lab come from it.
- `docs/03-safety.md`, `docs/02-wiring-tables.md`.
