# BOONOLAB — Campagnes V554 #205–221, V543 #376–380 et Structure/MA3 SHADOW (30 novembre 2026)

## Mandat et méthode
Demande utilisateur : analyser les dernières campagnes, le trading presque permanent de V554, la compression et les résultats des SHADOWS. Audit uniquement, aucun moteur, seuil, SHADOW, service ou UI modifié. Références : BOONOLAB_V554_PREMIERS_TRADES_194_204_CHURN_TRAJECTOIRE_2026-11-29.md et BOONOLAB_V554_STRUCTURE_CONTESTEE_MA3_SHADOW_2026-11-29.md.
Coupure fixe 30/11 13:32:38 CET ; fenêtre depuis dernier audit 29/11 14:51:10 ; comparaison commune depuis activation Structure SHADOW (29/11 15:45:31, timestamp exact du state). Contrôles d'état faits vers 13:33. Ledgers et snapshots runtime Amsterdam, Bâton brut ~30s, CSV confirmés (disponibilité au plus tôt clôture, proxy), MA200 3m confirmée, Ticker et régimes. Cross Live = changement de signe LBW15Raw−BW15Raw échantillonné, pas tick exact. MFE ledger, rétention signée = déplacement entrée/sortie / MFE (N/A si MFE nul), extrema Bâton plus grossiers. Rang 45m/120m au fill inclut prix fill, côté directionnel (100% haut LONG/bas SHORT). Snapshots SHADOW joints à dernière observation connue <= décision avec âge <=95s : pas exact même fill. Le nouveau SHADOW exécute à prix Bâton, comparé en priorité à son CONTROL de même cadence, pas directement aux ticks PAPER. P&L net frais clôturés ; exposition = intersection des positions (y compris ouvertes) avec fenêtre. Les positions portées au début sont incluses en résultat intégral des clôtures, pas mark-to-market de la fenêtre ; #205 et #206 sont ainsi à distinguer. Comptes SHADOW indépendants 1000 USD initiaux ; aucune addition avec PAPER. Marque commune pour latents : dernier Bâton <= coupure 59374,2 BTC$. Valeurs latentes estimées avec mêmes frais, non réalisées.

## Bilan depuis dernier audit
| Compte | Clôtures | Gains | Brut USD | Frais USD | Net USD | Exposition |
|---|---:|---:|---:|---:|---:|---:|
| V554 PAPER |17|6|-1,8129|25,4930|-27,3060|87,38%|
| V543 PAPER |5|2|24,3841|7,4778|16,9062|44,63%|
| V554 ancien TRAJECTORY |16|6|6,7530|23,9955|-17,2427|87,85%|
| ancien A |14|4|-10,6612|21,0116|-31,6729|49,34%|
| ancien B |15|6|11,3966|22,4968|-11,1001|77,94%|
| ancien CROSS_EXIT_ONLY |14|6|7,1276|21,0001|-13,8726|92,11%|
#205 déjà ouvert au début ; 16 nouvelles entrées PAPER clôturées -41,4987. V543 #376–380 toutes nouvelles. Capitaux observés 649,0369/588,6771. V554 29 clôtures depuis passation, -28,1969 cumulées ; #222 SHORT ouvert à 59495,6, MFE 505,9, latent marqué +1,5623 ; V543 FLAT. Depuis minuit, clôtures V554 10/5 +0,0865 (inclut #212), V543 5/2 +16,9062 (inclut #376) ; nouvelles entrées depuis minuit 9 -20,1016 / 4 -3,8194. Ces distinctions empêchent de conclure à un bénéfice produit seulement aujourd'hui.

