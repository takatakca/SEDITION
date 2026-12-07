# Loi 25 — contrat serveur proposé, non activé

Responsable désigné : Pierre Lévesque. Canal de contact à confirmer ; aucune adresse supposée. Aucun formulaire public ni collecte avant validation.

## Contrat proposé
- POST /api/privacy/requests : types access, correction, withdrawal, deletion ; identité vérifiée via session tenant-scoped ou procédure hors ligne approuvée. Ne pas accepter un identifiant de personne fourni comme preuve. CSRF, limitation de débit, validation stricte et réponses sans divulgation de compte.
- GET /api/privacy/requests/:id : propriétaire authentifié ou responsable habilité uniquement, isolation tenant et contrôle objet. Identifiant opaque.
- Registre PostgreSQL isolé : identifiant, tenant, sujet vérifié, type, statut, dates de réception et échéance, décision et audit minimal. Pas de contenu sensible dans les logs. Chiffrement, accès minimal, rétention et purge à valider.
- Traitement humain : vérification proportionnée, accès/rectification/retrait/suppression selon droits applicables et obligations de conservation. Réponse sécurisée ; aucune suppression automatique irréversible.
- Notification SMTP uniquement après validation du destinataire et de la configuration ; aucun envoi réel en test. Pas de données personnelles dans les notifications.
- Activation interdite tant que canal, identité, stockage, rétention, sécurité et validation juridique ne sont pas confirmés.

## Tests d'acceptation à implémenter
Refus sans identité, isolation inter-tenant et inter-utilisateur, CSRF, limitation, validation, audit, retrait, échéances, échec SMTP sans perte de dossier, absence de fuite et purge autorisée. Aucun de ces tests serveur n'est exécuté à ce stade.
