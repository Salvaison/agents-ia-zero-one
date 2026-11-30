from pathlib import Path
import shutil
root=Path('/home/ubuntu/boono-tv-studio/runtime/boono-tv')
backup=Path('/home/ubuntu/boono-tv-studio/backups/OD-20261130-002')
assert not backup.exists()
files=['scene/app.js','scene/index.html','scene/chart-views.js']
updates={}
for name in files:
 p=root/name;s=p.read_text()
 if name=='scene/app.js':
  assert "v.engine!=='V554'" in s
  s=s.replace('PAPER V5.5.4 + V5.4.3','PAPER V5.5.5 + V5.4.3').replace('V5.5.4 PAPER · état temporairement','V5.5.5 PAPER · état temporairement')
  old="el.textContent='V5.5.4 PAPER · '+pos+' · '+String(v.completed||0)+\n  ' clôtures · net '+signed(v.realizedUsd)"
  assert old in s
  s=s.replace(old,"el.textContent=(v.generation==='V555'?'V5.5.5':'V5.5.4')+' PAPER · '+pos+' · '+String(v.generationCompleted??v.completed??0)+\n  ' clôtures · net '+signed(v.generationNetUsd??v.realizedUsd)")
 elif name=='scene/index.html':
  s=s.replace('V5.5.4 PAPER · données en attente','V5.5.5 PAPER · données en attente').replace('V554 + V543 PAPER','V555 + V543 PAPER').replace('OD20261128-002','OD20261130-002')
 else:
  old="'+engine+\n   ' · '+rows.length+' clôtures"
  assert old in s
  s=s.replace(old,"'+(engine==='V554'?'V554 → V555':engine)+\n   ' · '+rows.length+' clôtures")
  old="'+trade.engine+'<small> #'+tradeNo"
  assert old in s
  s=s.replace(old,"'+(trade.entryGeneration||trade.engine)+(trade.exitGeneration&&trade.exitGeneration!==(trade.entryGeneration||trade.engine)?' → '+trade.exitGeneration:'')+'<small> #'+tradeNo")
 updates[name]=s
backup.mkdir(parents=True)
for name,s in updates.items():
 p=root/name;dest=backup/name;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,dest)
 tmp=p.with_name(p.name+'.v555-tmp');tmp.write_text(s);shutil.copymode(p,tmp);tmp.replace(p)
 print('updated',name)
