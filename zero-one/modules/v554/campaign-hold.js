'use strict';
// Research only. Uses V555 common admission; no authority over PAPER.
const A=require('./account'),D=require('./decision'),C=require('./common-contract');
const VERSION='v555-campaign-hold-shadow-v0.1';
const VARIANTS=Object.freeze(['REFERENCE','CROSS_ONLY','CAMPAIGN_DEFENSE','CAMPAIGN_RELATIVE']);
const baseExit=D.exitReview,finite=Number.isFinite,MIN=60000;
const sg=p=>p.direction==='long'?1:-1;
function median(v){const a=v.filter(finite).sort((a,b)=>a-b);return a.length?a[Math.floor(a.length/2)]:null;}
function review(variant,m,p,price,at,bars,q,raw){
 const z=baseExit(m,p,price,at,bars,variant!=='CROSS_ONLY');
 if(!z.action.startsWith('EXIT_')||!['CAMPAIGN_DEFENSE','CAMPAIGN_RELATIVE'].includes(variant))return z;
 const k=sg(p),d=k===1?'UP':'DN',g=m.geometry,c=m.liveCross;
 const before=D.latestPivot(bars['15m'],p.entryAt,d,0),later=D.latestPivot(bars['15m'],m.asOf,d,p.entryAt);
 const refs=[before,later].filter(v=>v&&finite(v.level)&&(v===later||k*(p.entryPrice-v.level)>0));
 const defense=refs.reduce((a,b)=>!a||k*(b.level-a.level)>0?b:a,null);
 const lost=!!(defense&&-k*(price-defense.level)>m.noise);
 const gap15=g.k?.[15]?.G;
 const entryGap=k*p.entryContext?.campaignHoldEntryGap;
 const contraction=finite(entryGap)&&entryGap>0&&k*g.G<=entryGap*0.5;
 const tacticalCollapse=z.reason==='V554_STRUCTURAL_DEFENSE_LOST'&&finite(gap15)&&k*gap15<0&&(variant!=='CAMPAIGN_RELATIVE'||contraction);
 const scale=q?.ma3?.typical3m;
 const typGap=median(raw.filter(x=>finite(c?.sourceAt)&&x.ts<c.sourceAt&&x.ts>=c.sourceAt-45*MIN&&x.ts<=m.sourceAt).map(x=>Math.abs(x.G)));
 const translated=z.reason==='V554_REAL_CROSS_ADVERSE_TRANSLATED'&&finite(scale)&&finite(typGap)&&-k*g.G>=typGap&&-k*(price-c.price)>=scale&&k*g.k[3].G<0;
 // No artificial permission to hold when every campaign reference is unknown.
 const unknown=!defense&&(z.reason==='V554_REAL_CROSS_ADVERSE_TRANSLATED'?!(finite(scale)&&finite(typGap)):!finite(gap15));
 const go=lost||tacticalCollapse||translated||unknown;
 const evidence={version:VERSION,variant,baseReason:z.reason,baseCrossAt:z.crossAt??null,tacticalDefense:p.defense??null,campaignDefense:defense,
  lost,tacticalCollapse,translated,unknown,entryGap:finite(entryGap)?entryGap:null,contraction,gap:g.G,typGap,scale:scale??null,sourceAt:m.sourceAt};
 return go?{...z,holdReview:evidence}:D.action('HOLD','CAMPAIGN_DEFENSE_RETAINED',{defense,crossMove:z.crossMove,holdReview:evidence});
}
function step(a,variant,m,q,raw,opts){
 if(!VARIANTS.includes(variant))throw Error('BAD_HOLD_VARIANT');
 A.verify(a);
 // All branches call the exact same common admission. Only exit review changes.
 // A.step's synchronous dynamic lookup is scoped to this research process.
 // Restore the export even if a branch throws; no changes to shared source.
 const draft={...a,history:a.history.slice(),position:a.position?{...a.position}:null,
  usedInitiatives:Object.fromEntries(Object.entries(a.usedInitiatives).map(([k,v])=>[k,{...v}]))};
 const old=D.exitReview;
 try{
  D.exitReview=(market,p,price,at,bars)=>review(variant,market,p,price,at,bars,q,raw);
  const out=A.step(draft,m,{...opts,variant:'TRAJECTORY',early:variant!=='CROSS_ONLY',
   candidateFn:(market,account,price)=>{
    const z=C.candidate(market,q,account,price);
    return z.action.startsWith('ENTER_')?{...z,campaignHoldEntryGap:market.geometry.G}:z;
   }});
  A.verify(draft);
  if(draft.position&&(!finite(draft.position.entryPrice)||!finite(draft.position.entryAt)||draft.position.notionalUsd!==A.NOTIONAL))throw Error('HOLD_INVALID_POSITION');
  Object.assign(a,draft);
  return out;
 }finally{D.exitReview=old;}
}
module.exports={VERSION,VARIANTS,review,step};
