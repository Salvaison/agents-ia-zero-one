'use strict';
// Research ablation of the active V555 common admission. Never writes PAPER.
// All choices below are experimental, not new production policy.
const C=require('./common-contract'),D=require('./decision'),A=require('./account');
const {retestCausal}=require('../v5/v53-causal');
const VERSION='v555-territory-map-shadow-v0.1';
const VARIANTS=Object.freeze(['REFERENCE','LEG_IDENTITY','INNER_TERRITORY','RESOLUTION_MATURITY','COMBINED']);
const CFG=Object.freeze({parentWidth:600,oppositeScale:2,spaceScale:1.25,conquestScale:.5,gapMs:95000,proofScale:1.25});
const finite=Number.isFinite,MIN=60000,k=d=>d==='UP'?1:-1,op=d=>d==='UP'?'DN':'UP',side=d=>d==='UP'?'long':'short';
const structural=p=>p&&['DEFENDED_PRICE_RETEST','TERRITORY_ACCEPTED_TRANSFER'].includes(p.kind);
function initial(){return {version:VERSION,sourceAt:0,proofs:{},reanchors:{},latest:null};}
function rawPoint(x){const G=finite(x.G)?x.G:finite(x.live15LbwRaw)&&finite(x.live15BwRaw)?x.live15LbwRaw-x.live15BwRaw:null;
 const price=x.price??x.lastPrice;return finite(x.ts)&&finite(price)&&finite(G)?{ts:x.ts,price,G}:null;}
