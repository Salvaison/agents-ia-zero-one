'use strict';
// One bounded, independent SHADOW service. SR is context observation only.
const fs=require('node:fs'),path=require('node:path');
const A=require('./account'),C=require('./common-contract'),T=require('./territory-map-shadow'),H=require('./campaign-hold-runner'),
 source=require('../v553/source'),SR=require('./market-cipher-sr-observer');
const {appendRotatingNdjson}=require('../v3lab/storage/rotating-ndjson');
const DATA=path.resolve(__dirname,'../../data'),PREFIX='v555-territory-map-shadow';
const F=Object.fromEntries(['state','summary','samples','trades','sr'].map(k=>[k,path.join(DATA,PREFIX+'-'+k+(['state','summary'].includes(k)?'.json':'.ndjson'))]));
const SR_LATEST=path.join(DATA,'boonolab-market-cipher-sr-summary.json'),finite=Number.isFinite;
function initial(at){return {version:T.VERSION,generation:'V555',commonContract:C.VERSION,mode:'SHADOW_ONLY',decisionImpact:false,brokerOrdersEnabled:false,
 startedAt:at,lastAt:at,lastQuoteAt:0,lastSourceAt:0,observations:0,marketObservations:0,unhealthyObservations:0,coverageGapMs:0,latest:null,
 memory:T.initial(),accounts:Object.fromEntries(T.VARIANTS.map(v=>[v,A.initial(at)])),exposureMs:Object.fromEntries(T.VARIANTS.map(v=>[v,0]))};}
