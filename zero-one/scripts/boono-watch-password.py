#!/usr/bin/env python3
"""Owner-operated interactive Watch password change; no secret output or arguments."""
from pathlib import Path
import fcntl
import getpass
import os
import re
import subprocess
import sys
import tempfile
import time
import urllib.parse
import urllib.request
import urllib.error
import http.cookiejar

REPO = Path(__file__).resolve().parents[2]
STAGE = REPO.parent
ENV = REPO / '.env'
PM2_HOME = STAGE / 'runtime/pm2'
PM2 = STAGE / 'runtime/node_modules/.bin/pm2'
def updated_config(text, password):
    if len(password) < 10 or len(password) > 128 or any(c in password for c in "\r\n\x00'"):
        raise ValueError("Choisir 10 à 128 caractères, sans apostrophe ni retour à la ligne.")
    replacement = "CONFIG_UI_PASSWORD='" + password + "'"
    lines = text.splitlines()
    matches = [i for i, line in enumerate(lines) if re.match(r'^\s*(?:export\s+)?CONFIG_UI_PASSWORD\s*=', line)]
    if len(matches) != 1:
        raise ValueError("La configuration Watch n'a pas exactement une entrée mot de passe.")
    lines[matches[0]] = replacement
    return '\n'.join(lines) + '\n'

def atomic(text):
    fd, name = tempfile.mkstemp(prefix='.watch-env-', dir=ENV.parent)
    try:
        os.fchmod(fd, 0o600)
        with os.fdopen(fd, 'w', encoding='utf-8') as f:
            f.write(text)
            f.flush()
            os.fsync(f.fileno())
        os.replace(name, ENV)
    finally:
        if os.path.exists(name):
            os.unlink(name)

def restart():
    subprocess.run([str(PM2), 'restart', 'config-server'], env={**os.environ, 'PM2_HOME': str(PM2_HOME)},
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=30)

def authenticate(password):
    jar = http.cookiejar.CookieJar()
    client = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
    for _ in range(10):
        try:
            request = urllib.request.Request('http://127.0.0.1:8080/login',
                data=urllib.parse.urlencode({'password': password}).encode(),
                method='POST')
            with client.open(request, timeout=5) as response:
                return response.status == 200 and urllib.parse.urlsplit(response.geturl()).path == '/' and bool(list(jar))
        except (OSError, urllib.error.URLError):
            time.sleep(1)
    return False

def main():
    if not (STAGE / 'LIVE_OWNER_OVH').is_file() or not ENV.is_file() or not PM2.is_file():
        raise SystemExit('Refus : environnement OVH actif non reconnu.')
    if '--check' in sys.argv:
        updated_config("CONFIG_UI_PASSWORD=placeholder\nOTHER=unchanged\n", "Fixture-1234")
        assert "OTHER=unchanged\n" in updated_config("CONFIG_UI_PASSWORD=old\nOTHER=unchanged\n", "Fixture-1234")
        try:
            updated_config("CONFIG_UI_PASSWORD=old\n", "short")
        except ValueError:
            pass
        else:
            raise AssertionError('short input accepted')
        print('Préflight OK ; aucun changement de configuration.')
        return
    if not sys.stdin.isatty():
        raise SystemExit('Utiliser une connexion SSH interactive (-t).')
    os.umask(0o077)
    with (STAGE / 'watch-password-change.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        original = ENV.read_text()
        first = getpass.getpass('Nouveau mot de passe BOONO Watch : ')
        second = getpass.getpass('Confirme le mot de passe : ')
        if first != second:
            raise SystemExit('Les deux saisies diffèrent. Aucun changement.')
        try:
            modified = updated_config(original, first)
        except ValueError as e:
            raise SystemExit(str(e))
        try:
            atomic(modified)
            restart()
            if not authenticate(first):
                raise RuntimeError('Le test de connexion a échoué')
        except Exception:
            atomic(original)
            restart()
            raise SystemExit('Échec du test ; ancienne configuration rétablie.')
        print('Mot de passe enregistré et connexion Watch vérifiée. Aucun moteur redémarré.')

if __name__ == '__main__':
    main()
