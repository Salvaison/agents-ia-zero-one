'use strict';
// Active PAPER account, separate from the shadow accounts and predecessor.
const A=require('./account'),D=require('./decision'),M=require('./market'),T=require('./territory-v02'),C=require('./common-contract');
const VERSION='v5.5.4-paper-ledger-v1',POLICY=D.VERSION;
const clone=x=>JSON.parse(JSON.stringify(x)),finite=Number.isFinite;
const round=x=>Math.round(x*10000)/10000;
function verify(s){
 if(s?.version!==VERSION||s.engine!=='V554'||s.policyVersion!==POLICY||s.mode!=='PAPER_ONLY'||
  s.brokerOrdersEnabled!==false||s.decisionImpact!==false||s.notionalUsd!==A.NOTIONAL||
  !finite(s.equityUsd)||!finite(s.lastObservationAt)||!Array.isArray(s.history)||s.history.length!==s.completed||
  !s.usedInitiatives||s.migratedFrom?.engine!=='V553'||s.migratedFrom?.oldProcessStopped!==true||
  typeof s.migratedFrom?.sourceSha256!=='string'||!finite(s.policyStartedAt)||
  s.marketMemory?.version!==M.VERSION||!Number.isInteger(s.newPolicyClosed)||s.completed!==s.pre554Completed+s.newPolicyClosed)
   throw Error('V554_PAPER_LEDGER_UNTRUSTED_OR_MIGRATION_REQUIRED');
 if(s.position&&(!['long','short'].includes(s.position.direction)||!finite(s.position.entryPrice)||
    !finite(s.position.entryAt)||s.position.notionalUsd!==A.NOTIONAL||!finite(s.position.entryFeeUsd)))
   throw Error('V554_INVALID_PAPER_POSITION');
 if(s.admissionPolicyVersion!==undefined&&(s.admissionPolicyVersion!==T.VERSION||s.territoryMemory?.version!==T.VERSION||!finite(s.territoryActivatedAt)))throw Error('V554_TERRITORY_STATE_INVALID');
 if(s.contractRevision!==undefined&&(s.contractRevision!==C.VERSION||s.commonMemory?.version!==C.VERSION||!finite(s.contractRevisionActivatedAt)||s.admissionPolicyVersion!==T.VERSION))throw Error('V555_COMMON_CONTRACT_STATE_INVALID');
 return s;
}
function fromV553(old,market,manifest){
 if(old?.engine!=='V553'||old.version!=='v5.5.3-paper-ledger-v1'||old.policyVersion!=='v5.5.3-live-causal-price-market-paper-v1'||
  old.mode!=='PAPER_ONLY'||old.brokerOrdersEnabled!==false||old.history.length!==old.completed||old.notionalUsd!==A.NOTIONAL||
  !finite(old.equityUsd)||old.equityUsd<=0||old.capitalUsd!==A.INITIAL)
   throw Error('V554_BAD_V553_SOURCE');
 if(!manifest?.oldProcessStopped||manifest.sourceHash!==manifest.frozenSourceHash||!finite(manifest.handoffAt)||manifest.handoffAt<old.lastObservationAt||
  market?.version!==M.VERSION||!market.latest||market.latest.asOf>manifest.handoffAt||
  manifest.handoffAt-market.latest.sourceAt>95000||market.latest.brokerOrdersEnabled!==false)
   throw Error('V554_BAD_FROZEN_MANIFEST_OR_MARKET');
 const s={...A.initial(old.startedAt),version:VERSION,mode:'PAPER_ONLY',policyStartedAt:manifest.handoffAt,
  marketMemory:clone(market),lastPriceTickAt:0,pre554Completed:old.completed,newPolicyClosed:0,newPolicyNetUsd:0,
  retiredPredecessor:'V553_STOPPED_AND_ARCHIVED',migratedFrom:{engine:'V553',ledgerVersion:old.version,
   policyVersion:old.policyVersion,at:manifest.handoffAt,oldCompleted:old.completed,oldEquityUsd:old.equityUsd,
   oldFeesUsd:old.feesUsd,oldRealizedUsd:old.realizedUsd,oldProcessStopped:true,sourceSha256:manifest.sourceHash,
   carriedOpenPosition:!!old.position,carriedEntryAt:old.position?.entryAt??null,archive:manifest.archive??null},
  ledgerLineage:{prior:clone(old.migratedFrom),pre553Completed:old.pre553Completed,new553Closed:old.newPolicyClosed,new553NetUsd:old.newPolicyNetUsd},
  marketObservations:0};
 for(const k of ['completed','wins','losses','realizedUsd','feesUsd','equityUsd','lastObservationAt','lastExit','lastAction','capitalUsd','notionalUsd'])
  s[k]=old[k]===undefined?null:clone(old[k]);
 s.history=old.history.map(t=>({...clone(t),originalHistoricalPolicy:!!t.historicalPolicy,historicalPolicy:true,historicalFromV553:true}));
 if(old.position){
  const p=clone(old.position),d=p.direction==='long'?'UP':'DN',h=market.latest.hypotheses[d];
  p.inheritedFrom='V553';p.originalTradeNo=old.completed+1;p.entryPolicyVersion=p.entryPolicyVersion||old.policyVersion;
  p.initiativeId=h?.initiativeId||('INHERITED:'+p.entryAt);
  p.initiativeBinding={at:manifest.handoffAt,kind:'HANDOFF_CURRENT_MARKET_CONTEXT_NOT_ORIGINAL_ENTRY',previousCampaignId:p.campaignId||null};
  p.defense=null;p.lastReviewSource=null;p.reviewCrossAt=null;p.brokenCount=0;p.adverseCrossCount=0;
  s.position=p;
  s.usedInitiatives[p.initiativeId]={at:manifest.handoffAt,proofId:h?.evidence?.proof?.id||null,price:p.entryPrice,peakPrice:p.entryPrice+(p.direction==='long'?1:-1)*p.mfePriceUsd};
 }
 s.decision=D.action(s.position?'HOLD':'WAIT','V554_HANDOFF_AWAIT_FRESH_MARKET',{asOf:manifest.handoffAt});
 return verify(s);
}
function step(s,m,opts){
 // Validate an account transition before committing it. Market memory is
 // independent and read-only to stepCore; copy only mutable ledger branches.
 // A rejected position/transition must never poison the live account.
 verify(s);
 const next={...s,position:s.position?{...s.position}:null,history:s.history.slice(),
  usedInitiatives:Object.fromEntries(Object.entries(s.usedInitiatives).map(([k,v])=>[k,{...v}]))};
 const enabled=s.admissionPolicyVersion===T.VERSION,revised=s.contractRevision===C.VERSION;
 // Territory affects admissions only; open positions always use the original
 // V554 exit review and hard-risk, even if territory inputs are unavailable.
 const gate=enabled&&!revised&&!s.position&&opts.healthy&&m?T.gate(s.territoryMemory,m,s.territoryQualification,s,opts.price):null;
 const r=A.stepCore(next,gate?gate.market:m,{...opts,variant:'TRAJECTORY',early:true,candidateFn:revised?(market,account,price)=>C.candidate(market,s.commonMemory.latest,account,price):null},verify);
 if(gate?.blocked&&r.decision.action==='WAIT'&&['NO_QUALIFIED_TRAJECTORY','MARKET_UNAVAILABLE','DATA_OR_ACCOUNT_UNAVAILABLE'].includes(r.decision.reason)){
  next.decision={...D.action('WAIT',gate.blocked,{admissionPolicyVersion:T.VERSION,territoryGates:gate.gates??null}),asOf:opts.ts};r.decision=next.decision;
 }
 if(enabled&&r.event?.type?.startsWith('ENTER_')){next.position.admissionPolicyVersion=T.VERSION;r.event.admissionPolicyVersion=T.VERSION;if(revised){next.position.contractRevision=C.VERSION;r.event.contractRevision=C.VERSION;}}
 if(r.trade){next.newPolicyClosed++;next.newPolicyNetUsd=round(next.newPolicyNetUsd+r.trade.netPnlUsd);
  r.trade.admissionPolicyVersion=s.position?.admissionPolicyVersion||'V554_BASELINE';r.trade.exitAdmissionPolicyVersion=enabled?T.VERSION:'V554_BASELINE';if(revised){r.trade.entryContractRevision=s.position?.contractRevision||null;r.trade.exitContractRevision=C.VERSION;}}
 verify(next);
 Object.assign(s,next);
 return r;
}
function summary(s){
 const raw=s.marketMemory.latest;
 const revised=s.contractRevision===C.VERSION;
 const gate=!revised&&s.admissionPolicyVersion===T.VERSION&&raw?T.gate(s.territoryMemory,raw,s.territoryQualification,s,raw.price):null;
 const common=revised?s.commonMemory.latest:null;
 const m=revised&&raw?{...raw,hypotheses:common?.sourceAt===raw.sourceAt?common.hypotheses:Object.fromEntries(Object.entries(raw.hypotheses||{}).map(([d,h])=>[d,{...h,eligible:false,reason:'V555_COMMON_DATA_UNAVAILABLE'}]))}:gate?.market||raw,h=m?.hypotheses||{};
 const states=Object.values(h);
 const status=revised?(states.some(x=>x.eligible)?'QUALIFIED_COMMON_OPPORTUNITY':common?.episode?'CONTESTED_TERRITORY':'OBSERVING'):gate?.blocked?'TERRITORY_ADMISSION_BLOCKED':m?.suspension?'CONTESTED_TRAJECTORY':states.some(x=>x.eligible)?'QUALIFIED_TRAJECTORY':states.some(x=>x.state==='UNRECOGNIZED')?'UNRECOGNIZED':'OBSERVING';
 const parent=m?.parentE15||null;
 const p=s.position?{...s.position}:null;if(p)delete p.entryContext;
 return {version:VERSION,policyVersion:POLICY,engine:'V554',mode:'PAPER_ONLY',brokerOrdersEnabled:false,decisionImpact:false,
  startedAt:s.startedAt,policyStartedAt:s.policyStartedAt,admissionPolicyVersion:s.admissionPolicyVersion??null,territoryActivatedAt:s.territoryActivatedAt??null,contractRevision:s.contractRevision??null,contractRevisionActivatedAt:s.contractRevisionActivatedAt??null,commonQualification:common,territory:s.territoryQualification??null,territoryGates:gate?.gates??null,asOf:s.lastObservationAt,marketAsOf:m?.asOf??null,marketSourceAt:m?.sourceAt??null,
  completed:s.completed,wins:s.wins,losses:s.losses,equityUsd:s.equityUsd,realizedUsd:s.realizedUsd,feesUsd:s.feesUsd,
  newPolicyClosed:s.newPolicyClosed,newPolicyNetUsd:s.newPolicyNetUsd,pre554Completed:s.pre554Completed,migratedFrom:s.migratedFrom,
  position:p,latestDecision:s.decision,lastAction:s.lastAction,parentE15:parent,
  market:m?{...m,status,reason:revised?(s.decision?.reason||'V555_COMMON_CONTRACT'):gate?.blocked|| (m.suspension?'FROZEN_RANGE_NOT_RECONQUERED':'TRAJECTORY_QUALIFICATION'),
    admissionAllowed:!gate?.blocked&&states.some(x=>x.eligible)}:null,
  opportunity:s.decision?.hypothesis||null,threat:null,causalTrace:[],
  latestReadings:m?.geometry||null,marketObservations:s.marketObservations,
  tradeHead:s.history.filter(t=>!t.historicalPolicy).slice(-10),
  riskContract:'500_BTC_USD_ADVERSE_PRICE_MOVE_NO_GAIN_FLOOR',executionContract:'PAPER_ONLY_NO_FUNDED_BROKER'};
}
module.exports={VERSION,POLICY,verify,fromV553,step,summary};
