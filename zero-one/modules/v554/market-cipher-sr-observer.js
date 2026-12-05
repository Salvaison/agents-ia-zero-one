'use strict';
// Observe the visible legend without moving the cursor, changing timeframe,
// inspecting Pine, reconnecting the account or switching the chart.
const CDP=require('chrome-remote-interface');
const VERSION='boono-market-cipher-sr-observation-v0.2';
const REQUIRED_SYMBOL='OKX:BTCUSDT.P', REQUIRED_TF='15';
const TITLES=['Pivot High','Pivot Low','Center of Range','Cipher Resistance','Cipher Support','VWAP'];
function parse(x){const s=String(x??'').trim();return /^[−-]?[0-9][0-9,.]*$/.test(s)?Number(s.replace(/,/g,'').replace('−','-')):null;}
function qualify(v,now=Date.now()){
 const vals=Object.fromEntries((v?.values||[]).filter(x=>TITLES.includes(x.label)).map(x=>[x.label,parse(x.text)]));
 const symbol=v?.symbol||null,tf=v?.tf||null;
 let reason='VISIBLE_LEGEND_OBSERVED';
 if(v?.disconnected)reason='TRADINGVIEW_SESSION_DISCONNECTED';
 else if(!symbol||!tf)reason='CHART_METADATA_UNAVAILABLE';
 else if(symbol!==REQUIRED_SYMBOL)reason='SR_WRONG_SYMBOL';
 else if(tf!==REQUIRED_TF)reason='SR_WAITING_FOR_TA_15M';
 else if(!Array.isArray(v.series)||!v.series.some(x=>x.includes('BTCUSDT Perpetual Swap Contract')&&x.includes('\n15\nOKX\n')))reason='SERIES_NOT_VALIDATED';
 else if(!TITLES.every(x=>Number.isFinite(vals[x])))reason='LEGEND_NOT_VALIDATED';
 else if(vals['Pivot High']<vals['Pivot Low']||Math.abs(vals['Center of Range']-(vals['Pivot High']+vals['Pivot Low'])/2)>.11)reason='RANGE_NOT_VALIDATED';
 const available=reason==='VISIBLE_LEGEND_OBSERVED';
 return {version:VERSION,observedAt:now,available,reason,chart:'BOONOTRADE15',symbol,timeframe:tf===null?null:/^\d+$/.test(tf)?tf+'m':tf,requiredSymbol:REQUIRED_SYMBOL,requiredTimeframe:'15m',
  settings:v?.settings??[],values:available?vals:null,rawValues:v?.values??[],series:v?.series??[],barTime:null,source:'READ_ONLY_VISIBLE_TRADINGVIEW_LEGEND',
  note:'Observation timestamp only; legend may reflect cursor rather than last bar. No historical availability claim. Historical Bybit v0.1 rows remain unchanged.',
  decisionImpact:false,brokerOrdersEnabled:false};
}
async function capture(){
 const tabs=await CDP.List({host:'127.0.0.1',port:9222});
 const t=tabs.find(x=>x.type==='page'&&x.url.startsWith('https://www.tradingview.com/chart/qljTf3vu/'));
 if(!t)return {...qualify(null),reason:'CHART_NOT_FOUND'};
 const c=await CDP({host:'127.0.0.1',port:9222,target:t.id});
 try{
  const r=await c.Runtime.evaluate({expression:`(()=>{const n=[...document.querySelectorAll('[data-qa-id="legend-source-item"]')].find(x=>[...x.querySelectorAll('[data-qa-id="title-wrapper legend-source-title"]')].some(z=>z.innerText.trim()==='MarketCipher_SR'));let symbol=null,tf=null;try{const w=window.TradingViewApi._activeChartWidgetWV.value();symbol=String(w.symbol());tf=String(w.resolution());}catch{}const body=document.body?.innerText||'';return {title:document.title,symbol,tf,disconnected:/Session disconnected|Your session ended because your account was accessed|only one active session/i.test(body),series:[...document.querySelectorAll('[data-qa-id="legend-series-item"]')].map(e=>e.innerText),settings:n?[...n.querySelectorAll('[data-qa-id="title-wrapper legend-source-description"]')].map(e=>e.innerText):[],values:n?[...n.querySelectorAll('[data-test-id-value-title]')].map(e=>({label:e.getAttribute('data-test-id-value-title'),text:e.innerText.trim(),color:getComputedStyle(e.firstElementChild||e).color})):[]}})()`,returnByValue:true});
  return qualify(r.result.value);
 }finally{await c.close();}
}
if(require.main===module)capture().then(x=>console.log(JSON.stringify(x))).catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={VERSION,TITLES,capture,parse,qualify};
