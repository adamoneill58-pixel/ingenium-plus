"use client";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Core } from "cytoscape";
import type { Entity } from "@/lib/data";
import { indexGraph, neighbours, projectGraph, traceRoutes, relationContracts, type GraphPayload, type GraphQuery, type GraphEdge, type Lens } from "@/lib/v2/graph";
import { OpportunityCard } from "./OpportunityCard";
import { studentRoute } from "@/lib/v2/student-pilot";
const SimulationNetwork = lazy(() => import("./SimulationNetworkCanvas"));
let payloadRequest: Promise<GraphPayload> | undefined;
function loadGraph() {
  payloadRequest ??= fetch("/api/v2/network").then(async (r) => {
    if (!r.ok) throw Error("Connections are unavailable");
    const data = await r.json();
    if (!data.version || !Array.isArray(data.nodes) || !Array.isArray(data.relationships)) throw Error("Invalid graph response");
    return data as GraphPayload;
  }).catch((e) => { payloadRequest = undefined; throw e; });
  return payloadRequest;
}
type Props = { records: Entity[]; catalogueRecords: Entity[]; selected: string; onSelect: (id: string) => void; publicEntry?: boolean; query: GraphQuery; onQuery: (query: GraphQuery) => void; home: string };
export default function NetworkCanvas(props: Props) {
  if (!props.publicEntry) return <Suspense fallback={<p>Loading labelled simulation…</p>}><SimulationNetwork records={props.records} selected={props.selected} onSelect={props.onSelect} /></Suspense>;
  return <PublicNetwork {...props} />;
}
function PublicNetwork({ records, catalogueRecords, query, onQuery, home }: Props) {
  const [payload, setPayload] = useState<GraphPayload>(); const [error, setError] = useState("");
  const [rendererError, setRendererError] = useState(false); const [retry, setRetry] = useState(0);
  const [edgeId, setEdgeId] = useState(""); const [pins, setPins] = useState<string[]>([]);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const surface = useRef<HTMLDivElement>(null); const cy = useRef<Core | null>(null);
  const positions = useRef(new Map<string, {x:number;y:number}>()); const onQueryRef = useRef(onQuery); const queryRef = useRef(query);
  const firstLayout = useRef(true); const [canvasReady,setCanvasReady]=useState(0);
  const returnFocus=useRef<HTMLElement|null>(null);
  const closeEvidence=()=>{setEdgeId("");returnFocus.current?.focus();};
  useEffect(()=>{const escape=(e:KeyboardEvent)=>{if(e.key==="Escape"){setEdgeId("");returnFocus.current?.focus();}};window.addEventListener("keydown",escape);return()=>window.removeEventListener("keydown",escape);},[]);
  useEffect(() => { onQueryRef.current=onQuery;queryRef.current=query; },[onQuery,query]);
  useEffect(() => {
    let active=true;
    loadGraph().then((d)=>{if(active){setPayload(d);setError("");}}).catch(()=>{if(active)setError("Connections could not load. The catalogue list and official detail pages remain available.");});
    return ()=>{active=false;};
  },[retry]);
  const index=useMemo(()=>payload?indexGraph(payload):undefined,[payload]);
  const matches=useMemo(()=>records.map((r)=>r.id),[records]);
  const projection=useMemo(()=>index?projectGraph(index,matches,{...query,pins,excludedTypes:collapsed}):undefined,[index,matches,query,pins,collapsed]);
  const selectedNode=index?.nodes.get(query.focus??""); const selectedRecord=catalogueRecords.find((r)=>r.id===query.focus);
  const selectedEdge=index?.edges.get(edgeId);
  const connections=useMemo(()=>index&&query.focus?neighbours(index,query.focus,query):[],[index,query]);
  const groups=useMemo(()=>{const g=new Map<string,typeof connections>();for(const n of connections)g.set(n.label,[...(g.get(n.label)??[]),n]);return [...g];},[connections]);
  const routes=useMemo(()=>index&&query.focus&&query.destination?traceRoutes(index,query.focus,query.destination,{...query,allowedIds:new Set(matches)}):[],[index,query,matches]);
  const nodeLabel=(id:string)=>index?.nodes.get(id)?.title??id;
  const route=selectedRecord?studentRoute(selectedRecord,home):undefined;
  const focus=(id:string)=>{setEdgeId("");setCollapsed([]);onQuery({...query,focus:id,depth:1});};
  useEffect(()=>{
    let active=true; let resize:ResizeObserver|undefined;
    import("cytoscape").then(({default:cytoscape})=>{
      if(!active||!surface.current)return;
      cy.current=cytoscape({container:surface.current,elements:[],layout:{name:"preset"},minZoom:0.25,maxZoom:3,style:[
        {selector:"node",style:{"background-color":"#007b65",label:"data(label)",color:"#ecf8f4","font-size":12,"text-wrap":"wrap","text-max-width":"125px","text-valign":"bottom","text-margin-y":8,width:22,height:22}},
        {selector:'node[kind="university"]',style:{"background-color":"#94d7be",shape:"rectangle",width:32,height:32}},
        {selector:'node[kind="theme"]',style:{"background-color":"#00a3d7",shape:"diamond",width:34,height:34}},
        {selector:"node.context",style:{"border-width":2,"border-style":"dashed","border-color":"#bad4cc","background-opacity":0.6}},
        {selector:"node.focus",style:{"border-width":4,"border-color":"#bbe86a",width:36,height:36,"font-weight":"bold"}},
        {selector:"node.pinned",style:{"border-width":4,"border-color":"#df3984"}},
        {selector:"edge",style:{width:1.5,"line-color":"#7eaaa0","target-arrow-color":"#7eaaa0","target-arrow-shape":"triangle","curve-style":"bezier",opacity:0.65}},
        {selector:'edge[evidenceStatus="derived"]',style:{"line-style":"dashed"}},
        {selector:'edge[evidenceStatus="needs_review"]',style:{"line-style":"dotted",opacity:0.3}},
        {selector:"edge.route",style:{width:4,"line-color":"#bbe86a","target-arrow-color":"#bbe86a",opacity:1}},
        {selector:"edge.inspected",style:{width:5,"line-color":"#00a3d7","target-arrow-color":"#00a3d7",opacity:1}},
      ]});
      cy.current.on("tap","node",(e)=>onQueryRef.current({...queryRef.current,focus:e.target.id(),depth:1}));
      cy.current.on("tap","edge",(e)=>setEdgeId(e.target.id()));
      cy.current.on("dragfree","node",(e)=>positions.current.set(e.target.id(),e.target.position()));
      resize=new ResizeObserver(()=>cy.current?.resize());resize.observe(surface.current);
      setRendererError(false);setCanvasReady((n)=>n+1);
    }).catch(()=>{if(active)setRendererError(true);});
    return()=>{active=false;resize?.disconnect();cy.current?.destroy();cy.current=null;};
  },[]);
  useEffect(()=>{
    const graph=cy.current;if(!graph||!projection)return;
    const visible=new Set([...projection.nodes.map((n)=>n.id),...projection.edges.map((e)=>e.id)]);
    graph.nodes().forEach((n)=>{positions.current.set(n.id(),n.position());});
    graph.batch(()=>{
      graph.elements().filter((e)=>!visible.has(e.id())).remove();
      projection.nodes.forEach((n,i)=>{
        const existing=graph.getElementById(n.id);
        const anchor=positions.current.get(query.focus??"");
        const point=positions.current.get(n.id)??(anchor&&query.focus!==n.id?{x:anchor.x+180*(1+Math.floor(i/10))*Math.cos(i*2.39996),y:anchor.y+150*(1+Math.floor(i/10))*Math.sin(i*2.39996)}:{x:70+(i%4)*200,y:60+Math.floor(i/4)*110});
        if(existing.empty())graph.add({group:"nodes",data:{id:n.id,label:n.title,kind:n.kind},position:point});
        const el=graph.getElementById(n.id);el.toggleClass("context",n.context);el.toggleClass("focus",n.id===query.focus);el.toggleClass("pinned",pins.includes(n.id));
      });
      projection.edges.forEach((e)=>{if(graph.getElementById(e.id).empty())graph.add({group:"edges",data:e});});
      graph.edges().removeClass("route inspected");
      for(const step of routes[0]??[])graph.getElementById(step.edge.id).addClass("route");
      if(edgeId)graph.getElementById(edgeId).addClass("inspected");
    });
    if(firstLayout.current&&graph.nodes().length){graph.fit(undefined,50);firstLayout.current=false;}
  },[projection,query.focus,pins,routes,edgeId,canvasReady]);
  function inspect(edge:GraphEdge){returnFocus.current=document.activeElement as HTMLElement;setEdgeId(edge.id);requestAnimationFrame(()=>document.getElementById("graph-edge-heading")?.focus());}
  return <section className="functional-network" aria-label="Public relationship explorer">
    <div className="graph-controls">
      <label>Connection lens<select value={query.lens??"all"} onChange={(e)=>onQuery({...query,lens:e.target.value as Lens})}><option value="all">All documented connections</option><option value="learning">Learning & mobility</option><option value="careers">Careers & innovation</option><option value="community">Communities & participation</option><option value="research">Research & collaboration</option></select></label>
      <label>Connection type<select value={query.types?.[0]??""} onChange={(e)=>onQuery({...query,types:e.target.value?[e.target.value]:[]})}><option value="">All types</option>{Object.entries(relationContracts).map(([id,c])=><option key={id} value={id}>{c.forward}</option>)}</select></label>
      <label>Evidence<select value={query.evidence??"documented"} onChange={(e)=>onQuery({...query,evidence:e.target.value as GraphQuery["evidence"]})}><option value="documented">Reviewed + labelled calculations</option><option value="associations">Include unreviewed associations</option></select></label>
    </div>
    <div className="network-surface">
      <div className="network-tools"><span>Public Discover · source-backed records and labelled topic calculations</span><div>
        <button onClick={()=>history.back()}>Back</button><button onClick={()=>history.forward()}>Forward</button>
        <button aria-label="Zoom in" onClick={()=>cy.current?.zoom(cy.current.zoom()*1.2)}>+</button><button aria-label="Zoom out" onClick={()=>cy.current?.zoom(cy.current.zoom()/1.2)}>−</button>
        <button onClick={()=>cy.current?.fit(undefined,45)}>Fit overview</button><button disabled={!query.focus} onClick={()=>{const n=cy.current?.getElementById(query.focus!);if(n?.length)cy.current?.center(n);}}>Centre focus</button>
        <button onClick={()=>{positions.current.clear();firstLayout.current=true;onQuery({...query,focus:undefined,depth:1});}}>Reset graph</button>
      </div></div>
      <div ref={surface} className="network-canvas" aria-hidden="true" />
      <p className="network-caption" role="status">{projection?`${projection.matched} matches · ${projection.visibleMatches} shown · ${projection.nodes.filter((n)=>n.context).length} context nodes · ${projection.hiddenMatches} matches outside this view${projection.capped?" · display capped":""}${projection.edgeCap?" · edge display capped":""}`:"Loading documented connections…"}</p>
      <p className="network-caption">Diamond: calculated topic · Square: campus · Circle: record · Dashed outline: context outside filters · Dashed line: calculated relevance. Campus connections do not establish eligibility.</p>
    </div>
    {rendererError&&<p role="status">The canvas is unavailable. Every relationship action is available in the explorer below.</p>}
    {error&&<p role="alert">{error} <button onClick={()=>setRetry((n)=>n+1)}>Retry connections</button></p>}
    <section className="graph-accessible" aria-labelledby="graph-explorer-heading">
      <h3 id="graph-explorer-heading">Explore connections with text and controls</h3>
      <label>Focus a record or topic<select value={selectedNode?.id??""} onChange={(e)=>focus(e.target.value)}><option value="">Choose a starting point</option>{(index?[...index.nodes.values()]:[]).map((n)=><option key={n.id} value={n.id}>{n.title}{n.kind==="theme"?" (topic)":""}</option>)}</select></label>
      {query.focus&&!selectedNode&&payload&&<p role="status">This record is unknown or no longer public. Choose another starting point.</p>}
      {selectedNode&&<><h4>{selectedNode.title}</h4><div className="graph-actions">
        <label>Expansion depth<select value={query.depth??1} onChange={(e)=>onQuery({...query,depth:Number(e.target.value)})}>{[0,1,2,3].map((d)=><option key={d} value={d}>{d===0?"Collapse neighbours":`${d} ${d===1?"hop":"hops"}`}</option>)}</select></label>
        <label><input type="checkbox" checked={query.context!==false} onChange={(e)=>onQuery({...query,context:e.target.checked})}/> Show clearly labelled context outside filters</label>
        <button aria-pressed={pins.includes(selectedNode.id)} onClick={()=>setPins((p)=>p.includes(selectedNode.id)?p.filter((id)=>id!==selectedNode.id):[...p.slice(-9),selectedNode.id])}>{pins.includes(selectedNode.id)?"Unpin":"Pin"} {selectedNode.title}</button>
      </div>{!connections.length&&<p>No documented connections under these choices. You can still read the record and follow its official instructions.</p>}
      {groups.map(([label,rows])=>{const type=rows[0].edge.type;return <section key={label} className="graph-neighbour-group"><h4><button aria-expanded={!collapsed.includes(type)} onClick={()=>setCollapsed((c)=>c.includes(type)?c.filter((x)=>x!==type):[...c,type])}>{label} · {rows.length} connections</button></h4>{!collapsed.includes(type)&&<ul>{rows.map((n)=><li key={n.edge.id}><button onClick={()=>focus(n.id)}>{nodeLabel(n.id)}</button> <span>{matches.includes(n.id)?"Matching record":"Context"} · {n.edge.evidenceStatus==="derived"?"Calculated topic relevance":n.edge.evidenceStatus==="verified"?"Reviewed claim":"Unreviewed association — not a participation route"}</span> <button onClick={()=>inspect(n.edge)}>Why connected?</button></li>)}</ul>}</section>;})}
      </>}
      {pins.length>0&&<div className="graph-pins">Pinned: {pins.map((id)=><span key={id}><button onClick={()=>focus(id)}>{nodeLabel(id)}</button> <button aria-label={`Remove pin ${nodeLabel(id)}`} onClick={()=>setPins((p)=>p.filter((n)=>n!==id))}>×</button></span>)}</div>}
      {!query.focus&&projection&&<ul className="graph-overview-list">{projection.nodes.map((n)=><li key={n.id}><button onClick={()=>focus(n.id)}>{n.title}</button>{n.kind==="theme"&&<span> · {neighbours(index!,n.id,query).filter((r)=>matches.includes(r.id)).length} matching members</span>}{n.context&&<small> · Context</small>}</li>)}</ul>}
    </section>
    {selectedEdge&&<section className="graph-evidence" aria-labelledby="graph-edge-heading"><h3 id="graph-edge-heading" tabIndex={-1}>Why are these connected?</h3><p><strong>{nodeLabel(selectedEdge.source)} → {selectedEdge.label} → {nodeLabel(selectedEdge.target)}</strong></p><p>{selectedEdge.explanation}</p><dl><dt>Evidence</dt><dd>{selectedEdge.evidenceStatus}</dd><dt>Supported assertion</dt><dd>{selectedEdge.assertion}</dd><dt>Scope</dt><dd>{selectedEdge.scope}</dd><dt>Checked</dt><dd>{selectedEdge.checkedAt??"Calculation from catalogue tags; see each record's source review date"}</dd><dt>Responsible role</dt><dd>{selectedEdge.owner??"Owner not recorded; verify with the official organiser"}</dd></dl><ul>{selectedEdge.sourceIds.map((id)=>{const s=payload?.sources.find((s)=>s.id===id);return s?<li key={id}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></li>:null;})}</ul>{selectedEdge.evidenceStatus==="needs_review"&&<p>Legacy evidence has not been checked for this specific claim. Excluded from route tracing.</p>}<button onClick={closeEvidence}>Close evidence</button></section>}
    <section className="graph-trace" aria-labelledby="graph-trace-heading"><h3 id="graph-trace-heading">Trace a documented route</h3><p>Start from the focused record. Routes show connections and required checks; they do not confirm a place, funding or home recognition.</p><label>Destination<select value={query.destination??""} onChange={(e)=>onQuery({...query,destination:e.target.value||undefined})}><option value="">Choose destination</option>{(index?[...index.nodes.values()]:[]).map((n)=><option key={n.id} value={n.id}>{n.title}</option>)}</select></label><button onClick={()=>onQuery({...query,destination:undefined})}>Clear route</button>
      {query.destination&&!query.focus&&<p>Choose a starting point in the relationship explorer.</p>}
      {query.destination&&query.focus&&(routes.length?routes.map((steps,i)=><div key={i}><h4>{i===0?"Documented route":`Alternative ${i}`}</h4><ol>{steps.map((s)=><li key={s.edge.id}>{nodeLabel(s.from)} → {s.label} → {nodeLabel(s.to)} <small>({s.inverse?"inverse direction, ":""}{s.edge.evidenceStatus})</small> <button onClick={()=>inspect(s.edge)}>Inspect source and scope</button></li>)}</ol></div>):<p role="status">No documented route under these filters. Generic campus associations cannot create a participation route.</p>)}
    </section>
    {selectedRecord&&<section className="graph-record-actions"><OpportunityCard record={selectedRecord} home={home}/>{route&&<><p>{route.explanation}</p><a className="button button--primary" href={route.href}>{route.label}</a><Link className="text-link" href={`/records/${selectedRecord.slug}?home=${home}`}>Read evidence, dates and requirements →</Link><Link href={`/calendar?node=${selectedRecord.id}&home=${home}`}>Confirmed dates and calendar export →</Link><Link href="/my-campus">Compare saved records and plan →</Link></>}</section>}
    {payload&&<small className="graph-audit-note">{payload.audit.quarantined} legacy claims awaiting review; excluded from documented routes. Topic connections are calculated from catalogue tags. Snapshot: {payload.version}.</small>}
  </section>;
}
