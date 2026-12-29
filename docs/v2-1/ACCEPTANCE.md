# v2.1 requirement / evidence / implementation ledger

29 December 2026. Status records observed release acceptance, not intent. FAIL includes implementation or verification still outstanding; BLOCKED means a named external dependency. See CHECKPOINT.md for baseline evidence.

| ID | Status | Specification / affected implementation | Evidence and next action |
| --- | --- | --- | --- |
| G01 | PASS | §6.3 public default / CampusWorkspace, Explore | 133-test candidate and Safari: public default, 258 records, no persona, visible separate simulation opt-in |
| G02 | FAIL | §6.5 projection / graph.ts, NetworkCanvas | Test bounded overview, one-result search, accurate matches/context |
| G03 | FAIL | §6.6 interaction / NetworkCanvas | Test mounted renderer, groups, depth 1–3, pin/back/fit/zoom |
| G04 | FAIL | §6.4 semantics / graph.ts, network API, v2.json | Audit legacy edges, verify typed edge evidence and quarantine |
| G05 | FAIL | §6.5 trace / graph.ts | Direct/inverse/alternate/no-route/scope/hub/cycle tests and browser |
| G06 | FAIL | §10 state / CampusWorkspace, CalendarWorkspace | Query round trip, back/reload and view match counts |
| G07 | FAIL | §6.6 accessibility / graph explorer | HTML relational actions, mobile/keyboard/zoom/reduced motion checks |
| D01 | FAIL | §7 schema and privacy | Before/after and 1,145 per-edge dispositions in docs/data-reviews/2026-12-29-graph.json; validator and privacy tests pass. Remaining individual source reviews held |
| D02 | FAIL | §8–9 20 records and source sweep | Existing register retained; fresh review, all ten local sweeps pending |
| D03 | PASS | §9 BMC / student-pilot | 29 Dec browser: MTU institutional login boundary; HKA form now says use SSO. Official LMS login boundary checked. Route regression tests pass; no submission |
| D04 | FAIL | §9 Rouen | Source rechecked; UI/graph sending partners and physical/virtual tests pending |
| D05 | FAIL | §9 conflict cases | Existing field-specific guards retained; recheck all source cases |
| D06 | FAIL | §7/10 planner, ICS | Baseline tests pass; confirm candidate and compare/conflicts |
| D07 | FAIL | §5.1 funding worksheet | Implement cash flow vs shortfall, no double count, local private values |
| D08 | FAIL | §5.2/10 checklist and FAQ | Existing flows retained; source review and local annex tests pending |
| D09 | FAIL | §5.4–6 verified discovery | Review career/community leads; no invented external places |
| I01 | FAIL | §12 import and contract | Fixture/candidate/replay PASS, existing negative cases PASS; graph-edge import and expanded UOC/WP3 contract pending |
| Q01 | FAIL | §15 tests | Baseline 116 PASS; candidate 133 PASS + lint/typecheck/build. URL syntax passes; live sweep has 2 unresolved 404s. See VERIFICATION-2026-12-29.md |
| Q02 | FAIL | §15 browser | Safari baseline/candidate, 375x667 inspector, source focus/Escape, List/Map/Calendar observed. Complete keyboard/a11y/error/worksheet journeys pending |
| Q03 | FAIL | §15 performance | Baseline gzip 334138; candidate 344797. Node p95 measurements recorded; browser and traversable larger-fixture profiling outstanding |
| Q04 | PASS | §15 review preview | SHA 186f8e52, dpl_HS1ZrzwEuYPYTBvQvijoexLLEiLW READY, both GitHub verify runs PASS, draft PR #3, actual Safari preview + protected API/ICS checks. Production unchanged. Applies to this first increment; full P0 still open |
| E01 | BLOCKED | §16 field test | Existing task pack retained. Recruitment/consent/actual people conditional; zero results invented |
| E02 | FAIL | §19 handover | Checkpoint and restored pilot handover present; source register/ADR/owner contract pending |

Six-proposal traceability: funding → D07; inclusive applications → D03/D04/D08; calendar/support → D02/D05/D06/D08; careers → D09; learning/recognition → G04/G05/D06/D08/D09; societies/staff → G01/D09. Institutional decisions remain with the relevant owners.
