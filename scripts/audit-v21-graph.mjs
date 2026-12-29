import { readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { cpus, platform, arch } from "node:os";
import { performance } from "node:perf_hooks";
import { createServer } from "vite";
const server=await createServer({configFile:false,cacheDir:".vite-v21-audit-cache",resolve:{alias:{"@":resolve(".")}},server:{middlewareMode:true},appType:"custom",logLevel:"silent"});
try {
 const g=await server.ssrLoadModule("/lib/v2/graph.ts");
 const d=JSON.parse(await readFile("data/catalogue/v2.json","utf8"));
 const before=JSON.parse(execFileSync("git",["show","e2ee1f5:data/catalogue/v2.json"],{encoding:"utf8",maxBuffer:10e6}));
 const count=(data)=>{
  const degree=new Map(data.records.map((r)=>[r.id,0]));
  for(const e of data.relationships){degree.set(e.source,(degree.get(e.source)??0)+1);degree.set(e.target,(degree.get(e.target)??0)+1);}
  return {records:data.records.length,relationships:data.relationships.length,sources:data.sources.length,calendarEvents:data.calendarEvents.length,missingDirectSources:data.relationships.filter((e)=>!e.sourceIds?.length).length,orphanIds:data.records.filter((r)=>!degree.get(r.id)).map((r)=>r.id),campusDegrees:data.records.filter((r)=>r.type==="university").map((r)=>({id:r.id,degree:degree.get(r.id)}))};
 };
 const payload=g.buildGraphPayload(d.records,d.relationships,d.sources,"audit-2026-12-29");const ix=g.indexGraph(payload);const projected=new Map(payload.relationships.map((e)=>[e.id,e]));
 const benchmark=(fn,n=200)=>{const samples=[];for(let i=0;i<20;i++)fn();for(let i=0;i<n;i++){const t=performance.now();fn();samples.push(performance.now()-t);}samples.sort((a,b)=>a-b);return {runs:n,p50_ms:samples[Math.floor(n*.5)],p95_ms:samples[Math.floor(n*.95)],max_ms:samples.at(-1)};};
 const syntheticNodes=Array.from({length:1000},(_,i)=>({id:`test-${i}`,title:`Synthetic test ${i}`,kind:"initiative"}));
 const syntheticEdges=Array.from({length:5000},(_,i)=>({id:`test-edge-${i}`,source:`test-${i%1000}`,target:`test-${(i*7+1)%1000}`,type:"part_of",originalType:"part_of",label:"Part of",inverseLabel:"Includes",explanation:"Synthetic performance fixture only",assertion:"Test",scope:"test",evidenceStatus:"derived",sourceIds:[]}));
 const big={version:"synthetic-only",nodes:syntheticNodes,relationships:syntheticEdges,sources:[],audit:{legacy:0,missingDirectSources:0,quarantined:0,invalid:[],orphans:[]}};const bigIx=g.indexGraph(big);
 const report={checkedAt:"2026-12-29",baselineCommit:"e2ee1f5",before:count(before),after:count(d),projection:{nodes:payload.nodes.length,edges:payload.relationships.length,verified:payload.relationships.filter((e)=>e.evidenceStatus==="verified").length,derived:payload.relationships.filter((e)=>e.evidenceStatus==="derived").length,...payload.audit},
  dispositions:d.relationships.map((e)=>({id:e.id,source:e.source,target:e.target,legacyType:e.type,directSourceIds:e.sourceIds??[],status:projected.get(e.id)?.evidenceStatus??"excluded-invalid-or-duplicate",scope:projected.get(e.id)?.scope??null,reason:e.evidenceStatus==="verified"?"Reviewed claim with direct official evidence":"Claim not reviewed: quarantined from actionable routes; source presence alone is insufficient"})),
  performance:{environment:{node:process.version,platform:platform(),arch:arch(),cpu:cpus()[0]?.model},conditions:"Warm pure-function measurements on the same machine; not a browser or mobile rendering claim. Derived edges are synthetic only in the larger fixture.",catalogue:{build:benchmark(()=>g.indexGraph(payload)),overview:benchmark(()=>g.projectGraph(ix,d.records.map((r)=>r.id))),focus:benchmark(()=>g.projectGraph(ix,["initiative-bmc"],{focus:"initiative-bmc",depth:3,today:"2026-12-29"})),trace:benchmark(()=>g.traceRoutes(ix,"university-mtu","platform-education",{today:"2026-12-29"}))},synthetic1000nodes5000edges:{index:benchmark(()=>g.indexGraph(big)),focus:benchmark(()=>g.projectGraph(bigIx,["test-0"],{focus:"test-0",depth:3})),noRoute:benchmark(()=>g.traceRoutes(bigIx,"test-0","test-999"))}}};
 const path=process.argv[2];if(path)await writeFile(path,JSON.stringify(report,null,2)+"\n",{flag:"wx"});
 console.log(JSON.stringify({...report,dispositions:`${report.dispositions.length} per-edge dispositions${path?` in ${path}`:"; supply a fresh output path to retain"}`},null,2));
} finally {await server.close();}
