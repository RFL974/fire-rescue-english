(function () {
  "use strict";
  const { concepts, universes, missions } = window.FRE_DATA;
  const extraConcepts = [
    ["vocabulary", "Vocabulaire de terrain", "Associe le mot à l’objet ou à la situation."],
    ["did", "Questions au passé avec DID", "Did porte déjà le passé. Le verbe qui suit revient à sa forme de base."],
    ["order", "Ordre des mots", "Dans une affirmation simple, qui agit précède généralement l’action."],
    ["agreement", "Accord du verbe", "Au présent simple, he, she et it demandent souvent un -s."],
    ["perfect", "Present perfect", "Have ou has + participe passé relie une action ou un état antérieur au présent."],
    ["manner", "Adjectifs et adverbes", "L’adjectif décrit une personne ou une chose. L’adverbe peut préciser comment on agit."],
    ["numbers", "Chiffres et horaires", "Repère l’heure puis les minutes. Vérifie le contexte pour le matin ou le soir."],
    ["reading", "Compréhension écrite", "Cherche le fait demandé avant de traduire le reste."],
    ["listening", "Compréhension orale", "Repère d’abord le lieu, l’action ou le chiffre utile. Tu peux réécouter."]
  ].map(([id, label, logic]) => ({ id, label, logic }));

  const mechanics = {
    choice: "Choix contextualisé", build: "Phrase à reconstruire", gap: "Mot manquant",
    match: "Association de mots", spot: "Repérage d’erreur", correct: "Correction de phrase",
    enfr: "Traduction vers le français", fren: "Traduction vers l’anglais", listen: "Compréhension orale",
    dictation: "Dictée courte", dialogue: "Dialogue", transform: "Transformation de phrase"
  };
  const written = ["correct", "enfr", "fren", "dictation", "transform"];
  const productive = ["build", ...written];
  const audioTypes = ["listen", "dictation"];

  const guides = {
    be: ["BE indique l’état, la position ou l’identité.", "Personne → BE → état. I → am → ready. They → are → ready."],
    have: ["Dans l’inventaire, HAVE relie l’équipe à ce qu’elle a.", "I / you / we / they have. He / she / it has."],
    present: ["Repère un rituel de garde comme every morning.", "Rituel : We check every morning. En cours : We are checking now."],
    questions: ["DO ouvre la question sur une habitude ou un fait au présent.", "Do / Does → personne → action. Does she work here? Après does, work reste simple."],
    negation: ["L’auxiliaire prend en charge la négation.", "We have a radio → We don’t have a radio. She has a radio → She doesn’t have a radio."],
    did: ["DID transporte le passé dans son sac. Inutile de le faire porter aussi par le verbe.", "Did → you → check → the equipment? Compare check avec checked dans You checked."],
    order: ["Comme dans une équipe, chaque élément a sa place.", "Affirmation : personne → action → détail. Question avec DO : auxiliaire → personne → action → détail."],
    continuous: ["Imagine une caméra qui montre l’action en direct.", "En ce moment : We are checking the log. Tous les matins : We check the log."],
    past: ["Place l’action sur une partie terminée de la frise, comme hier.", "À 8 h hier → We left at eight. Leave devient left dans cette affirmation passée."],
    future: ["Place l’action devant toi sur la frise.", "Will peut annoncer une décision ou une prévision. Going to peut signaler un projet déjà prévu."],
    perfect: ["Le registre relie une action passée à l’état actuel de la mission.", "Passé daté : I found it yesterday. Résultat pertinent maintenant : I’ve found it. HAVE + participe."],
    manner: ["Identifie d’abord ce que le mot précise.", "A clear message : clear décrit le message. Speak clearly : clearly précise comment parler."],
    prepositions: ["Dessine mentalement la relation entre les deux éléments.", "Behind = derrière. Next to = à côté. At indique souvent un point, in l’intérieur d’un espace."],
    agreement: ["Commence par repérer qui agit.", "We check. She checks. Mais Does she check? Dans la question, does porte l’accord."],
    listening: ["À la première écoute, cherche seulement l’information demandée.", "Réécoute au ralenti, puis découpe mentalement le message en petits groupes."],
    numbers: ["Sépare les deux blocs : l’heure et les minutes.", "Seven thirty = 7 h 30. Seven thirteen = 7 h 13. La fin de thirteen et thirty aide à distinguer."]
  };

  function make(id, universe, concept, type, title, situation, prompt, answer, choices, explanation, options = {}) {
    return { id, universe, concept, type, title, situation, prompt, answer, choices, explanation,
      xp: 20, difficulty: 1, family: id, ...options };
  }
  const original = [
    make("N01","station","vocabulary","match","Le badge de service","Ton collègue montre son badge.","Associe badge à son sens ici.","badge d’identification",["badge d’identification","lampe de poche","registre"],"Badge désigne ici l’insigne d’identification."),
    make("N02","station","order","build","Ouvrir le registre","Tu décris une action de service.","Assemble : J’ouvre le registre.","I open the logbook",["logbook","open","I","the","opens"],"Qui ? I. Quelle action ? open. Quel objet ? the logbook."),
    make("N03","station","agreement","gap","Une tâche quotidienne","Tu décris le travail de Mia.","Mia ___ the radios every morning.","checks",["checking","check","checks"],"Mia = she. Au présent simple, check prend un -s."),
    make("N04","station","did","spot","Un retour sur la veille","Tu relis une question dans le registre.","Dans « Did you checked the list? », quel mot faut-il changer ?","checked",["Did","you","checked","list"],"Did porte déjà le passé. Remplace checked par check.",{difficulty:2}),
    make("N05","station","negation","transform","Le matériel manquant","Le casier est vide. Tu corriges une affirmation.","Mets « We have a spare battery » à la forme négative.","We do not have a spare battery",[],"Do not ou don’t porte la négation. Have reste à la forme de base.",{alternatives:["We don't have a spare battery"],difficulty:2}),
    make("N06","station","have","gap","La clé du casier","Ton collègue a la clé.","He ___ the key.","has",["have","has","having"],"He va avec has."),
    make("N07","station","manner","correct","Une explication claire","Tu relis un commentaire sur un briefing.","Corrige : She speaks clear.","She speaks clearly",[],"Clearly précise comment elle parle. Clear peut décrire un message.",{difficulty:2}),
    make("N08","station","reading","choice","Le tableau de garde","Le tableau indique « Briefing at eight. Vehicle check at nine. »","À quelle heure a lieu la vérification ?","9 h",["8 h","9 h","10 h"],"Vehicle check désigne la vérification du véhicule."),
    make("N09","airport","vocabulary","match","Repérer l’aire de trafic","Le plan indique apron près des postes de stationnement.","Que signifie apron sur ce plan ?","aire de trafic",["piste","aire de trafic","tour"],"Dans ce contexte, apron est l’aire où les aéronefs stationnent notamment pour les opérations au sol."),
    make("N10","airport","numbers","enfr","Un départ matinal","Tu lis l’horaire du premier vol.","Traduis en chiffres : The flight leaves at seven thirty.","7 h 30",[],"Seven thirty correspond à 7 h 30 d’après l’indication matinale.",{alternatives:["7h30","07:30","7:30","le vol part à 7h30","le vol décolle à 7h30"]}),
    make("N11","airport","prepositions","dialogue","Guider une visite","« Where is the terminal? » demande une visiteuse. Le terminal est derrière le parking.","Quelle réponse convient ?","It’s behind the car park.",["It’s behind the car park.","It’s inside the aircraft.","It’s next to the runway."],"Behind indique la position derrière un repère."),
    make("N12","airport","future","fren","Prévenir le collègue","Tu prends la décision de téléphoner en arrivant.","Traduis en utilisant will : Je t’appellerai en arrivant.","I will call you when I arrive",[],"Will porte le futur. Après when, on utilise ici le présent arrive.",{alternatives:["I'll call you when I get there","I will call you when I get there"],difficulty:2}),
    make("N13","airport","continuous","spot","Un véhicule en mouvement","Tu relis une description de ce que tu vois.","Dans « The buses is waiting », quel mot faut-il changer ?","is",["buses","is","waiting"],"Buses est pluriel : The buses are waiting."),
    make("N14","airport","reading","choice","Une porte a changé","Le panneau indique « Gate changed from 12 to 16. »","Quelle est la nouvelle porte ?","16",["12","14","16"],"From indique la porte de départ dans la phrase, to la nouvelle."),
    make("N15","airport","vocabulary","match","L’aile de l’avion","Tu identifies une pièce sur une image décrite.","Quel mot anglais correspond à « aile » ?","wing",["wing","tail","door"],"Wing désigne l’aile. Tail désigne la queue ou l’empennage selon le contexte."),
    make("N16","airport","numbers","listen","Horaire du point de rendez-vous","Ton collègue laisse un message vocal.","À quelle heure le retrouver ?","14 h 15",["14 h 15","14 h 50","15 h 15"],"Two fifteen p.m. correspond à 14 h 15.",{audio:"Meet me at two fifteen p.m.",difficulty:2}),
    make("N17","medical","reading","choice","Un passager parle de son état","Il dit « I feel dizzy, but my chest doesn’t hurt. »","Quel symptôme mentionne-t-il ?","Des vertiges.",["Des vertiges.","Une douleur thoracique.","Une douleur au poignet."],"I feel dizzy signifie « j’ai la tête qui tourne »."),
    make("N18","medical","questions","dialogue","Situer une douleur","La personne indique qu’elle a mal. Tu veux localiser la douleur.","Quelle question poser en anglais ?","Where does it hurt?",["Where does it hurt?","When did it start?","Can you hear me?"],"Where interroge le lieu. Does est suivi de hurt, à sa forme de base."),
    make("N19","medical","did","build","Revenir au début","Tu veux savoir si le symptôme a commencé le matin.","Reconstruis : Est-ce que ça a commencé ce matin ?","Did it start this morning",["this","start","morning","it","Did","started"],"Did indique déjà le passé. Le verbe est start.",{difficulty:2}),
    make("N20","medical","listening","dictation","Les mots du passager","Un passager décrit ce qu’il ressent.","Écoute, puis saisis la phrase en anglais.","My ankle hurts",[],"My ankle signifie « ma cheville ». Ankle est singulier, donc hurts.",{audio:"My ankle hurts"}),
    make("N21","medical","imperative","build","Un geste de réassurance","Dans ce dialogue fictif, tu tends la main.","Assemble : Serrez-moi bien la main.","Hold my hand tight",["hand","Hold","tight","my","holds"],"Hold est l’action, my hand l’objet et tight précise la manière. Tight peut être adverbe ici."),
    make("N22","medical","past","enfr","La chute racontée","Le passager décrit un événement terminé.","Traduis : I fell on the stairs.","Je suis tombé dans l’escalier",[],"Fell est le passé de fall. On the stairs situe la chute sans ajouter qu’il a dévalé les marches.",{alternatives:["Je suis tombée dans l’escalier","Je suis tombé sur les marches","Je suis tombée sur les marches","Je suis tombé sur l’escalier","Je suis tombée sur l’escalier"],difficulty:2}),
    make("N23","medical","manner","gap","Un repère de confort","Tu demandes au passager de parler moins vite.","Could you speak more ___, please?","slowly",["slow","slowly","slowness"],"Slowly est l’adverbe usuel dans cette demande."),
    make("N24","medical","pronouns","choice","Deux passagers attendent","Tu parles des deux passagers à ton collègue.","Quel mot remplace « the passengers » ?","they",["we","they","it"],"They reprend plusieurs personnes dont on parle."),
    make("N25","aircraft","perfect","gap","Lien avec la situation actuelle","Ton collègue veut savoir si le message est déjà arrivé, sans demander quand.","___ you received the message yet?","Have",["Have","Are","Will"],"Have + received est un present perfect. Yet pose ici la question du résultat à présent.",{difficulty:3}),
    make("N26","aircraft","vocabulary","match","Reconnaître le mot fuite","Un relevé contient « a leak near the aircraft ».","Quel est le sens de a leak ?","une fuite",["un bruit","une fuite","un retard"],"Leak désigne ici une fuite."),
    make("N27","aircraft","there","gap","Une observation visuelle","Tu décris deux lumières.","There ___ two lights near the aircraft.","are",["are","is","have"],"Two lights est pluriel : there are."),
    make("N28","aircraft","past","transform","Le compte rendu du matin","Tu notes une action observée hier.","Mets « We see smoke » au passé simple.","We saw smoke",[],"See devient saw dans une affirmation au passé.",{difficulty:2}),
    make("N29","aircraft","be","gap","Décrire une porte","Tu constates l’état de la porte.","The door ___ open.","is",["are","is","am"],"The door peut être remplacé par it, qui va avec is."),
    make("N30","aircraft","perfect","correct","Le message envoyé","L’action est terminée et le message est maintenant parti.","Corrige : We have send the message.","We have sent the message",[],"Après have, il faut le participe. Send → sent → sent.",{alternatives:["We've sent the message"],difficulty:3}),
    make("N31","aircraft","did","dialogue","Une heure précise","On te demande « Did the crew leave at nine? ». L’équipe est partie à neuf heures.","Quelle réponse courte confirme le fait ?","Yes, they did.",["Yes, they did.","Yes, they do.","Yes, they are."],"Réutilise l’auxiliaire did dans cette réponse courte.",{difficulty:2}),
    make("N32","aircraft","continuous","fren","Une observation en cours","Tu décris ce que fait l’équipe à cet instant.","Traduis : L’équipe attend.","The team is waiting",[],"Be + -ing montre le déroulement en cours. En anglais britannique, un collectif peut aussi prendre le pluriel.",{alternatives:["The team are waiting"],difficulty:2}),
    make("N33","comms","listening","listen","Point de rendez-vous radio","Un collègue transmet le lieu où vous retrouver.","Quel lieu a été annoncé ?","Gate six",["Gate six","Gate seven","Stand six"],"Gate six est la porte 6. Gate et stand désignent des lieux différents.",{audio:"Meet me at gate six."}),
    make("N34","comms","numbers","dictation","Un numéro transmis","Le correspondant lit un numéro de porte.","Saisis en anglais ou en chiffres le numéro entendu.","thirteen",[],"Thirteen signifie 13. Thirty signifie 30.",{audio:"Thirteen",alternatives:["13"]}),
    make("N35","comms","can","dialogue","Une demande de répétition","La voix est couverte par un bruit. Tu veux entendre le message une seconde fois.","Choisis ta réplique.","Can you say that again, please?",["Can you say that again, please?","Can you see the door?","Did you see the bus?"],"Can you + action permet une demande directe et polie."),
    make("N36","comms","questions","build","Vérifier un contact","Tu veux savoir si ton correspondant t’entend.","Assemble : Est-ce que vous m’entendez ?","Do you hear me",["you","Do","me","hear","hears"],"Do introduit la question. Hear reste à sa forme de base."),
    make("N37","comms","vocabulary","match","Deux lettres à l’oral","Le correspondant épelle le code BR avec l’alphabet aéronautique.","Associe BR à la bonne lecture.","Bravo Romeo",["Bravo Romeo","Bravo Radio","Beta Romeo"],"Bravo représente B et Romeo représente R."),
    make("N38","comms","negation","correct","Le compte rendu indisponible","Tu corriges un brouillon écrit par un collègue.","Corrige : She don’t have the report.","She does not have the report",[],"Avec she, utilise does not ou doesn’t, puis have.",{alternatives:["She doesn't have the report"],difficulty:2}),
    make("N39","comms","future","transform","Prévoir le prochain appel","Tu annonces que le prochain appel sera à midi.","Mets « I call at noon » au futur avec will.","I will call at noon",[],"Will se place entre la personne et le verbe de base.",{difficulty:2}),
    make("N40","comms","listening","listen","Un échange en deux répliques","Deux collègues conviennent d’un repère.","Où vont-ils se retrouver ?","Outside the terminal",["Inside the terminal","Outside the terminal","At the station"],"Outside signifie à l’extérieur.",{audio:"Where shall we meet? Let's meet outside the terminal.",difficulty:2}),
    make("N41","station","perfect","transform","Le bilan de la garde","Le bilan du jour est prêt maintenant.","Reformule avec have + participe : We finish the report.","We have finished the report",[],"Have + finished relie le travail terminé au bilan disponible maintenant.",{difficulty:3}),
    make("N42","comms","order","build","Un message reçu","Tu confirmes un fait simple au poste de garde.","Reconstruis : Nous avons reçu le message.","We received the message",["message","received","the","We","receives"],"Dans ce compte rendu, la personne vient avant le verbe puis l’objet.",{difficulty:2}),
    make("N43","airport","articles","gap","Un aéronef non identifié","Tu aperçois un appareil pour la première fois.","I can see ___ aircraft.","an",["a","an","these"],"Aircraft commence par un son voyelle, d’où an pour présenter un appareil."),
    make("N44","station","vocabulary","match","Repérer les gants","Tu aides un collègue à lire les étiquettes du vestiaire.","Associe gloves à la bonne traduction.","gants",["bottes","gants","casques"],"Gloves signifie « gants »."),
    make("N45","comms","modals","dialogue","Une recommandation","Dans ce dialogue, on te demande simplement un conseil.","Quelle phrase exprime une recommandation ?","You should check the time.",["You should check the time.","You must check the time.","You checked the time."],"Should propose un conseil. Must exprime une obligation."),
    make("N46","medical","have","build","Une information du passager","Le passager indique un mal de tête.","Assemble : J’ai mal à la tête.","I have a headache",["headache","I","have","a","am"],"En anglais, on dit have a headache, avec have et l’article a."),
    make("N47","airport","order","build","Le bus arrive","Sur le panneau, tu confirmes un fait au futur.","Assemble : Le bus arrivera bientôt.","The bus will arrive soon",["will","soon","bus","arrive","The","arrives"],"Personne ou chose → will → verbe de base → détail.",{difficulty:2}),
    make("N48","aircraft","reading","choice","Une note au registre","Le registre dit « No smoke was visible. A strong smell was reported. »","Quel fait est rapporté ?","Une forte odeur.",["Une forte odeur.","De la fumée visible.","Une lumière rouge."],"A strong smell est une forte odeur. No smoke écarte la première information."),
    make("N49","station","agreement","correct","Une routine de la garde","Tu corriges une phrase écrite sur une fiche.","Corrige : She check the list every day.","She checks the list every day",[],"Au présent simple, she demande checks dans cette affirmation.",{difficulty:2}),
    make("N50","comms","present","gap","Un horaire habituel","Il s’agit de l’horaire standard, répété chaque jour.","We ___ at six every morning.","start",["start","starts","started"],"Every morning évoque une routine. Avec we, start reste à la forme de base.")
  ];

  const slots = [
    ["N44","N01"], ["S02","N24"], ["S01","N29"], ["N06","S03"], ["N02","N42"],
    ["N03","N49"], ["S04","N50"], ["S07","N43"], ["N27","A07"], ["N33","N40"],
    ["M05","N38"], ["N36","N18"], ["A06","N32"], ["A02","N11"], ["N10","N16"],
    ["N17","N48"], ["M07","N35"], ["S06","N21"], ["N23","N07"], ["N34","N20"],
    ["S10","N28"], ["N31","N19"], ["N04"], ["C08","N39"], ["A09","N12"],
    ["N25","N30"], ["N41"], ["M10","N45"], ["N09","N15"], ["N37","C11"]
  ];

  const episodes = [
    { id:"handover", title:"Relève à la caserne", universe:"station", description:"Faire connaissance, relire le registre et passer le relais.", ids:["S01","N01","N08","S03","N06","N03","N05","N04","N49","N41"] },
    { id:"airport-walk", title:"Repères à l’aéroport", universe:"airport", description:"Lire le plan et retrouver un collègue.", ids:["N09","N11","A02","N14","N15","N43","N13","N10","N16","N47"] },
    { id:"passenger", title:"Un passager à écouter", universe:"medical", description:"Comprendre ce qu’exprime une personne et reformuler ses informations.", ids:["M01","M02","N17","N18","N19","N20","N22","N23","N46","N24"] },
    { id:"aircraft-report", title:"Observation depuis le poste", universe:"aircraft", description:"Décrire une situation fictive et relire le compte rendu.", ids:["N29","N26","N27","N32","N28","N48","N31","N25","N30","I09"] },
    { id:"radio-handover", title:"Transmission à l’équipe suivante", universe:"comms", description:"Écouter, clarifier et confirmer les informations reçues.", ids:["C01","N33","N35","N34","N37","N36","N40","N42","N38","N39"] }
  ];
  const lexiconText = [
    "shift|garde;on duty|de service;crew|équipe ou équipage;equipment|matériel;hose|tuyau d’incendie;nozzle|lance ou ajutage selon le contexte;locker|casier;gloves|gants;helmet|casque;boots|bottes;logbook|registre;spare battery|batterie de rechange;flashlight|lampe de poche (US);torch|lampe de poche (UK);breathing apparatus|appareil respiratoire;fire station|caserne;check the list|vérifier la liste;handover|passation de service",
    "runway|piste;taxiway|voie de circulation;apron|aire de trafic;aircraft stand|poste de stationnement d’aéronef;gate|porte d’embarquement;terminal|aérogare;control tower|tour de contrôle;holding point|point d’attente;wing|aile;tail|queue de l’appareil;engine|moteur;landing gear|train d’atterrissage;fuselage|fuselage;departure|départ;arrival|arrivée;flight|vol;car park|parking automobile;turn left|tourner à gauche;straight ahead|tout droit;beside|à côté de",
    "passenger|passager ou passagère;ankle|cheville;wrist|poignet;chest|poitrine;headache|mal de tête;dizzy|qui a la tête qui tourne;nauseous|nauséeux;bruise|bleu ou ecchymose;swelling|gonflement;stretcher|brancard;blanket|couverture;bandage|bandage;oxygen mask|masque à oxygène;pain|douleur;where does it hurt?|où avez-vous mal ?;are you allergic to anything?|avez-vous des allergies ?;can you hear me?|vous m’entendez ?",
    "smoke|fumée;flames|flammes;leak|fuite;strong smell|forte odeur;foam|mousse;visible|visible;open|ouvert;closed|fermé;cabin|cabine;further away|plus loin;rescue vehicle|véhicule de secours;report|compte rendu;near|près de;behind|derrière;under|sous",
    "message|message;repeat|répéter;say that again|redire cela;confirm|confirmer;spell|épeler;location|emplacement;at noon|à midi;thirteen|treize;thirty|trente;received|reçu;send|envoyer;stand by|attendez;hard to hear|difficile à entendre;outside|à l’extérieur;inside|à l’intérieur"
  ];
  const alphabet = "Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu"
    .split(" ").map((en,i) => ({ en, fr:"Lettre " + "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[i] + " dans l’alphabet aéronautique", universe:"comms" }));
  const lexicon = [...lexiconText.flatMap((group, i) => group.split(";").map((row) => {
    const [en, fr] = row.split("|");
    return { en, fr, universe: universes[i].id };
  })), ...alphabet];
  window.FRE_CONTENT = {
    concepts: [...concepts, ...extraConcepts], universes, original: [...missions, ...original],
    make, mechanics, written, productive, audioTypes, guides, slots, episodes, lexicon,
    futureUniverse: { id:"adp", name:"Objectif concours ADP", available:false,
      features:["Exercices ciblés","Examens blancs","Épreuves chronométrées","Bilan par compétence"] }
  };
}());
