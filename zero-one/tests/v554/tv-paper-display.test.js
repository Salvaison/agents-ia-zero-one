'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'../..');
const source=fs.readFileSync(path.join(ROOT,'boono-tv/bridge.js'),'utf8'),now=1796317810383;
const begin=source.indexOf("const TV_V555_CONTRACT="),end=source.indexOf('// Historical observed causal cross',begin);
assert.ok(begin>=0&&end>begin);
const read=vm.runInNewContext(source.slice(begin,end)+'\ntvTradeRows',{Number,Array,round:(v,d)=>v==null?null:Number(Number(v).toFixed(d))});
const current='v555-common-contract-v1';
function trade(n,opts={}){return {tradeNo:n,entryAt:now-600000,exitAt:now-300000,direction:'short',entryPrice:55994.4,exitPrice:52089.9,netPnlUsd:103.1476,feesUsd:1.4477,entryContractRevision:current,...opts};}
test('TV uses current contract trades, not the earlier artifact or inherited ledger history',()=>{
 const s={engine:'V554',version:'v5.5.4-paper-ledger-v1',mode:'PAPER_ONLY',brokerOrdersEnabled:false,contractRevision:current,completed:247,
  history:[trade(228,{entryContractRevision:null}),trade(100,{historicalPolicy:true}),trade(230,{entryAt:now-49*3600000,exitAt:now-48*3600000-1}),trade(246)],
  position:{direction:'long',entryAt:now-100000,entryPrice:54248.6,contractRevision:current}};
 const rows=read(s,'V554',now);
 assert.equal(rows.length,2);assert.equal(rows[0].n,246);assert.equal(rows[0].displayEngine,'V555');assert.equal(rows[0].engine,'V554');
 assert.equal(rows[0].netPnlUsd,103.1476);assert.equal(rows[1].n,248);assert.equal(rows[1].open,true);
 assert.equal(read({...s,brokerOrdersEnabled:true},'V554',now).length,0);
 const v=read({mode:'PAPER_ONLY',brokerOrdersEnabled:false,version:'v5.4.3-paper-ledger-v1.0',history:[trade(401,{entryContractRevision:null})]},'V543',now);
 assert.equal(v[0].displayEngine,'V543');
});
function browser(file){
 const nodes=new Map(),paint=[];
 const node=(key)=>{if(!nodes.has(key)){
  const ctx={fillStyle:'',fillRect(x,y,w,h){paint.push({key,color:this.fillStyle,x,y,w,h});}};
  for(const name of ['save','restore','setTransform','beginPath','rect','clip','moveTo','lineTo','stroke','arc','fill'])ctx[name]=()=>{};
  nodes.set(key,{innerHTML:'',textContent:'',width:1000,height:180,dataset:{},classList:{toggle(){}},setAttribute(){},getContext:()=>ctx});
 }return nodes.get(key);};
 const w={devicePixelRatio:1,BoonoCharts:{drawPrice(){},drawWave(){},waveLimit(){return 100;}}};
 vm.runInNewContext(fs.readFileSync(file,'utf8'),{window:w,document:{querySelector:node},location:{search:'?panel=state'},URLSearchParams,Date,console,
  setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,fetch:async()=>({ok:false})});
 return {api:w.BoonoTVCharts,node,paint};
}
test('TV renderer displays V555 and V543 independently in history and on all three charts',()=>{
 const x=browser(path.join(ROOT,'boono-tv/scene/chart-views.js')),t=Date.now()-1000;
 const closed=(n,engine,displayEngine,net)=>({n,engine,displayEngine,paper:true,entryTs:t-1200000,exitTs:t-300000,direction:'short',entryPrice:55994.4,exitPrice:52089.9,netPnlUsd:net});
 const s={engine554:{generation:'V555'},market:{price:54200,fresh:true},series:{mcb3:[{ts:t,lbw:1,bw:2}],mcb15:[{ts:t,lbw:1,bw:2}]},
  trades:[closed(246,'V554','V555',103.1476),closed(401,'V543','V543',73.799),{...closed(228,'V554','V555',-9),activePaper:false}]};
 x.api.onSnapshot(s);x.api.setView('trades');
 assert.equal(x.api.markerCount,2);assert.match(x.node('#completedTradesList').innerHTML,/V555<small> #246/);
 assert.match(x.node('#completedTradesList').innerHTML,/V543<small> #401/);
 assert.match(x.node('#tradeEngineSummary').innerHTML,/V555 · 1 clôtures/);
 assert.match(x.node('#tradeEngineSummary').innerHTML,/\+103,15/);assert.doesNotMatch(x.node('#completedTradesList').innerHTML,/#228/);
 x.api.setView('charts');
 for(const key of ['#trioPriceCanvas','#trioMcb15Canvas','#trioMcb3Canvas']){
  assert.ok(x.paint.some(p=>p.key===key&&p.color==='rgba(135,206,250,.93)'&&p.w>0),key+' blue');
  assert.ok(x.paint.some(p=>p.key===key&&p.color==='rgba(233,139,194,.90)'&&p.w>0),key+' pink');
 }
 assert.ok(x.api.tradeMarkers().some(m=>m.engine==='V555'&&m.n===246));
});
