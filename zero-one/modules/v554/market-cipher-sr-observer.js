'use strict';
// Only values visible in the user's chart legend. No Pine/source inspection,
// no mouse movement, chart switching, page reload or setting changes.
const CDP=require('chrome-remote-interface');
const VERSION='boono-market-cipher-sr-observation-v0.1';
const TITLES=['Pivot High','Pivot Low','Center of Range','Cipher Resistance','Cipher Support','VWAP'];
function parse(x){const s=String(x??'').trim();return /^[−-]?[0-9][0-9,.]*$/.test(s)?Number(s.replace(/,/g,'').replace('−','-')):null;}
async function capture(){
 const tabs=await CDP.List({host:'127.0.0.1',port:9222});
 const t=tabs.find(x=>x.type==='page'&&x.title.includes('BOONOTRADE15')&&x.url.startsWith('https://www.tradingview.com/chart/'));
 if(!t)return {version:VERSION,observedAt:Date.now(),available:false,reason:'CHART_NOT_FOUND',decisionImpact:false,brokerOrdersEnabled:false};
 const c=await CDP({host:'127.0.0.1',port:9222,target:t.id});
 try{
  const r=await c.Runtime.evaluate({expression:`(()=>{const n=[...document.querySelectorAll('[data-qa-id="legend-source-item"]')].find(x=>[...x.querySelectorAll('[data-qa-id="title-wrapper legend-source-title"]')].some(z=>z.innerText.trim()==='MarketCipher_SR'));return {title:document.title,series:[...document.querySelectorAll('[data-qa-id="legend-series-item"]')].map(e=>e.innerText),settings:n?[...n.querySelectorAll('[data-qa-id="title-wrapper legend-source-description"]')].map(e=>e.innerText):[],values:n?[...n.querySelectorAll('[data-test-id-value-title]')].map(e=>({label:e.getAttribute('data-test-id-value-title'),text:e.innerText.trim(),color:getComputedStyle(e.firstElementChild||e).color})):[]}})()`,returnByValue:true});
  const v=r.result.value,vals=Object.fromEntries((v?.values||[]).filter(x=>TITLES.includes(x.label)).map(x=>[x.label,parse(x.text)]));
  const ok=!!v?.title?.startsWith('BTCUSD.P')&&v.series.some(x=>x.includes('BTCUSD Perpetual Contract')&&x.includes('\n15\nBybit\n'))&&TITLES.every(x=>Number.isFinite(vals[x]));
  const valid=ok&&vals['Pivot High']>=vals['Pivot Low']&&Math.abs(vals['Center of Range']-(vals['Pivot High']+vals['Pivot Low'])/2)<=.11;
  return {version:VERSION,observedAt:Date.now(),available:valid,reason:valid?'VISIBLE_LEGEND_OBSERVED':'LEGEND_NOT_VALIDATED',chart:'BOONOTRADE15',symbol:'BYBIT:BTCUSD.P',timeframe:'15m',
   settings:v?.settings??[],values:valid?vals:null,rawValues:v?.values??[],series:v?.series??[],barTime:null,source:'READ_ONLY_VISIBLE_TRADINGVIEW_LEGEND',
   note:'Observation timestamp only; legend may reflect cursor rather than last bar. No historical availability claim. Separate Bybit basis from OKX execution.',
   decisionImpact:false,brokerOrdersEnabled:false};
 }finally{await c.close();}
}
if(require.main===module)capture().then(x=>console.log(JSON.stringify(x))).catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={VERSION,TITLES,capture,parse};
