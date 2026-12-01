# BOONOLAB — V555, Campaign Hold SHADOW et audit TERRITORY v0.1

**1 décembre 2026 · OD-20261201-003 · Autorisé, implémenté, testé et mis en service.** Mandat utilisateur : installer le Campaign Hold SHADOW proposé dans l'audit #229–236 (605ecf9), expliquer le résultat de TERRITORY + MA3 v0.1, corriger la nomenclature.

## 1. Nomenclature canonique
**V555** est le seul nom de la génération PAPER active, contrat commun `v555-common-contract-v1`, en service depuis 01/12/2026 02:16:50.591 CET (3840fc4, OD-20261201-002). Ne plus appeler ce moteur « V555 révisé » dans les rapports courants. La première politique d'admission du 30/11 14:59:41–01/12 02:16:50 est un artefact historique de conception, pas un deuxième moteur actif. Son code et ses preuves historiques sont conservés ; la couche d'observation Territory v0.2 reste utilisée comme composante de la représentation commune. Les trades et tags précédents, chemins techniques `v554-paper-*`, service `boono-v554-paper` et ledger de lignée demeurent inchangés. Aucun reset, nouveau numéro de génération ou deuxième compte PAPER. V543 reste comparateur actif ; V554 est l'ancienne génération et ses SHADOWs comparatifs conservent leurs noms. Les titres historiques dans les rapports antérieurs ne sont pas réécrits rétroactivement.

## 2. TERRITORY + MA3 v0.1 : origine du +0,56 USD
Fenêtre de comparaison identique à 605ecf9 : 01/12 02:16:50.591–15:16:30.037 CET. Lecture live des ledgers, jointure exacte des entrées CONTROL avec décisions du SHADOW, 1558 échantillons de structure (02:17:22–15:16:07). Comptes indépendants, positions déjà différentes à la première coupure. P&L USD net de frais ; prix et amplitudes en BTC USD. Ne pas traiter les latents comme réalisés.

|Branche|Clôtures|Gains|Brut|Frais clôturés|Net|Exposition|
|---|---:|---:|---:|---:|---:|---:|
|CONTROL|10|2|−1,7832|15,0127|−16,7957|73,9%|
|MA3 seule|10|2|−1,7832|15,0127|−16,7957|73,9%|
|TERRITORY|5|1|8,0679|7,5040|0,5637|33,2%|
|TERRITORY_MA3|5|1|8,0679|7,5040|0,5637|33,2%|

TERRITORY et TERRITORY_MA3 ont exactement les mêmes opérations ; MA3 seule identique CONTROL sur cette période. 81 observations directionnelles baseEligible : UP 27 refus CONTEST_NOT_ACCEPTED, 22 libres ; DN 15 refus CONTEST_NOT_ACCEPTED, 10 INITIATIVE_CONTRADICTED_LOCAL_RETEST, 5 CONTEST_NOT_ACCEPTED ET MA3_TEST_NOT_ACCEPTED, 2 libres. Les cinq blocages MA3 se superposent à TERRITORY : pas de bénéfice marginal MA3 démontré. Ces observations répétées ne sont pas des nombres de trades évités.

|Trade TERRITORY_MA3|Entrée CET/BTC|Sortie CET|Net|
|---|---|---|---:|
|19 LONG|03:05:12 /59541|04:17:12|+14,7361|
|20 LONG|04:40:42 /60512,1|04:51:12|−3,3731|
|21 LONG|05:34:43 /60594,3|06:22:43|−2,1136|
|22 LONG|08:13:05 /60629,8|09:26:36|−3,2408|
|23 LONG|10:08:06 /61074,2|11:03:06|−5,4449|
La bonne campagne finance quatre pertes −14,1724 ; les sorties restent celles de V554. La sélectivité n'est pas une amélioration du maintien.

