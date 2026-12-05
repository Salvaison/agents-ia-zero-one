# BOONOLAB — Passation de recherche, génération 5 et plateforme V556

**5 décembre 2026 — synthèse de la discussion, complétée par les contrôles OVH de 17h02–17h06 CET.**

**Objet.** Transmettre les acquis de recherche, les règles réellement validées, les différences entre moteurs, les expériences en cours, les cas d'invalidation et l'état de la plateforme. Ne pas traiter une proposition comme une décision de trading active. Cette passation est une carte de reprise : les rapports spécialisés, les journaux et les archives de décisions restent les sources détaillées.

## 1. Le changement de conception fondamental

BOONO ne doit pas chercher à suivre tous les Cross15, ni à rester en position, ni à maximiser l'abstention. Il doit comprendre les transformations du marché, leurs lieux et leur traduction économique à l'instant où une décision est possible. FLAT est une décision légitime. Une cohérence géométrique ne garantit pas une opportunité économique.

L'acquis majeur de la discussion est de dissocier la connaissance du marché de son exploitation par un compte. Les trajectoires, les territoires, les preuves, la conversion et les campagnes ne doivent pas être recréés à chaque entrée/sortie, ni disparaître avec la génération qui les utilise. V556 matérialise cette séparation sur le plan de la plateforme.

### 1.1. Nomenclature canonique et continuité

| Référence | Rôle | Statut |
|---|---|---|
| V494 (4.10.7) | Ancienne référence V4 | Artefact historique, moteur arrêté |
| V543 | Comparateur structurel/offensif | PAPER actif |
| V551–V553 | Étapes expérimentales de la génération 5 | Artefacts historiques, moteurs arrêtés |
| V554 | Trajectoire continue et synchronisation, quatre branches | SHADOW actif |
| V555 | Contrat commun de décision | PAPER principal actif |
| V556 (5.5.6) | Infrastructure et mémoire autonome | Plateforme active, **pas** nouvelle stratégie |

V555 signifie exclusivement le moteur au contrat `v555-common-contract-v1`, activé le 1er décembre à **02:16:50.591 CET**, compte FLAT, 228 clôtures, capital 624,6595 USD. La tentative du 30/11–01/12 dite « V555 révisé » dans les anciens échanges appartient à l'historique de conception ; ne pas créer un deuxième moteur actif sous ce nom. L'identifiant PM2 historique `boono-v554-paper` et les fichiers `v554-paper-*` restent ceux de la lignée, aujourd'hui V555. Le ledger conserve les trades antérieurs ; ne pas attribuer toutes ses clôtures à la politique du 1er décembre.

PAPER exclusivement, aucun ordre financé. V554/V555 et leurs comparateurs expérimentaux utilisent notamment un notionnel de 1 500 USD, 0,05 % taker par côté, protection adverse de 500 USD de déplacement du BTC (pas 500 USD de perte de compte) et prix public observé, non fill garanti. Les anciens floors 120/90 ou 220/180 ne sont pas le contrat V555 actuel. Aucun gain-floor ni minuterie post-perte dans celui-ci. Slippage et funding non modélisés. Les règles propres à V543 doivent être lues dans son code et sa constitution, pas extrapolées de V555.

## 2. Principes de lecture et autorités

| Famille | Rôle retenu |
|---|---|
| MCB15 / BW et LBW | Direction stratégique en formation, continuation, rotation et retournement |
| Territoires, MA200, niveaux et liquidité | Lieu de formation, défense, espace restant et possibilité économique de traduire la thèse |
| MCB3, Cross3, E3 | Participation tactique, synchronisation, respiration et contre-attaque |
| PM Live, PM3, PM5 | Traduction effective dans le prix, persistance ; fenêtres qui se chevauchent, non sommables |
| Conversion, cadence, effort/rendement | Qualité économique et conservation du terrain ; qualification descriptive, pas un vote directionnel |
| MF3/MF15 | Arbitrage de l'incertitude et de la continuation, **pas** une autorité souveraine |
| E1/E4, trajectoires 1h/4h | Contexte stratégique, opposition/soutien, amplitude et obstacles ; un signe natif ne suffit pas pour bloquer ou admettre |
| Risque et qualité des données | Permission finale et protection indépendante de la thèse |

Chaîne de lecture validée : thèse MCB → niveaux/MA/liquidité → PM Live → effort/rendement → persistance → risque. Les jalons LBW15pente Live, Cross3 Live, Cross15 Live, Cross15 confirmé et E3/E15 confirmés sont des faits horodatés, souvent chevauchants, non une checklist obligatoire. Une preuve peut exister avant Cross15 confirmé. E15 confirmé conserve son rôle de parent natif ; ne pas le réécrire à chaque Cross. La confirmation Live→confirmé doit rester explicite, sans créer un faux événement live persistant.

### 2.1. De la lecture du Lobe à celle de la trajectoire

Abandonner la classification réductrice par quatre points. Décrire les courbes LBW/BW comme une trajectoire continue : pentes signées, variation de pente, écart, ouverture, convergence, extrema, profondeur (creux/crête/milieu), accélération, réaction du prix. L'accélération géométrique n'est pas le rendement économique. Une phase de convergence peut signifier respiration, maturité ou retournement : le prix, la défense du territoire et le contexte permettent de les différencier.

L'autorité de 1h est sa trajectoire et non son dernier E1. Deux clôtures 1h/4h disponibles et suffisamment fraîches permettent de distinguer PRODUCTIVE_SUPPORT, PRODUCTIVE_OPPOSITION, MIXED_OR_MATURING ; ne pas inventer de flux Live1h. Un retournement local contre une opposition productive exige une preuve plus forte, pas forcément un veto.

