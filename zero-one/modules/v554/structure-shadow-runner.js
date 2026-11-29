'use strict';
// Four independent sampled-price research accounts. Reads market-only
// portions of the existing V554 shadow; never reads or writes PAPER ledgers.
const fs=require('node:fs'),path=require('node:path'),S=require('./structure-shadow'),A=require('./account'),
 G=require('../attention/boonolab-wave-geometry-v02'),source=require('../v553/source');
const {appendRotatingNdjson}=require('../v3lab/storage/rotating-ndjson');
const DATA=path.resolve(__dirname,'../../data');
const F={state:path.join(DATA,'v554-structure-shadow-state.json'),summary:path.join(DATA,'v554-structure-shadow-summary.json'),
 samples:path.join(DATA,'v554-structure-shadow-samples.ndjson'),events:path.join(DATA,'v554-structure-shadow-events.ndjson'),trades:path.join(DATA,'v554-structure-shadow-trades.ndjson')};
const VARIANTS=['CONTROL','TERRITORY','MA3','TERRITORY_MA3'],VERSION='v554-structure-shadow-runner-v0.1';
const cache=new Map();
function bars(){
 const out={};
 for(const [key,tf,period] of [['m3','3m',180000],['m15','15m',900000]]){
  const file=source.FILES[key],stamp=fs.statSync(file).mtimeMs,old=cache.get(key);
  if(old?.stamp===stamp){out[tf]=old.bars;continue;}
  const arr=source.parseCsv(file).map(x=>({sourceAt:x.ts,closeAt:x.ts+period,price:x.close,high:x.high,low:x.low,L:x.lbw,B:x.bw,mf:x.mf,ma200:x.ma200}));
  cache.set(key,{stamp,bars:arr});out[tf]=arr;
 }
 return out;
}
function healthy(b,at){return ['3m','15m'].every((tf,i)=>{const limit=(i?17:5)*60000,rows=b[tf].filter(x=>x.closeAt<=at),x=rows.at(-1);return rows.length>=(i?5:8)&&x&&at-x.closeAt<=limit;});}
function initial(at){return {version:VERSION,mode:'SHADOW_ONLY',decisionImpact:false,brokerOrdersEnabled:false,startedAt:at,market:S.initial(),
 accounts:Object.fromEntries(VARIANTS.map(v=>[v,A.initial(at)])),observations:0,bootstrapObservations:0,recoveredObservations:0,lastEventAt:0};}
