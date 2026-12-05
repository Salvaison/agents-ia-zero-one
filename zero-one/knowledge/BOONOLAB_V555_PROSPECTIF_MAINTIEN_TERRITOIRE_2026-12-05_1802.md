# BOONOLAB — V555/V543 : maintien, territoire interne et synchronisation V556

**Enquête prospective 05/12/2026, 16:25:00–18:02:51 CET (Europe/Paris).** OVH, plateforme V556, V555 principal PAPER, V543 comparateur PAPER. Pas de modification active, pas d'ordre financé. Etats lus successivement autour du cutoff, pas de snapshot global atomique. Net réalisé par exitAt dans (16:25, cutoff], positions héritées et latents distincts ; exposition approximée par intersection des intervalles. MFE/MAE en déplacement du BTC USD, P&L en USD compte net de frais ; slippage/funding non modélisés. Les prix de snapshots et de fills sont distincts.

## 1. Références, qualité et méthode

START_HERE, manifeste BOONO_SYSTEMS_VERSION.json, index (orientation/gouvernance), protocole compacte, active-research.md, passation génération5/V556, rapports Campaign Hold et Territory Map lus sur OVH. Manifeste et passation du 05/12 priment sur les paragraphes Amsterdam historiques. Code de base OVH 7f2868f36a040f1bef42257e95bb4433341d08b9 ; worktree déjà modifié par opérations antérieures, notamment SR et TV ; non inclus dans le commit d'enquête. 23/23 PM2 online, watchdog HEALTHY, CDP actif, 3 onglets OKX BTCUSDT.P ; MCB 3m/15m et 1h/4h frais selon watchdog, Daily/Weekly confirmés frais, Live D/W non frais. SR v0.3 fixe OKX 3m disponible ; six valeurs au contrôle : PH45888, PL40762, midpoint43325 (pas POC), resistance43890, support41980, VWAP43516.2. barTime=null : provenance d'observation, pas garantie de bougie/cursor. Le watchdog est redevenu HEALTHY après OD-20261205-008. Aucun redémarrage ici.

## 2. Bilan prospectif, réalisé

| Moteur / Shadow | N fenêtre | Net fenêtre USD | Clôtures cumulées | Capital réalisé | Position cutoff |
|---|---:|---:|---:|---:|---|
| V555 PAPER | 0 | 0 | 258 | 718.9946 | FLAT |
| V543 PAPER | 0 | 0 | 414 | 633.6332 | LONG hérité |
| Hold REFERENCE | 0 | 0 | 23 | 1076.6493 | FLAT |
| Hold CROSS_ONLY | 0 | 0 | 23 | 1067.0631 | FLAT |
| Hold DEFENSE / RELATIVE (chacune) | 0 | 0 | 18 | 1164.5813 | FLAT |
| Map REF / LEG / MATURITY (chacune) | 0 | 0 | 2 | 989.9524 | FLAT |
| Map INNER / COMBINED (chacune) | 1 | +5.1429 | 3 | 995.0953 | FLAT |
| Territory CONTROL | 2 | -13.3944 | 91 | 956.0685 | LONG |
| Territory MA3 | 2 | -13.3944 | 84 | 994.9930 | LONG |
| Territory seul | 1 | +6.5423 | 47 | 1074.5438 | FLAT |
| Territory+MA3 | 1 | +6.5423 | 46 | 1079.8737 | FLAT |
| Trajectory | 2 | -15.0688 | 104 | 1057.1372 | LONG |
| Trajectory A | 1 | +5.1221 | 84 | 1092.7742 | LONG |
| Trajectory B | 2 | -15.0688 | 97 | 1104.6957 | LONG |
| Cross Exit Only | 2 | -15.0688 | 98 | 1088.8312 | LONG |
| Hold V543 STRUCTURE_ONLY / EARLY_INVALIDATION (chacune) | 0 | 0 | 292 / 293 | non comparable | LONG #415 hérité |

19 shadows distincts, 2 PAPER. Les clôtures 16:48 portent des positions ouvertes avant 16:25 ; pas de rendement mark-to-market strict entre bornes. Exposition approximative : V555/Hold V555/Map REF-LEG-MATURITY 0%, V543/Hold V543 100%, Map INNER/COMBINED 24.5%, Territory seul/combiné 24.4%, Control/MA3 91.3%, Trajectory/B/Cross 91.1%, A 63.7%. Dates de départ différentes ; comptes indépendants sauf Hold V543 transactionnel.

## 3. Campaign Hold : attribution et contre-exemples

Depuis 01/12 15:45, REF 23/+76.6493, CROSS_ONLY 23/+67.0631, DEFENSE/RELATIVE 18/+164.5813, avantage +87.9320. Quinze des 18 trades Defense appariés par même sens et entrée à <=10s de REF ; somme différences +85.9759, descriptif, non contrefactuel. Réadmissions et états différents ensuite.

