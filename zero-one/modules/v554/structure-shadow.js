'use strict';
// Non-authoritative research only. Market-owned memory, no trade input.
const VERSION='v554-structure-ma3-shadow-v0.1',MIN=60000;
const finite=Number.isFinite,sign=x=>x>0?1:x<0?-1:0,dir=x=>x>0?'UP':x<0?'DN':null,k=d=>d==='UP'?1:-1;
const med=q=>{const a=q.filter(finite).sort((a,b)=>a-b);return a.length?a[Math.floor(a.length/2)]:null;};
const round=x=>finite(x)?Math.round(x*1000)/1000:null;
const CFG=Object.freeze({windowMin:120,minPhaseMin:3,weakRetention:.25,minSamples:2,retain:.5,maCrosses:3,maNearTypical:1,maxGapMs:95000});
function initial(){return {version:VERSION,sourceAt:0,knownAt:0,points:[],phase:null,phases:[],episode:null,episodeNo:0,lastResolved:null,archives:[],events:[],latest:null};}
function event(s,type,at,knownAt,detail={}){const e={type,sourceAt:at,knownAt,...detail};s.events.push(e);s.events=s.events.slice(-80);return e;}
function ranges(q){return q.length?{low:Math.min(...q.map(x=>x.price)),high:Math.max(...q.map(x=>x.price)),fromAt:q[0].ts,toAt:q.at(-1).ts}:null;}
function extreme(q,field,up){if(!q.length)return null;const x=q.reduce((a,b)=>up?b[field]>a[field]?b:a:b[field]<a[field]?b:a);return {at:x.ts,value:x[field],price:x.price};}
function ma3(bars,asOf,price){
 const q=(bars||[]).filter(x=>x.closeAt<=asOf).slice(-21),b=q.at(-1);
 if(!b||asOf-b.closeAt>5*MIN||!finite(b.ma200))return {available:false,reason:'MA3_MISSING_OR_STALE'};
 const typical=med(q.slice(-20).map(x=>finite(x.high)&&finite(x.low)?x.high-x.low:null).filter(x=>x>0));
 const valid=q.slice(-15).filter(x=>finite(x.ma200)&&finite(x.price));
 const history=[];let crosses=0,touches=0,previous=null,streak=0;
 for(const x of valid){
  const side=sign(x.price-x.ma200),contiguous=previous&&x.closeAt-previous.closeAt===3*MIN;
  const cross=!!(contiguous&&side&&previous.side&&side!==previous.side);
  const touch=finite(x.low)&&finite(x.high)&&x.low<=x.ma200&&x.high>=x.ma200;
  if(cross)crosses++;if(touch)touches++;
  streak=contiguous&&side&&side===previous.side?streak+1:side?1:0;
  let type=cross?'CLOSE_CROSS_'+dir(side):touch&&contiguous&&previous.side===side&&side?'RETEST_HELD_'+dir(side):touch?'CONTACT':'AWAY';
  history.push({closeAt:x.closeAt,side:dir(side),ma:x.ma200,close:x.price,distance:round(x.price-x.ma200),type});
  previous={side,closeAt:x.closeAt};
 }
 const prior=q.at(-4),slope=prior&&finite(prior.ma200)&&b.closeAt-prior.closeAt===9*MIN?(b.ma200-prior.ma200)/9:null;
 const distance=price-b.ma200,near=finite(typical)&&typical>0&&Math.abs(distance)<=typical*CFG.maNearTypical;
 return {available:true,sourceAt:b.closeAt,level:b.ma200,lastClosePrice:b.price,priceDistance:round(distance),side:dir(distance),slope9m:round(slope),typical3m:round(typical),
  crosses45m:crosses,touches45m:touches,closedSide:dir(previous?.side),consecutiveCloses:streak,near,
  contested:valid.length>=12&&valid.every((x,j)=>!j||x.closeAt-valid[j-1].closeAt===3*MIN)&&crosses>=CFG.maCrosses,events:history.filter(x=>x.type!=='AWAY').slice(-8),basis:'LAST_CONFIRMED_MA3_VALUE_NOT_LIVE_MA'};
}
function finishPhase(s,at){
 const a=s.phase;if(!a||!a.direction)return;
 const move=k(a.direction)*(a.lastPrice-a.price0),duration=(a.lastAt-a.sourceAt)/MIN,ret=a.fav>0?move/a.fav:null;
 const p={...a,move,retained:ret,duration,failed:move<=0||(ret!==null&&ret<CFG.weakRetention)};
 if(duration>=CFG.minPhaseMin&&a.observedStart&&!a.interrupted){s.phases.push(p);s.phases=s.phases.slice(-36);}
}
function startEpisode(s,at,knownAt,source){
 // Only already observed phases/points; retain the wider common territory.
 const resolved=s.lastResolved?.at||0;
 const recent=s.phases.filter(x=>x.lastAt>=at-CFG.windowMin*MIN&&x.lastAt>resolved).slice(-3);
 const from=Math.max(resolved,at-CFG.windowMin*MIN,Math.min(at-45*MIN,recent[0]?.sourceAt??at-45*MIN));
 const r=ranges(s.points.filter(p=>p.ts>=from));
 if(!r)return;
 if(source?.range&&source.since<=at&&finite(source.range.low)&&finite(source.range.high)){r.low=Math.min(r.low,source.range.low);r.high=Math.max(r.high,source.range.high);}
 if(r.high<=r.low)return;
 const e={id:'CONTEST-'+(++s.episodeNo),since:at,knownAt,low:r.low,high:r.high,originalLow:r.low,originalHigh:r.high,fromAt:r.fromAt,
  trigger:source?'V554_MARKET_CONTEST':'OPPOSITE_FAILED_PHASES',phases:recent.map(x=>({at:x.sourceAt,direction:x.direction,failed:x.failed,move:x.move,retained:x.retained})),
  provisional:null,failures:[],coverageInterrupted:false};
 s.episode=e;event(s,'CONTEST_BEGINS',at,knownAt,{id:e.id,low:e.low,high:e.high,trigger:e.trigger});
}
function resolution(s,p,knownAt,bars,noise,typical){
 const e=s.episode;if(!e)return {state:'OPEN_MARKET'};
 const old=e.provisional,price=p.price;
 if(old){
  const d=old.direction,dist=k(d)*(price-old.level);
  if(dist < -noise){
   const failure={direction:d,firstAt:old.firstAt,failedAt:p.ts,level:old.level,peakPrice:old.peakPrice,acceptedAt:old.acceptedAt??null};
   e.failures.push(failure);e.failures=e.failures.slice(-30);
   // Preserve failed excursion as an observed outer reference, not a reset.
   if(d==='UP')e.high=Math.max(e.high,old.peakPrice);else e.low=Math.min(e.low,old.peakPrice);
   e.provisional=null;event(s,'CONTEST_REINTEGRATED',p.ts,knownAt,{id:e.id,...failure,low:e.low,high:e.high});
  }
 }
 if(!e.provisional){
  const d=price>e.high+noise?'UP':price<e.low-noise?'DN':null;
  if(!d)return {state:'CONTESTED',id:e.id};
  const level=d==='UP'?e.high:e.low;
  e.provisional={direction:d,level,firstAt:p.ts,firstPrice:price,peakPrice:price,held:0,acceptedAt:null};
  event(s,'PROVISIONAL_BREAK',p.ts,knownAt,{id:e.id,direction:d,level,price});
 }
 const a=e.provisional,d=a.direction,dist=k(d)*(price-a.level);
 if(k(d)*(price-a.peakPrice)>0)a.peakPrice=price;
 a.held=dist>noise?a.held+1:0;
 const favorable=k(d)*(a.peakPrice-a.level),ret=favorable>0?dist/favorable:null;
 // Only closed bars available AFTER the provisional break, not arbitrary
 // polling time. Price must still be outside. A close is not a guaranteed fill.
 const q=(bars||[]).filter(b=>b.closeAt>=a.firstAt&&b.closeAt<=knownAt&&finite(b.price));
 const last=q.at(-1),prior=q.at(-2);
 const closeHeld=!!(last&&knownAt-last.closeAt<=5*MIN&&k(d)*(last.price-a.level)>noise);
 const twoCloses=!!(closeHeld&&prior&&last.closeAt-prior.closeAt===3*MIN&&k(d)*(prior.price-a.level)>noise);
 const entireBar=!!(closeHeld&&finite(d==='UP'?last.low:last.high)&&k(d)*((d==='UP'?last.low:last.high)-a.level)>0);
 const accepted=a.held>=CFG.minSamples&&closeHeld&&ret!==null&&ret>=CFG.retain;
 if(accepted&&!a.acceptedAt){a.acceptedAt=p.ts;event(s,'CONTEST_ACCEPTANCE',p.ts,knownAt,{id:e.id,direction:d,level:a.level,price,retained:ret});}
 const resolved=accepted&&(twoCloses||entireBar&&finite(typical)&&dist>=typical);
 if(resolved){
  const done={id:e.id,at:p.ts,knownAt,direction:d,level:a.level,low:e.low,high:e.high,originalLow:e.originalLow,originalHigh:e.originalHigh,
   firstAt:a.firstAt,acceptedAt:a.acceptedAt,peakPrice:a.peakPrice,failures:e.failures.length,reason:twoCloses?'TWO_CLOSED_3M_OUTSIDE':'WHOLE_BAR_OUTSIDE_AND_EXTENSION'};
  s.lastResolved=done;s.archives.push({...e,resolved:done});s.archives=s.archives.slice(-30);s.episode=null;
  event(s,'CONTEST_RESOLVED',p.ts,knownAt,done);
  return {state:'RESOLVED',...done,retained:round(ret)};
 }
 return {state:accepted?'ACCEPTED_PROVISIONAL':'PROVISIONAL',id:e.id,direction:d,level:a.level,firstAt:a.firstAt,acceptedAt:a.acceptedAt,
  held:a.held,distance:round(dist),retained:round(ret),closeHeld,twoCloses,entireBar};
}
function observe(s,p,knownAt,bars,m=null){
 if(s.version!==VERSION||!p||![p.ts,p.price,p.L,p.B,knownAt].every(finite)||p.ts<=s.sourceAt||p.ts>knownAt||knownAt<s.knownAt)return null;
 const gap=s.sourceAt&&p.ts-s.sourceAt>CFG.maxGapMs;
 if(gap){s.phase=null;s.phases=[];if(s.episode){s.episode.provisional=null;s.episode.coverageInterrupted=true;}event(s,'COVERAGE_GAP',p.ts,knownAt);}
 s.points.push(p);s.points=s.points.filter(x=>x.ts>=p.ts-8*60*MIN);
 const d=dir(p.L-p.B),changed=d&&s.phase&&d!==s.phase.direction;
 if(changed)finishPhase(s,p.ts);
 if(d&&(!s.phase||changed))s.phase={direction:d,observedStart:!!changed,sourceAt:p.ts,price0:p.price,lastPrice:p.price,lastAt:p.ts,fav:0,low:p.price,high:p.price,Lmin:p.L,Lmax:p.L,Bmin:p.B,Bmax:p.B};
 if(s.phase&&d===s.phase.direction){const a=s.phase;a.lastAt=p.ts;a.lastPrice=p.price;a.fav=Math.max(a.fav,k(d)*(p.price-a.price0));a.low=Math.min(a.low,p.price);a.high=Math.max(a.high,p.price);a.Lmin=Math.min(a.Lmin,p.L);a.Lmax=Math.max(a.Lmax,p.L);a.Bmin=Math.min(a.Bmin,p.B);a.Bmax=Math.max(a.Bmax,p.B);}
 const recent=s.phases.filter(x=>x.lastAt>=p.ts-CFG.windowMin*MIN&&x.lastAt>(s.lastResolved?.at||0)).slice(-3);
 const failed=recent.filter(x=>x.failed);
 const existing=m?.suspension;
 if(!s.episode&&((existing&&existing.since<=p.ts&&existing.since>(s.lastResolved?.at||0))||(changed&&recent.length===3&&failed.length>=2&&new Set(failed.map(x=>x.direction)).size===2)))startEpisode(s,p.ts,knownAt,existing);
 const q=s.points.filter(x=>x.ts>=p.ts-60*MIN&&x.ts<p.ts),noise=Math.max(1,finite(m?.noise)?m.noise:med(q.slice(1).map((v,j)=>Math.abs(v.price-q[j].price)))||1);
 const ma=ma3(bars,knownAt,p.price),r=resolution(s,p,knownAt,bars,noise,ma.typical3m);
 const w=s.points.filter(x=>x.ts>=p.ts-120*MIN);
 const wave={previousCompleted:s.phases.at(-1)||null,previousOpposite:s.phases.filter(x=>x.direction!==d).at(-1)||null,
  observed120m:{Lhigh:extreme(w,'L',true),Llow:extreme(w,'L',false),Bhigh:extreme(w,'B',true),Blow:extreme(w,'B',false),priceRange:ranges(w)},
  basis:'OBSERVED_PHASE_EXTREMA_NO_MANDATORY_60_70_THRESHOLD'};
 s.sourceAt=p.ts;s.knownAt=knownAt;
 s.latest={version:VERSION,sourceAt:p.ts,asOf:knownAt,price:p.price,noise,ma3:ma,wave,structure:r,episode:s.episode?{id:s.episode.id,since:s.episode.since,low:s.episode.low,high:s.episode.high,originalLow:s.episode.originalLow,originalHigh:s.episode.originalHigh,failures:s.episode.failures,provisional:s.episode.provisional,coverageInterrupted:s.episode.coverageInterrupted}:null,lastResolved:s.lastResolved,
  brokerOrdersEnabled:false,decisionImpact:false};
 return s.latest;
}
function qualify(s,m){
 const a=s.latest;if(!a||!m||m.sourceAt!==a.sourceAt)return null;
 const gates={};
 for(const d of ['UP','DN']){
  const h=m.hypotheses[d],side=k(d),p=m.price,proof=h.evidence?.proof,anchor=h.crossAt??h.initiativeOrigin?.sourceAt;
  const q=finite(anchor)?s.points.filter(x=>x.ts>=anchor-120*MIN&&x.ts<anchor):[];
  const frontier=q.length&&q[0].ts<=anchor-120*MIN+CFG.maxGapMs?side*Math.max(...q.map(x=>side*x.price)):null;
  const outside=finite(frontier)&&side*(p-frontier)>a.noise;
  const accepted=a.structure.direction===d&&['ACCEPTED_PROVISIONAL','RESOLVED'].includes(a.structure.state);
  const transferred=accepted||outside;
  const ref=h.evidence?.priceVsPreviousExtreme;
  const recycled=finite(h.fromInitiative)&&h.fromInitiative<0&&finite(ref?.distanceVsTypical3m)&&ref.distanceVsTypical3m<=1&&['OBSERVED_BREAK15_HELD','OBSERVED_BREAK45_HELD'].includes(proof?.kind)&&!transferred;
  const terr=a.episode&&!accepted?'CONTEST_NOT_ACCEPTED':recycled?'INITIATIVE_CONTRADICTED_LOCAL_RETEST':null;
  const ma=a.ma3;
  const acceptedMA=ma.available&&ma.side===d&&ma.closedSide===d&&ma.consecutiveCloses>=2;
  // Approach/contact or repeated crossings are a local qualification,
  // not a rule prohibiting long below MA / short above MA. An independently
  // accepted territory transfer can supersede the MA3 test.
  const maInteraction=ma.available&&ma.near&&(ma.contested||ma.touches45m>0||ma.closedSide!==d||ma.side!==d||ma.consecutiveCloses<2);
  const confirmedOutside=outside&&ma.available&&finite(ma.lastClosePrice)&&side*(ma.lastClosePrice-frontier)>a.noise&&!a.episode;
  const maBlock=maInteraction&&!acceptedMA&&!accepted&&!confirmedOutside?(ma.contested?'MA3_CONTESTED_NO_ACCEPTANCE':'MA3_TEST_NOT_ACCEPTED'):null;
  gates[d]={territory:terr,ma3:maBlock,acceptedMA,maInteraction,confirmedOutside,frontier120m:frontier,distanceToFrontier:finite(frontier)?round(side*(p-frontier)):null,recycled,acceptedStructure:accepted,baseEligible:h.eligible,previousWave:a.wave.previousOpposite};
 }
 return {...a,gates};
}
function gated(m,q,variant){
 if(variant==='CONTROL'||!q)return m;
 return {...m,hypotheses:Object.fromEntries(Object.entries(m.hypotheses).map(([d,h])=>{
  const g=q.gates[d],why=(variant==='TERRITORY'||variant==='TERRITORY_MA3')&&g.territory||
    (variant==='MA3'||variant==='TERRITORY_MA3')&&g.ma3||null;
  return [d,{...h,eligible:!!h.eligible&&!why,structureShadow:{blocked:why,structure:q.structure,ma3:q.ma3,gates:g}}];
 }))};
}
module.exports={VERSION,CFG,initial,ma3,observe,qualify,gated};