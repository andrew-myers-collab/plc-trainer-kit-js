Title: lab09 lesson: Traffic light sequencer
Doc-ID: PLC-19
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab09: Traffic light sequencer

## Purpose

In this lab you make a sequence of steps with timers: red, green, yellow, then red again.

## Safety

WARNING: Use only the 24 V DC output of the sealed plug-in adapter [P-002]. Do not do any mains wiring.

- CAUTION: Unplug the 24 V DC supply before you change any wire.

## Concepts

A sequencer keeps a step number. Each step turns on its outputs and starts its timer. When the timer is done, the sequencer goes to the next step.

The red step is the safe step. When the selector is off, the sequencer goes to the red step and stays there.

The next step's timer starts in the scan after the step change. So green and yellow are on for their PT plus one scan (100 ms).

Ladder:

```text
(the reference solution is a step sequencer; see the structured text)
```

Structured text:

```text
CASE Step OF
  0: (* red *)    IF T_RED.Q THEN Step := 1; END_IF;
  1: (* green *)  IF T_GREEN.Q THEN Step := 2; END_IF;
  2: (* yellow *) IF T_YELLOW.Q THEN Step := 0; END_IF;
END_CASE;
IF NOT I3 THEN Step := 0; END_IF;
```

## Wiring

Use the table for your input type in `docs/02-wiring-tables.md`. This lab uses these points:

| point | device | part |
|---|---|---|
| I3 | selector switch | [P-007] |
| Q0 | green lamp | [P-009] |
| Q1 | red lamp | [P-010] |
| Q2 | yellow lamp | [P-011] |

## Steps

1. Safety: unplug the 24 V DC supply before you change any wire.
2. Connect the points in the Wiring section, if they are not already connected.
3. Connect the 24 V DC supply.
4. Open a new project in the IEC 61131-3 editor of your controller.
5. Read `exercise.md` in this folder.
6. Make a variable Step: 0 = red, 1 = green, 2 = yellow.
7. Add three TON instances: red PT = T#2000MS, green PT = T#2000MS, yellow PT = T#1000MS.
8. Set the IN of each timer to 1 when I3 is 1 and Step is the timer's step.
9. Change Step when the timer of the current step is done.
10. When I3 is 0, set Step to 0.
11. Set Q1 when Step is 0. Set Q0 when Step is 1 and I3 is 1. Set Q2 when Step is 2 and I3 is 1.
12. Download the program to the controller and set the controller to run.
13. Operate the inputs in the order that `inputs.csv` gives, and look at the outputs.

## Check your work

- Run `python tools/plcsim.py run lab09` to see the expected trace.
- If your editor can export a trace, save it as CSV with the columns `cycle`, then the inputs, then the outputs.
- Run `python tools/compare.py labs/lab09/expected.csv mytrace.csv`. It gives the first cycle that differs.
- A real controller does not have a fixed 100 ms scan. Compare the order of events at a timer edge, not only the cycle number.

## If it does not work

- Two lamps are on in the same scan: an output uses a timer bit, not the step number.
- The sequence does not start again after I3 goes off and on: the timers do not reset. Set the timer IN to 0 when I3 is 0.
- No input comes on: unplug the supply and check the input type against `docs/02-wiring-tables.md`.
- You cannot find the error: run `python tools/plcsim.py run lab09 --solution` and compare the reference model in `solution.py` with your logic.

## References

- IEC 61131-3:2025 (Edition 4.0): programmable controllers, programming languages. The block names in this lab come from it.
- `docs/03-safety.md`, `docs/02-wiring-tables.md`.