Le langage conversion (SILENT, INEFFICIENT, PRODUCTIVE, EASY, POWERFUL, EXCEPTIONAL, CONTESTED) décrit l'effort, la traduction et le rendement relatifs. Une conversion favorable n'invente pas une direction. Une conversion inconnue n'est pas favorable. La prudence demandée pour PMLive >40 USD et les entrées après 3–4 bougies ou 100 USD de déplacement est une observation/préférence de sélectivité ; ne pas la transformer en seuil universel supplémentaire sans mesurer les contre-exemples. Les nouvelles preuves défendues ont leur propre horloge.

### 2.2. Les objets de la mémoire, indépendamment du compte

| Objet | Identité et rôle |
|---|---|
| Parent E15 | Signal natif, date de connaissance, BW/LBW, prix de référence et histoire |
| Vague / phase | Courbes continues et leur traduction, jalons, respiration et maturité |
| Initiative | Origine de la transformation et histoire des tentatives ; ne pas réinitialiser à chaque trade |
| Tentative | Effort particulier, éventuellement avorté |
| Jambe économique | Attaque, reprise ou retournement réellement distinct, ancré à un événement observé |
| Territoire | Enveloppe ou canal, références originales, excursions, défenses, acceptations et transformations |
| Preuve | Événement économique identifié, disponible as-of, rattaché à un lieu et une jambe |
| Position | Exploitation de l'occasion par un compte avec son propre risque, frais, P&L et droits |

Ne pas confondre preuve, candidature, confirmation et ordre. Chaque fait doit porter sourceAt, knownAt, provenance, couverture et références d'origine. Le prix à la naissance d'une preuve est distinct du prix à son acceptation et du prix de fill. Une clôture ne peut être utilisée avant sa disponibilité ; un pivot nécessite la bougie suivante clôturée. En replay, la clôture CSV est un proxy de disponibilité à signaler.

## 3. Évolution des moteurs et enseignements des audits

V543 a montré une capacité à reconnaître certaines défenses locales et campagnes que les versions plus récentes manquaient. Il peut aussi rester prisonnier d'un ancien parent ou d'une exigence de confirmation ; les deux moteurs sont complémentaires, pas un classement définitif.

V551–V553 : meilleure prise en compte de LBW15, mais problèmes de Cross15 Live, de polarité incertaine et de trading presque permanent dans certains marchés. Refus utilisateur des arrêts fixes après huit bougies 3m, des attentes arbitraires de quinze minutes après perte et d'une autorité MF indue. Les #62–66 V553 illustrent un marché impraticable : E4 parent très négatif, E1 bullish, contradictions MCB4/15, MF15 neutre et oscillations rapides. Les audits #87–89 montrent qu'un E15dnLive simultané à Cross15up et LBW fortement positive est une contradiction à traiter, pas une permission SHORT. La nuit des #90–107 a montré l'intérêt du comparateur V543 face au churn des générations récentes.

V554 a formalisé une mémoire continue et indépendante des positions : horloges d'initiative, Cross réel, rotation et preuve séparées. Dissonance sur phases Cross achevées, suspension des admissions en cas d'échecs opposés, range 45m figé puis preuve de reconquête. L'âge du Cross n'est jamais réinitialisé par un changement de PM ou une candidature. Les seuils V554 (12 min / 100 USD, rang directionnel 45m, bruit local) sont des conventions d'expérience, pas des vérités universelles.

V555 a remplacé l'empilement « candidature V554 puis veto Territory » par une qualification commune de preuves. `h.eligible` V554 reste diagnostic, pas préalable. Un transfert territorial accepté ou un retest réellement défendu peut créer une nouvelle candidature même si l'ancienne preuve locale a expiré. Le moteur conserve la mémoire des jambes, les premières excursions, l'acceptation et la consommation de preuve. Les anciens territoires changent de rôle après un transfert véritable ; ils ne sont ni effacés ni maintenus comme veto perpétuel.

Contrat actuel : après perte nette <=0, réexaminer au prochain Cross15 réel post-sortie, ou au Cross adverse exact qui a causé la sortie pour la direction opposée, ou sur véritable nouvelle preuve de transfert productif. Un hard risk ou une sortie pivot ne crée pas de faux Cross. Même jambe : preuve différente, réellement défendue et postérieure à la sortie ; pas de réutilisation de preuve consommée. Contrôler au fill prix disponible, déplacement depuis preuve et distance au lieu d'invalidation <=500 BTC USD. Ne pas confondre l'ancien âge de l'initiative et la maturité de la jambe. Les budgets adaptatifs d'amplitude 3m/bruit sont expérimentaux, pas des seuils définitivement validés. Les sorties V555 restent celles de V554 (Cross15 adverse traduit et confirmation tactique, ou invalidation structurelle corroborée), sans gain-floor.

## 4. Campagnes, respiration et maintien

Il ne faut pas fragmenter une bonne campagne en plusieurs trades parce que la tactique respire. Inversement, maintenir une mauvaise position au seul motif qu'un parent général reste favorable augmente le risque. Distinguer respiration, perte d'une défense locale, dégradation de campagne et retournement effectif.

| Cas | Observation à conserver |
|---|---|
| #194 V554 | Sortie malgré LBW15/MF15/MF3/MCB3 encore favorables |
| #195–197 | Mauvaises entrées dans un marché peu praticable |
| #198–200 | Churn sur petits déplacements, besoin de preuve nouvelle |
| #229 V555 | Bonne campagne, sortie prématurée ; l'utilisateur la juge particulièrement réussie à l'entrée |
| #231 | MCB15 favorable mais MCB3 déjà avancé |
| #232–234 | Plusieurs longs qui auraient pu constituer une seule campagne ; examiner la sortie #234 et les respirations précédentes |
| #235–238 | Qualité/maturité insuffisantes ; ne pas prolonger une thèse faible |
| #248 | Maintien abusif possible ; le Hold ne doit pas protéger indistinctement tous les trades |

