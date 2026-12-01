'use strict';
// A separate PAPER research service. Reads only market observations from the
// V555 snapshot; no copying of account, positions, decisions or ledger data.
const fs=require('node:fs'),path=require('node:path');
const A=require('./account'),C=require('./common-contract'),H=require('./campaign-hold'),
 source=require('../v553/source'),R=require('../attention/boonolab-trajectory-shadow-runner');
const {appendRotatingNdjson}=require('../v3lab/storage/rotating-ndjson');
const DATA=path.resolve(__dirname,'../../data'),PREFIX='v555-campaign-hold-shadow';
const F=Object.fromEntries(['state','summary','samples','trades','reviews'].map(k=>[k,path.join(DATA,PREFIX+'-'+k+(['state','summary'].includes(k)?'.json':'.ndjson'))]));
const INPUT=path.join(DATA,'v554-paper-summary.json'),finite=Number.isFinite;
function initial(at){return {version:H.VERSION,generation:'V555',commonContract:C.VERSION,mode:'SHADOW_ONLY',decisionImpact:false,brokerOrdersEnabled:false,startedAt:at,
 lastAt:at,lastQuoteAt:0,lastSourceAt:0,observations:0,marketObservations:0,unhealthyObservations:0,coverageGapMs:0,latest:null,
 accounts:Object.fromEntries(H.VARIANTS.map(v=>[v,A.initial(at)])),exposureMs:Object.fromEntries(H.VARIANTS.map(v=>[v,0]))};}
