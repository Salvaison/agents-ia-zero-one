'use strict';
// Recorded V554 market snapshots + Bâton raw; same sampled prices for all.
// Existing paper trades read only after the replay to align diagnostics.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const G=require('../modules/attention/boonolab-wave-geometry-v02'),S=require('../modules/v554/structure-shadow'),R=require('../modules/v554/structure-shadow-runner');
const DATA=path.resolve(__dirname,'../data'),from=Date.parse('2026-11-28T21:42:23+01:00'),to=Date.parse('2026-11-29T14:51:10+01:00'),warm=from-8*3600000;
const raw=new Map(),samples=new Map();
for(const f of fs.readdirSync(path.join(DATA,'audit-14d')).filter(x=>/^audit-2026112[89]T.*\.ndjson(\.gz)?$/.test(x))){
 const b=fs.readFileSync(path.join(DATA,'audit-14d',f)),txt=f.endsWith('.gz')?zlib.gunzipSync(b).toString():b.toString();
 for(const l of txt.split('\n'))try{const p=G.point(JSON.parse(l));if(p&&p.ts>=warm&&p.ts<=to)raw.set(p.ts,p);}catch{}
}
for(const f of fs.readdirSync(DATA).filter(x=>/^v554-shadow-samples.*\.ndjson$/.test(x))){
 for(const l of fs.readFileSync(path.join(DATA,f),'utf8').split('\n'))try{const x=JSON.parse(l);if(x.asOf<=to&&x.sourceAt>=warm&&x.asOf>=x.sourceAt&&x.decisionImpact===false&&x.brokerOrdersEnabled===false&&!samples.has(x.sourceAt))samples.set(x.sourceAt,x);}catch{}
}
const rows=[...raw.values()].sort((a,b)=>a.ts-b.ts),b=R.bars(),s=R.initial(from),trades=Object.fromEntries(R.VARIANTS.map(v=>[v,[]])),diag=[],eventLog=[];
let covered=0,missing=0,previousKnown=0;
for(const p of rows){
 const x=samples.get(p.ts),known=x?x.asOf:Math.max(previousKnown,p.ts);if(known<previousKnown)continue;previousKnown=known;
 if(p.ts<from||!x||x.price!==p.price){R.advance(s,p,known,b,x||null,false,p.ts<from?'BOOTSTRAP_CLOSE_PROXY':'RECOVERED_CLOSE_PROXY');if(p.ts>=from)missing++;continue;}
 const g=G.read([...s.market.points,p],known);
 if(!g.available)continue;
 const m={...x,geometry:g};
 // The original snapshots omit noise; reconstruct the median from causal
 // Bâton observations using the same last-120 point convention.
 const q=s.market.points.slice(-120);
 m.noise=Math.max(1,q.length>1?q.slice(1).map((r,i)=>Math.abs(r.price-q[i].price)).sort((a,b)=>a-b)[Math.floor((q.length-1)/2)]:1);
 const o=R.advance(s,p,known,b,m,true,'RECORDED_SHADOW_CLOSE_PROXY');if(!o)continue;
 covered++;
 const z=o.q;diag.push({sourceAt:p.ts,asOf:known,price:p.price,structure:z.structure,episode:z.episode?{id:z.episode.id,low:z.episode.low,high:z.episode.high,failures:z.episode.failures.length}:null,ma3:z.ma3,gates:z.gates,wave:z.wave});
 for(const e of s.market.events.filter(e=>e.knownAt===known))eventLog.push(e);
 for(const v of R.VARIANTS)if(o.out[v].trade)trades[v].push(o.out[v].trade);
}
if(!covered)throw Error('NO_REPLAY_COVERAGE');
const stats=Object.fromEntries(R.VARIANTS.map(v=>{const a=s.accounts[v],q=trades[v];return [v,{n:q.length,wins:a.wins,net:a.realizedUsd,fees:a.feesUsd,nightNet:+q.filter(t=>t.exitAt<=Date.parse('2026-11-29T05:27:12+01:00')).reduce((n,t)=>n+t.netPnlUsd,0).toFixed(4),nightN:q.filter(t=>t.exitAt<=Date.parse('2026-11-29T05:27:12+01:00')).length,open:a.position?{direction:a.position.direction,entryAt:a.position.entryAt,entryPrice:a.position.entryPrice,lastNetPnlUsd:a.position.lastNetPnlUsd}:null}];}));
const paper=JSON.parse(fs.readFileSync(path.join(DATA,'v554-paper-state.json'),'utf8')),cases=[];
for(const t of paper.history.filter(t=>t.tradeNo>=194&&t.tradeNo<=204)){
 const q=diag.filter(x=>x.asOf<=t.entryAt).at(-1),d=t.direction==='long'?'UP':'DN',g=q?.gates?.[d];
 cases.push({n:t.tradeNo,net:t.netPnlUsd,entryAt:t.entryAt,covered:!!q&&t.entryAt-q.asOf<=95000,ageSec:q?(t.entryAt-q.asOf)/1000:null,gate:g?{territory:g.territory,ma3:g.ma3,baseEligible:g.baseEligible,dist:g.distanceToFrontier}:null,structure:q?.structure,episode:q?.episode,ma3:q?.ma3?{level:q.ma3.level,distance:q.ma3.priceDistance,crosses:q.ma3.crosses45m,near:q.ma3.near,contested:q.ma3.contested}:null,wave:q?.wave?.observed120m});
}
const report={version:R.VERSION,from,to,covered,missing,stats,trades,cases,diag,eventLog,limitations:['Recorded market-only portions of V554 shadow snapshots, Bâton sampled prices, proxy closed candle availability; not actual PAPER fills','All four start flat; counterfactual branches sequential; no new trades from gated-out base hypotheses','Cases joined after replay; nearest prior snapshot, not necessarily exact PAPER evidence','Retrospective selection, no validation of profit']};
fs.writeFileSync(process.argv[2]||'/tmp/v554-structure-replay.json',JSON.stringify(report));console.log(JSON.stringify({covered,missing,stats,cases:cases.map(x=>({n:x.n,covered:x.covered,ageSec:x.ageSec,gate:x.gate,structure:x.structure?.state,episode:x.episode,ma3:x.ma3})),events:eventLog.reduce((a,e)=>(a[e.type]=(a[e.type]||0)+1,a),{})},null,2));
