(function () {
  "use strict";

  const concepts = [
    { id: "be", label: "Le verbe be", logic: "be décrit un état ou une identité : I am, you/we/they are, he/she/it is." },
    { id: "have", label: "Le verbe have", logic: "have indique ce que l'on possède ou ce que l'on a à disposition." },
    { id: "present", label: "Le présent simple", logic: "Le présent simple décrit une habitude, un fait ou une procédure." },
    { id: "questions", label: "Les questions avec do", logic: "Au présent, do/does ouvre la question et le verbe reste à sa forme simple." },
    { id: "negation", label: "La négation", logic: "Au présent, don't/doesn't porte la négation devant le verbe simple." },
    { id: "articles", label: "a, an et the", logic: "a/an présente un élément ; the désigne l'élément déjà identifié." },
    { id: "pronouns", label: "Les pronoms", logic: "Le pronom remplace le nom : I, you, he, she, it, we, they." },
    { id: "there", label: "There is / There are", logic: "There is présente un élément ; there are en présente plusieurs." },
    { id: "can", label: "Can et can't", logic: "can exprime une capacité ou une possibilité ; le verbe qui suit reste simple." },
    { id: "imperative", label: "L'impératif", logic: "Pour une consigne directe, la phrase commence par le verbe simple." },
    { id: "prepositions", label: "Les prépositions", logic: "in, on, at, next to et behind situent une action ou un objet." },
    { id: "past", label: "Le passé simple", logic: "Le passé raconte une action terminée : verbe en -ed ou forme irrégulière." },
    { id: "continuous", label: "Le présent continu", logic: "be + verbe-ing décrit ce qui est en train de se passer." },
    { id: "future", label: "Le futur", logic: "will annonce une décision/prévision ; be going to un projet déjà prévu." },
    { id: "modals", label: "Must et should", logic: "must marque l'obligation ; should donne un conseil. Le verbe reste simple." }
  ];

  const universes = [
    { id: "station", name: "La caserne", icon: "▦", color: "#ff6b22", description: "Prise de garde, matériel et routines" },
    { id: "airport", name: "L'aéroport", icon: "✈", color: "#62d4e8", description: "Repérage, piste et circulation" },
    { id: "medical", name: "Secours à personne", icon: "✚", color: "#63d69a", description: "Bilan, gestes simples et transmission" },
    { id: "aircraft", name: "Intervention aéronautique", icon: "◈", color: "#ffd166", description: "Approche, sécurisation et coordination" },
    { id: "comms", name: "Les communications", icon: "⌁", color: "#b59cff", description: "Radio, messages et compte rendu" }
  ];

  const m = (id, universe, title, concept, type, situation, prompt, answer, choices, explanation, audio) => ({
    id, universe, title, concept, type, situation, prompt, answer, choices, explanation, audio: audio || answer, xp: 20
  });

  const missions = [
    m("S01","station","Prise de garde","be","choice","Vous vous présentez au chef de garde.","Complétez : I ___ ready for duty.","am",["am","is","are"],"Avec I, le verbe be devient am : I am ready."),
    m("S02","station","Présentation de l'équipe","pronouns","choice","Vous désignez deux collègues.","Quel pronom remplace Paul and Sarah ?","they",["he","we","they"],"Deux personnes dont on parle deviennent they."),
    m("S03","station","Inventaire du véhicule","have","build","Vous confirmez l'équipement disponible.","Construisez : Nous avons deux tuyaux d’incendie.","We have two hoses",["We","have","two","hoses","has","a"],"Avec we, on utilise have : We have…"),
    m("S04","station","Routine du matin","present","choice","Vous décrivez une habitude de la garde.","Complétez : We ___ the equipment every morning.","check",["check","checks","checking"],"Avec we au présent simple, le verbe reste check."),
    m("S05","station","Localiser les tenues","there","choice","Vous montrez le vestiaire.","Complétez : There ___ three jackets in the locker.","are",["is","are","am"],"Trois vestes : le pluriel appelle there are."),
    m("S06","station","Consigne de sécurité","imperative","build","Vous donnez une consigne courte.","Construisez : Vérifiez votre masque.","Check your mask",["Check","your","mask","You","checks"],"À l'impératif, on commence directement par le verbe : Check…"),
    m("S07","station","Une radio disponible","articles","choice","Vous demandez un appareil non identifié.","Complétez : I need ___ radio.","a",["a","an","the"],"Radio commence par un son consonne et n'est pas encore identifié : a radio."),
    m("S08","station","Capacité de l'équipe","can","choice","Vous confirmez une compétence.","Complétez : We ___ use this breathing apparatus.","can",["can","are","do"],"Can est suivi directement du verbe simple : can use."),
    m("S09","station","Où est la trousse ?","prepositions","listen","Un collègue vous indique la position de la trousse.","Écoutez puis choisissez le bon emplacement.","next to the door",["next to the door","under the truck","on the roof"],"Next to signifie « à côté de ».","The medical kit is next to the door"),
    m("S10","station","Fin de vérification","past","choice","Vous rendez compte d'une action terminée.","Complétez : I ___ the pump ten minutes ago.","checked",["check","checked","am checking"],"Ten minutes ago indique un moment terminé : checked."),

    m("A01","airport","Identifier la piste","articles","choice","Vous parlez d'une piste précise déjà signalée.","Complétez : The aircraft is on ___ runway.","the",["a","an","the"],"La piste est identifiée dans la situation : the runway."),
    m("A02","airport","Position du véhicule","prepositions","build","Vous annoncez votre emplacement.","Construisez : Nous sommes à la porte 4.","We are at gate four",["We","are","at","gate","four","is","on"],"At situe un point précis : at gate four."),
    m("A03","airport","État de la voie","be","choice","Vous décrivez une voie de circulation.","Complétez : Taxiway Bravo ___ clear.","is",["am","is","are"],"Taxiway Bravo est singulier : it is clear."),
    m("A04","airport","Question au conducteur","questions","build","Vous vérifiez sa connaissance du trajet.","Construisez : Connaissez-vous cet itinéraire ?","Do you know this route",["Do","you","know","this","route","Are","knows"],"Do ouvre la question au présent, puis know reste simple."),
    m("A05","airport","Zone non accessible","negation","choice","Vous expliquez une interdiction de circulation.","Complétez : We ___ enter this area without clearance.","don't",["aren't","don't","doesn't"],"La négation d'un verbe d'action avec we est don't + verbe."),
    m("A06","airport","Trafic en mouvement","continuous","choice","Vous décrivez ce qui se passe maintenant.","Complétez : A bus ___ crossing the taxiway.","is",["is","are","does"],"Action en cours : is + crossing."),
    m("A07","airport","Plusieurs sorties","there","choice","Vous indiquez les accès disponibles.","Complétez : There ___ two exits near the terminal.","are",["is","are","has"],"Two exits est pluriel : there are."),
    m("A08","airport","Suivre le véhicule guide","imperative","listen","La tour donne une instruction simple.","Écoutez et choisissez l'instruction entendue.","Follow the yellow vehicle",["Follow the yellow vehicle","Stop behind the aircraft","Return to the station"],"L'impératif commence par Follow.","Follow the yellow vehicle"),
    m("A09","airport","Arrivée prévue","future","choice","Vous annoncez un événement proche déjà prévu.","Complétez : The flight is going to ___ in five minutes.","land",["lands","land","landing"],"Après going to, le verbe reste à sa forme simple : land."),
    m("A10","airport","Consigne de la visite","modals","choice","Dans le cadre d’une visite fictive, l’organisation exige un gilet.","Complétez : Visitors ___ wear a high-visibility vest.","must",["must","can","should"],"Must exprime l’obligation dans cette phrase."),

    m("M01","medical","Premier contact","be","build","Vous rassurez une victime consciente.","Construisez : Je suis pompier.","I am a firefighter",["I","am","a","firefighter","is","the"],"I s'associe à am ; a présente votre fonction."),
    m("M02","medical","Demander le nom","be","choice","Vous commencez le bilan.","Quelle question est correcte ?","What is your name?",["What your name is?","What is your name?","What does your name?"],"Avec be, on inverse directement : What is your name?"),
    m("M03","medical","Évaluer la douleur","questions","build","Vous vérifiez la présence d'une douleur.","Construisez : Avez-vous mal quelque part ?","Do you have any pain",["have","you","pain","Do","any","Are","has"],"Do + you + have forme la question au présent. Any signifie ici « une douleur, où que ce soit »."),
    m("M04","medical","Respiration en cours","continuous","choice","Vous observez la victime maintenant.","Complétez : She ___ breathing normally.","is",["is","does","are"],"She is + breathing décrit l'action en cours."),
    m("M05","medical","Antécédent négatif","negation","choice","La victime nie une allergie.","Complétez : I ___ have any allergies.","don't",["am not","don't","doesn't"],"Avec I et le verbe have, la négation est don't have."),
    m("M06","medical","Donner une consigne","imperative","build","Vous guidez la victime.","Construisez : Restez assis et respirez lentement.","Stay seated and breathe slowly",["Stay","seated","and","breathe","slowly","stays","breathing"],"Deux impératifs utilisent les verbes simples Stay et breathe."),
    m("M07","medical","Ce que la victime peut faire","can","choice","Vous testez une capacité simple.","Complétez : Can you ___ your fingers?","move",["move","moves","moving"],"Après can, le verbe reste simple : move."),
    m("M08","medical","Matériel nécessaire","have","listen","Votre équipier annonce son matériel.","Écoutez puis choisissez ce qu'il possède.","an oxygen mask",["an oxygen mask","a blanket","two bandages"],"An précède oxygen car le mot commence par un son voyelle.","I have an oxygen mask"),
    m("M09","medical","Chute passée","past","choice","La victime raconte l'accident.","Complétez : I ___ down the stairs.","fell",["fall","fell","am falling"],"Fell est le passé irrégulier de fall."),
    m("M10","medical","Conseil après le bilan","modals","choice","Vous donnez une recommandation prudente.","Complétez : You ___ see a doctor today.","should",["should","can","are"],"Should sert à formuler un conseil."),

    m("I01","aircraft","Départ en intervention","future","build","L'alerte vient de tomber.","Construisez : Nous allons partir maintenant.","We are going to leave now",["We","are","going","to","leave","now","will","leaving"],"Be going to exprime ici une action décidée et imminente."),
    m("I02","aircraft","Fumée visible","there","choice","Vous décrivez la scène à l'arrivée.","Complétez : There ___ smoke near the left engine.","is",["is","are","have"],"Smoke est indénombrable et traité comme singulier : there is."),
    m("I03","aircraft","Localiser le feu","prepositions","choice","Vous précisez la zone touchée.","Complétez : The fire is ___ the wing.","under",["at","under","between"],"Under signifie sous l'aile."),
    m("I04","aircraft","Action immédiate","continuous","choice","Vous rendez compte en direct.","Complétez : We ___ applying foam now.","are",["are","do","is"],"We are + applying décrit l'action en cours."),
    m("I05","aircraft","Ordre d'arrêt","imperative","listen","Le chef d'agrès donne un ordre.","Écoutez puis choisissez l'ordre.","Stop the vehicle",["Stop the vehicle","Open the cabin door","Check the runway"],"À l'impératif, Stop vient en première position.","Stop the vehicle"),
    m("I06","aircraft","Une partie visible","can","choice","Vous décrivez ce qui est visible depuis la fenêtre.","Complétez : We ___ see the tail.","can",["can","are","have"],"Can exprime une possibilité : can see."),
    m("I07","aircraft","Danger identifié","articles","choice","Vous signalez un moteur déjà localisé.","Complétez : Keep away from ___ engine.","the",["a","an","the"],"Le moteur est celui de la situation : the engine."),
    m("I08","aircraft","Obligation de protection","modals","build","Vous rappelez une règle incontournable.","Construisez : Nous devons porter nos casques.","We must wear our helmets",["We","must","wear","our","helmets","should","wearing"],"Must est suivi du verbe simple wear."),
    m("I09","aircraft","Action terminée","past","choice","Vous confirmez la mise en sécurité.","Complétez : The crew ___ the area five minutes ago.","secured",["secures","secured","is securing"],"Five minutes ago appelle le passé : secured."),
    m("I10","aircraft","Absence de victime","negation","choice","Vous faites un premier compte rendu.","Complétez : We ___ see any passengers outside.","don't",["aren't","don't","doesn't"],"Avec we et see, on utilise don't see."),

    m("C01","comms","S'identifier à la radio","be","build","Vous ouvrez une communication.","Construisez : Ici Rescue One.","This is Rescue One",["This","is","Rescue","One","It","are"],"Pour s'identifier à la radio : This is…"),
    m("C02","comms","Demande de répétition","can","choice","Le message est mal reçu.","Complétez : ___ you repeat, please?","Can",["Are","Can","Do"],"Can you repeat? est une demande polie et directe."),
    m("C03","comms","Vérifier la réception","questions","build","Vous contrôlez que le poste reçoit.","Construisez : Me recevez-vous ?","Do you read me",["Do","you","read","me","Are","reading"],"En phraséologie simple : Do you read me?"),
    m("C04","comms","Message négatif","negation","choice","Vous ne comprenez pas la transmission.","Complétez : I ___ understand the message.","don't",["am not","don't","doesn't"],"I don't understand : don't porte la négation."),
    m("C05","comms","Position transmise","prepositions","listen","Un véhicule annonce sa position dans un échange fictif.","Écoutez puis choisissez la position.","at holding point Alfa",["at holding point Alfa","behind station two","on runway six"],"At marque un point précis. L’alphabet aéronautique écrit Alfa avec un f.","We are at holding point Alfa"),
    m("C06","comms","Information actuelle","continuous","choice","Vous annoncez une opération en cours.","Complétez : The team ___ checking the cabin.","is",["is","does","are"],"The team est singulier : is checking."),
    m("C07","comms","Compte rendu passé","past","build","Vous relatez l'action terminée.","Construisez : Nous avons ouvert la porte.","We opened the door",["We","opened","the","door","open","are"],"Opened place l'action dans le passé ; the désigne la porte connue."),
    m("C08","comms","Annonce d'une action","future","choice","Vous prenez une décision immédiate.","Complétez : We ___ call the control room now.","will",["will","are","did"],"Will convient à une décision prise au moment de parler."),
    m("C09","comms","Une information précise","articles","choice","Vous demandez le canal déjà prévu.","Complétez : Use ___ emergency channel.","the",["a","an","the"],"Le canal d'urgence est identifié : the emergency channel."),
    m("C10","comms","Plusieurs véhicules","pronouns","choice","Vous remplacez les véhicules dans le message suivant.","Quel pronom remplace the rescue vehicles ?","they",["it","they","we"],"Un nom pluriel dont on parle devient they."),
    m("C11","comms","Clôturer clairement","present","listen","Le chef confirme une procédure habituelle.","Écoutez et sélectionnez le message exact.","We report after every mission",["We report after every mission","We reported before the call","We are leaving the airport"],"Le présent simple décrit ici une procédure régulière.","We report after every mission")
  ];

  window.FRE_DATA = Object.freeze({ concepts, universes, missions });
}());
