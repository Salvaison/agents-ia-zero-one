# BOONO SYSTEMS — Audit technique de maintenance et bilan comparatif

**Contrôle :** 3 décembre 2026, 20:25–20:36 UTC (21:25–21:36 CET).  
**Base :** [audit BOONO Systems du 17 novembre 2026](BOONO_Systems_audit_hebdomadaire_2026-11-17.md).  
**Décision :** [OD-20261203-002](operational-decisions/OD-20261203-002/03-origine-et-justification.md).  
**Intervention :** **lecture seule** sur Amsterdam et OVH ; une sonde Chromium headless sans POST, quelques scripts temporaires sous `/tmp`. Aucun changement des services, du trading, de la scène TV, des jetons ou des tunnels. Documentation et commit KB seuls.
**Étiquettes de preuve :** VÉRIFIÉ = mesure actuelle ; DOCUMENTÉ = source historique vérifiée ; PARTIEL = contrôle incomplet ; HYPOTHÈSE = cause non établie ; PROPOSÉ = sans implémentation.

## 1. Synthèse de conformité

| Périmètre | État au 03/12 | Preuve / limite |
|---|---|---|
| Amsterdam (DigitalOcean) | **VIGILANCE CPU / RAM** | 2 vCPU ; pression CPU `some avg60=31,42%`, 554 MiB MemAvailable, 904 MiB swap utilisée ; PM2 opérationnel |
| Collecteurs MCB 3m/15m/1h/4h/Daily | **FONCTIONNELS, QUALITÉ PARTIELLE** | MCB BW/LBW/MF présents et pas de trou/doublon sur les 48 dernières bougies par TF ; champs DBSI/MA200 supérieurs souvent vides |
| V555 révisé PAPER (service technique V554) | **EN LIGNE, PAPER UNIQUEMENT** | Contrat `v555-common-contract-v1`, source récente, `brokerOrdersEnabled=false` |
| V543 PAPER | **EN LIGNE, PAPER UNIQUEMENT** | Ledger frais, compte séparé ; `brokerOrdersEnabled=false` |
| SHADOWs | **PLUSIEURS ACTIFS ; CERTAINS ARRÊTÉS** | V554/Structure/V555 Campaign Hold en ligne ; `boono-mcb3-first-mcb15-shadow` arrêté : statut volontaire à confirmer |
| BOONO Watch | **PARTIEL** | `config-server` PM2 online, HTTP :80 répond ; endpoints sans session renvoient 302 login, contrôle authentifié non effectué |
| BOONO-TV OVH | **FONCTIONNEL EN TEST NAVIGATEUR** | Flux Live frais, rotation 25/15/5, vidéo privée ~29 ips réelles, zéro erreur JS sur 50 s |
| noVNC Amsterdam / tunnel OVH | **FONCTIONNEL SUR VPS** | Web VNC 6080 HTTP 200, RFB 3.8, studio OVH 3091, preview via Amsterdam 8310 |
| DC Amsterdam | **ACTIF / SUPERVISÉ** | Agent 0.3.4 installé le 18/11, même PID, watchdog toutes les 3 min, reconnexions transitoires |
| Penguin / ChromeOS | **NON VÉRIFIABLE AUJOURD'HUI** | Agent Desktop Commander offline depuis ~48 h ; ni partition ni page/vidéo réellement vue dans ChromeOS ce jour |
| Sauvegardes et récupération | **PARTIEL** | Archives locales ciblées vérifiées ; aucun inventaire ni essai de restauration hors VPS démontré |
| Mise à jour système | **EN ATTENTE** | Indicateur `reboot-required` sur les deux VPS, sans redémarrage pendant audit |

**Conclusion :** pas de panne générale ni de trading financé ; la plateforme produit ses données PAPER et BOONO-TV fonctionne dans le navigateur d'essai. **On ne peut pas déclarer « tout conforme »** : pression de calcul Amsterdam élevée, trous sur données secondaires, Penguin hors contrôle et résilience de sauvegarde hors site non établie.

## 2. Comparaison objective au 17 novembre

