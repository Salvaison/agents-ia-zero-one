'use strict';
// V555 revised. One economic interpretation, independent of the PAPER account.
// V554 observations and Territory v0.2 are evidence providers, not admission authorities.
const T=require('./territory-v02'),S=require('./structure-shadow'),D=require('./decision');
const VERSION='v555-common-contract-v1',MIN=60000,finite=Number.isFinite;
const k=d=>d==='UP'?1:-1,opp=d=>d==='UP'?'DN':'UP',side=d=>d==='UP'?'long':'short';
const strong=q=>['EASY','PRODUCTIVE','POWERFUL','EXCEPTIONAL'].includes(q);
const CFG=Object.freeze({gapMs:95000,sourceAgeMs:65000,noiseFactor:2,legTravelScale:1.5,transferScale:1.25,developmentScale:1,retention:.5});
function initial(){return {version:VERSION,sourceAt:0,knownAt:0,legs:{UP:null,DN:null},proofs:{},development:null,successors:[],events:[],latest:null};}
function event(s,type,at,knownAt,detail){s.events.push({type,sourceAt:at,knownAt,...detail});s.events=s.events.slice(-80);}
const clean=x=>finite(x)?Math.round(x*1000)/1000:null;
const lastClosed=(bars,at)=>(bars||[]).filter(b=>b.closeAt<=at).at(-1);
function actualCross(m){const c=m?.liveCross;return c?.type==='CROSS15_LIVE'&&finite(c.sourceAt)&&finite(c.knownAt)&&c.sourceAt<=m.sourceAt&&c.knownAt<=m.asOf&&c.direction===m.geometry?.gapSide&&m.hypotheses?.[c.direction]?.knownActualCross?c:null;}
function typical(q,m){return finite(q?.ma3?.typical3m)&&q.ma3.typical3m>0?q.ma3.typical3m:null;}
function bound(e,d,at){return T.boundary(e,d,at);}
// A resolved territory is a contextual reference, not a permanent ban.
// Measure a genuinely developed campaign independently of any PAPER trade.
function development(s,t,p,m,bars,knownAt){
 const e=t.resolvedEpisode;if(!e?.resolved)return null;
 const r=e.resolved,id=e.id+':'+r.firstAt,d=r.direction,sg=k(d);
 let v=s.development;
 if(!v||v.id!==id){
  v={id,territoryId:e.id,direction:d,firstAt:r.firstAt,resolvedAt:r.at,maxOutside:Math.max(0,r.peakOutside||0),developed:false,developedAt:null};
  // seed only from already observed points, no retrospective fill
  for(const x of t.points.filter(x=>x.ts>=r.at&&x.ts<=p.ts))v.maxOutside=Math.max(v.maxOutside,sg*(x.price-bound(e,d,x.ts)));
 }
 const sc=typical(t.latest,m)||S.ma3(bars,knownAt,p.price).typical3m;
 const noise=finite(m?.noise)?m.noise:1;
 const width=bound(e,'UP',p.ts)-bound(e,'DN',p.ts);
 const outside=sg*(p.price-bound(e,d,p.ts));
 v.maxOutside=Math.max(v.maxOutside,outside);v.outside=outside;
 const last=lastClosed(bars,knownAt);
 const held=last&&last.closeAt>=r.at&&knownAt-last.closeAt<=5*MIN&&sg*(last.price-bound(e,d,last.closeAt))>noise;
 // A meaningful extension of at least one local candle amplitude or
 // half the original width, whichever is larger; held after resolution.
 const need=finite(sc)&&finite(width)?Math.max(sc*CFG.developmentScale,width/2,noise*2):Infinity;
 if(!v.developed&&v.maxOutside>=need&&outside>=need*CFG.retention&&held){
  v.developed=true;v.developedAt=p.ts;event(s,'TERRITORY_PRODUCTIVE_DEVELOPMENT',p.ts,knownAt,{id,peakOutside:v.maxOutside,need});
 }
 s.development=v;
 const c=actualCross(m);
 if(v.developed&&outside < -noise&&c?.direction===opp(d)&&c.sourceAt>r.at&&last&&last.closeAt>r.at&&knownAt-last.closeAt<=5*MIN&&sg*(last.price-bound(e,d,last.closeAt)) < -noise){
  // The old structure remains archived. This is a new market stage,
  // not a failed initial breakout. Do not silently widen or erase it.
  const rec={id,territoryId:e.id,at:p.ts,knownAt,direction:opp(d),crossAt:c.sourceAt,priorDirection:d,priorPeakOutside:v.maxOutside,low:e.originalLow,high:e.originalHigh,channel:e.channel};
  s.successors.push(rec);s.successors=s.successors.slice(-32);event(s,'PRODUCTIVE_TERRITORY_SUCCESSOR',p.ts,knownAt,rec);
  t.resolvedEpisode=null;s.development=null;return rec;
 }
 return null;
}
function updateLegs(s,m,rows=[]){
 const c=actualCross(m);
 for(const d of ['UP','DN']){
  const h=m.hypotheses[d],old=s.legs[d],init=h.initiativeOrigin,actual=c?.direction===d;
  // For a pre-Cross hypothesis, anchor to the actual initiative or the
  // first observed rotation AFTER the opposing Cross. Never re-anchor on
  // subsequent PM changes or every local recross.
  const opposing=c?.direction===opp(d)?c.sourceAt:null;
  const pre=h.evidence?.preCross&&finite(h.rotationAt)&&h.rotationAt<=m.sourceAt;
  let l=old;
  if(actual){
   if(old?.crossAt!==c.sourceAt){
    const same=old?.crossAt===null&&old.initiativeId===h.initiativeId&&old.anchorAt<=c.sourceAt&&old.opposingAt!==c.sourceAt;
    l={id:same?old.id:'LEG:'+d+':C:'+c.sourceAt,direction:d,initiativeId:h.initiativeId,anchorAt:same?old.anchorAt:c.sourceAt,anchorPrice:same?old.anchorPrice:c.price,
     crossAt:c.sourceAt,crossPrice:c.price,opposingAt:old?.opposingAt??null,peak:same?old.peak:c.price,prior:old?.id??null};
   }
  }else if(pre&&(!old||old.opposingAt!==opposing||old.initiativeId!==h.initiativeId||old.crossAt!==null)){
   const rotationAfter=opposing===null||h.rotationAt>opposing;
   if(rotationAfter){
    // Use observed rotation price if available from raw localMove; not a new
    // economic origin assigned at candidature. Fall back only to actual origin.
    const fromRotation=finite(h.localMove)?m.price-k(d)*h.localMove:null;
    const anchorAt=finite(fromRotation)?h.rotationAt:init?.sourceAt,anchorPrice=finite(fromRotation)?fromRotation:init?.price;
    if(finite(anchorAt)&&finite(anchorPrice)&&anchorAt<=m.sourceAt)
     l={id:'LEG:'+d+':P:'+anchorAt,direction:d,initiativeId:h.initiativeId,anchorAt,anchorPrice,crossAt:null,crossPrice:null,opposingAt:opposing,peak:m.price,prior:old?.id??null};
   }
  }
  if(l&&l!==old){
   const q=rows.filter(x=>x.ts>=l.anchorAt&&x.ts<=m.sourceAt);
   if(q.length&&q[0].ts-l.anchorAt<=CFG.gapMs&&q.every((x,j)=>!j||x.ts-q[j-1].ts<=CFG.gapMs))
    for(const x of q)if(k(d)*(x.price-l.peak)>0)l.peak=x.price;
   else if(l.anchorAt<m.sourceAt-CFG.gapMs)l.partialHistory=true;
  }
  if(l){l.current=actual&&l.crossAt===c.sourceAt||!!(pre&&l.crossAt===null&&l.opposingAt===opposing);if(l.current){if(k(d)*(m.price-l.peak)>0)l.peak=m.price;l.progress=k(d)*(m.price-l.anchorPrice);l.maxProgress=Math.max(0,k(d)*(l.peak-l.anchorPrice));l.retention=l.maxProgress>0?l.progress/l.maxProgress:null;}}
  s.legs[d]=l;
 }
}
function rememberProof(s,proof,price,scale,noise,rows){
 if(!proof||![proof.sourceAt,proof.knownAt,proof.firstAt,proof.firstPrice,proof.price,proof.level].every(finite)||proof.firstAt>proof.sourceAt||proof.sourceAt>proof.knownAt||proof.knownAt>s.knownAt)return null;
 const d=proof.direction,sg=k(d),id=proof.id;
 let r=s.proofs[id];
 if(!r){
  const budget=Math.min(500,Math.max(noise*CFG.noiseFactor,scale*CFG.transferScale));
  const history=rows.filter(x=>x.ts>=proof.firstAt&&x.ts<=s.sourceAt);
  const maxProgress=Math.max(0,sg*(price-proof.firstPrice),...history.map(x=>sg*(x.price-proof.firstPrice)));
  r={id,direction:d,firstAt:proof.firstAt,firstPrice:proof.firstPrice,sourceAt:proof.sourceAt,budget,maxProgress,consumed:maxProgress>budget,knownAt:proof.knownAt};
 }
 r.maxProgress=Math.max(r.maxProgress,sg*(price-r.firstPrice));r.consumed=r.consumed||r.maxProgress>r.budget;
 s.proofs[id]=r;
 // bounded; retain the active proofs, not a trade-dependent clock
 const keys=Object.keys(s.proofs);for(const x of keys.slice(0,Math.max(0,keys.length-240)))delete s.proofs[x];
 return {...proof,sourceAt:r.sourceAt,knownAt:r.knownAt,firstAt:r.firstAt,firstPrice:r.firstPrice,maturity:{...r,progress:clean(sg*(price-r.firstPrice))}};
}
function transferProof(s,t,q,m,d,scale){
 const e=t.episode||t.resolvedEpisode;if(!e)return null;
 const a=t.episode?e.provisional:e.resolved;
 if(!a||a.direction!==d||!finite(a.acceptedAt)||!finite(a.firstAt)||!finite(a.firstPrice))return null;
 const level=bound(e,d,m.sourceAt),noise=m.noise,sg=k(d);
 const acceptedNow=t.episode?['ACCEPTED_PROVISIONAL','RESOLVED'].includes(q.structure.state):true;
 if(!acceptedNow||sg*(m.price-level)<=noise)return null;
 const l=s.legs[d];
 // Retain original first excursion. Never turn re-observation into new
 // evidence. First usable knowledge of acceptance is stored per proof.
 const id='TERRITORY:'+e.id+':'+a.firstAt+':'+d;
 const old=s.proofs[id],knownAt=old?.knownAt??m.asOf;
 const proof={id,kind:'TERRITORY_ACCEPTED_TRANSFER',direction:d,sourceAt:old?.sourceAt??a.acceptedAt,knownAt,firstAt:a.firstAt,firstPrice:a.firstPrice,price:a.firstPrice,level,territoryId:e.id,legId:l?.id??null,
  acceptedAt:a.acceptedAt,resolvedAt:a.at??null,channel:e.channel??null};
 const r=rememberProof(s,proof,m.price,scale,noise,t.points);
 if(!r||r.maturity.consumed||!l?.current||a.acceptedAt<l.anchorAt)return null;
 // After a resolved phase, retention of the exterior and its development
 // remain separate from the event's original maturity.
 const peak=Math.max(0,a.peakOutside||0,s.development?.territoryId===e.id?s.development.maxOutside:0);
 if(peak>0&&sg*(m.price-level)<peak*CFG.retention)return null;
 return r;
}
// Defended local price retest: closed candle crosses/extends then a contact
// occurs and its close (or subsequent closed bar) defends the same level.
// Only already available bars; a mere two Bâton samples is not a retest.
function defendedRetest(bars,at,d,level,anchor,noise,scale){
 if(!finite(level)||!finite(anchor))return null;
 const b=(bars||[]).filter(x=>x.closeAt<=at&&x.closeAt>=anchor).slice(-20),sg=k(d);
 let brokenAt=null,contactAt=null,contactPrice=null,held=null;
 for(const x of b){
  if(![x.price,x.low,x.high].every(finite))continue;
  const dist=sg*(x.price-level),touch=x.low<=level+noise&&x.high>=level-noise;
  if(dist < -noise){brokenAt=null;contactAt=null;contactPrice=null;held=null;continue;}
  if(brokenAt&&touch&&dist>=0&&!contactAt){contactAt=x.closeAt;contactPrice=x.price;held=null;}
  if(!brokenAt&&dist>noise){brokenAt=x.closeAt;continue;}
  if(contactAt&&x.closeAt>=contactAt&&dist>noise&&dist<=scale*CFG.transferScale)held=x;
 }
 if(!held||at-held.closeAt>5*MIN)return null;
 return {id:'DEFENDED:'+d+':'+level+':'+brokenAt+':'+contactAt,kind:'DEFENDED_PRICE_RETEST',direction:d,sourceAt:held.closeAt,knownAt:at,firstAt:contactAt,firstPrice:contactPrice,price:held.price,level,brokenAt,contactAt};
}
function defendedMA(bars,at,d,anchor,noise,scale){
 const sg=k(d),q=(bars||[]).filter(b=>b.closeAt<=at&&b.closeAt>=anchor).slice(-20);
 let beyond=null,contact=null,held=null;
 for(const b of q){
  if(![b.price,b.ma200,b.low,b.high].every(finite))continue;
  const dist=sg*(b.price-b.ma200);
  if(dist<-noise){beyond=null;contact=null;held=null;continue;}
  if(beyond&&b.low<=b.ma200+noise&&b.high>=b.ma200-noise&&dist>=0&&!contact)contact=b;
  if(!beyond&&dist>noise){beyond=b.closeAt;continue;}
  if(contact&&dist>noise&&dist<=scale*CFG.transferScale)held=b;
 }
 if(!held||at-held.closeAt>5*MIN)return null;
 return {id:'MA3_DEFENDED:'+d+':'+contact.closeAt,kind:'DEFENDED_PRICE_RETEST',basis:'ACTUAL_MA3_CONTACT',direction:d,
 sourceAt:held.closeAt,knownAt:at,firstAt:contact.closeAt,firstPrice:contact.price,price:held.price,level:held.ma200};
}
function evaluate(s,t,q,m,bars){
 if(!q||!q.ma3?.available||q.sourceAt!==m.sourceAt||q.asOf>m.asOf)return null;
 const scale=typical(q,m),noise=m.noise;
 if(!finite(scale)||!finite(noise)||noise<=0)return null;
 const out={},c=actualCross(m);
 for(const d of ['UP','DN']){
  const h=m.hypotheses[d],ev=h.evidence||{},l=s.legs[d],sg=k(d),ma=q.ma3,old=q.gates[d]||{};
  const origin=h.initiativeOrigin,actual=c?.direction===d,aligned=actual||!!ev.preCross;
  const local=ev.local===true,tactical=ev.tactical===true;
  const proof=ev.proof&&ev.proof.sourceAt<=m.sourceAt&&ev.proof.knownAt<=m.asOf&&finite(ev.proof.level)&&finite(ev.proof.price)&&sg*(m.price-ev.proof.level)>noise?ev.proof:null;
  const transfer=transferProof(s,t,q,m,d,scale);
  const relevantMajor=proof&&['OBSERVED_BREAK45_HELD','CONTESTED_RANGE_TRANSFER','RECLAIM_AFTER_OBSERVED_RESPIRATION'].includes(proof.kind);
  // A local retest is new evidence only when the candles really defend it.
  const retest=l?.current&&proof?defendedRetest(bars,m.asOf,d,proof.level,Math.max(l.anchorAt,proof.sourceAt-30*MIN),noise,scale):null;
  const maNear=ma.near===true,maAccepted=ma.side===d&&ma.closedSide===d&&ma.consecutiveCloses>=2;
  const maDefense=l?.current&&maAccepted?defendedMA(bars,m.asOf,d,l.anchorAt,noise,scale):null;
  // Shared proof family. A new accepted transfer is an independent economic
  // proof, even when the previous local proof expired. No h.eligible gate.
  let economic=transfer||retest||maDefense||null;
  let reason=null;
  const progressed=!!(l?.current&&finite(l.progress)&&l.progress>noise);
  const mature=!!(l?.current&&l.maxProgress>Math.max(noise*2,scale*CFG.legTravelScale));
  const dualOpp=h.higher1h?.state==='PRODUCTIVE_OPPOSITION'&&h.higher4h?.state==='PRODUCTIVE_OPPOSITION';
  const hourlyOpp=h.higher1h?.state==='PRODUCTIVE_OPPOSITION';
  const priceStrong=strong(h.conversionQuality);
  const hSupport=h.higher1h?.state==='PRODUCTIVE_SUPPORT';
  const meaningfulOpposite=!!(t.phases||[]).slice(-4).find(x=>x.direction===opp(d)&&x.lastAt>=l?.anchorAt-30*MIN&&x.lastAt<=m.sourceAt&&x.fav>=scale&&x.move>0&&x.retained>=CFG.retention);
  const development=s.development?.developed&&s.development.direction===opp(d);
  const reversing=!!(actual&&c.sourceAt>(s.development?.resolvedAt||0)&&(meaningfulOpposite||development));
  const productiveLoss=!!(development&&reversing&&s.development.outside < -noise&&s.development.maxOutside-s.development.outside>=scale);
  const localBudget=Math.min(500,Math.max(noise*2,scale*CFG.transferScale));
  const crossTravel=actual?sg*(m.price-c.price):null;
  const crossedMajor=!!(relevantMajor&&proof.sourceAt>=l?.anchorAt&&finite(old.frontier120m)&&sg*(m.price-old.frontier120m)>noise);
  const economicProofLocal=proof&&progressed&&proof.sourceAt>=l.anchorAt&&sg*(m.price-proof.price)<=localBudget;
  // Real change at a significant location can justify a new leg; a local
  // proof deep in a mature leg cannot simply reset the clock.
  if(!economic&&economicProofLocal){
   const early=!mature;
   const structuralReversal=reversing&&relevantMajor&&(!dualOpp||priceStrong||productiveLoss)&&crossTravel<=scale*3;
   const continuation=crossedMajor&&priceStrong&&!dualOpp&&!mature;
   if(early||structuralReversal||continuation){
    economic={...proof,direction:d,firstAt:proof.sourceAt,firstPrice:proof.price,legId:l.id,kind:proof.kind};
   }
  }
  if(!economic&&actual&&progressed&&!mature&&!h.edge&&crossTravel>noise&&crossTravel<=scale&&(priceStrong||hSupport)&&!hourlyOpp){
   economic={id:'CROSS:'+d+':'+c.sourceAt,kind:'TRANSLATED_NEW_CROSS',direction:d,sourceAt:c.sourceAt,knownAt:c.knownAt,firstAt:c.sourceAt,firstPrice:c.price,price:c.price,level:c.price,legId:l.id};
  }
  if(economic&&economic.kind!=='TERRITORY_ACCEPTED_TRANSFER'){
   economic=rememberProof(s,{...economic,knownAt:economic.knownAt??m.asOf},m.price,scale,noise,t.points);
   if(economic?.maturity.consumed)economic=null;
  }
  const structural=!!economic&&['TERRITORY_ACCEPTED_TRANSFER','DEFENDED_PRICE_RETEST'].includes(economic.kind);
  const acceptedTransfer=economic?.kind==='TERRITORY_ACCEPTED_TRANSFER';
  const opposed=hourlyOpp&&!structural&&!(relevantMajor&&reversing&&(!dualOpp||productiveLoss))&&!(relevantMajor&&!dualOpp&&priceStrong);
  // Territory authority applies only to a currently contested episode.
  // An accepted transfer qualifies the active conflict; no old resolved
  // boundary can veto a different leg by mere age.
  const contest=!!t.episode&&!acceptedTransfer;
  const maInteraction=maNear&&(ma.contested||ma.touches45m>0||ma.closedSide!==d||ma.side!==d);
  const maBlock=maInteraction&&!maAccepted&&!acceptedTransfer&&!maDefense&&!(structural&&sg*(m.price-ma.level)>noise);
  const originOK=origin&&finite(origin.sourceAt)&&origin.sourceAt<=m.sourceAt&&h.state!=='UNRECOGNIZED'&&h.higher1h?.state!=='UNKNOWN'&&h.higher4h?.state!=='UNKNOWN';
  if(!originOK||!l?.current)reason='V555_ORIGIN_OR_CONTEXT_UNKNOWN';
  else if(!aligned||!local||!tactical||!progressed)reason='V555_AWAIT_MCB15_PRICE_TRANSLATION';
  else if(contest)reason='V555_CONTESTED_TERRITORY';
  else if(maBlock)reason='V555_MA3_TEST_NOT_ACCEPTED';
  else if(dualOpp&&!structural&&!(reversing&&relevantMajor&&(priceStrong||productiveLoss)&&crossTravel<=scale*3))reason='V555_DUAL_HIGHER_OPPOSITION_NEEDS_DEFENSE';
  else if(opposed)reason='V555_HIGHER_OPPOSITION_NEEDS_TRANSFER';
  else if(s.development?.developed&&s.development.direction===d&&!actual&&!structural)reason='V555_MATURE_PRIOR_CAMPAIGN_NEEDS_RENEWAL';
  else if(!economic)reason=mature?'V555_MATURE_LEG_NO_RENEWAL':'V555_AWAIT_ECONOMIC_PROOF';
  // If opposing higher horizons are both productive, an accepted local
  // retest/transfer must have independent price translation and meaningful
  // geometry; conversion alone cannot create a direction.
  else if(dualOpp&&structural&&!reversing&&!priceStrong&&!acceptedTransfer)reason='V555_COUNTER_TREND_DEFENSE_UNQUALIFIED';
  const evidence={...ev,proof:economic,local,tactical,baseProof:proof,baseEligible:h.eligible,baseReason:h.reason,leg:l?{...l}:null,transfer,defendedRetest:retest,maDefense,scale,localBudget,meaningfulOpposite,reversing,productiveLoss,maAccepted,contest,mature};
  out[d]={...h,eligible:!reason,state:reason?(contest?'CONTESTED_TRAJECTORY':mature?'MATURE_IMPULSE':'CONSTRUCTION'):'QUALIFIED_COMMON_OPPORTUNITY',reason:reason||economic.kind,
   legId:l?.id??null,opportunityId:l&&economic?l.id+':'+economic.id:null,evidence};
 }
 return {version:VERSION,sourceAt:m.sourceAt,asOf:m.asOf,price:m.price,noise,scale,structure:q.structure,episode:q.episode,ma3:q.ma3,development:s.development,latestSuccessor:s.successors.at(-1)||null,hypotheses:out,brokerOrdersEnabled:false};
}
function observe(s,t,p,knownAt,bars,m,provenance='LIVE_FILE_OBSERVED'){
 if(!s||s.version!==VERSION||!p||p.ts<=s.sourceAt||p.ts>knownAt||knownAt<s.knownAt)return null;
 if(s.sourceAt&&p.ts-s.sourceAt>CFG.gapMs){s.legs={UP:null,DN:null};s.development=null;for(const r of Object.values(s.proofs))r.consumed=true;event(s,'COVERAGE_GAP',p.ts,knownAt,{});}
 for(const r of Object.values(s.proofs)){if(finite(r.firstPrice)&&['UP','DN'].includes(r.direction)){r.maxProgress=Math.max(r.maxProgress,k(r.direction)*(p.price-r.firstPrice));r.consumed=r.consumed||r.maxProgress>r.budget;}}
 if(m)development(s,t,p,m,bars,knownAt);
 const q0=T.observe(t,p,knownAt,bars,m,provenance);
 s.sourceAt=p.ts;s.knownAt=knownAt;
 if(!q0||!m){s.latest=null;return null;}
 updateLegs(s,m,t.points);
 const q=T.qualify(t,m,bars);
 s.latest=evaluate(s,t,q,m,bars);return s.latest;
}
function failurePermission(a,m,h){
 const loss=a.lastExit;if(!loss||!finite(loss.net)||loss.net>0)return {allowed:true,kind:'NO_FAILED_POSITION'};
 const c=actualCross(m),last=a.history?.at(-1),d=h.direction;
 if(c&&c.sourceAt>loss.at)return {allowed:true,kind:'NEW_CROSS_AFTER_EXIT'};
 // The exact observed Cross that caused the previous exit is a NEW event
 // for the opposite direction. Do not treat it as consumed by that exit.
 if(c&&last&&last.exitAt===loss.at&&last.direction!==side(d)&&c.direction===d&&last.exitReason==='V554_REAL_CROSS_ADVERSE_TRANSLATED'&&last.exitContext?.crossAt===c.sourceAt&&c.sourceAt>last.entryAt&&c.knownAt<=last.exitAt)
  return {allowed:true,kind:'CAUSAL_EXIT_CROSS_OPPOSITE'};
 const p=h.evidence.proof;
 if(p&&['TERRITORY_ACCEPTED_TRANSFER','DEFENDED_PRICE_RETEST'].includes(p.kind)&&p.sourceAt>loss.at&&p.knownAt<=m.asOf&&!p.maturity?.consumed&&
  (p.kind==='TERRITORY_ACCEPTED_TRANSFER'||h.evidence.reversing||h.evidence.baseProof?.kind==='OBSERVED_BREAK45_HELD'))
  return {allowed:true,kind:'NEW_PRODUCTIVE_TRANSFER'};
 return {allowed:false,kind:'WAIT_NEXT_CROSS15_AFTER_FAILED_CAMPAIGN'};
}
function candidate(m,q,a,price){
 if(!m||!q||q.version!==VERSION||q.sourceAt!==m.sourceAt||q.asOf>m.asOf||!finite(price))return D.action('WAIT','V555_COMMON_DATA_UNAVAILABLE');
 const candidates=Object.values(q.hypotheses).filter(h=>h.eligible);
 if(candidates.length!==1)return D.action('WAIT',candidates.length?'V555_RIVAL_HYPOTHESES':'V555_NO_COMMON_OPPORTUNITY',{contractRevision:VERSION,causes:Object.fromEntries(Object.entries(q.hypotheses).map(([d,h])=>[d,h.reason]))});
 const h=candidates[0],p=h.evidence.proof,sg=k(h.direction),noise=m.noise;
 const f=failurePermission(a,m,h);
 const wait=(reason)=>D.action('WAIT',reason,{contractRevision:VERSION,hypothesis:h,failurePermission:f});
 if(!f.allowed)return wait(f.kind);
 if(a.lastExit&&m.sourceAt<=a.lastExit.at)return wait('V555_NO_POST_EXIT_OBSERVATION');
 if(Math.abs(price-m.price)>noise*2)return wait('V555_PRICE_CHANGED_SINCE_OBSERVATION');
 if(!p||sg*(price-p.level)<=0)return wait('V555_PROOF_NOT_HELD_AT_FILL');
 if(sg*(price-p.level)>500)return wait('V555_DEFENDED_REFERENCE_OUTSIDE_RISK');
 if(p.maturity?.consumed||sg*(price-p.firstPrice)>p.maturity?.budget)return wait('V555_PROOF_CONSUMED_AT_FILL');
 const used=a.usedInitiatives?.[h.legId],prior=a.history?.at(-1);
 // Same leg cannot reuse a proof. A different accepted proof must have
 // become available after the exit. A new leg is not a reset of initiative.
 if(used&&(!p||!['TERRITORY_ACCEPTED_TRANSFER','DEFENDED_PRICE_RETEST'].includes(p.kind)||p.id===used.proofId||p.sourceAt<=Math.max(used.at,a.lastExit?.at||0)))return wait('V555_LEG_ALREADY_USED');
 if(prior&&prior.exitAt===a.lastExit?.at&&prior.direction===side(h.direction)&&p.sourceAt<=prior.exitAt)return wait('V555_PREVIOUS_POSITION_PROOF_CONSUMED');
 return D.action('ENTER_'+(h.direction==='UP'?'LONG':'SHORT'),h.reason,{contractRevision:VERSION,hypothesis:h,initiativeId:h.initiativeId,usageKey:h.legId,opportunityId:h.opportunityId,proofId:p.id,sourceAt:m.sourceAt,failurePermission:f});
}
module.exports={VERSION,CFG,initial,observe,evaluate,development,actualCross,updateLegs,defendedRetest,failurePermission,candidate};
