DRAFT. Not built or tested by an instructor. 24 V DC only. Not safety training.

# plc-trainer-kit-js

[![ci](https://github.com/andrew-myers-collab/plc-trainer-kit-js/actions/workflows/ci.yml/badge.svg)](https://github.com/andrew-myers-collab/plc-trainer-kit-js/actions/workflows/ci.yml)

A learner who wants to practice ladder logic and structured text usually needs a lab with a controller and real I/O. The original project, `plc-trainer-kit` (Python), gives a low-cost alternative: a parts list (by class of part, no brands) and a build guide for a small 24 V DC trainer, a 10-lab open curriculum, and a scan-cycle simulator. This repository is the same tool in JavaScript (Node, no dependencies), with the same rules and the same results on the same synthetic data, so that a reader can compare the two implementations. The simulator runs a reference model of each lab against a fixed input trace, so each lab is checked without hardware. The kit uses only the 24 V DC output of a sealed plug-in adapter. It has no wiring above 24 V DC.

## Quick start

Node 20 or later (developed on Node 22). No packages to install.

```
node bin/cli.js demo                          # lab check, one trace, doc lint
node bin/cli.js checklabs                     # check all 10 labs
node bin/cli.js run lab03 --solution          # print the seal-in trace
node bin/cli.js doclint docs labs parts       # check the docs
node --test                                   # run the tests
```

The demo exits 0 when all checks pass. Then read `docs/00-read-first.md` and `docs/03-safety.md`.

## Commands

Same names, options, output, and exit codes as the tools of the original. Each tool of the original (`plcsim.py`, `checklabs.py`, `compare.py`, `doclint.py`) is one command of `bin/cli.js`.

- `run <lab_id> [--solution] [--csv]`: without `--solution`, prints the expected trace (inputs plus `expected.csv`). With `--solution`, runs the reference model on `inputs.csv`. `--csv` prints CSV that `compare` reads. Exit 0, or 1 for an unknown lab or a bad file.
- `gen <lab_id>`: writes `expected.csv` from the reference model (for instructors).
- `checklabs [labs_dir]`: one `labNN PASS cycles=N` line per lab, then `labs=10 pass=10 fail=0`. Exit 0 all pass, 1 any fail, 2 usage.
- `compare <expected.csv> <trace.csv>`: gives the first cycle that differs. Exit 0 match, 1 differ, 2 usage or bad file.
- `doclint [--json] [--strict] PATH [PATH ...]`: doc rules DOC001 to DOC016. Exit 0 no errors, 1 errors, 2 usage. DOC008 and DOC016 are warnings; `--strict` counts them as errors.
- `demo`: runs `checklabs`, `run lab03 --solution`, and `doclint docs labs parts`. Exit 0 when all three exit 0. The original has no demo command; its CI runs the same three steps.

## Labs

| Lab | Topic | Concept |
|---|---|---|
| lab01 | Contact and coil | NO and NC contacts read a bit; a coil writes a bit |
| lab02 | AND, OR, NOT | series, parallel, and NC contacts |
| lab03 | Seal-in start/stop | an output contact holds the output; stop priority |
| lab04 | SR latch with reset priority | RS (reset priority) compared with SR (set priority) |
| lab05 | On-delay timer | TON, PT and ET |
| lab06 | Off-delay and pulse | TOF and TP |
| lab07 | Counter with reset | CTU with R, CTD with LD; edges, not scans |
| lab08 | Edge detection | R_TRIG, F_TRIG, a toggle from a one-shot |
| lab09 | Traffic light sequencer | step number plus one timer per step |
| lab10 | Tank fill | two-point level control, fill timeout, sensor fault, SR fault latch |

Each `labs/labNN/` folder has `lesson.md`, `exercise.md`, `inputs.csv`, `expected.csv`, and `solution.js`.

## Simulator rules

- SIM001: each scan reads all inputs, runs the logic top to bottom, then writes all outputs. The scan time is fixed at 100 ms.
- SIM002 TON: `ET` counts in 100 ms steps while `IN` is 1, up to `PT`; `Q` is 1 at `ET = PT`. The scan in which `IN` rises has `ET = 0`, so with `IN` up at cycle 1 and `PT = 1500 ms`, `Q` goes high at cycle 16.
- SIM003 TOF: `Q` is 1 while `IN`, and for `PT` ms after `IN` falls; `ET` counts after the fall.
- SIM004 TP: a `PT` ms pulse on a rising edge of `IN`; a new edge during the pulse has no effect.
- SIM005 CTU/CTD: count on a rising edge; `R` resets CTU, `LD` loads CTD; `Q` at `CV >= PV` (CTU) or `CV <= 0` (CTD).
- SIM006 SR/RS: SR has set priority, RS has reset priority; `Q1` is kept from scan to scan.
- SIM007 R_TRIG/F_TRIG: 1 for one scan; the first scan never gives an edge.
- SIM008: an input other than 0 or 1, or a gap in `cycle`, stops the run with an error.

A reference solution is a plain JavaScript function:

```js
const { TON, block } = require('../../src/blocks');

function scan(state, inputs) {
  const t1 = block(state, 't1', TON, 1500);
  return { Q0: t1.update(inputs.I0), T1_ET: t1.ET };
}

module.exports = { scan };
```

## Sample output

```
$ node bin/cli.js checklabs
lab01 PASS cycles=20
lab02 PASS cycles=16
lab03 PASS cycles=12
lab04 PASS cycles=20
lab05 PASS cycles=31
lab06 PASS cycles=40
lab07 PASS cycles=28
lab08 PASS cycles=20
lab09 PASS cycles=78
lab10 PASS cycles=79
labs=10 pass=10 fail=0

$ node bin/cli.js run lab03 --solution
lab03 lesson: Seal-in start/stop (reference solution, scan 100 ms)
cycle | I0 I1 | Q0 Q3
---------------------
    0 |  0  0 |  0  0
    1 |  0  0 |  0  0
    2 |  1  0 |  1  1
    3 |  1  0 |  1  1
    4 |  0  0 |  1  1
    5 |  0  0 |  1  1
    6 |  0  1 |  0  0
    7 |  0  0 |  0  0
    8 |  1  1 |  0  0
    9 |  0  0 |  0  0
   10 |  1  0 |  1  1
   11 |  0  0 |  1  1

$ node bin/cli.js doclint docs labs parts
files=26 errors=0 warnings=0
```

## Design notes

- Each lab is checked without hardware: the reference model runs on `inputs.csv`, and the result must equal `expected.csv` cycle by cycle.
- `expected.csv` comes from the reference model (`gen`). Hand-written key points in `tests/blocks.test.js` (for example, lab05 `Q` at cycle 16) stop a wrong model from writing a wrong trace that still "passes".
- The simulator does not parse ladder or structured text. The learner writes the logic in the editor of the controller; the lessons show the same logic in ladder and ST for reference.
- The doc linter enforces the safety structure: each procedure has a `Safety` section that starts with `WARNING:` or `CAUTION:`, and step 1 starts `Safety:`. It also rejects words that point to wiring above 24 V DC, voltages above 24 V DC in a step, and currents above 2 A.
- `samples/bad/` holds one-defect files for DOC003 to DOC006, DOC010, DOC011, DOC012, DOC014, and a corrupted `expected.csv`.
- JavaScript idiom: blocks are classes with an `update` method, the linter is one class with one method per rule, and each command is a function that returns its exit code and writes through a small `io` object, so the tests run commands in the same process.
- No npm dependency. `package.json` holds only name, version, scripts, and `engines`.
- Tests: `golden/` holds the output of the original on the same data. The golden tests compare the port with these files (`golden/README.md`).

## Differences from the original

- Language: JavaScript (CommonJS) instead of Python. The reference model of each lab is `solution.js`, not `solution.py`.
- One entry point, `bin/cli.js`, with one command per tool of the original. The original has one script per tool.
- Block calls use positional arguments (`rs.update(s, r1)`), not keyword arguments.
- DOC013 asks for `solution.js` where the original asks for `solution.py`. The other 15 doc rules are the same.
- The text of `docs/` and `labs/*/*.md` is copied from the original without change, so the golden doc-lint output is equal. It still names the Python commands (`python tools/plcsim.py ...`) and `solution.py`. Use the commands in this README with the JavaScript port.
- Error text for a file that cannot be opened differs (the original shows the Python error text). The exit code is the same (2 for `compare`).
- Usage errors print a short usage text of this port. The exit code is the same (2).
- The `demo` command is new in the port, as the spec of the port asks. It does not change any rule.
- Not ported: the original unit tests as such (they are replaced by the tests in `tests/`), its Python CI workflow, and `__pycache__` files. The original has no HTML, SVG, firmware, or model output, so nothing else is left out.

## Limits

- Not built or tested by an instructor. The human review list in `docs/04-instructor-notes.md` must be done before use.
- The fixed 100 ms scan is a teaching model. A real runtime has a variable scan time, so a hardware trace can differ by one or more scans at a timer edge.
- The tool does not check conformance to IEC 61131-3:2025 (Edition 4.0). Block behavior follows the common definitions of TON, TOF, TP, CTU, CTD, SR, RS, R_TRIG, and F_TRIG; confirm it against the edition that your runtime supports.
- No safety-rated functions, no emergency stop circuit, and no claim of industrial safety training. NFPA 70E (2024 edition) is named in the safety doc for awareness only.
- No vendor software instructions.
- The CSV reader handles quoted fields; it does not handle other dialects.

All data is synthetic.

## License

MIT. See `LICENSE`.
