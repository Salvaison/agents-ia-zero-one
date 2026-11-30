'use strict';
// V554 PAPER admission extension. No orders; market memory does not read accounts.
// v0.1 stays unchanged as a prospective comparator.
const S=require('./structure-shadow'),D=require('./decision');
const VERSION='v554-territory-ma3-v0.2',MIN=60000,finite=Number.isFinite;
const k=d=>d==='UP'?1:-1,dir=x=>x>0?'UP':x<0?'DN':null;
const CFG=Object.freeze({...S.CFG,historyMin:480,proofMin:12,proofUsd:100});
const round=x=>finite(x)?Math.round(x*1000)/1000:null;
const med=q=>{const a=q.filter(finite).sort((a,b)=>a-b);return a.length?a[Math.floor(a.length/2)]:null;};
const range=q=>q.length?{low:Math.min(...q.map(x=>x.price)),high:Math.max(...q.map(x=>x.price)),fromAt:q[0].ts,toAt:q.at(-1).ts}:null;
function initial(){return {...S.initial(),version:VERSION,bootstrapObservations:0,liveObservations:0,recoveredObservations:0};}
function event(s,type,at,knownAt,detail={}){const e={type,sourceAt:at,knownAt,provenance:s.provenance,...detail};s.events.push(e);s.events=s.events.slice(-120);return e;}
function extremum(q,f,up){if(!q.length)return null;const p=q.reduce((a,b)=>(up?b[f]>a[f]:b[f]<a[f])?b:a);return {at:p.ts,value:p[f],price:p.price};}
function finish(s){
 const a=s.phase;if(!a)return;
 const move=k(a.direction)*(a.lastPrice-a.price0),duration=(a.lastAt-a.sourceAt)/MIN,retained=a.fav>0?move/a.fav:null;
 if(a.observedStart&&duration>=CFG.minPhaseMin)s.phases=[...s.phases,{...a,move,duration,retained,failed:move<=0||(retained!==null&&retained<CFG.weakRetention)}].slice(-48);
}
// Independent regression of confirmed phase highs/lows, then parallel
// envelope. Only completed phases, no fit through future pivots.
// Reject poor or divergent fits; a channel alone never suspends trading.
function fitChannel(phases,at,typical){
 if(!finite(typical)||typical<=0)return null;
 const q=phases.filter(x=>x.lastAt<=at&&x.sourceAt>=at-CFG.historyMin*MIN).slice(-8);
 const highs=q.filter(x=>x.direction==='UP'&&finite(x.highAt)).map(x=>({t:(x.highAt-at)/MIN,p:x.high}));
 const lows=q.filter(x=>x.direction==='DN'&&finite(x.lowAt)).map(x=>({t:(x.lowAt-at)/MIN,p:x.low}));
 if(highs.length<2||lows.length<2)return null;
 const fit=a=>{const t=a.reduce((n,x)=>n+x.t,0)/a.length,p=a.reduce((n,x)=>n+x.p,0)/a.length,den=a.reduce((n,x)=>n+(x.t-t)**2,0);
  return den>0?a.reduce((n,x)=>n+(x.t-t)*(x.p-p),0)/den:null;};
 const h=fit(highs),l=fit(lows);
 if(!finite(h)||!finite(l)||h*l<=0)return null;
 const slope=(h+l)/2,span=Math.max(...highs.concat(lows).map(x=>x.t))-Math.min(...highs.concat(lows).map(x=>x.t));
 if(span<=0||Math.abs(slope)*span<typical||Math.abs(h-l)*span>typical*2)return null;
 const hh=highs.map(x=>x.p-slope*x.t),ll=lows.map(x=>x.p-slope*x.t);
 if(Math.max(...hh)-Math.min(...hh)>typical*2||Math.max(...ll)-Math.min(...ll)>typical*2)return null;
 const high=Math.max(...hh),low=Math.min(...ll);
 if(high-low<typical)return null;
 return {kind:slope>0?'ASCENDING_CHANNEL':'DESCENDING_CHANNEL',anchorAt:at,slope,low,high,fromAt:q[0].sourceAt,
  highSlope:h,lowSlope:l,highTouches:highs.length,lowTouches:lows.length,fitSpanMin:span};
}
function boundary(e,d,at){
 const c=e.channel;if(c)return (d==='UP'?c.high:c.low)+c.slope*(at-c.anchorAt)/MIN;
 return d==='UP'?e.originalHigh:e.originalLow;
}
function start(s,p,knownAt,source,typical){
 const at=p.ts,last=s.lastResolved?.at||0;
 // 120 min is a detection horizon, not the age of a territory. Include
 // entire contributing phases (up to available 8h), retain frozen anchors.
 const recent=s.phases.filter(x=>x.lastAt>=at-CFG.windowMin*MIN&&x.lastAt>last).slice(-3);
 const from=Math.max(last,at-CFG.historyMin*MIN,Math.min(at-45*MIN,recent[0]?.sourceAt??at-45*MIN));
 const q=s.points.filter(x=>x.ts>=from),r=range(q);if(!r)return;
 if(source?.range&&source.since<=at&&finite(source.range.low)&&finite(source.range.high)){
  r.low=Math.min(r.low,source.range.low);r.high=Math.max(r.high,source.range.high);
 }
 if(r.high<=r.low)return;
 const c=fitChannel(s.phases.filter(x=>x.sourceAt>=last),at,typical);
 // Require historical raw price containment, not just 2 fitted pairs.
 // Most points must fall inside the projected channel, with local noise.
 let channel=null;
 if(c){const v=s.points.filter(x=>x.ts>=c.fromAt&&x.ts<=at);
  const inside=v.filter(x=>x.price>=c.low+c.slope*(x.ts-at)/MIN-typical&&x.price<=c.high+c.slope*(x.ts-at)/MIN+typical).length;
  if(v.length>=20&&inside/v.length>=.8)channel={...c,containment:inside/v.length};
 }
 const e={id:'TERRITORY2-'+(++s.episodeNo),since:at,knownAt,fromAt:r.fromAt,originalLow:r.low,originalHigh:r.high,low:r.low,high:r.high,channel,
  trigger:source?'V554_MARKET_CONTEST':'OPPOSITE_FAILED_PHASES',phases:recent.map(x=>({sourceAt:x.sourceAt,direction:x.direction,move:x.move,failed:x.failed})),
  provisional:null,failures:[],coverageInterrupted:false};
 s.episode=e;event(s,'CONTEST_BEGINS',at,knownAt,{id:e.id,low:r.low,high:r.high,channel});
}
function resolution(s,p,knownAt,bars,noise,typical){
 const e=s.episode;if(!e)return {state:'OPEN_MARKET'};
 const price=p.price,at=p.ts,old=e.provisional;
 if(old&&k(old.direction)*(price-boundary(e,old.direction,at)) < -noise){
  const failed={direction:old.direction,firstAt:old.firstAt,failedAt:at,level:old.level,peakPrice:old.peakPrice,peakOutside:old.peakOutside,acceptedAt:old.acceptedAt??null};
  // Do NOT widen the range to a failed spike. Record it as a rejected
  // excursion, retaining both original bounds and channel projection.
  e.failures=[...e.failures,failed].slice(-48);e.provisional=null;
  event(s,'CONTEST_REINTEGRATED',at,knownAt,{id:e.id,...failed,originalLow:e.originalLow,originalHigh:e.originalHigh});
 }
 if(!e.provisional){
  const d=price>boundary(e,'UP',at)+noise?'UP':price<boundary(e,'DN',at)-noise?'DN':null;
  if(!d)return {state:'CONTESTED',id:e.id};
  const level=boundary(e,d,at);
  e.provisional={direction:d,level,firstAt:at,firstPrice:price,peakPrice:price,peakOutside:0,held:0,acceptedAt:null};
  event(s,'PROVISIONAL_BREAK',at,knownAt,{id:e.id,direction:d,level,price});
 }
 const a=e.provisional,d=a.direction,level=boundary(e,d,at),dist=k(d)*(price-level);
 if(k(d)*(price-a.peakPrice)>0)a.peakPrice=price;
 a.peakOutside=Math.max(a.peakOutside,dist);a.held=dist>noise?a.held+1:0;
 const ret=a.peakOutside>0?dist/a.peakOutside:null;
 const q=bars.filter(b=>b.closeAt>=a.firstAt&&b.closeAt<=knownAt&&finite(b.price)),last=q.at(-1),prior=q.at(-2);
 const closeHeld=!!(last&&knownAt-last.closeAt<=5*MIN&&k(d)*(last.price-boundary(e,d,last.closeAt))>noise);
 const twoCloses=!!(closeHeld&&prior&&last.closeAt-prior.closeAt===3*MIN&&k(d)*(prior.price-boundary(e,d,prior.closeAt))>noise);
 // Whole candle outside even at the more demanding of its two time boundaries.
 const edge=last?Math.max(k(d)*boundary(e,d,last.closeAt),k(d)*boundary(e,d,last.closeAt-3*MIN)):null;
 const entire=!!(closeHeld&&finite(d==='UP'?last.low:last.high)&&k(d)*(d==='UP'?last.low:last.high)>edge);
 const accepted=a.held>=CFG.minSamples&&closeHeld&&ret!==null&&ret>=CFG.retain;
 if(!accepted)a.acceptedAt=null;
 if(accepted&&!a.acceptedAt){a.acceptedAt=at;event(s,'CONTEST_ACCEPTANCE',at,knownAt,{id:e.id,direction:d,level,price,retained:ret});}
 if(accepted&&(twoCloses||entire&&finite(typical)&&dist>=typical)){
  const done={id:e.id,at,knownAt,direction:d,level,firstAt:a.firstAt,firstPrice:a.firstPrice,firstLevel:a.level,acceptedAt:a.acceptedAt,peakPrice:a.peakPrice,
   peakOutside:a.peakOutside,low:e.originalLow,high:e.originalHigh,channel:e.channel,failures:e.failures.length,reason:twoCloses?'TWO_CLOSED_3M_OUTSIDE':'WHOLE_BAR_OUTSIDE_AND_EXTENSION'};
  s.lastResolved=done;s.resolvedEpisode={...e,resolved:done,provisional:null,returnCount:0};s.archives=[...s.archives,s.resolvedEpisode].slice(-32);s.episode=null;
  event(s,'CONTEST_RESOLVED',at,knownAt,done);return {state:'RESOLVED',...done,retained:round(ret)};
 }
 return {state:accepted?'ACCEPTED_PROVISIONAL':'PROVISIONAL',id:e.id,direction:d,level,firstAt:a.firstAt,firstPrice:a.firstPrice,firstLevel:a.level,acceptedAt:a.acceptedAt,peakPrice:a.peakPrice,peakOutside:a.peakOutside,held:a.held,distance:round(dist),retained:round(ret),closeHeld,twoCloses};
}
function observe(s,p,knownAt,bars,m=null,provenance='LIVE_FILE_OBSERVED'){
 if(s.version!==VERSION||!p||![p.ts,p.price,p.L,p.B,knownAt].every(finite)||p.ts<=s.sourceAt||p.ts>knownAt||knownAt<s.knownAt)return null;
 s.provenance=provenance;
 if(provenance==='LIVE_FILE_OBSERVED')s.liveObservations++;else if(provenance==='BOOTSTRAP_CLOSE_PROXY')s.bootstrapObservations++;else s.recoveredObservations++;
 if(s.sourceAt&&p.ts-s.sourceAt>CFG.maxGapMs){s.phase=null;s.phases=[];if(s.episode){s.episode.provisional=null;s.episode.coverageInterrupted=true;}if(s.resolvedEpisode)s.resolvedEpisode.returnCount=0;event(s,'COVERAGE_GAP',p.ts,knownAt);}
 s.points.push(p);s.points=s.points.filter(x=>x.ts>=p.ts-CFG.historyMin*MIN);
 const d=dir(p.L-p.B),changed=d&&s.phase&&d!==s.phase.direction;
 if(changed)finish(s);
 if(d&&(!s.phase||changed))s.phase={direction:d,observedStart:!!changed,sourceAt:p.ts,price0:p.price,lastPrice:p.price,lastAt:p.ts,fav:0,low:p.price,high:p.price,lowAt:p.ts,highAt:p.ts,Lmin:p.L,Lmax:p.L,Bmin:p.B,Bmax:p.B};
 if(s.phase&&d===s.phase.direction){const a=s.phase;a.lastAt=p.ts;a.lastPrice=p.price;a.fav=Math.max(a.fav,k(d)*(p.price-a.price0));
  if(p.price<a.low){a.low=p.price;a.lowAt=p.ts;}if(p.price>a.high){a.high=p.price;a.highAt=p.ts;}a.Lmin=Math.min(a.Lmin,p.L);a.Lmax=Math.max(a.Lmax,p.L);a.Bmin=Math.min(a.Bmin,p.B);a.Bmax=Math.max(a.Bmax,p.B);}
 const ma=S.ma3(bars,knownAt,p.price),q=s.points.filter(x=>x.ts>=p.ts-60*MIN&&x.ts<p.ts);
 const noise=Math.max(1,finite(m?.noise)?m.noise:med(q.slice(1).map((v,j)=>Math.abs(v.price-q[j].price)))||1);
 // A resolved episode remains an economic reference. Re-entry is not an
 // automatic new envelope; confirmed return restores the original contest.
 const old=s.resolvedEpisode;
 if(!s.episode&&old){
  const side=old.resolved.direction,inside=k(side)*(p.price-boundary(old,side,p.ts)) < -noise;
  old.returnCount=inside?(old.returnCount||0)+1:0;
  const last=bars.filter(b=>b.closeAt<=knownAt).at(-1);
  if(old.returnCount>=2&&last&&last.closeAt>old.resolved.at&&knownAt-last.closeAt<=5*MIN&&k(side)*(last.price-boundary(old,side,last.closeAt)) < -noise){
   const f={direction:side,firstAt:old.resolved.firstAt,failedAt:p.ts,level:old.resolved.firstLevel,peakPrice:old.resolved.peakPrice,acceptedAt:old.resolved.acceptedAt,afterResolution:true};
   s.episode={...old,provisional:null,failures:[...old.failures,f].slice(-48),resolved:null,returnCount:0};s.resolvedEpisode=null;
   event(s,'CONTEST_REOPENED',p.ts,knownAt,{id:old.id,...f});
  }
 }
 const recent=s.phases.filter(x=>x.lastAt>=p.ts-CFG.windowMin*MIN&&x.lastAt>(s.lastResolved?.at||0)).slice(-3);
 const failed=recent.filter(x=>x.failed),existing=m?.suspension;
 if(!s.episode&&((existing&&existing.since<=p.ts&&existing.since>(s.lastResolved?.at||0))||(changed&&recent.length===3&&failed.length>=2&&new Set(failed.map(x=>x.direction)).size===2))){
  start(s,p,knownAt,existing,ma.typical3m);if(s.episode)s.resolvedEpisode=null;
 }
 if(s.episode&&changed&&!s.episode.channel&&!s.episode.provisional&&!s.episode.failures.length){
  const c=fitChannel(s.phases.filter(x=>x.sourceAt>=s.episode.fromAt),p.ts,ma.typical3m);
  if(c){const v=s.points.filter(x=>x.ts>=c.fromAt&&x.ts<=p.ts);
   const inside=v.filter(x=>x.price>=c.low+c.slope*(x.ts-p.ts)/MIN-ma.typical3m&&x.price<=c.high+c.slope*(x.ts-p.ts)/MIN+ma.typical3m).length;
   if(v.length>=20&&inside/v.length>=.8){s.episode.channel={...c,containment:inside/v.length};event(s,'CHANNEL_IDENTIFIED',p.ts,knownAt,{id:s.episode.id,channel:s.episode.channel});}
  }
 }
 const r=resolution(s,p,knownAt,bars,noise,ma.typical3m),w=s.points.filter(x=>x.ts>=p.ts-120*MIN);
 const wave={previousCompleted:s.phases.at(-1)||null,previousOpposite:s.phases.filter(x=>x.direction!==d).at(-1)||null,
  observed120m:{Lhigh:extremum(w,'L',true),Llow:extremum(w,'L',false),Bhigh:extremum(w,'B',true),Blow:extremum(w,'B',false),priceRange:range(w)},observed8h:range(s.points),basis:'OBSERVED_EXTREMA_NO_60_70_VETO'};
 const e=s.episode;
 s.sourceAt=p.ts;s.knownAt=knownAt;
 s.latest={version:VERSION,sourceAt:p.ts,asOf:knownAt,price:p.price,noise,ma3:ma,wave,structure:r,
  episode:e?{id:e.id,since:e.since,fromAt:e.fromAt,low:boundary(e,'DN',p.ts),high:boundary(e,'UP',p.ts),originalLow:e.originalLow,originalHigh:e.originalHigh,channel:e.channel,failures:e.failures,provisional:e.provisional,coverageInterrupted:e.coverageInterrupted}:null,
  lastResolved:s.lastResolved,brokerOrdersEnabled:false,decisionImpact:false,provenance};
 return s.latest;
}
function qualify(s,m,bars){
 const q=S.qualify(s,m);if(!q)return null;
 const a=s.latest,at=a.sourceAt,price=a.price,noise=a.noise,latest=(bars||[]).filter(b=>b.closeAt<=a.asOf).at(-1);
 const context=s.episode||s.resolvedEpisode;
 for(const d of ['UP','DN']){
  const g=q.gates[d],h=m.hypotheses[d],proof=h.evidence?.proof;
  const active=a.structure.direction===d&&['ACCEPTED_PROVISIONAL','RESOLVED'].includes(a.structure.state)?a.structure:null;
  const r=s.resolvedEpisode?.resolved?.direction===d?s.resolvedEpisode.resolved:null;
  const transfer=active||r;
  const level=context?boundary(context,d,at):null;
  const held=!!(transfer&&finite(level)&&k(d)*(price-level)>noise);
  const age=transfer?(at-transfer.firstAt)/MIN:null,travel=transfer?k(d)*(price-transfer.firstPrice):null;
  // A later retest must be a different economic event, not another local
  // BREAK15/45. It must exceed the earlier peak and be confirmed.
  const renewal=!!(r&&proof?.kind==='RECLAIM_AFTER_OBSERVED_RESPIRATION'&&proof.sourceAt>r.at&&
   (at-proof.sourceAt)/MIN<=CFG.proofMin&&k(d)*(price-proof.price)<=CFG.proofUsd&&k(d)*(proof.level-r.peakPrice)>=0&&latest&&latest.closeAt>=proof.sourceAt&&a.asOf-latest.closeAt<=5*MIN&&k(d)*(latest.price-proof.level)>noise&&k(d)*(price-proof.level)>noise);
  const fresh=held&&age<=CFG.proofMin&&travel<=CFG.proofUsd;
  // Do not chase an old resolution. For a still-held original context,
  // enforce freshness only until an opposite actual Cross after resolution
  // gives a new direction a chance (old context remains for re-integration).
  const sameResolution=!!(transfer&&(!r||!m.liveCross?.sourceAt||m.liveCross.sourceAt<=r.at||m.liveCross.direction===d));
  if(transfer&&sameResolution&&!held)g.territory=g.territory||'RESOLUTION_TERRITORY_NO_LONGER_HELD';
  if(transfer&&sameResolution&&held&&!fresh&&!renewal)g.territory=g.territory||'RESOLUTION_ALREADY_CONSUMED';
  // This includes open-market exceptions only when the larger frontier
  // actually holds in a closed candle, not just a local 45m proof.
  const exterior=!!(!a.episode&&g.confirmedOutside&&proof&&h.evidence?.majorProof&&latest&&latest.closeAt>=proof.sourceAt&&a.asOf-latest.closeAt<=5*MIN);
  g.transfer={held,fresh,renewal,ageMin:round(age),travel:round(travel),level,firstAt:transfer?.firstAt??null,acceptedAt:transfer?.acceptedAt??null,exterior,proofAt:proof?.sourceAt??null};
 }
 return q;
}
function gate(s,m,q,account,price){
 if(!q||q.sourceAt!==m?.sourceAt||q.asOf>m.asOf)return {market:null,blocked:'TERRITORY_DATA_UNAVAILABLE'};
 if(!q.ma3?.available)return {market:null,blocked:'MA3_DATA_UNAVAILABLE'};
 const loss=account.lastExit&&finite(account.lastExit.net)&&account.lastExit.net<=0?account.lastExit:null;
 const cross=m.liveCross;
 const nextCross=!!(loss&&cross?.type==='CROSS15_LIVE'&&finite(cross.sourceAt)&&cross.sourceAt>loss.at&&cross.sourceAt<=m.sourceAt&&cross.knownAt<=m.asOf&&cross.direction===m.geometry.gapSide&&m.hypotheses[cross.direction]?.knownActualCross);
 const gates={};
 const hypotheses=Object.fromEntries(Object.entries(m.hypotheses).map(([d,h])=>{
  const g=q.gates[d],t=g.transfer||{},sg=k(d);
  const exception=!!(loss&&h.evidence?.local&&h.evidence?.tactical&&
   (t.held&&t.fresh&&t.firstAt>loss.at&&t.acceptedAt>loss.at&&sg*(price-t.level)>q.noise||
    t.exterior&&t.proofAt>loss.at&&finite(g.frontier120m)&&sg*(price-g.frontier120m)>q.noise));
  let why=g.territory||g.ma3||null;
  if(!why&&t.held&&finite(t.level)&&sg*(price-t.level)<=q.noise)why='TRANSFER_NOT_HELD_AT_FILL';
  if(!why&&t.fresh&&!t.renewal&&finite(t.travel)&&t.travel+sg*(price-m.price)>CFG.proofUsd)why='RESOLUTION_ALREADY_CONSUMED_AT_FILL';
  if(!why&&loss&&!nextCross&&!exception)why='WAIT_NEXT_CROSS15_AFTER_FAILED_CAMPAIGN';
  gates[d]={...g,blocked:why,failedCampaign:loss?{at:loss.at,net:loss.net,nextCross,productiveException:exception}:null};
  return [d,{...h,eligible:!!h.eligible&&!why,structurePaper:{version:VERSION,blocked:why,structure:q.structure,ma3:q.ma3,gates:gates[d]}}];
 }));
 const blocked=Object.values(m.hypotheses).some(h=>h.eligible)&&!Object.values(hypotheses).some(h=>h.eligible)?Object.values(gates).filter((g,i)=>Object.values(m.hypotheses)[i].eligible).map(g=>g.blocked).filter(Boolean).join('|'):null;
 return {market:{...m,hypotheses},gates,blocked};
}
module.exports={VERSION,CFG,initial,fitChannel,boundary,observe,qualify,gate};