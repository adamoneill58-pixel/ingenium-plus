# v2.1 requirement / evidence / implementation ledger

29 December 2026. Status records observed release acceptance, not intent. FAIL includes implementation or verification still outstanding; BLOCKED means a named external dependency. See CHECKPOINT.md for baseline evidence.

| ID | Status | Specification / affected implementation | Evidence and next action |
| --- | --- | --- | --- |
| G01 | FAIL | §6.3 public default / CampusWorkspace, Explore | Remove public persona/people defaults, retain explicit simulation |
| G02 | FAIL | §6.5 projection / graph.ts, NetworkCanvas | Test bounded overview, one-result search, accurate matches/context |
| G03 | FAIL | §6.6 interaction / NetworkCanvas | Test mounted renderer, groups, depth 1–3, pin/back/fit/zoom |
| G04 | FAIL | §6.4 semantics / graph.ts, network API, v2.json | Audit legacy edges, verify typed edge evidence and quarantine |
| G05 | FAIL | §6.5 trace / graph.ts | Direct/inverse/alternate/no-route/scope/hub/cycle tests and browser |
| G06 | FAIL | §10 state / CampusWorkspace, CalendarWorkspace | Query round trip, back/reload and view match counts |
| G07 | FAIL | §6.6 accessibility / graph explorer | HTML relational actions, mobile/keyboard/zoom/reduced motion checks |
| D01 | FAIL | §7 schema and privacy | Before/after graph audit and validation required |
| D02 | FAIL | §8–9 20 records and source sweep | Existing register retained; fresh review, all ten local sweeps pending |
| D03 | FAIL | §9 BMC / student-pilot | MTU form, HKA conflicting instructions and other-partner login checks |
| D04 | FAIL | §9 Rouen | Source rechecked; UI/graph sending partners and physical/virtual tests pending |
| D05 | FAIL | §9 conflict cases | Existing field-specific guards retained; recheck all source cases |
| D06 | FAIL | §7/10 planner, ICS | Baseline tests pass; confirm candidate and compare/conflicts |
| D07 | FAIL | §5.1 funding worksheet | Implement cash flow vs shortfall, no double count, local private values |
| D08 | FAIL | §5.2/10 checklist and FAQ | Existing flows retained; source review and local annex tests pending |
| D09 | FAIL | §5.4–6 verified discovery | Review career/community leads; no invented external places |
| I01 | FAIL | §12 import and contract | Existing staged importer retained; run fixture/candidate/replay and negative cases |
| Q01 | FAIL | §15 tests | Baseline 116 PASS; candidate full suite/lint/typecheck/build required |
| Q02 | FAIL | §15 browser | Actual baseline and candidate browser journeys required |
| Q03 | FAIL | §15 performance | Baseline gzip known; comparable browser/algorithm measurements required |
| Q04 | FAIL | §15 review preview | Verify project production branch, feature push/READY SHA/PR/rendered preview |
| E01 | BLOCKED | §16 field test | Existing task pack retained. Recruitment/consent/actual people conditional; zero results invented |
| E02 | FAIL | §19 handover | Checkpoint and restored pilot handover present; source register/ADR/owner contract pending |

Six-proposal traceability: funding → D07; inclusive applications → D03/D04/D08; calendar/support → D02/D05/D06/D08; careers → D09; learning/recognition → G04/G05/D06/D08/D09; societies/staff → G01/D09. Institutional decisions remain with the relevant owners.
