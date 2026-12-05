(function () {
  "use strict";
  const c = window.FRE_CONTENT;
  const sources = {
    atc:["comms","Tour d’exercice","radio-atc",`
Position du trafic|Rescue One, the aircraft is stationary on taxiway Bravo, near the terminal.|Où se trouve l’aéronef ?|Immobilisé sur la voie Bravo, près de l’aérogare.|En mouvement vers l’aérogare.~Sur la piste, devant la caserne.|place~Voie~Bravo~Alpha~Charlie/state~Mouvement~Immobilisé~En mouvement~Non précisé
Indicatif destinataire|Rescue Two, confirm your position.|À qui s’adresse la tour ?|À Rescue Two.|À Rescue One.~À tous les véhicules.|numbers~Destinataire~Rescue Two~Rescue One~Tous les véhicules
Correction de piste|Runway two seven. Correction, runway zero nine.|Quelle piste est finalement mentionnée ?|La piste 09.|La piste 27.~La piste 29.|numbers~Piste retenue~09~27~29
Attendre sans bouger|Rescue Four, hold position.|Quelle est la consigne ?|Rester à sa position actuelle.|Avancer jusqu’au terminal.~Revenir à la caserne.|state~Consigne~Rester sur place~Avancer~Revenir
Vérifier le lieu|Rescue Five, confirm you are at holding point Alpha One.|Que vérifie le contrôleur ?|La présence de Rescue Five au point d’attente Alpha One.|Le nom du terminal.~L’état du trafic en approche.|place~Point d’attente~Alpha One~Alpha Two~Bravo One
Trafic en mouvement|Traffic information: a vehicle is moving on the apron.|Qu’a transmis le contrôleur ?|Une information sur un véhicule en mouvement.|Une autorisation d’entrer sur l’aire de trafic.~Un ordre d’immobiliser le véhicule.|state~Fonction du message~Information de trafic~Autorisation~Ordre d’arrêt
Épeler le repère|Stand designator Delta, Echo, Mike.|Quel repère a été épelé ?|DEM.|DÉN.~DBM.|numbers~Dernière lettre~M~N~B
Répéter une partie|Rescue Three, say again your call sign.|Quel élément faut-il répéter ?|L’indicatif.|La fréquence.~La dernière position du trafic.|state~Élément demandé~Indicatif~Fréquence~Position
Accusé de réception|Rescue Eight, roger.|Qu’indique Roger ?|Le dernier message a bien été reçu.|Le véhicule est autorisé à se déplacer.~Le véhicule a déjà exécuté la demande.|state~Sens~Message reçu~Déplacement autorisé~Demande exécutée
Message à écarter|Disregard my previous message.|Que demande la tour ?|D’ignorer son message précédent.|De répéter le message précédent.~De confirmer la position du véhicule.|state~Action~Ignorer le message précédent~Répéter le message précédent~Confirmer la position
Vérifier l’état de veille|Rescue Six, stand by. I will call you back.|Que faut-il comprendre ?|Attendre que la tour rappelle.|Reprendre le déplacement.~Rappeler la tour immédiatement.|state~Prochain échange~La tour rappellera~Le véhicule rappelle immédiatement~Échange terminé
Demande de collationnement|Rescue One, read back the holding point.|Que demande le contrôleur ?|De redire le point d’attente exactement tel qu’il a été reçu.|De dire seulement Roger.~De donner l’heure du prochain échange.|state~Action~Redire le point d’attente~Dire seulement Roger~Donner l’heure
Véhicule déjà sorti|The maintenance vehicle has vacated the runway.|Quel fait la tour annonce-t-elle ?|Le véhicule de maintenance a quitté la piste.|Il s’apprête à entrer sur la piste.~Il est toujours sur la piste.|negative~Présence sur piste~Le véhicule est sorti~Toujours sur la piste~Entrée imminente
Capacité de réception|Rescue Seven, how do you read?|Sur quoi porte la demande ?|La qualité de réception du message radio.|La lecture d’un horaire.~La visibilité au sol.|state~Sujet~Lisibilité du message radio~Horaire~Visibilité au sol
Sol et interlocuteur|Rescue Three, contact Ground on frequency 121.805.|Quel interlocuteur est demandé ?|Le contrôle au sol.|La tour sur la fréquence actuelle.~L’équipage technique.|state~Interlocuteur~Contrôle au sol~Équipage technique~Agent de piste/numbers~Fréquence~121.805~121.850~121.085
Autorisation rapportée|Tower to Rescue Two. Cross runway zero four.|Qu’a transmis la tour dans cet échange fictif ?|Une autorisation de traverser la piste 04 adressée à Rescue Two.|Une indication de trafic sur la piste 04.~Un ordre destiné à Rescue Four.|state~Type~Autorisation de traverser~Information de trafic~Demande de position/numbers~Destinataire~Rescue Two~Rescue Four~Rescue One
Traversée non autorisée|Rescue Two, negative. Hold short of holding point Alpha One.|Que transmet la tour dans cet échange fictif ?|Un refus et une consigne de rester en deçà du point d’attente Alpha One.|L’autorisation de traverser.~La consigne de gagner Bravo One.|negative~Réponse~Refus~Autorisation~Information seule/place~Repère cité~Alpha One~Bravo One~Alpha Two
Consigne précédente à écarter|Rescue One, disregard my previous message. Hold position.|Que devient le message précédent ?|Il est à ignorer. La tour demande de rester à la position actuelle.|Il est confirmé.~Il a été transféré à un autre véhicule.|negative~Message précédent~À ignorer~Confirmé~Transféré/state~Nouvelle instruction~Rester à sa position~Traverser~Revenir
Blocage signalé|Taxiway Charlie is blocked by a disabled vehicle.|Quelle est la situation sur Charlie ?|La voie est bloquée par un véhicule immobilisé.|La voie est libre.~La piste est bloquée par un avion.|place~Voie~Charlie~Bravo~Alpha/state~Cause signalée~Véhicule immobilisé~Avion en vol~Aucune
Appréciation de réception|Rescue Five, readability three.|Quel niveau de lisibilité est annoncé ?|Trois.|Cinq.~Deux.|numbers~Lisibilité~Trois~Cinq~Deux
Confirmer le dégagement|Rescue Four, report runway vacated.|Quel renseignement devra être transmis à la tour ?|Que la piste est dégagée par le véhicule.|L’heure d’arrivée à la caserne.~Le nom du prochain interlocuteur.|state~Renseignement demandé~Sortie de piste~Heure à la caserne~Indicatif suivant
Demande impossible|Rescue Six, unable to approve your request at this time.|Que signifie la réponse de la tour ?|La demande ne peut pas être approuvée pour le moment.|La demande est approuvée immédiatement.~La demande n’a jamais été reçue.|negative~Approbation~Impossible pour le moment~Accord immédiat~Non mentionnée
Diviser le message|Rescue Eight, say again all after holding point.|Quelle partie faut-il répéter ?|Ce qui vient après « holding point ».|Tout ce qui précède ces mots.~L’intégralité du dernier échange.|state~Partie visée~Après holding point~Avant holding point~Tout l’échange
`],
    pnt:["comms","Équipage technique","radio-pnt",`
Fumée et personnes à bord|We have smoke in the cabin, but no visible flames. There are one hundred and fifty-two people on board.|Qu’as-tu compris ?|Fumée en cabine, aucune flamme visible et 152 personnes à bord.|Des flammes dans le cockpit.~Le moteur droit est en feu et il y a 152 passagers.|state~Signalement~Fumée~Feu visible~Odeur seule/place~Lieu~Cabine~Cockpit~Moteur droit/negative~Flammes visibles~Non~Oui~Non précisé/numbers~Personnes à bord~152~125~150
Type d’avion|The flight deck confirms we are in a Boeing seven eight seven.|Quel type d’aéronef est confirmé ?|Un Boeing 787.|Un Boeing 737.~Un Airbus A350.|state~Type~Boeing 787~Boeing 737~Airbus A350
Carburant et unité|We have approximately three thousand two hundred kilograms of fuel remaining.|Quelle quantité est annoncée ?|Environ 3 200 kilogrammes.|Exactement 3 200 litres.~Environ 2 300 kilogrammes.|numbers~Valeur~3 200~2 300~3 020/units~Unité~Kilogrammes~Litres~Non précisée/certainty~Précision~Estimation~Exacte~Inconnue
Traces au sol|We can see a wet patch beneath the right wing. We do not know what the liquid is.|Que sait l’équipage ?|Une tache humide est visible sous l’aile droite. Le liquide est inconnu.|Le carburant fuit de l’aile gauche.~L’eau provient du train avant.|place~Lieu~Sous l’aile droite~Sous l’aile gauche~Sur le train avant/certainty~Type de liquide~Inconnu~Carburant confirmé~Eau confirmée
Bruit sans vibration|We heard a bang near the left engine. We did not feel any vibration.|Que rapporte l’équipage ?|Un bruit sec près du moteur gauche, sans vibration ressentie.|Une vibration près du moteur droit.~Un bruit dans la cabine, suivi de vibrations.|negative~Vibration ressentie~Non~Oui~Non précisée/place~Bruit~Près du moteur gauche~Près du moteur droit~Dans la cabine
Voyant du train|The landing gear indicator is not showing its usual status. We cannot confirm the position of the gear.|Quel élément reste incertain ?|La position du train d’atterrissage.|L’état du voyant.~La présence de l’équipage.|certainty~Position du train~Non confirmée~Confirmée sortie~Confirmée rentrée
Accès observé|The front passenger door is closed. The rear passenger door is open.|Quelle porte est ouverte ?|La porte passagers arrière.|La porte passagers avant.~Les deux portes.|place~Porte ouverte~Arrière~Avant~Les deux
Information contradictoire|The cabin crew first reported smoke. They now say it was only an unusual smell.|Quel est le dernier signalement ?|Une odeur inhabituelle seulement.|Une fumée plus épaisse.~Des flammes confirmées.|time~Dernier signalement~Odeur inhabituelle~Fumée plus épaisse~Flammes
Information indisponible sur le fret|We have a cargo list, but it does not say whether there are dangerous goods on board.|Que peut-on affirmer ?|La présence de marchandises dangereuses reste inconnue.|La liste confirme leur absence.~La liste confirme leur présence.|certainty~Marchandises dangereuses~Non confirmées~Présentes de façon certaine~Absentes de façon certaine
Besoin d’assistance signalé|The cabin crew say two passengers will need help communicating. Both can read written English.|Quel besoin est rapporté ?|Deux passagers auront besoin d’aide pour communiquer et lisent l’anglais écrit.|Deux personnes ne savent pas lire l’anglais.~Tout l’équipage a besoin d’un interprète.|numbers~Nombre~Deux~Trois~Tout l’équipage/state~Mode compris~Anglais écrit~Aucune lecture possible~Non précisé
Origine encore inconnue|The smoke seems to be coming from the rear galley, but we have not identified the source.|Quel détail faut-il conserver ?|L’office arrière est un lieu présumé et la source reste inconnue.|L’office est la source confirmée.~La fumée vient certainement du cockpit.|certainty~Origine~Présumée, source inconnue~Confirmée dans l’office~Confirmée dans le cockpit
Équipage et passagers|There are eighty-four passengers and six crew members on board.|Combien de personnes sont à bord en tout ?|90 personnes.|84 personnes.~86 personnes.|numbers~Passagers~84~90~86/numbers~Équipage~6~4~10
Porte cargo|Our ground colleague says the cargo door is partly open. We cannot see it from the flight deck.|Qui a signalé la porte entrouverte ?|Un collègue au sol.|Un pilote qui la voit directement.~Un passager arrière.|certainty~Source~Collègue au sol~Observation directe du pilote~Passager
Changement pendant l’attente|The smell has faded, but the cabin crew still report haze at the back.|Qu’est-ce qui a changé ?|L’odeur s’est atténuée. Une brume est toujours signalée à l’arrière.|Brume et odeur ont disparu.~L’odeur s’est renforcée.|time~Odeur~Atténuée~Renforcée~Inchangée/place~Brume signalée~À l’arrière~À l’avant~Nulle part
Avion déplacé auparavant|We were at stand twelve. We are now parked at stand fourteen.|Où est l’avion maintenant ?|Au poste 14.|Au poste 12.~Entre les deux postes.|numbers~Poste actuel~14~12~40/time~Poste précédent~12~14~40
Cabine partiellement visible|We can see the front of the cabin. The rear section is hidden from the flight deck.|Quelle partie n’est pas visible depuis le poste de pilotage ?|L’arrière de la cabine.|L’avant de la cabine.~Toute la cabine.|place~Partie non visible~Arrière cabine~Avant cabine~Toute la cabine
Fenêtre ou pare-brise|There’s a mark on the left windscreen. The side window looks clear.|Où la marque est-elle située ?|Sur la partie gauche du pare-brise.|Sur la fenêtre latérale.~Sur le moteur gauche.|place~Surface~Pare-brise gauche~Fenêtre latérale~Moteur gauche
Compartiment précisé|We were talking about the forward hold, not the rear hold.|De quel compartiment parlait l’équipage ?|De la soute avant.|De la soute arrière.~De la cabine avant.|place~Compartiment cité~Soute avant~Soute arrière~Cabine avant
Sortie photographiée|The cabin crew photographed the overwing exit. The photograph doesn’t show whether it’s open.|Peut-on dire si l’issue est ouverte ?|Non, la photo ne le montre pas.|Oui, la photo la confirme ouverte.~Oui, la photo la confirme fermée.|certainty~État de l’issue~Inconnu~Ouverte avec certitude~Fermée avec certitude
Une mesure en litres|I’m reading the quantity from the ground slip. The figure is nine hundred litres, not kilograms.|Quelle donnée faut-il conserver ?|900 litres d’après le document au sol.|900 kilogrammes annoncés par la cabine.~900 litres estimés visuellement.|units~Unité~Litres~Kilogrammes~Non précisée/certainty~Source~Document au sol~Cabine~Estimation visuelle
Cabine sans fumée signalée|Two passengers reported a smell near row eighteen. Nobody has reported smoke.|Qu’est-ce qui a été signalé ?|Une odeur près de la rangée 18. Aucun signalement de fumée.|De la fumée à la rangée 80.~Une odeur et des flammes visibles.|state~Signalement~Odeur~Fumée~Flammes/numbers~Rangée~18~80~8
Train aperçu par le sol|The ground team can see both main wheels on this side. We haven’t heard anything about the nose gear.|Qu’est-ce qui reste sans information ?|Le train avant.|Les deux roues principales du côté observé.~L’existence de l’équipe au sol.|certainty~Train avant~Pas de renseignement~En bon état confirmé~Endommagé confirmé
Véhicule et avion immobiles|We are stationary. The vehicle ahead of us is moving away.|Quel élément s’éloigne ?|Le véhicule devant l’aéronef.|L’aéronef lui-même.~Les deux.|state~En mouvement~Véhicule devant~L’aéronef~Les deux
Portes distinguées par usage|I said the service door, not the passenger door.|Quel accès le pilote corrige-t-il ?|Il parlait de la porte de service.|Il parlait de la porte passagers.~Il change le numéro de poste.|place~Accès cité~Porte de service~Porte passagers~Sortie du terminal
`],
    patient:["medical","Patient ou accompagnant","patient-listen",`
Vertiges récents|I started feeling dizzy about twenty minutes ago. I’ve never felt like this before.|Qu’a dit le patient ?|Des vertiges depuis environ 20 minutes, sans épisode similaire auparavant.|Un malaise hier, déjà fréquent.~Des nausées depuis 2 heures.|symptom~Sensation~Vertiges~Nausées~Douleur/time~Début~Environ 20 minutes~Environ deux heures~Hier/negative~Épisode similaire~Aucun jusque-là~Déjà arrivé~Non précisé
Respirer en parlant|I’m short of breath. It gets worse when I try to speak.|Quand la gêne augmente-t-elle ?|Quand la personne essaie de parler.|Quand elle se tait.~Uniquement en marchant.|symptom~Sensation~Essoufflement~Vertiges~Nausées/state~Gêne accrue~En parlant~Au repos seulement~En mangeant
Avant et maintenant|It was hard to breathe earlier, but I’m breathing more easily now.|Comment la gêne évolue-t-elle ?|La personne respire plus facilement maintenant.|La gêne commence maintenant.~Elle respire moins facilement qu’avant.|time~Évolution~Elle respire plus facilement~Cela empire~Cela débute
Tête légère|I felt light-headed when I stood up, but I didn’t black out.|Qu’a dit la personne ?|Elle a eu la tête légère debout, sans perdre connaissance.|Elle est tombée dans les pommes.~Elle a décrit une douleur dans la tête.|negative~Perte de connaissance~Non~Oui~Non précisée
Sensation de rotation|The room feels like it’s spinning, even when I keep my head still.|Quelle sensation décrit-elle ?|La pièce semble tourner même quand sa tête ne bouge pas.|Sa tête ne tourne que quand elle marche.~Elle a perdu connaissance.|symptom~Description~Impression de rotation~Somnolence~Perte de connaissance
Première chute|I missed a step. I landed on my right side, but I don’t remember hitting my head.|Qu’est-ce qui reste incertain ?|Si la tête a heurté quelque chose.|Le côté sur lequel la personne est tombée.~La présence d’une marche.|side~Côté rapporté~Droit~Gauche~Non précisé/certainty~Choc à la tête~Inconnu~Confirmé~Exclu
Inquiétude d’un enfant|My belly hurts, and I want my dad to stay here.|Que demande l’enfant ?|Que son père reste auprès de lui.|À boire immédiatement.~Que son père parte.|symptom~Douleur~Au ventre~À la poitrine~Au genou/state~Souhait~Garder son père auprès de lui~Faire partir son père~Boire
Témoin et durée|My friend sat down a few minutes ago. She says she feels sick, but she hasn’t been sick.|Que rapporte l’accompagnant ?|Elle a la nausée sans avoir vomi.|Elle a vomi dès qu’elle s’est assise.~Elle se sent bien.|symptom~Ressenti~Nausée~Vertiges~Douleur/negative~Vomissement~Non~Oui~Inconnu
Allergie déclarée|I’m allergic to latex. I don’t know whether I react to anything else.|Quelle allergie est signalée ?|Au latex.|À la pénicilline.~Aucune allergie.|state~Allergie déclarée~Latex~Pénicilline~Aucune/certainty~Autres allergies~Inconnues~Exclues~Confirmées
Prise récente|I took my usual medicine at breakfast, but I haven’t taken anything since.|Quand a-t-elle pris son traitement habituel ?|Au petit-déjeuner.|Depuis le déjeuner.~Elle ne l’a pas pris.|time~Dernière prise~Petit-déjeuner~Déjeuner~Hier/negative~Prise ultérieure~Non~Oui~Non précisée
Médicament indéterminé|I took a tablet about two hours ago. I don’t remember what it was called.|Quelle information manque ?|Le nom du médicament.|Le délai approximatif.~La forme du médicament.|certainty~Nom~Oublié~Confirmé~Indiqué sur une boîte/time~Délai~Environ 2 h~20 min~Hier
Douleur à l’effort relatée|My chest felt tight while I was carrying my bag. It doesn’t feel tight now.|Que dit-elle sur la gêne ?|La poitrine était serrée en portant le sac, puis la sensation a cessé.|La sensation vient de commencer.~C’était un engourdissement de la main.|symptom~Sensation~Serrement de la poitrine~Engourdissement~Démangeaison/time~Maintenant~Sensation absente~Plus intense~Non précisé
Boire ou manger|I had some water. I haven’t eaten since this morning.|Qu’est-ce qui a été pris récemment ?|De l’eau, avec aucun aliment depuis le matin.|Un repas et pas d’eau.~Seulement du café.|state~Boisson~Eau~Café~Non précisée/negative~Aliment depuis le matin~Non~Oui~Inconnu
Demande de parler lentement|I can understand English, but please speak slowly. I didn’t catch the last part.|Que demande le patient ?|De parler lentement.|De passer immédiatement à une autre langue.~D’écrire son nom.|state~Besoin exprimé~Parler lentement~Changer de langue~Écrire son nom
Préférence écrite|I can read what you write. I can’t hear you clearly with all this noise.|Que peut faire la personne ?|Lire ce qu’on écrit, malgré la gêne auditive dans le bruit.|Bien entendre dans le bruit mais pas lire.~Ni lire ni voir.|state~Moyen compris~Écrit~Parole dans le bruit~Aucun moyen
Amélioration incomplète|My wrist feels better than before, but it still hurts when I turn it.|Que rapporte la personne ?|Le poignet va mieux mais reste douloureux en le tournant.|Le poignet ne fait plus jamais mal.~La douleur est constante et plus forte.|time~Évolution~Amélioration partielle~Disparition complète~Aggravation/state~Déclencheur cité~Tourner le poignet~Bouger la cheville~Parler
Douleur intermittente|The pain comes and goes. I feel fine between the sharp bursts.|Comment est la douleur ?|Elle vient par accès, avec des intervalles sans douleur décrite.|Elle est continue et sourde.~Elle augmente sans interruption.|symptom~Rythme~Par accès~Continue~Un seul épisode
Crainte du malaise|I feel like I might faint. I haven’t passed out.|Que dit la personne ?|Elle a l’impression qu’elle risque de s’évanouir, mais ne s’est pas évanouie.|Elle vient de reprendre connaissance.~Elle n’a signalé aucune sensation de malaise.|certainty~Évanouissement~Redouté, non survenu~Déjà survenu~Redouté uniquement par un témoin
Accompagnant sans certitude|I saw him stumble. I didn’t see what he tripped over.|Quel fait a été observé ?|Il a trébuché, sans que la cause soit vue.|Il a glissé sur de l’eau, fait confirmé.~Il n’a pas trébuché.|certainty~Obstacle~Non vu~Eau confirmée~Marche confirmée/state~Observation~Trébuchement~Perte de connaissance~Vomissement
Réaction à une question|I’m not sure what you mean by numb. My hand feels like it has pins and needles.|Quel ressenti décrit-elle ?|Des fourmillements dans la main.|Une douleur lancinante au coude.~Une perte de sensibilité certaine.|symptom~Ressenti~Fourmillements~Douleur lancinante~Perte certaine de sensibilité/place~Lieu~Main~Coude~Pied
Moment du choc|My head didn’t hurt right after the bump. It started to ache halfway through the flight.|Quand la tête a-t-elle commencé à faire mal ?|À peu près au milieu du vol.|Immédiatement après le choc.~Avant le choc.|time~Début~Au milieu du vol~Immédiatement après le choc~Avant le choc
Appui et cheville|I can put my foot down, but my ankle hurts when I put weight on it.|En quelle circonstance la cheville fait-elle mal ?|Quand la personne prend appui dessus.|Quand elle repose sans appui.~Elle dit ne rien pouvoir poser au sol.|state~Douleur rapportée~Avec appui~Sans appui uniquement~Non décrite
Se retenir dans l’escalier|I grabbed the handrail with both hands. I didn’t hit the floor.|Que dit-elle de la chute ?|Elle s’est retenue à la rampe et n’a pas touché le sol.|Elle a touché le sol avant de se retenir.~Elle s’est retenue avec une seule main.|negative~Contact avec le sol~Non~Oui~Inconnu/numbers~Mains utilisées~Deux~Une~Non mentionné
Deux personnes différentes|My mother feels dizzy. I’m the one with the sore wrist.|Qui a mal au poignet ?|La personne qui parle.|Sa mère.~Les deux personnes.|state~Poignet douloureux~Locuteur~Mère~Les deux/symptom~Ressenti de la mère~Vertiges~Douleur au poignet~Aucun
Premier souvenir|The first thing I remember is someone talking to me. I don’t remember the fall.|De quel événement la personne ne se souvient-elle pas ?|De la chute.|D’une personne qui lui parlait.~De tout ce qui a suivi.|certainty~Souvenir de la chute~Absent~Précis~Complet
Froid et tremblements|I feel cold and I can’t stop shivering, even with my coat on.|Quel ressenti est exprimé ?|Elle a froid et grelotte malgré son manteau.|Elle a trop chaud dans son manteau.~Elle ne sent plus son bras.|symptom~Sensation~Froid et frissons~Trop chaud~Engourdissement du bras
Médicament et habitude|I normally take it before bed. Last night I forgot.|En quoi la veille diffère-t-elle de l’habitude ?|La personne a oublié son traitement hier soir.|Elle l’a pris deux fois hier soir.~Elle le prend toujours le matin.|time~Prise de la veille~Oubliée~Double~Le matin
Antécédent comparable|I had the same trouble last winter, but it never lasted this long.|Quel parallèle fait la personne ?|Elle a déjà eu ce problème, avec une durée plus courte.|C’est la première fois.~Cela avait duré encore plus longtemps.|time~Épisode ancien~Plus court~Plus long~Inexistant
Passager adolescent|My chest doesn’t hurt now. I just feel shaky and scared.|Que ressent la personne maintenant ?|Des tremblements et de la peur, avec aucune douleur thoracique actuelle.|Une douleur thoracique vive.~Une nausée sans autre ressenti.|negative~Douleur à la poitrine maintenant~Non~Oui~Non précisée/symptom~Autre ressenti~Tremblements et peur~Nausée~Engourdissement
Une gêne ancienne|This numb patch on my foot has been there for years. It isn’t new.|Comment situe-t-elle cette zone insensible dans le temps ?|Elle existe depuis des années.|Elle vient d’apparaître.~Elle apparaît seulement aujourd’hui en marchant.|time~Durée~Des années~Depuis quelques minutes~Seulement aujourd’hui
Douleur à l’inspiration|The pain gets sharper when I take a deep breath.|Quand la douleur est-elle plus vive ?|Quand la personne inspire profondément.|Uniquement quand elle retient son souffle.~Quand elle ferme les yeux.|state~Moment~Inspiration profonde~Apnée~Yeux fermés
Nom mal entendu|I can spell my surname if that helps. People often mishear it.|Quelle aide propose la personne ?|Épeler son nom de famille.|Répéter l’adresse.~Écrire sa date de naissance.|state~Élément~Nom de famille~Adresse~Date de naissance
Besoin de pause|I know what happened, but I need a moment before I can tell you.|Que demande implicitement la personne ?|Un peu de temps avant de raconter.|Un changement de lieu.~De répéter toutes les questions.|state~Besoin~Un délai~Changer de lieu~Tout faire répéter
Rythme du malaise|I was fine sitting down. I only started feeling unsteady when I walked.|Quand l’instabilité a-t-elle commencé ?|Quand la personne a commencé à marcher.|Pendant qu’elle était assise.~Avant de s’asseoir.|time~Début~En marchant~En restant assis~Avant de s’asseoir
Plus de signe visible|It was bleeding earlier, but I can’t see any blood now.|Que décrit la personne maintenant ?|Elle ne voit plus de sang actuellement.|Le saignement vient de débuter.~Elle n’a jamais vu de sang.|time~Moment du saignement~Plus tôt~Uniquement maintenant~Jamais/negative~Sang visible maintenant~Non~Oui~Non précisé
Nuance au toucher|It doesn’t hurt if I leave it alone. It’s very tender when I press on it.|Quand la zone est-elle douloureuse ?|Quand la personne appuie dessus.|Sans y toucher.~Uniquement en marchant.|symptom~Sensibilité~À la pression~Spontanée et constante~À la marche seulement
Une parole rapportée|My grandfather says he feels weak. He hasn’t told me if it’s just on one side.|Que connaît l’accompagnant ?|Le grand-père se sent faible. Le côté n’est pas précisé.|La faiblesse est strictement à gauche.~La faiblesse est strictement à droite.|symptom~Ressenti rapporté~Faiblesse~Nausée~Douleur/side~Côté~Non précisé~Seulement gauche~Seulement droit
`],
    ground:["comms","Agent au sol","ground-listen",`
Un repère de rendez-vous|I’m waiting at the information desk, not at the ticket counter.|Où attend l’agent ?|Au bureau d’information.|Au comptoir de vente.~À la sortie des bagages.|place~Lieu~Bureau d’information~Comptoir de vente~Sortie des bagages
Horaire révisé|The shuttle now leaves at quarter past three, not at half past.|À quelle heure part la navette ?|À 3 h 15, selon l’heure annoncée.|À 3 h 30.~À 3 h 45.|numbers~Minutes~15~30~45
Appel déjà passé|I’ve called the duty manager, but I haven’t heard back yet.|Qu’a déjà fait le collègue ?|Il a appelé la personne de permanence, sans réponse pour l’instant.|Il attend avant de l’appeler.~Il a déjà reçu sa réponse.|negative~Réponse reçue~Non~Oui~Non précisée
Équipement disponible|The spare radio is back in the locker. The charger is still missing.|Quel objet manque encore ?|Le chargeur.|La radio de secours.~Le casier.|state~Objet manquant~Chargeur~Radio de secours~Casier
Un signalement indirect|A passenger told me about a smell by the gate. I haven’t noticed it myself.|Qui a perçu l’odeur selon le message ?|Un passager. L’agent ne l’a pas constatée.|L’agent et le passager.~L’agent uniquement.|certainty~Source~Passager~Agent uniquement~Les deux
Consigne de localisation|The kit is between the two seats at the front of the room.|Où se trouve la trousse ?|Entre les deux sièges à l’avant de la pièce.|Sous le siège arrière.~À côté de la porte du fond.|place~Lieu~Entre deux sièges à l’avant~Sous un siège arrière~Au fond près de la porte
Annonce prévue|The cabin crew are checking the rows. They’ll call us when they finish.|Quand appelleront-ils ?|Quand ils auront fini la vérification.|Ils ont déjà appelé.~Avant de commencer.|time~Appel~Après la vérification~Avant la vérification~Déjà passé
Changement de porte|The agent at gate six is expecting the group, but the coach is still outside.|Quelle distinction faut-il retenir ?|L’agent attend à la porte 6 et l’autocar est encore dehors.|Le groupe est déjà à la porte 6.~L’autocar est déjà parti.|numbers~Porte~6~16~7/place~Autocar~Dehors~Parti~Devant la tour
Équipe en route|The maintenance team is on its way from the far hangar. They’ve not arrived yet.|Où en est l’équipe ?|Elle vient du hangar éloigné et n’est pas encore arrivée.|Elle est déjà sur place.~Elle vient de quitter le terminal.|place~Départ~Hangar éloigné~Terminal~Caserne/negative~Arrivée~Pas encore~Déjà arrivée~Non précisée
Objet déplacé|I moved the blanket to the top shelf, above the gloves.|Où est la couverture ?|Sur l’étagère du haut, au-dessus des gants.|Sur celle du bas, sous les gants.~Entre deux paires de gants.|place~Relation~Au-dessus des gants~Sous les gants~Entre les gants
Porte condamnée au public|The gate next to the lift is closed to passengers. The other gate is open.|Quelle porte est fermée aux passagers ?|Celle près de l’ascenseur.|L’autre porte.~Les deux.|place~Accès fermé~Près de l’ascenseur~L’autre porte~Les deux
Un témoin encore attendu|We’re waiting for the person who saw the vehicle. The driver has already given an account.|Qui reste attendu ?|Le témoin qui a vu le véhicule.|Le conducteur.~Les deux.|state~Personne attendue~Le témoin~Le conducteur~Les deux
Registre des messages|I wrote down the time but missed the last word of the message.|Quelle information manque au collègue ?|Le dernier mot du message.|L’heure du message.~Le premier mot du message.|state~Information manquante~Dernier mot~Heure~Premier mot
Un agent sur place|The cleaning team has left. A technician is still beside the lift.|Qui est encore près de l’ascenseur ?|Un technicien.|L’équipe de nettoyage.~Les deux.|state~Interlocuteur présent~Technicien~Équipe de nettoyage~Les deux
Une demande pratique|The passenger asked for a quieter place because they couldn’t hear me at the gate.|Pourquoi la personne a-t-elle demandé un endroit plus calme ?|Elle n’entendait pas bien l’agent à la porte.|Elle ne trouvait pas ses bagages.~Elle cherchait l’accès à l’équipage.|state~Motif~Difficulté à entendre~Bagages perdus~Chercher l’équipage
Blocage de charnière|The technician says the hinge is jammed. The handle still moves.|Quelle pièce est bloquée ?|La charnière.|La poignée.~Les deux pièces.|state~Pièce bloquée~Charnière~Poignée~Les deux
Deux véhicules nommés|The catering truck has moved. The baggage tractor is still beside the stand.|Quel véhicule reste près du poste ?|Le tracteur à bagages.|Le camion de restauration.~Les deux.|state~Véhicule restant~Tracteur à bagages~Camion de restauration~Les deux
Prévenir en arrivant|I’ll give you an update once I’ve reached the terminal.|Quand le collègue transmettra-t-il les nouvelles informations ?|Après son arrivée à l’aérogare.|Avant de partir vers l’aérogare.~Il les a déjà transmises.|time~Moment~À l’arrivée~Avant le départ~Déjà fait
Un modèle non confirmé|The passenger thinks it was a small aircraft, but they couldn’t identify the type.|Quelle certitude a-t-on sur le type d’appareil ?|Il n’a pas été identifié.|Il s’agissait d’un ATR, avec certitude.~C’était avec certitude un gros-porteur.|certainty~Type~Non identifié~ATR confirmé~Gros-porteur confirmé
Observation opposée|I heard a metallic noise. My colleague didn’t hear anything from the other side.|Que rapporte le collègue placé de l’autre côté ?|Il dit n’avoir rien entendu.|Il a aussi entendu le bruit métallique.~Il a entendu une annonce.|negative~Bruit entendu par le collègue~Non~Oui~Non précisé
`],
    station:["station","Collègue de garde","ground-listen",`
Relève du matin|The next crew arrives before eight, but the briefing starts at eight fifteen.|Quand commence le briefing ?|À 8 h 15.|Avant 8 h.~À 8 h 50.|numbers~Briefing~8 h 15~Avant 8 h~8 h 50
Registre signé|Maya signed the log before she left. I still need to add the vehicle number.|Que reste-t-il à ajouter ?|Le numéro du véhicule.|La signature de Maya.~L’heure du briefing.|state~Élément manquant~Le numéro du véhicule~La signature~L’heure
Lampe de réserve|The lamp in my locker doesn’t work, but the one on the shelf does.|Quelle lampe fonctionne ?|Celle sur l’étagère.|Celle dans le casier.~Aucune des deux.|place~Lampe en état~Sur l’étagère~Dans le casier~Aucune
Deux boîtes|The gloves are in the blue box. The empty box is beside the door.|Où sont les gants ?|Dans la boîte bleue.|Dans la boîte vide près de la porte.~Sur la porte.|place~Lieu~Boîte bleue~Boîte vide~Sur la porte
Libérer le bureau|I put the maps in the top drawer to clear the desk.|Où sont les cartes ?|Dans le tiroir du haut.|Sur le bureau.~Dans le tiroir du bas.|place~Repère~Tiroir du haut~Sur le bureau~Tiroir du bas
Travail en cours|We have counted the hand-held radios. We’re still checking the spare batteries.|Quelle tâche est encore en cours ?|La vérification des batteries de rechange.|Le comptage des radios.~Le tri des casques.|time~Tâche en cours~Vérifier les batteries~Compter les radios~Trier les casques
Camion de réserve|The reserve vehicle is in the second bay. The other bay is empty.|Où stationne le véhicule de réserve ?|Dans le deuxième emplacement du garage.|Dans le premier emplacement.~En dehors du garage.|numbers~Emplacement~Deuxième~Premier~Non précisé
En deux morceaux|I have the radio, but I left its charger in the office.|Quel objet reste au bureau ?|Le chargeur.|La radio.~Le casque.|state~Objet au bureau~Chargeur~Radio~Casque
Passer le message|I told the incoming crew about the missing key. They already had a spare.|Que savait-on de l’équipe de relève ?|Elle disposait déjà d’une clé de secours.|Elle n’avait aucune clé.~Elle devait rendre la seule clé.|state~Situation~Clé de secours disponible~Aucune clé~Clé à rendre
Une réunion reportée|The afternoon meeting is postponed until tomorrow. The morning handover will go ahead.|Quelle réunion est reportée ?|Celle de l’après-midi.|La relève du matin.~Les deux rendez-vous.|time~Rendez-vous déplacé~Réunion de l’après-midi~Relève du matin~Les deux
`],
    airport:["airport","Agent aéroportuaire","ground-listen",`
Bagages déplacés|Oversized bags are waiting at belt seven, not at the main carousel.|Quel repère est indiqué ?|Le tapis 7.|Le tapis principal.~Le tapis 17.|numbers~Tapis~7~17~Le principal
Trajet indiqué|The meeting point is just past the glass doors, on your left.|Où est le point de rendez-vous ?|Juste après les portes vitrées, à gauche.|Avant les portes, à droite.~Dans l’ascenseur.|side~Direction~Gauche~Droite~Non précisée/place~Repère~Après les portes~Avant les portes~Dans l’ascenseur
Ouverture annoncée|The west entrance will reopen after the last bus leaves.|Quand l’entrée ouest rouvrira-t-elle ?|Après le départ du dernier bus.|Avant le départ du dernier bus.~À l’arrivée du premier bus.|time~Moment~Après le départ du dernier bus~Avant son départ~À l’arrivée du premier bus
À quel niveau ?|The viewing area is one floor above the arrivals hall.|Où se trouve la zone d’observation ?|Un étage au-dessus des arrivées.|Au même étage.~Un étage sous les arrivées.|place~Niveau~Au-dessus~Au même étage~Au-dessous
Pas de tapis en service|The belt is switched off. Please ask at the desk next to it.|Que dit-on de l’état du tapis ?|Il est à l’arrêt.|Il tourne lentement.~Il repart dans dix minutes.|state~État du tapis~À l’arrêt~En mouvement lent~Redémarrage confirmé
Relais de navette|There are two shuttle stops. The one by the hotel is closed today.|Quel arrêt est fermé ?|Celui près de l’hôtel.|Celui près du terminal.~Les deux.|place~Arrêt fermé~Près de l’hôtel~Près du terminal~Les deux
Badge visiteur|Visitors collect their badges from the small office behind reception.|Où retirer les badges visiteurs ?|Au petit bureau derrière l’accueil.|Au comptoir devant l’accueil.~Au parking visiteurs.|place~Lieu~Bureau derrière l’accueil~Comptoir devant l’accueil~Parking
Ascenseur dans l’autre hall|This lift goes down to parking. The lift in the other hall goes to the departures level.|Quel ascenseur dessert les départs ?|Celui dans l’autre hall.|Celui qui descend au parking.~Aucun des deux.|place~Ascenseur des départs~Autre hall~Celui du parking~Aucun
Embarquement différé|The boarding time has changed. The gate number is still the same.|Quelle information a changé ?|L’heure d’embarquement.|Le numéro de la porte.~Les deux.|state~Information modifiée~Heure d’embarquement~Porte~Les deux
Guider une visite|The covered walkway ends opposite the south entrance.|Où débouche la passerelle couverte ?|En face de l’entrée sud.|Sous l’entrée nord.~Dans le parking du personnel.|place~Repère final~Face à l’entrée sud~Sous l’entrée nord~Parking du personnel
`],
    aircraft:["aircraft","Collègue près de l’aéronef","ground-listen",`
Observation extérieure|From here I can see the right wingtip, but the left one is hidden from view.|Quelle partie est visible ?|L’extrémité de l’aile droite.|Celle de l’aile gauche.~Les deux extrémités.|side~Côté visible~Droit~Gauche~Les deux
Observation datée|There was a small puddle under the nose earlier. It isn’t visible from here now.|Qu’indique le message sur le présent ?|La flaque n’est plus visible depuis la position du collègue.|La flaque a certainement disparu.~Une nouvelle flaque est confirmée sous la queue.|certainty~État connu~Plus visible d’ici~Disparition confirmée~Nouvelle flaque confirmée
Trappe et porte|The small service hatch is open. The passenger door beside it is closed.|Quel accès est ouvert ?|La petite trappe de service.|La porte passagers voisine.~Les deux accès.|state~Accès ouvert~Trappe de service~Porte passagers~Les deux
Près du train|The photograph shows a mark next to the main landing gear, not on the wheel itself.|Où est la marque sur la photo ?|À côté du train principal.|Sur la roue elle-même.~Sur le train avant.|place~Emplacement~À côté du train principal~Sur la roue~Sur le train avant
Une soute encore masquée|The front hold is visible from this side. The wing hides the rear hold from view.|Qu’est-ce qui masque la soute arrière ?|L’aile.|Le train avant.~Un véhicule.|state~Élément qui masque~L’aile~Le train avant~Un véhicule
Observation ponctuelle|I briefly saw vapour behind the aircraft. I can’t see it any more.|Quel état actuel est décrit ?|La vapeur n’est plus visible pour le collègue.|La vapeur est toujours visible devant l’avion.~Le collègue confirme un feu à l’arrière.|negative~Vapeur visible maintenant~Non~Oui~Non précisé/place~Lieu initial~Derrière l’aéronef~Devant l’aéronef~Sous la cabine
Marque sur le fuselage|The mark is above the windows, not between them.|Où la marque est-elle située ?|Au-dessus des hublots.|Entre les hublots.~Sous les hublots.|place~Position~Au-dessus~Entre~Au-dessous
Distance sans unité|The colleague estimated a distance of about twenty, but didn’t say in what units.|Que manque-t-il à l’estimation ?|L’unité de mesure.|La valeur approximative.~L’identité du collègue.|units~Unité~Non donnée~Mètres confirmés~Pieds confirmés/numbers~Valeur annoncée~Environ 20~Environ 12~Exactement 200
Roues partiellement visibles|The picture shows two wheels clearly. I can’t tell whether there are others behind them.|Combien de roues sont clairement visibles ?|Deux, sans certitude sur le total.|Deux exactement au total.~Quatre roues au total.|numbers~Roues clairement visibles~Deux~Quatre~Aucune/certainty~Total~Non confirmé~Deux confirmé~Quatre confirmé
Relever le détail de la dérive|The tail is visible, but the lettering on it can’t be read from here.|Que ne peut-on pas lire ?|Le marquage sur la queue.|Le nom du terminal.~L’heure du dernier message.|negative~Marquage lisible d’ici~Non~Oui~Effacé avec certitude
`]
  };
  const unitSkills = {
    state:"brief-detail", place:"brief-place", side:"brief-side", numbers:"brief-number",
    units:"brief-unit", time:"brief-time", negative:"brief-negative", certainty:"brief-certainty", symptom:"brief-symptom"
  };
  const skills = {
    "radio-atc":"Compréhension de la tour", "radio-pnt":"Compréhension des équipages",
    "patient-listen":"Compréhension des patients", "ground-listen":"Compréhension des collègues", "brief-detail":"Repérage de détails à l’oral",
    "brief-place":"Localisations entendues", "brief-side":"Latéralité", "brief-number":"Nombres entendus", "brief-unit":"Unités entendues",
    "brief-time":"Horaires et chronologie", "brief-negative":"Négations entendues", "brief-certainty":"Certitude et information manquante",
    "brief-symptom":"Symptômes exprimés", "brief-fr":"Restitution en français", "brief-en":"Restitution en anglais",
    "brief-response":"Réponse écrite après écoute", "brief-multiple":"Compréhension de plusieurs informations", "symptom-map":"Association symptôme-localisation"
  };
  c.concepts.push(...Object.entries(skills).map(([id,label]) => ({ id,label,fieldPractice:true,logic:"Repère les éléments cités et vérifie ceux dont tu n’es pas sûr." })));
  Object.assign(c.mechanics,{ briefing:"Compréhension et restitution", placement:"Localisation des symptômes" });
  c.audioTypes.push("briefing");
  const levels = [
    ["discover","Découverte","Écoute en lisant"],
    ["fr","Restitution en français","Identifie le sens général"],
    ["en","Compréhension en anglais","Repère une reformulation"],
    ["units","Informations séparées","Isole les faits essentiels"],
    ["free-fr","Restitution libre en français","Compare avec les éléments attendus"],
    ["free-en","Restitution libre en anglais","Reformule avec tes mots"],
    ["respond","Réponse à l’interlocuteur","Choisis une relance pertinente"],
    ["relay","Conversation et relais","Croise les informations entre interlocuteurs"]
  ];
  const english = {
    "ATC-01":["The aircraft is not moving.","The aircraft is moving.","The aircraft has left the airport."],
    "ATC-04":["Stay where you are.","Go to the terminal.","Return to the station."],
    "ATC-09":["The message was received.","Permission was given.","The instruction was carried out."],
    "ATC-10":["Ignore the last message.","Repeat the last message.","Confirm your position."],
    "PNT-02":["It is a Boeing 787.","It is a Boeing 737.","It is an Airbus A350."],
    "PNT-05":["The crew did not feel any vibration.","The crew felt vibration.","The crew saw flames."],
    "PNT-07":["The rear passenger door is open.","The front passenger door is open.","Both doors are open."],
    "PATIENT-03":["Breathing is easier now.","Breathing is harder now.","The problem started just now."],
    "PATIENT-14":["Please speak more slowly.","Please speak louder.","Please write down my name."],
    "GROUND-03":["They have not had a reply yet.","They have not called yet.","They have had a reply."],
    "STATION-04":["The gloves are in the blue box.","The gloves are by the door.","The blue box is empty."],
    "AIRPORT-04":["One floor above arrivals.","At arrivals level.","One floor below arrivals."],
    "AIRCRAFT-04":["Beside the main landing gear.","On the wheel.","Beside the nose landing gear."]
  };
  const responses = {
    "ATC-01":["Could you confirm the taxiway designator?","Could you say what time the briefing is?","Could you confirm the aircraft type?","Tu veux confirmer le nom de la voie de circulation."],
    "ATC-03":["Say again the runway designator.","Say again your call sign.","Say again the holding point.","Tu veux faire répéter la piste corrigée."],
    "PNT-01":["Can you confirm the total number of people on board?","Which door is open?","What was your departure time?","Tu veux confirmer le total, équipage compris."],
    "PNT-03":["Could you repeat the fuel figure in kilograms?","Could you repeat the aircraft type?","How many people are on board?","Tu veux vérifier le nombre et l’unité du carburant."],
    "PNT-04":["Can you confirm which side of the aircraft?","What time did the flight leave?","Is the terminal open?","Tu veux vérifier le côté de l’aéronef où le liquide a été observé."],
    "PATIENT-01":["Can you tell me what it feels like?","Which knee hurts?","Can you show me the gate?","Tu veux que le patient décrive ses vertiges."],
    "PATIENT-04":["Did you feel like you might faint?","Did you hurt your knee?","Did you have lunch at the gate?","Tu veux préciser la sensation de malaise."],
    "PATIENT-06":["Do you remember how you landed?","Is the flight leaving soon?","Which medicine do you usually take?","Tu veux clarifier la façon dont la personne est tombée."],
    "PATIENT-11":["Do you have the packet with you?","Which door is open?","Can you point to the tower?","Tu veux retrouver le nom du médicament en demandant l’emballage."],
    "GROUND-05":["Did the passenger say exactly where?","What colour is the charger?","How much fuel is on board?","Tu veux savoir si le passager a donné un emplacement précis."],
    "STATION-02":["Which vehicle number should I add?","What did Maya have for breakfast?","Which bus goes to the airport?","Tu veux connaître le numéro à inscrire."],
    "AIRPORT-01":["Could you confirm the belt number?","Which runway is open?","What time are you going home?","Tu veux confirmer le numéro du tapis."]
  };
  const relays = {
    "ATC-01":["Agent au sol","I can see the same aircraft from the terminal window.","place","Point d’observation de l’agent","Fenêtre de l’aérogare","Depuis la tour","Depuis la caserne"],
    "ATC-03":["Collègue","I heard the correction, but not the call sign.","negative","Indicatif entendu par le collègue","Non","Oui","Non mentionné"],
    "ATC-06":["Agent au sol","I heard a traffic report. I did not hear a clearance.","negative","Autorisation entendue par l’agent","Non","Oui","Il dit ne pas avoir écouté"],
    "PNT-01":["Cabine","The smoke is thickest near the rear galley. I still can’t see flames.","place","Fumée la plus épaisse selon la cabine","Près de l’office arrière","Dans le poste de pilotage","Près de la porte avant"],
    "PNT-04":["Agent au sol","I can see the patch too. It’s beside a yellow line; I can’t identify the liquid.","place","Repère ajouté par l’agent","Une ligne jaune","Un véhicule jaune","Un hangar"],
    "PNT-08":["Cabine","The smell is strongest near the front galley. We’re still not seeing any smoke.","place","Lieu ajouté par la cabine","Près de l’office avant","Près de l’office arrière","Près du cockpit"],
    "PATIENT-06":["Accompagnant","I saw the fall from a distance. I could not see whether their head hit anything.","place","Point de vue du témoin","Il a vu la scène de loin","Il était juste à côté","Il n’était pas sur place"],
    "PATIENT-08":["Patiente","I feel nauseous, but I haven’t vomited. I’m more comfortable sitting down.","state","Position préférée de la patiente","Assise","Debout","En marchant"],
    "PATIENT-11":["Accompagnant","I don’t know the name. The packet isn’t with us.","negative","Emballage disponible","Non","Oui","Non mentionné"],
    "GROUND-09":["Personnel technique","We left the far hangar a moment ago. We’re on foot.","state","Déplacement de l’équipe","À pied","En véhicule","Immobile"],
    "GROUND-12":["Collègue","The witness is still on the way. She’s coming from baggage reclaim.","place","Lieu de départ du témoin","Livraison des bagages","Porte du terminal","Caserne"],
    "AIRCRAFT-02":["Collègue","I can’t see the area from my side. I’m standing behind the aircraft.","place","Position du collègue","Derrière l’aéronef","Près du nez","Au terminal"]
  };
  const explanations = {
    "ATC-01":"« Stationary » signifie immobilisé. « Near » signifie à proximité. Le message indique une position et ne donne aucune autorisation.",
    "ATC-09":"« Roger » confirme la réception du dernier message. Il ne donne aucune autorisation et ne remplace pas un collationnement demandé.",
    "ATC-12":"« Read back » demande de répéter exactement la partie spécifiée du message. Ici, c’est le point d’attente.",
    "ATC-16":"Dans cet échange fictif, « cross runway zero four » vise Rescue Two et la piste 04. L’indicatif et la piste font partie de l’information à restituer.",
    "ATC-17":"« Negative » signale ici un refus. « Hold short of » demande de rester en deçà du repère cité.",
    "ATC-18":"« Disregard » demande d’ignorer le message précédent. « Hold position » demande de rester à sa position actuelle.",
    "PNT-01":"« People on board » désigne toutes les personnes à bord, équipage compris. « No visible flames » indique qu’aucune flamme n’est visible.",
    "PNT-04":"Une tache est observée. Le type du liquide n’est pas confirmé.",
    "PNT-11":"« Seems » signale une impression. « Have not identified » indique que la source reste inconnue.",
    "PATIENT-01":"« About » indique une estimation. « I’ve never felt like this before » indique l’absence d’expérience similaire jusque-là.",
    "PATIENT-08":"Dans cet échange, « feels sick » signifie avoir la nausée. « Hasn’t been sick » indique que la personne n’a pas vomi.",
    "PATIENT-16":"« Better than before » indique une amélioration. « Still » indique que la gêne persiste dans la circonstance citée.",
    "PATIENT-18":"« Might faint » exprime un évanouissement possible. « Haven’t passed out » indique que la personne n’a pas perdu connaissance.",
    "GROUND-05":"Le signalement vient d’un passager. « Myself » marque l’observation personnelle que l’agent dit ne pas avoir faite."
  };

  const originals = [];
  const variants = [];
  const items = [];
  for (const [channel,[universe,speaker,concept,rows]] of Object.entries(sources)) {
    for (const [index,row] of rows.trim().split("\n").entries()) {
      const [title,audio,prompt,answer,options,details] = row.split("|");
      const id = channel.toUpperCase() + "-" + String(index + 1).padStart(2,"0");
      const units = details.split("/").map((detail) => {
        const [kind,label,answer,...distractors] = detail.split("~");
        return { kind,label,answer,options:[answer,...distractors],concept:unitSkills[kind] };
      });
      const message = { id,channel,universe,speaker,concept,title,audio,prompt,answer,choices:[answer,...options.split("~")],units };
      items.push(message);
      originals.push(make(message,"fr",false));
      for (const [mode] of levels) {
        if (mode === "fr" || (mode === "en" || mode === "free-en") && !english[id] ||
            mode === "respond" && !responses[id] || mode === "relay" && !relays[id]) continue;
        variants.push(make(message,mode,true));
      }
    }
  }
  function make(message, mode, variant) {
    const { id,channel,universe,speaker,concept,title,audio,prompt,answer,choices,units } = message;
    const response = responses[id];
    const englishMode = mode === "en" || mode === "free-en";
    const free = mode === "free-fr" || mode === "free-en";
    const byUnit = mode === "units" || mode === "relay";
    const alternatives = mode === "free-en" ? ({
      "ATC-01":["The aircraft is stationary.","It isn’t moving.","It is not moving."],
      "ATC-04":["Hold position.","Remain where you are."], "PNT-07":["The back passenger door is open.","The rear door is open."],
      "PATIENT-03":["I’m breathing more easily now.","The patient is breathing more easily now."],
      "GROUND-03":["They haven’t heard back yet.","They haven’t received a reply."],
      "AIRPORT-04":["It’s one floor above the arrivals hall.","The viewing area is above the arrivals hall."],
      "AIRCRAFT-04":["It’s next to the main landing gear.","The mark is beside the main landing gear."]
    })[id] || [] : [];
    const reference = mode === "respond" ? response[0] : englishMode ? english[id][0] : answer;
    const options = free || byUnit ? [] : mode === "respond" ? response.slice(0,3) : englishMode ? english[id] : choices;
    const primary = free ? (englishMode ? "brief-en" : "brief-fr") : mode === "respond" ? "brief-response" : byUnit ? "brief-multiple" : concept;
    const relay = mode === "relay" ? relays[id] : null;
    const facts = relay ? [...units,{ kind:relay[2],label:relay[3],answer:relay[4],options:relay.slice(4),concept:unitSkills[relay[2]] }] : units;
    const englishTargets = {
      "ATC-01":"L’aéronef est-il en mouvement ?", "ATC-04":"Que demande la tour ?", "ATC-09":"Quel est le sens du message ?",
      "ATC-10":"Que demande la tour ?", "PNT-02":"De quel type est l’aéronef ?", "PNT-05":"L’équipage a-t-il ressenti des vibrations ?",
      "PNT-07":"Quelle porte passagers est ouverte ?", "PATIENT-03":"Comment la personne respire-t-elle maintenant ?",
      "PATIENT-14":"Que demande la personne ?", "GROUND-03":"L’agent a-t-il reçu une réponse ?",
      "STATION-04":"Où trouve-t-on les gants ?", "AIRPORT-04":"Où est la zone d’observation ?", "AIRCRAFT-04":"Où se trouve la marque ?"
    };
    return c.make("C4-" + id + (variant ? "-" + mode : ""),universe,primary,"briefing",title,
      (mode === "respond" ? response[3] : "Message fictif · " + speaker),
      mode === "free-en" ? "Restitue en anglais l’information demandée. " + englishTargets[id] : mode === "free-fr" ? "Restitue en français les informations essentielles avec tes mots." :
      byUnit ? "Indique les informations que tu as entendues, une par une." : mode === "respond" ? "Quelle relance poserais-tu ?" :
      mode === "en" ? "Choisis la reformulation en anglais. " + englishTargets[id] : mode === "discover" ? "Écoute en lisant. " + prompt : prompt,
      reference,options,explanations[id] || "Repère le fait cité, son contexte et le degré de certitude.",{
        family:"C4-"+id,variant,difficulty:free || byUnit || mode === "respond" ? 2 : 1,alternatives,
        channel,audio,open:free,brief:{ mode,speaker,units:facts,english:englishMode || mode === "respond",relay:relay?.slice(0,2),concept }
      });
  }
  c.original.push(...originals);
  window.FRE_VARIATIONS.push(...variants);
  window.FRE_LISTENING = { items,originals,variants,levels };
}());
