Title: Wiring tables
Doc-ID: PLC-02
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# Wiring tables

## Purpose

These tables give each terminal connection of the trainer.
Use the sinking table if your controller has sinking inputs. Use the sourcing table if it has sourcing inputs.
The outputs are the same in the two tables: sourcing transistor outputs, with the load between the output and 0 V.

Terms:

- Sinking input: current flows into the input. The input common goes to 0 V, and the switch connects the input to +24 V DC.
- Sourcing input: current flows out of the input. The input common goes to +24 V DC, and the switch connects the input to 0 V.

## Safety

WARNING: Use only the 24 V DC output of the sealed plug-in adapter [P-002]. Do no mains wiring.

- CAUTION: Unplug the 24 V DC supply before you change any wire.
- CAUTION: Read the data sheet of your controller before you select a table. The wrong table can damage an input.

## Parts and tools

- Controller [P-001], terminal strips [P-014], hookup wire [P-015], ferrules [P-016].
- Multimeter [P-020].

## Steps

1. Safety: unplug the 24 V DC supply before you change any wire.
2. Find the input type (sinking or sourcing) in the data sheet of your controller.
3. Select the table for that input type.
4. Connect each row of the table, from the top down.
5. Mark each row in pencil when you complete it.
6. Ask a second person to check each row.
7. Connect the 24 V DC supply and do the input and output checks below.

Supply and outputs (the same for the two input types):

| point | type | device | terminal | voltage | sink_or_source |
|---|---|---|---|---|---|
| L+ | supply | controller supply + | L+ | 24 V DC | n/a |
| M | supply | controller supply - | M | 0 V | n/a |
| Q0 | DO | green lamp [P-009] | Q0 to lamp +, lamp - to 0 V strip | 24 V DC | sourcing |
| Q1 | DO | red lamp [P-010] | Q1 to lamp +, lamp - to 0 V strip | 24 V DC | sourcing |
| Q2 | DO | yellow lamp [P-011] | Q2 to lamp +, lamp - to 0 V strip | 24 V DC | sourcing |
| Q3 | DO | fan [P-012] with diode [P-013] | Q3 to fan +, fan - to 0 V strip | 24 V DC | sourcing |
| 2M | common | output common | 2M to 0 V strip | 0 V | sourcing |

Sinking inputs (input common to 0 V, switch to +24 V DC):

| point | type | device | terminal | voltage | sink_or_source |
|---|---|---|---|---|---|
| 1M | common | input common | 1M to 0 V strip | 0 V | sinking |
| I0 | DI | start button, green [P-006] | +24 V DC strip to button, button to I0 | 12 V DC | sinking |
| I1 | DI | stop button, red [P-006] | +24 V DC strip to button, button to I1 | 24 V DC | sinking |
| I2 | DI | reset button, black [P-006] | +24 V DC strip to button, button to I2 | 24 V DC | sinking |
| I3 | DI | selector switch [P-007] | +24 V DC strip to switch, switch to I3 | 24 V DC | sinking |
| I4 | DI | toggle A, low level [P-008] | +24 V DC strip to switch, switch to I4 | 24 V DC | sinking |
| I5 | DI | toggle B, high level [P-008] | +24 V DC strip to switch, switch to I5 | 24 V DC | sinking |

Sourcing inputs (input common to +24 V DC, switch to 0 V):

| point | type | device | terminal | voltage | sink_or_source |
|---|---|---|---|---|---|
| 1M | common | input common | 1M to +24 V DC strip | 24 V DC | sourcing |
| I0 | DI | start button, green [P-006] | 0 V strip to button, button to I0 | 0 V | sourcing |
| I1 | DI | stop button, red [P-006] | 0 V strip to button, button to I1 | 0 V | sourcing |
| I2 | DI | reset button, black [P-006] | 0 V strip to button, button to I2 | 0 V | sourcing |
| I3 | DI | selector switch [P-007] | 0 V strip to switch, switch to I3 | 0 V | sourcing |
| I4 | DI | toggle A, low level [P-008] | 0 V strip to switch, switch to I4 | 0 V | sourcing |
| I5 | DI | toggle B, high level [P-008] | 0 V strip to switch, switch to I5 | 0 V | sourcing |

## Check your work

- Push each button and set each switch. The matching input lamp on the controller comes on.
- Force each output in the editor of the controller. The matching lamp or the fan comes on.
- Measure the voltage at each output terminal when it is on. It must be near 24 V DC.

## If it does not work

- No input lamp comes on: the input type is possibly wrong. Unplug the supply and use the other table.
- One input does not come on: check the button contact with the multimeter on continuity, with the supply unplugged.
- An output does not come on: check the output common (2M) and the lamp polarity.

## References

- `01-build-guide.md`, `03-safety.md`.
- The data sheet of your controller.
- Record each fault that you find during the build here, with the date and the fix.
