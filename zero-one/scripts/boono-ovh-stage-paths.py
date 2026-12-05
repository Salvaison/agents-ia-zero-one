#!/usr/bin/env python3
"""OD-20261205-003: prepare a private, non-live migration copy.
Only absolute filesystem references and Watch bind address change.
Run again after final rsync, before any activation. No service is started.
"""
from pathlib import Path
import argparse, json, hashlib, subprocess
p=argparse.ArgumentParser()
p.add_argument('stage',type=Path)
a=p.parse_args()
stage=a.stage.resolve()
assert stage.name=='boono-trade-migration' and (stage/'STAGING_ONLY').is_file(), 'Refuse non-staging root'
root=stage/'agents-ia-zero-one'/'zero-one'
prefix='/root/agents-ia-zero-one/data/mcb-live'
files={
 'modules/trendline-detector.js':('../../data/mcb-live',1),
 'modules/config-server.js':('../../data/mcb-live',1),
 'modules/baton-relay.js':('../../data/mcb-live',3),
 'boono-tv/bridge.js':('../../data/mcb-live',1),
 'boono-tv/tv-living-state.js':('../../data/mcb-live',1),
 'watchdog.js':('../data/mcb-live',1),
 'daily-report.js':('../data/mcb-live',1),
}
import re
changes=[]
for name,(relative,count) in files.items():
 f=root/name;s=f.read_text();before=hashlib.sha256(s.encode()).hexdigest()
 rx=r"'"+re.escape(prefix)+r"([^']*)'"
 new,n=re.subn(rx,lambda m:"path.resolve(__dirname, '"+relative+m.group(1)+"')",s)
 if n==0:
  assert new.count("path.resolve(__dirname, '"+relative)>=count,name
 else:assert n==count,(name,n,count)
 if name=='modules/config-server.js':
  old="app.listen(PORT, () => {"
  target="app.listen(PORT, '127.0.0.1', () => {"
  assert old in new or target in new
  new=new.replace(old,target)
 if new!=s:
  tmp=f.with_suffix(f.suffix+'.stage-tmp')
  tmp.write_text(new);tmp.chmod(f.stat().st_mode & 0o777)
  # Node syntax checker needs a recognized extension.
  probe=stage/'evidence'/'syntax-check.js';probe.write_text(new)
  subprocess.run(['node','--check',str(probe)],check=True)
  probe.unlink()
  tmp.replace(f)
 changes.append({'file':name,'sha256Before':before,'sha256After':hashlib.sha256(new.encode()).hexdigest(),'pathReplacements':n})
(stage/'evidence'/'stage-paths.json').write_text(json.dumps(changes,indent=2))
print('STAGING ONLY:',len(changes),'files verified; strategy modules untouched')
