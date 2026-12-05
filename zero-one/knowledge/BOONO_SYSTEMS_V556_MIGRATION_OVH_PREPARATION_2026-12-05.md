# BOONO Systems V556 — migration OVH, préparation avant bascule

**5 décembre 2026, 12h37 CET · OD-20261205-003.** Phase préparatoire réalisée, aucune bascule de trading. Amsterdam reste l'unique site d'exécution. V555 et V543 inchangés.

## Transfert et validation
Copie rsync initiale privée vers /home/ubuntu/boono-trade-migration/agents-ia-zero-one : 7 045 337 299 octets de fichiers réguliers, 4242 fichiers transférés, archives 71 MiB en plus. Marqueur STAGING_ONLY. Pas de transfert du profil Chrome authentifié, des clés privées, ni des fichiers .env. Les états de la copie sont antérieurs à la future bascule ; ne jamais les démarrer tels quels. Un delta final après arrêt coordonné des écrivains reste obligatoire.
PM2 7.0.3 installé dans runtime/node_modules (environnement privé), aucune instance de moteur démarrée. 348 fichiers de code vérifiés SHA-256 avant adaptation locale des sept fichiers à chemins absolus, script scripts/boono-ovh-stage-paths.py. Watch préparé en loopback. Node et modules nécessaires disponibles. Le test d'historique échouait de manière intermittente (96/97). Diagnostic reproductible : plusieurs rotations dans la même milliseconde écrasent le nom de segment. Correction de la collision de nom dans rotating-ndjson.js et test dédié rotation-migration.test.js ; 98/98 tests réussis sur la copie OVH. Code source corrigé sur disque, pas de redémarrage des runners Amsterdam pour appliquer ce changement. Aucun changement de logique de décision.

## Accès et environnement graphique
OD-20261205-004 : clé publique Penguin ajoutée et SSH validé ; clé Amsterdam conservée.
L'utilisateur a exécuté l'installation administrative de Chrome, tigervnc-standalone-server, novnc, websockify. Contrôle 12h35 CET : les quatre paquets installés, Chrome 158.0.8127.107, sandbox root mode 4755, smoke test headless sur profil vierge réussi avec sandbox active. Les messages needrestart et accès _apt au paquet privé ne constituent pas un échec d'installation. Aucun redémarrage système effectué.
Services utilisateur dédiés, activés au démarrage :
- boono-trade-vnc.service : Xtigervnc :98, 1920x1080, 5902 loopback, Xauthority privée.
- boono-trade-novnc.service : websockify, 6081 loopback, VNC 5902 local. Accès distant uniquement via SSH authentifié.
- boono-trade-chrome.service : Chrome avec sandbox, profil neuf boono-trade-migration/browser-live, CDP 127.0.0.1:9222, page officielle de connexion TradingView.
Les trois services sont actifs ; noVNC HTTP et CDP validés. Studio et mobile viewer restent actifs. Aucune exposition publique supplémentaire. Penguin : tunnel SSH local 6081 vers OVH établi, HTTP /vnc.html vérifié ; tunnel Amsterdam 6080 non modifié. Accès utilisateur http://localhost:6081/vnc.html?autoconnect=1&resize=scale . Le tunnel nouvellement établi n'a pas encore d'unité permanente côté Penguin. RAM OVH disponible 9692 MiB après démarrage graphique, aucun swap utilisé.

## Prochain verrou
Connexion utilisateur TradingView dans le profil neuf, sans copier ses identifiants. Ensuite ouvrir et vérifier les dispositions TradingView BOONOTRADE15 et le graphique de collecte historique 3m/15m. Tester les collecteurs dans environnement isolé sans écrire les ledgers. Contrôler MCB, SR, Bâton, OHLC, cadence, fraîcheur et compatibilité des services. Préparer configuration authentifiée de Watch et réacheminer TV seulement au moment de la bascule. Dernier contrôle source 12h36 CET : V555 257 clôtures, V543 414, états frais (3,5/11,7 s). Pas de mise en service des moteurs OVH, pas de résiliation Amsterdam. Les 48–72h d'observation prévues commenceront après la bascule effective, pas après ce transfert initial.
