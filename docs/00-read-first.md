Title: Read first
Doc-ID: PLC-00
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# Read first

Status: not tested by an instructor

This kit teaches logic; it is not safety training.

## Purpose

This kit lets one learner practice ladder logic and structured text on a small trainer.
The trainer uses a small controller, a 24 V DC plug-in adapter, push buttons, a selector switch, lamps, and a small fan.
Each lab has a Python reference model. The simulator `tools/plcsim.py` checks each lab without hardware.

## Limits

- WARNING: The kit uses only the 24 V DC output of a sealed plug-in adapter. Do not do any mains wiring for this kit.
- The maximum voltage in the kit is 24 V DC. The maximum current is 2 A.
- The kit has no safety-rated functions. Do not use it to control a real machine.
- The kit does not make a learner ready for industrial work. It is not certified for any training program.

## Order of work

1. Read `03-safety.md`.
2. Read `01-build-guide.md` and build the trainer.
3. Read `02-wiring-tables.md` and select the sinking or the sourcing table for your controller.
4. Do the labs in order, from `labs/lab01` to `labs/lab10`.
5. Instructors: read `04-instructor-notes.md`.

## Files

- `docs/`: build guide, wiring tables, safety, instructor notes.
- `parts/parts.csv`: the parts list, by class of part. It names no brand.
- `labs/labNN/`: lesson, exercise, inputs, expected trace, reference solution.
- `tools/`: simulator, lab checker, trace compare, document linter.
