(function () {
  "use strict";
  const c = window.FRE_CONTENT;
  const banks = {
    station:`
possessive|Mes gants sont dans le casier du haut.|[My] gloves are in the top locker.
agreement|Le briefing commence avant la relève.|The briefing [starts] before the handover.
perfect|Nous avons déjà signé le registre.|We [have] already signed the logbook.
past|J’ai retrouvé le carnet dans la salle de repos.|I [found] the notebook in the break room.
continuous|Les deux équipes comparent les listes.|The two crews [are comparing] their lists.
prepositions|La trousse se trouve entre les deux sièges.|The kit is [between] the two seats.
quantity|Il ne reste que quelques feuilles dans le bloc.|There are only [a few] sheets left on the pad.
have|Le véhicule de réserve a un marquage différent.|The spare vehicle [has] a different marking.
questions|Où rangez-vous les batteries chargées ?|Where [do] you keep the charged batteries?
did|Qui a laissé la porte du vestiaire ouverte ?|Who [left] the locker room door open?
articles|Il me faut une lampe qui fonctionne.|I need [a] working torch.
present|Elle note la température chaque matin.|She [records] the temperature each morning.
can|On voit le tableau depuis la baie vitrée.|We [can] see the noticeboard from the window.
modals|Tu devrais demander quelle fiche a changé.|You [should] ask which sheet has changed.
future|Je demanderai l’horaire au prochain briefing.|I [will] ask about the schedule at the next briefing.
negation|Notre radio de secours ne s’allume pas.|Our spare radio [does not] switch on.
there|Il y a un message sur le tableau de garde.|[There is] a message on the duty board.
pronouns|Ces bottes sont à eux.|These boots are [theirs].
manner|Elle parle assez distinctement pour que je comprenne.|She speaks [clearly] enough for me to understand.
order|Notre collègue vérifie la liste après la réunion.|Our colleague [checks] the list after the meeting.
possessive|À quelle équipe appartient cette clé ?|[Whose] key is this?
reading|Le vestiaire ferme à dix-huit heures le vendredi.|The changing room closes at [six p.m.] on Fridays.
vocabulary|L’étiquette est devenue illisible.|The label has become [unreadable].
quantity|Ce sac est moins lourd que celui que je portais.|This bag is [lighter] than the one I was carrying.
past|Ils ont gardé une copie du rapport.|They [kept] a copy of the report.
continuous|Le responsable prépare un exercice de langue.|The supervisor [is preparing] a language exercise.
perfect|Le plan mural a changé depuis lundi.|The wall map [has changed] since Monday.
negation|La clé de l’armoire n’est pas à sa place.|The cupboard key [is not] in its usual place.
articles|La nouvelle recrue apporte un registre ancien.|The new recruit brings [an] old logbook.
agreement|Le responsable de garde fait le point après le déjeuner.|The shift supervisor [reviews] the situation after lunch.
future|La prochaine équipe arrive dans une heure.|The next crew [is arriving] in an hour.
did|Avez-vous noté le nom de la personne qui a appelé ?|[Did] you write down the caller’s name?
have|Avez-vous un autre exemplaire de la fiche ?|[Do you have] another copy of the sheet?
imperative|Relis le titre avant de classer la fiche.|[Read] the title again before filing the sheet.
can|Pourrais-tu me montrer où se trouve la salle ?|[Could] you show me where the room is?
present|Le cahier contient les notes de la semaine.|The notebook [contains] this week’s notes.
possessive|Leur carte est rangée de l’autre côté du bureau.|[Their] map is kept on the other side of the office.
prepositions|Il y a une horloge au-dessus de la porte.|There is a clock [above] the door.
quantity|Ce compartiment est assez large pour les deux sacs.|This compartment is [wide enough] for both bags.
past|Le collègue m’a prêté un stylo au briefing.|My colleague [lent] me a pen at the briefing.
perfect|Le dernier appel n’a pas encore été inscrit.|The last call [has not been entered] yet.
reading|Le panneau indique que la salle est réservée.|The sign says the room is [booked].
vocabulary|Un uniforme propre est suspendu près du casier.|A clean [uniform] is hanging near the locker.
continuous|Les collègues attendent dans la salle de réunion.|Our colleagues [are waiting] in the meeting room.
modals|Chaque visiteur doit signer le registre selon la consigne de cette visite.|Every visitor [must] sign the logbook for this visit.
direction|Le bureau est sur la droite quand tu sors du vestiaire.|The office is [on your right] as you leave the changing room.
questions|À quelle heure changez-vous d’équipe demain ?|What time [are you changing] crews tomorrow?
manner|L’étiquette a été écrite à la main.|The label was written [by hand].
reading|La réunion est reportée à mardi prochain.|The meeting has been postponed [until next Tuesday].
vocabulary|Le classeur des comptes rendus est plein.|The report [folder] is full.`,
    airport:`
airfield|La voie de circulation relie la piste à l’aire de trafic.|The [taxiway] connects the runway to the apron.
airfield|L’aire de trafic comprend plusieurs postes de stationnement.|The [apron] has several aircraft stands.
airfield|Le seuil est au début de la portion de piste utilisable pour l’atterrissage.|The [threshold] marks the beginning of the runway section available for landing.
direction|L’entrée se trouve de l’autre côté du hall.|The entrance is [across] the hall.
direction|Passe devant le comptoir avant de tourner à gauche.|Go [past] the desk before turning left.
numbers|Le bus de liaison part à sept heures moins le quart.|The shuttle leaves at [a quarter to seven].
possessive|C’est leur porte d’embarquement, pas la nôtre.|It is [their] boarding gate, not ours.
articles|Un aéronef est visible derrière le bâtiment.|[An] aircraft is visible behind the building.
prepositions|La tour se trouve au nord du terminal.|The tower is [north of] the terminal.
quantity|Cette voie est plus large que celle près du hangar.|This route is [wider] than the one by the hangar.
perfect|La porte d’embarquement a changé depuis ce matin.|The boarding gate [has changed] since this morning.
continuous|Un agent accompagne un voyageur vers le hall des arrivées.|An agent [is accompanying] a traveller to the arrivals hall.
past|L’annonce a commencé juste avant que nous entrions.|The announcement [started] just before we came in.
reading|Les objets trouvés se trouvent au niveau inférieur.|Lost property is on the [lower level].
future|Les travaux dureront jusqu’au soir.|The work [will continue] until this evening.
negation|Ce plan ne montre pas la route de service.|This map [does not show] the service road.
questions|Combien de sorties y a-t-il à cet étage ?|How many exits [are there] on this floor?
airfield|Le manche à air est visible à distance.|The [windsock] is visible from a distance.
airfield|Les feux de bord de piste sont dessinés en bordure de la piste.|The [runway edge lights] are shown along the sides of the runway.
airfield|Le trait discontinu représente l’axe sur ce schéma.|The dashed line represents the [centreline] on this diagram.
direction|Le chemin se sépare devant le parking.|The path [splits] just before the car park.
numbers|L’embarquement commence à quatorze heures vingt-cinq.|Boarding starts at [two twenty-five p.m.].
vocabulary|Le départ est retardé, mais il n’est pas annulé.|The departure is [delayed], but it has not been cancelled.
vocabulary|Le tapis à bagages a cessé de tourner.|The baggage [belt] has stopped moving.
vocabulary|La passerelle relie le terminal à l’avion.|The [boarding bridge] connects the terminal to the aircraft.
direction|Le véhicule est stationné juste à côté du bâtiment technique.|The vehicle is parked [right next to] the maintenance building.
reading|Une note indique une sortie provisoirement fermée.|A notice says one exit is [temporarily closed].
quantity|Le couloir contient beaucoup moins de personnes qu’avant.|There are [far fewer] people in the corridor than before.
present|Les navettes circulent toutes les vingt minutes.|The shuttles [run] every twenty minutes.
past|Le panneau est tombé pendant la nuit.|The sign [fell] during the night.
did|L’agent a-t-il indiqué la porte de service ?|[Did] the agent point out the service door?
may|Il se peut que l’ascenseur soit hors service.|The lift [may be] out of order.
future|Je vais t’envoyer l’emplacement exact.|I [am going to] send you the exact location.
prepositions|Le point de rendez-vous est en face du café.|The meeting point is [opposite] the café.
can|On peut lire le numéro depuis le hall.|You [can read] the number from the hall.
articles|Le poste indiqué sur le plan est près de la façade ouest.|[The] stand marked on the map is near the west side of the building.
manner|La passerelle descend légèrement vers la porte.|The walkway slopes [slightly] down towards the door.
agreement|La porte arrière mène à la zone du personnel.|The rear door [leads] to the staff area.
quantity|Combien de temps faut-il pour rejoindre l’autre terminal ?|[How long] does it take to reach the other terminal?
airfield|L’appareil est à son poste, pas sur la piste.|The aircraft is [on stand], not on the runway.
reading|Les départs sont affichés au premier étage.|The departures are shown on the [first floor].
direction|Remonte le couloir jusqu’au second ascenseur.|Go [along] the corridor as far as the second lift.
have|La sortie nord a une porte plus large.|The north exit [has] a wider door.
possessive|Pardon, ce badge est le vôtre ?|Excuse me, is this badge [yours]?
modals|Sur cette maquette, il faut distinguer le seuil et l’extrémité de piste.|On this model, we [must] distinguish the threshold from the runway end.
prepositions|Les barrières sont derrière le véhicule, pas devant.|The barriers are [behind] the vehicle, not in front of it.
airfield|On voit la voie d’accès depuis le bâtiment de service.|The [access road] is visible from the service building.
continuous|On remplace les panneaux dans le hall.|They [are replacing] the signs in the hall.
perfect|Le vol est arrivé, mais les bagages ne sont pas encore sortis.|The flight [has arrived], but the bags are not out yet.
questions|Lequel de ces deux couloirs mène aux arrivées ?|[Which] of these two corridors leads to arrivals?`,
    aircraft:`
airframe|Le radôme recouvre le radar monté dans le nez.|The [radome] covers the radar mounted in the nose.
airframe|La nacelle entoure le moteur.|The [nacelle] surrounds the engine.
airframe|Le bord d’attaque est à l’avant de l’aile.|The [leading edge] is at the front of the wing.
airframe|Le bord de fuite est à l’arrière de l’aile.|The [trailing edge] is at the back of the wing.
airframe|La dérive est la partie verticale de l’empennage.|The [vertical stabiliser] is the upright part of the tail assembly.
airframe|Le gouvernail se trouve à l’arrière de la dérive sur ce dessin générique.|The [rudder] is at the rear of the vertical stabiliser in this generic drawing.
airframe|Les volets apparaissent à l’arrière de l’aile sur le schéma.|The [flaps] are shown along the rear of the wing.
airframe|Les spoilers sont dessinés sur l’extrados.|The [spoilers] are drawn on the upper surface of the wing.
airframe|L’avion à hélices a deux turbopropulseurs.|The propeller aircraft has two [turboprops].
airframe|Cet appareil a une seule allée en cabine.|This aircraft has a [single aisle] in the cabin.
airframe|Ce gros-porteur possède deux couloirs en cabine.|This [wide-body] has two cabin aisles.
airframe|La soute est représentée sous le plancher cabine.|The [cargo hold] is shown below the cabin floor.
airframe|La roue avant n’est pas dessinée à côté du moteur.|The [nose wheel] is not shown beside the engine.
airframe|La partie mobile du plan horizontal est indiquée en bleu.|The [elevator] is marked in blue.
airframe|La pointe d’aile est la partie la plus éloignée du fuselage.|The [wingtip] is the part farthest from the fuselage.
airframe|Les becs sont dessinés à l’avant du profil d’aile.|The [slats] are drawn along the front of the wing section.
airframe|L’aileron est une surface mobile de l’aile.|An [aileron] is a movable surface on a wing.
airframe|L’ailette d’extrémité est visible tout au bout de l’aile.|The [winglet] is visible at the very tip of the wing.
airframe|La sortie au-dessus de l’aile est dessinée sur une maquette, sans référence à un modèle réel.|The [overwing exit] is shown on a generic model.
airframe|Le pneu est distinct de la jante.|The [tyre] is different from the wheel rim.
crew|L’équipage technique parle depuis le poste de pilotage.|The flight crew are speaking from the [flight deck].
crew|Le personnel de cabine transmet un renseignement sur un passager.|The [cabin crew] are passing on information about a passenger.
past|Une forte odeur a été signalée avant l’arrêt de l’appareil.|A strong smell [was reported] before the aircraft stopped.
handoff|La source de la fumée n’est pas confirmée.|The source of the smoke [is not confirmed].
continuous|Un liquide s’écoule sous le fuselage.|Liquid [is dripping] beneath the fuselage.
symptoms|Le passager dit qu’il ne se sent pas capable de marcher seul.|The passenger says they [cannot walk] on their own.
quantity|L’indication est donnée en mètres et non en pieds.|The figure is given [in metres], not feet.
possessive|Leur observation concerne le moteur droit.|[Their] observation concerns the right engine.
articles|Un élément de la nacelle paraît déformé.|[A] part of the nacelle appears distorted.
perfect|La cabine a déjà été décrite par l’équipage.|The cabin [has already been described] by the crew.
questions|Où le personnel a-t-il aperçu les flammes ?|Where [did] the staff see the flames?
modals|Cet indicateur peut être masqué par l’ombre.|This indicator [may] be hidden by shadow.
can|Je distingue la queue depuis le poste d’observation.|I [can make out] the tail from the observation point.
reading|La fiche parle d’une odeur et ne mentionne pas de feu.|The note mentions a smell and [does not mention] a fire.
future|Le prochain compte rendu indiquera le côté de l’aéronef.|The next report [will specify] the side of the aircraft.
prepositions|L’observation concerne une zone à l’extérieur du train principal.|The observation concerns an area [outboard of] the main landing gear.
direction|Le poste de pilotage est à l’avant de la cabine.|The flight deck is [forward of] the cabin.
airframe|Les hublots sont visibles le long de la cabine.|The [cabin windows] are visible along the cabin.
have|L’illustration possède une vue de dessous et une vue de profil.|The illustration [has] an underside view and a side view.
reading|Le document parle du train, pas du moteur.|The document refers to the [landing gear], not the engine.
past|L’équipage a entendu un bruit sans en voir l’origine.|The crew [heard] a noise without seeing its source.
continuous|Le vent déplace la fumée vers l’arrière.|The wind [is carrying] the smoke towards the rear.
handoff|D’après le témoin, la porte était déjà ouverte.|[According to] the witness, the door was already open.
quantity|Le témoin donne une distance approximative.|The witness gives an [approximate] distance.
comparison|La silhouette de profil paraît plus longue que celle vue de face.|The side profile looks [longer] than the front view.
airframe|Une porte de soute est différente d’une porte d’embarquement.|A [cargo door] differs from a passenger door.
prepositions|Le repère se trouve à la jonction de l’aile et du fuselage.|The marker is [at] the wing root.
perfect|Nous avons communiqué uniquement ce que nous avons observé.|We [have reported] only what we observed.
crew|Le commandant a demandé de répéter le numéro du poste.|The captain asked us to repeat the [stand number].
reading|Le panneau du hangar indique que l’appareil est hors service.|The hangar sign says the aircraft is [out of service].`
  };
  banks.medical = `
patient|Bonjour, je suis pompier.|Hello, [I’m] a firefighter.
patient|Je suis là pour vous aider.|I’m here [to help you].
patient|Prenez votre temps, je vous écoute.|[Take your time]. I’m listening.
patient|Je resterai avec vous.|I’ll [stay with you].
patient|Dites-moi si vous ne comprenez pas.|Let me know if you [don’t understand].
patient|Comment souhaitez-vous que je vous appelle ?|What would you like me to [call] you?
patient|Est-ce que vous m’entendez bien ?|Can you [hear me] clearly?
patient|Puis-je m’asseoir ici pour vous entendre ?|[May I] sit here so I can hear you?
patient|Pouvez-vous me dire ce qui s’est passé ?|Can you tell me what [happened]?
patient|Pourriez-vous le dire autrement ?|Could you [put that another way]?
patient|Êtes-vous plus à l’aise si j’écris la question ?|Would you feel more [comfortable] if I wrote the question down?
patient|Quel est le meilleur moyen de communiquer avec vous ?|What is the best way to [communicate with you]?
patient|Pouvez-vous épeler votre nom ?|Could you [spell] your name?
patient|Quelle est votre date de naissance ?|What is your [date of birth]?
patient|Pouvez-vous me montrer où vous avez mal ?|Can you show me [where it hurts]?
patient|Souhaitez-vous que cette personne reste avec vous ?|Would you like this person [to stay] with you?
patient|Je vais résumer ce que j’ai compris.|I’ll [sum up] what I understood.
patient|Ai-je bien compris jusqu’ici ?|Have I [understood] you correctly so far?
patient|Vous pouvez me corriger si je me trompe.|Please [correct me] if I get something wrong.
patient|Parlez plus lentement si cela vous aide.|[Speak more slowly] if that helps.
patient|Voulez-vous me le montrer du doigt ?|Would you like to [point to it]?
patient|Je vais poser une question à la fois.|I’ll ask [one question at a time].
patient|Souhaitez-vous que je parle plus fort ?|Would you like me to [speak louder]?
patient|Pouvez-vous écrire le mot dans votre langue ?|Could you write the word [in your language]?
patient|Utilisons des mots plus simples.|Let’s use [simpler words].
symptoms|J’ai du mal à respirer correctement.|I [can’t breathe properly].
symptoms|J’ai du mal à reprendre mon souffle.|I’m struggling to [catch my breath].
symptoms|J’ai le souffle court depuis que j’ai monté les escaliers.|I’ve been [short of breath] since I came up the stairs.
symptoms|J’ai l’impression de manquer d’air.|I feel like I [can’t get enough air].
symptoms|J’ai la tête légère quand je me lève.|I feel [light-headed] when I stand up.
symptoms|J’ai l’impression que je vais m’évanouir.|I feel like I might [faint].
symptoms|J’ai du mal à garder l’équilibre.|I feel [unsteady] on my feet.
symptoms|J’ai l’impression que tout tourne autour de moi.|It feels like everything is [spinning] around me.
symptoms|J’ai des fourmillements dans les doigts.|I have [pins and needles] in my fingers.
symptoms|Je ne sens plus le bout de mon pouce.|I [can’t feel] the tip of my thumb.
symptoms|Ma main est engourdie.|My hand feels [numb].
symptoms|J’ai eu la nausée mais je n’ai pas vomi.|I felt [nauseous], but I didn’t vomit.
symptoms|J’ai vomi une fois après être descendu de l’avion.|I [vomited] once after getting off the plane.
symptoms|La douleur est vive quand je bouge.|It’s a [sharp pain] when I move.
symptoms|C’est une douleur sourde qui reste présente.|It’s a [dull ache] that doesn’t go away.
symptoms|La douleur va et vient.|The pain [comes and goes].
symptoms|J’ai une sensation de brûlure dans le bras.|I have a [burning feeling] in my arm.
symptoms|La douleur s’étend vers mon dos.|The pain [spreads] towards my back.
symptoms|Le gonflement a commencé à diminuer.|The [swelling] has started to go down.
symptoms|J’ai un bleu sur le tibia.|I have a [bruise] on my shin.
symptoms|Il y a une petite coupure sur ma paume.|There is a small [cut] on my palm.
symptoms|La douleur est plus forte maintenant qu’au début.|The pain is [worse] now than it was at first.
symptoms|Je me sens moins fatigué qu’après le vol.|I feel [less tired] than I did after the flight.
symptoms|Je me sens tendu dans cette foule.|I feel [anxious] in this crowd.
symptoms|Mon cœur bat plus vite que d’habitude.|My heart is [beating faster] than usual.
symptoms|Je ne me souviens pas de m’être évanoui.|I don’t remember [passing out].
symptoms|J’ai encore un peu mal mais cela s’atténue.|It still hurts a little, but it’s [easing].
symptoms|La douleur a commencé d’un seul coup.|The pain came on [all of a sudden].
symptoms|La sensation est apparue progressivement.|The feeling came on [gradually].
symptoms|La douleur est surtout forte quand je respire profondément.|It hurts most when I [take a deep breath].
symptoms|La douleur s’arrête quand je reste immobile.|The pain stops when I [keep still].
symptoms|Le doigt semble raide mais je peux le bouger.|My finger feels [stiff], but I can move it.
symptoms|Je ne sais pas comment décrire cette sensation.|I don’t know how to [describe this feeling].
symptoms|La douleur part du cou et va vers l’épaule.|The pain [starts in] my neck and goes towards my shoulder.
symptoms|La peau de mon bras me démange.|The skin on my arm feels [itchy].
symptoms|J’ai des frissons même s’il fait chaud ici.|I have [chills], even though it’s warm in here.
symptoms|J’ai eu l’impression que mes jambes allaient lâcher.|It felt as if my legs might [give way].
symptoms|J’ai un mal de tête qui empire depuis le départ du vol.|My headache [has been getting worse] since the flight left.
symptoms|J’ai ressenti une gêne dans la poitrine, pas une douleur vive.|I felt [discomfort] in my chest, not a sharp pain.
anatomy|La douleur se situe juste sous les côtes.|The pain is just [below the ribs].
anatomy|Je montre le pouce, pas l’index.|I’m pointing to my [thumb], not my index finger.
anatomy|Il indique l’arrière du genou gauche.|He points to the [back of his left knee].
anatomy|La marque se trouve sur la face interne de l’avant-bras.|The mark is on the [inside of my forearm].
anatomy|La personne désigne le côté de sa hanche.|The person points to the [side of their hip].
anatomy|Elle indique la plante de son pied.|She points to the [sole] of her foot.
anatomy|La gêne se situe au-dessus de la cheville.|The discomfort is [above the ankle].
anatomy|Il montre la face externe de sa cuisse.|He points to the [outside of his thigh].
anatomy|La personne touche sa mâchoire.|The person touches their [jaw].
anatomy|Le témoin montre le bas du dos du patient.|The witness points to the patient’s [lower back].
anatomy|Elle montre son talon puis son tendon.|She points to her [heel] and then her tendon.
anatomy|La petite coupure est entre les deux premiers orteils.|The small cut is [between] the first two toes.
anatomy|Le patient montre le centre du thorax.|The patient points to the [middle of their chest].
anatomy|Il désigne sa clavicule du bout du doigt.|He indicates his [collarbone] with a fingertip.
have|Prenez-vous un traitement habituel ?|[Do you take] any regular medication?
perfect|Avez-vous pris un médicament aujourd’hui ?|[Have you taken] any medication today?
questions|Êtes-vous allergique à quelque chose ?|[Are you] allergic to anything?
did|Quand la douleur est-elle apparue ?|When [did] the pain start?
did|Avez-vous perdu connaissance à un moment donné ?|Did you [lose consciousness] at any point?
continuous|Comment vous sentez-vous maintenant ?|How [are you feeling] now?
perfect|Est-ce que cela vous est déjà arrivé ?|[Has this happened] to you before?
past|J’ai glissé sur le sol mouillé.|I [slipped] on the wet floor.
past|J’ai trébuché sur la marche.|I [tripped] on the step.
past|Je me suis cogné le coude contre la rambarde.|I [hit] my elbow on the handrail.
past|Je suis tombé alors que je portais mon sac.|I [fell] while I was carrying my bag.
quantity|À quel point la douleur est-elle forte sur dix ?|How [bad] is the pain out of ten?
numbers|Je l’estimerais à environ quatre sur dix.|I’d say it’s [about four] out of ten.
questions|Y a-t-il quelque chose qui aggrave la douleur ?|Does anything [make the pain worse]?
questions|Quelqu’un a-t-il vu ce qui est arrivé ?|Did anyone [see what happened]?
prepositions|La douleur a commencé après le repas.|The pain started [after the meal].
numbers|Cela a commencé il y a une demi-heure.|It started [half an hour ago].
quantities|J’ai bu un peu d’eau en attendant.|I drank [a little water] while I was waiting.
handoff|Elle dit avoir trébuché avant d’avoir mal au genou.|She [says] she tripped before her knee started hurting.
handoff|Le symptôme est déclaré par le passager, pas observé par le collègue.|The symptom was [reported by] the passenger, not observed by the colleague.
handoff|L’accompagnante a vu la chute, mais ignore l’heure exacte.|The companion saw the fall but [does not know] the exact time.
handoff|On ne sait pas encore s’il y a eu perte de connaissance.|We [don’t know yet] whether they lost consciousness.
handoff|Le passager se souvient du choc, mais pas de ce qui a suivi.|The passenger remembers the impact, but not [what happened next].
handoff|La prise du médicament a été déclarée, sans heure précise.|The medication was mentioned, but [no exact time] was given.
handoff|La gêne aurait diminué depuis l’arrivée selon la personne.|The person says the discomfort [has eased] since they arrived.
handoff|Elle a dit « ma droite », pas la droite de l’observateur.|She said [her right], not the observer’s right.
handoff|La personne ne parvient pas à nommer son traitement en anglais.|The person [cannot name] their medication in English.
handoff|Le garçon dit être tombé, mais sa mère n’a pas vu la chute.|The boy says he fell, but his mother [did not witness] the fall.
handoff|Une deuxième personne a confirmé l’emplacement, pas l’heure.|A second person confirmed the location, [but not] the time.
handoff|Il reste une information à préciser avant de transmettre le résumé.|One detail still [needs clarification] before the summary is passed on.
patient|Pouvez-vous me dire ce que vous avez compris ?|Can you tell me [what you understood]?
patient|Merci de m’avoir montré le bon endroit.|Thank you for showing me [the exact spot].
patient|Je vais vérifier que j’ai bien noté vos mots.|I’ll check that I’ve written down [what you said].
patient|Comment voulez-vous que j’explique cela à mon collègue ?|How would you like me to [explain that] to my colleague?
patient|Puis-je demander à la personne qui vous accompagne de préciser l’heure ?|May I ask the person with you to [clarify the time]?
patient|Cela vous conviendrait-il si nous parlions un peu à l’écart ?|Would it be all right if we spoke [somewhere quieter]?`;
  banks.comms = `
radio|Votre message a été reçu.|[Roger].
radio|J’ai compris votre message et j’y donnerai suite.|[Wilco].
radio|Oui, c’est bien la valeur indiquée.|[Affirm], that is the value shown.
radio|Non, ce n’est pas mon indicatif.|[Negative], that is not my call sign.
radio|Attendez le prochain message.|[Standby].
radio|Répétez la dernière partie.|[Say again] the last part.
radio|Impossible de donner la valeur exacte.|[Unable] to give the exact value.
radio|Ignorez mon message précédent.|[Disregard] my previous message.
radio|Il y a une erreur dans la transmission : le lieu correct est le terminal nord.|[Correction], the location is the north terminal.
radio|Vérifiez qu’il s’agit du poste dix-huit.|[Confirm] stand one eight.
radio|Restez à la position actuelle.|[Hold position].
radio|Répétez le nom de la voie tel qu’il vous a été transmis.|[Read back] the taxiway designator.
radio|C est prononcé Charlie dans l’alphabet aéronautique.|C is spoken as [Charlie] in the aviation spelling alphabet.
radio|La lettre J s’épelle Juliett en phraséologie.|J is spelled [Juliett] in radiotelephony.
radio|L’indicatif de la station appelée est incomplet.|The [call sign] of the station being called is incomplete.
radio|Il s’agit d’une information de trafic.|This is [traffic information].
radio|Ce message n’est pas une autorisation.|This message is [not a clearance].
radio|Je demande une vérification d’identifiant.|I am requesting [verification] of the designator.
readback|Vérifiez le mot qui vient après « voie de circulation ».|Confirm the word that [comes after] taxiway.
readback|Le dernier chiffre reçu est différent de celui du début.|The last digit received is [different from] the first one.
readback|Le message corrigé remplace le renseignement précédent.|The corrected message [replaces] the earlier information.
readback|La réponse doit reprendre le nom du repère.|The reply should [repeat] the name of the reference point.
readback|Indiquez le lieu avant de répéter le numéro.|State the location [before] repeating the number.
readback|J’ai entendu le lieu, mais pas la restriction.|I heard the location, [but not] the restriction.
radio|La piste zéro huit est désignée par deux chiffres transmis séparément.|Runway [zero eight] is identified using two separate digits.
numbers|Le message d’exercice donne une distance de cinquante mètres.|The training message gives a distance of [fifty metres].
radio|Decimal marque le séparateur dans la fréquence parlée.|[Decimal] marks the separator in a spoken frequency.
readback|Le correspondant a confondu l’indicatif et le lieu.|The caller [mixed up] the call sign and the location.
readback|Répéter la donnée permet de détecter une erreur de compréhension.|Repeating the information can [reveal] a misunderstanding.
radio|Est-ce que ma transmission est lisible ?|How do you [read] me?
radio|Ce mot annule la donnée précédente dans cet exemple.|This word [cancels] the earlier information in this example.
radio|À qui ce message est-il adressé ?|Who is this message [addressed to]?
readback|Quel élément doit être redemandé ?|Which detail needs to be [requested again]?
radio|Je reconnais l’émetteur mais pas le destinataire.|I can identify the [sender] but not the recipient.
radio|Le message se termine avant que le lieu ne soit donné.|The message [cuts out] before the location is given.
crew|Quel est le type exact de l’aéronef ?|What is the exact [aircraft type]?
crew|Le numéro d’immatriculation est partiellement masqué.|The [registration] is partly obscured.
crew|Combien de personnes sont à bord au total ?|How many [people are on board] in total?
crew|L’équipage nous donne une estimation de carburant.|The flight crew give us a [fuel estimate].
crew|Pouvez-vous confirmer l’unité utilisée ?|Can you confirm the [unit] used?
crew|Le document mentionne des marchandises dangereuses.|The document mentions [dangerous goods].
crew|Quelqu’un a-t-il confirmé l’état de la cabine ?|Has anyone confirmed the [condition of the cabin]?
crew|La porte semble fermée depuis notre position.|The door [appears to be closed] from where we are.
crew|L’équipe n’a pas encore confirmé l’état du train avant.|The team [has not confirmed] the condition of the nose gear yet.
crew|Pouvez-vous distinguer la fumée d’une vapeur blanche depuis votre position ?|Can you distinguish smoke from white [vapour] from where you are?
crew|Est-ce une observation extérieure ou une information de la cabine ?|Is that an [external observation] or information from the cabin?
crew|Le personnel de cabine signale un passager qui a besoin d’aide.|The cabin crew report one passenger [who needs assistance].
crew|Le vol est immobilisé d’après le message reçu.|The aircraft is [stationary], according to the message.
crew|Le correspondant décrit une odeur près de l’arrière de la cabine.|The caller describes a smell near [the rear of the cabin].
crew|S’agit-il d’un fait observé ou d’une hypothèse ?|Is that an observed fact or an [assumption]?
crew|Je peux voir l’aile depuis la fenêtre, mais pas le moteur.|I can see the wing from the window, but [not the engine].
crew|Quel côté voulez-vous dire lorsque vous dites « gauche » ?|Which side do you mean [when you say left]?
crew|Le premier rapport et l’observation récente ne concordent pas.|The first report and the latest observation [do not match].
crew|Il manque le nombre de membres d’équipage.|The number of [crew members] is missing.
crew|La porte est visible, mais son état reste incertain.|The door is visible, but its condition [remains unclear].
handoff|Le témoin fait la différence entre le bruit et l’odeur.|The witness [distinguishes] between the sound and the smell.
handoff|L’équipe au sol a fourni le nom du repère, pas le numéro.|The ground team gave the name of the landmark, [not the number].
handoff|Je vais vérifier avec le service technique.|I’ll [check with] the maintenance team.
handoff|Je vous transmets ce que m’a dit l’agent d’escale.|I’m [passing on] what the ground agent told me.
handoff|L’équipe d’assistance attend une précision sur le lieu.|The assistance team is waiting for [clarification] about the location.
handoff|Le collègue n’est pas certain de l’origine de la fuite.|My colleague [is not sure] where the leak came from.
handoff|Le second témoin a donné une heure différente.|The second witness gave a [different time].
handoff|Le message écrit confirme ce que nous avons entendu.|The written message confirms [what we heard].
handoff|Je vais résumer les faits dans l’ordre.|I’ll summarise the facts [in order].
handoff|Le nom a été épelé par la personne elle-même.|The person [spelled] their name themselves.
handoff|L’agent de piste confirme seulement l’emplacement.|The ramp agent confirms [only the location].
prepositions|La camionnette stationne derrière le portail de service.|The van is parked [behind] the service gate.
questions|Qui a laissé la note au poste de garde ?|[Who left] the note at the fire station?
negation|On ne sait pas si ce canal est utilisé pendant l’exercice.|We [do not know] whether this channel is used in the exercise.
modals|Il faudrait vérifier ce numéro dans la fiche d’exercice.|We [should] check that number on the exercise sheet.
can|Pouvez-vous me rappeler sur la ligne de bureau ?|[Could you] call me back on the office line?
continuous|Les collègues transmettent les dernières informations.|The colleagues [are passing on] the latest information.
past|Le signal s’est interrompu après le premier mot.|The signal [dropped out] after the first word.
perfect|Nous avons reçu deux versions du même compte rendu.|We [have received] two versions of the same report.
future|Nous confirmerons dès que le terminal nous répondra.|We [will confirm] as soon as the terminal replies.
numbers|L’agent annonce midi et demi, pas minuit et demi.|The agent says [half past noon], not half past midnight.
manner|La lecture était trop rapide pour que j’entende la fin.|It was read [too quickly] for me to hear the end.
possessive|Notre rapport sépare les observations et les faits rapportés.|[Our] report separates observations from reported information.
quantity|Il reste encore deux informations sans réponse.|Two details [are still] unanswered.
readback|Ma reformulation donne le même sens en moins de mots.|My wording [keeps the same meaning] in fewer words.
questions|Que voulez-vous dire par « derrière » dans ce message ?|What do you [mean by] behind in this message?
direction|Sur le dessin, la tour est à l’ouest de la route.|On the drawing, the tower is [west of] the road.
radio|La voie nommée dans le message commence par la lettre F.|The taxiway designator begins with the letter [Foxtrot].
handoff|La position mentionnée est celle de l’observateur, pas celle de la personne assistée.|The reported position is the [observer’s], not that of the person receiving assistance.
readback|Pouvez-vous confirmer que vous avez entendu « porte quatorze » ?|Can you confirm you heard [gate fourteen]?
radio|Le message d’essai est clairement identifié comme fictif.|The test message is clearly identified as [simulated].
crew|Pouvez-vous préciser si la personne est encore à bord ?|Can you clarify whether the person is [still on board]?
handoff|Je répète uniquement le renseignement qui a changé.|I am repeating only the detail [that has changed].`;

  const skillAliases = { may:"modals", quantities:"quantity", comparison:"quantity" };
  const context = {
    station:["Tu travailles le vocabulaire d’une prise de garde.","le registre de garde","the duty log"],
    airport:["Tu lis un plan ou un message de terminal fictif.","la fiche du terminal","the terminal note"],
    aircraft:["Tu lis une fiche d’observation fictive.","la fiche d’observation","the observation note"],
    medical:["Tu écoutes ou reformules les informations d’un échange fictif.","le carnet d’exercice","the training log"],
    comms:["Tu interprètes une note ou un échange d’entraînement fictif.","la fiche de transmission","the message log"]
  };
  const generated = [];
  const originals = [];
  for (const [universe,lines] of Object.entries(banks)) {
    const [situation,source,sourceEnglish] = context[universe];
    for (const [index,line] of lines.trim().split("\n").entries()) {
      const [tag,french,marked] = line.split("|");
      const concept = skillAliases[tag] || tag;
      const id = "F3-" + universe + "-" + String(index + 1).padStart(3,"0");
      const [,answer] = /\[([^\]]+)\]/.exec(marked);
      const english = marked.replace("[","").replace("]","");
      const title = french.replace(/[.!?]$/,"");
      const explanation = "Dans cette situation, « " + english + " » correspond à « " + french + " ». " +
        c.concepts.find((skill) => skill.id === concept).logic;
      const channel = universe === "comms" ? ["radio","readback"].includes(concept) ? "atc" : concept === "crew" ? "pnt" : "ground" : universe === "medical" ? "patient" : undefined;
      const props = { family:id,channel,audio:english,difficulty:["perfect","crew","readback"].includes(concept) ? 2 : 1 };
      originals.push(c.make(id,universe,concept,"gap",title,situation + " Sens à transmettre : " + french,
        "Complète : " + marked.replace("[" + answer + "]","___"),answer,[],explanation,{...props,open:true}));
      // These derived exercises change the speech act or the information source.
      // The base sentence is quoted faithfully and all three remain one family.
      generated.push(c.make(id+"-Q",universe,"readback","fren","Vérifier ce que le collègue a entendu",
        "Tu veux vérifier le contenu exact d’un message avec une question au passé.",
        "Formule en anglais : As-tu entendu « " + english + " » ?",
        "Did you hear “" + english.replace(/[.?!]$/,"") + "”",[],
        "DID place la vérification dans le passé. HEAR reste à la forme de base. La citation ne change pas.",{...props,variant:true,difficulty:2}));
      generated.push(c.make(id+"-R",universe,"handoff","fren","Attribuer le renseignement à sa source",
        "Tu restitues un texte écrit sans te présenter comme témoin.",
        "Traduis l’introduction, puis reprends le texte : Il est écrit dans " + source + " : « " + english + " ».",
        "It says in " + sourceEnglish + ": “" + english.replace(/[.?!]$/,"") + "”",[],
        "It says in indique d’où vient l’information. Conserve les mots de la citation.",{...props,variant:true,difficulty:2,
          alternatives:["It says in " + sourceEnglish + " " + english.replace(/[.?!]$/,""),"The text in " + sourceEnglish + " says " + english.replace(/[.?!]$/,"")]}));
      generated.push(c.make(id+"-C",universe,concept,"dictation","Rectifier un message incomplet",
        "Tu reçois une lecture corrigée de ce message. Reprends la transmission complète.",
        "Écoute, puis écris toute la phrase, introduction comprise.",
        "Here is the complete message " + english.replace(/[.?!]$/,""),[],
        explanation,{...props,variant:true,difficulty:2,audio:"Here is the complete message. " + english}));
    }
  }
  c.original.push(...originals);
  window.FRE_VARIATIONS.push(...generated);
  window.FRE_EXPANSION_BANKS = { originals,generated };
}());