Campaign Hold V555 est conçu pour isoler la politique de sortie. Il ne faut pas confondre son amélioration avec une meilleure admission ni oublier que les comptes prennent ensuite des positions différentes.

## 5. Territoire, praticabilité et MA3

Le marché impraticable se reconnaît avant la première perte : BW/LBW latéralisés, oscillations 3m, offensives réciproques sans traduction durable, faible rendement de l'effort, divergences/oppositions supérieures, MF15 indécis en complément. Le statut de territoire ne doit pas être construit à partir du P&L du compte.

La constitution prévoit un cycle CONTESTÉ → DÉPASSEMENT PROVISOIRE → ACCEPTATION → RÉSOLUTION ou RÉINTÉGRATION. Figer les frontières et la première excursion ; un rejet n'élargit pas automatiquement le range. Un canal se juge relativement à sa frontière projetée à l'instant considéré, non sur un seuil horizontal arbitraire. Après une campagne véritablement développée, une contre-offensive peut conquérir une sous-structure défendue sans devoir reconquérir tout le territoire parent.

Hypothèse utilisateur : un territoire >600 USD de largeur peut mériter l'examen de campagnes internes. **600 ne signifie pas ADMIT.** Largeur, direction, espace restant et risque sont quatre notions distinctes. Les amplitudes 3m contemporaines changent avec la volatilité. Examiner retest/MA3, franchissement et conservation, prochaine frontière ou obstacle15m, opposition supérieure, déplacement déjà consommé et risque.

MA3 (MA200 3m) est un lieu : approche, test, rejet, traversée, acceptation, retest défendu, perte du niveau. MA15 apporte une échelle complémentaire. Mémoriser les tentatives et leur ordre, distance, pente et conservation. Un LONG sous MA3 après un creux peut être légitime ; une traversée sans maintien n'est pas une défense. Ne pas attribuer au système une MA3 Live qu'il ne possède pas dans le contrat étudié.

## 6. Les défauts ciblés de V555 et les cas à préserver

### 6.1. Identité de jambe et retest

| Cas V543 | Constat diagnostic |
|---|---|
| #401, 03/12 03:39:02 | Progression ancienne −261,6 USD, depuis nouveau Cross +78,9 ; preuve MA3 connue ; candidature SHORT retrouvée sur copie locale |
| #404, 03/12 18:04:40 | Ancienne progression −2573,2, depuis Cross +360,7 ; preuve MA3 connue ; SHORT retrouvé, droit CAUSAL_EXIT_CROSS_OPPOSITE |
| #409, 04/12 09:54:48 | Ancienne progression −505,7, depuis Cross −576,8 ; pas de preuve commune reconnue. Le seul réancrage Cross ne suffit pas : retrouver le retest défendu 50593,6 |
| #412, 05/12 04:49:47 | LONG sur défense interne 43987,5, entrée44317,6, contexte 4h adverse ; V555 manque la défense puis entre tardivement |

L'ancien pre-Cross peut être associé au nouveau Cross d'une même initiative après un développement opposé réel : l'origine ancienne rend négative une jambe effectivement nouvelle. Corriger l'identité de jambe sans effacer l'histoire, préserver une preuve de MA/retest connue avant le Cross, ne pas redécouvrir fictivement la preuve. Un recross seul ne suffit pas.

### 6.2. Liquidation 4→5 décembre et maturité

- #249 SHORT tardif sur transfert ancien d'environ 30 minutes : −4,67 USD ; #250 LONG après accélération (51361,1) : −12,23 ; #251 SHORT pré-Cross malgré gap15 positif +18,31 et 4h opposition productive : −18,26. Total environ −35,17 USD.
- V543 #409 LONG 09h54 à50793,5, retest50593,6, maintien à travers de nombreuses contre-attaques, +29,99 USD ; V555 n'a pas la même preuve.
- V543 #410 SHORT 15h41 à51649,9 sur MA3 défendue, +62,56. V555 #252 plus tard à51205,2 +41,92, #253 +13,38. Hold Defense a conservé une position SHORT analogue 17h30→21h55, +71,14 ; contexte de comptes différent.
- Cross15 DN le 04/12 à23:39:15 CET, 47756,7. À23h43 local/tactique favorables mais parent contesté 47573–49108,1. À23h46 transfert résolu ; prix46960 à613 USD de la référence, hors limite de risque500, puis dérive145,1 supérieure à2×bruit85. V555 ne prend pas la campagne principale. V543 attend aussi une preuve de défense. Les SHADOWS Trajectory/A/B entrent 23:43:21 à47377, +50,57 ; Territory+MA3 v0.1 plus tard +28,09 ; CONTROL faux départ −19,14.
- Bâton minimum41790,1 vers00h16, mais lacunes dans plusieurs journaux d'exécution vers23h46→23h59 et00h06→00h38. Pas de fill reconstitué au plus bas. Les journaux conditionnels ne prouvent pas l'absence de tout tick ; la cause des lacunes reste ouverte.
- #254–255 : nouvelle entrée tardive/fragmentation après la remontée. Reconnaître la reprise productive sur une défense pertinente plutôt que poursuivre une preuve consommée.

La maturité doit mesurer l'excursion maximale, la progression depuis les vraies origines (inflexion, Cross, jambe, premier franchissement), le terrain retenu et l'espace restant. Une nouvelle confirmation ne rajeunit pas une vieille preuve ; une rétraction du prix ne réinitialise pas le budget consommé.

## 7. Inventaire des recherches actives