## Comparaison commune depuis 29/11 15:45:31 (21,785h)
| Compte | Clôtures | Gains | Net USD | Exposition % | Latent final USD |
|---|---:|---:|---:|---:|---:|
| V554 PAPER |16|5|-41,4987|87,66|1,5623|
| V543 PAPER |5|2|16,9062|46,49|0 (flat)|
| ancien TRAJECTORY |15|5|-31,4354|88,15|1,5321|
| ancien A |13|3|-45,8656|48,11|1,5321|
| ancien B |14|5|-25,2928|77,83|1,5321|
| ancien CROSS_EXIT_ONLY |13|5|-28,0653|92,58|1,5321|
| CONTROL sampled |13|4|-18,8834|90,54|1,5623|
| TERRITORY |9|4|13,7706|62,30|-6,6767|
| MA3 |12|4|-17,2010|77,15|1,5623|
| TERRITORY_MA3 |9|4|13,7706|62,30|-6,6767|
Les 4 nouveaux comptes commencent FLAT au même instant. Frais clôturés CONTROL 19,4961 ; TERRITORY 13,4797 ; MA3 17,9890 ; combinaison 13,4797. TERRITORY réduit 4 clôtures, exposition de 28,24 points (~6h09), amélioration réalisée +32,6540, réalisée+latente +24,4150. Résultat total marqué CONTROL -17,3211 vs territoire +7,0939 ; MA3 -15,6387. Quatre gains dans chaque nouveau compte mais pas les mêmes gains. L'ancien contrôle TRAJECTORY et PAPER portent #206 au début, CONTROL sampled commence à plat : ne pas attribuer leurs écarts de P&L à la seule cadence. Ancien A évite certaines pertes mais manque les grandes campagnes (#212 vend seulement 23h52 -8,21 ; #219 entre 09h18 -2,00), B conserve #212 +21,19 mais entre #219 à 08h21 +6,38. CROSS_EXIT_ONLY évite deux admissions en restant SHORT dans #207–209, mais cette exposition prolongée n'est pas un gain de sélectivité. 
V543 hold, mêmes #376–380 : STRUCTURE_ONLY 5 +16,7308 ; EARLY_INVALIDATION 5 +19,5398 (dégrade #377 de -0,90 à -5,87 ; protège #380 de -12,10 à -4,49). Trois autres variantes historiques n'ont pas de clôture contemporaine appariable, pas les inclure au classement. Hold service redémarré une fois, dernière observation fraîche, lastError null ; cause non investiguée.

## Compression et contexte
2722 relevés Bâton : prix 59526,1→59374,2, extrêmes 58874,2/60867,7, chemin 56200,5, net -151,9, efficacité 0,27%. 45 changements de signe, 44 phases achevées nées dans fenêtre, 22 net opposé ; phases >=5min 26, dont 13 opposées. LBW15 -73,76 à +72,46. BW/LBW opposées au déplacement prix sur 15m glissant 40,1%/28,2%. Régime 2709 relevés : 937 stériles, 642 denses contradictoires, 713 directionnels productifs, 417 silencieux productifs. Efficacité de chemin mesure translation globale, ne constitue pas à elle seule une mesure de squeeze, ni un veto.
| Fenêtre CET | Déplacement net BTC | Efficacité | Cross |
|---|---:|---:|---:|
|29 14:51→20:23|+866,5|6,53%|19|
|29 20:23→30 00:30|-880,3|7,80%|3|
|30 00:30→06:32|+575,9|3,41%|7|
|30 06:32→09:47|-498,4|7,54%|7|
|30 09:47→13:32|-202,9|2,51%|9|
E1 UP depuis 29 14h, LBW1 -17,93 15h → +50,30 21h, E1 DN 23h, UP 30 02h puis DN 07h. LBW1 +36,64 à 06h puis -29,82/BW -25,46 à 13h. E4 UP 29 17h -32,68 ; LBW4 +7,26 à 30 09h puis -2,50/BW +3,20 E4 DN 13h, MF4 -2,1. #212 et #219 anticipent E1 DN et E4 demeure UP. Pas de veto E1/E4.

