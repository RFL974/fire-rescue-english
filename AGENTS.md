# Principes du projet Fire Rescue English

## Charte fondatrice

- L’erreur est le moteur de la réussite.
- La diversité est le moteur de l’engagement.
- La compréhension est le moteur de l’autonomie.
- Respecter l’expérience professionnelle de l’adulte. Éviter jugement, classement, sanction, pression à la régularité et fausse maîtrise.
- Utiliser des scènes fictives pour étudier la langue. Consulter des références linguistiques quand elles sont nécessaires. Éviter les prescriptions de sécurité et les affirmations non confirmées sur le concours ADP.
- La qualité pédagogique prime sur le volume. Compter à part originaux, variations, archivés et contenus ayant reçu une relecture individuelle. Désactiver une série artificielle même si le nombre d’exercices actifs baisse.

## Périmètre technique

- Conserver une application statique en HTML, CSS et JavaScript natif.
- Ne pas ajouter de framework, backend, compte utilisateur, base distante, traceur ou service payant.
- Préserver les identifiants historiques de `missions.js`. Les ajouts éditoriaux vont dans `pedagogy.js` et les familles de variations contrôlées dans `variations.js`.
- Pour le chantier 3, garder séparés `field-content.js` (dialogues), `expanded-bank.js` (fiches et variations), `boards.js` (planches et atlas), `glossary.js` (lexique), `immersive.js` (interactions) et `pronunciation.js` (appui long). Ajouter les nouveaux actifs au manifeste de cache et incrémenter conjointement les versions.
- Garder séparés la sélection et la validation (`learning.js`), la sauvegarde (`progress.js`), l’audio (`audio.js`) et l’interface (`app.js`).
- Préserver la compatibilité avec GitHub Pages et les navigateurs mobiles récents.
- Ne jamais toucher à un dépôt, une configuration ou une infrastructure de Mon Tournoi.

## Progression

- Toute évolution du schéma passe par `migrate` dans `progress.js`. Conserver les XP, tentatives et statuts anciens. Signaler les acquis antérieurs lorsque les nouvelles preuves ne sont pas encore disponibles.
- Ne jamais changer arbitrairement la clé `fire-rescue-english.progress`.
- Ne jamais supprimer silencieusement les acquis lors d'une mise à jour.
- Conserver l'export/import JSON et un écran fonctionnel lorsque `localStorage` est indisponible.
- Une notion n'est acquise qu'après plusieurs réussites et doit pouvoir revenir en répétition espacée.
- Distinguer réponses autonomes, avec indice, avec explication, incorrectes, inconnues et formulations libres à comparer. Exiger des preuves variées et différées pour une maîtrise confirmée. Garder les XP séparés de la maîtrise.
- Écrire la réponse et son checkpoint ensemble. Vérifier la reprise au même endroit, avec saisie, aides, état de correction et aucun double comptage. Le partage d’un bilan est volontaire et local.
- Le checkpoint conserve la relance de dialogue et l’association visuelle. Garder la compatibilité des exports v2 et v3. Les branches, les préférences et la différenciation autonome/assistée doivent rester reproductibles après réouverture.
- Garder la compatibilité des exports v1 à v6. Les réglages de sauvegarde proposent l’export, l’import confirmé et la réinitialisation manuelle. Exiger une confirmation explicite pour réinitialiser, proposer l’export à côté et préserver les préférences.
- Conserver les choix de faits, les associations distinctes, la saisie, les aides et l’auto-évaluation au même point de reprise. Une coupure réseau ou une voix absente ne constitue pas un échec pédagogique.

## Pédagogie

