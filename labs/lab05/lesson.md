Title: lab05 lesson: On-delay timer (TON)
Doc-ID: PLC-15
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab05: On-delay timer (TON)

## Purpose

In this lab you use an on-delay timer. The lamp comes on only after the button is held for 1500 ms.

## Safety

WARNING: Use only the 24 V DC output of the sealed plug-in adapter [P-002]. Do not do any mains wiring.

- CAUTION: Unplug the 24 V DC supply before you change any wire.

## Concepts

The TON block has an input `IN`, a preset time `PT`, an output `Q`, and an elapsed time `ET`.

While `IN` is 1, `ET` counts up. `Q` goes to 1 when `ET` reaches `PT`. When `IN` goes to 0, `ET` and `Q` go to 0.

In the simulator, the scan in which `IN` rises has `ET = 0`, and each later scan adds 100 ms. If `IN` rises at cycle 1 and `PT` is 1500 ms, `Q` goes to 1 at cycle 16.

A short push does not start the output. This is a common way to ignore a short signal.

Ladder:

```text
|  I0      +-----+       Q0  |
|--| |-----|IN  Q|------( )--|
|  T#1500ms|PT ET|--T1_ET     |
|          +-----+  (TON)     |
```

Structured text:

```text
T1(IN := I0, PT := T#1500MS);
Q0 := T1.Q;
T1_ET := TIME_TO_INT(T1.ET);  (* ms *)
```

## Wiring

Use the table for your input type in `docs/02-wiring-tables.md`. This lab uses these points:

| point | device | part |
|---|---|---|
| I0 | start button, green | [P-006] |
| Q0 | green lamp | [P-009] |

## Steps

1. Safety: unplug the 24 V DC supply before you change any wire.
2. Connect the points in the Wiring section, if they are not already connected.
3. Connect the 24 V DC supply.
4. Open a new project in the IEC 61131-3 editor of your controller.
5. Read `exercise.md` in this folder.
6. Add a TON block instance T1 with PT = T#1500MS.
7. Connect I0 to IN and Q of T1 to Q0.
8. Show T1.ET in a watch table.
9. Download the program to the controller and set the controller to run.
10. Operate the inputs in the order that `inputs.csv` gives, and look at the outputs.

## Check your work

- Run `python tools/plcsim.py run lab05` to see the expected trace.
- If your editor can export a trace, save it as CSV with the columns `cycle`, then the inputs, then the outputs.
- Run `python tools/compare.py labs/lab05/expected.csv mytrace.csv`. It gives the first cycle that differs.
- A real controller does not have a fixed 100 ms scan. Compare the order of events at a timer edge, not only the cycle number.

## If it does not work

- Q0 comes on at once: PT is 0 or is not connected.
- Q0 stays on after you release I0: you used TOF, not TON.
- No input comes on: unplug the supply and check the input type against `docs/02-wiring-tables.md`.
- You cannot find the error: run `python tools/plcsim.py run lab05 --solution` and compare the reference model in `solution.py` with your logic.

## References

- IEC 61131-3:2025 (Edition 4.0): programmable controllers, programming languages. The block names in this lab come from it.
- `docs/03-safety.md`, `docs/02-wiring-tables.md`.
