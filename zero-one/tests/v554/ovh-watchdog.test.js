'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const W=require('../../modules/platform/ovh-collection-watchdog');
const at=1800000000000;
function input(tf='15'){
 const f=Object.fromEntries(['3','15','60','240','1D'].map(t=>[t,{live:{fresh:true},closed:{fresh:true}}]));
 return {cdp:true,tabs:[{role:'TA',tf:'15',symbol:'OKX:BTCUSDT.P',sr:true},{role:'MCB',tf:'3',symbol:'OKX:BTCUSDT.P',mcb:true},{role:'MCB',tf,symbol:'OKX:BTCUSDT.P',mcb:true}],files:f,sr:{fresh:true}};
}
test('healthy and rotating higher TF do not trigger recovery',()=>{assert.equal(W.classify(input()).status,'HEALTHY');const x=input('60');x.files['15'].live.fresh=false;assert.equal(W.classify(x).status,'HEALTHY');});
test('auth or disconnected session never triggers restart or connect',()=>{const x=input();x.tabs[0].disconnected=true;x.files['3'].live.fresh=false;assert.equal(W.classify(x).action,null);assert.equal(W.classify(x).status,'SESSION_REQUIRES_USER');});
test('actual file freeze is detected despite live Chrome',()=>{const x=input();x.files['3'].live.fresh=false;const o=W.classify(x);assert.equal(o.action,'collecteur-3m');assert.equal(W.recovery(at,o).command,null);assert.equal(W.recovery(at+60000,o,{lastActionCandidate:o.action,consecutive:1}).command,o.action);});
test('bounded recovery and no periodic restart on healthy state',()=>{const x=input(),o=W.classify(x);assert.equal(W.recovery(at,o,{consecutive:99}).command,null);const bad={action:'collecteur-tab2'};assert.equal(W.recovery(at,bad,{lastActionCandidate:bad.action,consecutive:5,attempts:[{at:at-30000,kind:bad.action}]}).command,null);});
test('CDP restart only after persistent failure, with cooldown',()=>{const o=W.classify({cdp:false});assert.equal(W.recovery(at,o).command,null);assert.equal(W.recovery(at,o,{lastActionCandidate:o.action,consecutive:1}).command,'chrome');assert.equal(W.recovery(at,o,{lastActionCandidate:o.action,consecutive:3,attempts:[{at:at-1000,kind:o.action}]}).command,null);});

test('TA freely chosen TF pauses SR without relaunching',()=>{const x=input();x.tabs[0].tf='3';x.sr.fresh=false;const o=W.classify(x);assert.equal(o.status,'DEGRADED');assert.deepEqual(o.issues,['SR_WAITING_FOR_TA_15M']);assert.equal(o.action,null);});
test('wrong TA symbol cannot qualify SR or trigger restart',()=>{const x=input();x.tabs[0].symbol='BYBIT:BTCUSD.P';const o=W.classify(x);assert.deepEqual(o.issues,['SR_WRONG_TA_SYMBOL']);assert.equal(o.action,null);});