| Indicateur | Amsterdam 17/11 | Amsterdam 03/12 | OVH 17/11 | OVH 03/12 |
|---|---:|---:|---:|---:|
| vCPU | 2 | 2 | 6 | 6 |
| Load 1 min | 2,48 | 2,54 | 0,08 | 0,05 |
| RAM disponible | 543 MiB | **554 MiB** | 10 611 MiB | 10 592 MiB |
| Swap utilisée | 1 099 MiB | **904 MiB** | 0 | 0 |
| Pression CPU `some avg60` | 15,39 % | **31,42 %** | 0 % | 0 % |
| Disque racine occupé | 29 % | 31 % | 9 % | 11 % |
| Espace libre | 56 GiB | 54 GiB | 88 GiB | 86 GiB |
| PSI mémoire / IO | 0 / 0 % | 0 / 0 % | 0 / 0 % | 0 / 0 % |

La pression CPU d'Amsterdam est plus forte qu'au dernier audit ; elle mesure la proportion de temps avec au moins une tâche en attente CPU, **pas** un pourcentage global d'utilisation. La charge 15 minutes ~3,60 dépasse 2 vCPU. Les processus sont opérationnels, mais il existe une marge de calcul réduite. OVH demeure faiblement chargé.

**Chrome sur Amsterdam :** 15 processus, somme RSS ~1952 MiB (mémoire partagée comptée plusieurs fois), somme PSS ~1396 MiB ; un renderer ~695 MiB PSS. Via CDP, onglet collecteur TradingView 15m à 20:27 : **478 MiB heap JS**, 16 documents DOM, 45 376 nœuds, 11 114 écouteurs. Les onglets TA et collecteur 3m ~126/96 MiB de heap. Le 17/11 un onglet 15m avait atteint 866 MiB. Le rollover nocturne du 18/11 avait montré 586→766 MiB en 110 min avec récupération partielle après navigation ; les mesures actuelles ne démontrent ni correction définitive, ni fuite irréversible, notamment car Chrome a redémarré depuis.

Les deux collecteurs ont été relancés trois fois dans l'instance PM2 en cours ; les logs montrent des déconnexions CDP et erreurs de reconnexion, particulièrement ~06:50 et ~15:00 UTC du 03/12, cette dernière coïncidant avec le lancement du Chrome actuel. Les sources sont redevenues fraîches et aucun manque sur les dernières 48 bougies vérifiées. **Cause du renouvellement de Chrome non prouvée par cet audit ; ne pas le présenter comme maintenance planifiée ou panne permanente.**

## 3. Intégrité de la collecte et statuts de trading

**Mesures source Amsterdam :**
- À ~20:26 UTC, cours OKX du bridge avec âge ~0,5 s ; données `tvLiving` fraîches (~8 s) ; moteur V555 génération source récente (~19 s).
- Fichiers `mcb_3m_live.csv`, `mcb_15m_live.csv`, `mcb_1h_live.csv`, `mcb_4h_live.csv` actualisés pendant le contrôle ; clôtures réelles CSV 3m, 15m, 1h, 4h et Daily enregistrées conformément au calendrier. Le `mcb_1d.csv` affiche la dernière bougie complète ouverte le 02/12 : c'est normal avant la clôture du 03/12 à 00h00 UTC le lendemain.
- Vérification par `csv.DictReader` des **48 dernières barres par TF** : **0 trou temporel, 0 doublon et 0 absence de la triplette BW/LBW/MF** dans 3m/15m/1h/4h/Daily.

**Défaut persistant des champs secondaires**, nombre d'absences de `dbsi_top` et de `ma200`, chacun sur les 48 dernières lignes :

| TF | `dbsi_top` vide | `ma200` vide | MCB triple manquant |
|---|---:|---:|---:|
| 3m | non évalué ici | non évalué ici | 0 |
| 15m | 1 | 1 | 0 |
| 1h | **25** | **25** | 0 |
| 4h | **29** | **29** | 0 |
| Daily | **23** | **23** | 0 |

Ce problème existait déjà au 18/11. **Le contrat commun V555 emploie la MA3 sur les bougies 3m** (`common-contract.js` + `paper-runner.js`), et n'utilise pas directement `dbsi_top/bottom` dans ces modules ; les trous 1h/4h/Daily n'établissent donc pas une invalidation des admissions V555, mais demeurent une dette de qualité et une source d'erreurs pour d'autres usages futurs.

