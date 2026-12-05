5 décembre 2026. Suite à OD-20261205-003/004 et f38e812 ; utilisateur valide finalisation de la migration et mesures de maintenance/sauvegarde, sauf recyclages préventifs de Chrome jugés non nécessaires. Proposition précédente (extraits exacts assistant) :
« | Protection | Situation sur OVH |
|---|---|
| Redémarrage de Chrome après un crash | Déjà assuré par systemd |
| Redémarrage des collecteurs après un crash | Assuré par PM2 |
| Détection d'une collecte figée | À renforcer |
| Vérification des onglets et de leur timeframe | À conserver |
| Détection d'une session TradingView déconnectée | À intégrer |
| Recyclage préventif de Chrome deux fois par jour | Pas nécessairement utile | »
« Je privilégierais désormais un watchdog qui surveille **la fraîcheur réelle des données**, plutôt que la simple activité des processus ou des WebSockets. »
« OVH étant beaucoup moins contraint en ressources, je ne réintroduirais pas pour l'instant les redémarrages préventifs systématiques de Chrome. »
Plan sauvegardes/rollback : étude 1727897 et OD-20261205-003. Contrôle 13h17 CET : V555 257 clôtures et V543 414, flat ; OVH collecteurs live 3m/15m 13/8s, SR 37s, Chrome sans restart. Amsterdam ancien cron retiré ; aucun second navigateur. Les états de migration de départ sont anciens, la collecte OVH est désormais la seule et doit être préservée. Aucun changement de stratégie ; maintien des archives, compteurs, frais, règles. Les anciens heartbeats /run non inscriptibles par ubuntu ne sont pas un indicateur fiable ; préférer la fraîcheur des données valides et contrôles de session. Les configurations minimales d'accès existantes sont privées ; sauvegarde hors hôte via destination autorisée, sans élargir les privilèges. Aucune facturation/résiliation.
