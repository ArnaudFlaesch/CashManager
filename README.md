# CashManager

[![Node.js CI](https://github.com/ArnaudFlaesch/CashManager/actions/workflows/ci.yml/badge.svg)](https://github.com/ArnaudFlaesch/CashManager/actions/workflows/ci.yml)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=ArnaudFlaesch_CashManager&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=ArnaudFlaesch_CashManager)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=ArnaudFlaesch_CashManager&metric=coverage)](https://sonarcloud.io/summary/new_code?id=ArnaudFlaesch_CashManager)
[![Code Smells](https://sonarcloud.io/api/project_badges/measure?project=ArnaudFlaesch_CashManager&metric=code_smells)](https://sonarcloud.io/summary/new_code?id=ArnaudFlaesch_CashManager)
[![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=ArnaudFlaesch_CashManager&metric=security_rating)](https://sonarcloud.io/summary/new_code?id=ArnaudFlaesch_CashManager)
[![codecov](https://codecov.io/gh/ArnaudFlaesch/CashManager/branch/main/graph/badge.svg)](https://codecov.io/gh/ArnaudFlaesch/CashManager)
[![Codacy Badge](https://app.codacy.com/project/badge/Grade/18204cf77151446889b30a2c21c49d52)](https://app.codacy.com/gh/ArnaudFlaesch/CashManager/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_grade)
[![Codacy Badge](https://app.codacy.com/project/badge/Coverage/18204cf77151446889b30a2c21c49d52)](https://app.codacy.com/gh/ArnaudFlaesch/CashManager/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_coverage)
[![Known Vulnerabilities](https://snyk.io/test/github/ArnaudFlaesch/CashManager/badge.svg)](https://snyk.io/test/github/ArnaudFlaesch/CashManager)
[![Cypress.io](https://img.shields.io/badge/tested%20with-Cypress-04C38E.svg)](https://www.cypress.io/)

## Description

L'application permet à un utilisateur de suivre et d'analyser ses dépenses. Il
peut créer des étiquettes (courses, restaurant, ...), saisir ses dépenses en les
associant à une étiquette, puis les consulter :

- mois par mois, avec la liste des dépenses, leur total et leur répartition par
  étiquette ;
- sous forme de graphique montrant le total des dépenses de chaque mois et leur
  moyenne, pour l'ensemble des étiquettes ou pour une seule.

La configuration de l'utilisateur peut être exportée puis réimportée depuis le
menu utilisateur.

Le projet est déployé via Github Pages et accessible à cette adresse :
<https://arnaudflaesch.github.io/CashManager/>.

## Identité visuelle

CashManager partage sa mise en page avec
[Dash](https://github.com/ArnaudFlaesch/Dash-Web) : la barre du haut (hauteur,
logo, nom de l'application, boutons) est identique dans les deux applications.
Chacune garde toutefois sa propre identité.

- **Couleurs** : une palette Material 3 générée à partir d'un or ambré
  (`#c8902a`), avec des neutres gris chaud, dans
  **src/styles/\_theme-colors.scss**. Toutes les couleurs de l'application
  (fonds, textes, bordures, accent) et celles des composants Material en sont
  tirées, en thème clair comme en thème sombre
  (**src/styles/\_variables.scss**). Les couleurs des graphiques sont définies
  dans **src/app/shared/chart-options.ts** : chaque étiquette garde la même
  couleur d'un graphique à l'autre, et la série est vérifiée pour les
  daltonismes.
- **Polices** : Nunito Sans pour le texte, Nunito pour les titres et les
  montants.
- **Style** : des cartes sans bordure aux coins arrondis, des onglets en forme
  de pilules et le total du mois affiché comme le solde d'une carte bancaire.
- **Icônes** : une tirelire blanche sur une tuile dorée (`#9f6d00`), pour le
  logo, le favicon et les icônes de la PWA (**public**).

Pour changer de couleur, il suffit de générer une nouvelle palette :

```bash
ng generate @angular/material:theme-color \
  --primary-color="#c8902a" \
  --neutral-color="#7c7a76" \
  --neutral-variant-color="#7e7a73" \
  --directory=src/styles/
```

puis d'adapter le fichier généré aux règles de Stylelint (noms des variables
`$generated-palettes` et `$shared-palettes`, couleurs hexadécimales courtes).

## Organisation du code

### Styles

Les styles sont organisés de la même façon que ceux de
[Dash](https://github.com/ArnaudFlaesch/Dash-Web), dans **src/styles** :

- **\_mixins.scss**, **\_base.scss** et **\_layout.scss** sont identiques dans
  les deux applications : le mixin `themed` qui décline une règle en thème clair
  et en thème sombre, les points de rupture, les styles par défaut des éléments
  et les classes utilitaires de mise en page (`row`, `column`, `items-center`,
  `gap-sm`, ...). Une modification de l'un de ces fichiers doit être reportée
  dans l'autre application.
- **\_variables.scss** porte l'identité de l'application : polices, palettes,
  rayons des coins, espacements et couleurs des thèmes clair et sombre. Les deux
  applications utilisent les mêmes noms de variables (`$space-sm`, `$radius-lg`,
  `$color-accent`, ...) avec leurs propres valeurs.
- **\_components.scss** contient les éléments propres à l'application (cartes
  sans bordure, titres de carte, messages des listes vides).

Les couleurs du thème et les styles de l'élément d'un composant sont dans un
fichier `_<composant>-theme.scss` à côté du composant, importé par
**src/styles.scss**. Le fichier `<composant>.scss` du composant ne contient que
sa mise en page.

### Composants et services

Le code suit la même répartition que celui de Dash :

- les classes **XxxApi** (fichiers **xxx-api.ts**) appellent le backend, une
  méthode par requête, sans état ;
- les classes **XxxService** (fichiers **xxx-service.ts**) portent les données
  d'une fonctionnalité, leur chargement, leurs modifications et la gestion de
  leurs erreurs (`ExpenseService`, `LabelService`, `NotificationService`, ...).
  Un service lié à un écran est fourni par le composant qui l'utilise
  (`providers`), si bien que ses données disparaissent avec lui, par exemple à
  la déconnexion ;
- les composants se limitent à l'affichage et aux interactions de
  l'utilisateur : modales, navigation, formulaires.

Une modification que le composant doit suivre (réinitialiser un formulaire,
fermer une modale, ...) renvoie une `Promise<boolean>`, construite avec la
fonction `settleRequest` (**src/app/shared/http/settle-request.ts**, identique
dans les deux applications).

### Chargement à la demande

La page d'accueil est chargée à la demande (`loadChildren` dans
**src/app/app.routes.ts**). Ses routes, dans
**src/app/features/home/home.routes.ts**, fournissent la configuration de
Chart.js, où seuls les graphiques utilisés sont enregistrés, qui reste ainsi
hors du bundle initial. Une bibliothèque utilisée par un seul écran est fournie
par les routes de cet écran plutôt que dans **src/app/app.config.ts**.

### Imports et tests

Les imports passent de préférence par les alias de **tsconfig.json** (`@core`,
`@features`, `@shared`, `@testing`, `@environments`, ...) plutôt que par des
chemins relatifs, sauf pour un fichier du même dossier (`./`).

Les specs des classes **XxxApi** vérifient les requêtes envoyées au backend.
Celles des classes **XxxService** passent par le `HttpTestingController`
d'Angular et testent les données et les erreurs sans afficher de composant.

Les fonctions communes aux specs (fournisseurs de test, recherche d'éléments du
DOM, résultat des modales) sont dans **src/testing**, importées avec l'alias
`@testing`, comme dans Dash. Les ressources (`rxResource`) ne reçoivent une
réponse simulée qu'après la tâche en cours : les specs l'attendent avec
`nextMacrotask()` (**src/testing/next-macrotask.ts**).

## Démarrage

Installation des dépendances :

```bash
npm install
```

Démarrage de l'application :

```bash
npm start
```

L'application est ensuite accessible à l'adresse <http://localhost:4200>.

### Backend

Il est nécessaire d'exécuter le backend et sa base de données pour que
l'application fonctionne. Les sources et le README sont accessibles ici :
<https://github.com/ArnaudFlaesch/Dash-WebServices>.

Pour lancer le frontend sans avoir à utiliser le backend en local, il est
possible d'exécuter la commande :

```bash
npm run start:dev
```

Cette commande va permettre de se connecter directement au backend déployé sur
Google Cloud Run.

Sinon, il est possible de récupérer le backend via Docker en commençant par sa
base de données :

```bash
docker pull postgres:18.6-alpine3.24
docker run -p 5432:5432 -d -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=dash postgres:18.6-alpine3.24
```

et son image Docker :

```bash
docker pull ghcr.io/arnaudflaesch/dash-webservices:latest
```

puis de l'exécuter via la commande :

```bash
docker run -p 8080:8080 -d \
  -e POSTGRES_PASSWORD=postgres \
  -e OPENWEATHERMAP_KEY=${OPENWEATHERMAP_KEY} \
  -e STRAVA_CLIENT_ID=${STRAVA_CLIENT_ID} \
  -e STRAVA_CLIENT_SECRET=${STRAVA_CLIENT_SECRET} \
  -e STEAM_API_KEY=${STEAM_API_KEY} \
  -e AIRPARIF_API_TOKEN=${AIRPARIF_API_TOKEN} \
  ghcr.io/arnaudflaesch/dash-webservices:latest
```

en renseignant les variables d'environnement nécessaires en suivant le README du
backend ici : <https://github.com/ArnaudFlaesch/Dash-Webservices#d%C3%A9marrage>

## Commandes utiles

```bash
npm test
```

Exécute les tests unitaires Vitest (\*.spec.ts) présents dans le répertoire
**src**, et les réexécute à chaque changement du code.

```bash
npm run test:coverage
```

Exécute une seule fois les tests unitaires et génère le rapport de couverture
dans le répertoire **coverage**.

```bash
npm run cy:open
```

Lance le dashboard Cypress pour pouvoir exécuter manuellement les tests
End-to-End (l'application et le backend doivent être démarrés).

```bash
npm run build -- --stats-json
npm run bundle:analyze
```

Construit l'application en écrivant la composition du bundle dans
**dist/CashManager/browser-stats.json**, puis l'affiche dans le navigateur
(**bundle-stats/index.html**) avec le poids de chaque dépendance.

```bash
npm run eslint
```

Affiche la liste des erreurs liées au code TypeScript et aux templates à partir
des règles définies dans le fichier **eslint.config.mjs**.

```bash
npm run lint:styles
```

Affiche la liste des erreurs liées au code CSS/Sass à partir des règles définies
dans le fichier **stylelint.config.mjs**.

Sur Codacy, Stylelint lit **stylelint.config.mjs**. ESLint 9 y utilise des
règles configurées dans Codacy, reprises de **eslint.config.mjs** : Codacy
n'installe pas les dépendances, donc les règles qui ont besoin des types ou de
la résolution des imports en sont exclues. Semgrep, Trivy et Checkov complètent
l'analyse de sécurité.

```bash
npm run code:format
```

Formate l'ensemble du code avec Prettier, qui fait référence pour le format du
code. Dans WebStorm, activer Prettier (« Automatic Prettier configuration » et
« Run on Reformat Code ») pour que « Reformat Code » l'applique plutôt que le
style de l'IDE. Le Markdown est coupé à 80 colonnes et les commandes sont dans
des blocs de code, que Prettier ne coupe pas.

## Intégration continue et déploiement

Le workflow **.github/workflows/ci.yml** exécute le lint, les tests unitaires et
les tests End-to-End :

- à chaque push sur **main**, puis déploie l'application sur Github Pages ;
- à chaque commit d'une pull request, sans la déployer, sauf si elle porte le
  label **deploy** : l'ajout du label relance le workflow et déploie la pull
  request sur Github Pages à la place de la version en ligne, puis chaque
  nouveau commit est déployé jusqu'au retrait du label ;
- à la demande, depuis l'onglet **Actions** de Github (bouton **Run workflow**)
  sur n'importe quelle branche, puis déploie la branche sur Github Pages à la
  place de la version en ligne. Avec la CLI Github :

```bash
gh workflow run ci.yml --ref ma-branche
```

Le workflow envoie aussi à Codecov la couverture du code, les résultats des
tests unitaires et la taille du bundle, suivie d'un commit à l'autre.

### Couverture de code

![Coverage](https://codecov.io/gh/ArnaudFlaesch/CashManager/branch/main/graphs/sunburst.svg)