**Autorités PAPER à 20:30 UTC :**
- `boono-v554-paper` = **V555 révisé**, `contractRevision=v555-common-contract-v1` (activation 01/12 à 02:16:50 CET), `mode=PAPER_ONLY`, `brokerOrdersEnabled=false`, `position=null`, décision `WAIT / V555_NO_COMMON_OPPORTUNITY`. Etat de lignée `completed=247`, equity 729,5004 USD. Le sous-total de **génération** V555 depuis activation est distinct : **19 clôtures, 8 gagnantes, net +104,8409 USD** à 20:26 ; ne pas assimiler aux 247 clôtures de lignée.
- `boono-v543-paper` en ligne indépendamment, `mode=PAPER_ONLY`, `brokerOrdersEnabled=false`. Etat de lignée `completed=403`, equity 584,9318 USD et SHORT ouvert pendant le contrôle ; son résultat latent ne doit pas être additionné au P&L réalisé.
- [Bilan BOONOLAB du 03/12](BOONOLAB_V555_BILAN_229_247_SHADOWS_ET_REPARATION_TV_2026-12-03.md) à 18:10 CET : sur même fenêtre depuis activation V555, V543 = 21 clôtures / 5 gagnantes / **−13,8542 USD** ; V555 +104,8409 USD. Le gain V555 est extrêmement concentré sur #246 (+103,1476), et ne constitue pas une rentabilité durable démontrée.
- V554 Trajectory SHADOW, Structure SHADOW, V555 Campaign Hold SHADOW, V543 Hold SHADOW et observateurs de marché actifs. Anciennes lignes V494/V551/V552/V553 et plusieurs shadows arrêtés après passations documentées. Le shadow `boono-mcb3-first-mcb15-shadow` est également arrêté : manque d'information sur l'intention de son arrêt, à rapprocher du registre des travaux.
- Le bridge expose encore `engine552.status=SOURCE_STALE` comme champ **legacy** vieux de ~13 jours et conserve `source=V543_PAPER_STATE_READ_ONLY` au sommet, tandis que `engine554.generation=V555`, `status=DATA_RECENT`. Le nouveau bandeau de génération montre bien V555, mais il faut éviter de présenter l'ancien champ comme une source V552 actuelle.
- Journal V543 : diagnostics `V493_SHADOW_SOURCE_TIMESTAMP_STALE_OR_FUTURE` répétés (200 occurrences dans le fichier), provenant du shadow **observationnel** V493, sans preuve qu'ils bloquent les trades V543. Journal V554 SHADOW : deux erreurs ponctuelles de parsing JSON (28/11 et 03/12 à 11:34) ; processus actuellement online, pas de propagation démontrée au PAPER. Les flux prix PAPER ont signalé plusieurs déconnexions transitoires, mais la fraîcheur mesurée est bonne. Investigation utile si répétition.

## 4. BOONO-TV, Watch, noVNC et médias

**Studio OVH :** `boono-studio.service`, `boono-radio.service`, `boono-mobile-viewer.service`, `boono-remote.service`, `boono-tailscale.service` actifs. Le studio retourne HTTP 200 sur accueil, santé, snapshot, scripts et endpoints média. `/api/snapshot` ~132 KiB reçu en ~0,20 s ; relais Amsterdam/OVH opérationnel ; `sourceOnline=true`. Vidéo privée via Range : HTTP **206**, sans accès public aux fichiers MP4 par le chemin statique /assets.

**Test de rendu indépendant du navigateur réel du propriétaire :** Chromium headless sur OVH, page `?showcase=1&windowVideo=clemens&projectionCycle=21&videoFps=30`, **50 s de lecture** :
- rotations État vivant → Graphiques → Trades → État vivant : **24,619 s / 15,006 s / 5,000 s**, proches de 25/15/5 ;
- vidéo en `playing` et **1 464 images Canvas à ~49,77 s** (~29,4 images/s produites), `videoReadyState=4`, **0 erreur JS, 0 dessin vidéo défaillant, 0 requête échouée** ;
- projections **fenêtres → affiches → bureau**, sans interruption observée ;
- prix live affiché avec indicateur de fraîcheur 0–1 s et bandeau `V5.5.5 PAPER · FLAT · 19 clôtures · net +104.84 $ · Parent 15m UP · WAIT` ;
- 49 marqueurs de trades accessibles dans les fonctions graphiques, compteur de trades visibles alimenté.

