# Loi 25 — contrat serveur proposé, non activé

Responsable désigné : Pierre Lévesque. Canal de contact à confirmer ; aucune adresse supposée. Aucun formulaire public ni collecte avant validation.

## Contrat proposé
- POST /api/privacy/requests : types access, correction, withdrawal, deletion ; identité vérifiée via session tenant-scoped ou procédure hors ligne approuvée. Ne pas accepter un identifiant de personne fourni comme preuve. CSRF, limitation de débit, validation stricte et réponses sans divulgation de compte.
- GET /api/privacy/requests/:id : propriétaire authentifié ou responsable habilité uniquement, isolation tenant et contrôle objet. Identifiant opaque.
- Registre PostgreSQL isolé : identifiant, tenant, sujet vérifié, type, statut, dates de réception et échéance, décision et audit minimal. Pas de contenu sensible dans les logs. Chiffrement, accès minimal, rétention et purge à valider.
- Traitement humain : vérification proportionnée, accès/rectification/retrait/suppression selon droits applicables et obligations de conservation. Réponse sécurisée ; aucune suppression automatique irréversible.
- Notification SMTP uniquement après validation du destinataire et de la configuration ; aucun envoi réel en test. Pas de données personnelles dans les notifications.
- Activation interdite tant que canal, identité, stockage, rétention, sécurité et validation juridique ne sont pas confirmés.

## État des tests et limites
- CI PostgreSQL réelle : migrations candidates 001/002/003, registre, isolation tenant/sujet, audit/outbox atomiques, échec/rollback, état worker désactivé, bail concurrent, succès, retry, épuisement des tentatives et filtrage des erreurs sont couverts.
- Tests unitaires du handler : configuration/identité de confiance, refus par défaut, CSRF, champs forgés, refus avant stockage et lecture propriétaire sont couverts.
- Non implémentés ou non certifiés : route HTTP réellement montée, adaptateur Supabase TAKATAK de production/staging, limitation de débit réelle, SMTP, scheduler, traitement humain, chiffrement/rétention/purge, canal officiel, tests de bout en bout et validation juridique.
- La CI ne constitue pas une preuve de déploiement ni d'activation. Aucun endpoint public n'est exposé et aucun dossier légal ne peut être soumis par cette page.


## Outbox technique — implémentation candidate, non activée
La migration 003 ajoute retry_at, locked_until et last_error, une limite stricte de huit tentatives et un index partiel de disponibilité. Le worker server/privacy-outbox-worker.mjs réclame une ligne avec FOR UPDATE SKIP LOCKED, pose un bail, appelle un transport injecté avec un idempotency key opaque, puis marque envoyé ou planifie un backoff exponentiel borné. Les erreurs stockées sont des codes filtrés, jamais le texte libre de l'exception.

Le worker reste désactivé par défaut et ne fournit aucun transport SMTP. Il n'est pas raccordé à un serveur HTTP, un scheduler ou un compte de courriel. La livraison SMTP réelle peut être « at least once » en cas de panne entre acceptation par le transport et écriture sent_at ; le transport choisi doit prendre en charge l'idempotence ou le risque de doublon doit être explicitement accepté. Aucun destinataire ni secret n'est défini ici. L'application de la migration en production et l'activation demeurent interdites avant validation de l'identité, du canal, du fournisseur, de la rétention et du plan d'exploitation.

Tests d'intégration PostgreSQL ajoutés pour vérifier l'état désactivé, le bail concurrent, le succès, le retry borné, l'épuisement des tentatives et l'absence de stockage du message d'erreur libre. Ces tests doivent être certifiés par CI avant de considérer ce composant vérifié.
