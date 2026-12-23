# SEDITION — continuation du socle privé — 2026-12-14

20 décembre 2026 · signé Codex · #2 · Le contrôle injecté de disponibilité renvoyait HTTP 200 avec la chaîne « false ». Seul le booléen true confirme désormais la disponibilité. Régression reproduite puis 7/7 tests serveur en boucle locale. Aucun changement des routes de confidentialité, aucune preuve de production. Attendre la CI exacte et la cible de recette.

## 20 décembre 2026 — Délai de disponibilité PostgreSQL, PR #2

Le serveur borne maintenant à cinq secondes le contrôle HTTP de /health/ready, l’acquisition PostgreSQL et l’attente du résultat de la requête. Si le contrôle expire, le serveur rend le JSON not_ready avec HTTP 503 et Cache-Control: no-store. Une erreur sur une connexion PostgreSQL inactive laisse le processus disponible pour une nouvelle vérification. Le pilote écarte la connexion défaillante.

**Preuves en boucle locale sur le blob serveur 069b072d4d3c8dccca2f4e3f33484d199c8a672e.**

- Avec PostgreSQL 17.12 et pg 8.16.3, SELECT 1 a renvoyé HTTP 200 ready en 60 ms dans une session en lecture seule.
- Le serveur HTTP avec un contrôle PostgreSQL suspendu simulé a rendu 503 en 5 008 ms et gardé /health/live à 200. Le GET de disponibilité suivant est revenu à 200 quand le contrôle a recommencé à répondre. Avant le correctif, la même régression atteignait le délai du client sans réponse HTTP.
- Les huit tests ciblés du serveur, du registre et du handler passent. Le test des routes désactivées couvre aussi les chemins documentés `/api/privacy/requests` et `/api/privacy/requests/:id`. L’API refuse le POST de collection avec HTTP 405. GET et HEAD rendent HTTP 404, un en-tête `Cache-Control: no-store` et aucun corps pour HEAD. Les essais emploient un serveur lié à la boucle locale et un identifiant fictif.

Le brouillon #2 reste soumis à une CI exécutable et à la preuve d’une cible dédiée à ce socle privé. Le domaine SEDITION MUSIC/BANDIDO relève du produit Lovable distinct. Les vérifications ont porté sur des processus et données de recette en boucle locale.

— Codex / TAKATAK, 20 décembre 2026.

## Archive de la reprise du 14 décembre

**État : NON TERMINÉ — NO-GO LIVE.** Cette note concerne exclusivement le dépôt privé `takatakca/SEDITION`, socle parallèle de support technique.

## Frontière produit / dépôt

- Le dépôt privé `takatakca/SEDITION` contient un socle Node.js 22 conçu pour un hébergement dédié Coolify avec PostgreSQL.
- Le produit public SEDITION MUSIC/BANDIDO est distinct : dépôt `takatakca/seditionstyleca`, publication Lovable/Supabase et domaine `https://seditionstyle.ca`.
- Ne pas déployer le dépôt privé sur `seditionstyle.ca`, remplacer le produit Lovable ou lancer une migration de ce produit depuis le dépôt privé. Aucun domaine de production n'est attribué ici.

## État GitHub vérifié

- `main` : `f44ecd2a76a0b3fa8ddc938cbcb3bc46f0a89201`.
- PR #1 « Finalize SEDITION deployable Coolify/PostgreSQL foundation » : fusionnée; merge commit `bc47d79af04834ecf0a90902521e1bb3be39be76`.
- Aucune PR ouverte ni issue ouverte trouvée dans ce dépôt au contrôle de reprise.
- La branche `feat/independent-site-foundation` était cinq commits derrière `main`, sans commits propres en avance. Elle a été avancée en fast-forward non forcé jusqu'à `f44ecd2a`, puis a reçu le durcissement de tests et les notes de reprise.
- CI main #65, run `49012564876` : SUCCESS 3/3 (container, browser, postgres). Le container a été construit et son smoke local a contrôlé liveness, SHA de release et readiness fermée sans DB. Chromium et les tests serveur/registre/handler ont réussi. Les tests d'intégration PostgreSQL 16 sur base jetable ont réussi.
- Commit de tests `07546b250b7d1e3c85398df592167138f7d9811d` : ajoute un test de readiness en erreur DB sans fuite d'exception (503, no-store, nosniff) et un test des méthodes POST refusées (health 405, privacy 404). Son run Actions #69 `49297169279` était QUEUED au dernier contrôle; résultat non encore certifié.
- Le WORKLOG a été actualisé sur la branche avec la même distinction de cible, les preuves et les blocages.

## Architecture et limites techniques

- `server/app.mjs` expose seulement la landing et `GET/HEAD /health/live`, `/health/ready`, `/health/version`; les routes Loi 25 ne sont pas montées.
- Sans `DATABASE_URL`, readiness doit rester HTTP 503 / `database:not_configured`. Une réponse 200 exige une vraie connexion PostgreSQL et `SELECT 1`.
- Les modules registre, handler, migrations et outbox sont des composants candidats non activés. Le code public n'expose aucun endpoint de droits; aucun SMTP ni scheduler n'est configuré.
- La CI et les tests PostgreSQL jetables ne constituent pas une migration, une base réelle, une recette authentifiée ni une preuve LIVE.

## Blocage exact de production

Aucune ressource Coolify dédiée au dépôt privé, aucun PostgreSQL de production et aucun domaine public pour cette fondation n'ont été identifiés avec les accès disponibles dans cette reprise. En conséquence, aucun endpoint de production sûr n'est connu pour effectuer une vérification HTTP directe; le SHA LIVE et la readiness LIVE restent NON VÉRIFIÉS. Le domaine `seditionstyle.ca` appartient au produit distinct et ne doit pas être utilisé comme substitut.

## Actions requises hors périmètre autonome

1. L'opérateur doit identifier ou créer la ressource Coolify dédiée et son PostgreSQL, puis configurer `DATABASE_URL` et `SOURCE_COMMIT` dans le coffre sécurisé. Aucune valeur secrète ne doit être transmise au chat.
2. Le propriétaire doit confirmer explicitement tout domaine et tout routage avant modification.
3. Le contrat d'identité inter-app TAKATAK et un environnement de staging autorisé doivent être fournis avant tout branchement Auth.
4. Le canal officiel Loi 25, la rétention/purge, les traitements et la validation juridique doivent être confirmés avant d'exposer les demandes de droits.
5. Un fournisseur et une configuration SMTP sandbox approuvés, avec idempotence et scheduler, sont requis avant d'activer l'outbox.
6. Les catégories, l'offre et le territoire BANDIDO doivent être confirmés avant d'afficher des offres ou de promettre des parcours commerciaux.

## Sécurité et opérations

Aucun secret lu, demandé, modifié ou copié; aucune migration de production; aucun déploiement; aucune modification DNS; aucune fusion; aucun achat, paiement, courriel ou envoi externe; aucun reset, déconnexion ou changement de compte.

**Conclusion :** socle technique et CI vérifiés, tests supplémentaires en attente de CI #69, mais aucune preuve de déploiement ni de readiness en production. Maintenir **NO-GO LIVE** jusqu'à la provision Coolify/PostgreSQL, aux décisions propriétaires et à une vérification publique du SHA et des parcours.
