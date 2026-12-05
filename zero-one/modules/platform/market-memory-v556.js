'use strict';
// Platform V556: market facts only, two preserved research contracts.
// The seed imports market memory ONCE; no account or decision is retained.
const fs=require('node:fs'),path=require('node:path');
const M=require('../v554/market'),T=require('../v554/territory-v02'),C=require('../v554/common-contract'),G=require('../attention/boonolab-wave-geometry-v02');
const source=require('../v553/source'),R=require('../attention/boonolab-trajectory-shadow-runner');
const {appendRotatingNdjson}=require('../v3lab/storage/rotating-ndjson');
const DATA=path.resolve(__dirname,'../../data'),VERSION='boonolab-market-memory-v556-v1',PLATFORM='5.5.6',finite=Number.isFinite;
const F={state:path.join(DATA,'boonolab-market-memory-v556-state.json'),summary:path.join(DATA,'boonolab-market-memory-v556-summary.json'),samples:path.join(DATA,'boonolab-market-memory-v556-samples.ndjson')};
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),clone=o=>JSON.parse(JSON.stringify(o));
function atomic(f,o){const p=f+'.tmp-'+process.pid;fs.writeFileSync(p,JSON.stringify(o));fs.renameSync(p,f);}
function validate(s){
 if(s?.version!==VERSION||s.platformVersion!==PLATFORM||s.mode!=='MARKET_OBSERVATION_ONLY'||s.brokerOrdersEnabled!==false||s.decisionImpact!==false||
  s.tracks?.V554?.market?.version!==M.VERSION||s.tracks?.V555?.market?.version!==M.VERSION||s.tracks.V555.territory?.version!==T.VERSION||
  s.tracks.V555.common?.version!==C.VERSION||!finite(s.startedAt))throw Error('V556_INVALID_MARKET_MEMORY');
 for(const track of Object.values(s.tracks)){
  if(Object.keys(track).some(k=>!['market','territory','common','observations'].includes(k)))throw Error('V556_NONMARKET_TRACK');
  if(!finite(track.market.lastSourceAt)||track.market.latest?.sourceAt!==track.market.lastSourceAt||track.market.trajectory?.lastSourceAt!==track.market.lastSourceAt)throw Error('V556_MARKET_SOURCE_PARITY');
 }
 return s;
}
function seed(v554,v555,at){
 if(v554?.mode!=='SHADOW_ONLY'||v554.brokerOrdersEnabled!==false||v554.decisionImpact!==false||v555?.mode!=='PAPER_ONLY'||v555.brokerOrdersEnabled!==false||v555.decisionImpact!==false||v555.contractRevision!==C.VERSION)throw Error('V556_INVALID_SEED_SOURCE');
 const s={version:VERSION,platformVersion:PLATFORM,mode:'MARKET_OBSERVATION_ONLY',brokerOrdersEnabled:false,decisionImpact:false,startedAt:at,
  seed:{at,V554:v554.market?.lastSourceAt,V555:v555.marketMemory?.lastSourceAt,source:'ONE_TIME_MARKET_MEMORY_ONLY'},
  tracks:{V554:{market:clone(v554.market),observations:0},V555:{market:clone(v555.marketMemory),territory:clone(v555.territoryMemory),common:clone(v555.commonMemory),observations:0}}};
 validate(s);
 if(Object.values(s.tracks).some(t=>t.market.lastSourceAt>at||at-t.market.lastSourceAt>95000||t.market.latest.asOf>at))throw Error('V556_STALE_SEED');
 return s;
}
function closed3(input){return (input?.bars?.m3||[]).map(b=>({sourceAt:b.ts,closeAt:b.ts+180000,price:b.close,high:b.high,low:b.low,ma200:b.ma200}));}
function advance(track,input,bars,at,ticker,is555){
 const pending=input.samples.filter(x=>x.ts>track.market.lastSourceAt&&x.ts<=at);
 if(!pending.length)return false;
 const draft=clone(track);
 for(const row of pending){
  const last=row===pending.at(-1),known=last?at:Math.max(row.ts,draft.market.trajectory.lastKnownAt);
  const m=M.observe(draft.market,row,bars,known,last?ticker:null,last?'LIVE_FILE_OBSERVED':'RECOVERED_HISTORY_CLOSE_PROXY');
  if(is555&&draft.territory.sourceAt<row.ts){
   const b=closed3(input).filter(x=>x.closeAt<=(last?known:row.ts));
   C.observe(draft.common,draft.territory,G.point(row),known,b,m,last?'LIVE_FILE_OBSERVED':'RECOVERED_CLOSE_PROXY');
  }
  if(m&&last)draft.observations++;
 }
 if(draft.market.lastSourceAt===track.market.lastSourceAt)return false;
 if(draft.market.lastSourceAt!==draft.market.trajectory.lastSourceAt||draft.market.latest?.sourceAt!==draft.market.lastSourceAt)throw Error('V556_TRACK_ADVANCE_PARITY');
 Object.assign(track,draft);return true;
}
function tickerAt(ts){
 try{const x=read(path.join(DATA,'boonolab-ticker4x15-summary.json'));return x.brokerOrdersEnabled===false&&x.decisionImpact===false&&finite(x.asOf)&&x.asOf<=ts?{at:x.asOf,quality:x.current?.quality??null}:null;}catch{return null;}
}
function summary(s,at,healthy){
 const v4=s.tracks.V554,v5=s.tracks.V555,m=v5.market.latest,q=v5.common.latest;
 const raw4=v4.market.latest;
 const health=typeof healthy==='boolean'?{V554:healthy,V555:healthy}:healthy;
 return {version:VERSION,platformVersion:PLATFORM,mode:s.mode,brokerOrdersEnabled:false,decisionImpact:false,startedAt:s.startedAt,seed:s.seed,writtenAt:at,sourceHealthy:health.V554&&health.V555,
  V554:{contract:M.VERSION,sourceHealthy:health.V554,observations:v4.observations,sourceAt:raw4?.sourceAt,asOf:raw4?.asOf,market:raw4},
  V555:{contractRevision:C.VERSION,sourceHealthy:health.V555,observations:v5.observations,sourceAt:m?.sourceAt,asOf:m?.asOf,market:m&&q?.sourceAt===m.sourceAt?{...m,hypotheses:q.hypotheses}:m,commonQualification:q?.sourceAt===m?.sourceAt?q:null}};
}
function marketOnly(x,at){
 if(x?.version!==VERSION||x.platformVersion!==PLATFORM||x.mode!=='MARKET_OBSERVATION_ONLY'||x.brokerOrdersEnabled!==false||x.decisionImpact!==false||x.V555?.sourceHealthy!==true||x.V555?.contractRevision!==C.VERSION)return null;
 const m=x.V555.market,q=x.V555.commonQualification;
 if(!m||m.brokerOrdersEnabled!==false||m.decisionImpact!==false||!q||q.version!==C.VERSION||q.brokerOrdersEnabled!==false||q.sourceAt!==m.sourceAt||!finite(m.asOf)||!finite(m.sourceAt)||!finite(q.asOf)||q.asOf>m.asOf||m.asOf>at||m.sourceAt>at||at-m.sourceAt>65000)return null;
 return {market:{version:m.version,asOf:m.asOf,sourceAt:m.sourceAt,price:m.price,geometry:m.geometry,noise:m.noise,liveCross:m.liveCross,confirmedCross:m.confirmedCross,parentE15:m.parentE15,hypotheses:m.hypotheses,brokerOrdersEnabled:false,decisionImpact:false},common:q};
}
function market554(x,at){
 if(x?.version!==VERSION||x.platformVersion!==PLATFORM||x.mode!=='MARKET_OBSERVATION_ONLY'||x.V554?.sourceHealthy!==true||x.brokerOrdersEnabled!==false||x.decisionImpact!==false||x.V554?.contract!==M.VERSION)throw Error('V556_V554_MARKET_INVALID');
 const m=x.V554.market;
 if(!m||m.brokerOrdersEnabled!==false||m.decisionImpact!==false||!finite(m.sourceAt)||!finite(m.asOf)||m.asOf>at||m.sourceAt>at||at-m.sourceAt>65000)throw Error('V556_V554_MARKET_STALE');
 return m;
}
function main(){
 const at=Date.now();
 if(process.argv.includes('--seed')||process.argv.includes('--seed-check')){
  if(fs.existsSync(F.state))throw Error('V556_SEED_ALREADY_EXISTS');
  const s=seed(read(path.join(DATA,'v554-shadow-state.json')),read(path.join(DATA,'v554-paper-state.json')),at);
  if(process.argv.includes('--seed')){atomic(F.state,s);atomic(F.summary,summary(s,at,false));}
  console.log(JSON.stringify({status:process.argv.includes('--seed')?'SEEDED_MARKET_ONLY':'SEED_CHECK_NO_WRITE',seed:s.seed,tracks:Object.keys(s.tracks)}));return;
 }
 const s=validate(read(F.state));let errors=0,lastWrite=0,lastHealth=null,trackErrors={V554:0,V555:0};
 function tick(){
  const at=Date.now();
  try{
   const input=source.load(at),bars=R.loadBars(),ticker=tickerAt(at);let changed=false;
   const healthy={V554:false,V555:false};
   for(const v of ['V554','V555']){
    try{
     changed=advance(s.tracks[v],input,bars,at,ticker,v==='V555')||changed;
     // V554 Structure previously received the raw market and performed its
     // own closed-candle health check. V555 accounts still require healthy CSV.
     const raw=input.current&&s.tracks[v].market.lastSourceAt===input.current.ts&&at-input.current.ts<=65000;
     healthy[v]=!!raw&&(v==='V554'||input.healthy&&s.tracks[v].common.latest?.sourceAt===input.current.ts);
     trackErrors[v]=0;
    }catch(e){if(++trackErrors[v]<=5||trackErrors[v]%20===0)console.error('[V556 '+v+' MARKET TRACK] '+e.message);}
   }
   validate(s);
   const healthKey=JSON.stringify(healthy);
   if(changed||healthKey!==lastHealth||at-lastWrite>=30000){if(changed)atomic(F.state,s);atomic(F.summary,summary(s,at,healthy));lastWrite=at;lastHealth=healthKey;}
   if(changed){const o=summary(s,at,healthy);appendRotatingNdjson(F.samples,{version:VERSION,at,sourceHealthy:o.sourceHealthy,V554:o.V554,V555:o.V555},{maxBytes:4*1024*1024,maxSegments:48});}
   errors=0;
  }catch(e){if(++errors<=5||errors%20===0)console.error('[V556 MARKET MEMORY] '+(e.stack||e));try{atomic(F.summary,summary(s,at,false));}catch{}lastHealth=null;}
 }
 console.log('[V556 MARKET MEMORY] '+JSON.stringify({seed:s.seed,platformVersion:PLATFORM,brokerOrdersEnabled:false}));
 tick();setInterval(tick,5000);
}
if(require.main===module)main();
module.exports={VERSION,PLATFORM,F,seed,validate,advance,summary,marketOnly,market554};
