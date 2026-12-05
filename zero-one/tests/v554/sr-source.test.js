'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const S=require('../../modules/v554/market-cipher-sr-observer');
function fixture(){return {symbol:'OKX:BTCUSDT.P',tf:'15',series:['B\nBTCUSDT Perpetual Swap Contract\n15\nOKX\nOpen'],values:S.TITLES.map((label,i)=>({label,text:['45,000','41,000','43,000','44,000','42,000','43,200'][i]}))};}
test('OKX15 visible legend with midpoint is accepted',()=>{const r=S.qualify(fixture(),100);assert.equal(r.available,true);assert.equal(r.values.VWAP,43200);assert.equal(r.symbol,'OKX:BTCUSDT.P');assert.equal(r.barTime,null);assert.equal(r.decisionImpact,false);});
test('wrong timeframe records actual provenance and does not invent data',()=>{const r=S.qualify({...fixture(),tf:'3'},100);assert.equal(r.available,false);assert.equal(r.reason,'SR_WAITING_FOR_TA_15M');assert.equal(r.timeframe,'3m');assert.equal(r.values,null);});
test('Bybit, session disconnected and unknown chart are rejected',()=>{assert.equal(S.qualify({...fixture(),symbol:'BYBIT:BTCUSD.P'}).reason,'SR_WRONG_SYMBOL');assert.equal(S.qualify({...fixture(),disconnected:true}).reason,'TRADINGVIEW_SESSION_DISCONNECTED');assert.equal(S.qualify(null).reason,'CHART_METADATA_UNAVAILABLE');});
test('incoherent visible series, missing values or bad range rejected',()=>{assert.equal(S.qualify({...fixture(),series:[]}).reason,'SERIES_NOT_VALIDATED');assert.equal(S.qualify({...fixture(),values:[]}).reason,'LEGEND_NOT_VALIDATED');const x=fixture();x.values[2].text='44,000';assert.equal(S.qualify(x).reason,'RANGE_NOT_VALIDATED');});