**Réserve visuelle :** l'ancien `#version` de l'en-tête « État vivant » demeure à `—` même lorsque V555 est identifié dans le bandeau. Le code comporte deux voies de rendu, et l'en-tête n'est pas renseigné dans le test. **Dette d'étiquetage**, pas preuve de prix ou de décision figés. De plus, la couche `tvLiving` annonce toujours une source V543 ; il faut distinguer cette lecture de contexte et les résultats PAPER V555.

**Chrome Amsterdam / noVNC :** application en onglet d'arrière-plan à l'inspection : moteur vidéo présent mais `buffering`, 0 image et état du lecteur non initialisé à cet instant. Les requêtes MP4 via Amsterdam 8310 répondent pourtant HTTP 206 et le test en navigateur actif sur OVH fonctionne. **On ne peut pas conclure** à une panne de lecture pour un utilisateur au premier plan sur noVNC. Validation réelle ChromeOS/noVNC et lecture du Composer du propriétaire restent ouvertes.

**Capture TradingView :** `boono-desk-capture` online ; JPEG valide 22 206 octets, état `ok=true`, aucune erreur, cadence 60 s ; nouvelle capture 03/12 20:34:39 UTC accessible HTTP 200 via OVH. `actualTf=15` avec `provenance=TA_PANE_PASSIVE_AFTER_ONE_TIME_3M_BOOT` : c'est **conforme** au démarrage 3m puis libre choix manuel du timeframe, sans forcer le retour à 3m toutes les 60 s.

**Ticker4×15 :** shadow online et fichier summary actualisé le 03/12 20:35:13 UTC. La complétude **visuelle** et tous ses calculs dans BOONO Watch n'ont pas été testés dans une session utilisateur.

**BOONO Watch :** `config-server` online, port 80 actif, les endpoints sans session redirigent 302 vers l'authentification ; aucune tentative de contourner le login. L'exécution et le rendu des API après identification utilisateur n'ont **pas été vérifiés** par cette étude.

**Spectateur privé :** viewer OVH :3092 et Tailscale actifs, santé HTTP 200, catalogue médias privé disponible ; connexion réelle Android non testée.

## 5. Accès distants et machine Penguin

Desktop Commander Amsterdam **0.3.4** (`desktop-commander-remote.service`) fonctionne depuis le 18/11 sous PID 708384, sans redémarrage. Timer `boono-dc-health-check` exécuté toutes les 3 minutes, statuts de journal `ONLINE`. Environ **25 transitions `Device marked as offline` sur 48 h** ; les échantillons correspondants ont été suivis de retours online, et aucune erreur de jeton expiré permanente n'a été démontrée durant cette période. Il demeure un risque de microcoupures et la surveillance du watchdog se fonde sur les **événements déclarés** par l'agent, pas un vrai test RPC externe.

noVNC/websockify Amsterdam 6080 HTTP 200, Xtigervnc 5900 renvoie `RFB 003.008` ; relais studio 8310 Amsterdam actif. Cela ne remplace pas un test de l'écran réellement affiché à distance.

**Penguin DC = OFFLINE** au moment de ce contrôle, dernier contact ~48 h avant. Le dernier relevé direct du 18/11 était une partition Linux 4 GiB à 81 % avec ~726 MiB libres. **Il est interdit de présenter ces valeurs comme actuelles.** Les tunnels locaux 6080 et 8310 précédemment réparés, l'accès direct par IP Crostini, le stockage ChromeOS/Penguin et les performances de la vidéo sur le Chromebook n'ont pas pu être mesurés ce jour.

## 6. Réseau, stockage et sauvegardes

