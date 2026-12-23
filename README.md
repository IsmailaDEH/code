# Flux · De l’électronique à la robotique

**[Ouvrir Flux dans le navigateur](https://ismailadeh.github.io/code/)** · [Première leçon](https://ismailadeh.github.io/code/#lecon/charge) · [Mini-usine](https://ismailadeh.github.io/code/#atelier) · [Recueil PDF](https://ismailadeh.github.io/code/fiches/flux.pdf)

Formation interactive autonome en français. Les sept modules regroupent 52 leçons, 52 fiches A4 et sept examens. Temps de travail indicatif de 25 h 30 hors examens. Aucune inscription et aucune clé ne sont requises pour utiliser Flux.

## Télécharger la formation

Ouvre le menu **Code** de GitHub, choisis **Download ZIP** puis décompresse le fichier reçu. Consulte le [guide de démarrage](Mode-emploi.pdf) ou les [52 fiches de révision](site/fiches/flux.pdf). Le dossier complet contient les exercices, le site statique et la version autonome.

## Ouvrir la livraison

- Sur Mac, ouvre [Flux dans Safari](https://ismailadeh.github.io/code/). Pour garder une copie indépendante, décompresse le dossier et ouvre **Flux.html**. Tout est intégré, y compris les formules, les schémas, les exercices et les PDF. Conserve le fichier au même endroit pour limiter les changements de contexte de stockage. Le dossier **site** est la version web installable. Le dossier **src** contient le code et les leçons. Les commandes de reconstruction se lancent à la racine du dépôt.
- Sur iPhone, ouvre [Flux dans Safari](https://ismailadeh.github.io/code/). Partage la page, sélectionne **Sur l’écran d’accueil**, puis ouvre l’icône une première fois avec une connexion. Dans le menu, attends **Disponible hors ligne**. Essaie ensuite une leçon en mode avion. Le navigateur peut libérer son cache en cas de manque d’espace. Garde une copie locale du dossier et du PDF.
- Pour lire sans installation sur iPhone, enregistre **site/fiches/flux.pdf** dans Fichiers ou Livres. L’aperçu de Fichiers ne remplace pas Safari pour exécuter une application JavaScript.
- Pour une copie locale servie sur Mac avec Python 3, exécute la commande suivante depuis le dossier décompressé puis ouvre [la formation dans le navigateur](http://127.0.0.1:4173). Arrête le serveur avec Ctrl+C.

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory site
```

## Suivre le parcours

Commence par le module 00. Lis le principe, refais le calcul de l’exemple avec ses unités, puis ne modifie qu’un paramètre à la fois. Les pointillés indiquent la référence quand le deuxième paramètre change. Déplie les corrections après ton essai. La bonne réponse au quiz valide la leçon. Utilise les flèches du clavier sur un curseur. Cmd+K ou Ctrl+K ouvre la recherche. Les signets enregistrent les leçons à revoir. Les examens comportent une question de compréhension et un calcul par leçon. Le seuil de réussite est 70 %.

Les résultats, les favoris et le thème sont locaux à chaque navigateur. Dans **Ma progression**, exporte régulièrement le fichier JSON. Transfère-le par AirDrop ou Fichiers. L’import fusionne les leçons et favoris et conserve les meilleurs scores. En navigation privée ou selon la politique des fichiers locaux, le navigateur peut effacer ou isoler les données. Privilégie le serveur local pour une origine stable.

Ouvre **Laboratoire → Mini-usine automatisée**. En marche continue, un pas simulé dure 0,1 s. La cadence de référence est de 514 pièces par heure idéale. Teste le masquage de cellule puis le défaut de pince. Retire le défaut, réarme puis confirme un nouveau départ. L’arrêt écarte la pièce en cours. Exporte le CSV avant de quitter cet écran. Les vitesses de rendu dépendent du navigateur, les mesures utilisent l’horloge du modèle.

## Précautions

Tous les essais sont virtuels. Le secteur 230/400 V reste exclusivement simulé. N’interviens sur aucun appareil, câble, actionneur, accumulateur ou automate réel. Aucun calcul de ce cours ne valide une protection ou une distance de sécurité. Les modèles et programmes sont destinés à l’apprentissage.

Falstad et Wokwi demandent une connexion dans leur version web. KiCad, Webots et OpenPLC s’installent séparément. Pour les graphes SFC ou FBD, utilise [OpenPLC Editor classique](https://github.com/thiagoralves/OpenPLC_Editor) lorsque la version récente ne propose pas le langage voulu. L’exercice complémentaire ROS 2 utilise une machine virtuelle Ubuntu dans [UTM](https://getutm.app/). Les étapes sont décrites dans chaque cours. Les contrôleurs Python fournis pour Webots manipulent des modèles dans sa console. Le simulateur intégré à Flux réalise l’animation et la supervision de la ligne.

## Reconstruire les sources

À la racine du dépôt, utilise Node 22.12 ou 24, pnpm 11 et Chromium. Le script de création des fiches s’appuie sur Playwright. Sur Mac, installe ses navigateurs avec la deuxième commande.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium webkit
pnpm build
pnpm preview
```

Le build exécute les tests de contenu et de calcul, compile le site statique puis imprime et assemble les PDF. Le service worker est généré en dernier. Pour travailler sur les textes, utilise `pnpm dev`. Au premier lancement, cette commande prépare les fiches si nécessaire. Relance le build pour actualiser les PDF après modification.

| Commande | Fonction |
| --- | --- |
| `pnpm test` | Contrôle des 52 leçons, valeurs de référence, domaines, cinématique et cycle de ligne |
| `pnpm lint` | Vérification TypeScript stricte et contrôle des sources |
| `pnpm check-links` | Vérification des ressources locales et des fiches de l’export |
| `pnpm e2e` | Parcours Chromium, tests d’accessibilité et rechargement sans réseau |
| `pnpm webkit` | Parcours tactile WebKit au format iPhone 13 |
| `pnpm ateliers` | Exécution locale des calculs Python et C++ avec doublures, nécessite Python 3 et un compilateur C++17 |
| `pnpm portable` | Création de release/Flux.html après le build |
| `node tests/portable.mjs` | Lecture dans Chromium de la copie autonome en mémoire sans réseau |
| `WEBKIT=1 node tests/portable.mjs` | Ajoute l’ouverture directe du fichier local dans WebKit |

## Publier sur GitHub Pages

Après `pnpm build`, la commande `pnpm pages` prépare la version adaptée au chemin `/code/` et vérifie les cours et les PDF après coupure du réseau. Le chemin du dossier produit est inscrit dans `release/pages-path.txt`. Publie son contenu complet, y compris `.nojekyll`, à la racine de la branche `gh-pages`. La branche `main` conserve les sources. Un changement sur `main` seul ne met pas à jour la version en ligne.

Le dossier **site** conserve la version à la racine d’une origine dédiée. Pour l’installation hors ligne, utilise HTTPS ou localhost. Le service worker ne prend pas en charge les sites externes. Le code applicatif se trouve dans src/components, les contenus dans src/content, les modèles dans src/models.ts et src/machine.ts, les programmes des ateliers dans src/workshops.ts. La distribution utilise les licences de ses dépendances et polices fournies dans NOTICES.txt.