function validate(s){if(s?.version!==VERSION||s.mode!=='SHADOW_ONLY'||s.brokerOrdersEnabled!==false||s.decisionImpact!==false||s.market.version!==S.VERSION)throw Error('STRUCTURE_SHADOW_STATE_INVALID');for(const v of VARIANTS)A.verify(s.accounts[v]);return s;}
function advance(s,p,knownAt,b,m=null,trade=false,provenance='HISTORICAL_CLOSE_PROXY'){
 const availableBars=trade||m?b['3m']:b['3m'].filter(x=>x.closeAt<=p.ts);
 const a=S.observe(s.market,p,knownAt,availableBars,m);if(!a)return null;
 if(!trade){if(provenance==='BOOTSTRAP_CLOSE_PROXY')s.bootstrapObservations++;else s.recoveredObservations++;return null;}
 const q=S.qualify(s.market,m);if(!q)return null;
 s.observations++;s.lastQualification=q;
 const out={};for(const v of VARIANTS){
  const acct=s.accounts[v],used=acct.position?m:S.gated(m,q,v);
  out[v]=A.step(acct,used,{ts:knownAt,price:p.price,fresh:true,healthy:healthy(b,knownAt),bars:b,variant:'TRAJECTORY',early:true});
 }
 return {q,out};
}
function atomic(file,o){const t=file+'.tmp-'+process.pid;fs.writeFileSync(t,JSON.stringify(o));fs.renameSync(t,file);}
function append(file,o){appendRotatingNdjson(file,o,{maxBytes:4*1024*1024,maxSegments:48});}
function marketRead(){
 const x=JSON.parse(fs.readFileSync(path.join(DATA,'v554-shadow-summary.json'),'utf8'));
 if(x.mode!=='SHADOW_ONLY'||x.brokerOrdersEnabled!==false||x.decisionImpact!==false||!x.market||x.engine!=='V554')throw Error('STRUCTURE_BASE_SHADOW_UNTRUSTED');
 return {...x.market,sourceAt:x.sourceAt,asOf:x.asOf};
}
function rawRead(at){const x=JSON.parse(fs.readFileSync(source.FILES.audit,'utf8'));return [...new Map(x.map(G.point).filter(p=>p&&p.ts<=at).map(p=>[p.ts,p])).values()].sort((a,b)=>a.ts-b.ts);}
function bootstrap(s,rows,b,end){for(const p of rows.filter(p=>p.ts<end&&p.ts>=end-8*3600000))advance(s,p,p.ts,b,null,false,'BOOTSTRAP_CLOSE_PROXY');}
function summary(s){
 const q=s.lastQualification;
 return {version:VERSION,mode:s.mode,brokerOrdersEnabled:false,decisionImpact:false,startedAt:s.startedAt,observations:s.observations,bootstrapObservations:s.bootstrapObservations,recoveredObservations:s.recoveredObservations,
 sourceAt:s.market.sourceAt,asOf:s.market.knownAt,qualification:q??null,
 accounts:Object.fromEntries(VARIANTS.map(v=>{const a=s.accounts[v];return [v,{completed:a.completed,wins:a.wins,net:a.realizedUsd,fees:a.feesUsd,equity:a.equityUsd,position:a.position?{direction:a.position.direction,entryAt:a.position.entryAt,entryPrice:a.position.entryPrice,lastNetPnlUsd:a.position.lastNetPnlUsd,mfePriceUsd:a.position.mfePriceUsd}:null,decision:a.decision?.reason}];})),
 execution:'BÂTON_30S_SAMPLED_PRICE_NO_FUNDED_ORDERS',limitations:'Closed CSV availability in replay is a proxy; no intra-sample execution or guaranteed stop fill.'};
}
function main(){
 const check=process.argv.includes('--check'),s=!check&&fs.existsSync(F.state)?validate(JSON.parse(fs.readFileSync(F.state,'utf8'))):initial(Date.now());
 let errors=0,busy=false;
 function run(){
  if(busy)return;busy=true;
  try{
   const m=marketRead(),at=Date.now();
   if(!Number.isFinite(m.sourceAt)||!Number.isFinite(m.asOf)||m.asOf>at||at-m.sourceAt>65000||m.sourceAt<=s.market.sourceAt)return;
   const rows=rawRead(m.sourceAt),p=rows.at(-1),b=bars();
   if(!p||p.ts!==m.sourceAt||p.price!==m.price)throw Error('STRUCTURE_BATON_SNAPSHOT_MISMATCH');
   if(!s.market.sourceAt)bootstrap(s,rows,b,p.ts);
   else for(const row of rows.filter(r=>r.ts>s.market.sourceAt&&r.ts<p.ts))advance(s,row,Math.max(row.ts,s.market.knownAt),b,null,false,'RECOVERED_CLOSE_PROXY');
   const o=advance(s,p,at,b,m,true,'LIVE_FILE_OBSERVED');if(!o)return;
   if(check){console.log(JSON.stringify({status:'CHECK_ONLY',sourceAt:s.market.sourceAt,bootstrap:s.bootstrapObservations,structure:o.q.structure,ma3:o.q.ma3,accounts:VARIANTS}));return;}
   atomic(F.state,s);atomic(F.summary,summary(s));
   const q=o.q;
   append(F.samples,{...q,provenance:'LIVE_FILE_OBSERVED',baseKnownAt:m.asOf,decisions:Object.fromEntries(VARIANTS.map(v=>[v,{action:o.out[v].decision.action,reason:o.out[v].decision.reason}]))});
   for(const e of s.market.events.filter(e=>e.knownAt===at))append(F.events,{...e,mode:'SHADOW_ONLY',decisionImpact:false,brokerOrdersEnabled:false});
   for(const v of VARIANTS)if(o.out[v].trade)append(F.trades,{...o.out[v].trade,variant:v,researchPolicy:VERSION,sampledPrice:true});
   errors=0;
  }catch(e){if(++errors<=5||errors%20===0)console.error('[STRUCTURE SHADOW] '+(e.stack||e));if(check)throw e;}finally{busy=false;}
 }
 run();if(!check)setInterval(run,10000);
}
if(require.main===module)main();
module.exports={F,VERSION,VARIANTS,initial,advance,validate,healthy,bars,summary,bootstrap};
