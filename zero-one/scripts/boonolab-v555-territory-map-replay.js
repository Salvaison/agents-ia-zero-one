'use strict';
// Causal sampled replay, fresh identical accounts per available frozen window.
const fs=require('node:fs'),path=require('node:path'),readline=require('node:readline');
const A=require('../modules/v554/account'),T=require('../modules/v554/territory-map-shadow'),source=require('../modules/v553/source'),R=require('../modules/v554/territory-map-runner');
const dir=process.argv[2]||path.resolve(__dirname,'../data/research-briefs/v555-territory-map-20261205');
const bars=R.barsFrom({bars:{m3:source.parseCsv(source.FILES.m3),m15:source.parseCsv(source.FILES.m15)}});
// Runner's 600-bar cap is sufficient live, but replay needs the entire
// retained tail of the CSV for all windows.
for(const [tf,key,per] of [['3m','m3',180000],['15m','m15',900000]])
 bars[tf]=source.parseCsv(source.FILES[key]).map(b=>({sourceAt:b.ts,closeAt:b.ts+per,price:b.close,high:b.high,low:b.low,L:b.lbw,B:b.bw,ma200:b.ma200}));
const windows=process.argv.slice(3).length?process.argv.slice(3):['night-02','double-03','night-04','liquidation-05'];
async function replay(name){
 const meta=JSON.parse(fs.readFileSync(path.join(dir,name+'-meta.json'))),raw=JSON.parse(fs.readFileSync(path.join(dir,name+'-raw.json')));
 const {from:lo,to:hi}=meta,acc=Object.fromEntries(T.VARIANTS.map(v=>[v,A.initial(lo)])),mem=T.initial(),trades=Object.fromEntries(T.VARIANTS.map(v=>[v,[]])),focus=[],counts={};
 let obs=0,healthyCount=0,prepared=null,preparedAt=0,lastPx=null;
 const rl=readline.createInterface({input:fs.createReadStream(path.join(dir,name+'-decisions.ndjson')),crlfDelay:Infinity});
 for await(const line of rl){
  if(!line)continue;const row=JSON.parse(line),m=row.market,q=row.common,at=row.ts,price=row.price;
  if(!m||!Number.isFinite(price)||at<lo||at>hi)continue;obs++;lastPx=price;
  const fresh=m.sourceAt<=at&&at-m.sourceAt<=65000&&m.asOf<=at&&q?.sourceAt===m.sourceAt&&['3m','15m'].every((tf,i)=>{const a=bars[tf].filter(b=>b.closeAt<=at).at(-1);return a&&at-a.closeAt<=(i?17:5)*60000;})&&!['DATA_OR_ACCOUNT_UNAVAILABLE','V555_COMMON_DATA_UNAVAILABLE'].includes(row.reason);
  if(fresh&&m.sourceAt!==preparedAt){prepared=T.prepare(mem,m,q,bars,raw);preparedAt=prepared?m.sourceAt:0;}
  const healthy=fresh&&prepared?.map?.sourceAt===m.sourceAt;if(healthy)healthyCount++;
  for(const v of T.VARIANTS){
   const out=T.step(acc[v],m,prepared?.qualifications[v]??null,{ts:at,price,fresh:true,healthy,bars,variantName:v});
   if(out.trade)trades[v].push(out.trade);
   if(out.event||v!=='REFERENCE'&&healthy&&['UP','DN'].some(d=>prepared.diag[v][d].reason!==prepared.diag[v][d].baseReason)){
    focus.push({variant:v,at,price,action:out.decision.action,reason:out.decision.reason,event:out.event??null,
      changes:healthy&&v!=='REFERENCE'?prepared.diag[v]:null});
   }
   if(healthy&&v!=='REFERENCE')for(const d of ['UP','DN']){
    const h=prepared.diag[v][d];if(h.reason!==h.baseReason){const key=v+':'+(h.research?.kind||h.reason);counts[key]=(counts[key]||0)+1;}
   }
  }
 }
 const stats=Object.fromEntries(T.VARIANTS.map(v=>{
  const a=acc[v],q=trades[v],p=a.position,exp=[...q,...(p?[p]:[])].reduce((n,t)=>n+Math.max(0,Math.min(t.exitAt??hi,hi)-Math.max(t.entryAt,lo)),0)/Math.max(1,hi-lo)*100;
  return [v,{n:q.length,wins:q.filter(t=>t.netPnlUsd>0).length,net:+q.reduce((n,t)=>n+t.netPnlUsd,0).toFixed(4),fees:+q.reduce((n,t)=>n+t.feesUsd,0).toFixed(4),exposure:+exp.toFixed(2),open:p?{direction:p.direction,entryAt:p.entryAt,entryPrice:p.entryPrice,latent:A.pnl(p,lastPx).net}:null}];
 }));
 const report={version:T.VERSION,meta,obs,healthyCount,stats,counts,trades,focus,limitations:'Independent flat starts per disjoint frozen window. Historical closed CSV availability proxy, recorded decision quotes only, not complete ticks. No SR history used.'};
 fs.writeFileSync(path.join(dir,name+'-replay.json'),JSON.stringify(report));
 console.log(JSON.stringify({name,obs,healthyCount,stats,counts}));
}
(async()=>{for(const n of windows)await replay(n);})().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
