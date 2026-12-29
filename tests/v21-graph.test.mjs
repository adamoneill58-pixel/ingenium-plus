import assert from "node:assert/strict";
import test, { after } from "node:test";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createServer } from "vite";
const server=await createServer({configFile:false,cacheDir:".vite-v21-test-cache",resolve:{alias:{"@":resolve(".")}},server:{middlewareMode:true},appType:"custom",logLevel:"silent"});
after(()=>server.close());
const g=await server.ssrLoadModule("/lib/v2/graph.ts");
const {discover}=await server.ssrLoadModule("/lib/v2/domain.ts");
const {fundingEstimate,moneyInput}=await server.ssrLoadModule("/lib/v2/funding.ts");
const {studentRoute,canvasHkaForm}=await server.ssrLoadModule("/lib/v2/student-pilot.ts");
const d=JSON.parse(await readFile(new URL("../data/catalogue/v2.json",import.meta.url),"utf8"));
const payload=g.buildGraphPayload(d.records,d.relationships,d.sources,"fixture-v21");
const index=g.indexGraph(payload); const today="2026-12-29";
const node=(id,type="initiative")=>({id,slug:id,title:id,type,themes:[],studentSummary:id,sourceId:"s",universityIds:[],lastVerified:today,status:"Open"});
const source={id:"s",title:"Official evidence",url:"https://ingenium-university.eu/",verifiedAt:today};
const edge=(id,from,to,type="part_of",more={})=>({id,source:from,target:to,type,label:type,explanation:"Supported connection",assertion:"Scoped claim",scope:"edition-2027",checkedAt:today,sourceIds:["s"],evidenceStatus:"verified",...more});
const fixture=(nodes,edges)=>g.indexGraph(g.buildGraphPayload(nodes,edges,[source],"test"));
test("claim-level review is required, even when legacy classification says verified",()=>{
 const ix=fixture([node("a"),node("b")],[{id:"weak",source:"a",target:"b",type:"connected_to",label:"Connected",explanation:"Unreviewed",dataClassification:"verified"}]);
 assert.equal(ix.edges.get("weak").evidenceStatus,"needs_review");assert.equal(ix.edges.get("weak").type,"documented_association");
 assert.equal(g.neighbours(ix,"a").length,0);assert.equal(g.neighbours(ix,"a",{evidence:"associations"}).length,1);assert.deepEqual(g.traceRoutes(ix,"a","b"),[]);
});
test("missing source, assertion or scope cannot pass as a reviewed edge",()=>{
 for(const missing of [{sourceIds:[]},{scope:""},{assertion:""},{checkedAt:undefined}])assert.equal(fixture([node("a"),node("b")],[edge("ab","a","b","part_of",missing)]).edges.get("ab").evidenceStatus,"needs_review");
});
test("public projection excludes sample and person endpoints, private URLs and invalid type pairs",()=>{
 const rows=[node("a"),node("b"),node("person","person"),{...node("sample"),dataClassification:"sample"}];
 const p=g.buildGraphPayload(rows,[edge("person-edge","a","person"),edge("sample-edge","a","sample"),edge("bad-pair","a","b","hosted_by")],[source,{...source,id:"private",url:"https://example.org/?token=secret"}],"test");
 assert.equal(p.nodes.length,2);assert.equal(p.relationships.length,0);assert.deepEqual(p.audit.invalid,["bad-pair"]);assert.equal(p.sources.length,1);
});
test("equivalent scoped claims dedupe; distinct edition claims are retained",()=>{
 const ix=fixture([node("a"),node("b")],[edge("a","a","b"),edge("b","a","b"),edge("c","a","b","part_of",{scope:"edition-2028"})]);
 assert.equal(ix.edges.size,2);assert.equal(ix.payload.audit.invalid.length,1);
});
test("indexes support direct and inverse labels without reverse assertions",()=>{
 const ix=fixture([node("a"),node("b")],[edge("ab","a","b")]);
 assert.equal(ix.outgoing.get("a").length,1);assert.equal(ix.incoming.get("b").length,1);
 assert.equal(g.traceRoutes(ix,"a","b")[0][0].inverse,false);assert.equal(g.traceRoutes(ix,"b","a")[0][0].label,"Includes");
});
test("path alternatives are deterministic, bounded and cycle-free",()=>{
 const ix=fixture(["a","b","c","d"].map((id)=>node(id)),[edge("ab","a","b"),edge("bd","b","d"),edge("ac","a","c"),edge("cd","c","d"),edge("bc","b","c")]);
 const result=g.traceRoutes(ix,"a","d");assert.equal(result.length,3);assert.deepEqual(result,g.traceRoutes(ix,"a","d"));
 for(const route of result){assert.ok(route.length<=4);assert.equal(new Set(["a",...route.map((s)=>s.to)]).size,route.length+1);}
 assert.deepEqual(g.traceRoutes(ix,"a","d",{maxHops:1}),[]);assert.deepEqual(g.traceRoutes(ix,"a","missing"),[]);
});
test("generic university and platform hubs never bridge an actionable path",()=>{
 for(const kind of ["university","platform"]){const ix=fixture([node("a"),node("b"),node("hub",kind)],[edge("ah","a","hub"),edge("bh","b","hub")]);assert.deepEqual(g.traceRoutes(ix,"a","b"),[]);}
});
test("conflicting, stale, proposed, simulated and disallowed edges cannot enter routes",()=>{
 for(const change of [{evidenceStatus:"conflicting"},{evidenceStatus:"proposed"},{evidenceStatus:"simulated"},{validUntil:"2026-12-28"}])assert.deepEqual(g.traceRoutes(fixture([node("a"),node("b")],[edge("ab","a","b","part_of",change)]),"a","b",{today}),[]);
 assert.deepEqual(g.traceRoutes(fixture([node("a"),node("b")],[edge("ab","a","b")]),"a","b",{types:["hosted_by"]}),[]);
});
test("one-result search preserves that result without unrelated campus anchors",()=>{
 const rs=discover(d.records,{query:"Theory and Practice"},today);assert.equal(rs.length,1);
 const p=g.projectGraph(index,rs.map((r)=>r.id));assert.deepEqual(p.nodes.map((n)=>n.id),rs.map((r)=>r.id));assert.equal(p.hiddenMatches,0);assert.equal(p.edges.length,0);
});
test("focus adds explicit context, supports 0–3 hops and obeys hard visibility budgets",()=>{
 const id="initiative-bmc";const p=g.projectGraph(index,[id],{focus:id,depth:3,today});assert.ok(p.nodes.length<=60);assert.ok(p.edges.length<=120);assert.equal(p.matched,1);assert.equal(p.visibleMatches,1);assert.ok(p.nodes.some((n)=>n.context));
 const hidden=g.projectGraph(index,[id],{focus:id,depth:3,context:false,today});assert.equal(hidden.nodes.length,1);
 assert.equal(g.projectGraph(index,[id],{focus:id,depth:0}).nodes.length,1);
});
test("overview has accurate counts, cap and deterministic pin retention",()=>{
 const matches=d.records.map((r)=>r.id);const p=g.projectGraph(index,matches,{pins:["bip-rouen-eu-theory-2027"],today});assert.equal(p.matched,258);assert.ok(p.nodes.length<=60);assert.ok(p.nodes.some((n)=>n.id==="bip-rouen-eu-theory-2027"));assert.equal(p.visibleMatches+p.hiddenMatches,p.matched);assert.deepEqual(p,g.projectGraph(index,matches,{pins:["bip-rouen-eu-theory-2027"],today}));
});
test("BMC route and Rouen sending partners use reviewed evidence, never assumed MTU eligibility",()=>{
 assert.ok(g.traceRoutes(index,"university-mtu","initiative-bmc",{today}).length);
 assert.ok(g.traceRoutes(index,"initiative-bmc","platform-education",{today}).length);
 assert.ok(g.traceRoutes(index,"university-uoc","bip-rouen-eu-theory-2027",{today}).some((r)=>r.some((s)=>s.edge.type==="sending_partner")));
 assert.deepEqual(g.traceRoutes(index,"university-mtu","bip-rouen-eu-theory-2027",{today}),[]);
 assert.deepEqual(g.traceRoutes(fixture([node("course"),node("campus","university")],[edge("host","course","campus","hosted_by")]),"campus","course",{today}),[]);
 for(const path of g.traceRoutes(index,"initiative-bmc","platform-education",{today})) assert.equal(path.length,1);
 for(const e of payload.relationships.filter((e)=>e.evidenceStatus==="verified")){assert.ok(e.sourceIds.length);assert.ok(e.assertion);assert.ok(e.scope);assert.ok(e.checkedAt);}
});
test("share state validates unknown IDs/depth/type and round-trips public graph controls",()=>{
 const q={focus:"initiative-bmc",destination:"platform-education",lens:"careers",depth:3,evidence:"associations",types:["delivered_through"],context:false};
 const params=g.writeGraphQuery(new URLSearchParams("query=business&home=university-mtu"),q);assert.deepEqual(g.readGraphQuery(params,index),q);assert.equal(params.get("query"),"business");
 const bad=g.readGraphQuery(new URLSearchParams("node=unknown&depth=99&to=%3Cscript%3E&lens=unknown&relations=nope"),index);assert.equal(bad.focus,undefined);assert.equal(bad.destination,undefined);assert.equal(bad.depth,1);assert.deepEqual(bad.types,[]);
});
test("topic associations are explicitly calculated, reference existing sources and do not award skills",()=>{
 const e=payload.relationships.find((e)=>e.source==="initiative-bmc"&&e.type==="related_theme");assert.equal(e.evidenceStatus,"derived");assert.match(e.explanation,/not eligibility/);assert.ok(e.sourceIds.every((id)=>payload.sources.some((s)=>s.id===id)));
});
test("HKA's live form notice takes precedence over stale announcement instructions",()=>{
 const bmc=d.records.find((r)=>r.id==="initiative-bmc");
 assert.match(studentRoute(bmc,"university-hka").href,/elearn/);
 assert.match(studentRoute(bmc,"university-hka").explanation,/form.*now directs learners to Single Sign-On/);
 assert.notEqual(studentRoute(bmc,"university-mtu").href,canvasHkaForm);
 assert.match(studentRoute(bmc,"university-uoc").href,/elearn/);
 const rouen=d.records.find((r)=>r.id==="bip-rouen-eu-theory-2027");assert.match(studentRoute(rouen,"university-mtu").explanation,/outside the sending partners/);
});
test("funding worksheet separates total shortfall, available cash and support timing without counting an advance twice",()=>{
 const input={travel:20000,accommodation:30000,subsistence:10000,confirmedSupport:50000,directBooked:20000,availableCash:10000,ownPaid:5000,dueBeforePayment:50000};
 assert.deepEqual(fundingEstimate(input),{status:"calculated",total:60000,shortfall:10000,upfrontGap:15000,supportPending:20000});
 const advanced=fundingEstimate({...input,availableCash:25000});assert.equal(advanced.shortfall,10000);assert.equal(advanced.upfrontGap,0);assert.equal(advanced.supportPending,5000);
 assert.equal(fundingEstimate({...input,confirmedSupport:null}).status,"incomplete");assert.equal(fundingEstimate({...input,availableCash:40000}).status,"invalid");
 assert.equal(fundingEstimate({...input,dueBeforePayment:70000}).status,"invalid");assert.equal(fundingEstimate({...input,travel:-1}).status,"invalid");
 assert.equal(moneyInput(""),null);assert.equal(moneyInput("0"),0);assert.equal(moneyInput("12.34"),1234);assert.ok(Number.isNaN(moneyInput("1.234")));
});
