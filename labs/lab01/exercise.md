Title: lab01 exercise: Contact and coil
Doc-ID: PLC-21
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# lab01 exercise: Contact and coil

## Goal

In this lab you use a normally open contact, a normally closed contact, and a coil. You see that a contact reads a bit and a coil writes a bit.

## Inputs and outputs

| signal | direction | meaning |
|---|---|---|
| I0 | input | start button: 1 when pushed |
| Q0 | output | green lamp: on when I0 is 1 |
| Q1 | output | red lamp: on when I0 is 0 |

## Required behavior

- Q0 is 1 when I0 is 1.
- Q1 is 1 when I0 is 0.
- Q0 and Q1 are never 1 in the same scan.

## Hints

- Use one rung for each output.
- In structured text, `NOT` gives the function of an NC contact.

## Expected trace

Run `python tools/plcsim.py run lab01` to see the expected trace. It has 20 cycles of 100 ms. The columns are in `expected.csv`.

Key points:

- Cycles 0 to 3: I0 is 0, so Q0 is 0 and Q1 is 1.
- Cycles 4 to 8: I0 is 1, so Q0 is 1 and Q1 is 0.
