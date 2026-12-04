# Fire Rescue English · 2.0.0

[Application publique](https://rfl974.github.io/fire-rescue-english/)

Entraînement linguistique mobile dans des scènes fictives du secours aéroportuaire. Les modalités de l’épreuve ADP étant à confirmer, l’univers dédié présente uniquement le futur périmètre. Les scènes illustrent l’anglais et renvoient à la formation SSLIA pour toute pratique opérationnelle.

- L’erreur est le moteur de la réussite.
- La diversité est le moteur de l’engagement.
- La compréhension est le moteur de l’autonomie.

## Parcours

Première prise de service propose 30 situations adaptatives, réparties en six séquences facultatives et reprenables. Les épisodes, missions quotidiennes, révisions et défis comportent dix situations. Le format « Commencer en 3 étapes » suggère une pause à la troisième étape d’une mission de dix.

La version 2.0 contient 101 situations originales (51 reprises, 50 ajoutées), 78 variations issues de 20 familles contrôlées, 24 compétences, 111 entrées de lexique, 12 mécaniques et cinq épisodes. La banque compile les réponses de référence, les alternatives prévues et les explications. Une saisie libre hors référentiel invite à comparer le sens et la construction.

## Fichiers et ajout de contenu

- **Compétence** — ajouter un identifiant stable, un libellé et une règle courte à `pedagogy.js`. Les fondamentaux difficiles possèdent plusieurs explications dans `guides`.
- **Question** — ajouter une ligne `make` à `pedagogy.js`, avec un ID inédit, un univers, une compétence, une mécanique, une scène, une consigne, une réponse et une explication. Pour une saisie libre, ajouter les formulations acceptées à `alternatives`. Pour l’écoute, ajouter la phrase complète à `audio`. Les 51 situations historiques résident dans `missions.js` et leurs ID sont réservés.
- **Variation** — compléter la liste des scènes dans `variations.js` avec des associations validées, les formes de base, passée, participe et forme en cours lorsqu’elle existe. Les variantes d’une scène partagent une famille. Les différents modèles changent l’intention, le temps et la mécanique. Éviter les combinaisons libres incohérentes et les changements purement cosmétiques.
- **Épisode** — écrire un titre et un scénario dans `episodes`, avec dix identifiants distincts du même univers et une diversité de compétences. Le parcours de prise de service se règle dans `slots`.
- **Univers** — compléter `universes`, ajouter des situations, un épisode et le lexique correspondant. L’objet `futureUniverse` réserve l’univers ADP sans exercices actifs.

`learning.js` sélectionne et évalue les exercices. Les échéances utilisent J+1, J+3, J+7, J+14 et J+30. La maîtrise confirmée demande au moins trois familles, deux univers, deux mécaniques, une réponse construite et un nouveau succès autonome au moins trois jours après le premier, avec deux réussites autonomes consécutives. Des acquis importés d’avant cette version restent visibles comme acquis antérieurs.

`progress.js` migre les sauvegardes vers le schéma 3 avec la clé historique. Il enregistre ensemble checkpoint, réponse et XP. Le stockage d’une nouvelle session ne remplace pas celui d’une prise de service en pause. Le bilan en texte est volontaire et distinct de l’export JSON complet. Le temps affiché est une estimation plafonnée à 45 secondes entre interactions.

`audio.js` utilise les voix anglaises du navigateur. Les appareils sans synthèse vocale utilisable peuvent poursuivre avec transcription et indication d’aide. La disponibilité des voix locales hors ligne dépend de l’appareil.

## Références de rédaction

- [British Council, present simple](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/present-simple), [past simple](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/past-simple) et [present perfect](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/present-perfect).
- [FAA Pilot/Controller Glossary](https://www.faa.gov/air_traffic/publications/atpubs/pcg_html/) — terminologie aéroportuaire, notamment l’aire de trafic et la voie de circulation.
- [OACI, alphabet radiotéléphonique](https://www.icao.int/sites/default/files/postalhistory/annex_10_aeronautical_telecommunications.htm) — graphies Alfa et Juliett.

## Vérifier et publier

1. Lancer `npm test`. La CI exécute ces contrôles sur chaque envoi et PR, puis déploie les fichiers statiques de `main` sur GitHub Pages.
2. Servir le répertoire avec `python3 -m http.server 4187`. Exécuter `node scripts/browser-qa.mjs` avec Playwright, Chromium et WebKit installés pour les tests locaux. `FRE_PLAYWRIGHT` permet d’indiquer un module installé à part, `FRE_URL` l’URL, et `FRE_SCREENSHOTS` le dossier des captures.
3. Conserver le même numéro de version dans `package.json`, `index.html`, `sw.js` et l’écran Réglages pour chaque nouvelle publication. Le cache PWA et le stockage pédagogique restent indépendants.
4. Vérifier le site public. Sur téléphone physique, vérifier le clavier, l’installation à l’écran d’accueil et les voix seules ou en mode avion.

Les objectifs 500 situations, 1 000 variations et 300 entrées de lexique restent des jalons d’enrichissement. Aucune API, dépendance de production, authentification, ni envoi automatique de données.
