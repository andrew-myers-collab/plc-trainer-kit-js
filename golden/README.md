# Golden files

These files are the output of the original project `plc-trainer-kit` (Python 3.14) on the synthetic sample data in this repository. The golden tests in `tests/golden.test.js` compare the output of the port with them.

- `trace-labNN.csv`: `plcsim.py run labNN --solution --csv` for each of the 10 labs (clean cases).
- `table-lab03-solution.txt`, `table-lab05-expected.txt`: the trace tables.
- `checklabs.txt`: `checklabs.py` (clean case, exit 0).
- `doclint-clean.json`, `doclint-clean-strict.txt`: `doclint.py` on `docs labs parts` (clean case, exit 0).
- `doclint-bad.json`, `doclint-bad.txt`: `doclint.py` on `samples/bad` (planted defects, exit 1). The path separator is changed to `/`.
- `compare-*.txt`: `compare.py` on `samples/trace/` edge cases: a difference (exit 1), a short trace (exit 1), a gap in cycle (exit 2), a corrupt file (exit 2), and a match (exit 0).

Inputs are in `labs/`, `docs/`, `parts/`, and `samples/`. The tests read each file in text mode and change CRLF to LF and `\` to `/`.