## Matrice PAPER V554
| # | Sens | Entrée → sortie CET | Entrée→sortie BTC | Net USD | MFE BTC | Cross âge/dépl. signé | Initiative âge/dépl. signé | MA3 distance à l'entrée |
|---|---|---|---|---:|---:|---|---|---:|
|205|UP|29 14:03→15:31|58994,8→59612,3|14,19|1055,6|3,1/66|UP86 28,5/277,4|7,7|
|206|UP|15:42→16:14|60156,6→59834,2|-9,54|0|9,1/262,8|UP86 127,5/1456,6|1008,4|
|207|DN|16:15→16:21|59847→59960|-4,33|0|14,6/16,5|DN90 39,5/-30,4|621,2|
|208|UP|17:04→17:13|60009,1→59892,2|-4,42|8,9|Cross DN 63,1/145,6|UP87 59,5/147,8|676,4|
|209|UP|17:34→18:18|60049,9→59979,4|-3,26|120,1|Cross DN 93,1/186,4|UP87 89,5/185,4|657,5|
|210|DN|18:21→19:16|59880,4→60359,7|-13,51|87,4|6,1/158,6|DN91 18/224,2|393,5|
|211|UP|19:30→20:20|60764,7→60561,1|-6,52|30,8|23,5/743,9|UP89 61/932,4|1156,4|
|212|DN|20:23→30 00:30|60381,2→59508,6|20,19|1573,4|8,1/201,3|DN93 17/264,2|616,1|
|213|UP|00:31→02:35|59745→59896|2,29|676,5|2,7/444,3|UP91 21/704,9|25,2|
|214|DN|02:35→03:32|59845,3→60239,4|-11,38|229|5,5/98,1|DN95 118,5/-193,7|24,8|
|215|UP|03:32→04:40|60285,6→60272|-1,84|282,3|2,6/183,9|UP92 50,5/396,9|448,9|
|216|UP|04:46→05:17|60515→60327,1|-6,16|63|0,6/76,3|UP93 13/185,2|556,4|
|217|DN|05:25→06:05|60222→60448|-7,13|41,8|12,6/132,7|DN97 35/211,6|210|
|218|UP|06:06→06:26|60555→60263,9|-8,71|42|5,2/155|UP94 43/264|506|
|219|DN|06:32→09:47|60075,5→59565,2|11,25|708,4|12,1/217,6|DN98 22,5/428,3|4,2|
|220|DN|10:05→10:35|59379,2→59303,3|0,42|157,3|Cross UP 20,1/127,9|DN100 15,5/152,6|-547,4|
|221|UP|11:09→12:53|59438,7→59544,1|1,16|317,1|24,2/171,8|UP99 36,5/179,3|-366,2|
#206–211 six pertes -41,5852 ; #214–218 cinq pertes -35,2155 ; #212+#219 +31,4359. 11 pertes dont 8 MFE<100, médiane MFE 42 vs 692,45 gagnants. #205 réadmission #206 même initiative UP86, +1456,6 déjà parcourus, LBW65,73 vs 17,13, MA3 >1008 au-dessus ; preuve reconquête locale nouvelle mais sommet économique. #211 après résolution réelle UP, encore +743,9 depuis Cross ; territoire seul n'empêche pas poursuite trop tardive. #213 +2,29 malgré restitution 77,7% MFE, Cross UP après remontée brutale +444 BTC déjà depuis Cross, passage MA3. #214 initiative DN95 -193,7 dans le sens short depuis origine, contre trajectoire 1h productive, proof45 locale ; géométrie de l'ancien territoire LBW +55/BW +41 pour prix quasi identique, territoire et MA3 la refusent. #216 Cross très récent 0,6min mais prix au sommet range45/120, faux départ. #220 petit short anticipé avant Cross DN, #221 long sous MA3 après LBW min -73,76, bonnes réactions modestes. Ne pas fermer automatiquement à un extrême ±60/70.

## Trois épisodes territoriaux prospectifs
CONTEST-1 29 18:11:37, 59831,1–60117,3 ; UP 18:13:07→18:14:37 réintègre, haut mémorisé 60142,1 ; DN 18:25:37→18:30:07 réintègre, bas 59798,5 ; UP 19:14:37 accepté 19:15:37, résolu 19:18:37 (2 clôtures 3m). PAPER #210 vend à 59880,4 avant même la tentative de vraie frontière, net -13,51 ; CONTROL -13,5983, territoire aucun trade. #211 en revanche autorisé après résolution, perte -6,02 dans contrôle et territoire : maturité post-résolution manque.
CONTEST-2 30 00:29:07, 58874,2–59688,9 ; UP 00:31:37→00:32:37, UP 00:34:37→00:36:37 réintègrent ; UP 00:38:07 accepté 00:42:37, résolu 00:45:37 au-dessus 59778,3. PAPER #213 LONG +2,29, CONTROL +3,0256, territoire/MA3 écartent l'entrée mais réadmettent seulement 01:59:15 à 60164,5, net -7,8469. La nouvelle preuve après résolution peut arriver trop tard : défaut majeur restant, pas un succès de filtrage.
CONTEST-3 30 05:12:37, 60071,2–60561,1 ; UP 06:07:08→06:08:38 réintègre, haut60585 ; DN 06:42:38→06:43:08 réintègre, bas60055,7 ; DN 07:02:38 accepté 07:03:38, résolu 07:06:38. CONTROL #9/#10 -6,9351/-8,3375, TERRITORY les évite ; #219 CONTROL +11,1669, territoire entre à 07:03:46 60013,0, +9,5056. PAPER #217/#218/#219 -7,1320/-8,7072/+11,2478. Les six faux franchissements sont mesurés prospectivement, les trois épisodes résolus. État courant OPEN_MARKET. 2615 échantillons structure couverts 29 15:45:31→30 13:32:18, dont CONTESTED 342, PROVISIONAL 35, ACCEPTED_PROVISIONAL 18, RESOLVED 3, OPEN 2217 ; MA3 contested 222. Sur 149 hypothèses baseEligible (observations directionnelles, non trades), territoire refuse 40, MA3 20 ; recouvrement non additionnable. Anciennes praticabilités 31/197/514 propositions de fermeture sur 2709 relevés ; à l'entrée PAPER seule variante large #209 détectée, couverture #205 antérieure partielle.