function validate(s){
 if(s?.version!==T.VERSION||s.mode!=='SHADOW_ONLY'||s.generation!=='V555'||s.commonContract!==C.VERSION||s.decisionImpact!==false||s.brokerOrdersEnabled!==false||
 !finite(s.startedAt)||!finite(s.lastAt)||s.lastAt<s.startedAt||s.memory?.version!==T.VERSION)throw Error('TMAP_BAD_STATE');
 for(const v of T.VARIANTS){A.verify(s.accounts[v]);if(s.accounts[v].startedAt!==s.startedAt||!finite(s.exposureMs[v])||s.exposureMs[v]<0)throw Error('TMAP_BAD_ACCOUNT');}
 return s;
}
function barsFrom(x){
 return Object.fromEntries([['3m','m3',180000],['15m','m15',900000]].map(([tf,key,per])=>[tf,(x.bars[key]||[]).slice(-600).map(b=>({sourceAt:b.ts,closeAt:b.ts+per,price:b.close,high:b.high,low:b.low,L:b.lbw,B:b.bw,ma200:b.ma200}))]));
}
function atomic(file,o){const p=file+'.tmp-'+process.pid;fs.writeFileSync(p,JSON.stringify(o));fs.renameSync(p,file);}
function read(file){return JSON.parse(fs.readFileSync(file,'utf8'));}
function append(file,o){appendRotatingNdjson(file,o,{maxBytes:4*1024*1024,maxSegments:24});}
function summary(s){
 const elapsed=Math.max(1,s.lastAt-s.startedAt);
 return {version:T.VERSION,generation:'V555',mode:s.mode,commonContract:C.VERSION,decisionImpact:false,brokerOrdersEnabled:false,startedAt:s.startedAt,asOf:s.lastAt,
 sourceAt:s.lastSourceAt,quoteAt:s.lastQuoteAt,observations:s.observations,marketObservations:s.marketObservations,unhealthyObservations:s.unhealthyObservations,coverageGapMs:s.coverageGapMs,latest:s.latest,
 srObservationOnly:true,accounts:Object.fromEntries(T.VARIANTS.map(v=>{const a=s.accounts[v],p=a.position;return [v,{completed:a.completed,wins:a.wins,losses:a.losses,equityUsd:a.equityUsd,realizedUsd:a.realizedUsd,feesUsd:a.feesUsd,exposurePct:Math.round(s.exposureMs[v]/elapsed*10000)/100,
 position:p?{direction:p.direction,entryAt:p.entryAt,entryPrice:p.entryPrice,lastNetPnlUsd:p.lastNetPnlUsd,mfePriceUsd:p.mfePriceUsd,maePriceUsd:p.maePriceUsd,usageKey:p.usageKey}:null,decision:a.decision,history:a.history.slice(-4)}];}))};
}
function advance(s,feed,prepared,opts){
 validate(s);const {ts,quoteAt,price,healthy,bars}=opts;
 if(!finite(ts)||!finite(quoteAt)||!finite(price)||price<=0||ts<=s.lastAt||quoteAt<=s.lastQuoteAt||ts-quoteAt<0||ts-quoteAt>25000)return null;
 const m=feed?.market??null,q=feed?.common??null;
 const fresh=!!m&&m.sourceAt>=s.startedAt&&m.sourceAt<=quoteAt&&m.asOf<=ts&&ts-m.sourceAt<=65000&&q?.sourceAt===m.sourceAt&&prepared?.map?.sourceAt===m.sourceAt;
 const ok=healthy&&fresh,delta=ts-s.lastAt;
 const accounts=Object.fromEntries(T.VARIANTS.map(v=>[v,{...s.accounts[v]}])),exposure={...s.exposureMs},results={};
 for(const v of T.VARIANTS){
  if(s.accounts[v].position)exposure[v]+=delta;
  results[v]=T.step(accounts[v],m,prepared?.qualifications[v]??null,{ts,price,fresh:true,healthy:ok,bars,variantName:v});
 }
 s.accounts=accounts;s.exposureMs=exposure;if(delta>25000)s.coverageGapMs+=delta;
 s.lastAt=ts;s.lastQuoteAt=quoteAt;s.observations++;if(!ok)s.unhealthyObservations++;
 if(ok&&m.sourceAt>s.lastSourceAt){s.lastSourceAt=m.sourceAt;s.marketObservations++;}
 s.latest={at:ts,quoteAt,price,sourceAt:m?.sourceAt??null,marketHealthy:!!ok,map:prepared?.map??null,diag:prepared?.diag??null};
 validate(s);return results;
}
async function main(){
 if(process.argv.includes('--check')){
  const at=Date.now(),f=H.marketOnly(read(H.INPUT),at),x=source.load(at);
  if(!f||!x.healthy||x.current?.ts!==f.market.sourceAt)throw Error('TMAP_PREFLIGHT_SOURCE_MISMATCH');
  const p=T.prepare(T.initial(),f.market,f.common,barsFrom(x),x.samples);
  if(!p)throw Error('TMAP_PREFLIGHT_QUALIFICATION_MISSING');
  const sr=await SR.capture();console.log(JSON.stringify({status:'CHECK_ONLY_NO_WRITE',version:T.VERSION,sourceAt:f.market.sourceAt,variants:T.VARIANTS,rawPoints:x.samples.length,map:p.map.latest15,sr}));return;
 }
 const s=fs.existsSync(F.state)?validate(read(F.state)):initial(Date.now());
 if(!fs.existsSync(F.state)){atomic(F.state,s);atomic(F.summary,summary(s));}
 const stream=require('../price-stream');let busy=false,srBusy=false,lastSave=0,lastKey=null,prepared=null,preparedAt=0,errors=0;
 async function observeSR(){
  if(srBusy)return;srBusy=true;
  try{const x=await SR.capture();atomic(SR_LATEST,x);append(F.sr,x);}
  catch(e){const x={version:SR.VERSION,observedAt:Date.now(),available:false,reason:String(e.message).slice(0,200),decisionImpact:false,brokerOrdersEnabled:false};atomic(SR_LATEST,x);append(F.sr,x);}
  finally{srBusy=false;}
 }
 console.log('[V555 TERRITORY MAP] '+JSON.stringify({version:T.VERSION,startedAt:s.startedAt,variants:T.VARIANTS,brokerOrdersEnabled:false}));
 function run(){
  if(busy)return;busy=true;
  try{
   const ts=Date.now(),quoteAt=Number(stream.lastUpdateTs),price=Number(stream.lastPrice);
   if(!finite(quoteAt)||!finite(price)||price<=0||quoteAt<=s.lastQuoteAt||ts-quoteAt<0||ts-quoteAt>25000)return;
   let f=null,bars={},healthy=false;
   try{
    f=H.marketOnly(read(H.INPUT),ts);const x=source.load(quoteAt);bars=barsFrom(x);
    healthy=!!f&&x.healthy&&x.current?.ts===f.market.sourceAt;
    if(healthy&&f.market.sourceAt!==preparedAt){
     prepared=T.prepare(s.memory,f.market,f.common,bars,x.samples);preparedAt=prepared?f.market.sourceAt:0;
    }
   }catch(e){if(++errors<=4||errors%30===0)console.error('[TMAP INPUT] '+e.message);healthy=false;}
   const prior=s.lastSourceAt,out=advance(s,f,prepared,{ts,quoteAt,price,healthy,bars});
   if(!out)return;
   const event=Object.values(out).some(x=>x.event),market=s.lastSourceAt!==prior,key=T.VARIANTS.map(v=>out[v].decision.action+':'+out[v].decision.reason).join('|');
   if(event||market||ts-lastSave>=30000){atomic(F.state,s);atomic(F.summary,summary(s));lastSave=ts;}
   if(event||market||key!==lastKey){
    append(F.samples,{version:T.VERSION,...s.latest,mode:'SHADOW_ONLY',decisionImpact:false,brokerOrdersEnabled:false,decisions:Object.fromEntries(T.VARIANTS.map(v=>[v,{action:out[v].decision.action,reason:out[v].decision.reason,event:out[v].event??null}]))});lastKey=key;
   }
   for(const v of T.VARIANTS){const r=out[v];if(r.trade)append(F.trades,{...r.trade,generation:'V555',variant:v,researchPolicy:T.VERSION});if(r.event)console.log('[TMAP EVENT] '+JSON.stringify({variant:v,...r.event}));}
   if(healthy)errors=0;
  }catch(e){if(++errors<=5||errors%30===0)console.error('[TMAP RUNNER] '+(e.stack||e));}
  finally{busy=false;}
 }
 stream.on('error',e=>console.error('[TMAP PUBLIC PRICE] '+e.message));stream.start();run();setInterval(run,5000);
 observeSR();setInterval(observeSR,60000);
}
if(require.main===module)main().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
module.exports={F,SR_LATEST,initial,validate,barsFrom,advance,summary};