function closed(bars,at,tf='3m'){return (bars[tf]||[]).filter(b=>b.closeAt<=at&&[b.price,b.high,b.low].every(finite));}
function pivots(bars,at,tf='3m'){
 const period=tf==='3m'?3*MIN:15*MIN,b=closed(bars,at,tf).slice(-(tf==='3m'?100:48)),out=[];
 for(let i=1;i<b.length-1;i++){
  const l=b[i-1],m=b[i],r=b[i+1];if(m.closeAt-l.closeAt!==period||r.closeAt-m.closeAt!==period)continue;
  if(m.high>=l.high&&m.high>r.high)out.push({kind:'HIGH',level:m.high,sourceAt:m.sourceAt,knownAt:r.closeAt,tf});
  if(m.low<=l.low&&m.low<r.low)out.push({kind:'LOW',level:m.low,sourceAt:m.sourceAt,knownAt:r.closeAt,tf});
 }return out;
}
function mapAt(bars,m,q){
 const p3=pivots(bars,m.asOf),p15=pivots(bars,m.asOf,'15m'),p=p3.concat(p15);
 const last=(kind,tf)=>p.filter(x=>x.kind===kind&&x.tf===tf).at(-1)||null;
 const nearest=(d)=>p15.filter(x=>x.kind===(d==='UP'?'HIGH':'LOW')&&k(d)*(x.level-m.price)>m.noise)
  .sort((a,b)=>Math.abs(a.level-m.price)-Math.abs(b.level-m.price))[0]||null;
 return {sourceAt:m.sourceAt,asOf:m.asOf,parent:q.episode?{id:q.episode.id,low:q.episode.low,high:q.episode.high,channel:q.episode.channel??null}:null,
  latest3:{low:last('LOW','3m'),high:last('HIGH','3m')},latest15:{low:last('LOW','15m'),high:last('HIGH','15m')},next:{UP:nearest('UP'),DN:nearest('DN')},levels:p.slice(-40)};
}
function uninterrupted(rows,from,to){
 const r=rows.filter(x=>x.ts>=from&&x.ts<=to);
 return r.length>0&&r[0].ts-from<=CFG.gapMs&&to-r.at(-1).ts<=CFG.gapMs&&r.every((x,i)=>!i||x.ts-r[i-1].ts<=CFG.gapMs);
}
function remember(s,p,m,q,rows){
 if(!p||![p.sourceAt,p.firstAt,p.firstPrice,p.level,p.knownAt].every(finite)||p.firstAt>p.sourceAt||p.sourceAt>m.sourceAt||p.knownAt>m.asOf)return null;
 const sg=k(p.direction),scale=q.scale,noise=m.noise;
 if(!uninterrupted(rows,p.firstAt,m.sourceAt))return null;
 const old=s.proofs[p.id],budget=old?.budget??Math.min(500,Math.max(noise*2,scale*CFG.proofScale));
 const maxProgress=Math.max(old?.maxProgress??0,sg*(m.price-p.firstPrice),...rows.filter(x=>x.ts>=p.firstAt&&x.ts<=m.sourceAt).map(x=>sg*(x.price-p.firstPrice)));
 const r={id:p.id,direction:p.direction,firstAt:p.firstAt,firstPrice:p.firstPrice,sourceAt:p.sourceAt,knownAt:old?.knownAt??p.knownAt,budget,maxProgress,consumed:!!old?.consumed||maxProgress>budget};
 s.proofs[p.id]=r;const keys=Object.keys(s.proofs);for(const id of keys.slice(0,Math.max(0,keys.length-240)))delete s.proofs[id];
 return r.consumed?null:{...p,knownAt:r.knownAt,maturity:{...r,progress:sg*(m.price-p.firstPrice)}};
}
function retest(s,m,q,bars,rows,d,after=0){
 const sg=k(d),scale=q.scale,noise=m.noise,bs=closed(bars,m.asOf).slice(-55);
 if(bs.length<5)return null;
 // Same causal price defence utility already used in V543; no use of V543's decisions.
 const raw=bs.map(b=>({ts:b.sourceAt,close:b.price,high:b.high,low:b.low}));
 const pp=pivots({'3m':bs},m.asOf).filter(x=>x.kind===(d==='UP'?'HIGH':'LOW')).slice(-12).map(x=>({price:x.level,sourceTs:x.sourceAt,availableAt:x.knownAt}));
 const good=[];
 for(const x of pp){
  if(x.availableAt>m.asOf||sg*(m.price-x.price)<=noise||sg*(m.price-x.price)>500)continue;
  const tail=raw.filter(b=>b.ts+3*MIN>=x.availableAt);
  if(tail.some((b,i)=>i&&b.ts-tail[i-1].ts!==3*MIN))continue;
  const z=retestCausal(tail,x.price,side(d),scale,m.asOf);
  if(!z||z.heldAt<=after||z.heldAt>m.sourceAt||z.crossedAt<x.availableAt)continue;
  const contact=bs.find(b=>b.closeAt===z.retestAt),held=bs.find(b=>b.closeAt===z.heldAt);
  if(!contact||!held||!uninterrupted(rows,z.retestAt,m.sourceAt))continue;
  if(rows.some(r=>r.ts>=z.heldAt&&r.ts<=m.sourceAt&&sg*(r.price-z.level)<-noise))continue;
  const p={id:'TMAP_RETEST:'+d+':'+x.sourceTs+':'+z.crossedAt+':'+z.retestAt,kind:'DEFENDED_PRICE_RETEST',basis:'CONFIRMED_PRICE_PIVOT_RETEST',direction:d,
   sourceAt:z.heldAt,knownAt:m.asOf,firstAt:z.retestAt,firstPrice:contact.price,level:z.level,price:held.price,anchorPrice:d==='UP'?contact.low:contact.high,pivotAt:x.sourceTs,pivotKnownAt:x.availableAt,acceptance:z};
  const r=remember(s,p,m,q,rows);if(r&&sg*(m.price-p.anchorPrice)>noise)good.push(r);
 }
 return good.sort((a,b)=>b.sourceAt-a.sourceAt||Math.abs(m.price-a.level)-Math.abs(m.price-b.level))[0]||null;
}
function reanchor(s,m,q,h,rows,d){
 const l=h.evidence?.leg,c=C.actualCross(m),sg=k(d);
 if(!l?.current||!c||c.direction!==d||!finite(l.anchorAt)||l.anchorAt>=c.sourceAt||!finite(l.anchorPrice))return null;
 const id='TMAP_CROSS:'+d+':'+c.sourceAt;
 let r=s.reanchors[id];
 if(!r){
  if(l.progress>m.noise||sg*(m.price-c.price)<=m.noise)return null;
  const need=Math.max(q.scale*CFG.oppositeScale,m.noise*4);
  let run=[],runs=[];
  for(const x of rows.filter(x=>x.ts>=l.anchorAt&&x.ts<c.sourceAt)){
   if(sg*x.G>=0||(run.length&&x.ts-run.at(-1).ts>CFG.gapMs)){if(run.length)runs.push(run);run=[];}
   if(sg*x.G<0)run.push(x);
  }
  if(run.length)runs.push(run);
  const x=runs.filter(z=>z.length>=2&&z.at(-1).ts-z[0].ts>=3*MIN&&Math.max(...z.map(x=>-sg*(x.price-l.anchorPrice)))>=need).at(-1);
  // A real observed opposing development, not one local recross.
  if(!x)return null;
  r={id,direction:d,initiativeId:h.initiativeId,anchorAt:c.sourceAt,anchorPrice:c.price,crossAt:c.sourceAt,prior:l.id,priorAnchor:l.anchorPrice,oppositeExcursion:Math.max(...x.map(x=>-sg*(x.price-l.anchorPrice))),opposingObservedFrom:x[0].ts,opposingObservedTo:x.at(-1).ts,knownAt:m.asOf};
  s.reanchors[id]=r;const keys=Object.keys(s.reanchors);for(const id of keys.slice(0,Math.max(0,keys.length-100)))delete s.reanchors[id];
 }
 if(r.prior!==l.id)return null;
 const progress=sg*(m.price-r.anchorPrice),maxProgress=Math.max(0,progress,...rows.filter(x=>x.ts>=r.anchorAt&&x.ts<=m.sourceAt).map(x=>sg*(x.price-r.anchorPrice)));
 return {...r,progress,maxProgress,current:true,retention:maxProgress>0?progress/maxProgress:null};
}
function contextOK(m,q,h,p,d){
 const e=h.evidence||{},c=C.actualCross(m);
 if(!e.local||!e.tactical||h.state==='UNRECOGNIZED'||!h.initiativeOrigin||h.initiativeOrigin.sourceAt>m.sourceAt||!e.leg?.current||!q.ma3?.available)return false;
 if(!(c?.direction===d||e.preCross))return false;
 if([h.higher1h?.state,h.higher4h?.state].some(x=>!x||x==='UNKNOWN'))return false;
 if(h.higher1h.state==='PRODUCTIVE_OPPOSITION'&&h.higher4h.state==='PRODUCTIVE_OPPOSITION')return false;
 const ma=q.ma3;
 if(ma.near&&(ma.contested||ma.touches45m>0||ma.closedSide!==d||ma.side!==d)&&!e.maAccepted&&!e.maDefense&&!(structural(p)&&k(d)*(m.price-ma.level)>m.noise))return false;
 return true;
}
function make(h,p,l,reason,detail){
 return {...h,eligible:true,state:'QUALIFIED_COMMON_OPPORTUNITY',reason,legId:l.id,opportunityId:l.id+':'+p.id,evidence:{...h.evidence,leg:l,proof:{...p,legId:l.id},mapResearch:detail}};
}
function legFromRetest(h,p,m,rows,d){
 const sg=k(d),progress=sg*(m.price-p.anchorPrice);
 const maxProgress=Math.max(0,progress,...rows.filter(x=>x.ts>=p.firstAt&&x.ts<=m.sourceAt).map(x=>sg*(x.price-p.anchorPrice)));
 return {id:'TMAP_LEG:'+p.id,direction:d,initiativeId:h.initiativeId,anchorAt:p.firstAt,anchorPrice:p.anchorPrice,knownAt:p.knownAt,prior:h.evidence?.leg?.id,crossAt:C.actualCross(m)?.sourceAt??null,current:true,progress,maxProgress,retention:maxProgress>0?progress/maxProgress:null};
}
function insideSpace(m,q,map,d){
 const ep=q.episode,sg=k(d);if(!ep||!finite(ep.low)||!finite(ep.high)||ep.high-ep.low<CFG.parentWidth)return null;
 if(m.price<=ep.low||m.price>=ep.high)return null;
 const parentDistance=sg*((d==='UP'?ep.high:ep.low)-m.price);
 const obstacle=map.next[d],space=obstacle?Math.min(parentDistance,sg*(obstacle.level-m.price)):parentDistance;
 const minimum=Math.max(q.scale*CFG.spaceScale,m.noise*2,m.price*.002);
 return {width:ep.high-ep.low,parentDistance,space,minimum,obstacle,qualified:space>=minimum};
}
function provisional(s,m,q,h,rows,d){
 const ep=q.episode,r=q.structure,b=h.evidence?.baseProof,sg=k(d),c=C.actualCross(m);
 if(!ep||ep.coverageInterrupted||ep.high-ep.low<CFG.parentWidth||r?.state!=='PROVISIONAL'||r.direction!==d||r.closeHeld!==true||c?.direction!==d||b?.kind!=='CONTESTED_RANGE_TRANSFER')return null;
 if(![h.higher1h?.state,h.higher4h?.state].includes('PRODUCTIVE_SUPPORT')||h.higher1h?.state==='PRODUCTIVE_OPPOSITION')return null;
 if(!finite(r.firstAt)||!finite(r.firstPrice)||!finite(r.level)||Math.abs(b.level-r.level)>m.noise)return null;
 const project=x=>ep.channel?((d==='UP'?ep.channel.high:ep.channel.low)+ep.channel.slope*(x.ts-ep.channel.anchorAt)/MIN):r.level;
 const recent=rows.filter(x=>x.ts>=r.firstAt&&x.ts<=m.sourceAt).slice(-2);
 if(recent.length!==2||recent[1].ts-recent[0].ts>CFG.gapMs||!recent.every(x=>sg*(x.price-project(x))>m.noise))return null;
 if(sg*(m.price-r.level)>500)return null;
 // Provisional remains provisional. Original first excursion is preserved.
 return remember(s,{id:'TMAP_PROVISIONAL:'+ep.id+':'+r.firstAt+':'+d,kind:'CONTESTED_RANGE_TRANSFER',basis:'PROVISIONAL_HELD_PRICE_AND_CLOSED_BAR',direction:d,firstAt:r.firstAt,firstPrice:r.firstPrice,sourceAt:b.sourceAt,knownAt:b.knownAt,price:b.price,level:r.level},m,q,rows);
}
function maturity(m,q,h,rows,d){
 const e=h.evidence||{},p=e.proof,l=e.leg,sg=k(d);
 if(!h.eligible||p?.kind!=='TERRITORY_ACCEPTED_TRANSFER'||!l||!finite(p.firstAt)||!finite(p.firstPrice))return null;
 const earlier=rows.filter(x=>x.ts>=l.anchorAt&&x.ts<p.firstAt);
 if(earlier.length<3)return null;
 const extreme=sg===1?Math.max(...earlier.map(x=>x.price)):Math.min(...earlier.map(x=>x.price));
 const advance=sg*(m.price-extreme),oldTravel=sg*(extreme-l.anchorPrice),net=sg*(m.price-p.firstPrice),need=Math.max(m.noise,q.scale*CFG.conquestScale);
 const stale=C.actualCross(m)?.direction===d&&p.sourceAt<C.actualCross(m).sourceAt&&advance<=need;
 const noRenewal=!!e.mature&&oldTravel>q.scale&&advance<=need;
 const contracting=!!e.mature&&net<=0&&sg*m.geometry.k[15].G<0;
 return stale||noRenewal||contracting?{reason:'TMAP_RESOLVED_BUT_MATURE',advance,oldTravel,net,need,stale,noRenewal,contracting}:null;
}
function prepare(s,m,q,bars,raw){
 if(!m||!q||q.version!==C.VERSION||q.sourceAt!==m.sourceAt||!finite(q.scale)||q.scale<=0||!finite(m.noise)||m.noise<=0)return null;
 const rows=raw.map(rawPoint).filter(x=>x&&x.ts<=m.sourceAt).sort((a,b)=>a.ts-b.ts);
 const map=mapAt(bars,m,q),out={REFERENCE:q},diag={};
 for(const v of VARIANTS.slice(1)){
  const useLeg=v==='LEG_IDENTITY'||v==='COMBINED',useInner=v==='INNER_TERRITORY'||v==='COMBINED',useMature=v==='RESOLUTION_MATURITY'||v==='COMBINED';
  const hs={};diag[v]={};
  for(const d of ['UP','DN']){
   const base=q.hypotheses[d];let h=base;const e=base.evidence||{},reason=base.reason;
   if(useLeg){
    const l=reanchor(s,m,q,h,rows,d);
    const p=e.proof;
    if(l&&l.progress>m.noise&&!q.episode&&p?.kind==='DEFENDED_PRICE_RETEST'&&!p.maturity?.consumed&&contextOK(m,q,h,p,d)&&reason==='V555_AWAIT_MCB15_PRICE_TRANSLATION')
     h=make(h,p,l,'DEFENDED_PRICE_RETEST',{kind:'REANCHORED_AFTER_OPPOSITE_DEVELOPMENT',priorProgress:e.leg.progress,oppositeExcursion:l.oppositeExcursion});
    // Independent defended price proof even when the previous Cross initially
    // failed to translate. Anchor to actual retest, never to candidature.
    if(!h.eligible&&!q.episode&&['V555_AWAIT_MCB15_PRICE_TRANSLATION','V555_MATURE_LEG_NO_RENEWAL','V555_MATURE_PRIOR_CAMPAIGN_NEEDS_RENEWAL','V555_AWAIT_ECONOMIC_PROOF'].includes(reason)&&e.local&&e.tactical){
     const after=C.actualCross(m)?.direction===d?C.actualCross(m).sourceAt:e.leg?.anchorAt??0;
     const r=retest(s,m,q,bars,rows,d,after);
     if(r&&contextOK(m,q,h,r,d)){const l2=legFromRetest(h,r,m,rows,d);h=make(h,r,l2,'DEFENDED_PRICE_RETEST',{kind:'NEW_DEFENDED_PRICE_LEG',oldLeg:e.leg?.id});}
    }
   }
   if(useInner&&!h.eligible&&reason==='V555_CONTESTED_TERRITORY'&&e.local&&e.tactical){
    const sp=insideSpace(m,q,map,d),r=sp?.qualified?retest(s,m,q,bars,rows,d,q.episode?.since??0):null;
    if(r&&C.actualCross(m)?.direction===d&&contextOK(m,q,h,r,d)){
     const l=legFromRetest(h,r,m,rows,d);h=make(h,r,l,'DEFENDED_PRICE_RETEST',{kind:'INNER_DEFENDED_TERRITORY',space:sp,parent:q.episode.id});
    }else{
     const p=provisional(s,m,q,h,rows,d);
     if(p&&contextOK(m,q,h,p,d)&&h.evidence.leg.progress>m.noise)h=make(h,p,h.evidence.leg,'CONTESTED_RANGE_TRANSFER',{kind:'PROVISIONAL_PRICE_ACCEPTANCE',parent:q.episode.id});
    }
   }
   if(useMature){const x=maturity(m,q,h,rows,d);if(x)h={...h,eligible:false,reason:x.reason,state:'MATURE_IMPULSE',evidence:{...h.evidence,mapResearch:x}};}
   hs[d]=h;diag[v][d]={reason:h.reason,eligible:h.eligible,baseReason:base.reason,research:h.evidence?.mapResearch??null};
  }
  out[v]={...q,hypotheses:hs};
 }
 s.sourceAt=m.sourceAt;s.latest={map,diag};return {qualifications:out,map,diag};
}
function candidate(m,q,a,price,variant){
 const z=C.candidate(m,q,a,price);
 if(variant!=='REFERENCE'&&z.action.startsWith('ENTER_')&&z.proofId&&Object.values(a.usedInitiatives).some(x=>x.proofId===z.proofId))
  return D.action('WAIT','TMAP_PROOF_ALREADY_CONSUMED_BY_ACCOUNT',{hypothesis:z.hypothesis});
 return z;
}
function step(a,m,q,opts){
 // Reuse the production candidate and original exit review. Final risk,
 // synchronization, failure permission and proof consumption are unchanged.
 const draft={...a,history:a.history.slice(),position:a.position?{...a.position}:null,usedInitiatives:Object.fromEntries(Object.entries(a.usedInitiatives).map(([k,v])=>[k,{...v}]))};
 const o=A.step(draft,m,{...opts,candidateFn:(market,account,price)=>candidate(market,q,account,price,opts.variantName),early:true});
 A.verify(draft);Object.assign(a,draft);return o;
}
module.exports={VERSION,VARIANTS,CFG,initial,rawPoint,pivots,mapAt,retest,reanchor,insideSpace,provisional,maturity,prepare,candidate,step};
