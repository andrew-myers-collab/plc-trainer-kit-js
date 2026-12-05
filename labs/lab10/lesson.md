Title: lab10 lesson: Tank fill with level switches and a fault latch
Doc-ID: PLC-20
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab10: Tank fill with level switches and a fault latch

## Purpose

In this lab you control a pump (the fan) that fills a tank between a low and a high level switch. A fault latch stops the pump on a fault.

## Safety

WARNING: Use only the 24 V DC output of the sealed plug-in adapter [P-002]. Do not do any mains wiring.

- CAUTION: Unplug the 24 V DC supply before you change any wire.
- WARNING: Keep fingers and hair away from the fan blades. Install the finger guard before power-on.
- CAUTION: The toggle switches act as level switches. There is no liquid in this lab. Do not connect a real pump.

## Concepts

The pump starts when the level is below the low switch, and stops at the high switch. This is two-point (hysteresis) control.

The fault latch is an SR block. A fault sets it. The reset button clears it only when the fault is gone, because set has priority.

Two faults are checked: the high switch is on and the low switch is off for 500 ms (a sensor fault), and the pump runs for 3000 ms without the high switch (a fill timeout).

Ladder:

```text
(see the structured text)
```

Structured text:

```text
Auto := (I0 OR Auto) AND NOT I1;
T1(IN := I5 AND NOT I4, PT := T#500MS);   (* sensor fault *)
T2(IN := Pump, PT := T#3000MS);          (* fill timeout *)
Fault(S1 := T1.Q OR T2.Q, R := I2);
Pump := Auto AND I3 AND NOT Fault.Q1 AND NOT I5 AND (NOT I4 OR Pump);
Q0 := Auto; Q1 := Fault.Q1; Q2 := NOT I4; Q3 := Pump;
```

## Wiring

Use the table for your input type in `docs/02-wiring-tables.md`. This lab uses these points:

| point | device | part |
|---|---|---|
| I0 | start button, green | [P-006] |
| I1 | stop button, red | [P-006] |
| I2 | reset button, black | [P-006] |
| I3 | selector switch | [P-007] |
| I4 | toggle A (low level switch) | [P-008] |
| I5 | toggle B (high level switch) | [P-008] |
| Q0 | green lamp | [P-009] |
| Q1 | red lamp | [P-010] |
| Q2 | yellow lamp | [P-011] |
| Q3 | fan | [P-012] |

## Steps

1. Safety: unplug the 24 V DC supply before you change any wire.
2. Connect the points in the Wiring section, if they are not already connected.
3. Connect the 24 V DC supply.
4. Open a new project in the IEC 61131-3 editor of your controller.
5. Read `exercise.md` in this folder.
6. Make the auto mode seal-in from lab03 with I0 and I1.
7. Add T1 (TON, 500 ms) for the sensor fault: I5 is 1 and I4 is 0.
8. Add T2 (TON, 3000 ms) for the fill timeout: the pump was on in the last scan.
9. Add an SR block for the fault: S1 is T1.Q OR T2.Q, R is I2.
10. Make the pump rung: auto, I3, no fault, no high level, and (low level off OR pump seal-in).
11. Connect the outputs Q0 to Q3.
12. Download the program to the controller and set the controller to run.
13. Operate the inputs in the order that `inputs.csv` gives, and look at the outputs.

## Check your work

- Run `python tools/plcsim.py run lab10` to see the expected trace.
- If your editor can export a trace, save it as CSV with the columns `cycle`, then the inputs, then the outputs.
- Run `python tools/compare.py labs/lab10/expected.csv mytrace.csv`. It gives the first cycle that differs.
- A real controller does not have a fixed 100 ms scan. Compare the order of events at a timer edge, not only the cycle number.

## If it does not work

- The pump starts and stops in each scan between the two switches: the pump seal-in is missing.
- The reset clears the fault while the fault is still present: you used RS. Use SR, so that set has priority.
- No input comes on: unplug the supply and check the input type against `docs/02-wiring-tables.md`.
- You cannot find the error: run `python tools/plcsim.py run lab10 --solution` and compare the reference model in `solution.py` with your logic.

## References

- IEC 61131-3:2025 (Edition 4.0): programmable controllers, programming languages. The block names in this lab come from it.
- `docs/03-safety.md`, `docs/02-wiring-tables.md`.
