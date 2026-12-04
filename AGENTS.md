# Principes du projet Fire Rescue English

## Périmètre technique

- Conserver une application statique en HTML, CSS et JavaScript natif.
- Ne pas ajouter de framework, backend, compte utilisateur, base distante, traceur ou service payant.
- Garder la banque pédagogique dans `missions.js` et le moteur dans `app.js`.
- Préserver la compatibilité avec GitHub Pages et les navigateurs mobiles récents.
- Ne jamais toucher à un dépôt, une configuration ou une infrastructure de Mon Tournoi.

## Progression

- La progression est la donnée essentielle. Toute évolution du schéma doit être migrée dans `normalizeProgress`.
- Ne jamais changer arbitrairement la clé `fire-rescue-english.progress`.
- Ne jamais supprimer silencieusement les acquis lors d'une mise à jour.
- Conserver l'export/import JSON et un écran fonctionnel lorsque `localStorage` est indisponible.
- Une notion n'est acquise qu'après plusieurs réussites et doit pouvoir revenir en répétition espacée.

## Pédagogie

- Écrire pour un adulte expérimenté, sans ton infantilisant.
- Faire apprendre par des missions professionnelles courtes, pas par un cours scolaire.
- Expliquer la logique d'une phrase avec des mots simples et une analogie concrète si utile.
- Ne jamais retirer de points à la suite d'une erreur ; fournir une correction immédiate et exploitable.
- Varier les univers et réutiliser les notions fragiles dans de nouveaux contextes.
- Présenter l'application comme un entraînement linguistique indépendant, jamais comme une formation opérationnelle ou officielle ADP.

## Validation avant publication

- Exécuter `npm test`.
- Vérifier l'accueil, une mission de chaque type, le score, la persistance après rechargement, l'export/import et l'absence d'erreur JavaScript bloquante.
- Contrôler au minimum une largeur smartphone et une largeur bureau.
- Vérifier l'URL GitHub Pages après chaque publication significative.
