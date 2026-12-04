# Fire Rescue English

Application web mobile pour reprendre les fondamentaux de l'anglais à travers des missions inspirées de la caserne, de l'aéroport, du secours à personne, de l'intervention aéronautique et des communications.

Ce projet est un entraînement linguistique indépendant. Il ne constitue ni une formation opérationnelle SSLIA, ni une préparation officielle du Groupe ADP.

## Fonctionnalités

- 51 missions, 5 univers professionnels et 15 notions linguistiques ;
- diagnostic initial, XP, niveaux et indicateurs de maîtrise ;
- choix guidés, construction de phrases et compréhension orale avec synthèse vocale ;
- répétition espacée et réintroduction des notions fragiles ;
- sauvegarde automatique dans le navigateur, export et import JSON ;
- PWA installable et consultation hors ligne après une première visite ;
- aucun compte, backend, traceur, achat ou dépendance de production.

## Structure

- `index.html` : structure accessible et écran de repli si JavaScript est indisponible ;
- `styles.css` : interface responsive ;
- `missions.js` : univers, notions et banque de missions ;
- `app.js` : navigation, exercices et progression ;
- `sw.js` et `manifest.webmanifest` : installation PWA et mode hors ligne ;
- `tests/` : contrôles ciblés exécutés par `npm test` ;
- `.github/workflows/pages.yml` : tests et publication automatique sur GitHub Pages.

## Ajouter une mission

1. Ouvrir `missions.js`.
2. Ajouter un appel à `m(...)` dans le tableau `missions` avec un identifiant unique, un univers et une notion existants.
3. Utiliser `choice`, `build` ou `listen` comme type.
4. Pour `choice` et `listen`, inclure exactement la réponse dans les choix. Pour `build`, inclure tous les mots de la réponse dans la banque de mots.
5. Lancer `npm test`, puis tester la mission dans un navigateur.

La clé de stockage `fire-rescue-english.progress` et la fonction de migration dans `app.js` doivent rester compatibles avec les versions précédentes afin de ne jamais effacer les acquis lors d'une mise à jour.

## Développement local

L'application n'a pas de build. Lancez un serveur statique, par exemple `python3 -m http.server 4173`, puis ouvrez `http://localhost:4173`.
