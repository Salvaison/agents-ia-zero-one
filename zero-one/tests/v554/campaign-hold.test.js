'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../../modules/v554/account'),D=require('../../modules/v554/decision'),C=require('../../modules/v554/common-contract'),H=require('../../modules/v554/campaign-hold'),R=require('../../modules/v554/campaign-hold-runner');
const t0=1800000000000,MIN=60000;
function market(t,price=60010,d='UP',crossAt=t-30000){
 const h=Object.fromEntries(['UP','DN'].map(x=>[x,{direction:x,eligible:x===d,reason:'TEST_PROOF',initiativeId:'I'+x,legId:'L'+x,opportunityId:'O'+x,knownActualCross:x===d,evidence:{proof:x===d?{id:'P'+x,kind:'TERRITORY_ACCEPTED_TRANSFER',sourceAt:t,knownAt:t,firstAt:t,firstPrice:price,level:price+(x==='UP'?-10:10),maturity:{budget:100,consumed:false}}:null}}]));
 return {version:'test',asOf:t,sourceAt:t,price,noise:10,geometry:{G:d==='UP'?5:-5,gapSide:d,k:{3:{L:d==='UP'?1:-1,G:d==='UP'?1:-1},15:{G:d==='UP'?1:-1}},tactical:{side:d},conversion:{pm3:d==='UP'?10:-10}},liveCross:{type:'CROSS15_LIVE',direction:d,sourceAt:crossAt,knownAt:crossAt,price},hypotheses:h,brokerOrdersEnabled:false,decisionImpact:false};
}
function common(m){return {version:C.VERSION,sourceAt:m.sourceAt,asOf:m.asOf,price:m.price,ma3:{typical3m:80},hypotheses:m.hypotheses,structure:{state:'OPEN_MARKET'},brokerOrdersEnabled:false};}
function snapshot(m){return {version:'boonolab-market-memory-v556-v1',platformVersion:'5.5.6',mode:'MARKET_OBSERVATION_ONLY',sourceHealthy:true,brokerOrdersEnabled:false,decisionImpact:false,V555:{sourceHealthy:true,contractRevision:C.VERSION,market:{...m,status:'ACCOUNT_STATUS',reason:'ACCOUNT_REASON'},commonQualification:common(m)},equityUsd:444,position:{entryPrice:999},latestDecision:{action:'ENTER_LONG'}};}
function tick(s,t,m,price=m?.price??60000,healthy=true){return R.advance(s,m?{market:m,common:common(m)}:null,{ts:t,quoteAt:t,price,healthy,bars:{}},[]);}
test('whitelisted market snapshot never copies PAPER account fields and rejects wrong revision or future source',()=>{
 const m=market(t0),x=snapshot(m),a=R.marketOnly(x,t0);assert.ok(a);
 assert.equal(a.market.status,undefined);assert.equal(a.market.reason,undefined);assert.equal(a.position,undefined);assert.equal(a.equityUsd,undefined);
 assert.equal(R.marketOnly({...x,V555:{...x.V555,contractRevision:'old'}},t0),null);
 assert.equal(R.marketOnly(x,t0-1),null);assert.equal(R.marketOnly(x,t0+65001),null);
 assert.equal(R.marketOnly({...x,V555:{...x.V555,commonQualification:{...x.V555.commonQualification,sourceAt:t0-1}}},t0),null);
});
test('all four accounts start flat with same common admission and separate ledgers; no old source fill',()=>{
 const s=R.initial(t0);
 for(const a of Object.values(s.accounts)){assert.equal(a.position,null);assert.equal(a.equityUsd,1000);assert.equal(a.history.length,0);}
 const stale=market(t0-1);
 tick(s,t0+5000,stale);
 assert.ok(Object.values(s.accounts).every(a=>a.position===null));
 const m=market(t0+30000);
 const out=tick(s,t0+30000,m);
 for(const v of H.VARIANTS){assert.equal(out[v].decision.action,'ENTER_LONG');assert.equal(s.accounts[v].position.entryPrice,m.price);assert.equal(s.accounts[v].position.entryContext.campaignHoldEntryGap,5);}
 assert.notEqual(s.accounts.REFERENCE.position,s.accounts.CAMPAIGN_DEFENSE.position);
 const restored=R.validate(JSON.parse(JSON.stringify(s)));
 assert.equal(restored.accounts.CAMPAIGN_DEFENSE.position.entryAt,t0+30000);
 assert.equal(tick(restored,t0+30000,m),null);
});
test('hard risk remains 500 BTC$ adverse with unavailable market in every variant; shared export restored',()=>{
 const s=R.initial(t0),m=market(t0+30000);
 tick(s,t0+30000,m);const f=D.exitReview;
 const out=tick(s,t0+35000,null,m.price-501,false);
 for(const v of H.VARIANTS){assert.equal(out[v].trade.exitReason,'V554_HARD_RISK_500_BTC_PRICE_USD');assert.equal(s.accounts[v].position,null);assert.equal(s.accounts[v].completed,1);}
 assert.equal(D.exitReview,f);
 assert.equal(R.summary(s).accounts.REFERENCE.exposurePct,14.29);
});
function p(){return {direction:'long',entryAt:t0-30*MIN,entryPrice:60000,lastPrice:60100,entryFeeUsd:.75,notionalUsd:1500,initiativeId:'IUP',usageKey:'LUP',entryContext:{campaignHoldEntryGap:6},mfePriceUsd:100,maePriceUsd:0,defense:{level:59900},lastReviewSource:t0-30000,adverseCrossCount:1,reviewCrossAt:t0-MIN};}
function adverse(price=60085,gap=-1){
 const m=market(t0,price,'DN',t0-MIN);m.liveCross.price=60110;m.geometry.G=gap;m.geometry.k[3]={L:-1,G:-1};m.geometry.k[15]={G:-.1};return m;
}
function bars(){return {'15m':[{sourceAt:t0-90*MIN,closeAt:t0-75*MIN,low:59950,high:60100},{sourceAt:t0-75*MIN,closeAt:t0-60*MIN,low:59900,high:60050},{sourceAt:t0-60*MIN,closeAt:t0-45*MIN,low:59980,high:60100}], '3m':[]};}
const raw=[{ts:t0-3*MIN,G:5},{ts:t0-2*MIN,G:6},{ts:t0+MIN,G:999}];
test('small translated adverse Cross is an alert, not campaign invalidation; later observations excluded from comparison',()=>{
 const m=adverse(),q=common(m);
 assert.equal(H.review('REFERENCE',m,p(),m.price,t0,bars(),q,raw).action,'EXIT_LONG');
 const h=H.review('CAMPAIGN_DEFENSE',m,p(),m.price,t0,bars(),q,raw);
 assert.equal(h.action,'HOLD');assert.equal(h.holdReview.typGap,6);assert.equal(h.holdReview.campaignDefense.level,59900);
});
test('deep adverse Cross with actual translation or loss of defended campaign can still exit',()=>{
 const m=adverse(60020,-8),q=common(m);
 const z=H.review('CAMPAIGN_DEFENSE',m,p(),m.price,t0,bars(),q,raw);
 assert.equal(z.action,'EXIT_LONG');assert.equal(z.holdReview.translated,true);
 const n=adverse(59880,-1),w=H.review('CAMPAIGN_DEFENSE',n,p(),n.price,t0,bars(),common(n),raw);
 assert.equal(w.action,'EXIT_LONG');assert.equal(w.holdReview.lost,true);
});
test('tactical invalidation remains eligible when contraction corroborates; cross-only remains distinct',()=>{
 const m=adverse(60085,2);m.geometry.gapSide='UP';m.liveCross.direction='UP';m.geometry.k[15].G=-.5;
 const x=p();x.defense={level:60110};x.brokenCount=1;
 assert.equal(H.review('CROSS_ONLY',m,{...x},m.price,t0,bars(),common(m),raw).action,'HOLD');
 const h=H.review('CAMPAIGN_DEFENSE',m,{...x},m.price,t0,bars(),common(m),raw);
 assert.equal(h.action,'EXIT_LONG');assert.equal(h.holdReview.tacticalCollapse,true);
});
test('variant cannot use historical account memory on initialization or persist a wrong version',()=>{
 const s=R.initial(t0);assert.throws(()=>R.validate({...s,commonContract:'old'}));
 const m=market(t0+30000);tick(s,t0+30000,m);
 assert.equal(s.accounts.REFERENCE.position.usageKey,'LUP');
 assert.equal(s.accounts.REFERENCE.usedInitiatives.LUP.proofId,'PUP');
});
