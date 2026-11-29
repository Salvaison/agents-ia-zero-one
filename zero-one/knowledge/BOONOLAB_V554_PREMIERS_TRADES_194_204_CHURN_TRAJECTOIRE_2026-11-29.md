# BOONOLAB — Premiers trades V554, #194–204 et comparaison des SHADOWS (29 novembre 2026)

## Mandat, périmètre et sources
Demande utilisateur : expliquer #194 (sortie malgré MF15/MF3/MCB3 dans le sens), empêcher les réadmissions #195–200 dans un marché de faible amplitude, examiner MA3 et l'amplitude MCB15 au-delà de 60–70, comparer les SHADOWS. Audit uniquement ; aucun changement de politique, service, compte, SHADOW ou UI.
Coupure fixe 29/11 14:51:10 CET (contrôle serveur 14:51:23 CET). Fenêtre comparative depuis reprise du PAPER 28/11 21:42:23 CET (OD-20261128-003 ; panne 18:45–21:42 exclue). Ledgers data/v554-paper-state.json, data/v554-shadow-state.json, data/v52-paper-state.json ; journaux v554-paper-decisions*.ndjson, ticker 4x15, market snapshots, Bâton audit-14d, CSV MCB. Cross Live = changement de signe LBW15Raw−BW15Raw observé ~30s. CSV MA200 3m index12 des lignes étendues (ancien en-tête 3m incomplet), disponible au plus tôt à clôture ; MA3 ici dernière clôture, pas valeur intra-bougie. Ticker à l'entrée dans contexte propre moteur vs dernier sample ticker asOf peuvent différer. Les chiffres latents et les extrema sont horodatés, non prévisions. L'analyse ne simule pas de nouveaux fills. Le premier trade #194 utilise une preuve reconstruite pendant le rattrapage historique, et non une observation PAPER enregistrée en direct à 21:40.

## Résultats
V554 #193 position héritée de V553 : -4,0153 USD. #194–200 7 clôtures, 1 gagnante, brut -6,9556, frais 10,5017, net -17,4573. #201–204 4 clôtures, 3 gagnantes, brut +26,5785, frais 5,9967, net +20,5817. Total depuis passation 12 clôtures, 4 gagnantes, -0,8909, equity 676,3429. Après réparation 11 clôtures, +3,1244, brut +19,6229, frais 16,4984. LONG #205 ouvert 14:03:09 à 58994,8 ; au premier contrôle prix 59484,1, latent +10,9347, MFE 1055,6 (hors réalisé).
| Groupe depuis 21:42:23 | Clôtures | Gains | Net | Frais | Nuit jusqu'à 05:27:12 |
|---|---:|---:|---:|---:|---:|
| V554 PAPER |11|4|+3,1244|16,4984|-17,4573|
| V554 TRAJECTORY |11|4|+6,4836|16,4971|-13,7519|
| V554 A |11|4|-20,7094|16,5075|-16,1184|
| V554 B |11|5|-10,8656|16,5030|-16,1184|
| V554 CROSS_EXIT_ONLY |11|4|+4,5725|16,4966|-12,5048|
| V543 |9|1|-26,3957|13,5004|-8,8542|
Position portée au départ : SHADOWS et V543 ont des entrées antérieures, V554 PAPER flat. Nouvelles entrées clôturées seulement : TRAJECTORY 10 +6,5621 ; A 10 -20,8608 ; B 10 -11,017 ; CROSS_EXIT_ONLY 10 +4,651 ; V543 8 -23,1307 ; PAPER 11 +3,1244. Ne pas comparer les equity brutes de comptes d'origines différentes. V543 #372 SHORT +13,1905 mais #375 SHORT -15,1798 hard risk pendant reprise. Pas de conclusion générale avec 11 trades.

