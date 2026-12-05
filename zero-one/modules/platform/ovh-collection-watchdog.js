'use strict';
// V556 infrastructure only. Never reads or writes trading ledgers.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const CDP=require('chrome-remote-interface');
const {appendRotatingNdjson}=require('../v3lab/storage/rotating-ndjson');
const DATA=path.resolve(__dirname,'../../data'),MCB=path.resolve(__dirname,'../../../data/mcb-live');
const STATE=path.join(DATA,'boonolab-collection-health.json'),EVENTS=path.join(DATA,'boonolab-collection-health.ndjson');
const MIN=60000,PERIOD={'3':3,'15':15,'60':60,'240':240,'1D':1440,'1W':10080},LABEL={'3':'3m','15':'15m','60':'1h','240':'4h','1D':'1d','1W':'1w'};
const norm=x=>({'D':'1D','W':'1W'}[x]||String(x??''));
const finite=Number.isFinite;
function fileHealth(file,now,period,live){
 try{
  const stat=fs.statSync(file),last=fs.readFileSync(file,'utf8').trimEnd().split('\n').at(-1).split(',');
  const bar=Date.parse(last[0]),age=now-stat.mtimeMs;
  const valid=finite(bar)&&last.length>=8&&[4,5,6,7].every(i=>last[i]!==''&&finite(Number(last[i])))&&Number(last[4])>0;
  const barAge=now-bar-(live?0:period*MIN);
  return {available:valid,barAt:bar,writeAgeMs:Math.round(age),barAgeMs:barAge,
   fresh:valid&&age>=-5000&&barAge>=-MIN&&barAge<=(live?period*MIN+90000:period*MIN+120000)&&(!live||age<=90000)};
 }catch(e){return {available:false,fresh:false,error:e.code||e.message};}
}
function classify({tabs,cdp,files,sr}){
 const issues=[];
 if(!cdp)return {status:'CDP_UNAVAILABLE',issues:['CDP_UNAVAILABLE'],action:'CHROME_IF_PERSISTENT'};
 if(tabs.some(t=>t.disconnected||t.auth))return {status:'SESSION_REQUIRES_USER',issues:['TRADINGVIEW_SESSION_REQUIRES_USER'],action:null};
 const personal=tabs.filter(t=>t.role==='TA'),collectors=tabs.filter(t=>t.role==='MCB');
 if(personal.length!==1||collectors.length!==2||tabs.length!==3)return {status:'CHART_LAYOUT_MISMATCH',issues:['EXPECTED_ONE_TA_TWO_COLLECTORS'],action:null};
 const fixed=collectors.find(t=>t.tf==='3'),other=collectors.find(t=>t!==fixed&&PERIOD[t.tf]&&t.tf!=='3');
 if(!fixed||!other||collectors.some(t=>t.symbol!=='OKX:BTCUSDT.P'))return {status:'COLLECTOR_TF_OR_SYMBOL_MISMATCH',issues:['COLLECTOR_TF_OR_SYMBOL_MISMATCH'],action:null};
 if(!fixed.mcb||!other.mcb)return {status:'INDICATOR_UNAVAILABLE',issues:['COLLECTOR_MCB_MISSING'],action:null};
 let action=null;
 if(!files['3']?.live?.fresh){issues.push('MCB3_LIVE_STALE');action='collecteur-3m';}
 if(!files[other.tf]?.live?.fresh){issues.push('ACTIVE_'+other.tf+'_LIVE_STALE');action=action||'collecteur-tab2';}
 for(const tf of ['3','15','60','240','1D']){
  if(!files[tf]?.closed?.fresh){issues.push('CLOSED_'+tf+'_STALE');if(!action&&tf==='3')action='collecteur-3m';if(!action&&tf===other.tf)action='collecteur-tab2';}
 }
 if(personal[0].symbol!=='OKX:BTCUSDT.P'){issues.push('SR_WRONG_TA_SYMBOL');}
 else if(personal[0].tf!=='15'){issues.push('SR_WAITING_FOR_TA_15M');}
 else if(!sr.fresh){issues.push('SR_UNAVAILABLE_OR_STALE');if(!action&&personal[0].sr)action='boono-market-cipher-sr';}
 return {status:issues.length?'DEGRADED':'HEALTHY',issues,action};
}
async function inspect(){
 let tabs=[],cdp=false;
 try{
  const list=await CDP.List({host:'127.0.0.1',port:9222});
  cdp=true;
  for(const t of list.filter(x=>x.type==='page'&&x.url.includes('tradingview.com'))){
   const c=await CDP({host:'127.0.0.1',port:9222,target:t.id});
   try{
    const r=await c.Runtime.evaluate({expression:`(()=>{const body=document.body?.innerText||'';const series=[...document.querySelectorAll('[data-qa-id="legend-series-item"]')].map(e=>e.innerText);const names=[...document.querySelectorAll('[data-qa-id="legend-source-item"]')].map(e=>e.innerText.split('\\n')[0]);let tf=null,symbol=null;try{const w=window.TradingViewApi._activeChartWidgetWV.value();tf=String(w.resolution());symbol=String(w.symbol());for(const study of(w.getAllStudies()||[])){const n=String(study.name||'');if(n)names.push(n);}}catch{}return {disconnected:/Session disconnected|Your session ended because your account was accessed|only one active session/i.test(body),auth:location.pathname.includes('/accounts/signin'),tf,symbol,mcb:names.some(x=>/MarketCipher[_ ]?B/i.test(x)),sr:names.some(x=>/MarketCipher[_ ]?SR/i.test(x)),series}})()`,returnByValue:true});
    const v=r.result.value||{};
    tabs.push({id:t.id,role:t.url.includes('/chart/2AqpEMfD/')?'MCB':t.url.includes('/chart/qljTf3vu/')?'TA':'OTHER',tf:norm(v.tf),symbol:v.symbol,disconnected:!!v.disconnected,auth:!!v.auth,mcb:!!v.mcb,sr:!!v.sr});
   }finally{await c.close();}
  }
 }catch(e){cdp=false;}
 const now=Date.now(),files={};
 for(const [tf,period] of Object.entries(PERIOD)){
  files[tf]={live:fileHealth(path.join(MCB,'mcb_'+LABEL[tf]+'_live.csv'),now,period,true),closed:fileHealth(path.join(MCB,'mcb_'+LABEL[tf]+'.csv'),now,period,false)};
 }
 let sr={fresh:false};
 try{const x=JSON.parse(fs.readFileSync(path.join(DATA,'boonolab-market-cipher-sr-summary.json'),'utf8'));
  sr={available:x.available===true,ageMs:now-x.observedAt,symbol:x.symbol??null,timeframe:x.timeframe??null,reason:x.reason??null,fresh:x.available===true&&x.symbol==='OKX:BTCUSDT.P'&&x.timeframe==='15m'&&now-x.observedAt>=0&&now-x.observedAt<=150000};
 }catch{}
 return {at:now,cdp,tabs,files,sr,...classify({tabs,cdp,files,sr})};
}
function recovery(now,observation,prev={}){
 const signature=observation.action||null;
 const consecutive=signature&&signature===prev.lastActionCandidate?(prev.consecutive||0)+1:signature?1:0;
 const attempts=(prev.attempts||[]).filter(x=>now-x.at<6*60*MIN);
 let command=null;
 if(signature&&consecutive>=2&&!attempts.some(x=>x.kind===signature&&now-x.at<10*MIN)&&attempts.filter(x=>x.kind===signature).length<3){
  if(signature==='CHROME_IF_PERSISTENT'){
   if(!attempts.some(x=>x.kind===signature&&now-x.at<30*MIN)&&attempts.filter(x=>x.kind===signature).length<2)command='chrome';
  }else if(['collecteur-3m','collecteur-tab2','boono-market-cipher-sr'].includes(signature))command=signature;
 }
 // If a responsive chart has stale MCB after two collector recoveries,
 // escalate only on the same continuing problem, not an auth/layout issue.
 if(signature&&signature.startsWith('collecteur-')&&consecutive>=5&&attempts.filter(x=>x.kind===signature).length>=2&&!attempts.some(x=>x.kind==='CHROME_IF_PERSISTENT'&&now-x.at<30*MIN)&&attempts.filter(x=>x.kind==='CHROME_IF_PERSISTENT').length<2)command='chrome';
 return {lastActionCandidate:signature,consecutive,attempts,command};
}
function atomic(file,o){const p=file+'.tmp-'+process.pid;fs.writeFileSync(p,JSON.stringify(o));fs.renameSync(p,file);}
async function main(){
 const o=await inspect();if(process.argv.includes('--check')){console.log(JSON.stringify(o));return;}
 const stage=path.resolve(__dirname,'../../../..'),active=fs.existsSync(path.join(stage,'LIVE_OWNER_OVH'))&&!fs.existsSync(path.join(stage,'STAGING_ONLY'));
 let prior={};try{prior=JSON.parse(fs.readFileSync(STATE,'utf8'));}catch{}
 const r=recovery(o.at,o,prior.recovery),action=active?r.command:null;
 let result=null;
 if(action){
  const cmd=action==='chrome'?'systemctl':path.join(stage,'runtime/node_modules/.bin/pm2');
  const args=action==='chrome'?['--user','restart','boono-trade-chrome.service']:['restart',action];
  try{cp.execFileSync(cmd,args,{timeout:25000,stdio:'pipe',env:{...process.env,PM2_HOME:path.join(stage,'runtime/pm2')}});result='REQUESTED';}catch(e){result='FAILED:'+String(e.message).slice(0,200);}
  r.attempts.push({at:o.at,kind:action==='chrome'?'CHROME_IF_PERSISTENT':action,result});
 }
 atomic(STATE,{version:'boonolab-ovh-collection-watchdog-v1',decisionImpact:false,brokerOrdersEnabled:false,...o,recovery:r,automaticRecoveryEnabled:active,actionTaken:action,result});
 if(o.status!==prior.status||action||!prior.at)appendRotatingNdjson(EVENTS,{at:o.at,status:o.status,issues:o.issues,action,result,decisionImpact:false},{maxBytes:1024*1024,maxSegments:14});
 console.log(JSON.stringify({at:o.at,status:o.status,issues:o.issues,action,result,active}));
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={classify,recovery,fileHealth,inspect};
