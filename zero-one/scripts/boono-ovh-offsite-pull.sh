#!/bin/bash
# Temporary off-host copy while Amsterdam is retained as a cold standby.
set -euo pipefail
umask 077
root=/root/boono-ovh-offsite-backups
mkdir -p "$root"
exec 9>"$root/pull.lock"
flock -n 9 || exit 0
remote=ubuntu@51.68.243.142
ssh_args=(-i /root/.ssh/boono_tv_ovh_ed25519 -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile=/root/.ssh/boono_tv_ovh_known_hosts -o ConnectTimeout=10)
stamp=$(ssh "${ssh_args[@]}" -T "$remote" 'cat "$HOME/boono-system-backups/latest.txt"')
[[ "$stamp" =~ ^[0-9]{8}T[0-9]{6}Z$ ]]
src="/home/ubuntu/boono-system-backups/$stamp"
if [ -f "$root/$stamp/VERIFIED" ]; then echo "Already verified: $stamp";exit 0;fi
work="$root/.partial-$stamp"
mkdir -p "$work/trade" "$work/studio" "$work/user-services"
prior=$(find "$root" -mindepth 1 -maxdepth 1 -type d -name '20*T*Z' | sort | tail -1)
transport='ssh -i /root/.ssh/boono_tv_ovh_ed25519 -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile=/root/.ssh/boono_tv_ovh_known_hosts -o ConnectTimeout=10'
opts=(-a --safe-links --no-owner --no-group --chmod=Du=rwx,Dgo=,Fu=rwX,Fgo= --bwlimit=50000 --exclude='.env' --exclude='.env.*' --exclude='*.key' --exclude='*.pem' --exclude='*.private.json')
for part in trade studio user-services; do
 extra=()
 if [ -n "$prior" ] && [ -d "$prior/$part" ];then extra+=(--link-dest="$prior/$part");elif [ "$part" = trade ];then extra+=(--copy-dest=/root/agents-ia-zero-one);fi
 rsync "${opts[@]}" "${extra[@]}" -e "$transport" "$remote:$src/$part/" "$work/$part/"
done
rsync "${opts[@]}" -e "$transport" "$remote:$src/manifest.json" "$work/manifest.json"
python3 - "$work" <<'PY'
import json,sys,hashlib
from pathlib import Path
p=Path(sys.argv[1]);m=json.loads((p/'manifest.json').read_bytes())
assert m['source']=='OVH'
for name,v in m['files'].items():
 f=p/name
 assert f.is_file() and hashlib.sha256(f.read_bytes()).hexdigest()==v['sha256'],name
(p/'VERIFIED').write_text('Critical file hashes verified against OVH manifest\n')
print('OFFSITE_BACKUP_VERIFIED',m['startedAt'],len(m['files']))
PY
mv "$work" "$root/$stamp"
printf '%s\n' "$stamp" >"$root/latest.tmp"
mv "$root/latest.tmp" "$root/latest.txt"
# Retain three completed off-host copies while standby is available.
mapfile -t all < <(find "$root" -mindepth 1 -maxdepth 1 -type d -name '20*T*Z' | sort)
for ((i=0;i<${#all[@]}-3;i++)); do
 if [ -f "${all[i]}/VERIFIED" ];then rm -rf -- "${all[i]}";fi
done
