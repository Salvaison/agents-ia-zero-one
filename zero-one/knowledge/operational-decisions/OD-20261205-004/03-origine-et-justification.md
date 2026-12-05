5 décembre 2026. Suite à OD-20261205-003, migration V556 préparée mais installation système Chrome bloquée. L'utilisateur ne peut coller dans KVM et les essais de SSH ubuntu depuis Penguin échouent par mot de passe. Contrôle : Penguin possède une seule clé publique locale boono_tunnel_ed25519 ; OVH possède une autorisation distincte pour Amsterdam. Le propriétaire a validé explicitement l'ajout de sa propre clé. Proposition exacte de l'assistant approuvée :
« Je te propose d'ajouter la **clé publique de Penguin aux clés autorisées sur OVH**, sans supprimer la clé existante.

Tu pourras ensuite te connecter avec :

```bash
ssh -i ~/.ssh/boono_tunnel_ed25519 ubuntu@51.68.243.142
```

Tu me confirmes que je peux autoriser cette clé sur OVH ? Je n'ai besoin ni de ton mot de passe ni de ta clé privée. »
Périmètre : compte ubuntu seulement, aucun privilège supplémentaire, aucune intervention sur les moteurs, aucune modification du serveur SSH. L'authentification SSH ne garantit pas que l'utilisateur dispose d'un mot de passe sudo valide.