## Marché de nuit et sens des phases
28/11 21:42:23–29/11 05:27:12 : 930 Bâtons, range 59106,6–59420,1, chemin absolu 8097,1, net +18,5, efficacité 0,23%, 10 flips bruts ; LBW15 -57,85 à +35,44. Prix oscillant dans même territoire. 1h LBW -29,04 (21h), -39,81 (23h), -27,87 (01h), -44,64 (03h), -33,58 (05h), E1 DN→UP 00h→DN 02h→UP 04h ; 4h LBW -32,77→-37,42, BW -28,83→-35,23, MF -10,64→-9,41. Pas de transfert durable.
| Cross brut | Durée min | MFE depuis Cross | Net signé | Conservation |
|---|---:|---:|---:|---:|
| 21:04 DN |61|125|48,8|39%|
| 22:06 UP |15,5|4,8|-48,3|négative|
| 22:22 UP |7,5|27|-4,4|négative|
| 22:30 DN |29,5|96,6|-64,7|négative|
| 23:00 UP |104,5|86,3|-3,2|négative|
| 00:45 DN |119,5|224,8|135,4|60%|
| 02:45 UP |105|200,1|107,7|54%|
| 04:31 DN |48,5|64,5|-11,6|négative|
| 05:20 UP |5|36,4|23,6|65%|
Sous-phases brèves omises ; même sens peut réapparaître après recross bref.

## Matrice PAPER
Heures CET ; prix BTC USD, MFE BTC USD, net compte USD. Profondeur = distance signée du fill au niveau de preuve ; distance 2h = prix signé moins frontière des 120 min antérieures au Cross, sans bougie du Cross. Perte de preuve = premier Bâton après entrée repassant de l'autre côté du niveau ; non un signal de stop validé.
| # | Sens | Entrée → sortie | Prix entrée→sortie | Net | MFE | Âge Cross / déplacement signé | Preuve | Profondeur | Distance 2h | Perte preuve après entrée |
|---|---|---|---|---:|---:|---|---|---:|---:|---|
|194|DN|21:44→22:24|59215,9→59277|-3,05|0|40min /125|range 59252,7|36,8|-1,2|2,46min|
|195|DN|22:31→23:00|59161,8→59333,9|-5,87|13,7|1min /83,2|range 59215,8|54,0|54,0|4,95min|
|196|UP|23:02→00:51|59349,7→59317,1|-2,32|75,2|2min /25,1|range 59333,8|15,9|3,1|0,45min|
|197|DN|01:01→02:46|59293→59216|+0,45|190,3|15,5min /38,3|break45 59330,6|37,6|-109,8|non|
|198|UP|03:04→04:33|59256,7→59264,9|-1,29|144,8|18,5min /62,9|break45 59241,5|15,2|-87,4|30,43min|
|199|DN|04:34→05:21|59250→59299,6|-2,76|34,4|3min /30,1|break45 59269,1|19,1|-118,9|2,92min|
|200|UP|05:23→05:27|59310→59265,7|-2,62|18,1|3min /18,2|break15 59296,3|13,7|-83,9|2,42min|
|201|UP|06:03→07:16|59350,1→59478,2|+1,74|240,5|13min /42,1|range 59328,1|22|-43,8|non|
|202|DN|08:57→11:48|59312→58356,1|+22,69|1043,4|11,5min /160,9|range 59354|42|80,3|non|
|203|UP|11:59→13:31|58461→58725,5|+5,28|710|11,5min /147,3|break15 58432,8|28,2|-390,9|non|
|204|DN|13:32→14:01|58697,8→58996|-9,12|0|2min /121,4|break45 58780|82,2|-387,7|7,45min|

## #194 et contrat de sortie
Entrée après 116 min de l'initiative DN-76, 246,1 BTC déjà parcourus depuis origine, rang45m 100%, E1 trajectoire support, conversion moteur INEFFICIENT, ticker asOf SILENT. Aucune extension des bas 2h/4h (bas 59214,7). Cross UP adverse 22:22:35 à 59259,4, LBW/BW -42,03/-42,15. Pente LBW3 -0,313 puis -0,358 à 22:23:05, +0,0357 à 22:23:35, +0,1752 à 22:24:05. Sortie 22:24:08 59277, translation 17,6 BTC$, bruit 6,1. MCB3 DN (gap -7,8938), MF15 pente15 -0,0321, MF3 pente3 -0,6189, LBW15 pente15 +0,0541. Condition exitReview : adverseCross + prix > bruit + oppTactical = MCB3 adverse OU LBW pente3 adverse, 2 Bâtons. Deux rotations très faibles suffisent malgré MCB3/MF encore DN ; distinction signe absolu/pente. Cross UP ensuite non productif, net -4,4. Sortie mécanique conforme mais faible preuve structurelle ; mauvais trade dès l'entrée. Pas d'argument pour tenir une perte par principe.