### Cas appariés et attribution
- CONTROL #24, SHORT hérité de 01:02 avant fenêtre, clôture −3,8073 : TERRITORY déjà FLAT au début, ne pas l'attribuer au filtre pendant fenêtre. CONTROL 9 nouvelles entrées clôturées −12,9884 contre TERRITORY 5 +0,5637, différence +13,5521.
- #25 LONG 03:05:52 +14,5911 ; TERRITORY 40 s plus tôt +14,7361 (différence +0,1450, liée aussi à la position initiale).
- #26 et #27 mêmes trades et prix, −3,3731 et −2,1136.
- #28 SHORT 06:37:43 @60438,8 −6,3991, INITIATIVE_CONTRADICTED_LOCAL_RETEST : progression depuis origine −905,1 BTC dans son sens, frontière plus large 60266,6 non franchie (172,2 BTC manquants). TERRITORY refuse ; bon cas de mémoire.
- #29 LONG 08:14:05 @60701,2 −5,0023 vs TERRITORY 08:13:05 @60629,8 −3,2408 : entrée plus tôt parce que CONTROL était encore dans #28, +1,7615.
- #30 LONG 09:56:06 @60963,9 −2,7395, CONTEST_NOT_ACCEPTED (PROVISIONAL) ; TERRITORY attend 10:08:06 @61074,2, −5,4449 : retard coûte 2,7054.
- #31 LONG 11:21:06 @61120 +1,4485, écarté CONTEST_NOT_ACCEPTED : gain sacrifié.
- #32 SHORT 12:49:37 @61200 −3,55 et #33 SHORT 13:35:07 @61128 −5,8504, écartés CONTEST_NOT_ACCEPTED. Trois pertes directement évitées avec #28 =15,7995. En revanche SHORT ouvert CONTROL à14:14:37 @61040,7, équivalent #236, écarté pour même motif, latent +12,1207 au contrôle15:16. CONTROL net réalisé+latent −4,6750 vs TERRITORY +0,5637, écart +5,2387 (et +1,4314 en excluant la clôture portée avant fenêtre, toujours sans rendre comparables les états initiaux). Au contrôle15:45, CONTROL short encore ouvert +9,94 latent, TERRITORY toujours flat. 
- Les deux effets coexistent : refus pertinent de petites reconquêtes, mais refus de véritable transformation et délai de requalification. Ne pas remettre v0.1 en autorité PAPER.

### Enveloppe CONTEST-5 : raison de l'abstention
09:25:24 création 60223,2–60904,1 (681 BTC de largeur), 7 excursions UP réintégrées avant 12:12:24 ; le code v0.1 agrandit la frontière haute à chaque échec : 60963,9 à09:57, 61119,8 à10:10, 61267,9 à10:52, 61282,4 à11:50, 61312,8 à12:00, 61335,3 à12:03, 61453,2 à12:12 (1230 BTC). Acceptations provisoires 10:06:54 et10:37:24, réintégrées, jamais résolution complète dans fenêtre. À15:45, enveloppe toujours contestée, 60152,1–61453,2. Une grande partie de la montée puis du retournement sont traitées comme marché impraticable. Le faible temps en position est en partie une conséquence de cet élargissement cumulatif. V555 utilise la mémoire de frontières initiales et la distinction de succession après développement productif, plutôt que réactiver ce veto permanent. La question de canaux et de l'autorité des anciennes structures demeure ouverte.

## 3. Campaign Hold SHADOW — architecture
Service **boono-v555-campaign-hold-shadow**, version `v555-campaign-hold-shadow-v0.1`, quatre comptes fictifs indépendants (REFERENCE, CROSS_ONLY, CAMPAIGN_DEFENSE, CAMPAIGN_RELATIVE), à plat simultanément avec 1000 USD chacun, notionnel 1500 USD, frais taker 0,05% par côté, cap 500 BTC USD adverse. Aucun ordre financé, aucun gain-floor. Ne pas additionner ces comptes au PAPER.

`modules/v554/campaign-hold.js` réutilise A.step et exactement C.candidate de V555, y compris droits après échec, causalité et consommation par compte. Surcharge de D.exitReview strictement synchrone et locale au processus de recherche, restaurée dans finally ; aucune modification des fichiers account/decision/paper/common-contract ou des processus existants. Quatre politiques de sortie :
- REFERENCE : contrat de sortie actuel de V555.
- CROSS_ONLY : branche de sortie anticipée pivot désactivée, Cross et hard risk conservés.
- CAMPAIGN_DEFENSE : lorsqu'une sortie de référence est proposée, la confirmer par perte de défense 15m (pivot connu avant entrée, ou pivot ultérieur favorable), ou perte tactique corroborée par pente 15min du gap adverse, ou Cross adverse avec séparation >= médiane des gaps absolus 45min précédant le Cross, translation adverse >= amplitude 3m typique et pente gap3m contraire. Sinon maintenir et journaliser l'alerte. Si toutes références nécessaires manquent, ne pas inventer une permission de maintien. Hard risk indépendant.
- CAMPAIGN_RELATIVE : même variante, mais perte tactique exige aussi érosion d'au moins 50% du gap directionnel d'entrée. Témoin expérimental déjà testé, non privilégié. Les seuils relatifs sont conventions de recherche, aucune validation pour le PAPER. Le cas #235 reste insuffisamment résolu.

