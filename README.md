# Fire Rescue English · 5.1.1

[Application publique](https://rfl974.github.io/fire-rescue-english/)

Entraînement linguistique mobile dans des scènes fictives du secours aéroportuaire. Les modalités de l’épreuve ADP étant à confirmer, l’univers dédié présente uniquement le futur périmètre. Les scènes illustrent l’anglais et renvoient à la formation SSLIA pour toute pratique opérationnelle.

- L’erreur est le moteur de la réussite.
- La diversité est le moteur de l’engagement.
- La compréhension est le moteur de l’autonomie.

## Parcours

Première prise de service propose 30 situations adaptatives, réparties en six séquences facultatives et reprenables. Les épisodes, missions quotidiennes, révisions et défis comportent dix situations. Le format « Commencer en 3 étapes » suggère une pause à la troisième étape d’une mission de dix.

La mission choisie s’ouvre directement. Les autres missions commencées figurent dans « Missions en pause » à l’accueil, avec leur étape, leur saisie et leur correction conservées.
Le format de sauvegarde 6 conserve ces missions et les résultats détaillés des nouveaux parcours. L’application accepte les sauvegardes précédentes. Une version plus ancienne affichée depuis le cache laisse la sauvegarde intacte.

La version 4.0 conserve le corpus précédent et propose deux entrées depuis l’accueil, **Écoute professionnelle** et **Anatomie interactive**. Les missions comportent dix étapes. L’écoute débute avec le sens général en français. Elle progresse vers des faits isolés, des restitutions libres et des échanges avec deux interlocuteurs. Une restitution libre en français s’appuie sur une grille d’auto-évaluation. En anglais, les références et alternatives prévues sont reconnues. Toute autre formulation reste ouverte à la comparaison.

Le chantier ajoute **191 situations à message original** (23 ATC, 24 PNT, 94 patients ou accompagnants et 50 collègues, agents ou personnels techniques). Une situation de dialogue est comptée une fois. Les 452 variantes de restitution et les 45 variantes de placement changent la tâche ou le mode de présentation du même message. Les voix et les vitesses de lecture ne sont pas comptées.

L’anatomie comprend **15 vues**, un référentiel de 92 termes ou locutions de localisation et de 64 symptômes ou expressions, 45 exercices de placement, 30 exercices de repérage et 12 nouveaux dialogues de localisation. Deux planches et huit situations complètent la reconnaissance du matériel. Restent à atteindre les cibles de 100 messages ATC, 100 PNT, 150 patients, 100 situations de localisation, 300 variantes de localisation et 30 dialogues anatomiques. Les objectifs de 50 messages de collègues, 80 termes anatomiques, 60 expressions de symptômes et 15 vues sont atteints par le corpus de ce chantier.

Les variantes partagent la famille de leur fiche d’origine. Elles passent d’une production en situation à une vérification d’écoute, une restitution attribuée à une source ou une transmission complète. Le moteur limite la place de ces formes dérivées dans les missions mixtes.

La version 5 privilégie la qualité des activités. La dictée ne lit que les mots à retranscrire. Les réponses sont évaluées en fonction de la consigne. Les corrections des règles contrôlées expliquent la différence observée, puis proposent un exemple court facultatif. Le partage peut inclure des exemples de réponses si l’apprenant coche l’option. [Voir la méthode d’audit, les résultats du corpus et les limites](AUDIT.md).

## Refonte mobile et interactions

- **Radio et échanges humains** — les simulateurs ont un premier message, des possibilités de relance, une branche de récupération et une restitution. Le réglage de transcription distingue la pratique accompagnée de la lecture masquée. Les transcriptions consultées avant la réponse sont comptées comme aide.
- **Planches** — toucher directement l’illustration après l’écoute. Pour une étiquette écrite, la glisser en entier ou la sélectionner puis toucher la zone. La validation est une action distincte. Les choix et l’étape du dialogue se restaurent avec la mission.
- **Prononciation** — maintenir environ 520 ms un mot dans un passage balisé en anglais. Le panneau peut relire le mot et la phrase. La lecture se déclenche au relâchement. Le déplacement annule le geste et la touche Entrée déclenche l’alternative « Prononciation » dans les exercices. La traduction est masquée avant validation. Les données vocales ne sont ni enregistrées ni transférées. Les indications conventionnelles et le rendu des chiffres utilisent la table SERA ; la qualité de rendu dépend de la synthèse disponible.
- **Actifs mobiles** — cinq images d’ambiances hébergées par GitHub Pages et un cache préchargé de ressources versionnées.
- **Écoute et restitution** — la première écoute, les réécoutes, le ralenti, l’indice, l’explication et la transcription sont distingués. Une indisponibilité de voix ne vaut pas échec. Les relais s’écoutent séparément avec une autre voix anglaise lorsqu’elle est disponible. La qualité réelle, les accents et l’accès hors ligne dépendent du navigateur.
- **Localisation** — les corrections distinguent symptôme, zone, côté et association. Le schéma corrigé montre les zones choisies et attendues. « Symptôme général » et « Localisation non précisée » restent disponibles lorsque le récit ne permet pas de choisir une zone.

## Correctif ergonomique 5.1.0

- L’anatomie, les aéronefs, le plan fictif et le matériel ont été redessinés en SVG. Les exercices partagent les mêmes zones tactiles et une mise en évidence indépendante des couleurs.
- Les associations de symptômes conservent leurs scores distincts. Pour les symptômes multiples, le libellé choisi devient l’étiquette manipulable. Un seul symptôme se sélectionne, puis se localise d’un toucher. Une erreur de geste peut être corrigée avant de valider.
- La recette de l’ensemble des planches contrôle les cibles de 44 pixels, le clavier, le défilement pendant le déplacement, l’annulation des gestes, l’appui long et les reprises. Les tests de voix utilisent une doublure logicielle. Sur iPhone et Android physiques, contrôler encore la prise en main, les zones système, l’appui long, le défilement au bord et la voix native.

## Fichiers et ajout de contenu

- **Compétence** — ajouter un identifiant stable, un libellé et une règle courte à `pedagogy.js`. Les fondamentaux difficiles possèdent plusieurs explications dans `guides`.
- **Question** — ajouter une ligne `make` à `pedagogy.js`, avec un ID inédit, un univers, une compétence, une mécanique, une scène, une consigne, une réponse et une explication. Pour une saisie libre, ajouter les formulations acceptées à `alternatives`. Pour l’écoute, ajouter la phrase complète à `audio`. Les 51 situations historiques résident dans `missions.js` et leurs ID sont réservés.
- **Variation** — compléter la liste des scènes dans `variations.js` avec des associations validées, les formes de base, passée, participe et forme en cours lorsqu’elle existe. Les variantes d’une scène partagent une famille. Les différents modèles changent l’intention, le temps et la mécanique. Éviter les combinaisons libres incohérentes et les changements purement cosmétiques.
- **Épisode** — écrire un titre et un scénario dans `episodes`, avec dix identifiants distincts du même univers et une diversité de compétences. Le parcours de prise de service se règle dans `slots`.
- **Univers** — compléter `universes`, ajouter des situations, un épisode et le lexique correspondant. L’objet `futureUniverse` réserve l’univers ADP sans exercices actifs.
- **Dialogue** — ajouter un scénario indépendant dans `field-content.js`, avec un message, le renseignement à clarifier, des réponses plausibles, un retour fixe et une restitution justifiée. Ajouter ses identifiants à un épisode de dix situations.
- **Fiches et variantes v3** — ajouter des entrées en fin de groupe dans `expanded-bank.js`. Les identifiants existants dépendent de leur position. Une ligne associe notion, phrase française et énoncé anglais avec une seule cible entre crochets.
- **Planche** — ajouter un SVG original à `boards.js`, avec zones stables et cibles de test. Vérifier la latéralité, le point de vue, les zones de toucher sur 320 px et l’absence d’interprétation opérationnelle.
- **Lexique et prononciation** — élargir `glossary.js` ou la liste contextualisée de `field-content.js`. Balisage `lang="en"` obligatoire pour les textes anglais intégrés au DOM. Une prononciation conventionnelle doit avoir une référence dans `SOURCES.md`.
- **Message et faits** — ajouter les lignes à la fin de la famille dans `listening-content.js`, car leurs identifiants dépendent de leur position. Chaque unité associe une compétence, une réponse et deux propositions incompatibles avec le message. Une nouvelle mécanique sur le même message conserve la famille. Utiliser les tableaux dédiés pour les reformulations, les relances, les explications et un second interlocuteur.
- **Symptôme et schéma** — ajouter une vue, ses zones et un récit dans `body-content.js`. Les dessins principaux sont dans `diagram-art.js`. `diagrams.js` relie zones, sélection, glissement et annulation. Vérifier que les réponses et le côté correspondent à ce que le patient dit. `field-practice.js` gère les contrôles, le résultat par unité et l’auto-évaluation.

`learning.js` sélectionne et évalue les exercices. Les échéances utilisent J+1, J+3, J+7, J+14 et J+30. La maîtrise confirmée demande au moins trois familles, deux contextes et modes différents, ainsi qu’un nouveau succès autonome au moins trois jours après le premier, avec deux réussites autonomes consécutives. Les exercices fondamentaux exigent une réponse construite. Pour l’écoute, la restitution structurée évalue la compréhension indépendamment de l’expression.

`progress.js` migre les sauvegardes vers le format 6 avec la clé historique. Il enregistre ensemble le point de reprise, la réponse et les XP. Les étapes déjà évaluées restent dans l’historique. Une étape inachevée désactivée peut être remplacée avec sa saisie antérieure conservée. Le bilan en texte est volontaire et distinct de l’export JSON complet. Le temps affiché est une estimation plafonnée à 45 secondes entre interactions. L’import demande une confirmation avant de remplacer la sauvegarde locale. La réinitialisation se trouve dans Réglages, puis Sauvegarde locale. Elle remet à zéro la progression et les missions après confirmation, tout en conservant les préférences. L’export permet de garder une copie avant de repartir.

`audio.js` utilise les voix anglaises du navigateur. Les appareils sans synthèse vocale utilisable peuvent poursuivre avec transcription et indication d’aide. La disponibilité des voix locales hors ligne dépend de l’appareil.

## Références de rédaction

[Registre documentaire, méthode de validation et consignes ImageGen](SOURCES.md).

- [British Council, present simple](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/present-simple), [past simple](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/past-simple) et [present perfect](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/present-perfect).
- [FAA Pilot/Controller Glossary](https://www.faa.gov/air_traffic/publications/atpubs/pcg_html/) — terminologie aéroportuaire, notamment l’aire de trafic et la voie de circulation.
- [OACI, alphabet radiotéléphonique](https://www.icao.int/sites/default/files/postalhistory/annex_10_aeronautical_telecommunications.htm) — graphies Alfa et Juliett.

## Vérifier et publier

1. Lancer `npm test` et `npm run audit`. La CI exécute ces contrôles sur chaque envoi et PR, puis déploie les fichiers statiques de `main` sur GitHub Pages.
2. Servir le répertoire avec `python3 -m http.server 4187`. Exécuter `node scripts/browser-qa.mjs`, `node scripts/field-qa.mjs`, `node scripts/practice-qa.mjs` et `node scripts/context-qa.mjs` avec Playwright, Chromium et WebKit installés pour les tests locaux. `FRE_PLAYWRIGHT` permet d’indiquer un module installé à part, `FRE_URL` l’URL, et `FRE_SCREENSHOTS` le dossier des captures.
3. Conserver le même numéro de version dans `package.json`, `index.html`, `sw.js` et l’écran Réglages pour chaque nouvelle publication. Le cache PWA et le stockage pédagogique restent indépendants.
4. Exécuter `node scripts/visual-qa.mjs` pour la recette complète des zones et des gestes. Vérifier le site public. Sur iPhone et Android physiques, vérifier l’interruption réelle par un appel, le verrouillage, les transitions audio entre applications, les voix disponibles en mode avion, le clavier natif, le glisser-déposer et l’installation à l’écran d’accueil.

Les seuils éditoriaux portent sur les ressources disponibles dans la banque. Les limitations restantes concernent les modalités ADP, l’absence d’audit indépendant des contenus et le contrôle sur appareil physique du toucher, du clavier, du partage natif et des voix locales.