## Pourquoi la suspension se rouvre
market.js : newSegment retient phases >=3min ; failed = move<=0 OU retained<25%. Déclenche suspension si 2 échecs de sens opposés dans 3 dernières phases achevées, 2h ; range figé = 45m glissantes, réouverture sur 2 observations au-delà + bruit médian et géométrie/tactique locales. La preuve fraîche 12min/100 USD donne exception à late+edge et à opposition 1h. Pas de conservation prolongée ni de frontière multi-vagues exigée. À 22:06 range figé 59215,8–59319,2 ; sortie DN 22:31:35 à 59161,7 (#195) perd niveau après 5min. À 23:00 nouveau range 59148,3–59333,8 ; sortie UP 23:02:35 à 59358,9 (#196) ; retour dès Bâton 23:03:05. La suspension est effacée sans attendre confirmation de maintien. 00:45/02:45 phases classées productives (60%/54% conservation du déplacement depuis Cross), restent dans même territoire ; aucune suspension jusqu'à 05:35. À 05:35 range 59232,1–59328,1 ; résolution UP 06:03. À 07:15 nouvelle suspension range 59354–59581 ; vraie résolution DN 08:57. #197 garde son niveau local et gagne 0,45, mais ne dépasse pas les bas précédents. #198/199 initiations UP-78/DN-80 : âge 135/102min, progression signée depuis origine -74,7/-45,2 et rétention négative ; une preuve 45m de 15,2/19,1 USD prend pourtant autorité, y compris contre 1h productif pour #199. #198 ticker effort10,74×P75/rendement0,029×, #197 4,454/0,138 ; #200 SILENT. #200 break15 seul, retour 2,4min. Tous #194–200 rang45m 100% à observation. Il ne suffit pas d'ajouter un délai ou d'interdire un Cross frais : #195/196/199/200 ont 1–3min. Frais d'un aller-retour ~1,50 USD pour notionnel 1500 à 59k BTC => ~59 USD BTC nécessaires pour équilibre (hors slippage/funding). Une oscillation de 50–100 ne laisse presque aucun espace de restitution.

## MA3
Aucun usage direct MA200/MA3 dans modules/v554/market.js, decision.js, account.js, paper-runner.js. La défense initiale est pivot 3m confirmé, puis 15m ; MA3 peut coïncider avec le prix et les pivots sans autorité explicite. Écart fill − MA3 confirmée au moment entrée/sortie (BTC USD) :
194 -176,9/-101 ; 195 -214,2/-26,5 ; 196 -10,7/-40 ; 197 -63,5/-92,8 ; 198 -46,6/-39,6 ; 199 -54,5/+0,5 ; 200 +10,9/-33,2 ; 201 +52/+147,3 ; 202 -59,5/-710,8 ; 203 -586,4/-278,9 ; 204 -306,6/+9. #196 6 changements de signe prix clôture−MA3 pendant position ; #198 10. #199 sort à MA3, #200 achète juste au-dessus puis échoue. #202 aucune traversée durant position, conserve sous MA3. #203 pourtant bonne anticipation sous MA3, 4 traversées durant position : MA3 lieu/acceptation/rejet, pas veto. #195 sortie sur perte pivot3 59287,9, à 59333,9 ; pas sur MA3.

## Amplitude et vrais mouvements
#201 LONG 06:03 à LBW24,68/BW13,35, net +1,74 ; crête 07:01:06 LBW78,42/BW71,23, prix 59571,5 ; BW max72,43 07:25:36. Cross DN 07:15:36 à 59490, prix monte encore de 47,4 sur phase, UP 08:30:36 à 59584,3 perd 104,3 sans excursion favorable, nouveau DN 08:45:36 à 59473,1. #202 à 08:57:07 : LBW34,84/BW49,47, pentes3 -1,391/-0,464, pentes15 -1,598/-0,391, MF3/MF15 pente adverse, vraie rupture du range figé 59354 avec 80,3 BTC$ sous ancien bas 2h, pas encore sous bas4h ; ticker INEFFICIENT (3,879/0,276) mais régime DIRECTIONNEL_PRODUCTIF, preuve jamais rendue pendant position. Phase DN 134,5min, 1051,8 favorable, 851,6 net signé ; V554 conserve 91,6% MFE à sortie. 1h E1 UP en entrée, E4 avant confirmation 09h DN ; 09h E4 UP confirmé puis E1 DN10h, LBW1 -51,55 à12h, E4 DN13h. #203 LONG après creux LBW -63,43 à11:43, preuve break15 tenue, +5,28 malgré 1h productivement opposé et prix loin sous MA3. #204 mauvais SHORT : LBW4,45/BW8,49, initiative DN86 progression -319,7, Cross DN récent et POWERFUL, prix -121 depuis Cross mais encore ~388 au-dessus ancien bas 2h, MFE 0. Le contexte de crête/creux et amplitude de vague précédente est prometteur mais 60/70 non seuil universel ; #201 entre avant, #203 après -63, et #205 ouvert. Besoin de comparer à distributions historiques, pas conclure sur un cas.

## SHADOWS
A/B évitent les admissions à âge>12 ou distance>100 + rang>=90%, B ajoute qualité faible. Sur #194-200 ils écartent #194, #197 à l'heure PAPER et #198 mais les comptes sont déjà engagés #194/#197 aux prix/heures différents ; #195/196/199/200 identiques ou quasi identiques. #198 évité à 03:04, A et B réentrent LONG 04:04 à 59368,6, perte -3,8864 contre -1,29 principal. #202 : TRAJECTORY +22,4346 à 08:57, A manque vraie baisse et vend seulement 11:20 à 58315,4 (-2,7533), B entre 09:23 à 58722,6 (+7,6620). A/B ne résolvent pas la qualification économique. CROSS_EXIT_ONLY limite protection : #195 perd -6,2715 contre -5,8098 et #200 -3,1582 contre -2,6198 ; #196 entrée différée et perte -3,1082 au lieu -2,1972 ; total 1,91 USD moins bon que TRAJECTORY (fenêtre depuis reprise). Pas preuve causale de protection universelle. Les stratégies diffèrent séquentiellement.

## Propositions de recherche, NON implémentées
- Distinguer épisode contesté durable de phases Cross et initiatives. Figer enveloppe structurante à partir des véritables extrêmes/prix des tentatives qui composent le conflit ; ne pas la remplacer par un nouveau range45 à chaque échec ni par un Cross récent. Le range local reste utile pour préparation/retest, pas preuve suffisante de résolution. Le marché peut avoir des oscillations rentables sans transfert de structure.
- Dans épisode contesté, enregistrer les passages au-delà de la frontière (provisoires), maintien/réintégration/extension et qualité de traduction, contexte MA3 et trajectoire 1h. Réintégration d'une preuve faible doit réactiver l'ancienne contestation, conserver les tentatives et interdire recyclage jusqu'à nouveau Cross réellement résolutif ou reconquête/extension démontrée, pas un simple délai. Mesurer maintien en observations/temps et amplitude relative au bruit et aux vagues ; ne pas imposer un seuil arbitraire sur ces 7 trades.
- Cas #195 prouve qu'un dépassement même du range 2h/4h peut être fugace ; #202 prouve qu'exiger le franchissement de tout le 4h sacrifierait une vraie entrée ; #203 démontre valeur des reprises après creux avant MA3. Rôle de la géométrie complète : profondeur de la précédente vague, divergence de déplacement, vitesses individuelles et progression de l'initiative. Une crête LBW/BW >60–70 est une piste descriptive, non règle.
- Sorties : revoir le OU de la preuve adverse dans une zone contestée (cf #194), mais séparer protection et admission ; ne pas affaiblir hard risk ou obliger maintien contre le prix. Tester preuve de restitution/territoire, pas veto MF. Aucun floor.
- Rejouer séquentiellement et observer SHADOW des modifications avant adoption, vérifier bonnes campagnes V554 #202/203/205 et historiques V553/V543, sans compter les positions manquées en panne. Aucune modification de moteur ou shadow aujourd'hui.