| Entrée CET | Sens | REF (trade/net) | DEFENSE (trade/net) | Diff USD |
|---|---|---|---|---:|
| 02/12 08:48:59 | LONG | #2 -1.8794 | #2 -10.3942 | -8.5148 |
| 03/12 09:38:15 | SHORT | #10 +103.3975 | #8 +100.6277 | -2.7698 |
| 03/12 23:22:15 | LONG | #12 -3.7276 | #10 -13.2322 | -9.5046 |
| 04/12 10:45:19 | SHORT | #13 -4.7356 | #11 -16.9805 | -12.2449 |
| 04/12 11:24:54 | LONG | #14 -12.4414 | #12 +7.5998 | +20.0412 |
| 04/12 17:30:48 | SHORT | #17 +34.6177 | #14 +71.1390 | +36.5213 |
| 05/12 10:18:56 | SHORT | #22 +13.2929 | #18 +84.9954 | +71.7025 |

05/12 #22/#18 entrée44648.4 ; REF sort12:34:20 à44208.3, Defense14:39:00 à42075.1 ; MFE1627.1 vs3837.7, MAE identique274.5. Review12:34:20 CAMPAIGN_DEFENSE_RETAINED : pivot15m44410 connu12:30, gap adverse4.2311 vs typGap11.5028, lost/collapse/translated false. REF #23 réentre13:54, -0.3654 : épisode REF+12.9275 vs Defense+84.9954, delta+72.0679.
04/12 #17/#14 entrée50950.6 ; REF sort19:49:49 et Defense21:55:55 ; REF #18 +13.3351, épisode REF+47.9528 vs Defense+71.1390, delta+23.1862. Review19:49:49 défense tactique51434.9/campagne51443.7, gap adverse1.1649 vs3.9345, mêmes booléens false.
04/12 #13/#11 entrée50789.4 ; REF sort11:20:49 à50898.9, Defense retient (défenses51105.1/51270, gap adverse1.0722 vs typGap4.1501, mêmes booléens false), hard risk11:21:59 à51313.3. MAE523.9 vs203.2 BTC. Les mêmes critères qui protègent une campagne favorable peuvent prolonger une offensive faible jusqu'au risque maximal. Ne pas supprimer la garde ni généraliser HOLD. Le résultat identique Defense/Relative ne prouve pas équivalence.

## 4. 05/12 : long interne, faux short, reprise

**14:39:39 V543 #415 LONG 41984.** Défense41567 (cross/extension/retest/hold disponible avant admission), invalidation41498.4, distance485.6 ; MCB15 LBW-74.5 / BW-80.1, tactique alignée. Reste en position : MFE1899.2, MAE153.9, dernier prix journal V54343349.6 à18:02:49 ; latent non compté. 69 décisions HOLD/respiration dans fenêtre ; écart max710s entre lignes conditionnelles, ne prouve pas une lacune de ticks.

**14:55:25 Map INNER/COMBINED #3 LONG 42227.1.** Parent TERRITORY2-15 42052–44894.1, largeur2842.1 ; défense41986.6 (pivot connu, retest confirmé avant entrée), identité TMAP_LEG:TMAP_RETEST:UP:1796476320000:1796478300000:1796478660000 ; ancre42035, premier obstacle15m44300 connu avant entrée, espace2094.6 au prix de qualification. Cross UP âgé40min, déplacement657.1, nouvelle preuve et jambe distinctes, pas de reset Cross. 1h opposition productive, 4h mixte ; MA3 au-dessus, pas défense MA3 revendiquée. REF refuse CONTESTED_TERRITORY. Sortie16:48:55 à42414.2 sur Cross adverse traduit : +5.1429, MFE1634.7 / MAE56.5, conservation 187.1/1634.7 =11.4%. Trajectory/Territory similaires +5.1221/+6.5423. Opportunité récupérée, exploitation incomplète. Ne pas confondre âge de preuve, Cross et jambe.

**16:54:23 faux SHORT Trajectory/B/Cross.** Fill42210 (qualification42181.5), Cross DN connu vers16:46 à42575.6, déplacement394.1, rang directionnel45m=1, late=true, edge=true, conversion UNCLASSIFIED et weakConversion=false, 1h PRODUCTIVE_OPPOSITION, 4h MIXED_OR_MATURING. Preuve locale RESOLVE DN niveau42377.3. V555 LBW-18.1944/BW-12.0308, G-6.1637 ; PM Live-33.4, PM3-309.8, PM15-236.3, tactique DN ; MA3 43599.08 descendante. Cohérence locale mais même zone que l'ancien extrême42182.6 et parent contesté. Traj A refuse EXPERIMENTAL_ANTI_PHASE_A ; Territory CONTEST-18 41776–43846.4 refuse CONTEST_NOT_ACCEPTED (MA3 seule ne refuse pas). V555 refuse V555_CONTESTED_TERRITORY ; les cinq Map refusent également à16:54:25 après synchronisation. Trajectory #104/B#97/Cross#98 sortent17:39:38 42735.7 hard risk, -20.1909, MFE203.2 MAE525.7. Control#91/MA3#84 -19.9367 hard risk. V555/Territory ne prennent pas la perte ; abstention pas automatiquement réussite.

