#!/usr/bin/env python3
"""Private rolling file snapshots. No trading authority; no broker credentials.
The source is live: each atomic ledger is valid, not a simultaneous freeze.
"""
from pathlib import Path
import datetime, hashlib, json, os, shutil, subprocess, sys
home=Path.home()
stage=home/'boono-trade-migration'
repo=stage/'agents-ia-zero-one'
backup=home/'boono-system-backups'
if not (stage/'LIVE_OWNER_OVH').is_file():sys.exit('OVH is not the active owner; backup refused')
os.umask(0o077)
backup.mkdir(mode=0o700,exist_ok=True)
stamp=datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
work=backup/('.partial-'+stamp)
work.mkdir()
old=sorted(p for p in backup.glob('20*T*Z') if p.is_dir() and (p/'manifest.json').exists())
prior=old[-1] if old else None
def copy_tree(source,name,excludes=()):
    target=work/name;target.mkdir()
    cmd=['rsync','-a','--no-owner','--no-group','--safe-links','--chmod=Du=rwx,Dgo=,Fu=rwX,Fgo=']
    if prior and (prior/name).is_dir():cmd+=['--link-dest='+str(prior/name)]
    for ex in excludes:cmd+=['--exclude='+ex]
    subprocess.run(cmd+[str(source)+'/',str(target)+'/'],check=True,timeout=900)
try:
    copy_tree(repo,'trade',('.git/','node_modules/','*.tmp-*','*.pid','*.sock','core','/zero-one/boono-tv/assets/desk-live/'))
    copy_tree(home/'boono-tv-studio','studio',('node_modules/','*.tmp-*','*.pid','*.sock','.git/','core'))
    copy_tree(home/'.config/systemd/user','user-services',('*.wants/',))
    required=['v554-paper-state.json','v52-paper-state.json','v554-shadow-state.json','v554-structure-shadow-state.json','v555-campaign-hold-shadow-state.json','v555-territory-map-shadow-state.json','boonolab-market-memory-v556-state.json','boonolab-trajectory-shadow-state.json','boonolab-market-cipher-sr-summary.json','audit-history.json']
    checks={}
    for name in required:
        p=work/'trade/zero-one/data'/name
        try:obj=json.loads(p.read_bytes())
        except Exception:
            # Retry a changing, non-atomic source without modifying a hardlink.
            tmp=p.with_suffix(p.suffix+'.retry')
            shutil.copy2(repo/'zero-one/data'/name,tmp);json.loads(tmp.read_bytes());tmp.replace(p)
            obj=json.loads(p.read_bytes())
        checks[str(p.relative_to(work))]={'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'size':p.stat().st_size}
        if name in ['v554-paper-state.json','v52-paper-state.json']:
            assert obj.get('brokerOrdersEnabled') is False
            checks[str(p.relative_to(work))].update({'completed':obj.get('completed'),'equityUsd':obj.get('equityUsd'),'openEntryAt':(obj.get('position') or {}).get('entryAt')})
    for p in sorted((work/'trade/data/mcb-live').glob('*.csv')):
        checks[str(p.relative_to(work))]={'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'size':p.stat().st_size}
    m={'version':'boono-ovh-backup-v1','startedAt':stamp,'finishedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'source':'OVH','scope':'private point-in-time file copies; not a simultaneous trading freeze','files':checks}
    (work/'manifest.json').write_text(json.dumps(m,indent=2))
    for file,v in checks.items():
        assert hashlib.sha256((work/file).read_bytes()).hexdigest()==v['sha256']
    final=backup/stamp
    work.rename(final)
    tmp=backup/'latest.tmp';tmp.write_text(stamp+'\n');tmp.replace(backup/'latest.txt')
    # Only delete old completed snapshots from this exact backup directory.
    snapshots=sorted(p for p in backup.glob('20*T*Z') if p.is_dir() and (p/'manifest.json').exists())
    for p in snapshots[:-7]:shutil.rmtree(p)
    print('BACKUP_VERIFIED',stamp,len(checks),'critical files; retention 7 snapshots')
except Exception:
    print('BACKUP_FAILED; partial snapshot retained:',work,file=sys.stderr)
    raise
