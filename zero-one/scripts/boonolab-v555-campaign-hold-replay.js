'use strict';
// Reproduce the 1 Dec audit with the exact implementation deployed as SHADOW.
// Historical account seed is used only for this offline replay.
const fs=require('node:fs'),path=require('node:path');
const A=require('../modules/v554/account'),H=require('../modules/v554/campaign-hold'),R=require('../modules/attention/boonolab-trajectory-shadow-runner');
const dir=process.argv[2]||path.resolve(__dirname,'../data/research-briefs/v555-maintien-20261201');
const source=JSON.parse(fs.readFileSync(path.join(dir,'source.json'))),bars=R.loadBars(),[lo,hi]=source.window;
const frozen=JSON.parse(fs.readFileSync(process.argv[3]||'/root/boonolab-archives/V555_COMMON_REVISION_2026-12-01T01-16-50-591Z/v554-paper-state.json'));
const acc=Object.fromEntries(H.VARIANTS.map(v=>{const a=A.initial(lo);for(const k of ['lastExit','lastAction','usedInitiatives','history','lastObservationAt','position','completed','realizedUsd','equityUsd','feesUsd','wins','losses'])a[k]=JSON.parse(JSON.stringify(frozen[k]));return [v,a];}));
const trades=Object.fromEntries(H.VARIANTS.map(v=>[v,[]])),reviews=[];
const raw=source.raw.map(x=>({ts:x.ts,G:x.live15LbwRaw-x.live15BwRaw}));
let obs=0,missing=0;
for(const row of source.decisions){
 if(row.ts<lo||row.ts>hi||!row.market||!Number.isFinite(row.price))continue;
 const m=row.market,q=row.common,at=row.ts,price=row.price;
 const healthy=at-m.sourceAt<=65000&&m.asOf<=at&&['3m','15m'].every((tf,i)=>{const a=bars[tf].filter(b=>b.closeAt<=at).at(-1);return a&&at-a.closeAt<=(i?17:5)*60000;})&&row.reason!=='DATA_OR_ACCOUNT_UNAVAILABLE';
 obs++;if(!healthy)missing++;
 for(const name of H.VARIANTS){
  const out=H.step(acc[name],name,m,q,raw,{ts:at,price,fresh:true,healthy,bars});
  if(out.trade)trades[name].push(out.trade);
  if(out.decision.holdReview)reviews.push({variant:name,ts:at,price,action:out.decision.action,reason:out.decision.reason,...out.decision.holdReview});
 }
}
const last=source.decisions.at(-1).price;
const stats=Object.fromEntries(H.VARIANTS.map(v=>{const a=acc[v],q=trades[v],p=a.position;
 const exp=[...q,...(p?[p]:[])].reduce((n,t)=>n+Math.max(0,Math.min(t.exitAt??hi,hi)-Math.max(t.entryAt,lo)),0)/(hi-lo)*100;
 return [v,{n:q.length,wins:q.filter(t=>t.netPnlUsd>0).length,net:+q.reduce((n,t)=>n+t.netPnlUsd,0).toFixed(4),fees:+q.reduce((n,t)=>n+t.feesUsd,0).toFixed(4),exposure:+exp.toFixed(2),open:p?{direction:p.direction,entryAt:p.entryAt,entryPrice:p.entryPrice,lastPrice:last,latent:A.pnl(p,last).net,mfe:p.mfePriceUsd,mae:p.maePriceUsd}:null}];
}));
const expected=JSON.parse(fs.readFileSync(path.join(dir,'maintien-replay-relative.json')));
const parity=Object.fromEntries(H.VARIANTS.map(v=>[v,JSON.stringify(stats[v])===JSON.stringify(expected.stats[v])&&JSON.stringify(trades[v].map(t=>[t.entryAt,t.exitAt,t.entryPrice,t.exitPrice,t.netPnlUsd]))===JSON.stringify(expected.trades[v].map(t=>[t.entryAt,t.exitAt,t.entryPrice,t.exitPrice,t.netPnlUsd]))]));
const report={version:H.VERSION,window:[lo,hi],obs,missing,stats,parity,trades,reviews,limitations:'In-sample sampled quote replay; historical candle availability proxy; no guarantee of exact stops.'};
fs.writeFileSync(path.join(dir,'campaign-hold-production-replay.json'),JSON.stringify(report));
console.log(JSON.stringify({version:H.VERSION,obs,missing,stats,parity},null,2));
if(Object.values(parity).some(x=>!x))process.exitCode=2;
