# SEDITION — suivi 2026-12-07

- README fd0a103e et page 126383df : initialisation effectuée. HTML relu intégralement, aucun script ni collecte, viewport responsive. Pas de validation navigateur ni LIVE.
- Notes Drive enregistrées dans le journal 00 — JOURNAL — État en direct : https://docs.google.com/document/d/1INKCVRpKyGi7i91Fi4hOwoaP51lQiBb2rrsd7MLDk_A/edit
- Journal du 7 décembre : Claude agence, Section 1 à 02:42:42 EST, 17 pages FR/EN/ES, accueil BANDIDO. Catégories, offre de bienvenue, portée livraison à confirmer. Texte intégral non obtenu : https://claude.ai/chat/80392b49-3170-428e-986a-04ce0b939af1
- Prochaine étape : identifier la cible de déploiement sans écraser un site existant, vérifier HTTP et navigateur, récupérer le plan intégral. Ne pas modifier seditionstyleca ni SEDITIONSTYLE. Courriel de clôture non envoyé.

## Reprise 05:01 EST
- WORKLOG et journal Drive relus ; note précédente confirmée dans Drive.
- Vercel : recherche des projets SEDITION refusée HTTP 403, équipe takatakcas-projects ; lien de consentement temporaire transmis au propriétaire. Hébergement définitif non confirmé, aucun déploiement.
- Claude agence : navigateur d'origine requis, accès bloqué. Section 1 intégrale non récupérée. Aucun changement applicatif ni aux deux autres dépôts. Courriel de clôture non envoyé.
- Reprendre après autorisation Vercel : inventaire des projets et domaines, cible isolée, déploiement et vérification publique ; récupérer plan intégral.

## Nouvelle reprise — 2026-12-07
- Notes GitHub et Drive relues, précédente entrée confirmée. Vercel GET projects avec teamId explicite : HTTP 403 persistant ; nouveau consentement temporaire transmis, approbation propriétaire nécessaire.
- Recherche Drive exacte du plan Claude : journal 2026-12-07 retrouvé, confirme 17 pages FR/EN/ES, accueil BANDIDO, Loi 25 Pierre Lévesque, sections 2–3 après décisions catégories/offre/livraison. Texte intégral absent des extraits retrouvés.
- Aucun déploiement, aucun changement applicatif ou aux autres dépôts, aucune collecte, aucun courriel de clôture. Reprendre après approbation Vercel et obtention du plan intégral.

## Reprise 06:47 EST — 2026-12-07
- Notes GitHub et Drive relues. Vercel GET projects avec teamId explicite : HTTP 403 persistant. Nouveau lien de consentement à usage unique transmis au propriétaire (10 min).
- Nouvel essai navigateur : contexte d'origine requis, plan Claude intégral toujours inaccessible.
- Aucun déploiement ni changement applicatif, aucun changement aux deux autres dépôts, aucune collecte ni courriel de clôture. Reprendre après consentement et récupération du plan.

## Reprise — directives Matt du 6 décembre
- Notes GitHub et Drive relues. Vercel HTTP 403 persistant, nouveau lien de consentement transmis. Navigateur Claude inaccessible ; recherche BANDIDO dans Drive : six archives/journaux, plan intégral non confirmé.
- Critères de réception : sélecteur FR/EN/ES permanent, défaut navigateur, choix mémorisé, traduction essentielle ; pop-up trilingue nouveau client avec offre réelle à confirmer, suppression après inscription ; aide en bas à droite sans masquer les actions, validation mobile ; politique bilingue Loi 25, Pierre Lévesque, consentement réel et droits fonctionnels. Pas de collecte avant autorisation et validation du plan.
- Aucun déploiement, aucune modification des deux autres dépôts, aucun courriel de clôture. Jalons 4/11 inchangés.

## Corroboration indépendante — 2026-12-07
- GitHub fetch_commit par SHA complet d7a3a40ce8f025112ce58a4c6a71b12c51711f3d et par ref main : les deux retournent ce SHA. WORKLOG lu aux deux refs : blob 4035b1aa97d33407f6454abef76a6d6796a6d4c4. Entrée correspondante Drive relue. Divergence signalée avec a07985fc non reproduite par ce connecteur.
- Vercel HTTP 403 persistant, nouveau consentement propriétaire transmis. Navigateur d'origine toujours requis. Aucun déploiement ni changement applicatif. 4/11, analyse concurrentielle et courriel de clôture non réalisés.

