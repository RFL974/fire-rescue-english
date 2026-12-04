# Fire Rescue English · 3.0.2

[Application publique](https://rfl974.github.io/fire-rescue-english/)

Entraînement linguistique mobile dans des scènes fictives du secours aéroportuaire. Les modalités de l’épreuve ADP étant à confirmer, l’univers dédié présente uniquement le futur périmètre. Les scènes illustrent l’anglais et renvoient à la formation SSLIA pour toute pratique opérationnelle.

- L’erreur est le moteur de la réussite.
- La diversité est le moteur de l’engagement.
- La compréhension est le moteur de l’autonomie.

## Parcours

Première prise de service propose 30 situations adaptatives, réparties en six séquences facultatives et reprenables. Les épisodes, missions quotidiennes, révisions et défis comportent dix situations. Le format « Commencer en 3 étapes » suggère une pause à la troisième étape d’une mission de dix.

La mission choisie s’ouvre directement. Les autres missions commencées figurent dans « Missions en pause » à l’accueil, avec leur étape, leur saisie et leur correction conservées.
Le format de sauvegarde 4 conserve ces missions. L’application accepte les sauvegardes précédentes. Une version plus ancienne affichée depuis le cache laisse la sauvegarde intacte.

La version 3.0 contient **553 situations originales, 1 134 variations, 495 entrées de lexique, 36 compétences, 14 mécaniques et 21 épisodes**. Les 70 dialogues sont comptés une seule fois chacun, même lorsqu’ils comportent plusieurs répliques. Les 30 séquences radio se répartissent en 13 ATC, 11 PNT et 6 sol. Les 40 autres scénarisent des conversations pompier-patient. Le corpus comprend 2 planches anatomiques, 2 planches d’aéronef, 1 plan d’aérodrome fictif et 2 planches de matériel, ainsi qu’un atlas comparatif original de 7 variantes d’aéronefs. Une saisie libre hors référentiel invite à comparer le sens et la construction.

Les variantes partagent la famille de leur fiche d’origine. Elles passent d’une production en situation à une vérification d’écoute, une restitution attribuée à une source ou une transmission complète. Le moteur limite la place de ces formes dérivées dans les missions mixtes.

## Refonte mobile et interactions

- **Radio et échanges humains** — les simulateurs ont un premier message, des possibilités de relance, une branche de récupération et une restitution. Le réglage de transcription distingue la pratique accompagnée de la lecture masquée. Les transcriptions consultées avant la réponse sont comptées comme aide.
- **Planches** — les cibles sont des boutons. Sélection puis toucher ou clavier, ou poignée à Pointer Events. Les repères et le dialogue sont restaurés avec la mission. Les schémas sont pensés pour le repérage linguistique.
- **Prononciation** — maintenir environ 520 ms un mot dans un passage balisé en anglais. Le panneau peut relire le mot et la phrase. La lecture se déclenche au relâchement. Le déplacement annule le geste et la touche Entrée déclenche l’alternative « Prononciation » dans les exercices. La traduction est masquée avant validation. Les données vocales ne sont ni enregistrées ni transférées. Les indications conventionnelles et le rendu des chiffres utilisent la table SERA ; la qualité de rendu dépend de la synthèse disponible.
- **Actifs mobiles** — cinq images d’ambiances hébergées par GitHub Pages et un cache préchargé de ressources versionnées.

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

`learning.js` sélectionne et évalue les exercices. Les échéances utilisent J+1, J+3, J+7, J+14 et J+30. La maîtrise confirmée demande au moins trois familles, deux univers, deux mécaniques, une réponse construite et un nouveau succès autonome au moins trois jours après le premier, avec deux réussites autonomes consécutives. Des acquis importés d’avant cette version restent visibles comme acquis antérieurs.

`progress.js` migre les sauvegardes vers le schéma 3 avec la clé historique. Il enregistre ensemble checkpoint, réponse et XP. Le stockage d’une nouvelle session ne remplace pas celui d’une prise de service en pause. Le bilan en texte est volontaire et distinct de l’export JSON complet. Le temps affiché est une estimation plafonnée à 45 secondes entre interactions.

`audio.js` utilise les voix anglaises du navigateur. Les appareils sans synthèse vocale utilisable peuvent poursuivre avec transcription et indication d’aide. La disponibilité des voix locales hors ligne dépend de l’appareil.

## Références de rédaction

[Registre documentaire, méthode de validation et consignes ImageGen](SOURCES.md).

- [British Council, present simple](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/present-simple), [past simple](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/past-simple) et [present perfect](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/present-perfect).
- [FAA Pilot/Controller Glossary](https://www.faa.gov/air_traffic/publications/atpubs/pcg_html/) — terminologie aéroportuaire, notamment l’aire de trafic et la voie de circulation.
- [OACI, alphabet radiotéléphonique](https://www.icao.int/sites/default/files/postalhistory/annex_10_aeronautical_telecommunications.htm) — graphies Alfa et Juliett.

## Vérifier et publier

1. Lancer `npm test`. La CI exécute ces contrôles sur chaque envoi et PR, puis déploie les fichiers statiques de `main` sur GitHub Pages.
2. Servir le répertoire avec `python3 -m http.server 4187`. Exécuter `node scripts/browser-qa.mjs` et `node scripts/field-qa.mjs` avec Playwright, Chromium et WebKit installés pour les tests locaux. `FRE_PLAYWRIGHT` permet d’indiquer un module installé à part, `FRE_URL` l’URL, et `FRE_SCREENSHOTS` le dossier des captures.
3. Conserver le même numéro de version dans `package.json`, `index.html`, `sw.js` et l’écran Réglages pour chaque nouvelle publication. Le cache PWA et le stockage pédagogique restent indépendants.
4. Vérifier le site public. Sur téléphone physique, vérifier le clavier, l’installation à l’écran d’accueil et les voix seules ou en mode avion.

Les seuils éditoriaux portent sur les ressources disponibles dans la banque. Les limitations restantes concernent les modalités ADP, l’absence d’audit indépendant des contenus et le contrôle sur appareil physique du toucher, du clavier, du partage natif et des voix locales.
