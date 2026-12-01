'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../../modules/v554/common-contract'),T=require('../../modules/v554/territory-v02'),A=require('../../modules/v554/account'),P=require('../../modules/v554/paper'),M=require('../../modules/v554/market');
const t0=1800000000000,MIN=60000;
const b=(t,p,ma=100,lo=p-5,hi=p+5)=>({sourceAt:t-3*MIN,closeAt:t,price:p,ma200:ma,low:lo,high:hi});
const candles=Array.from({length:21},(_,i)=>b(t0-(20-i)*3*MIN,100+(i%2?2:-2)));
function market(t,price,d='UP',crossAt=t0-3*MIN){
 return {asOf:t,sourceAt:t,price,noise:2,geometry:{gapSide:d,k:{3:{L:d==='UP'?1:-1,G:d==='UP'?1:-1}},tactical:{side:d},conversion:{pm3:d==='UP'?10:-10,pmLive:d==='UP'?5:-5}},
 liveCross:{type:'CROSS15_LIVE',direction:d,sourceAt:crossAt,knownAt:crossAt,price:d==='UP'?100:120},hypotheses:Object.fromEntries(['UP','DN'].map(x=>[x,{direction:x,eligible:false,reason:'LATE_AND_AT_DIRECTIONAL_EDGE',state:'MATURE_IMPULSE',initiativeId:'I'+x,initiativeOrigin:{sourceAt:t0-10*MIN,price:105},knownActualCross:x===d,edge:true,fromInitiative:x==='UP'?10:-10,
  higher1h:{state:'MIXED_OR_MATURING'},higher4h:{state:'PRODUCTIVE_SUPPORT'},conversionQuality:'SILENT',evidence:{local:x===d,tactical:x===d,preCross:false,proof:null}}]))};
}
function accepted(t,price=116){
 const s=C.initial(),T0=T.initial(),m=market(t,price);
 T0.sourceAt=t;T0.knownAt=t;
 T0.points=[{ts:t0,price:112},{ts:t,price}];
 T0.episode={id:'X',originalLow:90,originalHigh:110,provisional:{direction:'UP',firstAt:t0,firstPrice:112,acceptedAt:t0+MIN,peakOutside:6},channel:null};
 s.sourceAt=t;s.knownAt=t;C.updateLegs(s,m,T0.points);
 const q={sourceAt:t,asOf:t,structure:{state:'ACCEPTED_PROVISIONAL'},episode:{id:'X'},ma3:{available:true,typical3m:20,near:false,side:'UP',closedSide:'UP',consecutiveCloses:2,level:100},gates:{UP:{},DN:{}}};
 return {s,T0,m,q};
}
test('territory acceptance creates a candidate with base V554 eligible=false and keeps first excursion',()=>{
 const {s,T0,m,q}=accepted(t0+2*MIN);
 const r=C.evaluate(s,T0,q,m,candles);
 assert.equal(m.hypotheses.UP.eligible,false);assert.equal(r.hypotheses.UP.eligible,true);
 const h=r.hypotheses.UP;assert.equal(h.evidence.proof.kind,'TERRITORY_ACCEPTED_TRANSFER');assert.equal(h.evidence.proof.firstAt,t0);
 assert.equal(h.evidence.proof.sourceAt,t0+MIN);assert.equal(h.evidence.proof.firstPrice,112);
 const a=A.initial(t0-1000);assert.equal(C.candidate(m,r,a,116).action,'ENTER_LONG');
 assert.equal(C.candidate(m,r,a,109).action,'WAIT');
});
test('provisional break without acceptance cannot authorize a trade',()=>{
 const {s,T0,m,q}=accepted(t0+2*MIN);q.structure.state='PROVISIONAL';T0.episode.provisional.acceptedAt=null;
 const r=C.evaluate(s,T0,q,m,candles);assert.equal(r.hypotheses.UP.reason,'V555_CONTESTED_TERRITORY');assert.equal(C.candidate(m,r,A.initial(t0),m.price).action,'WAIT');
});
test('maturity is irreversible for the same proof, even after price returns',()=>{
 const {s,T0,m,q}=accepted(t0+2*MIN);C.evaluate(s,T0,q,m,candles);
 const p=Object.values(s.proofs).find(x=>x.id.startsWith('TERRITORY:'));
 assert.ok(p&&!p.consumed);p.maxProgress=30;p.consumed=true;
 const r=C.evaluate(s,T0,q,m,candles);assert.equal(r.hypotheses.UP.eligible,false);
});
test('exact causal exit Cross can qualify opposite, not losing direction or unrelated exit',()=>{
 const m=market(t0+MIN,116,'UP',t0-30000),a=A.initial(t0-5*MIN);
 a.lastExit={at:t0,net:-2,direction:'short'};a.history=[{entryAt:t0-4*MIN,exitAt:t0,direction:'short',exitReason:'V554_REAL_CROSS_ADVERSE_TRANSLATED',exitContext:{crossAt:t0-30000}}];
 const h={direction:'UP',evidence:{}};
 assert.equal(C.failurePermission(a,m,h).kind,'CAUSAL_EXIT_CROSS_OPPOSITE');
 assert.equal(C.failurePermission(a,m,{direction:'DN',evidence:{}}).allowed,false);
 a.history[0].exitReason='V554_HARD_RISK_500_BTC_PRICE_USD';assert.equal(C.failurePermission(a,m,h).allowed,false);
 m.liveCross.sourceAt=t0+1;m.liveCross.knownAt=t0+1;assert.equal(C.failurePermission(a,m,h).kind,'NEW_CROSS_AFTER_EXIT');
});
test('accepted territory proof after failure can qualify without another Cross',()=>{
 const {s,T0,m,q}=accepted(t0+2*MIN),a=A.initial(t0-10*MIN);
 a.lastExit={at:t0+1000,net:-2,direction:'short'};a.history=[{entryAt:t0-10*MIN,exitAt:t0+1000,direction:'short',exitReason:'V554_STRUCTURAL_DEFENSE_LOST'}];
 const h=C.evaluate(s,T0,q,m,candles).hypotheses.UP;
 assert.equal(C.failurePermission(a,m,h).kind,'NEW_PRODUCTIVE_TRANSFER');
});
test('a same-leg proof consumed by the account cannot reopen on a later observation',()=>{
 const {s,T0,m,q}=accepted(t0+2*MIN),r=C.evaluate(s,T0,q,m,candles),h=r.hypotheses.UP,a=A.initial(t0-10*MIN);
 a.usedInitiatives[h.legId]={at:t0+MIN,proofId:h.evidence.proof.id,price:114};
 assert.equal(C.candidate(m,r,a,116).reason,'V555_LEG_ALREADY_USED');
});
test('productive territory successor preserves old bounds and differs from failed excursion',()=>{
 const s=C.initial(),t=T.initial(),at=t0+12*MIN;
 t.resolvedEpisode={id:'X',originalLow:90,originalHigh:110,channel:null,resolved:{direction:'DN',firstAt:t0-5*MIN,at:t0,peakOutside:50}};
 t.points=[{ts:t0+MIN,price:40},{ts:t0+3*MIN,price:42}];
 t.latest={ma3:{typical3m:20}};
 let m=market(t0+3*MIN,40,'DN',t0-10*MIN);
 C.development(s,t,{ts:m.sourceAt,price:40},m,[b(t0+3*MIN,42,100)],m.asOf);
 assert.equal(s.development.developed,true);
 m=market(at,105,'UP',t0+9*MIN);
 C.development(s,t,{ts:at,price:105},m,[b(at,105,100)],at);
 assert.equal(t.resolvedEpisode,null);assert.equal(s.successors[0].territoryId,'X');assert.equal(s.successors[0].low,90);
});
test('defended price retest uses only observed closed candles',()=>{
 const bs=[b(t0,115,100,111,118),b(t0+3*MIN,115,100,109,119),b(t0+6*MIN,117,100,114,120)];
 assert.equal(C.defendedRetest(bs,t0+MIN,'UP',110,t0-1,2,20),null);
 const p=C.defendedRetest(bs,t0+3*MIN,'UP',110,t0-1,2,20);assert.ok(p);assert.equal(p.sourceAt,t0+3*MIN);
});
test('revised PAPER integration preserves existing protection and labels only real new fills',()=>{
 const at=t0+2*MIN,old={engine:'V553',mode:'PAPER_ONLY',brokerOrdersEnabled:false,version:'v5.5.3-paper-ledger-v1',policyVersion:'v5.5.3-live-causal-price-market-paper-v1',startedAt:t0-1000,lastObservationAt:t0-1,completed:0,wins:0,losses:0,capitalUsd:1000,notionalUsd:1500,equityUsd:1000,realizedUsd:0,feesUsd:0,history:[],lastExit:null,lastAction:null,migratedFrom:{engine:'V552'},position:null};
 const base=M.initial(t0-10000);base.latest={...market(t0-1,60000),brokerOrdersEnabled:false};
 const s=P.fromV553(old,base,{oldProcessStopped:true,sourceHash:'abc',frozenSourceHash:'abc',handoffAt:t0});
 const q=accepted(at);s.admissionPolicyVersion=T.VERSION;s.territoryActivatedAt=t0;s.territoryMemory=q.T0;
 s.contractRevision=C.VERSION;s.contractRevisionActivatedAt=t0;s.commonMemory=q.s;
 s.commonMemory.latest=C.evaluate(q.s,q.T0,q.q,q.m,candles);
 // Risk test on realistic price, shift the common decision evidence.
 const m={...q.m,price:60000},h=s.commonMemory.latest.hypotheses.UP,p=h.evidence.proof;
 h.evidence.proof={...p,level:59990,firstPrice:59996,maturity:{...p.maturity,budget:25}};
 const r=P.step(s,m,{ts:at,price:60000,fresh:true,healthy:true,bars:{}});
 assert.equal(r.decision.action,'ENTER_LONG');assert.equal(s.position.contractRevision,C.VERSION);assert.equal(s.position.usageKey,h.legId);
 s.commonMemory.latest=null;
 const x=P.step(s,null,{ts:at+30000,price:59499,fresh:true,healthy:false,bars:{}});
 assert.equal(x.trade.exitReason,'V554_HARD_RISK_500_BTC_PRICE_USD');assert.equal(x.trade.entryContractRevision,C.VERSION);assert.equal(s.completed,1);P.verify(s);
});
