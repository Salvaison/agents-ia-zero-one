'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const V=require('../../modules/platform/market-memory-v556'),M=require('../../modules/v554/market'),T=require('../../modules/v554/territory-v02'),C=require('../../modules/v554/common-contract'),R=require('../../modules/attention/boonolab-market-observer-runner'),reg=require('../../modules/attention/boonolab-regime-observer');
const at=1800000000000;
function market(){
 const s=M.initial(at-300000);s.lastSourceAt=at-30000;s.trajectory.lastSourceAt=s.lastSourceAt;
 s.latest={version:M.VERSION,sourceAt:s.lastSourceAt,asOf:at-25000,price:60000,geometry:{},hypotheses:{},brokerOrdersEnabled:false,decisionImpact:false};return s;
}
function seeds(){
 const v4={mode:'SHADOW_ONLY',decisionImpact:false,brokerOrdersEnabled:false,market:market(),accounts:{SECRET:123},position:{x:1}};
 const v5={mode:'PAPER_ONLY',decisionImpact:false,brokerOrdersEnabled:false,contractRevision:C.VERSION,marketMemory:market(),territoryMemory:T.initial(),commonMemory:C.initial(),equityUsd:123,history:[{private:true}],usedInitiatives:{a:1}};
 v5.commonMemory.latest={version:C.VERSION,sourceAt:at-30000,asOf:at-25000,hypotheses:{},brokerOrdersEnabled:false};
 return [v4,v5];
}
test('one-time seed keeps only market memories, no account fields, deep copy',()=>{
 const [v4,v5]=seeds(),s=V.seed(v4,v5,at);
 assert.deepEqual(Object.keys(s.tracks.V554),['market','observations']);
 assert.deepEqual(Object.keys(s.tracks.V555),['market','territory','common','observations']);
 assert.ok(!JSON.stringify(s).includes('SECRET'));assert.equal(s.equityUsd,undefined);
 s.tracks.V555.market.latest.price=1;assert.equal(v5.marketMemory.latest.price,60000);
 assert.throws(()=>V.seed(v4,v5,at+95001));
});
test('neutral feed is valid without a PAPER account, rejects stale, unhealthy, wrong contract and mismatched observations',()=>{
 const s=V.seed(...seeds(),at),x=V.summary(s,at,true);
 assert.ok(V.marketOnly(x,at));assert.ok(V.market554(x,at));
 assert.ok(V.market554(V.summary(s,at,{V554:true,V555:false}),at));
 assert.ok(V.marketOnly(V.summary(s,at,{V554:false,V555:true}),at));
 assert.equal(V.marketOnly({...x,V555:{...x.V555,sourceHealthy:false}},at),null);assert.equal(V.marketOnly(x,at+65001),null);
 assert.equal(V.marketOnly({...x,V555:{...x.V555,commonQualification:{...x.V555.commonQualification,sourceAt:at}}},at),null);
 assert.throws(()=>V.market554({...x,mode:'PAPER_ONLY'},at));
 assert.equal(V.marketOnly({version:'v5.5.4-paper-ledger-v1',mode:'PAPER_ONLY'},at),null);
 assert.equal(V.advance(s.tracks.V555,{samples:[]},{},at,null,true),false);
});
test('regime clock and market summary continue without any paper or trajectory context',()=>{
 const rows=Array.from({length:600},(_,i)=>({ts:at-(599-i)*30000,lastPrice:60000+i,volumeFenetreBtc:10,winSec:10,cadence:1}));
 const x=R.marketInputs(rows,at,null),q=reg.evaluate(x.audit,x.asOf,x.context),s=R.initial();
 const v=R.marketSummary(s,x,q,null);
 assert.equal(v.asOf,at);assert.equal(v.marketClock,'BATON_RAW_NO_PAPER');assert.equal(v.paperContextAvailable,false);assert.equal(v.positionAttention,null);
 assert.equal(v.latestPaperDecision,null);assert.ok(Object.values(v.current).every(x=>x===null));
 assert.throws(()=>R.marketInputs(rows,at+95001,null));
});
test('runtime dependency paths are neutral; old market writer and SR timer not embedded',()=>{
 const root=path.resolve(__dirname,'../../modules');
 const read=f=>fs.readFileSync(path.join(root,f),'utf8');
 const h=read('v554/campaign-hold-runner.js'),t=read('v554/territory-map-runner.js'),s=read('v554/structure-shadow-runner.js'),r=read('attention/boonolab-market-observer-runner.js');
 assert.ok(h.includes('const INPUT=V556.F.summary'));assert.ok(!h.includes('v554-paper-summary.json'));
 assert.ok(!t.includes('SR.capture')&&!t.includes('observeSR'));assert.ok(s.includes('V556.market554'));assert.ok(!s.includes('v554-shadow-summary.json'));
 assert.ok(!r.includes("require('./boonolab-trajectory-shadow-runner').start()"));assert.ok(r.includes('practicabilityTick(x)'));
});
