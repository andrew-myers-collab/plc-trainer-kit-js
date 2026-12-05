Title: Trainer build guide
Doc-ID: PLC-01
Revision: A
Status: draft
Hazard-Class: low-voltage-dc
Reviewed-By:
Reviewed-Date:
---

# Trainer build guide

## Purpose

This guide tells you how to build the trainer on one base board.
The trainer has 6 inputs (3 push buttons, 1 selector switch, 2 toggle switches) and 4 outputs (3 lamps and 1 fan).
All circuits use 24 V DC. The supply is a sealed plug-in adapter that you do not open.

## Safety

WARNING: Do not open the plug-in adapter [P-002] and do not do any mains wiring. Use only its 24 V DC output.

- CAUTION: Unplug the 24 V DC supply before you change any wire.
- CAUTION: Install the fuse [P-003] before the first power-on.
- WARNING: Install the fan finger guard before the first power-on.

## Parts and tools

Parts (see `parts/parts.csv`):

- Controller [P-001], plug-in adapter [P-002], fuse holder with fuse [P-003], spare fuses [P-004].
- Barrel jack terminal adapter [P-005].
- Push buttons [P-006], selector switch [P-007], toggle switches [P-008].
- Lamps: green [P-009], red [P-010], yellow [P-011]. Fan [P-012] with flyback diode [P-013].
- Terminal block strips [P-014], hookup wire [P-015], ferrules [P-016], rail [P-017], base board [P-018], button enclosures [P-019].
- Cable ties and screws [P-021].

Tools:

- Screwdriver set, wire stripper, side cutter, crimp tool [P-016], multimeter [P-020].

Layout of the base board (top view):

```
+---------------------------------------------------------------+
|  [adapter plug] -> [barrel jack P-005] -> [fuse P-003]         |
|                                                               |
|  ===== rail P-017 ==========================================  |
|  [ controller P-001 ]  [ terminal strip +24 V ] [ strip 0 V ] |
|                                                               |
|  [ box 1: start, stop, reset, selector ]                      |
|  [ box 2: green, red, yellow lamps ]   [ toggle A ] [ toggle B]|
|                                        [ fan with guard ]     |
+---------------------------------------------------------------+
```

## Steps

1. Safety: unplug the 24 V DC supply before you change any wire.
2. Attach the rubber feet to the base board [P-018].
3. Cut the rail [P-017] to fit the board. Deburr the cut ends.
4. Attach the rail to the board with screws [P-021].
5. Clip the controller [P-001] and the two terminal strips [P-014] onto the rail.
6. Label one strip "+24 V DC" and the other strip "0 V".
7. Attach the barrel jack terminal adapter [P-005] to the board.
8. Connect a red wire from the "+" terminal of the jack adapter to the fuse holder [P-003].
9. Connect a red wire from the fuse holder to the "+24 V DC" strip.
10. Connect a blue wire from the "-" terminal of the jack adapter to the "0 V" strip.
11. Connect the controller supply terminals (L+ to "+24 V DC", M to "0 V"), as the table in `02-wiring-tables.md` shows.
12. Install the buttons [P-006] and the selector switch [P-007] in box 1 [P-019].
13. Install the lamps [P-009] [P-010] [P-011] in box 2 [P-019].
14. Attach the toggle switches [P-008] and the fan [P-012] to the board.
15. Install the flyback diode [P-013] across the fan terminals, with the band to the + terminal.
16. Wire the inputs and outputs as the sinking or sourcing table in `02-wiring-tables.md` shows.
17. Crimp a ferrule [P-016] on each stranded wire end before it goes into a screw terminal.
18. Tie the wires to the board with cable ties [P-021].
19. Ask a second person to check each wire against the wiring table.
20. Set the multimeter [P-020] to continuity. Make sure that there is no continuity between "+24 V DC" and "0 V".
21. Plug in the adapter. Measure the voltage between the two strips. It must be 24 V DC (plus or minus 1 V).

## Check your work

- The controller power lamp comes on when you plug in the adapter.
- Each input lamp on the controller comes on when you push its button or set its switch.
- Each output lamp or the fan operates when you force its output in the editor of the controller.

## If it does not work

- No power on the controller: unplug the adapter, then check the fuse and the polarity of the jack wires.
- The fuse opens at power-on: unplug the adapter and look for a short circuit between "+24 V DC" and "0 V".
- An input does not come on: check if your controller has sinking or sourcing inputs, and use the correct table.
- The fan does not turn: check the diode direction. A reversed diode causes a short circuit across the output.

## References

- `02-wiring-tables.md`, `03-safety.md`, `parts/parts.csv`.
- The data sheet of your controller (input type, output type, current per output).