| Service / expérience | Objet |
|---|---|
| Market Regime / Market Practicability | Nature du marché, rendement, densité, abstention ; horloge brute |
| Trajectory Memory / Wave Geometry / Wave Interpreter | Histoire des vagues et hypothèses indépendamment des comptes |
| Ticker 4×15 | Conversion et persistance, comparaisons de fenêtres |
| Place E1/E4 | Influence du contexte supérieur sur les admissions/clôtures V543 |
| Execution Lab | Conditions d'exécution simulées du compte V543 |
| Campaign Hold V543 | Maintien des positions réelles de référence V543 |
| V554 Trajectory | Quatre comptes indépendants, politiques communes de base et ablations |
| Territory + MA3 v0.1 | CONTROL/TERRITORY/MA3/TERRITORY_MA3 |
| Campaign Hold V555 | REFERENCE/CROSS_ONLY/CAMPAIGN_DEFENSE/CAMPAIGN_RELATIVE |
| Territory Map V555 v0.1 | REFERENCE/LEG_IDENTITY/INNER_TERRITORY/RESOLUTION_MATURITY/COMBINED |

Les expériences transactionnelles V543 sont légitimement dépendantes de ses trades. Ne pas les rebinder silencieusement à V555. Les anciens V494, V551–V553 et autres expérimentations arrêtées restent historiques.

### 7.1. V554 Trajectory : résultats vérifiés et date de rentabilité

Les quatre comptes ont démarré simultanément **le 28/11/2026 à16:43:19.013 CET**, capital simulé1000 USD. Source : `data/v554-shadow-state.json`, histoires complètes (une ligne par trade clôturé). Calcul : 1000 + somme des netPnlUsd en ordre exitAt ; premier et dernier passage au-dessus de1000. Contrôle du **05/12 à17:02 CET**, hors latent des positions ouvertes.

| Variante | Clôtures | Gagnants | Capital | Net | Dernier passage durable >1000 |
|---|---:|---:|---:|---:|---|
| TRAJECTORY | 103 | 38 | 1077,3281 | +77,3281 | 03/12 13:31:39, #69 |
| A | 84 | 30 | 1092,7742 | +92,7742 | 03/12 13:31:39, #58 |
| B | 96 | 38 | 1124,8866 | +124,8866 | 03/12 07:20:59, #62 |
| CROSS_EXIT_ONLY | 97 | 38 | 1109,0221 | +109,0221 | 03/12 07:20:59, #63 |

TRAJECTORY avait déjà franchi l'équilibre les 29/11 11:48 et 01/12 01:01 ; B le 01/12 04:17 ; CROSS_EXIT_ONLY les 29/11 11:48, 30/11 02:33, 01/12 01:01. A n'avait pas été bénéficiaire avant le 03/12. Au contrôle, TRAJECTORY, B et CROSS_EXIT_ONLY ont une position ouverte ; A est FLAT. Les montants indiqués sont réalisés, non mark-to-market. Drawdowns réalisés historiques peak-to-trough : 182,69 /144,19 /179,98 /170,90 USD respectivement. Ce ne sont pas des MAE intratrade.

| Jour de clôture CET | TRAJECTORY net | A net | B net | CROSS_EXIT_ONLY net |
|---|---:|---:|---:|---:|
| 28/11 (partiel) | -9,5356 | -10,9453 | -9,3057 | -9,9973 |
| 29/11 | -14,9303 | -26,5704 | -32,5094 | -13,0096 |
| 30/11 | +2,5933 | -23,0395 | +27,2021 | +16,1140 |
| 01/12 | +8,3859 | +2,2143 | -6,5412 | +20,4819 |
| 02/12 | -51,0305 | -27,3435 | -25,3973 | -58,2027 |
| 03/12 | +243,7586 | +176,5921 | +243,9708 | +243,7586 |
| 04/12 | -61,8547 | -5,1999 | -59,1447 | -50,0642 |
| 05/12 (à17h02) | -40,0586 | +7,0664 | -13,3880 | -40,0586 |

Définitions précises (contrat documenté du 28/11) : TRAJECTORY principale ; A filtre supplémentaire ((Cross >12 min OU déplacement >100 BTC USD) ET rang directionnel45m >=90%) ; B même filtre conditionné à conversion SILENT/INEFFICIENT/CONTESTED ; CROSS_EXIT_ONLY principale sans invalidation anticipée structurelle. A/B restent des comparateurs expérimentaux. La source commune est observée, puis chaque compte consomme ses propres preuves. Ne pas assimiler ces variantes à V555.

**Lecture à approfondir :** le 03/12 concentre l'essentiel des gains et renverse les pertes des jours précédents. A conserve beaucoup mieux ses gains les 04–05/12, B capture davantage les impulsions du 03/12. Les quatre sont bénéficiaires depuis le 03/12 au contrôle ; pas une preuve de rentabilité durable. Étudier les meilleures campagnes, les absences et les trades écartés, dans les mêmes fenêtres et avec le régime observé. Les replays initiaux V554 étaient négatifs ; ne pas confondre avec ces résultats prospectifs.

### 7.2. Territory + MA3 : attribution et limites

| Comparaison historique, fenêtre commune étudiée | Trades | Net USD | Exposition |
|---|---:|---:|---:|
| Référence V554 | 27 | -7,04 | 85,3 % |
| Territory+MA3 v0.1 | 18 | +24,66 | 65,3 % |
| v0.2 avec attente Cross15 | 17 | +8,68 | 51,2 % |
| v0.2 sans attente | 17 | +25,60 | 57,9 % |

Autre fenêtre 01/12 02:16:50→15:16:30 : CONTROL et MA3 seule 10 clôtures -16,7957 ; TERRITORY et TERRITORY_MA3 5 clôtures +0,5637, exposition33,2 %. MA3 seule n'ajoutait aucune sélectivité sur cette fenêtre ; les cinq refus MA3 recoupaient Territory. Une bonne campagne finançait quatre pertes. Certains refus protègent du churn, d'autres retardent une entrée ou écartent un gain. L'enveloppe CONTEST-5 a grossi de681 à1230 USD à force d'intégrer les excursions rejetées : raison de préférer frontières mémorisées, pas de réintégration de v0.1 dans PAPER.

Prospectif au 05/12 17h02, départ29/11 15h45 CET :

