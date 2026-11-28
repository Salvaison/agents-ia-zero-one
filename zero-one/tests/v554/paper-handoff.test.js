'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const P=require('../../modules/v554/paper'),A=require('../../modules/v554/account'),M=require('../../modules/v554/market'),H=require('../../scripts/boonolab-v554-handoff');
const at=1800000000000;
function fixture(open=true){
 const old={engine:'V553',mode:'PAPER_ONLY',brokerOrdersEnabled:false,version:'v5.5.3-paper-ledger-v1',policyVersion:'v5.5.3-live-causal-price-market-paper-v1',startedAt:at-86400000,lastObservationAt:at-1000,completed:1,wins:0,losses:1,capitalUsd:1000,notionalUsd:1500,equityUsd:990,realizedUsd:-10,feesUsd:open?2.25:1.5,history:[{tradeNo:1,netPnlUsd:-10,feesUsd:1.5,entryPolicyVersion:'old',exitPolicyVersion:'old'}],lastExit:{at:at-60000},lastAction:null,migratedFrom:{engine:'V552'},pre553Completed:0,newPolicyClosed:1,newPolicyNetUsd:-10,position:open?{direction:'long',entryAt:at-20000,entryPrice:60000,lastPrice:60025,entryFeeUsd:.75,notionalUsd:1500,mfePriceUsd:140,maePriceUsd:30,lastNetPnlUsd:-.875,entryPolicyVersion:'v5.5.3-live-causal-price-market-paper-v1',campaignId:'oldcampaign',entryContext:{original:true}}:null};
 const market=M.initial(at-200000);market.latest={sourceAt:at-10000,asOf:at-5000,brokerOrdersEnabled:false,hypotheses:{UP:{initiativeId:'I_UP',evidence:{}},DN:{initiativeId:'I_DN',evidence:{}}}};
 return {old,market,manifest:{oldProcessStopped:true,sourceHash:'abc',frozenSourceHash:'abc',handoffAt:at}};
}
test('continuous V553 handoff preserves all finances and open entry; no shadow account adoption',()=>{
 const {old,market,manifest}=fixture(),s=P.fromV553(old,market,manifest);H.parity(old,s);assert.equal(s.equityUsd,990);assert.equal(s.completed,1);assert.equal(s.newPolicyClosed,0);assert.equal(s.position.entryPrice,60000);assert.equal(s.position.entryFeeUsd,.75);assert.equal(s.position.originalTradeNo,2);assert.equal(s.position.initiativeId,'I_UP');assert.equal(s.position.inheritedFrom,'V553');assert.equal(s.history[0].historicalPolicy,true);assert.equal(old.history[0].historicalPolicy,undefined);assert.notEqual(s.marketMemory,market);assert.equal(P.summary(s).mode,'PAPER_ONLY');
});
test('no restart of old account or future market accepted',()=>{
 const {old,market,manifest}=fixture(false);
 assert.throws(()=>P.fromV553(old,market,{...manifest,oldProcessStopped:false}));
 assert.throws(()=>P.fromV553(old,market,{...manifest,frozenSourceHash:'other'}));
 market.latest.asOf=at+1;assert.throws(()=>P.fromV553(old,market,manifest));
});
test('inherited open position hard risk works on degraded source, closes once with original version and V554 exit',()=>{
 const {old,market,manifest}=fixture(),s=P.fromV553(old,market,manifest);
 const hold=P.step(s,null,{ts:at+1000,price:60085,fresh:true,healthy:false});
 assert.equal(hold.decision.action,'HOLD');assert.equal(s.completed,1);assert.equal(s.position.mfePriceUsd,140);
 const out=P.step(s,null,{ts:at+2000,price:59499,fresh:true,healthy:false});
 assert.equal(out.trade.tradeNo,2);assert.equal(out.trade.mode,'PAPER_ONLY');assert.equal(out.trade.entryPolicyVersion,old.policyVersion);assert.equal(out.trade.exitPolicyVersion,P.POLICY);assert.equal(out.trade.exitReason,'V554_HARD_RISK_500_BTC_PRICE_USD');assert.equal(out.trade.inheritedPosition,true);assert.equal(s.newPolicyClosed,1);assert.equal(s.completed,2);assert.equal(s.position,null);assert.equal(s.equityUsd,Number((old.equityUsd+out.trade.netPnlUsd).toFixed(4)));assert.equal(s.feesUsd,Number((old.feesUsd+out.trade.feesUsd-.75).toFixed(4)));P.verify(s);
});
test('shadow API cannot operate on active paper ledger',()=>{
 const {old,market,manifest}=fixture(),s=P.fromV553(old,market,manifest);assert.throws(()=>A.verify(s));assert.throws(()=>P.verify(A.initial(at)));
});

