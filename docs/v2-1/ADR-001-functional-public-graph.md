# ADR 001: evidence-backed public projections over the existing catalogue

29 December 2026. Working implementation, subject to the v2.1 acceptance ledger.

## Decision

Retain the canonical Entity / Relationship / Source snapshot and Cytoscape. Add optional claim-review fields to relationships. Preserve existing IDs, fields and original source observations. The network endpoint now carries types, inverse labels, classification, direct sources, assertion, scope, checked date and responsible role. Its content hash identifies the public version. No graph database, external AI, new hosting or institutional binding is introduced.

`lib/v2/graph.ts` is a pure projection/query module. `indexGraph` builds outgoing/incoming adjacency maps in O(V+E), once per loaded version. Neighbourhood and path operations use those maps. Fixed, controlled topic aggregates are calculated from catalogue themes; their edges explicitly describe a relevance calculation, not an official learning outcome or access claim. They do not create canonical catalogue records or inflate catalogue match counts.

Legacy general associations map to `documented_association`. A historical `dataClassification: verified` does not prove a reviewed assertion. Missing claim metadata or resolved official source puts a legacy edge in `needs_review`. Conflicting, proposed and simulated edges cannot enter documented routes. The optional association view labels pending review; these edges remain excluded from route tracing. Data review dispositions are in `docs/data-reviews/2026-12-29-graph.json`.

Reviewed source/target contracts are explicit for hosts, sending partners, eligible homes, delivery platforms and topics; broader types require further contract work before P0 acceptance. Equivalent type+endpoints+scope claims dedupe; distinct editions remain separate. Direct and inverse navigation display the stored assertion's direction rather than generating a reverse claim.

Routes use bounded BFS: at most four hops, three alternatives, 3,000 visited states and a 10,000-state queue cap. Cycles, generic university/platform bridges and chains through multiple calculated topics are prohibited. A campus origin requires an explicit reviewed home-access or sending claim. An activity at the destination also needs explicit access from that home. Hosts remain context. Browser exploration caught a spurious BMC → topic → project → topic → platform alternative; the corrected semantic rules and regression test remove it. Route existence never means selection, enrolment, funding or home recognition.

Public Discover is the default across the workspace. Personal simulation requires a visible opt-in and its own lazy renderer. Public paths and API exclude people/sample endpoints. Public home campus is a query context distinct from the host/association filter. Details and calendar continue to use existing canonical logic.

## Interaction and fallback

Broad overview shows controlled topic aggregates and matching campuses. Selecting an aggregate reveals members. Searches with one match show that record, with no unrelated campus injection. Focus supports 0–3 hops and an explicit context toggle; display budgets are 60 nodes / 120 edges by default, hard maximum 80 nodes. Hidden match counts remain visible. Pins are transient and capped at ten.

The public Cytoscape instance is mounted once per Network view. Batch element/class changes preserve existing positions and zoom across graph controls. New neighbours are positioned deterministically; Fit and Centre are deliberate actions. Switching to another view unmounts the renderer; preserving transient canvas positions across view changes remains an acceptance check. No stochastic physics or automatic animation is used.

The semantic HTML explorer provides focus, grouped neighbours, group collapse, depth, pins, ordered routes, source inspection and official actions independently of canvas rendering. Inspector focus and Escape return were observed in Safari at 375×667. Formal WCAG conformance, screen-reader/axe audit, all keyboard journeys and reduced-motion/200% checks remain outstanding.

## Source authority and student decisions

Initial accepted claims: BMC's public partner access, MTU lead and Education Platform; Rouen's 2027 host and three explicit sending partners. Existing catalogue source observations remain historical. The HKA BMC announcement and form disagree: the linked form now directs students to SSO. The live form boundary takes precedence for the next action, with the older instruction disclosed. MTU's form reaches an institutional sign-in boundary; no account was selected and no data submitted.

The funding worksheet uses integer minor units, explicit unknowns and one selected currency. Direct bookings and available support cash are components of total confirmed support. Advances affect timing, not grant size. Personal shortfall and pre-payment cash need are separate. No input is stored, logged, added to URLs or transmitted.

## Release boundary and recovery

Vercel's existing project and repository connection were checked with the connector and dashboard. Production tracks main; only the feature branch may be pushed for this task. Preview remains protected. No production promotion, main merge, SSO integration, collection or institutional mutation is performed. Recover a feature change through a reviewed revert on this branch. Do not reset the preserved older checkout. Main and the existing production deployment are separate approval decisions.