| Branche | Clôtures | Gagnants | Capital réalisé |
|---|---:|---:|---:|
| CONTROL | 90 | 30 | 976,0052 |
| TERRITORY | 47 | 17 | 1074,5438 |
| MA3 | 83 | 27 | 1014,9297 |
| TERRITORY_MA3 | 46 | 17 | 1079,8737 |

### 7.3. Campaign Hold V555

Départ FLAT1000 le 01/12 à15:45:13 CET ; C.candidate de V555 conservé. REFERENCE reproduit la sortie actuelle ; CROSS_ONLY isole la suppression de l'invalidation anticipée ; CAMPAIGN_DEFENSE et CAMPAIGN_RELATIVE testent la défense à l'échelle de la campagne et sa lecture relative. Voir le contrat détaillé dans le rapport Campaign Hold.

| Variante | Clôtures | Gagnants | Capital au 05/12 17h02 |
|---|---:|---:|---:|
| REFERENCE | 23 | 9 | 1076,6493 |
| CROSS_ONLY | 23 | 9 | 1067,0631 |
| CAMPAIGN_DEFENSE | 18 | 7 | 1164,5813 |
| CAMPAIGN_RELATIVE | 18 | 7 | 1164,5813 |

Dernière exposition relevée à16h25 : 29,93 %, 30,11 %, 36,01 %, 36,01 %. Les deux défenses gagnent ~87,93 USD de plus que REFERENCE, avec cinq clôtures de moins, mais une exposition supérieure. Les résultats identiques des deux variantes ne prouvent pas qu'elles sont équivalentes dans tous les cas. Étudier #229, #232–234, #250/#252 et les contre-exemples #238/#248. Vérifier maintien, MFE, MAE, restitution, frais, temps en position et droits de réadmission, pas seulement le solde. Priorité scientifique, **pas promotion automatique**.

### 7.4. Territory Map V555 v0.1 (OD-20261205-001)

Mise en service le 05/12 à10:50:10.865 CET. Cinq comptes indépendants FLAT1000, mêmes sorties et garde500. Trois corrections séparées avant combinaison :
- LEG_IDENTITY : nouveau Cross réel après développement opposé continu (>=3 min, excursion >=max(2 amplitudes3m,4 bruits)) ; conserver ancienne référence et preuve connue. Retest réellement défendu si le Cross initial ne traduit pas le prix.
- INNER_TERRITORY : parent >=600 et sous-structure locale défendue après l'épisode, Cross réel aligné, qualité local/tactique, MA3, opposition et espace restant jusqu'à la limite/obstacle15m. Transfert provisoire tenu par clôture et deux observations distinctes ; pas de permission au seul franchissement.
- RESOLUTION_MATURITY : refus de certaines anciennes preuves ou résolutions matures sans conquête nouvelle significative ; ne pas rajeunir la preuve.
- COMBINED : trois hypothèses ensemble ; REFERENCE = C.candidate inchangé.

8390 décisions replayées, quatre fenêtres disjointes, départ FLAT commun par fenêtre, quotes enregistrées uniquement, sorties et frais conservés. SR absent du replay. Net réalisé USD, nombre de clôtures entre parenthèses :

| Fenêtre CET | REF | LEG | INNER | MATURITY | COMBINED |
|---|---:|---:|---:|---:|---:|
| 01/12 15:45→02/12 10:00 | -6,54 (2) | -6,54 (2) | -12,57 (3) | -2,18 (1) | -8,21 (2) |
| 03/12 00:45→13:31 | +103,78 (3) | +73,75 (5) | +103,78 (3) | +103,78 (3) | +73,75 (5) |
| 03/12 17:34→04/12 08:58 | -17,82 (2) | +41,03 (3) | -52,51 (5) | -12,61 (1) | +11,56 (5) |
| 04/12 08:58→05/12 08:39 | +0,93 (6) | -9,66 (7) | +49,40 (8) | -6,35 (6) | +37,07 (9) |

Contre-exemples indispensables : LEG retrouve #401 à03h32, mais sortie −5,44 avant vraie descente ; #404 +58,85, preuve positive ciblée ; #409 entrée retrouvée, sortie −5,05. INNER retrouve liquidation +45,14 et un LONG #412-like +4,17, mais nouvelles pertes dans les nuits faibles. MATURITY empêche #237/#248, pas #254 ; #251 demeure admis. #254 n'est pas pris par INNER/COMBINED parce qu'ils portent une position, pas parce que la règle MATURITY le refuse. Ne pas optimiser les seuils sur ces seuls cas.

Prospectif 05/12 17h02 : REF/LEG/MATURITY 2 clôtures, 1 gain, capital989,9524 ; INNER/COMBINED 3 clôtures, 2 gains, 995,0953. Trop peu de données pour conclure. 63/63 tests initiaux ; aucune promotion. Le prototype intervient sur hypothèses communes, il ne réécrit pas entièrement l'interpréteur C.observe.

## 8. Photographie PAPER au 05/12 17h02

V555 : 258 clôtures de lignée, capital718,9946 USD (depuis activation contrat commun : différence réalisée +94,3351 USD et 30 clôtures, à distinguer du ledger historique). V543 : 414 clôtures, capital633,6332 USD. Ne pas comparer ces deux capitaux sans même départ ni fenêtre ; ne pas mélanger latent et réalisé. Comparer les campagnes exactes, exposition, qualité des preuves, motifs d'entrée/sortie et absence de trades.

## 9. Méthode de recherche et critères d'intégration