function freshMarket(ts,d,id,price=60000){
 const k=d==='UP'?1:-1,other=d==='UP'?'DN':'UP';
 return {asOf:ts,sourceAt:ts,price,noise:10,geometry:{gapSide:d,k:{3:{L:k,G:k}},tactical:{side:d},conversion:{pm3:k*20}},
  liveCross:{type:'CROSS15_LIVE',direction:d,sourceAt:ts-30000,price:price-k*20},
  hypotheses:{[d]:{direction:d,eligible:true,initiativeId:id,reason:'FRESH_TEST',knownActualCross:true,crossTravel:20,evidence:{proof:null}},
    [other]:{direction:other,eligible:false,evidence:{proof:null}}}};
}
test('native PAPER entry after inherited closure: complete LONG/SHORT lifecycle, strict verification and serialized restart',()=>{
 const {old,market,manifest}=fixture(),s=P.fromV553(old,market,manifest);
 P.step(s,null,{ts:at+1000,price:59499,fresh:true,healthy:false});
 assert.equal(s.position,null);assert.equal(s.newPolicyClosed,1);
 const run=(a,m,t,price,healthy=true)=>P.step(a,m,{ts:t,price,fresh:true,healthy,bars:{}});
 const t=at+31000,m=freshMarket(t,'DN','NEW_DN');
 let r=run(s,m,t,60000);assert.equal(r.decision.action,'ENTER_SHORT');assert.equal(s.position.notionalUsd,1500);P.verify(s);
 let reloaded=P.verify(JSON.parse(JSON.stringify(s)));
 assert.equal(run(reloaded,m,t+1000,59950).decision.action,'HOLD');
 r=run(reloaded,null,t+2000,60501,false);assert.equal(r.trade.tradeNo,3);assert.equal(r.trade.entryPolicyVersion,P.POLICY);assert.equal(r.trade.inheritedPosition,false);assert.equal(reloaded.newPolicyClosed,2);
 const next=t+33000,u=freshMarket(next,'UP','NEW_UP');
 r=run(reloaded,u,next,60000);assert.equal(r.decision.action,'ENTER_LONG');assert.equal(reloaded.position.notionalUsd,1500);P.verify(reloaded);
 assert.equal(run(reloaded,u,next+1000,60020).decision.action,'HOLD');
 r=run(reloaded,null,next+2000,59499,false);assert.equal(r.trade.tradeNo,4);assert.equal(reloaded.newPolicyClosed,3);assert.equal(reloaded.position,null);P.verify(reloaded);
 assert.equal(reloaded.history.length,reloaded.completed);assert.equal(reloaded.equityUsd,Number((1000+reloaded.realizedUsd).toFixed(4)));
});
test('invalid next ledger transition cannot mutate current PAPER account',()=>{
 const {old,market,manifest}=fixture(false),s=P.fromV553(old,market,manifest);
 const before=JSON.stringify(s),real=A.stepCore;
 try{
  A.stepCore=(draft)=>{draft.position={direction:'short',entryAt:at+1000,entryPrice:60000,entryFeeUsd:.75};draft.feesUsd+=.75;draft.history.push({tradeNo:999});draft.usedInitiatives.BAD={at:at+1000};return {decision:{action:'ENTER_SHORT'},event:{type:'ENTER_SHORT'}};};
  assert.throws(()=>P.step(s,null,{ts:at+1000,price:60000,fresh:true,healthy:true}),/V554_/);
  assert.equal(JSON.stringify(s),before);
 }finally{A.stepCore=real;}
});