- Écrire pour un adulte expérimenté, sans ton infantilisant.
- Faire apprendre par des missions professionnelles courtes, pas par un cours scolaire.
- Expliquer la logique d'une phrase avec des mots simples et une analogie concrète si utile.
- Ne jamais retirer de points à la suite d'une erreur ; fournir une correction immédiate et exploitable.
- Varier les univers et réutiliser les notions fragiles dans de nouveaux contextes.
- Une mission compte au minimum dix situations. Le format court propose une pause après trois situations. La Première prise de service compte trente étapes adaptatives et reste facultative.
- Préférer une nouvelle famille et un contexte différent avant de faire revoir exactement la même question. Conserver des positions de réponses mélangées et stables pendant la reprise.
- Pour la saisie libre, reconnaître les alternatives prévues et proposer une comparaison neutre en cas d’incertitude. Pour l’audio, signaler si la transcription sert de solution de repli.
- Présenter l'application comme un entraînement linguistique indépendant, jamais comme une formation opérationnelle ou officielle ADP.
- Pour la radio, séparer ATC, PNT et équipes au sol. Un accusé de réception n’est pas une autorisation. La phraséologie française et européenne prime ; les références étrangères servent à comparer. Pour les patients, travailler le récit et la restitution, sans diagnostic, acte médical ni promesse de résultat. Conserver les faits du scénario à chaque branche.
- Réserver les schémas d’aéronef au repérage général. Employer des dessins originaux, des sources constructeur et des plans fictifs. Distinguer latéralité de la personne ou de l’aéronef et point de vue du lecteur.
- Pour un repérage audio ou la dernière étape d’un dialogue de localisation, faire toucher directement la partie du dessin. Écarter les étiquettes audio génériques, les poignées séparées et les repères alphabétiques sans rôle pédagogique.
- Pour le vocabulaire et les symptômes multiples, afficher le mot ou le symptôme, rendre toute l’étiquette déplaçable avec Pointer Events et proposer la sélection suivie d’un toucher. Afficher l’aide du premier geste jusqu’à la première association. Garder les corrections, le retrait et la modification accessibles lorsque l’utilisateur a fait un choix.
- Concevoir des zones d’au moins 44 px centrées sur la forme représentée. Maintenir le défilement, l’alternative clavier, le contraste, les symboles de sélection, la réduction des animations et les vues détaillées pour les petites régions. Un déplacement doit annuler l’appui long. L’appui long ne sélectionne ni ne valide la réponse. La prononciation reste disponible sans révéler la réponse.
- Séparer la manipulation de la validation. Enregistrer le brouillon de l’association au moment du choix, puis les résultats et XP uniquement après l’action explicite de validation. Annuler les gestes interrompus sans changer le résultat.
- Mesurer séparément originaux, variations, lexique et dialogues. Documenter les sources et la méthode réelle de contrôle dans `SOURCES.md`.
- Distinguer compréhension d’un message, restitution française, expression anglaise et auto-évaluation orale. Un message, un interlocuteur et une vitesse ne constituent pas trois situations. Réserver la validation automatique d’une réponse libre aux équivalences contrôlées.
- Évaluer symptôme, zone, latéralité et association séparément. Prévoir des symptômes généraux et des localisations non précisées. Proscrire les diagnostics déduits.
- Garder distincts `listening-content.js`, `body-content.js` et `field-practice.js`. Lorsqu’une famille de messages est indexée par position, ajouter en fin de groupe pour préserver les identifiants.
- Fixer explicitement l’action, l’intention, la compétence, la consigne, les références et l’explication de chaque activité. En dictée, lire seulement la transcription attendue. Une réponse naturelle hors consigne reçoit une explication distincte de l’erreur linguistique.
- Préserver négation, destinataire, quantité, unité, côté et incertitude. Reconnaître des équivalences contrôlées. Utiliser une comparaison ou une auto-évaluation en cas de formulation libre incertaine.
- Distinguer réponses correctes, erreurs observées et interprétations incertaines dans le bilan. Proposer des micro-activités facultatives et des explications différentes lors de difficultés répétées. Garder les exemples de réponse en local avec partage explicite et désactivé par défaut.
- Maintenir `language.js` indépendant de l’interface et les décisions éditoriales dans `review-content.js`. Désactiver les anciens identifiants sans supprimer l’historique. Adapter au plus une étape ultérieure d’une mission personnalisée selon les difficultés observées.

## Validation avant publication

- Exécuter `npm test`.
- Exécuter `npm run audit`. Tenir le registre par identifiant, séparer contrôle automatique et relecture pédagogique. Réserver le statut de relecture individuelle aux questions et variantes effectivement relues.
- Vérifier l'accueil, une mission de chaque type, le score, la persistance après rechargement, l'export/import et l'absence d'erreur JavaScript bloquante.
- Contrôler au minimum une largeur smartphone et une largeur bureau.
- Pour une livraison majeure, exécuter `scripts/browser-qa.mjs` en Chromium et WebKit de 320 px à la largeur bureau. Vérifier le hors-ligne, le stockage et les transitions de version. Les téléphones physiques restent nécessaires pour le clavier natif, l’installation et la voix.
- Exécuter aussi `scripts/field-qa.mjs` sur les dialogues, l’appui long et les deux gestes visuels. Ne pas traiter une simulation de pointeur ou de voix comme un test sur téléphone réel.
- Exécuter `scripts/practice-qa.mjs` pour la compréhension, la restitution, les résultats partiels, la voix indisponible, le choix tactile, la reprise et la PWA. Examiner les captures des nouvelles vues, à 390 px, en plus de la matrice de neuf largeurs.
- Exécuter `scripts/context-qa.mjs` et le corpus `tests/language-corpus.mjs`. Conserver notamment le cas du badge. Mesurer les verdicts, les acceptations erronées, les formulations acceptables laissées à comparer et le délai d’affichage.
- Pour une évolution visuelle, exécuter `scripts/visual-qa.mjs` en Chromium et WebKit aux neuf largeurs de référence. Capturer et examiner l’avant/après des familles anatomie, aéronef, aérodrome, matériel et symptômes. Vérifier les gestes, l’appui long, la validation et la reprise.
- Vérifier l'URL GitHub Pages après chaque publication significative.
