# SEDITION

Socle privé SEDITION/BANDIDO en finalisation. La landing FR/EN/ES reste volontairement sans collecte ni paiement tant que les parcours et paramètres propriétaires ne sont pas approuvés.

## Architecture courante

- Runtime cible: Node.js 22 sur Coolify.
- Base de données cible pour SEDITION: PostgreSQL sur Coolify. La décision de coordination du 7 décembre 2026 réserve Supabase gratuit à ALKAO et takatak-v1; l'ancien projet Supabase de seditionstyle.ca n'est pas une cible de données pour ce dépôt.
- `server/app.mjs` sert la landing et expose uniquement:
  - `GET /health/live` — processus vivant;
  - `GET /health/ready` — 200 seulement si PostgreSQL répond à `SELECT 1`, sinon 503;
  - `GET /health/version` — SHA fourni par `SOURCE_COMMIT`, `RELEASE_SHA` ou `GIT_COMMIT`.
- Les routes Loi 25 ne sont pas montées dans le serveur public. Les modules privacy/migrations restent candidats et désactivés jusqu'à validation de l'identité, du canal officiel, de la rétention et du transport SMTP.
- Aucun SMS/phone auth ne doit être ajouté. L'intégration d'identité TAKATAK reste à raccorder selon le contrat maître email-code/Google existant.

## Conteneur

Le `Dockerfile` est conçu pour Coolify et écoute sur `PORT=8080` par défaut.

Variables nécessaires à une preuve LIVE minimale:

- `DATABASE_URL` — PostgreSQL dédié SEDITION dans Coolify;
- `SOURCE_COMMIT` — SHA Git déployé, pour la preuve de release;
- `PORT` — optionnel, 8080 par défaut.

Aucun secret SMTP ou Auth n'est requis tant que les fonctions correspondantes restent désactivées.

## Garde-fou LIVE

Ne pas modifier les dépôts voisins `seditionstyleca` ou `SEDITIONSTYLE`. Ne pas rerouter/écraser le site legacy `seditionstyle.ca` sans autorisation explicite propriétaire. La cible Coolify dédiée au dépôt privé doit être créée ou identifiée avant tout déploiement public.

## Développement

Le workflow `.github/workflows/browser.yml` vérifie Chromium, PostgreSQL, les modules privacy désactivés, le serveur minimal et le conteneur. Le smoke du conteneur exige liveness + SHA de release et confirme que readiness reste fermée (503) lorsqu'aucune base n'est configurée.