1. Observer avant d'interpréter : sources MCB, prix, MA, PM, conversion, niveaux, événements, chronologie sourceAt/knownAt, couverture et fraîcheur.
2. Comparer les comptes dans le même marché ; appariement temporel exact et chevauchements, positions déjà portées au cutoff, bonnes campagnes et abstentions.
3. Étudier les réussites aussi systématiquement que les échecs : prémices, maintien du terrain, défenses et fin de campagne.
4. Isoler la cause : règle, mémoire, origine, synchronisation, données périmées, preuve insuffisante ou risque économique. Ne pas confondre géométrie favorable et permission de trader.
5. Ablation en SHADOW avant combinaison. Même compte initial, politique et horloge quand possible, frais et risque identiques ; replays chronologiques sans lookahead ni fills fictifs. Distinguer diagnostic ponctuel, replay séquentiel et prospectif.
6. Chercher systématiquement les contre-exemples ; un gain récupéré ne suffit pas si l'on introduit de nouvelles pertes en range faible.
7. Mesurer net, exposition, fréquence, taux de réussite, MFE/MAE, conservation du terrain et drawdown, avec fenêtres identiques. Les séries courtes et régimes dominants ne démontrent pas la robustesse.
8. Séparer **constat / hypothèse / validation / implémentation / test / mise en service**. Aucune promotion PAPER sans validation explicite et tests. Archiver les demandes/prompts intégraux dans OD avant intervention ; preuves détaillées sous `data/research-briefs/`, rapports et code sur GitHub.

## 10. V556 : la connaissance appartient à la plateforme

OD-20261205-002 (480c382) : trois services autonomes `boono-market-memory-v556`, `boono-trajectory-observer`, `boono-market-cipher-sr`. Regime/Practicability utilisent le Bâton et les CSV/niveaux, sans V543 obligatoire ; leur hôte commun limite les ressources, chronicle/position-attention V543 reste une branche facultative transactionnelle à horloge distincte. Ticker lit le nouveau régime, conversion brute inchangée.

Mémoire de marché neutre versionnée : deux contrats distincts V554 et V555, amorcés une seule fois depuis les seules mémoires de marché des comptes existants, sans position, P&L, ledger ni droit de compte. Après amorçage, sources raw/CSV/ticker et état propre. Territory+MA3, Hold V555 et Territory Map lisent cette source, plus les anciens comptes qui la produisaient. Les PAPER calculent encore leur marché localement : migrer leur consommation nécessiterait une comparaison prospective, car une même formule avec horloges différentes peut changer les fills. 97/97 tests lors de la séparation, parité exacte M/T/C sur mêmes données/horloge, 13 comptes préservés, pas de restart PAPER alors.

### 10.1. MarketCipher SR : provenance et limite actualisée

Six champs visibles : Pivot High, Pivot Low, Center of Range (midpoint arithmétique, **pas** POC), Cipher Resistance, Cipher Support et VWAP. L'édition v0.1 a été observée sur Bybit BTCUSD.P 15m ; les 35 premières observations ont été migrées vers journal autonome puis prolongées. Observer toutes les60s, conserver couleurs/réglages/texte et observedAt. barTime=null car la légende peut refléter un curseur historique ; ne pas déduire une disponibilité passée ni la formule propriétaire.

05/12 17h02 : watchdog DEGRADED exclusivement SR_UNAVAILABLE_OR_STALE ; TA était BYBIT:BTCUSD.P 3m alors que v0.1 imposait Bybit15m. Les fichiers MCB3/15 et les clôtures 1h/4h étaient frais. OD-20261205-007 : symbole TA basculé vers **OKX:BTCUSDT.P**, TF3 conservé, trois onglets intacts. Observateur v0.2 qualifie uniquement OKX15, indique le symbole/TF réellement lus, rejette série incohérente, données non numériques, midpoint invalide et session déconnectée. Les lignes v0.1 restent intactes, ne pas les convertir en observations OKX ; certaines anciennes lignes invalides portent un TF déclaré15m, ne pas les prendre pour observations valides. À17h06 : 235 lignes v0.1 disponibles et126 indisponibles, deux nouvelles v0.2 OKX3 indisponibles. **Première observation OKX15 disponible encore à constater en réel** ; fixture OKX15 réussie, 109/109 tests ciblés. Watchdog DEGRADED avec raison précise SR_WAITING_FOR_TA_15M, aucun restart, MCB frais. Le collecteur SR ne commande ni les décisions ni les changements de TF.

Limite : l'observateur est indépendant des moteurs, mais son graphique reste le TA personnel. Quand l'utilisateur choisit un autre TF, SR15 s'interrompt. Envisager un graphique dédié OKX15 stable après vérification des limites TradingView et validation utilisateur, sans recréer de sessions concurrentes ni forcer le TA à un TF. SR n'a aucune autorité de trade.

## 11. Passation technique : migration Amsterdam → OVH

OD-20261205-003/004/005 : OVH est seul site actif depuis le 05/12. 6 vCPU/12 Go contre2 vCPU/4 Go Amsterdam, charge et swap bien moindres. Consolider les services pendant la phase d'implémentation ; envisager une séparation ultérieure en production. Pas de résiliation Amsterdam avant observation48–72h et nouvelle destination de sauvegarde externe.

| Élément | Référence opérationnelle |
|---|---|
| Hôte actif | OVH vps-5c818df8-vps-ovh-net, utilisateur ubuntu |
| Racine | /home/ubuntu/boono-trade-migration/agents-ia-zero-one |
| Sous-projet | zero-one |
| PM2_HOME | /home/ubuntu/boono-trade-migration/runtime/pm2 |
| CLI PM2 | ~/boono-trade-migration/runtime/node_modules/.bin/pm2 |
| Données | zero-one/data ; data/mcb-live à la racine du dépôt |
| Bureau noVNC | http://localhost:6081/vnc.html |
| Watch | http://localhost:8081/login |
| TradingView | Chrome sandbox, CDP9222 loopback, bureau1920×1080 ; Chrome verrouillé1366×743 toutes les15s |
| BOONO-TV | bridge local3090 et studio3091 sur OVH, accès existant conservé |
| Amsterdam | Secours froid temporaire, moteurs et Chrome arrêtés, auto-démarrage PM2-root désactivé |

