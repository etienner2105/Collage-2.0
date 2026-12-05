# DL 2027

Application de gestion des panneaux d'affichage libre de Nouvelle Énergie : collages, nombre d'affiches, constats (conforme, à contrôler, décollé, recouvert par un parti), historique signé par prénom, tableau de bord avec statistiques par jour (aujourd'hui, hier, 7 jours, total), carte des panneaux et tournée avec lien Google Maps.

Toute modification est enregistrée en ligne et apparaît en direct sur tous les appareils de l'équipe. L'accès est protégé par un code d'équipe commun, sans comptes individuels. Sans réseau, les modifications sont gardées sur l'appareil et partent dès le retour de la connexion.

## Mise en route (une seule fois)

1. **Projet.** Sur supabase.com, crée un compte gratuit puis un projet (région en Europe).
2. **Inscriptions.** Authentication > Sign In / Providers : dans Email, désactive « Allow new users to sign up » et « Confirm email ». Laisse « Allow anonymous sign-ins » désactivé.
3. **Compte de l'équipe.** Authentication > Users > Add user > Create new user. Saisis exactement l'adresse `equipe@exemple.fr` (fictive, elle ne reçoit rien ; si tu en choisis une autre, change-la aussi dans `config.js` et dans `supabase/schema.sql`) et, comme mot de passe, le **code d'équipe** que vous choisissez (8 caractères ou plus). Coche « Auto Confirm User ».
4. **Base.** SQL Editor > New query : colle le contenu de `supabase/schema.sql`, puis Run.
5. **Relier le site.** Project Settings > API : recopie « Project URL » et la clé « anon public » dans `config.js`, avec l'adresse e-mail du compte équipe dans `TEAM_EMAIL`.
6. **Publier.** Settings > Pages du dépôt : branche `main`, dossier `/`.

Chaque personne ouvre le site, saisit le code d'équipe une fois sur son appareil, puis indique son prénom. Le prénom signe ses saisies dans l'historique.

## Actualités et documentation

- **Documentation** : les fiches sont dans `documentation.js`. Chaque chiffre y porte sa source et sa date. Pour ajouter ou corriger une fiche, modifie ce fichier.
- **Actualités** : le workflow `.github/workflows/actualites.yml` lit toutes les 3 heures des flux RSS publics (Google Actualités, grands médias, site de Nouvelle Énergie) avec `scripts/fetch-news.mjs`. Il ne garde que les articles qui citent David Lisnard, avec leur vraie date, leur source et leur lien. Le résultat est publié sur la branche `data` (`actualites.json`) et lu par l'application. Le fichier `actualites.json` de la branche principale ne sert que de repli.
- Premier lancement : onglet Actions du dépôt, « Actualités DL 2027 », bouton « Run workflow ».

## Installer comme une application

- iPhone (Safari) : Partager, puis « Sur l'écran d'accueil ».
- Android (Chrome) : menu, puis « Installer l'application ».
- Ordinateur (Chrome ou Edge) : icône d'installation dans la barre d'adresse.

## Sécurité

- Sans le code d'équipe, personne ne lit ni n'écrit les données.
- L'historique ne peut ni être modifié ni effacé.
- La clé `anon` de `config.js` est publique par conception. Ne mets jamais la clé `service_role` dans ce dépôt.
- Pour changer le code : Authentication > Users, modifie le mot de passe du compte équipe. Les appareils déjà connectés le restent jusqu'à leur déconnexion.

## Notifications d'actualités

- Le robot GitHub (toutes les 3 h) marque chaque article avec `firstSeen` (première détection) et `notifiable` (publié dans les 48 h avant cette détection). Un vieil article redécouvert n'est jamais notifié, et le tout premier passage ne notifie rien.
- Dans l'application, la cloche liste les articles `notifiable`. L'état « lu » est enregistré par prénom dans la table `reglages` (ligne `notif-<prénom>`) et se synchronise entre appareils. Aucune table nouvelle n'est nécessaire.
- Notifications push (application fermée) : ajouter dans GitHub > Settings > Secrets and variables > Actions les secrets `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `VAPID_PRIVATE_KEY` (la clé publique est dans `config.js`). Puis, sur chaque appareil, cloche > « Activer les alertes ». Sur iPhone, installer d'abord l'application sur l'écran d'accueil (iOS 16.4 ou plus).
- Événements du tableau de bord : saisis par l'équipe (lignes `evt-…` de `reglages`).

## Archives, fiches d'actualité, graphique

- Le robot déplace automatiquement vers `archives.json` (branche `data`) les actualités de plus de 30 jours. Rien n'est jamais supprimé. On peut aussi archiver ou restaurer une actualité à la main depuis sa fiche (ligne `news-archive` de `reglages`).
- Chaque actualité s'ouvre dans une fiche : titre, date, source, image si disponible, résumé fourni par la source, nature de l'information (déclaration, information de presse, contexte politique, publication officielle) et lien vers l'article original. Les flux ne contiennent pas le texte complet : il n'est jamais inventé.
- Le graphique des affiches collées n'utilise que les collages saisis (7, 14, 30 jours ou période personnalisée, total sur la période, détail d'un jour au toucher).

## Assistant IA

L'assistant appelle une fonction serveur Supabase (`supabase/functions/assistant`). La clé de l'API d'IA reste côté serveur (secret Supabase), jamais dans le navigateur. Tant que la fonction n'est pas déployée, la rubrique affiche « Assistant non connecté » : aucune réponse n'est simulée.

Mise en route :
1. Dans GitHub (Settings, Secrets and variables, Actions), ajouter `SUPABASE_ACCESS_TOKEN` (jeton personnel Supabase), `SUPABASE_PROJECT_REF` (identifiant du projet, la partie avant `.supabase.co`) et `ANTHROPIC_API_KEY`.
2. Onglet Actions, lancer « Déployer l'assistant IA ».

Garde-fous : réservé aux utilisateurs connectés, 40 questions par jour pour toute l'équipe (`ASSISTANT_DAILY_LIMIT`), réponses limitées à 1 200 jetons, 3 recherches web au plus par question, historique et contexte plafonnés. Les réponses citent leurs sources (actualités et fiches de l'application, pages web consultées) et distinguent faits, déclarations et analyses.

## Cockpit 27 (présidentielle 2027)

Rubrique complémentaire (menu « Présidentielle ») : compte à rebours, sondages, frise chronologique, déclarations publiques, statistiques électorales, carte de France. Chaque module a sa page de détail, ses filtres (date, institut, scénario, période) et des graphiques dont les valeurs se consultent au toucher ou au survol.

Règles : chaque donnée affiche sa source ; sondage, estimation et résultat officiel portent un badge distinct ; une donnée absente ou non vérifiée est affichée « indisponible », jamais complétée de mémoire. Pas de bloc « Actualités du jour ».

- **Déjà dans l'application (vérifié, source citée)** : dates du scrutin (18 avril et 2 mai 2027, service-public.gouv.fr), un sondage Ifop pour LCI (sans ses valeurs), résultats nationaux 2022 et 2017 partiels.
- **Données automatiques** : le workflow « Cockpit 27 » (toutes les 6 h, ou à la main dans l'onglet Actions) exécute `scripts/fetch-cockpit.mjs` : sondages (page Wikipédia de liste, à vérifier auprès de l'institut), résultats départementaux 2022 du ministère de l'Intérieur (data.gouv.fr, refusés s'ils ne correspondent pas aux résultats nationaux) et fond de carte. Le résultat est publié sur la branche `data` (`cockpit-auto.json`, `cockpit-geo.json`). Si une source échoue, l'ancien fichier est conservé. Le bloc « État des sources » de la rubrique montre ce qui a marché.
- **Déclarations** : reprises de la veille d'actualités (catégorie « Interviews et déclarations »), avec leur source.
- Le bouton « Actualiser » recharge les données publiées.
