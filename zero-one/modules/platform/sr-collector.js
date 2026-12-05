'use strict';
// Permanent SR observation; independent of all trading and research accounts.
const fs=require('node:fs'),path=require('node:path');
const SR=require('../v554/market-cipher-sr-observer');
const {appendRotatingNdjson}=require('../v3lab/storage/rotating-ndjson');
const DATA=path.resolve(__dirname,'../../data'),F={summary:path.join(DATA,'boonolab-market-cipher-sr-summary.json'),journal:path.join(DATA,'boonolab-market-cipher-sr-observations.ndjson')};
async function once(){
 let row;
 try{row=await SR.capture();}catch(e){row={version:SR.VERSION,observedAt:Date.now(),available:false,reason:String(e.message).slice(0,200),decisionImpact:false,brokerOrdersEnabled:false};}
 row={...row,collector:'boono-market-cipher-sr',platformVersion:'5.5.6'};
 if(row.decisionImpact!==false||row.brokerOrdersEnabled!==false)throw Error('SR_INVALID_OBSERVATION');
 return row;
}
function persist(row){
 appendRotatingNdjson(F.journal,row,{maxBytes:4*1024*1024,maxSegments:48});
 const p=F.summary+'.tmp-'+process.pid;fs.writeFileSync(p,JSON.stringify(row));fs.renameSync(p,F.summary);
}
async function main(){
 if(process.argv.includes('--check')){console.log(JSON.stringify(await once()));return;}
 let busy=false;
 const tick=async()=>{if(busy)return;busy=true;try{persist(await once());}catch(e){console.error('[SR COLLECTOR] '+e.message);}finally{busy=false;}};
 console.log('[SR COLLECTOR] autonomous, read-only chart legend');
 tick();setInterval(tick,60000);
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={F,once,persist};