Chronologie : copie initiale7,05 Go/4242 fichiers +71 MiB archives ; 348 hashes code, adaptation chemins et collision de rotation NDJSON corrigée (deux rotations à même milliseconde pouvaient écraser un segment). Chrome installé par propriétaire ; clé SSH publique Penguin autorisée sans retirer Amsterdam. Ancien cron watchdog toutes les5min relançait conditionnellement Chrome après fermeture et provoquait déconnexion OVH ; ancien recyclage fixe03/15 UTC supprimé. Trois onglets dans une seule session OVH ensuite stables. MCB/SR repris avant moteurs ; 14 fichiers CSV/SR vérifiés. Certaines clôtures récupérées n'ont pas MA200/DBSI, ne pas inventer les champs.

13:28:31 CET : Amsterdam gelé, V555257/720,3151, V543414/633,6332, deux flat. 11 états/hash vérifiés sur OVH, données MCB/SR déjà recueillies sur OVH préservées. Bâton/trendline 13h29, V555 13h30, V543 13h32 après résolution de l'import de l'évaluateur historique V493 : 79 fichiers figés transférés, liens aux données fraîches, aucun moteur ancien réactivé. 17 comptes SHADOW préservés. Studio raccordé localement13h35, source Amsterdam arrêtée13h37. Sauvegardes et accès permanents configurés. 103/103 tests à la bascule. 23 services PM2 après restauration du service chrome-autoresize (OD-20261205-006). À16h25 : 23/23 actifs, RAM7853 MiB disponible, zéro swap, 69 Go disque libre. À17h06 : comptes frais (V55528,6s/V54322,1s), PAPER brokerOrdersEnabled=false, MCB sain, SR seule pause décrite ci-dessus.

### 11.1. Maintenance et sauvegardes

Systemd user supervise Chrome/VNC/noVNC et reprise PM2 au démarrage (LIVE_OWNER_OVH). `boono-trade-health.timer` toutes les60s : CDP, session, TF/onglets, études, contenu et fraîcheur des CSV, SR. Contrôle adapté au collecteur tournant ; deux anomalies consécutives avant relance ciblée, cooldown et nombre limité de tentatives. Ne jamais boucler sur Connect ni ouvrir Amsterdam. Pas de recyclage préventif de Chrome à heure fixe. L'ancien heartbeat /run n'est pas inscriptible par ubuntu ; la nouvelle surveillance s'appuie sur les fichiers réels. Les services de démarrage sont configurés mais un reboot complet réel n'a pas été provoqué/testé.

Sauvegardes locales à02:10 UTC (03:10 CET), sept snapshots, et copie externe Amsterdam à02:45 UTC (03:45 CET), trois snapshots. Première copie9,5 Go sur chacun des deux hôtes, 22 empreintes de fichiers critiques vérifiées ; P.verify sur ledger V555 sauvegardé réussi. Copies de fichiers live, pas un gel simultané global ; secrets/profils/clefs exclus de la copie externe. Avant résiliation, remplacer l'offsite. Retour arrière : arrêter écrivains OVH, transférer dernier état cohérent vers secours et vérifier ; ne pas ressusciter une ancienne copie après de nouveaux trades.

Watch : port local8081 authentifié, ancien secret non transféré ; script interactif `scripts/boono-watch-password.py` permet au propriétaire de choisir le sien, sans l'afficher dans le chat. Tunnel et login HTTP vérifiés ; utilisateur « Ok trés bien », mais pas de preuve explicite du nouveau login navigateur. Telegram/daily-report anciens non restaurés. Dépôt Git local et historique disponibles ; publication depuis Amsterdam par accès autorisé tant que le push direct OVH n'est pas provisionné. Ne pas copier de clés privées. Chrome/autoresize restauré à1366×743 sans redémarrage du navigateur ; TA libre après initialisation.

## 12. Prochaines recherches : ordre recommandé, pas mandat de promotion

1. **Campaign Hold** : expliquer différence +87,93 USD vs REF et cinq clôtures de moins ; comparer les campagnes positives, les pertes prolongées et l'exposition. Déterminer ce qui distingue effectivement Defense et Relative.
2. **V554 A/B/CROSS_EXIT_ONLY** : reconstituer les campagnes du03/12 responsables du passage durable au-dessus de1000, puis la résistance d'A le04–05/12. Vérifier le régime, les Cross vieux/rang45m, la qualité de conversion et l'effet des sorties. Comparer V555 et V543 au même instant.
3. **Identité de jambe** : cibler #401/#404 et retest #409 ; nouvelle identité uniquement après développement opposé réel. Le maintien de #401/#409 reste à résoudre.
4. **Territoires internes** : positif liquidation/#412, contre-exemples des nuits faibles. Économie de l'espace restant, défense locale, enveloppe/canal vivant et garde de risque ; ne pas confondre >600 et permission.
5. **Maturité** : #237/#248, #249–251 et #254 ; preuves anciennes, nouvelles conquêtes, garde de prix et consommation non réinitialisée.
6. **Praticabilité et sélectivité** : comprendre dans quels régimes chaque moteur excelle, où ils doivent s'abstenir. Examiner les lacunes d'exécution et le défaut de qualité des sources avant d'interpréter des pertes ou absences d'entrée.
7. **SR / mémoire commune** : rendre SR15 indépendant du TA si configuration autorisée, vérifier vraie disponibilité OKX15 et horodatage bar/cursor ; pas de promotion SR. Comparer prospectivement les calculs des PAPER et de la mémoire V556 avant de changer leur consommation.

## 13. Sources et carte de reprise

