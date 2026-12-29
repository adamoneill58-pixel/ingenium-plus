# v2.1 first increment: observed verification

29 December 2026. **This is an engineering checkpoint, not P0 release acceptance.** No participant results were collected.

## Commands

Pinned Node 22.22.0, Apple M1, macOS arm64. Baseline is a clean archive of `e2ee1f5` installed independently; working increment uses the same lockfile. No tests removed or loosened.

| Check | Baseline | Increment |
| --- | --- | --- |
| Clean dependency install | PASS, npm ci | PASS, npm ci |
| npm run lint | PASS | PASS |
| npm test | 116 PASS, 0 FAIL | **133 PASS, 0 FAIL** |
| Logic / legacy / v2 / compiled-route counts | 6 / 15 / 46 / 49 | 6 / 15 / 62 / 50 |
| TypeScript and exact Vercel production build | PASS | PASS (included in npm test) |
| Synthetic additive migration, backup/restore | PASS | PASS |
| Public URL syntax | 237 URLs PASS | 238 URLs; separate syntax check |
| Client gzip | 334,138 bytes | 344,797 bytes (+10,659; +3.19%) |

Logs are in `/tmp/ingenium-v21-baseline-{install,lint,links,test}.log`, `/tmp/ingenium-v21-candidate-{lint,test}.log`, and `/tmp/ingenium-v21-graph-test.log`. These temporary logs may expire; the versioned report records their results. `npm test` includes the 16 new pure graph/funding/route tests and one new compiled endpoint/public-boundary test.

The live link sweep checked 237 URLs before the extra HKA form source was added: **231 HTTP 200, 4 HTTP 403, 2 HTTP 404**. The command exits nonzero for the two 404s; these are source-health failures, not a passing live-link gate. The obsolete Ud’A LM-37 Pathway page and INGENIUM ambassador-call URL require review. HTTP 403 is an access block, not successful claim review. See `docs/data-reviews/2026-12-29-links.json`. No source assertion was silently changed to make the check pass.

Dependency audit: full baseline install reports 28 vulnerabilities (18 moderate / 7 high / 3 critical). `npm audit --omit=dev --json` reports **two moderate production dependency findings**, in Next and semver; no high/critical production findings in that command. Runtime/build-tool exposure and compatible remediation still need triage. No automatic or forced upgrade was performed.

Staged importer commands ran against a fresh `/tmp/ingenium-v21-pilot-staged-20261229.json` candidate. Dry run and candidate: Rouen edit, Round 1 held. Replay: Rouen unchanged, Round 1 held. The accepted catalogue was not overwritten. Existing malformed/private/duplicate/conflict importer regression tests pass. Graph-edge import extension and the expanded UOC/WP3 contract remain outstanding.

## Actual browser observations

Safari controlled through native Computer Use. The browser automation host was unavailable; native Safari remained usable. These are developer observations, not student usability sessions.

| Journey / condition | Observed outcome |
| --- | --- |
| Baseline `/explore?view=network&query=Theory%20and%20Practice&people=hide` on port 3020 | One match still showed unrelated campus anchors and Adam's simulated-network framing. Fit reproduced the issue. |
| Same search on candidate port 3019 | One match, one shown, zero context, zero hidden matches; no persona framing. |
| Focus Rouen through HTML button | Host, three sending partners and calculated European-affairs topic grouped explicitly; five context nodes did not inflate one matching record. |
| Inspect Rouen sending edge | Exact 2027 scope, 29 December review date, responsible role and direct official source visible; focus moved to evidence heading. |
| BMC + MTU home + Education Platform destination | Reviewed delivery route and MTU official request form; public home distinct from host. Browser found a topic-chain alternative; fixed and regression-tested. Reload showed only the valid delivery route. |
| Safari Responsive Design Mode, **375×667** | HTML explorer, grouped connections, evidence and route controls available. Mobile inspector reflowed. Escape removed inspector and restored focus to the originating “Why connected?” button. |
| List → Map → Calendar | 20 matching business records retained; home MTU, selected BMC and route destination remained in URL. Calendar back link retained these choices and showed its eight dated entries separately from record count. Round 1's disputed date visibly disabled export. |
| MTU official BMC form | Reached institutional account-selection boundary. No account selected, credentials entered or form submitted. |
| HKA official BMC form | The announcement's linked form now displays a notice directing learners to SSO. Changed HKA CTA to official course sign-in; preserve stale-announcement discrepancy and source. No data entered. |
| Vercel Git settings | Correct A0N/ingeniumplus project connected to adamoneill58-pixel/ingenium-plus. |
| Vercel Production environment | Branch tracking is **main**, auto-assign production domains enabled. Read only; no settings changed. |

