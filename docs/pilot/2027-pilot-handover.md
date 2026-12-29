# INGENIUM+ 2027 pilot handover

This preview supports the Student Board website review, baseline student testing, Xamk and the Pescara demo. Start at `/field-test`. Facilitators use `/field-test/review` for current sources, the 20-listing register and the closed Round 1 comparison case.

## Release and source baseline

Development started from `1bfaa09` in the Vercel checkout and carried forward its working-tree changes for the 24 December catalogue release. The catalogue still has 258 records at that checkpoint. The new pilot adds route guidance, a source-backed help page, the shared review register, field-specific date/credit handling and an import staging tool.

The [Alliance Student Calendar](https://ingenium-university.eu/students/ingenium-european-campus/), [course catalogue](https://ingenium-university.eu/courses/), [events index](https://ingenium-university.eu/events/), [2026–27 BIP catalogue](https://ingenium-university.eu/students/ingenium-european-campus/short-term-mobility-opportunities/bips-2026-2027/), [Round 1 instructions](https://ingenium-university.eu/ingenium-student-partnerships2/2026-2027-call/) and linked course and partner pages were reviewed on 24 December 2026. Preserve separate evidence for the host’s schedule, the home application route and the published funding or recognition authority. The [Rouen BIP](https://ingenium-university.eu/event/theory-and-practice-of-the-european-union/) specifically lists Oviedo, Crete and Ud’A as sending partners. [MTU’s BIP instructions](https://www.mymtu.ie/news/2026/ingenium-bip/) describe a general contact route. Eligibility and a local deadline for this individual BIP still need confirmation from MTU.

The [official Business Model Canvas page](https://ingenium-university.eu/courses/business-model-canvas/) routes MTU students to a form and other partner students to their institutional LMS sign-in. Both destinations were opened up to the form or login boundary. The [local student events call](https://ingenium-university.eu/students/ingenium-european-campus/ingenium-local-student-events/) names the relevant local office and describes how to submit a proposal. It provides the student activity journey. The [MTU Joint Mentorship Programme](https://www.mtu.ie/alumni/programmes-initiatives/) is a candidate for an industry-linked listing. Use the existing host page and mark cross-campus participation pending until MTU confirms intake, language, capacity and eligibility. Continue to track an online careers workshop as a possible route if the mentorship intake is unavailable.

| Review case | Decision and evidence |
|---|---|
| Round 1 | Show closed and preserve the two historic application dates. Suppress export and reminders for the disputed deadline. |
| Round 2 | Keep a distinct record with a planned April opening. Check the exact dates, team rules and next action on publication. |
| IPC | Hold the credit value while the host and central detail differ. Keep confirmed physical dates exportable. |
| Marine | Keep the published May window approximate until the host confirms the physical week. |
| MedChem | Preserve distinct physical and virtual components. |
| School Community Development | Retain the host's 24–28 May correction and ask the organiser to check the virtual component. |

## Staging corrections and the UOC/WP3 sample

Run from the Vercel checkout using the pinned Node version.

```sh
node scripts/stage-pilot-import.mjs docs/pilot/public-import-sample.json
node scripts/stage-pilot-import.mjs docs/pilot/public-import-sample.json data/catalogue/v2.json /tmp/ingenium-pilot-candidate.json
node scripts/stage-pilot-import.mjs docs/pilot/public-import-sample.json /tmp/ingenium-pilot-candidate.json
```

The sample uses reviewed public sources as a fixture. The first run proposes a wording change for Rouen and holds the conflicting Round 1 claim. The replay should report the wording change as unchanged. Inspect the JSON report and the diff from the existing snapshot. Each candidate path must be new. A validation error prevents writing the candidate. A collision, unavailable source or disputed claim remains visible in the report and keeps the existing value.

A version 1 input contains an origin and ordered rows. Each row provides a stable source-system identifier (`externalId`), target type (`record` or `calendar`), existing catalogue ID or stable new ID, a public HTTPS source with a stable ID and title, the responsible office, date checked and reason. Use `changes` with `from` and `to` for supported fields, `create` for a new record or event, or `observation` when a source conflicts or is unavailable. Use `null` to represent an absent field. The checked-in sample contains public facts only and is for dry run. The review report retains the former value, provenance and proposed replacement. Store reviewer decisions alongside a reviewed change before editing the release snapshot. Never infer withdrawn listings from omissions in a feed.

| Field or decision | Proposed owner and review cadence |
|---|---|
| Thematic content, credentials and attendance | Host programme organiser. Check on publication and after an announced change. |
| Nomination, application deadline, fees, payment timing and recognition | Home mobility, finance or academic office. Check before the application window and before travel decisions. |
| Source URL, claim provenance, public explanation and conflict escalation | Stream 3 calendar editor with campus contacts. Check the pilot register before each research wave and before imminent deadlines. |
| Feed contract, valid hosts, ID mapping and update cadence | UOC/WP3 and the INGENIUM+ technical team. Agree initial sample, correction route and review SLA before any live integration. |

For a correction, open the primary and secondary sources, capture the claimed field and scope, and route the discrepancy to the owning office. Log old and new values, date checked, reason and reviewer. After approval, update the reviewed release snapshot, review test output and verify the preview. For official application links, stop at the form or sign-in page during testing.

## Facilitator sheet and results

Open `/field-test` with the participant. Keep the 20-listing review page and answer key on the facilitator’s screen. Reset the starting page and browser state between tasks. Use the same device mix and scenarios before and after the improvements. Include desktop, mobile and keyboard-only runs.

| Task | Success within three minutes | What to observe |
|---|---|---|
| Online opportunity | Finds Business Model Canvas, explains it is online and identifies the MTU account request form. | Search terms, finding home university, reaching the form without submitting. |
| BIP | Finds Theory and Practice of the European Union, identifies the two components and reaches the home-university instructions or contact. | Physical versus online dates, recognition, whether the participant can detect that MTU eligibility needs confirmation. |
| Date discrepancy | Finds Round 1, recognises it is closed, explains the disputed historical deadline and identifies the official source or responsible organiser. | Understands why a reminder is unavailable and where to verify. |

Start timing at task launch. Count success at completion of the full task. Capture the first place the participant hesitates, time in seconds, whether the official destination was correct, and what they would need help with. Record one row per task. Use a random study code chosen locally, never a name, email or institutional ID.

| Wave | Study code | University | Device / keyboard | Task | Seconds | Completed | Correct destination | First point of confusion | Follow-up action |
|---|---|---|---|---|---|---|---|---|---|
| Baseline / retest |  |  |  |  |  |  |  |  |  |

Aim for 30 distinct students across at least three universities outside the core team, six staff reviewers, and 80% three-minute success on the defined primary journey. Report both the numerator and denominator by task and wave. Track repeat participation separately and report demo views separately. Keep observations anonymous and leave in-app collection under existing controls. The empty table is a template and contains no participant results.

## Xamk, Pescara and handover

| When | Sequence and output | Decisions or handoffs |
|---|---|---|
| January | Adam and Stream 3 review the 20 listings, date dispute, local route and editor responsibilities. Anotida prepares the sample import and repeatability check. | Confirm award and source ownership with the team. Ask UOC/WP3 which public fields it can share and who handles corrections. |
| February baseline | Run the three journeys. Beatrice-Loredana compares time, errors and destination accuracy. | Agree which issues must be fixed before the workshop. |
| Xamk day 1 | Team and host review sources, roles, devices and task scripts. Dry-run the sample import. | Sagar confirms host arrangements and recruitment. Prepare a remote schedule if travel is delayed. |
| Xamk day 2 | Run about 15 observed student sessions, consolidate the main issues and make focused fixes. | Check fixes against the published routes and keep notes anonymous. |
| Xamk day 3 | Retest the tasks, demonstrate the staged import and review unresolved institution decisions. | Confirm who owns the register and the follow-up testing schedule. |
| April–May | Recruit at least 15 additional testers, review listings for the mobility campaign and freeze the pack by 30 April. | Confirm the organisers’ Pescara date and slot using 10–14 May as the planning window. |
| June–July | Hand over the review register, release steps, import contract and anonymised findings. | Confirm 15 July implementation and 31 July reporting against the award conditions. |

### Pescara walkthrough

1. Show the previous release or use the before screenshot from the pilot to explain how students previously had to find the local route in a long description.
2. Open the protected preview and find Business Model Canvas through search. Select MTU and show the request form link. Change home university to show the institutional sign-in path.
3. Open the Rouen listing. Show the confirmed physical date and the separate provisional online dates. Explain how the home office checks nomination and recognition.
4. Open the archived Round 1 record and demonstrate the disputed deadline state and blocked reminder. Show the relevant sources in the review register.
5. Present observed outcomes when available and ask the website team to name a central editor and one contact per campus. Ask UOC/WP3 to agree the sample contract and correction route. Use these same five beats for a short offline recording or a slide-by-slide fallback.

### Maintenance and release

- Adam leads product, development and UOC/WP3 liaison. Anotida supports testing and import. Sagar leads Xamk logistics and recruitment. Beatrice-Loredana handles documentation, evaluation and budget tracking. Confirm these assignments at kickoff.
- Track review dates in `data/pilot/listings.json`. Refresh the record and review note together on a confirmed change. For expiry, keep the historical record and choose a verified substitute for the timed task if needed.
- Run `npm test` before a new Preview. Confirm the Vercel project and build, the three student tasks, the 20 reviewer links, and the calendar export outcomes. Production promotion requires a separate release decision.
- Record institution approvals, live feed access, actual participant results and the confirmed workshop and Pescara arrangements separately. Thesis+, industry learning and Green Sparks remain source and owner checks for future integration.

### Source sweep receipt

On 24 December the sweep retrieved 26 Alliance and partner pages: the student hub, course and events indexes, calls, central BIP guidance, partner directory, the pilot programme details and the MTU alumni page. Six additional checks covered the MTU BIP instructions, both Business Model Canvas registration destinations, and general university routes at Crete, Oviedo and Ud’A. All 32 returned HTTP 200. A registration or sign-in page loading confirms the route exists. Individual eligibility and intake availability remain with the appropriate offices. The 20-item source list and per-item follow-ups are exposed in the preview review page from the same register.

### Preview verification

The [protected Vercel Preview](https://ingeniumplus-ph1s3hx1l-a0-n.vercel.app/field-test) is deployment `dpl_7kxk97PX6Rf7vQSi2rgVFiAwEdpW`. The pinned Node build passed 116 automated tests. The authenticated preview served the three tasks, the 20 source links, the MTU selector and the Rouen listing. The calendar refused Round 1’s disputed deadline and exported the confirmed Rouen physical dates. The source fixture replay reported one unchanged edit and one held conflict. Safari checks covered search, keyboard selection of the MTU route, FAQ filtering at phone width, and the final record layout at 375×667. The production alias continued to resolve to `dpl_CiLPjfHst6GhbsSi4xCVdoQ12ss4` after the preview release.