Documents à lire dans `zero-one/knowledge/` :
- [Constitution commune V555 du01/12](BOONOLAB_CONSTITUTION_DECISIONNELLE_REFONTE_V555_2026-12-01.md) ; [activation du contrat commun](BOONOLAB_V555_REVISION_CONTRAT_COMMUN_ACTIVATION_2026-12-01.md) ; [nomenclature](BOONOLAB_V555_NOMENCLATURE_2026-11-30.md).
- [V554 Trajectory & Synchronisation](BOONOLAB_V554_TRAJECTORY_SYNCHRONISATION_2026-11-28.md) ; [Trajectory Memory](BOONOLAB_TRAJECTORY_SHADOW_V01_2026-11-24.md) ; [audit sélectivité 28/11](BOONOLAB_AUDIT_20261128_SYNCHRONISATION_SELECTIVITE_V553_V543_TRAJECTORY.md) ; [practicabilité](BOONOLAB_V553_SHADOW_PRACTICABILITE_GEOMETRIE_TEMPS_ESPACE_2026-11-22.md).
- [V554 #194–204](BOONOLAB_V554_PREMIERS_TRADES_194_204_CHURN_TRAJECTOIRE_2026-11-29.md) ; [Territory MA3](BOONOLAB_V554_STRUCTURE_CONTESTEE_MA3_SHADOW_2026-11-29.md) ; [campagnes #205–221](BOONOLAB_V554_V543_CAMPAGNES_205_221_SHADOW_TERRITOIRE_MA3_2026-11-30.md).
- [V555 #229–236](BOONOLAB_V555_AUDIT_229_236_MAINTIEN_CAMPAGNE_2026-12-01.md) ; [Campaign Hold et Territory v0.1](BOONOLAB_V555_CAMPAIGN_HOLD_SHADOW_TERRITORY_V01_2026-12-01.md) ; [nuit 236–238](BOONOLAB_V555_AUDIT_NUIT_236_238_CANAL_MATURITE_2026-12-02.md).
- [Double descente 03/12](BOONOLAB_V555_V543_AUDIT_239_246_394_402_DOUBLE_DESCENTE_2026-12-03.md) ; [nuit 248/404–408](BOONOLAB_V555_V543_AUDIT_NUIT_248_404_408_TERRITOIRE_2026-12-04.md) ; [liquidation 249–255/409–412](BOONOLAB_V555_V543_AUDIT_249_255_409_412_LIQUIDATION_TERRITOIRE_2026-12-05.md) ; [Territory Map/SR](BOONOLAB_V555_TERRITORY_MAP_SHADOW_MARKETCIPHER_SR_2026-12-05.md).
- [V556 autonome](BOONO_SYSTEMS_V556_ARCHITECTURE_AUTONOME_2026-12-05.md) ; [préparation OVH](BOONO_SYSTEMS_V556_MIGRATION_OVH_PREPARATION_2026-12-05.md) ; [migration finale](BOONO_SYSTEMS_V556_MIGRATION_OVH_FINALISATION_2026-12-05.md) ; [accès et dimensions](BOONO_SYSTEMS_V556_CORRECTION_ACCES_OVH_2026-12-05.md).
- Décisions OD-20261205-001 à007 ; protocole recherche compacte, BOONOLAB_INDEX.md, BOONOLAB_START_HERE.md et manifeste BOONO_SYSTEMS_VERSION.json. Toutes les valeurs de cette passation sont des photographies datées, non des résultats live garantis.

Preuves locales principales : `data/research-briefs/v555-common-revision-20261201/`, `v555-liquidation-20261205/`, `v555-territory-map-20261205/`, `v556-architecture-20261205/`, `v556-migration-20261205/`, `v556-passation-20261205/`. Les fichiers source.json lourds doivent être traités en flux ; ne pas envoyer des dumps au chat. Les faits détaillés des trades restent dans les ledgers et journaux. Ne pas écraser le checkpoint de recherche par une passation technique.

## 14. Prompt de reprise

> Nous poursuivons BOONOLAB génération5. Lis BOONOLAB_START_HERE.md, BOONO_SYSTEMS_VERSION.json, l'index, le protocole de recherche compacte, la présente passation et le dernier checkpoint. OVH est seul site actif ; Amsterdam est secours temporaire, ne pas réveiller ses moteurs. V556 = plateforme, V555 = PAPER principal, V543 = comparateur, V554 Trajectory = SHADOW. La constitution V555 et le code en service priment sur les anciennes prescriptions incompatibles.
>
> Nous cherchons une compréhension causale des trajectoires MCB15/BW/LBW, territoires, défense MA3, synchronisation MCB3, conversion et persistance, non une optimisation aveugle de seuils. MF ne commande pas la direction. Les principales expériences sont Campaign Hold, V554 Trajectory A/B/Cross Exit, Territory+MA3 et Territory Map. Les quatre V554 sont bénéficiaires depuis le03/12 ; vérifier pourquoi les impulsions du03/12 ont créé les gains et A a mieux conservé son résultat ensuite. Hold Defense/Relative sont prometteurs, mais vérifier l'exposition et les contre-exemples.
>
> Commence par contrôler fraîcheur/qualité des sources et état réel sur OVH. Le dernier bilan financier est arrêté au05/12 17h02 CET ; watchdog SR en pause sur TA3m OKX, pas une panne MCB. Analyse les résultats prospectifs depuis ce cutoff, compare les campagnes et contre-exemples sur fenêtres identiques, et distingue diagnostic, replay et observation live. Aucune modification de moteur sans validation explicite. Documente les constats et décisions dans la KB, avec les preuves et limites.

**Conclusion.** Nous sommes proches d'intégrations importantes, mais les acquis ne doivent pas être mélangés indistinctement. La bonne campagne doit rester en position tant que sa défense économique est valide ; la mauvaise ne doit pas être prolongée artificiellement. La nouvelle jambe doit être reconnue sans effacer l'histoire, et une preuve récente ne doit pas masquer une opportunité consommée. La plateforme V556 est maintenant un socle de connaissance autonome, sur lequel les moteurs peuvent évoluer sans perdre la mémoire du marché.
