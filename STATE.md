# Flux · Journal de livraison

## Périmètre et choix

- Dépôt autonome pour Flux, intégrant les sources, le site statique, les fiches et le fichier autonome. Les données de progression ne sont jamais intégrées aux fichiers de distribution.
- Application React en TypeScript strict dans une page Astro statique, Tailwind et CSS. Navigation par fragments, sans compte ni base distante. Les leçons sont des fichiers MDX à texte simple dont les en-têtes contiennent les activités. Formules composées avec KaTeX, illustrations originales et graphiques SVG. Les durées incluent les manipulations.
- Apprendre en partant de la physique. Un modèle à deux paramètres par leçon, hypothèses explicites, exemple de référence, expérience guidée sur Mac, exercices de transfert et de calcul, panne, contrôle et fiche. Le simulateur Flux et la mini-usine sont utilisables hors connexion. Les logiciels tiers ont leur propre disponibilité.
- Simulations exclusivement. Aucune intervention sur secteur, sur batterie réelle ou sur machine. Les modèles idéalisés ne permettent ni dimensionnement réel ni validation de sécurité.

## Décisions pédagogiques et techniques

- Temps indicatif de 25 h 30 pour les 52 leçons. Répartition par module de 5, 8, 8, 9, 13, 6 et 3 leçons. Chaque chapitre d’évaluation comporte deux questions par leçon. Réussite à 70 %. Les quiz de cours et les notes d’examen sont séparés.
- Les symboles, les graphiques et la cellule sont des illustrations SVG originales. Les objets des cartes et du bandeau sont des illustrations de synthèse. Aucune image n’est présentée comme une capture. Les liens logiciels renvoient à Falstad, Wokwi, KiCad, Webots, OpenPLC et à la documentation ROS 2. La page historique d’OpenPLC ayant répondu 503, la référence principale est la page produit d’Autonomy Logic. Le dépôt de l’éditeur classique documente aussi la compatibilité Mac.
- Les calculs, en unités affichées, sont centralisés dans src/models.ts. Chaque modèle a son cas indépendant de référence. Les points des courbes sont échantillonnés selon le pas du curseur. Lignes et paliers représentent une approximation graphique. Les bilans énergétiques sont idéalisés, le PID est calculé à un instant donné et le modèle ROS 2 simule seulement une file. La mini-usine est un automate discret au dixième de seconde. Un cycle de référence dure 7 s, soit 514 retours complets en 3 600 s. Les deux défauts sont lus à la fin de leur phase. L’arrêt est verrouillé et le réarmement est distinct de la marche.
- Progression et favoris stockés sur l’appareil avec export JSON et fusion non destructive. Simulation et PDF disponibles hors ligne via le cache de la version web ou le fichier HTML autonome. Un cache ne remplace pas l’archive locale. Les sites des éditeurs ne sont pas inclus dans le cache.

## Vérifications et limites

56 tests de modèles et de contenu. Impression des 52 fiches et contrôle des limites A4. Exécution de 19 programmes C++ et 8 programmes Python sur l’hôte avec périphériques et interface Webots doublés. Contrôles Chromium sur 320, 390, 768, 1024 et 1440 px, clavier, calculs, quiz, examen, favoris, mode sombre, export CSV, import des résultats et rechargement hors connexion. Contrôles automatisés d’accessibilité sur une sélection de vues. Navigation tactile sous WebKit au format iPhone 13. Le navigateur Chromium géré bloque les URL file, la version autonome a donc été contrôlée en mémoire dans Chromium et directement depuis le fichier dans WebKit.

Restent hors du périmètre de vérification les essais sur appareils Apple physiques, la prise en main de chaque version des logiciels tiers, la pile ROS 2 native et la chaîne matérielle. Les schémas ne sont ni des plans de câblage réels ni des certificats de conformité.