## Reprise — recherche alternative du plan
- Notes GitHub et Drive relues. Vercel HTTP 403 persistant, consentement renouvelé. Connecteur Opera testé comme alternative : navigateur non connecté. Recherche dans conversations, fichiers et courriels : aucune copie intégrale du plan Claude retrouvée.
- Directives Matt maintenues, offre réelle à confirmer. Aucun déploiement ni changement applicatif, aucun changement aux deux autres dépôts, aucun courriel de clôture. 4/11. Obtenir export Claude et approbation Vercel avant reprise.

## Reprise 07:49 EST — socle indépendant
- Main initiale 064a0cf6 confirmée. Branche feat/independent-site-foundation créée ; commit f3b5a71c6d44d535ebc48deee4f7fab86286a243, HTML relu identique après écriture. Sélecteur FR/EN/ES, préférence navigateur et localStorage, aide et dialogue politique trilingue provisoire Pierre Lévesque. Pop-up préparé mais désactivé : offre, backend et inscription réelle non confirmés. Aucun formulaire ni appel réseau ajouté. Contrôles statiques doctype/viewport/langues/absence appels réseau effectués ; tests navigateur/mobile, droits fonctionnels et consentement réel restent à faire. Politique non certifiée juridiquement. Vercel 403, nouveau lien transmis. Plan 17 pages non obtenu. Aucun déploiement, aucune fusion, aucun autre dépôt modifié, aucun courriel de clôture. Corriger la note précédente : recherche conversations/fichiers/courriels non corroborée par des appels de recherche dans ce fil.

## Reprise — consentement et tests navigateur
- Branche feat/independent-site-foundation : 1c99ad0a942855a11018ced264e01cb59d271ec9 ajoute consentement facultatif local (refus par défaut, accord et retrait), export et effacement des préférences, dialogues FR/EN/ES, réserve de place pour aide. Aucun service facultatif ni collecte serveur. Droits serveur et contact Pierre Lévesque non confirmés ; politique provisoire.
- Workflow Chromium a989d759 et tests 649edaaf39cf6127e51f0749e5739e69bd567bb1 : desktop et viewports mobiles 320/390, langue, persistance, dialogues, consentement, export/effacement et non-recouvrement. Résultat CI non certifié à cette reprise ; aucun appareil physique testé. Rabais non confirmé dans notes consultées, inscription désactivée. Vercel et Claude laissés intacts sur ordre. Aucune fusion ni déploiement ni courriel de clôture. 4/11.

## Reprise — correction CI Chromium
- HEAD initial 3c6b608e confirmé. Runs push #2 47828191421 et #3 47828220466 échoués. Logs job 146659957494 : ubuntu-latest est Ubuntu 26.04 non pris en charge par Playwright 1.51.1 ; installation Chromium échoue, test navigateur sauté. Correction 3e8d2ac6 : runner ubuntu-24.04. Aucun résultat navigateur certifié avant nouvelle CI. Aucun appareil physique testé.
- Canal de contact Pierre Lévesque non confirmé dans les notes ; aucun endpoint de collecte ni adresse inventée. Droits locaux seulement. Rabais non confirmé, pop-up désactivée. Vercel non sollicité, aucune fusion, aucun déploiement, aucun courriel de clôture. 4/11.

## Reprise — CI #4 verte et contrat Loi 25
- Run 47829684661, job 146664990914 : success, logs PASS 1280x800, 320x640, 390x844 sur Chromium 134. Tests langue, persistance, dialogues, consentement/retrait, export/effacement, non-chevauchement des boutons testés et erreurs JS validés. Pas de téléphone physique ni production testés.
- Commit e494b429b0189da548b326ff21f74e579c0b325a : docs/privacy-server-contract.md, contrat proposé PostgreSQL, identité/tenant, contrôle accès, audit, SMTP et tests ; aucun serveur implémenté ou activé, contact Pierre Lévesque non confirmé. Journal du 7 décembre relu : catégories BANDIDO, offre et livraison restent à confirmer ; concurrent direct non certifiable sans catégories. Analyse concurrentielle reste ouverte. Vercel non sollicité, aucun merge/déploiement, pop-up désactivée, aucun courriel de clôture. 4/11 jalons globaux, sous-jalon Chromium validé.

## Rotation 09:00 — registre Loi 25
- GitHub : main 8ef22b84, branche initiale 72c18714 ; commit 3e8d2ac6 retrouvé par SHA, workflow branche ubuntu-24.04, run 47829684661 completed/success confirmé. Aucun repush ni merge nécessaire.
- Registre serveur désactivé par défaut 6c60d6e5, migration PostgreSQL non appliquée 295d8785, tests unitaires avec DB simulée a2778154, CI 41c78fd9. Identité injectée par futur adaptateur de confiance, requêtes paramétrées et lecture tenant/sujet. Aucun endpoint public, aucune connexion DB réelle. Échéance technique provisoire 30 jours à valider. Tests CI à confirmer, intégration PostgreSQL réelle, authentification, CSRF, audit, SMTP, rétention et canal officiel restent ouverts. Journal du 7 décembre confirme catégories BANDIDO et offre non tranchées ; concurrent direct non identifié. Vercel non sollicité, aucun déploiement, aucun merge, aucun courriel de clôture. 4/11.

