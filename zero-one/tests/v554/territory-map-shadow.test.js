'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const T=require('../../modules/v554/territory-map-shadow'),A=require('../../modules/v554/account'),C=require('../../modules/v554/common-contract'),R=require('../../modules/v554/territory-map-runner'),SR=require('../../modules/v554/market-cipher-sr-observer');
const t0=1800000000000,MIN=60000;
function market(d='DN',price=54000,at=t0){
 const h=Object.fromEntries(['UP','DN'].map(x=>[x,{direction:x,knownActualCross:x===d,eligible:false,reason:'V555_AWAIT_MCB15_PRICE_TRANSLATION',state:'CONSTRUCTION',initiativeId:'I'+x,initiativeOrigin:{sourceAt:at-60*MIN,price:52000},
  higher1h:{state:'MIXED_OR_MATURING'},higher4h:{state:'PRODUCTIVE_SUPPORT'},evidence:{local:x===d,tactical:x===d,preCross:false,maAccepted:true,leg:{id:'OLD:'+x,anchorAt:at-30*MIN,anchorPrice:52000,current:x===d,progress:x===d?-2000:0,maxProgress:0}}}]));
 const m={asOf:at,sourceAt:at,price,noise:20,geometry:{gapSide:d,G:d==='DN'?-4:4,k:{3:{L:d==='DN'?-1:1,G:d==='DN'?-1:1},15:{G:d==='DN'?-.4:.4}},tactical:{side:d},conversion:{pm3:d==='DN'?-30:30}},
 liveCross:{type:'CROSS15_LIVE',direction:d,sourceAt:at-2*MIN,knownAt:at-2*MIN,price:d==='DN'?54200:price-100},hypotheses:h,brokerOrdersEnabled:false,decisionImpact:false};
 const q={version:C.VERSION,sourceAt:at,asOf:at,price,scale:100,noise:m.noise,structure:{state:'OPEN_MARKET'},episode:null,ma3:{available:true,near:false,level:54250},hypotheses:JSON.parse(JSON.stringify(h)),brokerOrdersEnabled:false};
 return {m,q};
}
function p(m,d='DN'){return {id:'MA_PROOF',kind:'DEFENDED_PRICE_RETEST',direction:d,sourceAt:m.sourceAt-3*MIN,knownAt:m.sourceAt-2*MIN,firstAt:m.sourceAt-4*MIN,firstPrice:54100,price:54100,level:54200,maturity:{budget:180,consumed:false}};}
function points(m){return Array.from({length:61},(_,i)=>({ts:m.sourceAt-30*MIN+i*30000,price:i<56?52000+45*i:54200-(i-56)*50,G:i<56?4:-4}));}
test('real opposite development reanchors a stale leg, preserves pre-Cross proof, reference untouched',()=>{
 const {m,q}=market();q.hypotheses.DN.evidence.proof=p(m);
 const s=T.initial(),r=T.prepare(s,m,q,{'3m':[],'15m':[]},points(m));
 assert.equal(r.qualifications.REFERENCE.hypotheses.DN.eligible,false);
 const h=r.qualifications.LEG_IDENTITY.hypotheses.DN;
 assert.equal(h.eligible,true);assert.equal(h.evidence.proof.id,'MA_PROOF');assert.equal(h.evidence.leg.anchorAt,m.liveCross.sourceAt);assert.equal(h.evidence.leg.progress,200);
 assert.equal(T.candidate(m,r.qualifications.LEG_IDENTITY,A.initial(t0-1),54000,'LEG_IDENTITY').action,'ENTER_SHORT');
 assert.equal(T.candidate(m,r.qualifications.LEG_IDENTITY,A.initial(t0-1),53500,'LEG_IDENTITY').action,'WAIT');
});
test('recross or future observation alone cannot renew the stale leg',()=>{
 const {m,q}=market();q.hypotheses.DN.evidence.proof=p(m);
 const r=T.prepare(T.initial(),m,q,{},[{ts:t0-3*MIN,price:54000,G:4},{ts:t0,price:54000,G:-4},{ts:t0+MIN,price:55000,G:5}]);
 assert.equal(r.qualifications.LEG_IDENTITY.hypotheses.DN.eligible,false);
});
test('600 width is not enough: remaining space and obstacles govern potential',()=>{
 const {m,q}=market('UP',44200);q.episode={id:'X',low:43000,high:44900};
 let x=T.insideSpace(m,q,{next:{UP:{level:44300}}},'UP');assert.equal(x.qualified,false);
 x=T.insideSpace(m,q,{next:{UP:{level:44700}}},'UP');assert.equal(x.qualified,true);
 q.episode.high=44300;q.episode.low=43900;assert.equal(T.insideSpace(m,q,{next:{}},'UP'),null);
});
test('provisional crossing needs closed price defence and two distinct samples; final risk is preserved',()=>{
 const {m,q}=market('DN',47430);m.liveCross.price=47750;q.episode={id:'X',low:47573,high:49108};q.structure={state:'PROVISIONAL',direction:'DN',closeHeld:true,firstAt:t0-90000,firstPrice:47450,level:47573};
 const h=q.hypotheses.DN;h.reason='V555_CONTESTED_TERRITORY';h.evidence.leg={...h.evidence.leg,progress:300,anchorPrice:47730};
 h.evidence.baseProof={kind:'CONTESTED_RANGE_TRANSFER',level:47573,price:47450,sourceAt:t0-60000,knownAt:t0-30000};
 const raw=[{ts:t0-90000,price:47450,G:-4},{ts:t0-60000,price:47460,G:-4},{ts:t0-30000,price:47450,G:-4},{ts:t0,price:47430,G:-4}];
 const s=T.initial(),r=T.prepare(s,m,q,{},raw);
 assert.equal(r.qualifications.INNER_TERRITORY.hypotheses.DN.eligible,true);
 assert.equal(r.qualifications.INNER_TERRITORY.hypotheses.DN.evidence.proof.basis,'PROVISIONAL_HELD_PRICE_AND_CLOSED_BAR');
 assert.equal(r.qualifications.INNER_TERRITORY.structure.state,'PROVISIONAL');
 assert.equal(T.candidate(m,r.qualifications.INNER_TERRITORY,A.initial(t0-1),47430,'INNER_TERRITORY').action,'ENTER_SHORT');
 q.structure.closeHeld=false;assert.equal(T.prepare(T.initial(),m,q,{},raw).qualifications.INNER_TERRITORY.hypotheses.DN.eligible,false);
 q.structure.closeHeld=true;assert.equal(T.prepare(T.initial(),m,q,{},raw.slice(-1)).qualifications.INNER_TERRITORY.hypotheses.DN.eligible,false);
});
test('resolved proof without new absolute conquest is mature, not automatic admission',()=>{
 const {m,q}=market('UP',60150);m.liveCross.price=59790;m.geometry.k[15].G=-.4;
 const h=q.hypotheses.UP;h.eligible=true;h.reason='TERRITORY_ACCEPTED_TRANSFER';h.evidence.mature=true;
 h.evidence.leg={id:'L',anchorAt:t0-15*MIN,anchorPrice:59700,current:true,progress:450};
 h.evidence.proof={kind:'TERRITORY_ACCEPTED_TRANSFER',sourceAt:t0-2*MIN,firstAt:t0-5*MIN,firstPrice:60172};
 const rows=[{ts:t0-14*MIN,price:59700,G:5},{ts:t0-10*MIN,price:60010,G:5},{ts:t0-6*MIN,price:60200,G:4},{ts:t0,price:60150,G:3}];
 const r=T.prepare(T.initial(),m,q,{},rows);
 assert.equal(r.qualifications.REFERENCE.hypotheses.UP.eligible,true);assert.equal(r.qualifications.RESOLUTION_MATURITY.hypotheses.UP.reason,'TMAP_RESOLVED_BUT_MATURE');
});
test('causal map pivots require next closed candle, never a future extreme',()=>{
 const b=(i,hi,lo)=>({sourceAt:t0+i*3*MIN,closeAt:t0+(i+1)*3*MIN,price:hi-1,high:hi,low:lo});
 const bars={'3m':[b(0,100,95),b(1,110,98),b(2,104,97)]};
 assert.equal(T.pivots(bars,t0+8*MIN).length,0);
 assert.equal(T.pivots(bars,t0+9*MIN)[0].level,110);
 assert.equal(T.pivots(bars,t0+9*MIN)[0].knownAt,t0+9*MIN);
});
test('independent accounts flat, hard cap remains even without any market or SR',()=>{
 const s=R.initial(t0);assert.equal(T.VARIANTS.length,5);
 for(const a of Object.values(s.accounts)){assert.equal(a.equityUsd,1000);assert.equal(a.position,null);}
 const {m,q}=market('DN',54000,t0+30000);q.hypotheses.DN.evidence.proof=p(m);
 const prepared=T.prepare(s.memory,m,q,{},points(m));
 const out=R.advance(s,{market:m,common:q},prepared,{ts:m.asOf,quoteAt:m.asOf,price:m.price,healthy:true,bars:{}});
 assert.equal(out.LEG_IDENTITY.decision.action,'ENTER_SHORT');
 assert.equal(s.accounts.REFERENCE.position,null);
 const exit=R.advance(s,null,null,{ts:m.asOf+5000,quoteAt:m.asOf+5000,price:m.price+501,healthy:false,bars:{}});
 assert.equal(exit.LEG_IDENTITY.trade.exitReason,'V554_HARD_RISK_500_BTC_PRICE_USD');
 R.validate(JSON.parse(JSON.stringify(s)));
});
test('SR numeric parser and titles explicitly distinguish range midpoint from POC',()=>{
 assert.equal(SR.parse('45,810.5'),45810.5);assert.equal(SR.parse('∅'),null);assert.equal(SR.parse('−1.2'),-1.2);
 assert.ok(SR.TITLES.includes('Center of Range'));assert.ok(!SR.TITLES.includes('POC'));
});
