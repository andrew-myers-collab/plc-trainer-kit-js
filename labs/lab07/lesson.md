Title: lab07 lesson: Counter (CTU, CTD) with reset
Doc-ID: PLC-17
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab07: Counter (CTU, CTD) with reset

## Purpose

In this lab you count button pushes with an up counter and a down counter, and you reset and load them.

## Safety

WARNING: Use only the 24 V DC output of the sealed plug-in adapter [P-002]. Do not do any mains wiring.

- CAUTION: Unplug the 24 V DC supply before you change any wire.

## Concepts

The CTU block adds 1 to `CV` on each rising edge of `CU`. `Q` is 1 when `CV` is equal to or more than `PV`. `R` sets `CV` to 0.

The CTD block subtracts 1 from `CV` on each rising edge of `CD`. `Q` is 1 when `CV` is 0 or less. `LD` sets `CV` to `PV`.

A counter counts edges, not scans. A button held for many scans counts one time.

Ladder:

```text
|  I0      +------+      Q0  |
|--| |-----|CU   Q|-----( )--|
|  I2      |      |  (CTU C1) |
|--| |-----|R     |  PV = 3   |
|          +------+           |
|  I1      +------+      Q1  |
|--| |-----|CD   Q|-----( )--|
|  I2      |      |  (CTD C2) |
|--| |-----|LD    |  PV = 2   |
|          +------+           |
```

Structured text:

```text
C1(CU := I0, R := I2, PV := 3);
Q0 := C1.Q;
C2(CD := I1, LD := I2, PV := 2);
Q1 := C2.Q;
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

## Steps

1. Safety: unplug the 24 V DC supply before you change any wire.
2. Connect the points in the Wiring section, if they are not already connected.
3. Connect the 24 V DC supply.
4. Open a new project in the IEC 61131-3 editor of your controller.
5. Read `exercise.md` in this folder.
6. Add a CTU block instance C1 with PV = 3. Connect I0 to CU, I2 to R, and Q to Q0.
7. Add a CTD block instance C2 with PV = 2. Connect I1 to CD, I2 to LD, and Q to Q1.
8. Show C1.CV and C2.CV in a watch table.
9. Download the program to the controller and set the controller to run.
10. Operate the inputs in the order that `inputs.csv` gives, and look at the outputs.

## Check your work

- Run `python tools/plcsim.py run lab07` to see the expected trace.
- If your editor can export a trace, save it as CSV with the columns `cycle`, then the inputs, then the outputs.
- Run `python tools/compare.py labs/lab07/expected.csv mytrace.csv`. It gives the first cycle that differs.
- A real controller does not have a fixed 100 ms scan. Compare the order of events at a timer edge, not only the cycle number.

## If it does not work

- The counter counts many times for one push: you counted scans with an addition in each scan. Use the counter block, which counts edges.
- No input comes on: unplug the supply and check the input type against `docs/02-wiring-tables.md`.
- You cannot find the error: run `python tools/plcsim.py run lab07 --solution` and compare the reference model in `solution.py` with your logic.

## References

- IEC 61131-3:2025 (Edition 4.0): programmable controllers, programming languages. The block names in this lab come from it.
- `docs/03-safety.md`, `docs/02-wiring-tables.md`.