**Réseau :** compteurs kernel eth0 Amsterdam et ens3 OVH : 0 erreur et 0 paquet déclaré perdu. Mesures **ponctuelles, non extrapolables au coût mensuel** :
- Amsterdam, deuxième fenêtre de 12 s : ~270 KiB/s en réception, **817 KiB/s en émission** ; première fenêtre de 8 s plus chargée ~648 KiB/s RX et ~1958 KiB/s TX. Le 17/11 on mesurait ~99/107 Ko/s sur une fenêtre différente. Le débit est variable et parfois supérieur à la référence ; mesurer par service avant de parler de saturation ou d'une facture accrue.
- OVH, fenêtre de 12 s : ~40 KiB/s RX et ~169 KiB/s TX, sans signe de saturation.

**Stockage :**
- Amsterdam `zero-one/data/` **3,9 GiB** (17/11 : 3,1 GiB), fichiers segmentés **287 / ~3 396 MiB** (17/11 : 142 / ~2 813 MiB) ; logs PM2 348 MiB (contre 335) et journald ~1,4 GiB (contre ~1,2). Disque sain en capacité (54 GiB libres), mais politiques de rotation à suivre.
- OVH médias privés **2,2 GiB** (17/11 ~1,6 GiB), ajout de Wonderwood 80s le 19/11 ; disque 11 % occupé, 86 GiB libres. Backups locaux ~11 MiB, assets runtime ~104 MiB.

**Sauvegardes :** archive de migration V555 du 01/12 présente : `/root/boonolab-archives/V555_COMMON_REVISION_2026-12-01T01-16-50-591Z/v554-paper-state.json` SHA-256 `cfc7c1d706c5eb3ea012f4027ba6e25a5f3d9502c1e758afb64230d94608a80f`, conforme au rapport d'activation. OVH sauvegardes d'avant le correctif du 03/12 présentes dans `backups/OD-20261203-001/scene/` : `app.js`, `index.html`, `chart-views.js`. Aucun système de sauvegarde externe/restauration complète hors VPS n'a été prouvé ; ne pas déclarer les sauvegardes exhaustives.

**OS :** les deux VPS signalent toujours `/run/reboot-required`. Aucun reboot effectué ; programmer des fenêtres distinctes après inventaire/sauvegarde/restauration et vérification de reprise automatique.

**Git/Knowledge Base :** dépôt Amsterdam `main` synchronisé avec `origin/main` au contrôle, derniers audits BOONOLAB/TV publiés au 03/12. **125 chemins modifiés ou non suivis**, dont un document ancien déjà indexé d'une autre intervention. Aucune opération Git globale : pas de `git add .`, `git clean`, `reset --hard`. Le présent rapport doit être committé **uniquement avec sa décision OD**.

## 7. Bilan des évolutions depuis le contrôle du 17/11

- **17–18/11 :** optimisation redessins inutiles TV, correction vidéo et navigation Composer, restauration de l'accès privé ChromeOS ; mesure passive du rollover 15m→1h→4h→Daily→15m le 18/11, 659 relevés sans trou MCB, délai 77,8 s et accumulation mémoire observée. Ces résultats historiques ne se substituent pas aux tests du 03/12.
- **18/11 :** Desktop Commander migré sur Amsterdam de 0.2.51 à 0.3.4, installation permanente et watchdog logique ; au 03/12 service toujours connecté malgré des reconnexions brèves.
- **19–20/11 :** médias supplémentaires, habillage BTC, contrôles d'activation des bulles/postures ; plusieurs ajustements TV et état vivant. Tous ces éléments n'ont pas été rejoués dans le navigateur réel aujourd'hui.
- **20–28/11 :** recherche/reconstructions V553 puis remplacement par V554, mémoire de trajectoire et Territory/MA3 sous SHADOW ; PAPER V543 conservé.
- **01/12 :** activation du contrat commun V555 révisé dans la lignée technique V554 PAPER, avec sauvegarde de migration vérifiée ; pas d'ordres financés.
- **03/12 :** rétablissement des historiques V555/V543 et des repères graphiques sur BOONO-TV, vérifié par tests d'intégration et sonde graphique du présent audit ; données V555 correctement affichées sur le bandeau.