function validate(s){
 if(s?.version!==H.VERSION||s.generation!=='V555'||s.commonContract!==C.VERSION||s.mode!=='SHADOW_ONLY'||s.decisionImpact!==false||s.brokerOrdersEnabled!==false||!finite(s.startedAt)||!finite(s.lastAt)||s.lastAt<s.startedAt||!finite(s.lastQuoteAt))throw Error('V555_HOLD_STATE_INVALID');
 for(const v of H.VARIANTS){A.verify(s.accounts[v]);if(!finite(s.exposureMs[v])||s.exposureMs[v]<0||s.accounts[v].startedAt!==s.startedAt)throw Error('V555_HOLD_EXPOSURE_INVALID');}
 return s;
}
function marketOnly(x,at){
 if(x?.version!=='v5.5.4-paper-ledger-v1'||x.contractRevision!==C.VERSION||x.mode!=='PAPER_ONLY'||x.brokerOrdersEnabled!==false||x.decisionImpact!==false)return null;
 const m=x.market,q=x.commonQualification;
 if(!m||m.brokerOrdersEnabled!==false||m.decisionImpact!==false||!q||q.version!==C.VERSION||q.brokerOrdersEnabled!==false||q.sourceAt!==m.sourceAt||
 !finite(m.asOf)||!finite(m.sourceAt)||!finite(q.asOf)||q.asOf>m.asOf||m.asOf>at||m.sourceAt>at||at-m.sourceAt>65000)return null;
 // Whitelist market data. Do not copy summary status/reason (account derived).
 return {market:{version:m.version,asOf:m.asOf,sourceAt:m.sourceAt,price:m.price,geometry:m.geometry,noise:m.noise,liveCross:m.liveCross,confirmedCross:m.confirmedCross,parentE15:m.parentE15,hypotheses:m.hypotheses,brokerOrdersEnabled:false,decisionImpact:false},common:q};
}
function advance(s,feed,opts,raw){
 validate(s);const {ts,quoteAt,price,healthy,bars}=opts;
 if(!finite(ts)||!finite(quoteAt)||!finite(price)||price<=0||ts<=s.lastAt||quoteAt<=s.lastQuoteAt||ts-quoteAt<0||ts-quoteAt>25000)return null;
 const m=feed?.market??null,q=feed?.common??null;
 const freshMarket=!!m&&m.sourceAt>=s.startedAt&&m.sourceAt<=quoteAt&&m.asOf<=ts&&ts-m.sourceAt<=65000&&!!q&&q.sourceAt===m.sourceAt&&q.asOf<=m.asOf;
 const ok=healthy&&freshMarket;
 const delta=ts-s.lastAt;
 const next={...s,accounts:Object.fromEntries(H.VARIANTS.map(v=>[v,{...s.accounts[v]}])),exposureMs:{...s.exposureMs}};
 if(delta>25000)next.coverageGapMs+=delta;
 const results={};
 for(const v of H.VARIANTS){
  if(s.accounts[v].position)next.exposureMs[v]+=delta;
  results[v]=H.step(next.accounts[v],v,m,q,raw,{ts,price,fresh:true,healthy:ok,bars});
 }
 next.lastAt=ts;next.lastQuoteAt=quoteAt;next.observations++;
 if(!ok)next.unhealthyObservations++;
 if(freshMarket&&m.sourceAt>next.lastSourceAt){next.lastSourceAt=m.sourceAt;next.marketObservations++;}
 next.latest={at:ts,quoteAt,price,sourceAt:m?.sourceAt??null,marketAsOf:m?.asOf??null,marketHealthy:!!ok,structure:q?.structure??null,
   hypotheses:q?Object.fromEntries(Object.entries(q.hypotheses).map(([d,h])=>[d,{eligible:h.eligible,reason:h.reason,legId:h.legId}])):null};
 validate(next);Object.assign(s,next);return results;
}
function summary(s){
 const elapsed=Math.max(1,s.lastAt-s.startedAt);
 return {version:H.VERSION,generation:'V555',commonContract:C.VERSION,mode:s.mode,decisionImpact:false,brokerOrdersEnabled:false,startedAt:s.startedAt,asOf:s.lastAt,sourceAt:s.lastSourceAt,quoteAt:s.lastQuoteAt,
 observations:s.observations,marketObservations:s.marketObservations,unhealthyObservations:s.unhealthyObservations,coverageGapMs:s.coverageGapMs,latest:s.latest,
 accounts:Object.fromEntries(H.VARIANTS.map(v=>{const a=s.accounts[v],p=a.position;return [v,{completed:a.completed,wins:a.wins,losses:a.losses,equityUsd:a.equityUsd,realizedUsd:a.realizedUsd,feesUsd:a.feesUsd,exposurePct:Math.round(s.exposureMs[v]/elapsed*10000)/100,
 position:p?{direction:p.direction,entryAt:p.entryAt,entryPrice:p.entryPrice,lastPrice:p.lastPrice,lastNetPnlUsd:p.lastNetPnlUsd,mfePriceUsd:p.mfePriceUsd,maePriceUsd:p.maePriceUsd,defense:p.defense,legId:p.usageKey}:null,
 decision:a.decision,lastAction:a.lastAction,history:a.history.slice(-5)}];})),
 execution:'PUBLIC_OKX_PRICE_POLL_5S_SIMULATION',limitations:'Same observed quote and market snapshot for all branches; independent account permission; no guaranteed exact stop fill; exposure elapsed wall-clock including unobserved gaps (reported).'};
}
function atomic(file,o){const tmp=file+'.tmp-'+process.pid;fs.writeFileSync(tmp,JSON.stringify(o));fs.renameSync(tmp,file);}
function append(file,o){appendRotatingNdjson(file,o,{maxBytes:4*1024*1024,maxSegments:48});}
function read(file){return JSON.parse(fs.readFileSync(file,'utf8'));}
function input(at,quoteAt){
 const f=marketOnly(read(INPUT),at);
 const x=source.load(quoteAt),b=R.loadBars();
 const raw=x.samples.filter(p=>finite(p.ts)&&finite(p.live15LbwRaw)&&finite(p.live15BwRaw)).map(p=>({ts:p.ts,G:p.live15LbwRaw-p.live15BwRaw}));
 return {feed:f,raw,bars:b,healthy:!!f&&x.healthy&&x.current?.ts===f.market.sourceAt};
}
function main(){
 if(process.argv.includes('--check')){
  const at=Date.now(),f=marketOnly(read(INPUT),at);
  if(!f)throw Error('V555_HOLD_MARKET_UNAVAILABLE');
  const x=input(at,at);
  if(!x.healthy||!x.raw.length)throw Error('V555_HOLD_SOURCE_UNAVAILABLE');
  console.log(JSON.stringify({status:'CHECK_ONLY_NO_WRITE',version:H.VERSION,sourceAt:f.market.sourceAt,commonContract:C.VERSION,variants:H.VARIANTS,rawPoints:x.raw.length,healthy:true,brokerOrdersEnabled:false}));return;
 }
 const s=fs.existsSync(F.state)?validate(read(F.state)):initial(Date.now());
 if(!fs.existsSync(F.state)){atomic(F.state,s);atomic(F.summary,summary(s));}
 const stream=require('../price-stream');
 let busy=false,errors=0,lastSave=0,lastKey=null;
 console.log('[V555 CAMPAIGN HOLD] '+JSON.stringify({version:H.VERSION,startedAt:s.startedAt,variants:H.VARIANTS,brokerOrdersEnabled:false}));
 function run(){
  if(busy)return;busy=true;
  try{
   const at=Date.now(),quoteAt=Number(stream.lastUpdateTs),price=Number(stream.lastPrice);
   if(!finite(quoteAt)||!finite(price)||price<=0||quoteAt<=s.lastQuoteAt||at-quoteAt<0||at-quoteAt>25000)return;
   let x={feed:null,raw:[],bars:{},healthy:false};
   try{x=input(at,quoteAt);}catch(e){if(++errors<=3||errors%20===0)console.error('[V555 HOLD INPUT] '+e.message);}
   const previous=s.lastSourceAt;
   const o=advance(s,x.feed,{ts:at,quoteAt,price,healthy:x.healthy,bars:x.bars},x.raw);
   if(!o)return;
   const event=Object.values(o).some(r=>r.event),newMarket=s.lastSourceAt!==previous;
   const key=H.VARIANTS.map(v=>o[v].decision.action+':'+o[v].decision.reason).join('|');
   if(newMarket||event||at-lastSave>=30000){atomic(F.state,s);atomic(F.summary,summary(s));lastSave=at;}
   if(newMarket||event||key!==lastKey){
    append(F.samples,{version:H.VERSION,generation:'V555',mode:'SHADOW_ONLY',brokerOrdersEnabled:false,decisionImpact:false,...s.latest,
     decisions:Object.fromEntries(H.VARIANTS.map(v=>[v,{action:o[v].decision.action,reason:o[v].decision.reason,event:o[v].event??null,position:s.accounts[v].position?.direction??null}]))});
    lastKey=key;
   }
   for(const v of H.VARIANTS){
    const r=o[v];
    if(r.decision.holdReview&&(newMarket||r.event))append(F.reviews,{at,price,variant:v,action:r.decision.action,reason:r.decision.reason,...r.decision.holdReview,brokerOrdersEnabled:false,decisionImpact:false});
    if(r.trade)append(F.trades,{...r.trade,generation:'V555',variant:v,researchPolicy:H.VERSION,mode:'SHADOW_ONLY'});
    if(r.event)console.log('[V555 HOLD EVENT] '+JSON.stringify({variant:v,...r.event}));
   }
   if(x.healthy)errors=0;
  }catch(e){if(++errors<=5||errors%20===0)console.error('[V555 HOLD RUNNER] '+(e.stack||e));}
  finally{busy=false;}
 }
 stream.on('error',e=>console.error('[V555 HOLD PUBLIC PRICE] '+e.message));stream.start();run();setInterval(run,5000);
}
if(require.main===module)main();
module.exports={F,INPUT,initial,validate,marketOnly,advance,summary};