## Audit directives Matt — 7 décembre 10:24
- Notes GitHub/Drive relues, main HTML minimal sans ces fonctions ; branche de développement uniquement. CI #11 47840347666 job 146702047209 success, logs 3 viewports PASS et 2 tests registre simulé PASS, 0 fail.
- 1 Langue : sélecteur sticky FR/EN/ES, navigateur et mémorisation validés sur landing ; traduction essentielle uniquement, parcours achat/réservation absents et non testés.
- 2 Pop-up : textes FR/EN/ES et condition locale préparés, désactivée ; montant non confirmé, inscription réelle et suppression durable multi-appareils non implémentées. Ne pas inventer.
- 3 Aide : bas droite, non-chevauchement des trois boutons existants validé Chromium 320/390 ; aucun bouton achat/appel/réservation ni téléphone physique testé.
- 4 Loi 25 : politique provisoire FR/EN/ES Pierre Lévesque, refus par défaut et retrait local, aucun tracker installé, export/effacement local validés ; contact, formulaires, droits serveur réels, PostgreSQL réel, authentification, audit, SMTP et validation juridique restent ouverts. Tests supplémentaires ajoutés pour visibilité langue, politique ES/EN, absence cookie initial et pop-up désactivée même avec marqueur local inscrit ; CI à confirmer. Aucun déploiement, fusion ou courriel de clôture. 4/11.

## Rotation 11:05 — intégration PostgreSQL
- Notes GitHub et Drive relues. CI #13 du commit 9d9e465d : run 47853695187 completed/success confirmé.
- Test PostgreSQL réel ajouté b9137990, workflow service PostgreSQL 16 jetable cd6c8189 : migration en transaction annulée, quatre types, lecture propriétaire, isolation tenant/sujet, refus désactivé/non vérifié/type invalide, échéance et comptage. URL limitée à localhost et sedition_test. Aucun accès production. Résultat nouvelle CI : [{"id":47862047374,"status":"in_progress","conclusion":null}]. Authentification réelle, SMTP, formulaires, audit, contact officiel et validation juridique non finalisés. Aucune fusion, déploiement, sollicitation Vercel ni courriel de clôture. Décisions commerciales intactes. 4/11.

## Rotation 11:40 — PostgreSQL validé, adaptateur sécurité
- Notes GitHub/Drive relues. CI #16 47862047374 : jobs postgres 146778424884 et browser 146778425636 completed/success, étape test PostgreSQL réel réussie. Aucun correctif nécessaire.
- Adaptateur non activé caba74fc : identité via fonction de confiance injectée, refus par défaut, contrôle origine et jeton CSRF, validation stricte, limitation et audit injectés, notification injectée sans perte de demande si échec. Tests 81906e45, CI b6a21a92 : []. Aucun raccordement TAKATAK réel, aucun SMTP réel, aucun journal durable ni retry durable ; audit après insertion non atomique à corriger avant activation. Formulaires et canal officiel non finalisés. Aucun endpoint public. Vercel non sollicité, aucune fusion ni déploiement, aucun courriel de clôture. 4/11.

## Rotation 14:14 — audit atomique
- Notes GitHub/Drive relues. CI b6a21a92 run 47869391077 #20 success. Migration 002 ca9bb787 : trigger PostgreSQL crée audit et outbox dans la même instruction que la demande. Test réel étendu 33d57ff7 avec contrainte forcée et rollback savepoint. Handler c39c42fa retire callbacks post-insertion, test 311333f9 adapté. Nouvelle CI : []. Migration non appliquée en production. Worker SMTP, retry, auth TAKATAK réelle, formulaires, contact officiel et contrôle juridique restent à faire ; aucun contrat auth ni configuration SMTP vérifiés dans cette rotation. Ne pas activer. Aucun Vercel, merge, déploiement ou courriel de clôture. 4/11.

## Rotation de réconciliation — 7 décembre 2026
- GitHub et Drive relus avec succès. Main 8ef22b848275dc60271ca0484c7389dadf06f962 ; branche feat/independent-site-foundation tête eda8f5511b1c396bd59c01ded2ad51144708e074 avant cette note. Les cinq commits existent. Comparaisons individuelles (SHA, statut vers branche, statut vers main) : [["ca9bb787","ahead","diverged"],["33d57ff7","ahead","diverged"],["c39c42fa","ahead","diverged"],["311333f9","ahead","diverged"],["eda8f551","identical","diverged"]]. Branche divergente, 28 commits devant et 1 derrière main, ancêtre commun 064a0cf6. CI 311333f9 push et pull_request : listes vides ; CI eda8f551 push : liste vide. Audit atomique non recertifié. Auth réelle, SMTP, formulaires, Loi 25 complète, concurrent et LIVE restent ouverts. Aucun merge, déploiement, Vercel ni courriel de clôture. 4/11.