`modules/v554/campaign-hold-runner.js` : lit uniquement snapshot marché/common de `data/v554-paper-summary.json`, whiteliste champs de marché et exclut statut/motif du compte, vérifie identité de version/provenance, correspondance sourceAt, fraîcheur et données CSV/Bâton. Pas de lecture du ledger PAPER ni de récupération de position/permissions/PNL. Source commune dépend donc de la fraîcheur de l'observateur V555, mais aucun droit de décision du SHADOW sur lui. Nouveau WebSocket prix public OKX, revue ~5s, même quote pour toutes branches, source Bâton ~30s. Aucun fill avant nouveau marché post-démarrage ; aucune transaction rétroactive. En indisponibilité, pas de nouvelles admissions, hard risk sur quote publique fraîche même si marché indisponible. États de compte séparés, atomic state/summary, reprise depuis état propre ; fenêtres non observées comptabilisées séparément. Exposition = temps mural en position, y compris lacunes signalées. Journaux de samples/trades/reviews rotation 4MB×48. Fichiers `data/v555-campaign-hold-shadow-{state,summary}.json` et `-samples/-trades/-reviews.ndjson`. Aucune UI ajoutée. Pas de garantie de fill exact.

## 4. Validation et mise en service
53/53 tests V554/V555, dont 7 nouveaux (whitelist, source/version, départ FLAT, indépendance et reprise, hard risk sans données de marché, Cross faible/fort, perte défense tactique/campagne). `scripts/boonolab-v555-campaign-hold-replay.js` exécute la nouvelle implémentation sur les 1581 quotes de l'audit 605ecf9 (29 indisponibles), compte initial historique commun et états de marché enregistrés. **Parité exacte 4/4** avec le replay de recherche (fills et net, frais, latents/exposition). Ce replay reste in-sample, pas performance prospective ; disponibilité CSV proxy, pas ticks complets.

|Branche|Clôtures|Net réalisé|Frais clôturés|Exposition|Latent|
|---|---:|---:|---:|---:|---:|
|REFERENCE|7|−7,1471|10,5075|47,35%|+12,09|
|CROSS_ONLY|5|−3,9239|7,5091|49,47%|+15,9177|
|CAMPAIGN_DEFENSE|4|+23,9228|6,0206|67,44%|+12,09|
|CAMPAIGN_RELATIVE|4|+23,0106|6,0211|73,47%|+12,09|
CAMPAIGN_DEFENSE maintient #229 jusqu'à05:18, regroupe #232–234, conserve la bonne sortie #231 ; ne résout pas #235. RELATIVE ne résout pas #235 non plus, la garde prolongée coûte davantage. Ces comparaisons n'impliquent pas une promotion. Tester les anciennes campagnes de restitution (#129/#137/#224) et les nouvelles impulsions, pas uniquement cette matinée.

**Déploiement 01/12 15:45:13.113 CET**, PID 2065088, PM2 save, préflight lecture seule valide 1000 points raw et données fraîches. Flux prix public connecté. Premier contrôle à15:45:41 : 4 observations, 1 nouveau marché, 3 indisponibilités de démarrage avant source fraîche, 4 comptes flat 1000 USD, parité state/summary, aucun log erreur. À15:46:03 : 10 observations dont 2 marchés nouveaux, 4 indisponibles, état contemporain et aucune transaction. Tous PID/statuts préexistants inchangés ; V555 PAPER 2021918, V543 2021850, V554 SHADOW 2021916, Structure SHADOW 2021924. Aucune reprise de #236 dans les quatre nouveaux comptes. Mémoire du nouveau process ~197,4MB au contrôle (limite PM2 220M, à observer), mémoire disponible VPS ~941MB. Aucun changement de moteur, UI, stratégie, gain-floor ou broker. Une protection de restart mémoire PM2 concerne uniquement le nouveau SHADOW. Les résultats live futurs restent à observer.

Preuves : `data/research-briefs/v555-maintien-20261201/campaign-hold-production-replay.json` ; `data/research-briefs/v555-campaign-hold-20261201/` (preflight, tests, état de contrôle, preuves territoire et PID). Références [audit #229–236](BOONOLAB_V555_AUDIT_229_236_MAINTIEN_CAMPAGNE_2026-12-01.md), [activation du contrat commun V555](BOONOLAB_V555_REVISION_CONTRAT_COMMUN_ACTIVATION_2026-12-01.md), [structure v0.1](BOONOLAB_V554_STRUCTURE_CONTESTEE_MA3_SHADOW_2026-11-29.md). 
