Utilisateur approuve l'étude 1727897 (5 décembre 2026) : consolidation pendant période d'implémentation, séparation éventuelle en production. Proposition exacte précédant l'approbation (assistant) :
« Je procéderais en quatre étapes :
**Préparation d'OVH**
Installation de l'environnement BOONOTRADE, Chrome, TradingView, PM2, accès distant et dépendances, sans perturber le studio.
**Transfert des connaissances**
Copie et vérification des historiques, mémoires, configurations, archives et comptes. Amsterdam possède actuellement environ 4,3 Go de données BOONOTRADE.
**Bascule contrôlée**
Transfert des collecteurs et des moteurs, sans réinitialisation des capitaux, des trades ou des mémoires. Une seule instance active de chaque moteur.
**Observation pendant 48 à 72 heures**
Conservation temporaire d'Amsterdam comme solution de secours avant sa résiliation éventuelle. »
V556 architecture, V555/V543 stratégies inchangées. OVH 12 Go/6 vCPU, Amsterdam 4 Go/2 vCPU et pression CPU forte, plusieurs comptes stale malgré Bâton frais. Préflight de cette intervention : Amsterdam root, OVH ubuntu UID1000 ; commande comportant sudo refusée par Desktop Commander, aucune tentative de contournement. Transport SSH authentifié déjà utilisé par le studio et confirmé HOME_WRITABLE. Choix : amorcer transfert dans /home/ubuntu/boono-trade-migration, privé et non actif ; ne pas arrêter de services source avant preuve de destination, ni transférer clés privées/profil navigateur ou secrets au chat. Les chemins /root historiques demandent adaptation explicite ou environnement administratif autorisé, et la session TradingView devra être validée avant la bascule. 
