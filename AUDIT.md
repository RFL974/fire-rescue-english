# Audit pédagogique 5.0

## Corpus examiné

Le relevé couvre les 2 413 activités de la version 4.0.1, leurs généalogies et les neuf situations de référence ajoutées pour les points fondamentaux. Il contrôle aussi les 576 entrées de lexique, 22 épisodes et 22 planches. L’exécution de `npm run audit` contrôle les contrats, les références et alternatives, les choix, les mots à reconstruire, les branches, les unités de sens, les repères visuels, la latéralité de face et de dos et la concordance des dictées.

| Décision | Nombre |
|---|---:|
| Exercices existants corrigés individuellement | 23 |
| Dictées remplacées au même identifiant | 23 |
| Variantes désactivées et conservées pour la reprise | 1 033 |
| Situations de référence ajoutées | 9 |
| Exercices actifs contrôlés par règles et restant à relire individuellement | 1 334 |
| Exercices actifs au total | 1 389 |

Les variantes de citation en série sont retirées. Les dictées conservées par sélection éditoriale prononcent le message seul. Le badge garde son identité et corrige la confusion entre déterminant et pronom possessifs. Des propositions et retours en dialogue ont été révisés pour douze scènes anatomiques, la clarification avec un patient, la localisation avec un équipage et les échanges fictifs avec la tour. Les exercices audio masqués utilisent des titres qui ne livrent pas l’information à retrouver.

### Procédure de relecture individuelle

1. Lire le contexte, la consigne et le message à afficher ou à prononcer avant de regarder la correction. Identifier le renseignement à comprendre, l’action demandée et la compétence réellement sollicitée.
2. Vérifier la grammaire, la traduction du sens, le registre et la crédibilité du propos. Écouter le message sur le navigateur et comparer la transcription. Vérifier les nombres, les unités, la latéralité, les conditions, l’auteur de l’observation et les négations.
3. Chercher plusieurs réponses naturellement compatibles. Vérifier les contraintes annoncées pour la production grammaticale. Relire le rôle de chaque proposition et vérifier les indices involontaires.
4. Répondre comme débutant, y compris avec un mot oublié, une formulation correcte hors consigne et une erreur importante. Lire la correction et vérifier le transfert vers l’exercice de réutilisation.
5. Vérifier la charge de travail et la compatibilité avec la progression de la mission. Marquer l’identifiant relu, à corriger, ambigu, en attente ou désactivé. Reclasser une série dont la règle commune rend la consigne artificielle.

Le registre produit avec `FRE_AUDIT_OUTPUT=registre.json npm run audit` donne un état pour chaque identifiant. « Contrôlé par règles » signifie que les contrôles exécutables passent. La lecture individuelle de ces contenus et la validation par un intervenant indépendant restent ouvertes.

## Moteur et limites

`language.js` normalise les variations de surface et quelques équivalences contrôlées. La dictée identifie aussi une transcription incomplète ou différente. Le moteur reconnaît des schémas ciblés, notamment DID suivi d’un passé, HAVE suivi d’une forme inadaptée, inversion dans une question directe, BE pour l’âge, choix de l’article, possessif et adjectif/adverbe. Les corrections s’appuient sur les mots entrés et proposent un second angle si le même écart revient.

Les unités sémantiques libres utilisent des formulations bornées qui conservent leurs relations. La fumée est associée à sa localisation et distincte de la présence de flammes. Le nombre de personnes et leur nature restent liés. Les modèles distinguent aussi la valeur et l’unité de carburant, une quantité non communiquée, un symptôme, sa zone et son côté. Les contradictions déclarées sur d’autres exercices sont propres à leur contexte. Les formulations trop libres sont envoyées vers une clarification ou une grille d’auto-évaluation. La reconnaissance générale d’une conversation ouverte et l’évaluation de la prononciation restent hors de portée.

Une micro-activité facultative ne modifie ni les XP ni le nombre d’étapes. Une difficulté observée dans deux familles peut modifier une seule étape encore à venir d’une mission personnalisée. La date de révision et le statut des compétences restent distincts des aides, des réponses incertaines et des réponses hors consigne.

L’approche retenue repose sur des règles vérifiables qui tiennent hors ligne dans les ressources existantes. Un modèle local de langage volumineux aurait ajouté un coût de chargement, de calcul et de validation, sans preuve qu’il améliorerait ici les décisions les plus sensibles. Les exemples de réponses restent locaux. Ils ne sont joints au bilan que sur demande.

## Corpus de vérification

Les tests distinguent la catégorie attendue du fait d’accepter automatiquement une réponse. Une formulation valable laissée à comparer est un faux négatif d’acceptation, même si la décision de prudence correspond au comportement attendu. Le corpus rédigé pour le projet ne simule pas toute la variété des réponses de vrais apprenants.

| Mécanique | Réponses | Classement attendu | Faux positifs d’acceptation | Réponses valides à comparer |
|---|---:|---:|---:|---:|
| Dictée | 17 | 17 | 0 | 0 |
| Écriture, grammaire et traduction | 58 | 58 | 0 | 2 |
| Unités de sens libres | 43 | 43 | 0 | 2 |
| Restitution libre | 6 | 6 | 0 | 1 |
| Dialogue | 7 | 7 | 0 | 0 |
| Total | 131 | 131 | 0 | 5 |

Les tests ciblés couvrent aussi la reprise après migration, l’absence de double comptage, le remplacement d’une étape de mission et la conservation des traces historiques. La mesure de réactivité prend pour départ la validation dans le navigateur et constate le retour dans le DOM ainsi que le prochain callback d’animation. Elle dépend du matériel. La simulation de 390 × 844 réalisée sur ordinateur ne fournit aucune mesure du délai sur un iPhone ou un Android physique.

## Références de correction

- Pronoms possessifs et distinction entre la forme avec ou sans nom. [LearnEnglish, British Council](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/possessives-pronouns)
- Questions au passé avec DID, ordre de la question directe et participe passé après HAVE dans le present perfect. [Past simple](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/past-simple) · [Pronouns in questions](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/pronouns-questions) · [Present perfect](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/present-perfect)
- Vocabulaire aéronautique, anatomique et de communication avec les patients. [Registre du projet](SOURCES.md)
