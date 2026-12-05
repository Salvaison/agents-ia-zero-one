5 décembre 2026. Suite à OD-20261205-001 / 72d1131 : SR était collecté dans Territory Map. L'utilisateur a demandé « "Si ce dernier est arrêté, la collecte SR s'arrête également." c'est bête ça, non? », puis « Est-ce qu'il y en a d'autre des shadows dépendant d'un vieux moteur? ». Inventaire réel à 11h07–11h08 CET. L'utilisateur approuve les modifications d'architecture suivantes, extraits textuels exacts de la réponse précédente :
« Les seuls SHADOWS qui devraient légitimement dépendre d'un moteur sont ceux dont l'objet de recherche est précisément l'analyse de ses transactions. »
« | Chantier | Priorité |
|---|---|
| Collecteur MarketCipher SR autonome | Haute |
| Market Regime indépendant de V543 | Haute |
| Market Practicability indépendant de V543 | Haute |
| Trajectory Memory et ses interpréteurs autonomes | Haute |
| Qualification commune V555 séparée du compte PAPER | Haute |
| Territory + MA3 indépendant du processus V554 | Moyenne |
| Campaign Hold V543 et Place E1/E4 | Dépendance justifiée par leur objet actuel | »
« Cela nous éviterait de perdre des semaines d'observations simplement parce que nous abandonnons une génération de moteur. »
Choix d'implémentation : V556 désigne la plateforme, V555 le moteur inchangé. Deux contrats de marché isolés dans un service pour limiter RAM, amorçage ponctuel strictement market-only, horloges propres et provenance, pas d'arrêt expérimental des moteurs actifs. L'ancien V494 Elastic n'est plus une source fraîche. La chronicle V543 conserve son objet transactionnel et n'est pas faussement présentée comme indépendante. Le passage des SHADOWs à une observation indépendante peut changer l'instant de disponibilité et donc leurs fills, même à politique identique ; pas de promesse de parité live exacte. Vérifier les effets et documenter la frontière de cette migration.
