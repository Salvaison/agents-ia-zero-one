'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const T=require('../../modules/v554/territory-v02'),P=require('../../modules/v554/paper'),M=require('../../modules/v554/market');
const t0=1800000000000,MIN=60000;
const b=(t,p,ma=100,low=p-5,high=p+5)=>({sourceAt:t-3*MIN,closeAt:t,price:p,ma200:ma,low,high});
const before=Array.from({length:21},(_,i)=>b(t0-(20-i)*3*MIN,100+(i%2?2:-2)));
const point=(t,p,L=1,B=0)=>({ts:t,price:p,L,B});
const market=(t,p,d='UP',crossAt=t-30000)=>({sourceAt:t,asOf:t,price:p,noise:2,geometry:{gapSide:d,k:{3:{L:d==='UP'?1:-1,G:d==='UP'?1:-1}},tactical:{side:d},conversion:{pm3:10}},
 liveCross:{type:'CROSS15_LIVE',direction:d,sourceAt:crossAt,knownAt:crossAt,price:p-10},
 hypotheses:Object.fromEntries(['UP','DN'].map(x=>[x,{direction:x,eligible:x===d,initiativeId:'I'+x,fromInitiative:10,knownActualCross:x===d,evidence:{local:true,tactical:true,proof:null}}]))});
