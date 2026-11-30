'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const G=require('../modules/attention/boonolab-wave-geometry-v02'),S=require('../modules/v554/structure-shadow'),
 T=require('../modules/v554/territory-v02'),R=require('../modules/v554/structure-shadow-runner'),A=require('../modules/v554/account');
const DATA=path.resolve(__dirname,'../data');
const FROM=Date.parse('2026-11-28T21:42:23+01:00'),CUT=Date.parse('2026-11-29T15:45:31+01:00'),TO=Date.parse('2026-11-30T13:32:38+01:00'),WARM=FROM-8*3600000;
const raw=new Map(),base=new Map();
for(const f of fs.readdirSync(path.join(DATA,'audit-14d')).filter(x=>/^audit-202611(28|29|30)T.*\.ndjson(\.gz)?$/.test(x))){
 const b=fs.readFileSync(path.join(DATA,'audit-14d',f)),txt=f.endsWith('.gz')?zlib.gunzipSync(b).toString():b.toString();
 for(const l of txt.split('\n'))try{const p=G.point(JSON.parse(l));if(p&&p.ts>=WARM&&p.ts<=TO)raw.set(p.ts,p);}catch{}
}
for(const f of fs.readdirSync(DATA).filter(x=>/^v554-shadow-samples.*\.ndjson$/.test(x))){
 for(const l of fs.readFileSync(path.join(DATA,f),'utf8').split('\n'))try{const x=JSON.parse(l);if(x.asOf<=TO&&x.sourceAt>=WARM&&x.asOf>=x.sourceAt&&x.decisionImpact===false&&x.brokerOrdersEnabled===false&&!base.has(x.sourceAt))base.set(x.sourceAt,x);}catch{}
}
const rows=[...raw.values()].sort((a,b)=>a.ts-b.ts),bars=R.bars();
const old=S.initial(),next=T.initial(),names=['CONTROL','TERRITORY_MA3_V01','TERRITORY_MA3_V02','V02_NO_FAILURE_LOCK'];
const acc=Object.fromEntries(names.map(v=>[v,A.initial(FROM)])),trades=Object.fromEntries(names.map(v=>[v,[]]));
let n=0,missing=0,lastKnown=0,blocked={},events=[],startPrice=null,lastPrice=null;
const diagnostics=[];
for(const p of rows){
 const x=base.get(p.ts),known=x?x.asOf:Math.max(p.ts,lastKnown);
 if(known<lastKnown)continue;lastKnown=known;
 let m=null;
 if(x&&x.price===p.price){
  const g=G.read([...next.points,p],known),prior=next.points.slice(-120);
  const changes=prior.slice(1).map((a,i)=>Math.abs(a.price-prior[i].price)).sort((a,b)=>a-b);
  if(g.available)m={...x,geometry:g,noise:Math.max(1,changes[Math.floor(changes.length/2)]||1)};
 }
 const b3=bars['3m'].filter(b=>b.closeAt<= (m?known:p.ts));
 const o=S.observe(old,p,known,b3,m),v=T.observe(next,p,known,b3,m,p.ts<FROM?'BOOTSTRAP_CLOSE_PROXY':'HISTORICAL_REPLAY_CLOSE_PROXY');
 if(!v||p.ts<FROM)continue;
 for(const e of next.events.filter(e=>e.knownAt===known))events.push(e);
 if(!m){missing++;continue;}
 const q0=S.qualify(old,m),q=T.qualify(next,m,b3);if(!q0||!q)continue;
 n++;lastPrice=p.price;startPrice??=p.price;
 const reasons={};
 for(const name of names){
  const a=acc[name],gate=name==='TERRITORY_MA3_V02'||name==='V02_NO_FAILURE_LOCK'?T.gate(next,m,q,name==='V02_NO_FAILURE_LOCK'?{...a,lastExit:null}:a,p.price):null;
  const candidate=a.position?m:name==='CONTROL'?m:name==='TERRITORY_MA3_V01'?S.gated(m,q0,'TERRITORY_MA3'):gate.market;
  if(!a.position&&gate?.blocked&&name==='TERRITORY_MA3_V02')blocked[gate.blocked]=(blocked[gate.blocked]||0)+1;
  const z=A.step(a,candidate,{ts:known,price:p.price,fresh:true,healthy:R.healthy(bars,known),bars,early:true});
  if(z.trade)trades[name].push(z.trade);
  reasons[name]=gate?.blocked||z.decision.reason;
 }
 if(n%4===0||Object.values(m.hypotheses).some(h=>h.eligible))diagnostics.push({at:p.ts,known,price:p.price,structure:q.structure.state,episode:q.episode?.id??null,
  channel:q.episode?.channel?.kind??null,reasons,ma3:q.ma3.available,baseEligible:Object.values(m.hypotheses).some(h=>h.eligible)});
}
if(!n)throw Error('NO_REPLAY_COVERAGE');
function metrics(name,from,to){
 const q=trades[name].filter(x=>x.exitAt>=from&&x.exitAt<=to),a=acc[name],p=a.position;
 const exp=[...trades[name],...(p?[p]:[])].reduce((n,x)=>n+Math.max(0,Math.min(x.exitAt??to,to)-Math.max(x.entryAt,from)),0)/(to-from)*100;
 return {n:q.length,wins:q.filter(x=>x.netPnlUsd>0).length,net:+q.reduce((n,x)=>n+x.netPnlUsd,0).toFixed(4),fees:+q.reduce((n,x)=>n+x.feesUsd,0).toFixed(4),
  exposure:+exp.toFixed(2),open:p?{direction:p.direction,entryAt:p.entryAt,entryPrice:p.entryPrice,latent:A.pnl(p,lastPrice).net}:null};
}
const stats=Object.fromEntries(names.map(n=>[n,{all:metrics(n,FROM,TO),recent:metrics(n,CUT,TO)}]));
const report={version:T.VERSION,from:FROM,to:TO,cut:CUT,n,missing,stats,blocked,events,trades,diagnostics,limits:['Same sampled Bâton price across sequential accounts, historical closed CSV proxies, recorded base SHADOW candidates; no exact live fill reproduction','All accounts flat at start, carried positions at second cut; no slippage/funding','No gain floor, same exit review; this is in-sample, not validation of profit']};
fs.writeFileSync(process.argv[2]||'/tmp/v554-territory-v02-replay.json',JSON.stringify(report));
console.log(JSON.stringify({n,missing,stats,blocked,events:events.reduce((a,e)=>(a[e.type]=(a[e.type]||0)+1,a),{}),cases:trades.TERRITORY_MA3_V02.map(x=>({entry:new Date(x.entryAt).toISOString(),exit:new Date(x.exitAt).toISOString(),direction:x.direction,net:x.netPnlUsd,mfe:x.mfePriceUsd,reason:x.entryContext.reason}))},null,2));