**Améliorations démontrées :** supervision DC durable, TV rendu et vidéo fonctionnels sur OVH, intégrité des séries MCB confirmées, nouveau contrat PAPER et données V555 lisibles en TV. **Difficultés non résolues :** capacité CPU Amsterdam, accumulation mémoire lors de navigations TradingView, champs DBSI/MA des TF élevés, absence de validation utilisateur finale ChromeOS, et niveau de preuve des sauvegardes hors site.

## 8. Plan de maintenance proposé (aucune intervention exécutée)

| Priorité | Sujet / action proposée | Critère de réussite |
|---|---|---|
| **P0 — visibilité** | Reconnecter Penguin Desktop Commander à la prochaine session du Chromebook et mesurer `df -h /`, tunnels, vidéo/Composer/noVNC dans ChromeOS | État réel des trois machines, pas seulement 2 VPS |
| **P1 — performance** | Observer 24–48 h Amsterdam CPU PSI, mémoire Chrome PSS/JS heap et chronologie de navigations TF ; expliquer les sessions Chrome du 03/12 06:50 et 15:00 | Attribuer charge et rétentions avant tout recyclage ou redimensionnement |
| **P1 — qualité MCB** | Étudier absences DBSI/MA200 en 1h/4h/Daily et périodes de rechargement ; garder les valeurs `null` lorsqu'indisponibles | Cause reproductible, disponibilité datée, pas de faux zéro |
| **P1 — continuité** | Inventorier et tester une sauvegarde de restauration **hors VPS**, puis planifier les mises à jour/redémarrages des deux serveurs séparément | Restauration démontrée, restart sans perte des services, retours PAPER/TV contrôlés |
| **P2 — visibilité TV/Watch** | Vérifier le label de version `—`, distinguer État vivant V543 du bandeau V555 et valider Watch après connexion | Autorités de sources explicites, affichage cohérent et aucune donnée legacy présentée comme récente |
| **P2 — erreurs sporadiques** | Auditer deux erreurs JSON de V554 SHADOW et warnings V493 observationnels dans V543, sans en faire des veto moteur | Gestion de fichiers partiels et warnings non bloquants documentés |
| **P2 — trafic** | Mesurer débit et volume par service sur une journée, puis confronter aux compteurs hébergeurs | Alerte basée sur consommation durable, non sur un pic de 8–12 s |
| **P2 — recherches** | Vérifier si l'arrêt du shadow MCB3-first est volontaire, sans le réactiver automatiquement | Périmètre des SHADOWs conforme aux décisions de BOONOLAB |

**Aucun des points proposés ne vaut autorisation de changer les contrats V555/V543, de fermer Chrome, d'arrêter les collecteurs, de supprimer des logs ou de redémarrer les VPS.** Les modifications devront obtenir leur propre décision, sauvegarde, tests et trace Git.

## 9. Réplicabilité et limites

État actuel mesuré via `date`, `uptime`, `free -m`, `df -hT`, `df -i`, `/proc/pressure`, `vmstat`, `ps`, `/proc/*/smaps_rollup` PSS, `pm2 list/jlist`, `systemctl`, `journalctl`, compteurs réseau `/sys/class/net`, `du`, `curl`, `jq`, `csv.DictReader` pour séquence de bougies, Chrome DevTools Protocol et Puppeteer headless OVH. Aucun secret d'accès n'est copié ici. Sonde temporaire source sur OVH : `/tmp/boono_systems_tv_rotation_audit_20261203.js`, sortie `/tmp/boono_systems_tv_rotation_audit_20261203.result.json`. Sonde CDP temporaire Amsterdam : `/tmp/boono_systems_audit_cdp_20261203.js`. Snapshot temporaire Amsterdam : `/tmp/boono_systems_audit_snapshot_20261203.json`.

Limites importantes : aucune mesure actuelle de Penguin ; aucun test du rendu/performance dans le navigateur personnel ChromeOS, de l'Android réel, des API Watch après authentification, de l'audit d'un ordre financé (ordres désactivés), ni de la consommation facturée ou de restauration offsite. Les passages UI/vidéo vérifiés concernent Chromium actif OVH, et l'état `buffering` observé dans l'onglet Chrome distant **masqué** ne constitue pas une preuve indépendante de panne lors d'une utilisation en premier plan.
