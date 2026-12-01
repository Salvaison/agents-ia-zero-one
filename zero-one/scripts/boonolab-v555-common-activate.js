'use strict';
// Preserve the continuous V555 PAPER account; no synthetic exit or fill.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const P=require('../modules/v554/paper'),R=require('../modules/v554/paper-runner'),C=require('../modules/v554/common-contract'),T=require('../modules/v554/territory-v02'),B=require('../modules/v554/structure-shadow-runner');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
function activate(old,at){
 P.verify(old);if(old.admissionPolicyVersion!==T.VERSION||old.contractRevision)throw Error('V555_REVISION_SOURCE_UNEXPECTED');
 const m=old.marketMemory.latest,t=old.territoryMemory;
 if(!m||m.sourceAt!==t.sourceAt||at-m.sourceAt>95000||m.asOf>at||!t.points.length||t.points.at(-1).ts!==m.sourceAt)throw Error('V555_REVISION_SOURCE_STALE');
 const s={...old,contractRevision:C.VERSION,contractRevisionActivatedAt:at,commonMemory:C.initial()};
 s.commonMemory.sourceAt=t.sourceAt;s.commonMemory.knownAt=t.knownAt;
 C.updateLegs(s.commonMemory,m,t.points);
 // Initial development metrics use already retained observations. Do not
 // mutate the existing territory on migration or create a backdated fill.
 const copy=JSON.parse(JSON.stringify(t)),bars=B.bars()['3m'].filter(x=>x.closeAt<=m.asOf);
 C.development(s.commonMemory,copy,t.points.at(-1),m,bars,m.asOf);
 // If the dry reconstruction found a successor, do not archive an invented
 // transition on migration. It will be re-evaluated at the next live sample.
 if(!copy.resolvedEpisode&&t.resolvedEpisode){s.commonMemory.successors=[];s.commonMemory.development=null;s.commonMemory.events=[];}
 s.commonMemory.latest=null;
 s.contractRevisionActivation={at,preRevisionCompleted:old.completed,preRevisionEquityUsd:old.equityUsd,seedSourceAt:t.sourceAt,retainedMarketPoints:t.points.length,provenance:'LIVE_STATE_PRESERVED_NO_RETROACTIVE_FILL'};
 for(const k of Object.keys(old))if(JSON.stringify(s[k])!==JSON.stringify(old[k]))throw Error('V555_REVISION_PARITY_'+k);
 return P.verify(s);
}
function main(){
 const dry=process.argv.includes('--dry-read'),at=Date.now(),buf=fs.readFileSync(R.FILES.state),old=JSON.parse(buf);
 const ps=JSON.parse(cp.execFileSync('pm2',['jlist'],{encoding:'utf8'})),p=ps.find(x=>x.name==='boono-v554-paper');
 if(!dry&&p?.pm2_env?.status!=='stopped')throw Error('STOP_PAPER_BEFORE_REVISION');
 const s=activate(old,at),result={mode:dry?'READ_ONLY_PREFLIGHT':'REVISION_ACTIVATED',at,version:C.VERSION,completed:s.completed,equityUsd:s.equityUsd,feesUsd:s.feesUsd,position:s.position?.direction||'FLAT',entryAt:s.position?.entryAt??null,entryPrice:s.position?.entryPrice??null,sourceSha256:sha(buf),seed:s.contractRevisionActivation,brokerOrdersEnabled:false};
 if(!dry){
  const archive=path.join('/root/boonolab-archives','V555_COMMON_REVISION_'+new Date(at).toISOString().replace(/[:.]/g,'-'));
  fs.mkdirSync(archive);
  for(const [name,file] of [['v554-paper-state.json',R.FILES.state],['v554-paper-summary.json',R.FILES.summary]])fs.writeFileSync(path.join(archive,name),fs.readFileSync(file),{flag:'wx'});
  if(sha(fs.readFileSync(R.FILES.state))!==result.sourceSha256)throw Error('FROZEN_SOURCE_MOVED');
  result.archive=archive;fs.writeFileSync(path.join(archive,'MANIFEST.json'),JSON.stringify(result,null,2));R.save(s);
 }
 console.log(JSON.stringify(result,null,2));
}
if(require.main===module)main();
module.exports={activate};