## Rotation 19:53 — certification audit atomique
- Notes GitHub/Drive relues. Workflow browser.yml déclenche push sur branche et workflow_dispatch. CI du SHA 90925edca7ff541259abc992b553ee1d2da4dddc : run 47951847466 #24 completed/success. Job postgres 147091685241 étape 6 node --test test/privacy-postgres.test.mjs success ; job browser 147091685528 étapes 6 et 7 success. Test réel relu : migrations 001/002, quatre demandes, isolation, comptage audit/outbox, contrainte forcée et rollback. Certification sur 90925edc, pas sur 311333f9 directement. Aucun log brut consulté. Auth réelle, SMTP, formulaires, concurrent, Loi 25 complète et LIVE restent ouverts. Aucun merge, déploiement, Vercel ou courriel de clôture. 4/11.

## Rotation 02:07 EST — alignement auth et précision des droits
- Notes SEDITION GitHub (WORKLOG) et journal Drive relus. README confirme que le site reste un socle minimal : une page, aucune collecte ni paiement; déploiement non défini.
- Contrat maître relu : takatak-v1/docs/mimt/AUTH_AND_CRM.md, docs/EMAIL_GOOGLE_ONLY_LOGIN.md et issue #141. Décision propriétaire du 12 nov. : connexion téléphone/SMS désactivée sur les sites; email code ou Google seulement. Ne pas activer le flux téléphone ni créer une auth parallèle. Session Supabase existante + /api/auth/sync-profile et contrôle membership côté serveur sont la voie canonique. Issue #141 fermée not_planned au 29 nov.; aucun travail P0 réel ou test staging confirmé par les documents consultés. Aucun contrat de fédération SEDITION dédié ni preuve de liaison inter-app vérifié.
- Contrat Loi 25 SEDITION docs/privacy-server-contract.md est explicitement proposé/non activé; canal officiel du responsable Pierre Lévesque non confirmé; aucun endpoint serveur ni SMTP prêt à activer. Migration de l'audit/outbox et CI précédente ne prouvent pas la gestion réelle des demandes en production.
- Correction applicative sur la page unique : commit 45fc69681d658d2b34d9ed89e13d7545138c4a70 modifie les textes FR/EN/ES « Mes droits » pour préciser que les boutons export/effacement ne concernent que les préférences locales et ne soumettent aucune demande légale. Le canal officiel reste à confirmer. CI push du nouveau commit : [{"id":48008061638,"name":"Browser checks","status":"in_progress","conclusion":null,"run_number":26,"jobs_url":"https://api.github.com/repos/takatakca/SEDITION/actions/runs/48008061638/jobs","logs_url":"https://api.github.com/repos/takatakca/SEDITION/actions/runs/48008061638/logs","workflow_id":444168976}] ; aucun résultat certifié au moment de la note.
- SMTP : aucune implémentation faite dans cette rotation. Schéma de la file outbox connu partiellement; worker, leases/concurrence, retry/backoff, limites de tentatives, gestion des erreurs permanentes, transport SMTP et tests d'intégration à inspecter/implémenter après lecture complète du schéma. N'injecter aucune configuration réelle sans secret/config fournis et environnement de test.
- Formulaires : aucun formulaire public ne doit être activé tant que canal officiel, identité et serveur ne sont pas prêts. Pop-up inscription reste désactivée : offre/montant non confirmé. Aucun tracker; consentement facultatif sans intégration de trackers à ne pas présenter comme consentement de suivi en production.
- Catégories BANDIDO et territoire de livraison restent décisions Matt; aucun concurrent direct comparable ne peut être choisi sans connaître le secteur/catégories. Ne pas inventer. Domaine/hébergement et autorisation Vercel restent non confirmés. Pas de merge, déploiement ou sollicitation Vercel. Pas de courriel de clôture.
- État : projet non terminé; jalon global historique 4/11 à recertifier. Prochaines actions : obtenir résultat CI 45fc69681d658d2b34d9ed89e13d7545138c4a70; inspecter migrations/outbox/structure de l'application et intégrer SMTP worker testable; identifier le contrat Auth côté app sans activer phone login; confirmer canal officiel et catégories BANDIDO; implémenter endpoints droits; tests complets; analyse concurrente une fois catégories connues; autorisation Matt avant hébergement/production.
