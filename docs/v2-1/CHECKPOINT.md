# Connected European Campus — active engineering checkpoint

Started 29 December 2026. **P0 implementation is in progress, not accepted.**

Authoritative specification: the 8,468-word v2.1 master prompt dated 29 December, sections 1–19 and appendices A–B, read completely before editing. Work stays on `feature/v2-1-functional-campus-graph`. No merge or production promotion is authorised.

## Verified baseline

- Working checkout: `working/ingenium-plus`, clean at start, HEAD `e2ee1f5c1ba43b6cb576d9cfb4019c84755ed4c1`. Remote pilot branch matches. Remote main `e71556ff6ac7778161f275fd11a53a40880efa4e`.
- Catalogue: 258 public records, 1,141 relationships, 297 sources, 19 explicit calendar entries. Legacy relationship classifications are not claim-level review.
- Old checkout `working/ingenium-vercel-2026-10-18` inspected read-only: 13 modified tracked files and 11 untracked files. 23 files identical to this branch; only `docs/pilot/2027-pilot-handover.md` missing. Restored that document, retaining its historical dates and claims. Independent copy and SHA-256 manifest in the project deliverables `v2-1-checkpoints/2026-12-29-old-pilot`. No reset, stash or edits to old checkout.
- Node shell was 26.0.0. Checks use **22.22.0** at `/Users/adamoneill/.npm/_npx/6d82ddbdd7da268b/node_modules/node/bin`. Put this directory first in PATH before invoking npm.
- Clean `git archive HEAD` baseline install in temporary directory (path in ignored `work/v21-baseline-path.txt`). `npm ci`, lint, URL syntax and full `npm test` PASS: **116 tests** (6 logic + 15 v1.5.1 + 46 v2 + 49 compiled route checks), 0 failed. Backup/restore verification passes separately. TypeScript and exact Vercel build pass. URL syntax: 237 unique URLs. Client gzip: 334,138 bytes. Logs `/tmp/ingenium-v21-baseline-{install,lint,links,test}.log`.
- Install audit reports 28 existing vulnerabilities (18 moderate, 7 high, 3 critical). Triage is outstanding; no unreviewed lockfile upgrade performed.
- Vercel connector confirms project `prj_Bt35vZQgu3c2mQTXmbamVcSagRF9`, account `team_nByRqHzrSBIGl1ifMzNt7wtb`, `ingeniumplus`, Nitro, Node 22.x, protected previews. Latest verification preview `dpl_Ark4NoTLwfAwcrgp57QECCZ73sVc` READY for SHA `6188210affd847f944a7328d84e8c2d78db14ccc`. Production alias resolves to `dpl_CiLPjfHst6GhbsSi4xCVdoQ12ss4` (READY); unchanged by this work. Configured production branch still to verify from Git/Vercel settings.

## First implementation increment

Typed graph projection and O(V+E) adjacency index; legacy relation compatibility; reviewed/derived/needs-review distinctions; bounded focus/expansion/path; safe URL parser; evidence-preserving API; persistent Cytoscape instance and full semantic HTML explorer. Reuse existing canonical detail, official action, shortlist and calendar flows. Tests and browser evidence must be added before acceptance.

Implemented and verified locally: public default with explicit simulation opt-in, grouped 0–3 hop explorer, pins, relation/evidence/lens controls, edge inspector, semantic bounded routes, public query history, home versus host context, reviewed BMC/Rouen edges and HKA live-notice correction, calendar state transfer and a private in-page funding worksheet. Full suite **133 PASS**, lint/typecheck/build pass. See [dated verification](VERIFICATION-2026-12-29.md) and [architecture decision](ADR-001-functional-public-graph.md). Source-health command found 2 real 404s; full P0 acceptance remains open. Production branch **main** confirmed in the live dashboard; Git feature previews are enabled.

## Research findings and outstanding checks

Read A1 roadmap and A2 delivery brief through authorised Drive; source documents describe proposals, not approvals. BMC course page singles out MTU, announcement describes HKA and MTU forms, but **HKA's live form notice now directs to SSO**. Updated HKA CTA to official course sign-in with discrepancy disclosed. MTU form reached institutional sign-in boundary; no account selected or form submitted. Rouen detail rechecked: sending partners UNIOVI/UOC/UdA; physical 19–23 April 2027; virtual March with exact dates pending. The page incorrectly says the event has passed; preserve chronology and flag the widget conflict. Rest of Appendix A and ten-campus sweep remain open. Full URL sweep is health evidence only; source assertions still need review.

## Resume instructions

Read this file and `ACCEPTANCE.md`, check branch/status and recent commits, then continue active increment. Never infer participant testing or institutional approval from engineering tests. Current actual participants: **not tested / no results collected**. No spend, outreach, forms submitted, institutional integration or production release.