During live editing, the browser encountered an intermediate JSX parse error and graph-fetch failure. Fixed JSX and reloaded the stable build; final graph loaded. Retry and truthful fallback were visible. This does not constitute a full offline/throttling or failed-data acceptance test.

Not yet measured: complete keyboard-only journey, screen-reader/axe audit, 200% zoom, reduced-motion settings, touch-device session, all controls/viewport continuity, graph-vs-list timed task comparison, browser main-thread/render timings, full planner/worksheet input journey or actual calendar-client import. Screenshots are in the engineering conversation's Computer Use results; portable screenshot artifacts still need capture.

## Data and algorithm evidence

`scripts/audit-v21-graph.mjs` writes only to a new report path, never to the accepted snapshot. Before/after counts and every canonical edge's disposition are retained in `docs/data-reviews/2026-12-29-graph.json`.

- 258 records retained; canonical relationships 1,141 → 1,145; sources 297 → 301; 19 explicit calendar events retained.
- Original missing-direct-source count 494 → 483 through 11 reviewed legacy claims. Remaining missing claims are quarantined. No fabricated evidence or orphan-repair edges.
- 44 canonical orphans remain explicitly recorded. Calculated topic navigation does not erase this canonical coverage gap.
- Public projection: 16 reviewed canonical edges, 305 calculated topic edges, 1,111 claims awaiting review; 18 invalid/equivalent legacy claims excluded. Direct review of the remainder is still open.
- Warm pure-function benchmark, 200 iterations: p95 adjacency indexing 0.891 ms, overview 1.343 ms, three-hop focus 2.440 ms, route 0.744 ms. These are Node measurements, **not browser performance acceptance**. The report includes synthetic 1,000-node/5,000-edge fixture measurements; its current no-route fixture is deliberately non-actionable and does not establish worst-case traversable-path performance. Expand the fixture before Q03 acceptance.

## Release status and recovery

Baseline checkpoint commit `c8ed124` preserves the old handover. The tested implementation will be pushed only to the feature branch for a protected automatic preview. Preview URL/ID, matching SHA, Git checks and rendered preview must be recorded after they are actually observed. Until then Q04 is not passed.

Existing production alias was verified at `dpl_CiLPjfHst6GhbsSi4xCVdoQ12ss4`. No main merge or production promotion is authorised. Roll back this feature increment by a reviewed revert on the feature branch; do not reset the older checkout or manipulate production aliases. Complete Appendix A/all-ten-campus research, twenty-listing field audit, remaining graph/URL/accessibility/planner acceptance and owner contracts before calling P0 complete.

### Observed preview receipt

Application SHA `186f8e52b0fc99eedb6d1ec805fef6656efd67d5`: automatic preview `dpl_HS1ZrzwEuYPYTBvQvijoexLLEiLW` **READY** at `https://ingeniumplus-g2vpyo3xa-a0-n.vercel.app`. Build duration approximately 92 seconds from Vercel timestamps. Both GitHub verify jobs pass (`52566624374`, `52566657749`). Draft PR [#3](https://github.com/adamoneill58-pixel/ingenium-plus/pull/3) remains unmerged.

Safari rendered the actual protected preview, the BMC route/evidence inspector, canonical detail with MTU preselected and official CTA, and return link into the public graph. Authenticated connector checks confirm typed network 200 (zero people), disputed Round 1 calendar 422, confirmed Rouen calendar 200 with VCALENDAR, field-test 200, dashboard 401 and private legacy session 403. Production alias was rechecked after this preview and still resolves to `dpl_CiLPjfHst6GhbsSi4xCVdoQ12ss4`.

The subsequent documentation checkpoint may have its own automatic preview. The application SHA above is the exact code that received the manual browser and HTTP verification recorded here.