function qualification(m,over={}){return {sourceAt:m.sourceAt,asOf:m.asOf,noise:2,structure:{state:'OPEN_MARKET'},ma3:{available:true},gates:{UP:{territory:null,ma3:null,transfer:{},...over},DN:{territory:null,ma3:null,transfer:{}}}};}
test('old envelope is immutable after a failed excursion, persists over Cross and over 120min',()=>{
 const s=T.initial(),suspension={since:t0,range:{low:90,high:110}};
 function obs(t,p,L=1,bars=before){const m=market(t,p);m.suspension=suspension;return T.observe(s,point(t,p,L),t,bars,m);}
 obs(t0,100);const id=s.episode.id;obs(t0+30000,115);
 obs(t0+60000,116,-1);obs(t0+90000,104,-1);
 assert.equal(s.episode.id,id);assert.equal(s.episode.originalHigh,110);assert.equal(s.episode.high,110);assert.equal(s.episode.failures[0].peakPrice,116);
 for(let i=4;i<=250;i++)obs(t0+i*30000,105,i%2?1:-1);
 assert.equal(s.episode.id,id);assert.equal(s.episode.originalHigh,110);
});
test('confirmed acceptance preserves first breakout time and price; re-integration reopens old bounds',()=>{
 const s=T.initial(),suspension={since:t0,range:{low:90,high:110}};
 const obs=(i,p,bs=before)=>{const t=t0+i*30000,m=market(t,p);m.suspension=suspension;return T.observe(s,point(t,p),t,bs,m);};
 obs(0,100);obs(1,115);obs(2,118);assert.equal(s.latest.structure.state,'PROVISIONAL');
 for(let i=3;i<6;i++)obs(i,118);
 const c1=[...before,b(t0+3*MIN,118,100,109,120)];
 assert.equal(obs(6,119,c1).structure.state,'ACCEPTED_PROVISIONAL');
 for(let i=7;i<12;i++)obs(i,119,c1);
 const c2=[...c1,b(t0+6*MIN,120,100,109,122)];
 assert.equal(obs(12,120,c2).structure.state,'RESOLVED');
 assert.equal(s.lastResolved.firstPrice,115);assert.equal(s.lastResolved.firstAt,t0+30000);
 for(let i=13;i<=18;i++)obs(i,102,[...c2,b(t0+9*MIN,102)]);
 assert.equal(s.episode.id,'TERRITORY2-1');assert.equal(s.episode.originalHigh,110);assert.ok(s.episode.failures.at(-1).afterResolution);
});
function phases(slope){
 const p=[];for(let i=0;i<6;i++){const t=t0+i*15*MIN;const up=i%2===0;
 p.push({direction:up?'UP':'DN',sourceAt:t,lastAt:t+10*MIN,highAt:t+5*MIN,lowAt:t+5*MIN,
 high:150+slope*(i*15+5),low:100+slope*(i*15+5)});}return p;
}
test('ascending and descending channel boundaries project in time, not horizontal breakouts',()=>{
 for(const slope of [1,-1]){
  const at=t0+90*MIN,c=T.fitChannel(phases(slope),at,10);
  assert.ok(c);assert.equal(c.kind,slope>0?'ASCENDING_CHANNEL':'DESCENDING_CHANNEL');assert.equal(c.slope,slope);
  const e={channel:c,originalHigh:150,originalLow:100};
  assert.equal(T.boundary(e,'UP',at+10*MIN)-T.boundary(e,'UP',at),10*slope);
  assert.equal(T.boundary(e,'DN',at+10*MIN)-T.boundary(e,'DN',at),10*slope);
 }
 const bad=phases(1);bad[5].low-=200;assert.equal(T.fitChannel(bad,t0+90*MIN,10),null);
});
test('failure lock waits for next actual Cross after exit, not E15 or a recycled candidate',()=>{
 const at=t0+MIN,loss={lastExit:{at:t0,net:-2}};
 let m=market(at,120,'UP',t0-1),q=qualification(m);
 m.parentE15={sourceAt:at,direction:'UP'};
 assert.equal(T.gate({},m,q,loss,120).blocked,'WAIT_NEXT_CROSS15_AFTER_FAILED_CAMPAIGN');
 m.liveCross.sourceAt=t0+1;m.liveCross.knownAt=t0+1;
 assert.equal(T.gate({},m,q,loss,120).market.hypotheses.UP.eligible,true);
 q.gates.UP.territory='CONTEST_NOT_ACCEPTED';assert.equal(T.gate({},m,q,loss,120).blocked,'CONTEST_NOT_ACCEPTED');
});
test('exception requires fresh accepted exterior transfer initiated after failure, held at fill',()=>{
 const at=t0+MIN,loss={lastExit:{at:t0,net:-2}},m=market(at,120,'UP',t0-1);
 const q=qualification(m,{transfer:{held:true,fresh:true,level:110,firstAt:t0+1,acceptedAt:t0+30000,travel:10}});
 assert.equal(T.gate({},m,q,loss,120).market.hypotheses.UP.eligible,true);
 assert.equal(T.gate({},m,q,loss,109).blocked,'TRANSFER_NOT_HELD_AT_FILL');
 q.gates.UP.transfer.firstAt=t0-1;assert.equal(T.gate({},m,q,loss,120).blocked,'WAIT_NEXT_CROSS15_AFTER_FAILED_CAMPAIGN');
 q.gates.UP.transfer.firstAt=t0+1;q.gates.UP.transfer.fresh=false;
 assert.equal(T.gate({},m,q,loss,120).blocked,'WAIT_NEXT_CROSS15_AFTER_FAILED_CAMPAIGN');
});
test('mature transfer blocks chasing despite a new local proof',()=>{
 const s=T.initial(),at=t0+15*MIN,m=market(at,250);
 m.hypotheses.UP.evidence.proof={kind:'OBSERVED_BREAK45_HELD',sourceAt:at,level:240,price:250};
 s.latest={sourceAt:at,asOf:at,price:250,noise:2,ma3:{available:true,near:false,side:'UP',lastClosePrice:250},
  structure:{state:'OPEN_MARKET'},episode:null,wave:{previousOpposite:null}};
 const r={id:'old',at:t0+2*MIN,direction:'UP',firstAt:t0,firstPrice:115,acceptedAt:t0+MIN,peakPrice:130};
 s.resolvedEpisode={originalLow:90,originalHigh:110,resolved:r};
 const q=T.qualify(s,m,[b(at,250)]);
 assert.equal(q.gates.UP.territory,'RESOLUTION_ALREADY_CONSUMED');
});
test('data gap cannot turn territory into proof, no future bar used by MA3',()=>{
 const s=T.initial(),m=market(t0,100);m.suspension={since:t0,range:{low:90,high:110}};
 T.observe(s,point(t0,100),t0,before,m);
 T.observe(s,point(t0+30000,116),t0+30000,before,null);
 T.observe(s,point(t0+10*MIN,100),t0+10*MIN,[...before,b(t0+11*MIN,150)],null);
 assert.equal(s.episode.coverageInterrupted,true);assert.equal(s.episode.provisional,null);assert.equal(s.latest.ma3.available,false);
});
test('native PAPER admission uses gates but hard risk on an open position bypasses all admission gates',()=>{
 const at=t0+MIN,old={engine:'V553',mode:'PAPER_ONLY',brokerOrdersEnabled:false,version:'v5.5.3-paper-ledger-v1',policyVersion:'v5.5.3-live-causal-price-market-paper-v1',startedAt:t0-1000,lastObservationAt:t0-1,completed:0,wins:0,losses:0,capitalUsd:1000,notionalUsd:1500,equityUsd:1000,realizedUsd:0,feesUsd:0,history:[],lastExit:null,lastAction:null,migratedFrom:{engine:'V552'},position:null};
 const base=M.initial(t0-10000);base.latest={...market(t0-1,60000),brokerOrdersEnabled:false};
 const s=P.fromV553(old,base,{oldProcessStopped:true,sourceHash:'abc',frozenSourceHash:'abc',handoffAt:t0});
 s.admissionPolicyVersion=T.VERSION;s.territoryActivatedAt=t0;s.territoryMemory=T.initial();
 let m=market(at,60000);s.territoryQualification=qualification(m,{territory:'CONTEST_NOT_ACCEPTED'});
 let out=P.step(s,m,{ts:at,price:60000,fresh:true,healthy:true,bars:{}});
 assert.equal(out.decision.reason,'CONTEST_NOT_ACCEPTED');assert.equal(s.position,null);
 m=market(at+30000,60000);s.territoryQualification=qualification(m);
 out=P.step(s,m,{ts:at+30000,price:60000,fresh:true,healthy:true,bars:{}});
 assert.equal(out.decision.action,'ENTER_LONG');assert.equal(s.position.admissionPolicyVersion,T.VERSION);
 s.territoryQualification=null;
 out=P.step(s,null,{ts:at+60000,price:59499,fresh:true,healthy:false,bars:{}});
 assert.equal(out.trade.exitReason,'V554_HARD_RISK_500_BTC_PRICE_USD');assert.equal(out.trade.admissionPolicyVersion,T.VERSION);assert.equal(s.newPolicyClosed,1);P.verify(s);
});