**17:24:23 A LONG42573.1.** Preuve RECLAIM_AFTER_OBSERVED_RESPIRATION niveau42502.8, rang .784, preCross=true, proofAge0 au snapshot ; au jalon V555 G-2.7553 (LBW-27.5564, BW-24.8011), pente écart15m+0.4611, PM Live+37.6, PM3+216.6, PM15+407.2, tactique UP ; MA343469.5 au-dessus. A reconnaît traduction avant Cross UP ; Trajectory/B encore SHORT puis hard risk. À17:42:53 Trajectory/B/Cross LONG42924.5, Control/MA3 LONG42890.6 à17:42:55. A déjà en position. Les cinq Map et V555 refusent CONTESTED_TERRITORY à17:24:26 et17:42:56 sur échantillons sains. Les admissions internes Map restent à examiner, notamment preuve de reprise sans Cross réel aligné, versus protection légitime du faux short ; ne pas relâcher le contrat sans contre-exemples.
Au cutoff : A LONG MFE900.7 / MAE380.7, Trajectory/B/Cross LONG MFE549.3 / MAE148.4, Control/MA3 LONG MFE582.9 / MAE113.1 ; aucune position clôturée. V543 continue sa campagne. Horloges publiques indépendantes, donc fills différents.

## 5. Qualité : décalage d'horloges V556 démontré

195 lignes mémoire V556 toutes sourceHealthy=true, max gap ~30s ; 195 décisions V555 WAIT V555_NO_COMMON_OPPORTUNITY, max gap ~30s. Hold390 lignes dont195 marketHealthy=false ; Map392 dont196 false. Journaux conditionnels (nouvelle observation/transition/événement) : 50% des LIGNES, pas 50% du temps ni des ticks. Transitions false→true observées (194 Hold,195 Map) ~5s, médiane5000ms, min/max4998–5003ms. Age source32–33s false,7–13s true.

Jointure as-of audit-history.json : 195/195 Hold false et196/196 Map false, dernier raw.ts <= quoteAt diffère du market.sourceAt ; 195/195 et196/196 true égalité. Exemple market.sourceAt1796484288337, nouveau raw1796484318337 (+30000ms), quote1796484320237 ; mémoire n'a pas encore publié nouvelle qualification. campaign-hold-runner.js et territory-map-runner.js imposent x.current.ts===f.market.sourceAt. Cadences indépendantes5s. Garde légitime contre association de deux observations différentes, ne pas supprimer. Jointure prouve décalage sur lignes conservées, pas perte d'un tick particulier ni défaut MCB. Aux jalons16:54/17:24/17:42, indisponibilité proche puis refus stratégique au premier échantillon sain suivant (2–3s après entrées Trajectory). Le défaut n'explique donc pas à lui seul les opportunités manquées.

Hypothèse de test : journaliser RAW_AHEAD_OF_MEMORY et temps de réconciliation, traiter couple raw/qualification atomiquement et as-of, ou aligner consommation sur publication V556 en conservant prix postérieur à preuve. Comparer couverture, délai, positions, hard risk et fills en SHADOW avant modification. Ne pas affaiblir garde.

## 6. Statuts et questions ouvertes

- **Constats** : maintien favorable concentré, contre-exemples réels ; Inner #3 défense récupérée mais forte restitution ; SHORT16:54 évité A/Territory (MA3 seule non discriminante), reprise17:24 reconnue par A, pas Map/V555 ; désalignement raw/mémoire établi.
- **Hypothèses non validées** : défense économiquement pertinente à échelle jambe, reconnaître retest/pré-Cross avec traduction sans effacer histoire, consommation de preuve et espace restant ; qualifier UNCLASSIFIED avant éventuelle modification B (MF non souverain).
- **Décisions validées antérieures** : OD-20261205-001 Territory Map SHADOW, OD-20261205-002 V556 architecture, OD-20261205-005 OVH actif, OD-20261205-008 SR3m observation ; contrat V555 inchangé.
- **Tests effectués ici** : lecture états/journaux, appariement temporel, jointure raw/quoteAt/sourceAt et comparaison as-of des décisions ; pas de nouveau test moteur/replay. Tests historiques ne sont pas présentés comme rejoués.
- **Implémentation / mise en service** : aucune. Publication documentaire seulement.
- **Prochaines recherches proposées** : (1) isoler/rejouer #415/Inner#3 avec sortie Defense et conserver contre-exemples ; (2) reconstruire faux short16:54 et reprise17:24 avec identité/preuve/économie ; (3) comparer couverture et effet de synchronisation sans modifier PAPER ; (4) étudier #401/#404/#409 et régimes faibles pour éviter optimisation de seuils. Ne pas combiner variantes par classement P&L.

Preuves locales privées, non versionnées : data/research-briefs/v555-prospective-20261205-1802/accounts.json, coverage.json, extraits *.json.gz des journaux ; historiques et reviews Campaign Hold, état Bâton, watchdog, manifeste. Checkpoint actif complété. Rapport d'enquête, pas une décision de trading.
