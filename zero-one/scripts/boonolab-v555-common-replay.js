'use strict';
// Sequential, common price/cost/exit simulation. Exact recorded market facts
// from audit; decision journal quotes are sampled, not full OKX tick replay.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const A=require('../modules/v554/account'),T=require('../modules/v554/territory-v02'),C=require('../modules/v554/common-contract'),G=require('../modules/attention/boonolab-wave-geometry-v02'),R=require('../modules/v554/structure-shadow-runner');
const DATA=path.resolve(__dirname,'../data'),b=R.bars(),MIN=60000;
const names=['CONTROL','V555_ORIGINAL','V555_REVISED'];
const mode=process.argv.includes('--historical')?'HISTORICAL_SAMPLED':'LIVE_AUDIT_SAMPLED';
const FROM=mode==='HISTORICAL_SAMPLED'?Date.parse('2026-11-28T21:42:23+01:00'):Date.parse('2026-11-30T14:59:41.022+01:00');
const TO=mode==='HISTORICAL_SAMPLED'?Date.parse('2026-11-30T13:32:38+01:00'):Date.parse('2026-12-01T01:18:13.999+01:00');
const WARM=FROM-8*3600000;
const raw=new Map(),base=new Map();
for(const f of fs.readdirSync(path.join(DATA,'audit-14d')).filter(x=>/^audit-2026(1128|1129|1130|1201)T.*\.ndjson(\.gz)?$/.test(x))){
 const buf=fs.readFileSync(path.join(DATA,'audit-14d',f)),txt=f.endsWith('.gz')?zlib.gunzipSync(buf).toString():buf.toString();
 for(const l of txt.split('\n'))try{const p=G.point(JSON.parse(l));if(p&&p.ts>=WARM&&p.ts<=TO)raw.set(p.ts,p);}catch{}
}
for(const f of fs.readdirSync(DATA).filter(x=>/^v554-shadow-samples.*\.ndjson$/.test(x))){
 for(const l of fs.readFileSync(path.join(DATA,f),'utf8').split('\n'))try{
  const x=JSON.parse(l);if(x.asOf<=TO&&x.sourceAt>=WARM&&x.asOf>=x.sourceAt&&x.decisionImpact===false&&x.brokerOrdersEnabled===false&&!base.has(x.sourceAt))base.set(x.sourceAt,x);
 }catch{}
}
const old=T.initial(),territory=T.initial(),mem=C.initial(),acc=Object.fromEntries(names.map(v=>[v,A.initial(FROM)]));
const trades=Object.fromEntries(names.map(v=>[v,[]])),diag=[],reasons={};let coverage=0,missing=0,lastPx=null,oldQ=null,previousKnown=0,carried=null;
let audit=null,recordsBySource=new Map();
if(mode==='LIVE_AUDIT_SAMPLED'){
 audit=JSON.parse(fs.readFileSync(path.join(DATA,'research-briefs/v555-audit-20261201/audit-source.json'),'utf8'));
 for(const r of audit.decisions){if(!r.market||r.market.sourceAt>r.ts||r.ts>TO)continue;const q=recordsBySource.get(r.market.sourceAt)||[];q.push(r);recordsBySource.set(r.market.sourceAt,q);}
 const a=JSON.parse(fs.readFileSync('/root/boonolab-archives/V554_TERRITORY_V02_2026-11-30T13-59-41-022Z/v554-paper-state.json','utf8'));
 if(a.position)carried=a.position;
 for(const n of names){
  const x=acc[n];for(const k of ['completed','wins','losses','equityUsd','realizedUsd','feesUsd','lastExit','lastAction','lastObservationAt','position','usedInitiatives','history'])x[k]=JSON.parse(JSON.stringify(a[k]));
 }
}
function geom(p,x,at){
 const g=G.read([...territory.points,p],at),prior=territory.points.slice(-120);
 const changes=prior.slice(1).map((a,i)=>Math.abs(a.price-prior[i].price)).sort((a,b)=>a-b);
 return g.available?{...x,geometry:g,noise:Math.max(1,changes[Math.floor(changes.length/2)]||1)}:null;
}
for(const p of [...raw.values()].sort((a,b)=>a.ts-b.ts)){
 const rr=recordsBySource.get(p.ts)||[],x=base.get(p.ts),r=rr[0];
 let m=r?.market??null,known=m?.asOf??x?.asOf??p.ts;
 if(known<previousKnown){if(!r)known=Math.max(p.ts,previousKnown);else continue;}
 previousKnown=known;
 if(!m&&x&&x.price===p.price)m=geom(p,x,known);
 const bars=b['3m'].filter(c=>c.closeAt<=(m?m.asOf:p.ts));
 const q0=T.observe(old,p,known,bars,m,p.ts<FROM?'BOOTSTRAP_CLOSE_PROXY':'HISTORICAL_REPLAY_CLOSE_PROXY');
 const q=C.observe(mem,territory,p,known,bars,m,p.ts<FROM?'BOOTSTRAP_CLOSE_PROXY':'HISTORICAL_REPLAY_CLOSE_PROXY');
 if(q0&&m)oldQ=T.qualify(old,m,bars);
 if(p.ts<FROM)continue;
 if(!m){missing++;continue;}
 if(mode==='LIVE_AUDIT_SAMPLED'&&!rr.length){missing++;continue;}
 coverage++;
 if(q&&Object.values(m.hypotheses).some(h=>h.eligible))diag.push({name:'MARKET',ts:known,price:m.price,structure:q.structure,episode:q.episode?.id??null,
   hypotheses:Object.fromEntries(Object.entries(q.hypotheses).filter(([d,h])=>m.hypotheses[d].eligible||h.eligible).map(([d,h])=>[d,{eligible:h.eligible,reason:h.reason,base:h.evidence.baseReason,leg:h.evidence.leg,scale:h.evidence.scale,mature:h.evidence.mature,reversing:h.evidence.reversing,baseProof:h.evidence.baseProof?.kind,proof:h.evidence.proof?.kind,transfer:h.evidence.transfer?.kind,local:h.evidence.local,tactical:h.evidence.tactical,higher1h:h.higher1h.state,higher4h:h.higher4h.state,quality:h.conversionQuality,crossTravel:h.crossTravel,development:q.development}] ))});
 const execs=mode==='LIVE_AUDIT_SAMPLED'?rr:[{ts:known,price:p.price,market:m}];
 for(const row of execs){
  const price=row.price,ts=row.ts;lastPx=price;
  if(!Number.isFinite(price)||ts<FROM||ts>TO)continue;
  const healthy=R.healthy(b,ts)&&ts-m.sourceAt<=65000;
  for(const name of names){
   const a=acc[name],gate=name==='V555_ORIGINAL'&&!a.position?T.gate(old,m,oldQ,a,price):null;
   const o=A.step(a,gate?gate.market:m,{ts,price,fresh:true,healthy,bars:b,early:true,candidateFn:name==='V555_REVISED'?(market,account,px)=>C.candidate(market,q,account,px):null});
   if(o.trade)trades[name].push(o.trade);
   if(name==='V555_REVISED'&&!a.position&&o.decision.action==='WAIT')reasons[o.decision.reason]=(reasons[o.decision.reason]||0)+1;
   if(o.event||name==='V555_REVISED'&&q&&Object.values(q.hypotheses).some(h=>h.eligible))diag.push({name,ts,price,action:o.decision.action,reason:o.decision.reason,
    eligible:q?Object.values(q.hypotheses).filter(h=>h.eligible).map(h=>({direction:h.direction,reason:h.reason,leg:h.legId,base:h.evidence.baseEligible})):[],failure:o.decision.failurePermission??null});
  }
 }
}
const stats={};
for(const name of names){
 const q=trades[name],a=acc[name],pos=a.position;
 const exp=[...q,...(pos?[pos]:[])].reduce((n,x)=>n+Math.max(0,Math.min(x.exitAt??TO,TO)-Math.max(x.entryAt,FROM)),0)/(TO-FROM)*100;
 stats[name]={n:q.length,wins:q.filter(t=>t.netPnlUsd>0).length,net:+q.reduce((n,t)=>n+t.netPnlUsd,0).toFixed(4),fees:+q.reduce((n,t)=>n+t.feesUsd,0).toFixed(4),exposure:+exp.toFixed(2),open:pos?{direction:pos.direction,entryAt:pos.entryAt,entryPrice:pos.entryPrice,latent:A.pnl(pos,lastPx).net}:null};
}
if(!coverage)throw Error('NO_REPLAY_COVERAGE');
const report={version:C.VERSION,mode,from:FROM,to:TO,coverage,missing,carried:carried?{direction:carried.direction,entryAt:carried.entryAt,entryPrice:carried.entryPrice}:null,stats,reasons,trades,diag,events:mem.events,successors:mem.successors};
const dest=process.argv.find(x=>x.startsWith('/tmp/')&&x.endsWith('.json'))||'/tmp/v555-common-replay.json';fs.writeFileSync(dest,JSON.stringify(report));
console.log(JSON.stringify({mode,coverage,missing,stats,reasons,successors:mem.successors,entries:trades.V555_REVISED.map(t=>({entry:new Date(t.entryAt).toISOString(),exit:new Date(t.exitAt).toISOString(),direction:t.direction,net:t.netPnlUsd,mfe:t.mfePriceUsd,reason:t.entryContext.reason}))},null,2));
