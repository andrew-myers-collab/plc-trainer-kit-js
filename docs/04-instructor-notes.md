Title: Instructor notes
Doc-ID: PLC-04
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# Instructor notes

## Purpose

These notes help an instructor run the 10 labs and keep the lab files correct.

## Lab files

Each folder `labs/labNN/` has five files:

- `lesson.md`: the concept, the wiring, and the steps.
- `exercise.md`: the task, the inputs and outputs, and the required behavior.
- `inputs.csv`: one row per scan (`cycle,I0,I1,...`), values 0 or 1.
- `expected.csv`: one row per scan (`cycle,Q0,...` and timer `Tn_ET` columns in ms).
- `solution.py`: the reference model, a `scan(state, inputs)` function that uses the `plcsim` blocks.

## Simulator model

- The scan time is fixed at 100 ms.
- Each scan reads all inputs, runs the logic from top to bottom, then writes all outputs.
- A timer counts from the scan in which its event occurs. That scan has `ET = 0`. Each later scan adds 100 ms.
- Example (lab05): `IN` rises at cycle 1 and `PT = 1500 ms`, so `Q` goes high at cycle 16.
- `R_TRIG` and `F_TRIG` never report an edge on the first scan.
- `TP` and the counters see a rising edge on the first scan if the input is 1. This agrees with the usual runtime behavior.

## Commands

1. Safety: keep the trainer unplugged while you run the checks below. They need no hardware.
2. Run `python tools/checklabs.py`. Each lab must show PASS.
3. Run `python tools/doclint.py docs labs parts`. The result must show zero errors.
4. Run `python -m unittest discover -s tests`. All tests must pass.
5. If you change a reference solution on purpose, run `python tools/plcsim.py gen labNN` to write a new `expected.csv`.
6. Then run the tests again. The key-point tests in `tests/test_labs.py` stop an incorrect trace.

## Points to teach

- The stop button in the labs is a normally open button. Real machines use a normally closed stop contact, so that a broken wire stops the machine. Tell the learners this in lab01 and lab03.
- A real runtime has a scan time that changes from scan to scan. A learner trace from real hardware can differ by one or more scans at a timer edge. Tell the learners to compare the order of events, and not only the cycle number.
- The kit teaches logic. It does not teach machine safety, and it does not make a learner ready for industrial work.

## Before the kit goes public

- Build one trainer by the guide. Record the build time and each fault.
- Ask a qualified electrician or instructor to review the 24 V DC wiring, the fuse, and the enclosure advice.
- Run all 10 labs on a real controller. Record where the scan time differs from 100 ms.
- Ask a novice learner to do the labs. Correct each step that the learner cannot follow.
- Check the input wiring (sinking or sourcing) against the data sheet of the real controller.
- Check the parts list for availability and rating. Make sure that no part is a device for supply above 24 V DC.
- Review the claims. The text must not say that the learner is trained for industrial work.
- Set `Status: reviewed`, `Reviewed-By`, and `Reviewed-Date` in each document after the checks.
