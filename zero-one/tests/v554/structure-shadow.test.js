'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const S=require('../../modules/v554/structure-shadow'),R=require('../../modules/v554/structure-shadow-runner'),A=require('../../modules/v554/account');
const t0=1800000000000,MIN=60000;
const point=(t,p,L=1,B=0)=>({ts:t,price:p,L,B});
function b(t,price,ma=100,lo=price-5,hi=price+5){return {sourceAt:t-3*MIN,closeAt:t,price,ma200:ma,low:lo,high:hi};}
const before=Array.from({length:18},(_,i)=>b(t0-(17-i)*3*MIN,100+(i%2?2:-2),100));
function m(t,p,suspension=null){return {sourceAt:t,asOf:t,price:p,noise:2,suspension,hypotheses:{UP:{direction:'UP',eligible:true,initiativeId:'UP1',fromInitiative:20,evidence:{proof:null}},DN:{direction:'DN',eligible:false,initiativeId:'DN1',fromInitiative:0,evidence:{proof:null}}}};}
test('MA3 closed candles only, crossings, slope, near and unavailable when stale',()=>{
 const q=S.ma3([...before,b(t0+3*MIN,150,140)],t0,101);
 assert.equal(q.level,100);assert.equal(q.crosses45m,14);assert.equal(q.contested,true);assert.equal(q.near,true);assert.equal(q.side,'UP');
 assert.equal(S.ma3(before,t0+6*MIN,101).available,false);
 const gap=before.filter(x=>x.closeAt!==t0-6*MIN);
 assert.equal(S.ma3(gap,t0,101).contested,false);
});
test('episode survives recross; two samples are not acceptance; false excursion retained',()=>{
 const s=S.initial(),susp={since:t0,range:{low:90,high:110}};
 const run=(i,p,L=1,B=0,bs=before)=>{const t=t0+i*30000;return S.observe(s,point(t,p,L,B),t,bs,m(t,p,susp));};
 run(0,100);const id=s.episode.id;
 assert.equal(run(1,115).structure.state,'PROVISIONAL');
 assert.equal(run(2,116,-1,0).structure.state,'PROVISIONAL');
 assert.equal(s.episode.id,id);
 assert.equal(run(3,105).structure.state,'CONTESTED');
 assert.equal(s.episode.high,116);assert.equal(s.episode.originalHigh,110);assert.equal(s.episode.failures.length,1);
 run(4,120);run(5,123);
 const bs=[...before,b(t0+3*MIN,122,100,114,124)];
 const q=run(6,123,1,0,bs);
 assert.equal(q.structure.state,'ACCEPTED_PROVISIONAL');assert.equal(s.episode.id,id);
 for(let i=7;i<12;i++)run(i,123,1,0,bs);
 const z=run(12,125,1,0,[...bs,b(t0+6*MIN,124,100,120,126)]);
 assert.equal(z.structure.state,'RESOLVED');assert.equal(s.episode,null);assert.equal(s.lastResolved.id,id);
 run(13,125);assert.equal(s.episode,null);
});
test('market gate does not mutate or invent a candidate and does not veto MA side alone',()=>{
 const s=S.initial(),a=m(t0,101,{since:t0,range:{low:90,high:110}});
 S.observe(s,point(t0,101),t0,before,a);
 const q=S.qualify(s,a),raw=JSON.stringify(a);
 assert.equal(q.gates.UP.territory,'CONTEST_NOT_ACCEPTED');
 assert.equal(S.gated(a,q,'TERRITORY').hypotheses.UP.eligible,false);
 assert.equal(S.gated(a,q,'CONTROL').hypotheses.UP.eligible,true);
 assert.equal(S.gated(a,q,'TERRITORY_MA3').hypotheses.DN.eligible,false);
 assert.equal(JSON.stringify(a),raw);
 const fresh=S.initial(),far=m(t0,70);far.hypotheses.UP.fromInitiative=10;
 S.observe(fresh,point(t0,70),t0,before,far);
 const y=S.qualify(fresh,far);assert.equal(y.ma3.side,'DN');assert.equal(y.gates.UP.ma3,null);
});
test('coverage gaps preserve contest without inventing phase; duplicates rejected',()=>{
 const s=S.initial();S.observe(s,point(t0,100),t0,before,m(t0,100,{since:t0,range:{low:90,high:110}}));
 S.observe(s,point(t0+30000,120),t0+30000,before,m(t0+30000,120));
 assert.equal(S.observe(s,point(t0+30000,130),t0+30000,before,null),null);
 S.observe(s,point(t0+5*MIN,101,-1,0),t0+5*MIN,before,null);
 assert.equal(s.episode.coverageInterrupted,true);assert.equal(s.episode.provisional,null);assert.equal(s.phases.length,0);
});
test('MA3 qualification cannot turn off protection on an open shadow position',()=>{
 const a=A.initial(t0);a.position={direction:'long',entryAt:t0,entryPrice:60000,entryFeeUsd:.75,notionalUsd:1500,initiativeId:'i',mfePriceUsd:0,maePriceUsd:0};
 const r=A.step(a,null,{ts:t0+30000,price:59499,fresh:true,healthy:false,bars:{}});
 assert.equal(r.trade.exitReason,'V554_HARD_RISK_500_BTC_PRICE_USD');assert.equal(a.position,null);
});
test('sample runner isolated from prior account, four shadow variants',()=>{
 const s=R.initial(t0);assert.equal(R.validate(s),s);assert.equal(Object.keys(s.accounts).length,4);
 assert.equal(s.brokerOrdersEnabled,false);assert.equal(s.decisionImpact,false);
 s.accounts.CONTROL.equityUsd=900;assert.equal(s.accounts.MA3.equityUsd,1000);
});