## Comparaison V543
#376 SHORT 29 21:36:43 60244,4→30 00:00:39 59352,2 +20,7256, MFE1044,3, rétention85,4%, territoire 60317,1 franchi/retest/tenu ; entrée 81,6min après Cross DN de 20:15, 338,1 BTC déjà parcourus depuis Cross, néanmoins rentable. #212 PAPER entre 20:23 (8,1min), +20,1881, MFE1573,4, rétention55,5%. #377 LONG +592,6 MFE mais net -0,9011, sortie 03:00, 30,5min après Cross adverse observé ; #213 +2,2892. #378 SHORT -3,7583, effort4,454×P75/rendement0,078×. #379 SHORT 07:48:37 60049,9→11:09:44 59472,3 +12,9352, MFE829,2, MA3 acceptée après vrai contact au niveau60069,7, E1 DN confirmé, E4 UP, conversion SILENT. #380 LONG 11:27:39 59615→13:06:40 59193,7 -12,0952, MFE140,8 ; Cross UP 42,5min, rang45 94,5%, territoire local 59558,6 retest défendu, sous MA3/MA15 ; #221 V554 plus précoce +1,1586. V543 sélectif mais ses sorties et réadmissions ne sont pas toujours bonnes.

## Limites et suite
MA3 seul améliore légèrement CONTROL mais retarde #213, améliore LONG suivant et retarde #219 ; la combinaison et TERRITORY ont exactement mêmes transactions sur cette période. Pas de bénéfice incrémental démontré de MA3 par-dessus TERRITORY. #222 exemple actuel : PAPER/CONTROL short 12:54, initiative DN103 depuis 123,5min, prix signé depuis origine -236,3 ; Cross jeune 2,5min et +77,7 de déplacement mais ancien territoire 59491,2 à 4,4 USD avec LBW/BW environ 70/72 points plus hautes ; TERRITORY refuse cette entrée puis vend 13:07:48 à 59170,1 sur reconquête, 403,2 BTC déjà parcourus depuis Cross. MFE sampled CONTROL466,8/territoire141,3 ; marqué latent +1,56/-6,68. Une abstention pertinente suivie d'une réadmission tardive peut dégrader le résultat. Ne pas transformer les deux clôtures ou MA3 en permission automatique ; fenêtre de fraîcheur de la résolution elle-même (temps/espace depuis initiation et preuve, anciennes références, conservation et qualité de conversion), maintenir l'épisode résolu comme contexte pour juger les réadmissions. L'amplitude précédente est utile (#212 après crête +72, #221 après creux -73), mais #206/#211 aussi après crête haute et #219 précédente crête seulement +53 : pas de seuil universel. 
29/11→30/11 SHADOW en service, 2616 obs au contrôle 13:32:48, logs sans erreur ; les deux PAPER restent online et récents. Un incident JSON incomplet V554 PAPER à 11h28 CET et reconnexion SHADOW à 05h00 CET observés, pas de blocage durable. V543 hold redémarré depuis audit précédent, cause non investiguée. Données de contrôle à 13:32, ne pas présenter comme état futur. Pas de promotion de variante : 21h47 seulement, mêmes marchés déjà difficiles, résultats non indépendants. Évaluer davantage de régimes ; ne pas toucher sensibilité, sorties, hard risk ni remettre gain-floor. 
Preuves locales : data/research-briefs/v554-audit-20261130/ (script, matrice JSON et log des observations). 
