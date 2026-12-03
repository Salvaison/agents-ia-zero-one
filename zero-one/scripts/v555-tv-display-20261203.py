#!/usr/bin/env python3
"""OD-20261203-001: narrow read-only TV display correction; no scene redesign."""
import argparse, shutil, subprocess
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('root',type=Path,help='boono-tv directory')
p.add_argument('--studio',action='store_true',help='apply only to the active OVH scene')
p.add_argument('--backup',type=Path,required=True)
a=p.parse_args()
root=a.root
p0=root/'scene/chart-views.js'
s=p0.read_text()
needle="function tradeMarkers(){"
assert s.count(needle)==1 and 'function paperEngine(' not in s
s=s.replace(needle,"""// Canonical display identity is independent of the legacy transport key.
function paperEngine(t){
 const e=t?.displayEngine||t?.entryGeneration||t?.engine;
 return ['V555','V554','V543'].includes(e)?e:null;
}
function isPaperTrade(t){
 return t?.paper===true&&t.activePaper!==false&&paperEngine(t)!==null&&
  Number.isFinite(Number(t.entryTs))&&Number(t.entryTs)>0&&['long','short'].includes(t.direction);
}
function tradeMarkers(){""")
s=s.replace("direction:e.direction,n:e.n,price:e.entryPrice","direction:e.direction,n:e.n,engine:paperEngine(e),price:e.entryPrice")
s=s.replace("direction:e.direction,n:e.n,price:p.price","direction:e.direction,n:e.n,engine:paperEngine(e),price:p.price")
s=s.replace("direction:e.direction,n:e.n,price:e.exitPrice","direction:e.direction,n:e.n,engine:paperEngine(e),price:e.exitPrice")
assert "engine:e.engine||null" in s
s=s.replace("engine:e.engine||null","engine:paperEngine(e)")
# Preserve two lanes; V555 current account is blue, V543 magenta.
start=s.index('  // V494 is retired:') if '  // V494 is retired:' in s else s.index('  // V554 blue upper lane')
end=s.index('  ctx.beginPath();ctx.moveTo(x1+.4,y)',start)
s=s[:start]+"""  // The current V555 lineage is the upper blue lane, V543 lower magenta.
  const primary=z.engine==='V555'||z.engine==='V554';
  const y=primary?pad.top:bottom-5,edge=primary?pad.top+13:bottom-13;
  ctx.fillStyle=primary?'rgba(135,206,250,.93)':'rgba(233,139,194,.90)';
  ctx.fillRect(x1,y,ww,5);
  ctx.strokeStyle=primary?'rgba(135,206,250,.88)':'rgba(156,31,111,.86)';
  ctx.lineWidth=1;
"""+s[end:]
start=s.index("  .filter(x=>x?.paper===true");end=s.index("  .sort((a,b)=>Number(b.exitTs)",start)
s=s[:start]+"""  .filter(x=>isPaperTrade(x)&&Number.isFinite(Number(x.exitTs))&&Number(x.exitTs)>0)
"""+s[end:]
start=s.index(' summary.innerHTML=');end=s.index(' const period=t=>',start)
s=s[:start]+""" const primary=s?.engine554?.generation==='V555'||closed.some(t=>paperEngine(t)==='V555')?'V555':'V554';
 summary.innerHTML=[primary,'V543'].map(engine=>{
  const rows=closed.filter(x=>paperEngine(x)===engine);
  const measured=rows.filter(x=>x.netPnlUsd!==null&&
    x.netPnlUsd!==undefined&&Number.isFinite(Number(x.netPnlUsd)));
  const total=measured.length?measured.reduce((sum,x)=>sum+Number(x.netPnlUsd),0):
   (Array.isArray(s?.trades)&&rows.length===0?0:null);
  return '<div class="engine-summary-card"><div class="engine-summary-name">'+engine+
   ' · '+rows.length+' clôtures</div><div class="engine-summary-net '+tone(total)+'">'+
   money(total)+' $ net</div></div>';
 }).join('');
"""+s[end:]
start=s.index("   '<div class=\"trade-engine\">'");end=s.index("   '<div class=\"trade-dir",start)
s=s[:start]+"""   '<div class="trade-engine">'+paperEngine(trade)+'<small> #'+tradeNo+'</small></div>'+
"""+s[end:]
start=s.index('  events=s.trades.filter(');end=s.index("  lastMarkerVersion='PAPER_LIVE';",start)
s=s[:start]+"""  events=s.trades.filter(isPaperTrade).slice(-160);
"""+s[end:]
start=s.index('  events=data.events.filter(');end=s.index('\n',start)
s=s[:start]+"""  events=data.events.filter(isPaperTrade).slice(-150);"""+s[end:]
updates={'scene/chart-views.js':s}
if a.studio:
 p1=root/'scene/app.js';s=p1.read_text()
 old=" window.BoonoTVCharts?.onSnapshot(s);"
 assert s.count(old)==1
 s=s.replace(old,'')
 # Ensure factual trade payload is captured before unrelated live state and
 # decorative rendering; keep the editor's deliberate static mode intact.
 old=" snapshot=s;\n renderV554TV(s);"
 assert s.count(old)==1
 s=s.replace(old,""" snapshot=s;
 if(!dialogueEditActive){
  try{window.BoonoTVCharts?.onSnapshot(s);}catch(err){console.error('[TV trades]',err);}
 }
 renderV554TV(s);""")
 # Show the canonical active generation; stale summary must not masquerade as zero.
 old="  ' clôtures · net '+signed(v.generationNetUsd??v.realizedUsd)+' $ · Parent 15m '+parent+"
 assert old in s
 s=s.replace(old,"  ' clôtures · net '+signed(v.generationNetUsd??v.realizedUsd)+' $ · Parent 15m '+parent+")
 updates['scene/app.js']=s
 p2=root/'scene/index.html';s=p2.read_text()
 assert '/chart-views.js?v=OD20261130-002' in s and '/app.js?v=OD20261130-002' in s
 s=s.replace('/chart-views.js?v=OD20261130-002','/chart-views.js?v=OD20261203-001').replace('/app.js?v=OD20261130-002','/app.js?v=OD20261203-001')
 updates['scene/index.html']=s
assert not a.backup.exists()
a.backup.mkdir(parents=True)
# Validate all changed JS before replacing any served asset.
for name,s in updates.items():
 if name.endswith('.js'):
  dest=a.backup/(Path(name).stem+'-check.js')
  dest.write_text(s)
  subprocess.run(['node','--check',str(dest)],check=True)
  dest.unlink()
for name,s in updates.items():
 dest=root/name;old=a.backup/name;old.parent.mkdir(parents=True,exist_ok=True)
 shutil.copy2(dest,old)
 tmp=dest.with_name(dest.name+'.od20261203-tmp')
 tmp.write_text(s);shutil.copymode(dest,tmp);tmp.replace(dest)
 print('updated',name)
