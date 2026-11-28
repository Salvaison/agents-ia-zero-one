# BOONOLAB — Incident V554 PAPER : blocage après première réadmission (28 novembre 2026)

## Signalement et diagnostic
OD-20261128-003. Watch indique SOURCE NON RÉCENTE, dernière décision EXIT_LONG 18:45:10 CET, FLAT, 1 clôture depuis passation, equity 673,2 USD.
Contrôle à 21:41:08 CET : Bâton/OKX/collecte MCB, V543, Trajectory SHADOW et V554 SHADOW sont récents. V554 PAPER est online dans PM2 mais son ledger et son résumé sont figés depuis 18:45:10.985 CET. Il ne s'agit pas d'une panne réseau ni d'une condition de marché.

- Position héritée #193, LONG V553 à 59486,3, clôture V554 à 59386,5 à 18:45:10.985 CET, motif V554_REAL_CROSS_ADVERSE_TRANSLATED, P&L net -4,0153 USD, frais totaux de cette position 1,4987 USD.
- Dernier compte valide : 193 clôtures dont une sous autorité V554 de sortie, equity 673,2185 USD, frais cumulés 289,4391, FLAT.
- Première erreur à 18:45:41 CET (journaux serveur UTC 17:45:41). Le constructeur d'une nouvelle position dans account.js omet notionalUsd. Le validateur PAPER exige notionalUsd===1500. La sauvegarde rejette la première nouvelle admission ; le compte en mémoire reste invalide, puis les appels suivants échouent. Aucun fill ni frais de cette tentative n'ont été enregistrés dans le ledger validé. La position SHADOW SHORT ouverte à 18:45:39 ne constitue pas une transaction PAPER.
- Défaut introduit lors de la promotion PAPER OD-20261128-002. Les tests initiaux vérifiaient la position héritée et sa clôture, mais pas le cycle complet de réadmission native PAPER. Responsabilité de l'implémentation, pas de la stratégie.

## Correction
- modules/v554/account.js : constructeur commun renseigne explicitement notionalUsd:NOTIONAL (1500).
- modules/v554/paper.js : transition du compte effectuée sur une copie des branches mutables (position, historique, initiatives), validée avant application ; une mutation invalide ne doit plus empoisonner le compte courant. Mémoire de marché indépendante, aucun changement de règles d'admission, réadmission, sortie, frais, seuil, hard risk 500 BTC USD, ni gain-floor.
- tests/v554/paper-handoff.test.js : ajout d'un cycle après clôture héritée, entrée SHORT, vérification stricte, sérialisation/reprise, maintien, clôture, puis entrée et sortie LONG ; test de rejet d'une mutation invalide sans modifier le compte valide.
- 23/23 tests V554 réussis. Suite plus large : 81/82 réussis ; l'échec unique est l'ancienne assertion Watch du test tests/v553/candle-source-health.test.js:75, qui exige le panneau sourceHealth historique V553 remplacé lors de la passation. Ce test n'a pas été modifié ni déclaré réussi ; adaptation séparée à prévoir.

## Reprise
Archive avant redémarrage : /root/boonolab-archives/V554_PAPER_INCIDENT_OD-20261128-003. État, résumé, trades, décisions, logs et tests sauvegardés, sept empreintes SHA-256 vérifiées. Aucun ledger modifié manuellement.
Seul boono-v554-paper redémarré à 21:42:23 CET, PID 1771319 remplace 1753516. Reconnexion OKX publique vérifiée. Reprise depuis le dernier compte validé FLAT, pas de transaction reconstruite pendant l'interruption, pas d'import de position SHADOW. Rattrapage des observations de marché via le mécanisme existant.
À 21:42:28 : nouvelle décision WAIT NO_QUALIFIED_TRAJECTORY, source 21:42:05, equity identique 673,2185. À 21:43:07 : 148 observations live comptabilisées (contre 146 avant l'incident), dernière source 21:42:35, ledger et résumé réactualisés ; historique intégral identique. Les 2644 lignes d'erreurs antérieures sont conservées, aucune ligne d'erreur supplémentaire aux contrôles. Bridge TV DATA_RECENT.
PID inchangés : V543, V554 SHADOW, Trajectory SHADOW, relais, collecteurs et interfaces. V553 reste arrêté, SHA du ledger d'artefact conforme. Le correctif du module partagé sera chargé par le SHADOW lors de son prochain redémarrage normal ; aucun redémarrage de ce comparateur pour cet incident.

## Limites
Pas de nouvelle admission réelle PAPER observée au moment des contrôles ; les nouveaux cycles ont été validés par tests synthétiques. L'interruption d'environ 2h57 doit être exclue des comparaisons prospectives de couverture trading. Les journaux SHADOW peuvent informer une analyse rétrospective, mais aucun résultat hypothétique ne doit être ajouté au PAPER. Aucun changement de politique ni promesse de performance.

