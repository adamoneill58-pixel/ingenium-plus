import type { Entity, EntityType, Relationship, Source } from "../data";
import { availability } from "./domain";

export type EvidenceStatus = NonNullable<Relationship["evidenceStatus"]>;
export type Lens = "all" | "learning" | "careers" | "community" | "research";
export interface RelationContract {
  forward: string; inverse: string; traverse: boolean;
  source?: (EntityType | "theme")[]; target?: (EntityType | "theme")[];
}
const activities: EntityType[] = ["bip", "course", "module", "programme", "pathway", "initiative", "microcredential", "opportunity", "event", "project", "community", "learning_resource", "calendar_event"];
export const relationContracts: Record<string, RelationContract> = {
  hosted_by: { forward: "Hosted by", inverse: "Hosts", traverse: true, source: activities, target: ["university"] },
  organised_by: { forward: "Organised by", inverse: "Organises", traverse: true, source: activities, target: ["university", "initiative"] },
  eligible_home: { forward: "Published home-campus access", inverse: "Published access to", traverse: true, source: activities, target: ["university"] },
  sending_partner: { forward: "Sending partner", inverse: "Sends applicants to", traverse: true, source: ["bip", "opportunity", "programme"], target: ["university"] },
  home_application_route: { forward: "Home application route", inverse: "Application instructions for", traverse: true },
  application_for: { forward: "Application for", inverse: "Application route", traverse: true },
  delivered_through: { forward: "Delivered through", inverse: "Delivers", traverse: true, source: activities, target: ["platform"] },
  available_through: { forward: "Available through", inverse: "Provides access to", traverse: true, source: activities, target: ["platform", "learning_resource"] },
  part_of: { forward: "Part of", inverse: "Includes", traverse: true },
  edition_of: { forward: "Edition of", inverse: "Has edition", traverse: true },
  call_for: { forward: "Call for", inverse: "Has call", traverse: true },
  related_theme: { forward: "Catalogue topic", inverse: "Related records", traverse: true, source: activities, target: ["theme"] },
  develops_skill: { forward: "Develops skill", inverse: "Developed through", traverse: true },
  recognition_contact_for: { forward: "Recognition contact for", inverse: "Ask about recognition", traverse: false },
  recognised_through: { forward: "Recognition route", inverse: "Reviews recognition for", traverse: false },
  funding_route_for: { forward: "Funding route for", inverse: "Funding information", traverse: false },
  support_contact_for: { forward: "Support contact for", inverse: "Ask for support", traverse: false },
  prepares_for: { forward: "May prepare for", inverse: "May be prepared for by", traverse: true },
  may_progress_to: { forward: "May progress to", inverse: "Possible preparation", traverse: true },
  collaborated_with: { forward: "Collaborated with", inverse: "Collaborated with", traverse: true },
  produced: { forward: "Produced", inverse: "Produced by", traverse: true },
  uses: { forward: "Uses", inverse: "Used by", traverse: true },
  documents: { forward: "Documents", inverse: "Documented by", traverse: true },
  documented_association: { forward: "General association (access unconfirmed)", inverse: "General association (access unconfirmed)", traverse: false },
};
export const legacyRelationMap: Record<string, string> = {
  involves: "documented_association", connected_to: "documented_association",
  associated_with: "documented_association", supports: "documented_association",
  includes: "documented_association", shares_theme: "documented_association",
};
export const topics = [
  { id: "business", title: "Business & entrepreneurship", terms: /business|entrepreneur|innovation|economics|career|industry/i, lens: "careers" },
  { id: "technology", title: "Software & digital technology", terms: /software|comput|digital|artificial intelligence|data science|game/i, lens: "learning" },
  { id: "europe", title: "European affairs", terms: /european|politic|civic|law|diplomacy|international relations/i, lens: "learning" },
  { id: "sustainability", title: "Sustainable technology & society", terms: /sustainab|climate|green|environment|energy/i, lens: "research" },
  { id: "creative", title: "Creative media & games", terms: /creative|media|game|music|art|design|photograph/i, lens: "community" },
  { id: "health", title: "Health & wellbeing", terms: /health|wellbeing|medical|medicine|care|inclusion/i, lens: "learning" },
  { id: "languages", title: "Languages & culture", terms: /language|culture|tandem/i, lens: "community" },
  { id: "engineering", title: "Engineering & science", terms: /engineer|chem|physics|science|electri|manufactur/i, lens: "research" },
  { id: "participation", title: "Communities & participation", terms: /community|student participation|societ|club|chess|volunteer/i, lens: "community" },
  { id: "research", title: "Research & collaboration", terms: /research|collaborat|education lab|open science/i, lens: "research" },
] as const;
export interface GraphNode {
  id: string; title: string; kind: EntityType | "theme"; recordId?: string;
  memberCount?: number; lens?: string;
}
export interface GraphEdge extends Relationship {
  type: string; originalType: string; inverseLabel: string;
  evidenceStatus: EvidenceStatus; sourceIds: string[]; assertion: string; scope: string;
}
export interface GraphPayload {
  version: string; nodes: GraphNode[]; relationships: GraphEdge[]; sources: Source[];
  audit: { legacy: number; missingDirectSources: number; quarantined: number; invalid: string[]; orphans: string[] };
}
export interface GraphIndex {
  payload: GraphPayload; nodes: Map<string, GraphNode>; edges: Map<string, GraphEdge>;
  outgoing: Map<string, GraphEdge[]>; incoming: Map<string, GraphEdge[]>;
}
export function safePublicUrl(value?: string) {
  try {
    const u = new URL(value ?? "");
    return u.protocol === "https:" && !u.username && !u.password &&
      ![...u.searchParams.keys()].some((k) => /token|secret|password|auth|code/i.test(k));
  } catch { return false; }
}
const publicRecord = (r: Entity) => !["person", "student"].includes(r.type) && r.dataClassification !== "sample";
const ordered = <T extends { id: string }>(rows: T[]) => rows.sort((a, b) => a.id.localeCompare(b.id));
export function buildGraphPayload(records: Entity[], relationships: Relationship[], sources: Source[], version: string): GraphPayload {
  const allowed = new Map(records.filter(publicRecord).map((r) => [r.id, r]));
  const publicSources = sources.filter((s) => safePublicUrl(s.url));
  const sourceIds = new Set(publicSources.map((s) => s.id));
  const nodes: GraphNode[] = [...allowed.values()].map((r) => ({ id: r.id, recordId: r.id, title: r.shortTitle ?? r.title, kind: r.type }));
  const edges: GraphEdge[] = []; const invalid: string[] = []; const signatures = new Set<string>(); const incident = new Set<string>();
  for (const edge of ordered([...relationships])) {
    const from = allowed.get(edge.source); const to = allowed.get(edge.target);
    if (!from || !to || edge.dataClassification === "sample" || edge.evidenceStatus === "simulated") continue;
    incident.add(from.id); incident.add(to.id);
    const type = relationContracts[edge.type] ? edge.type : (legacyRelationMap[edge.type] ?? "documented_association");
    const contract = relationContracts[type];
    if ((contract.source && !contract.source.includes(from.type)) || (contract.target && !contract.target.includes(to.type))) { invalid.push(edge.id); continue; }
    const refs = [...new Set((edge.sourceIds ?? []).filter((id) => sourceIds.has(id)))];
    let evidenceStatus = edge.evidenceStatus ?? "needs_review";
    if (evidenceStatus === "verified" && (!refs.length || !edge.checkedAt || !edge.assertion || !edge.scope)) evidenceStatus = "needs_review";
    const signature = [type, from.id, to.id, edge.scope ?? "legacy"].join("|");
    if (signatures.has(signature)) { invalid.push(edge.id); continue; } signatures.add(signature);
    edges.push({ ...edge, type, originalType: edge.type, label: contract.forward, inverseLabel: contract.inverse, sourceIds: refs, evidenceStatus,
      assertion: edge.assertion ?? edge.explanation, scope: edge.scope ?? "Legacy association; claim scope not reviewed" });
  }
  for (const topic of topics) {
    const members = [...allowed.values()].filter((r) => activities.includes(r.type) && topic.terms.test(r.themes.join(" ")));
    if (!members.length) continue;
    const id = `topic-${topic.id}`;
    nodes.push({ id, title: topic.title, kind: "theme", memberCount: members.length, lens: topic.lens });
    for (const r of members) edges.push({ id: `topic-edge-${topic.id}-${r.id}`, source: r.id, target: id, type: "related_theme", originalType: "related_theme",
      label: relationContracts.related_theme.forward, inverseLabel: relationContracts.related_theme.inverse,
      explanation: `Calculated from the catalogue topics: ${r.themes.join(", ")}. This indicates relevance, not eligibility or an awarded skill.`,
      assertion: "Catalogue topic grouping, calculated from the record's reviewed tags", scope: `Catalogue ${version}`,
      evidenceStatus: "derived", dataClassification: "calculated", sourceIds: [...new Set([r.sourceId, ...(r.sourceIds ?? [])].filter((s) => sourceIds.has(s)))] });
  }
  return { version, nodes: ordered(nodes), relationships: ordered(edges), sources: publicSources,
    audit: { legacy: relationships.length, missingDirectSources: relationships.filter((r) => !r.sourceIds?.length).length,
      quarantined: edges.filter((e) => !["verified", "derived"].includes(e.evidenceStatus)).length, invalid,
      orphans: [...allowed.keys()].filter((id) => !incident.has(id)).sort() } };
}
export function indexGraph(payload: GraphPayload): GraphIndex {
  const nodes = new Map(payload.nodes.map((n) => [n.id, n]));
  const outgoing = new Map<string, GraphEdge[]>(); const incoming = new Map<string, GraphEdge[]>();
  for (const id of nodes.keys()) { outgoing.set(id, []); incoming.set(id, []); }
  const edges = new Map<string, GraphEdge>();
  for (const e of payload.relationships) {
    if (!nodes.has(e.source) || !nodes.has(e.target) || edges.has(e.id)) continue;
    edges.set(e.id, e); outgoing.get(e.source)!.push(e); incoming.get(e.target)!.push(e);
  }
  return { payload, nodes, edges, outgoing, incoming };
}
export interface GraphOptions { lens?: Lens; evidence?: "documented" | "associations"; types?: string[]; excludedTypes?: string[]; today?: string }
export function usableEdge(edge: GraphEdge, options: GraphOptions = {}) {
  if (["conflicting", "proposed", "simulated"].includes(edge.evidenceStatus)) return false;
  if (edge.validUntil && edge.validUntil < (options.today ?? new Date().toISOString().slice(0, 10))) return false;
  if (options.types?.length && !options.types.includes(edge.type)) return false;
  if (options.excludedTypes?.includes(edge.type)) return false;
  return ["verified", "derived"].includes(edge.evidenceStatus) || options.evidence === "associations";
}
export function neighbours(index: GraphIndex, id: string, options: GraphOptions = {}) {
  return [...(index.outgoing.get(id) ?? []).map((edge) => ({ edge, id: edge.target, inverse: false, label: edge.label })),
    ...(index.incoming.get(id) ?? []).map((edge) => ({ edge, id: edge.source, inverse: true, label: edge.inverseLabel }))]
    .filter(({ edge, id: neighbour }) => usableEdge(edge, options) && (options.lens === undefined || options.lens === "all" ||
      (index.nodes.get(neighbour)?.kind !== "theme" || index.nodes.get(neighbour)?.lens === options.lens)))
    .sort((a, b) => a.edge.id.localeCompare(b.edge.id));
}
export interface GraphQuery extends GraphOptions { focus?: string; destination?: string; depth?: number; pins?: string[]; cap?: number; context?: boolean }
export function projectGraph(index: GraphIndex, matches: string[], query: GraphQuery = {}) {
  const cap = Math.max(10, Math.min(80, query.cap ?? 60)); const matched = new Set(matches.filter((id) => index.nodes.has(id)));
  const chosen = new Set<string>(); const add = (id: string) => { if (index.nodes.has(id) && chosen.size < cap) chosen.add(id); };
  for (const id of [query.focus, ...(query.pins ?? []).slice(0, 10)].filter(Boolean) as string[]) add(id);
  if (query.focus && index.nodes.has(query.focus)) {
    let frontier = [query.focus]; const visited = new Set(frontier);
    for (let d = 0; d < Math.min(3, Math.max(0, query.depth ?? 1)); d++) {
      const next: string[] = [];
      for (const id of frontier) for (const n of neighbours(index, id, query)) {
        if (visited.has(n.id) || (query.context === false && !matched.has(n.id))) continue;
        visited.add(n.id); add(n.id); next.push(n.id);
      }
      frontier = next; if (!frontier.length || chosen.size >= cap) break;
    }
  } else {
    // Topics only appear when connected to actual matches. A single result stays a single result.
    if (matched.size > 1) for (const n of index.nodes.values()) if (n.kind === "theme" &&
      (query.lens === undefined || query.lens === "all" || query.lens === n.lens) && neighbours(index, n.id, query).some((r) => matched.has(r.id))) add(n.id);
    // Broad overview uses topic aggregates and matching campuses. Reveal members on focus.
    const overview = matched.size > 80;
    for (const id of matches) if (!overview || index.nodes.get(id)?.kind === "university") add(id);
  }
  const edges: GraphEdge[] = []; const seen = new Set<string>();
  for (const id of chosen) for (const n of neighbours(index, id, query)) if (chosen.has(n.id) && !seen.has(n.edge.id) && edges.length < 120) { edges.push(n.edge); seen.add(n.edge.id); }
  return { nodes: [...chosen].map((id) => ({ ...index.nodes.get(id)!, context: !matched.has(id) })), edges,
    matched: matched.size, visibleMatches: [...chosen].filter((id) => matched.has(id)).length,
    hiddenMatches: [...matched].filter((id) => !chosen.has(id)).length, capped: chosen.size >= cap, edgeCap: edges.length >= 120 };
}
export interface TraceStep { from: string; to: string; edge: GraphEdge; inverse: boolean; label: string }
export function traceRoutes(index: GraphIndex, origin: string, destination: string, options: GraphOptions & { maxHops?: number; maxVisited?: number; allowedIds?: Set<string> } = {}): TraceStep[][] {
  if (!index.nodes.has(origin) || !index.nodes.has(destination) || origin === destination) return [];
  const routes: TraceStep[][] = []; const queue: { id: string; path: TraceStep[]; seen: Set<string> }[] = [{ id: origin, path: [], seen: new Set([origin]) }];
  let head = 0; const maxHops = Math.min(4, Math.max(1, options.maxHops ?? 4));
  while (head < queue.length && head < Math.min(10000, options.maxVisited ?? 3000) && routes.length < 3) {
    const current = queue[head++]; if (current.path.length >= maxHops) continue;
    // Institutions/platforms are destinations or origins, never bridges between unrelated activities.
    if (current.id !== origin && ["university", "platform"].includes(index.nodes.get(current.id)!.kind)) continue;
    for (const n of neighbours(index, current.id, { ...options, evidence: "documented" })) {
      if (!relationContracts[n.edge.type]?.traverse || current.seen.has(n.id)) continue;
      // A host link is context, never a sending-campus route. Require explicit access at a campus origin.
      if (current.id === origin && index.nodes.get(origin)?.kind === "university" && !["eligible_home", "sending_partner", "home_application_route"].includes(n.edge.type)) continue;
      // Do not turn two unrelated topic matches into a chain of supposed progression.
      if (index.nodes.get(n.id)?.kind === "theme" && current.path.some((s) => index.nodes.get(s.to)?.kind === "theme")) continue;
      if (options.allowedIds && !options.allowedIds.has(n.id) && ![origin, destination].includes(n.id) && index.nodes.get(n.id)?.kind !== "theme") continue;
      if (n.edge.evidenceStatus === "derived" && n.edge.type !== "related_theme") continue;
      if (current.path.some((s) => s.edge.scope !== n.edge.scope && s.edge.type === "sending_partner" && n.edge.type === "sending_partner")) continue;
      const path = [...current.path, { from: current.id, to: n.id, edge: n.edge, inverse: n.inverse, label: n.label }];
      if (n.id === destination) {
        if (index.nodes.get(origin)?.kind === "university" && activities.includes(index.nodes.get(destination)!.kind as EntityType) &&
          !neighbours(index, destination, { ...options, evidence: "documented" }).some((s) => s.id === origin && ["eligible_home", "sending_partner"].includes(s.edge.type))) continue;
        routes.push(path);
      }
      else if (queue.length < 10000) queue.push({ id: n.id, path, seen: new Set([...current.seen, n.id]) });
    }
  }
  return routes;
}
export function readGraphQuery(params: URLSearchParams, index?: GraphIndex): GraphQuery {
  const validId = (v: string | null) => v && /^[a-z0-9][a-z0-9-]{0,180}$/.test(v) && (!index || index.nodes.has(v)) ? v : undefined;
  const lens = params.get("lens"); const depth = Number(params.get("depth") ?? 1);
  return { focus: validId(params.get("node")), destination: validId(params.get("to")),
    lens: ["all", "learning", "careers", "community", "research"].includes(lens ?? "") ? lens as Lens : "all",
    depth: [0, 1, 2, 3].includes(depth) ? depth : 1, evidence: params.get("evidence") === "associations" ? "associations" : "documented",
    types: (params.get("relations") ?? "").split(",").filter((t) => Object.hasOwn(relationContracts, t)), context: params.get("context") !== "hide" };
}
export function writeGraphQuery(params: URLSearchParams, query: GraphQuery) {
  const next = new URLSearchParams(params);
  for (const k of ["node", "to", "lens", "depth", "evidence", "relations", "context"]) next.delete(k);
  if (query.focus) next.set("node", query.focus);
  if (query.destination) next.set("to", query.destination);
  if (query.lens && query.lens !== "all") next.set("lens", query.lens);
  if (query.depth !== undefined && query.depth !== 1) next.set("depth", String(query.depth));
  if (query.evidence === "associations") next.set("evidence", query.evidence);
  if (query.types?.length) next.set("relations", [...query.types].sort().join(","));
  if (query.context === false) next.set("context", "hide");
  return next;
}
export function graphCounts(records: Entity[], today: string) {
  return records.filter(publicRecord).reduce((counts, r) => { counts[availability(r, today).value]++; return counts; }, { open: 0, closed: 0, unknown: 0 });
}
