'use strict';
// Controlled activation, from frozen PAPER ledger. No order or old-state edit
// during preflight. Market bootstrap uses observed Bâton + closed CSV proxies.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const P=require('../modules/v554/paper'),R=require('../modules/v554/paper-runner'),T=require('../modules/v554/territory-v02'),
 S=require('../modules/v554/structure-shadow-runner');
const DATA=path.resolve(__dirname,'../data'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
function seed(s){
 const m=s.marketMemory.latest,rows=s.marketMemory.trajectory.rows,b=S.bars()['3m'];
 if(!m||Date.now()-m.sourceAt>95000||!rows.length||rows.at(-1).ts!==m.sourceAt)throw Error('TERRITORY_SEED_STALE');
 const map=new Map(),lo=rows[0].ts,hi=m.sourceAt;
 // Observed base market suspensions, never positions or P&L.
 for(const n of fs.readdirSync(DATA).filter(n=>/^v554-shadow-samples.*\.ndjson$/.test(n))){
  for(const l of fs.readFileSync(path.join(DATA,n),'utf8').split('\n'))try{
   const x=JSON.parse(l);if(x.sourceAt>=lo&&x.sourceAt<hi&&x.asOf<=m.asOf&&x.asOf>=x.sourceAt&&x.decisionImpact===false&&x.brokerOrdersEnabled===false)
    map.set(x.sourceAt,{sourceAt:x.sourceAt,asOf:x.asOf,suspension:x.suspension,noise:x.hypotheses?.UP?.evidence?.noise});
  }catch{}
 }
 const t=T.initial();
 for(const p of rows){
  const x=p.ts===hi?m:map.get(p.ts),known=p.ts===hi?m.asOf:Math.max(t.knownAt,x?.asOf||p.ts);
  T.observe(t,p,known,b.filter(z=>z.closeAt<=p.ts),x||null,'BOOTSTRAP_CLOSE_PROXY');
 }
 if(t.sourceAt!==hi)throw Error('TERRITORY_SEED_NOT_CURRENT');
 // Preserve an unresolved old shadow envelope older than the raw seed,
 // using its ORIGINAL bounds, not its accumulated rejected extremes.
 const old=read(path.join(DATA,'v554-structure-shadow-state.json')).market;
 if(old?.episode&&old.episode.since<lo&&old.sourceAt<=hi&&old.episode.originalHigh>old.episode.originalLow){
  const e=old.episode;
  t.episode={id:'MIGRATED-OLDER-CONTEST-'+e.id,since:e.since,knownAt:m.asOf,fromAt:e.fromAt,
   originalLow:e.originalLow,originalHigh:e.originalHigh,low:e.originalLow,high:e.originalHigh,channel:null,trigger:'OLDER_OBSERVED_CONTEST_ORIGINAL_BOUNDS',
   phases:e.phases||[],provisional:null,failures:e.failures||[],coverageInterrupted:true};
  t.resolvedEpisode=null;t.latest={...t.latest,structure:{state:'CONTESTED',id:t.episode.id},episode:{id:t.episode.id,since:e.since,low:e.originalLow,high:e.originalHigh,originalLow:e.originalLow,originalHigh:e.originalHigh,failures:t.episode.failures,coverageInterrupted:true}};
 }
 return {memory:t,qualification:null,sourceAt:hi,bootstrap:t.bootstrapObservations};
}
function activate(s,at){
 P.verify(s);if(s.admissionPolicyVersion)throw Error('TERRITORY_ALREADY_ACTIVATED');
 const old=JSON.stringify(s),z=seed(s),n={...s,admissionPolicyVersion:T.VERSION,territoryActivatedAt:at,territoryMemory:z.memory,territoryQualification:null,
  territoryActivation:{at,preTerritoryCompleted:s.completed,preTerritoryEquityUsd:s.equityUsd,seedSourceAt:z.sourceAt,bootstrapObservations:z.bootstrap,provenance:'BOOTSTRAP_CLOSE_PROXY_NO_RETROACTIVE_TRADES'}};
 for(const k of Object.keys(s))if(JSON.stringify(n[k])!==JSON.stringify(s[k]))throw Error('ACTIVATION_PARITY_'+k);
 if(JSON.stringify(s)!==old)throw Error('SOURCE_MUTATED');P.verify(n);return n;
}
function main(){
 const dry=process.argv.includes('--dry-read'),at=Date.now(),buf=fs.readFileSync(R.FILES.state),old=JSON.parse(buf);
 const ps=JSON.parse(cp.execFileSync('pm2',['jlist'],{encoding:'utf8'})),p=ps.find(x=>x.name==='boono-v554-paper');
 if(!dry&&p?.pm2_env?.status!=='stopped')throw Error('STOP_PAPER_BEFORE_ACTIVATION');
 const s=activate(old,at),result={mode:dry?'READ_ONLY_PREFLIGHT':'ACTIVATION_CREATED',at,version:T.VERSION,completed:s.completed,equityUsd:s.equityUsd,
  position:s.position?.direction||'FLAT',entryAt:s.position?.entryAt??null,entryPrice:s.position?.entryPrice??null,sourceSha256:sha(buf),seed:s.territoryActivation,
  structure:s.territoryMemory.latest.structure,ma3:s.territoryMemory.latest.ma3,brokerOrdersEnabled:false};
 if(!dry){
  const folder=path.join('/root/boonolab-archives','V554_TERRITORY_V02_'+new Date(at).toISOString().replace(/[:.]/g,'-'));
  fs.mkdirSync(folder);
  for(const name of ['v554-paper-state.json','v554-paper-summary.json']){
   const src=path.join(DATA,name),b=fs.readFileSync(src);fs.writeFileSync(path.join(folder,name),b,{flag:'wx'});
  }
  if(sha(fs.readFileSync(R.FILES.state))!==result.sourceSha256)throw Error('FROZEN_SOURCE_MOVED');
  result.archive=folder;fs.writeFileSync(path.join(folder,'MANIFEST.json'),JSON.stringify(result,null,2));
  R.save(s);
 }
 console.log(JSON.stringify(result,null,2));
}
if(require.main===module)main();
module.exports={activate,seed};