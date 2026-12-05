(function () {
  "use strict";
  const c = window.FRE_CONTENT;
  const boards = window.FRE_BOARDS.boards;
  const atlas = {
    bodySide:["Corps humain · profil","Vue du côté gauche du patient.",
      '<path d="M142 19q30-13 48 10l2 15 14 14-14 3-3 15-13 7 3 19 24 28-14 52-4 49-10 55 18 23-5 11h-46l-4-24 4-65-17-48 5-66 16-31-9-33z"/><path class="detail" d="M170 112q-12 37-8 71l-9 24m29-179 3 4m-22 252-7 12"/>',
      [["temple","Temple","Tempe",176,34],["neck","Neck","Cou",168,86],["chest","Chest","Poitrine",184,137],["hip","Hip","Hanche",156,191],["heel","Heel","Talon",146,297]]],
    face:["Tête et visage · face","Vue de face.",
      '<path d="M92 75q5-47 68-48t68 48v73q-7 44-31 70l-15 17h-44l-15-17q-24-26-31-70z"/><ellipse cx="93" cy="134" rx="12" ry="26"/><ellipse cx="227" cy="134" rx="12" ry="26"/><path class="detail" d="M111 111q17-13 36 0m26 0q19-13 36 0m-49 10-13 35 13 7 13-7m-40 29q27-13 54 0-27 21-54 0zM146 220h28"/>',
      [["forehead","Forehead","Front",160,66],["r-eye","Right eye","Œil droit",125,112],["l-cheek","Left cheek","Joue gauche",199,150],["nose","Nose","Nez",160,150],["mouth","Mouth","Bouche",160,187],["chin","Chin","Menton",160,222],["r-ear","Right ear","Oreille droite",84,136],["l-ear","Left ear","Oreille gauche",236,136]]],
    throat:["Cou et gorge · face","Le cou désigne la région externe. La gorge est à l’intérieur, à l’avant du cou.",
      '<path d="M119 45h82l-5 64v54l70 38 20 62H34l20-62 70-38v-54z"/><path class="detail" d="M143 50q17 19 34 0m-44 66 27 17 27-17m-27 17v57m0 16-63-25m63 25 63-25"/>',
      [["chin","Chin","Menton",160,57],["throat","Throat","Gorge",160,138],["r-neck","Right side of the neck","Côté droit du cou",123,110],["l-neck","Left side of the neck","Côté gauche du cou",197,110],["r-collarbone","Right collarbone","Clavicule droite",98,187],["l-collarbone","Left collarbone","Clavicule gauche",222,187]]],
    chest:["Thorax · face","La poitrine est la partie supérieure avant du tronc.",
      '<path d="M50 95q40-25 74-23l10-25h52l10 25q34-2 74 23l-22 103-26 80H98l-26-80z"/><path class="detail" d="M94 93q41-12 66 21 25-33 66-21m-66 21v118m-72-114q32-3 57 16m30 0q25-19 57-16m-138 33q33 0 51 18m30 0q18-18 51-18m-125 33q27 3 44 20m30 0q17-17 44-20"/>',
      [["sternum","Breastbone","Sternum",160,154],["r-ribs","Right ribs","Côtes droites",104,177],["l-ribs","Left ribs","Côtes gauches",216,177],["r-collarbone","Right collarbone","Clavicule droite",116,96],["l-collarbone","Left collarbone","Clavicule gauche",204,96],["chest","Chest","Poitrine",160,115]]],
    abdomen:["Abdomen et bassin · face","Dans le langage courant, belly peut désigner le ventre. Stomach peut aussi désigner l’estomac.",
      '<path d="M84 55q36 31 76 31t76-31l-11 84 19 66-31 56-28 25h-50l-28-25-31-56 19-66z"/><path class="detail" d="M160 91v108m-10-47q10 10 20 0m-80 60q32 36 70 27 38 9 70-27"/>',
      [["upper-abdomen","Upper abdomen","Haut de l’abdomen",160,112],["navel","Belly button","Nombril",160,153],["lower-abdomen","Lower abdomen","Bas de l’abdomen",160,195],["r-flank","Right flank","Flanc droit",97,145],["l-flank","Left flank","Flanc gauche",223,145],["pelvis","Pelvis","Bassin",160,246]]],
    backDetail:["Dos et colonne · détail","Vue de dos. Les côtés sont ceux du patient.",
      '<path d="M68 74q33-27 66-23l10-24h32l10 24q33-4 66 23l-16 96-20 106H104L84 170z"/><path class="detail" d="M160 52v200m-61-142 40 27-17 28m99-55-40 27 17 28M116 230q44 22 88 0"/>',
      [["upper-back","Upper back","Haut du dos",160,85],["r-shoulder-blade","Right shoulder blade","Omoplate droite",204,132],["l-shoulder-blade","Left shoulder blade","Omoplate gauche",116,132],["spine","Spine","Colonne vertébrale",160,167],["lower-back","Lower back","Bas du dos",160,228],["r-flank","Right flank","Flanc droit",214,191],["l-flank","Left flank","Flanc gauche",106,191]]],
    arm:["Membre supérieur · bras","Bras gauche, paume tournée vers l’avant.",
      '<path d="M127 39q19-14 50-8l20 35-20 95 14 72-4 52-35 22-24-21 2-54-12-72-8-45z"/><path class="detail" d="M128 149q29 17 51 5m-45 95 36-4m-19 24 6 22"/>',
      [["l-shoulder","Left shoulder","Épaule gauche",154,55],["l-upper-arm","Left upper arm","Haut du bras gauche",150,106],["l-elbow","Left elbow","Coude gauche",151,154],["l-forearm","Left forearm","Avant-bras gauche",158,203],["l-wrist","Left wrist","Poignet gauche",157,246],["l-hand","Left hand","Main gauche",156,279]]],
    hand:["Main droite · paume","Le pouce est à gauche du dessin dans cette vue de la paume droite.",
      '<path d="M134 298l5-44-35-32-37-54q-7-25 12-24l39 44-8-104q0-24 20-20l15 84 1-119q10-24 28-5l7 115 12-99q13-20 28-2l-5 119 20-72q17-13 27 5l-11 103-23 45-18 25v35z"/><path class="detail" d="M138 210q37-28 80-24m-64 78h42"/>',
      [["r-thumb","Right thumb","Pouce droit",87,164],["r-index","Right index finger","Index droit",125,91],["r-middle","Right middle finger","Majeur droit",159,52],["r-ring","Right ring finger","Annulaire droit",205,73],["r-little","Right little finger","Auriculaire droit",244,110],["r-palm","Right palm","Paume droite",181,206],["r-wrist","Right wrist","Poignet droit",175,271]]],
    handBack:["Main gauche · dos","Vue du dos de la main gauche.",
      '<path d="M134 298l5-44-35-32-37-54q-7-25 12-24l39 44-8-104q0-24 20-20l15 84 1-119q10-24 28-5l7 115 12-99q13-20 28-2l-5 119 20-72q17-13 27 5l-11 103-23 45-18 25v35z"/><path class="detail" d="M135 199q43-22 88-21m-65 21v55m19-57 12 57m13-62 11 44"/>',
      [["l-thumb","Left thumb","Pouce gauche",88,164],["l-knuckles","Knuckles","Articulations des doigts",176,191],["l-hand","Back of the left hand","Dos de la main gauche",177,222],["l-index","Left index finger","Index gauche",126,91],["l-wrist","Left wrist","Poignet gauche",174,271]]],
    leg:["Membre inférieur · face","Détail de la jambe gauche. Shin désigne l’avant de la jambe, sous le genou.",
      '<path d="M122 24h81l14 46-24 75 4 38-15 80 38 23q18 17-5 30h-66l-18-15 7-43-15-70 6-37-22-81z"/><path class="detail" d="M132 139q30 19 60 0m-30 30-3 91m-11 25q24-9 54 13"/>',
      [["l-thigh","Left thigh","Cuisse gauche",159,80],["l-knee","Left knee","Genou gauche",160,145],["l-shin","Left shin","Avant de la jambe gauche",163,202],["l-ankle","Left ankle","Cheville gauche",161,266],["l-foot","Left foot","Pied gauche",192,300]]],
    legBack:["Membre inférieur · dos","Détail des deux mollets et de l’arrière des genoux.",
      '<path d="M91 31h58l-2 90-7 57-13 116H95l-10-73 7-79zM171 31h58l-1 111 7 79-10 73h-32l-13-116-7-57z"/><path class="detail" d="M98 126h34m56 0h34m-115 30q-17 40 4 77m101-77q17 40-4 77m-96-1 1 43m94-43-1 43"/>',
      [["l-knee-back","Back of the left knee","Creux derrière le genou gauche",113,126],["r-knee-back","Back of the right knee","Creux derrière le genou droit",207,126],["l-calf","Left calf","Mollet gauche",111,190],["r-calf","Right calf","Mollet droit",209,190],["l-achilles","Left Achilles tendon","Tendon d’Achille gauche",112,263],["r-achilles","Right Achilles tendon","Tendon d’Achille droit",208,263]]],
    foot:["Pied droit · dessus","Les orteils sont en haut. Le gros orteil est du côté intérieur du pied.",
      '<path d="M147 300q-31-14-31-66l11-54-19-49-12-41q-2-29 24-35 18-3 25 21l8-21q17-15 28 8 15-9 24 13 12-3 19 17 20 1 21 23l-15 50-14 82q-2 40-39 52z"/><path class="detail" d="M126 102q47 23 98 21m-86 104 48 11m-49-60 59 13"/>',
      [["r-big-toe","Right big toe","Gros orteil droit",121,80],["r-toes","Right toes","Orteils droits",199,103],["r-instep","Right instep","Dessus du pied droit",170,182],["r-ankle","Right ankle","Cheville droite",158,254]]],
    sole:["Pied gauche · plante","Vue sous le pied gauche. L’arrière du pied correspond au talon.",
      '<path d="M153 300q-39-5-38-48l11-59-25-66q-17-35 9-51 26-9 39 20l5-27q14-22 28 2 17-10 28 10 19-4 23 20 20 5 15 26l-18 45-30 30-4 61q-3 33-43 37z"/><path class="detail" d="M124 145q51 24 85 1m-71 40q16 28 12 46m-19 29q33 22 51-2"/>',
      [["l-toes","Left toes","Orteils gauches",188,108],["l-ball","Ball of the left foot","Avant de la plante du pied gauche",179,153],["l-arch","Left foot arch","Voûte plantaire gauche",157,206],["l-heel","Left heel","Talon gauche",154,267]]]
  };
  for (const [id,[title,note,image,zones]] of Object.entries(atlas)) boards[id] = { title,note,image,zones };
  boards.front.zones.push(
    ["r-hand","Right hand","Main droite",81,209],["l-hand","Left hand","Main gauche",239,209],
    ["r-upper-arm","Right upper arm","Haut du bras droit",113,108],["l-upper-arm","Left upper arm","Haut du bras gauche",207,108],
    ["r-foot","Right foot","Pied droit",133,307],["l-foot","Left foot","Pied gauche",187,307]
  );
  const views = ["front","back",...Object.keys(atlas)];
  const terms = `
head|tête
scalp|cuir chevelu
face|visage
forehead|front
temple|tempe
eye|œil
eyelid|paupière
eyebrow|sourcil
ear|oreille
earlobe|lobe de l’oreille
nose|nez
nostril|narine
mouth|bouche
lip|lèvre
upper lip|lèvre supérieure
lower lip|lèvre inférieure
jaw|mâchoire
chin|menton
cheek|joue
tooth|dent
teeth|dents
tongue|langue
gums|gencives
neck|cou
nape|nuque
throat|gorge
shoulder|épaule
collarbone|clavicule
shoulder blade|omoplate
chest|poitrine, thorax selon le contexte
breastbone|sternum
rib|côte
rib cage|cage thoracique
abdomen|abdomen, registre anatomique
belly|ventre, courant
tummy|ventre, familier, souvent adressé aux enfants
stomach|estomac, ou ventre en langage courant
belly button|nombril, courant
navel|nombril, plus précis
flank|flanc
back|dos
upper back|haut du dos
lower back|bas du dos
spine|colonne vertébrale
hip|hanche
pelvis|bassin
groin|aine
buttock|fesse
armpit|aisselle
upper arm|haut du bras, de l’épaule au coude
elbow|coude
forearm|avant-bras
wrist|poignet
hand|main
palm|paume
knuckle|articulation d’un doigt
finger|doigt
thumb|pouce
index finger|index
middle finger|majeur
ring finger|annulaire
little finger|auriculaire
fingertip|bout du doigt
fingernail|ongle d’un doigt
thigh|cuisse
knee|genou
kneecap|rotule
shin|avant de la jambe sous le genou
calf|mollet
ankle|cheville
heel|talon
foot|pied
feet|pieds
sole|plante du pied
instep|dessus du pied, cou-de-pied
arch of the foot|voûte plantaire
ball of the foot|avant de la plante du pied
Achilles tendon|tendon d’Achille
toe|orteil
big toe|gros orteil
toenail|ongle d’un orteil
joint|articulation
both sides|des deux côtés
on the inside of|sur la face interne de
on the outside of|sur la face externe de
just above|juste au-dessus
just below|juste au-dessous
in front of|devant
behind|derrière
between|entre
near|près de
from … to …|de … à …
`.trim().split("\n").map((row) => row.split("|"));
  const symptoms = `
pain|douleur
sharp pain|douleur vive
dull pain|douleur sourde
burning sensation|sensation de brûlure
throbbing pain|douleur pulsatile, qui bat
stabbing pain|douleur en coup de poignard
shooting pain|douleur fulgurante ou qui élance
aching|douleur sourde et persistante selon le contexte
sore|douloureux, sensible selon le contexte
hurt|faire mal, ou blesser selon la construction
tingling|fourmillements
pins and needles|fourmillements, sensation d’aiguilles
numbness|engourdissement, perte de sensibilité selon le contexte
numb|engourdi, insensible dans certains contextes
swelling|gonflement
swollen|gonflé
bruising|ecchymoses, bleus
bruise|bleu, ecchymose
itching|démangeaison
itchy|qui démange
stiffness|raideur
stiff|raide
tenderness|sensibilité douloureuse au toucher
tender to the touch|sensible au toucher
tightness|sensation de serrement
cramp|crampe
bleeding|saignement
cut|coupure
scrape|éraflure
weakness|faiblesse
feeling weak|sensation de faiblesse
fatigue|fatigue
exhausted|épuisé
dizziness|vertiges ou étourdissements selon le ressenti
dizzy|étourdi, avoir la tête qui tourne selon le contexte
light-headed|avoir la tête légère, se sentir près du malaise
the room is spinning|j’ai l’impression que la pièce tourne
unsteady|instable, qui manque d’équilibre
faint|s’évanouir, ou se sentir faible selon la construction
pass out|perdre connaissance, courant
black out|perdre connaissance ou avoir un trou de mémoire selon le contexte
feel faint|avoir l’impression qu’on va s’évanouir
nausea|nausée
feel sick|avoir la nausée, ou se sentir mal selon le contexte
be sick|vomir dans de nombreux usages britanniques
vomit|vomir
shortness of breath|essoufflement, difficulté à respirer
short of breath|essoufflé, à court de souffle
struggling to breathe|avoir du mal à respirer
it’s hard to breathe|c’est difficile de respirer
I can’t breathe properly|je n’arrive pas à respirer normalement
chest tightness|sensation de serrement dans la poitrine
wheeze|respirer en sifflant
shivering|frissons ou tremblements
clammy|moite
comes and goes|vient par intermittence
getting worse|qui s’aggrave
easing|qui s’atténue
spreads to|s’étend à
started suddenly|a commencé soudainement
constant|continu, constant selon le contexte
mild|léger
severe|intense ou important selon le contexte
about twenty minutes ago|il y a environ vingt minutes
`.trim().split("\n").map((row) => row.split("|"));
  const existing = new Set(c.lexicon.map(({en}) => en.toLowerCase()));
  for (const [en,fr] of [...terms,...symptoms]) {
    if (!existing.has(en.toLowerCase())) c.lexicon.push({ en,fr,universe:"medical" });
    existing.add(en.toLowerCase());
  }
  const special = [
    ["general","General symptom","Symptôme général"], ["unspecified","Not specified","Localisation non précisée"]
  ];
  const manifestations = `
Douleur et brûlure|front|My left knee hurts, and I have a burning sensation in my right hand.|pain~genou~l-knee;burn~main~r-hand|r-knee l-hand l-knee r-hand
Engourdissement et douleur|front|My right shoulder is sore, and I can’t feel my left hand properly.|pain~épaule~r-shoulder;numb~main~l-hand|r-shoulder l-shoulder r-hand l-hand
Cheville et poignet|front|My right ankle is swollen, and my left wrist hurts.|swelling~cheville~r-ankle;pain~poignet~l-wrist|r-ankle l-ankle r-wrist l-wrist
Une localisation manque|front|My shoulder hurts. I feel really dizzy too.|pain~non précisée~unspecified;dizzy~général~general|r-shoulder l-knee chest
Chute et nausée|front|I hurt my right wrist when I fell. Now I feel sick.|pain~poignet~r-wrist;nausea~général~general|r-wrist l-wrist r-knee chest
Cou et poitrine|front|My neck feels stiff. I also feel a tight band across my chest.|stiff~cou~neck;tight~poitrine~chest|head neck chest abdomen
Ventre et faiblesse|front|There’s a dull pain in my belly, and I feel weak all over.|pain~ventre~abdomen;weak~général~general|abdomen chest l-knee head
Les deux côtés du message|front|My left shoulder is bruised, and my right knee feels stiff.|bruise~épaule~l-shoulder;stiff~genou~r-knee|l-shoulder r-shoulder l-knee r-knee
Douleur qui s’étend|front|The pain started in my chest and then spread to my left upper arm.|origin~poitrine~chest;spread~haut du bras~l-upper-arm|chest r-upper-arm l-upper-arm abdomen
Haut du bras et doigts|front|My right upper arm hurts. I have pins and needles in my left hand.|pain~haut du bras~r-upper-arm;tingle~main~l-hand|r-upper-arm l-upper-arm r-hand l-hand
Mollet et coude|back|My left calf feels tight, and my right elbow is bruised.|tight~mollet~l-calf;bruise~coude~r-elbow|l-calf r-calf r-elbow l-elbow
Mal de dos et fourmillements|back|I have an ache in my lower back and tingling in my left calf.|pain~dos~lower-back;tingle~mollet~l-calf|upper-back lower-back r-calf l-calf
Deux faits rapportés|back|She says her right hip hurts and her right elbow is tender when touched.|pain~hanche~r-hip;tender~coude~r-elbow|r-hip l-hip r-elbow l-elbow
Vertiges et dos|back|I feel dizzy. My upper back started aching just before that.|dizzy~général~general;pain~dos~upper-back|upper-back lower-back l-elbow r-calf
Douleur sans localisation|back|He says he is in pain but hasn’t told me where. He says he feels weak all over.|pain~non précisée~unspecified;weak~général~general|upper-back l-hip r-elbow
Démangeaison au visage|face|There’s an itch on my left cheek, and my forehead is sore.|itch~joue~l-cheek;pain~front~forehead|forehead l-cheek chin mouth
Le nez et le menton|face|My nose is bleeding, and my chin feels tender to the touch.|bleed~nez~nose;tender~menton~chin|nose chin forehead r-ear
Pression et audition|face|I have a tight feeling across my forehead, and my right ear hurts.|tight~front~forehead;pain~oreille~r-ear|forehead r-ear l-ear chin
Gorge et clavicule|throat|My throat feels tight, and I have a sharp pain over my left collarbone.|tight~gorge~throat;pain~clavicule~l-collarbone|chin throat r-collarbone l-collarbone
Côtes et poitrine|chest|My right ribs are sore, and there’s a bruise over my breastbone.|pain~côtes~r-ribs;bruise~sternum~sternum|r-ribs l-ribs sternum chest
Flanc et bas du ventre|abdomen|My right side hurts here in the flank, and I feel a burning sensation low in my abdomen.|pain~flanc~r-flank;burn~abdomen~lower-abdomen|r-flank l-flank upper-abdomen lower-abdomen
Dos et côté|backDetail|There’s a dull ache in my upper back and a sharp pain around my right shoulder blade.|pain~dos~upper-back;sharp~omoplate~r-shoulder-blade|upper-back lower-back r-shoulder-blade l-shoulder-blade
Avant-bras et poignet|arm|I scraped my left forearm. My left wrist hurts when I turn it.|scrape~avant-bras~l-forearm;pain~poignet~l-wrist|l-upper-arm l-elbow l-forearm l-wrist
Pouce et paume|hand|My right thumb is swollen, and the palm of that hand is tingling.|swelling~pouce~r-thumb;tingle~paume~r-palm|r-thumb r-index r-palm r-wrist
Doigts et dessus de la main|handBack|There are bruises on my left knuckles, and the back of that hand feels numb.|bruise~articulations~l-knuckles;numb~main~l-hand|l-thumb l-index l-knuckles l-hand
Jambe après le choc|leg|My left shin is scraped, and my left knee is swollen.|scrape~avant de la jambe~l-shin;swelling~genou~l-knee|l-thigh l-knee l-shin l-ankle
Douleur derrière le genou|legBack|The back of my right knee aches. My left calf feels stiff.|pain~derrière le genou~r-knee-back;stiff~mollet~l-calf|r-knee-back l-knee-back r-calf l-calf
Repères du pied droit|foot|My big toe is sore, and there’s a burning sensation over the top of my right foot.|pain~gros orteil~r-big-toe;burn~dessus du pied~r-instep|r-big-toe r-toes r-instep r-ankle
Plante et talon|sole|My left heel is tender, and I get pins and needles under the front of that foot.|tender~talon~l-heel;tingle~avant de la plante~l-ball|l-toes l-ball l-arch l-heel
Un malaise sans endroit|bodySide|I feel like I might pass out. My left heel hurts as well.|faint~général~general;pain~talon~heel|temple neck hip heel
Une cheville après l’escalier|front|I twisted my left ankle on the stairs. It hurts here.|pain~cheville~l-ankle|l-ankle r-ankle l-knee r-wrist
Haut du dos entre les épaules|back|The ache is high up in my back, between my shoulders.|pain~dos~upper-back|upper-back lower-back r-elbow r-hip
Picotements dans un seul œil|face|My right eye is itchy. The other eye is fine.|itch~œil~r-eye|r-eye l-cheek mouth r-ear
Une gorge irritée|throat|My throat is sore when I swallow.|pain~gorge~throat|chin throat r-collarbone l-collarbone
Localisation au sternum|chest|I’m tender just over the breastbone, in the middle of my chest.|tender~sternum~sternum|sternum r-ribs l-ribs r-collarbone
Nombril pris comme repère|abdomen|There’s a burning sensation around my belly button.|burn~nombril~navel|navel upper-abdomen lower-abdomen r-flank
Côté et omoplate|backDetail|There’s a sharp pain close to my left shoulder blade.|sharp~omoplate~l-shoulder-blade|l-shoulder-blade r-shoulder-blade spine lower-back
La douleur de l’articulation|arm|The pain is right on my left elbow, not in the forearm.|pain~coude~l-elbow|l-elbow l-forearm l-shoulder l-wrist
Doigt bleu|hand|The tip of my right index finger is bruised.|bruise~index~r-index|r-index r-middle r-thumb r-palm
Une coupure sur le dos de la main|handBack|There’s a small scrape on the back of my left hand, away from my wrist.|scrape~main~l-hand|l-hand l-wrist l-thumb l-index
Une gêne derrière la jambe|legBack|I’ve got cramp in my right calf.|cramp~mollet~r-calf|r-calf l-calf r-knee-back r-achilles
Orteils engourdis|foot|All the toes on my right foot feel numb.|numb~orteils~r-toes|r-toes r-instep r-ankle r-big-toe
Voûte douloureuse|sole|It aches in the arch underneath my left foot.|pain~voûte~l-arch|l-arch l-ball l-heel l-toes
Durée sans lieu connu|front|I’ve had this pain since breakfast. I can’t describe where it is.|pain~non précisée~unspecified|head chest abdomen r-knee
Faiblesse généralisée|back|I feel weak all over. It isn’t just one arm or one leg.|weak~général~general|upper-back r-elbow l-hip r-calf
`.trim().split("\n");
  const labels = {
    pain:["Douleur","Pain"], burn:["Sensation de brûlure","Burning sensation"], numb:["Engourdissement","Numbness"],
    swelling:["Gonflement","Swelling"], dizzy:["Vertiges","Dizziness"], faint:["Impression de s’évanouir","Feeling faint"], nausea:["Nausée","Nausea"],
    stiff:["Raideur","Stiffness"], tight:["Serrement","Tightness"], weak:["Faiblesse","Weakness"], bruise:["Bleu / ecchymose","Bruising"],
    tingle:["Fourmillements","Tingling"], origin:["Point de départ de la douleur","Where the pain started"],
    spread:["Zone où s’étend la douleur","Where the pain spreads"], tender:["Sensibilité au toucher","Tenderness"],
    itch:["Démangeaison","Itching"], bleed:["Saignement","Bleeding"], sharp:["Douleur vive","Sharp pain"], scrape:["Éraflure","Scrape"], cramp:["Crampe","Cramp"]
  };
  const mapQuestions = manifestations.map((line,index) => {
    const [title,board,audio,facts,keys] = line.split("|");
    const id = "C4-MAP-" + String(index + 1).padStart(2,"0");
    const targets = facts.split(";").map((fact) => {
      const [symptom,region,zone] = fact.split("~");
      const opposite = symptom === "origin" ? "spread" : symptom === "spread" ? "origin" : symptom === "pain" ? "tingle" : "pain";
      const wrong = symptom === "stiff" ? "itch" : "stiff";
      return { symptom,region,zone,options:[symptom,opposite,wrong] };
    });
    return c.make(id,"medical","symptom-map","placement",title,"Patient ou accompagnant fictif.",
      "Identifie chaque symptôme, puis place son étiquette sur le schéma.",
      targets.map(({zone}) => zone).join(", "),[],"Vérifie le symptôme, la zone et le côté indiqués, selon le point de vue du patient.",{
        audio, channel:"patient", difficulty:targets.length === 1 ? 1 : index < 5 ? 2 : 3,
        placement:{ board,keys:keys.split(" "),targets,sound:true,language:"fr" }
      });
  });
  const mapVariants = mapQuestions.map((item) => ({
    ...item, id:item.id + "-en", variant:true,
    prompt:"Lis le récit, puis associe les termes anglais aux zones indiquées.",
    placement:{ ...item.placement,sound:false,language:"en" }
  }));
  const landmarkTasks = views.flatMap((id,index) => {
    const zoneList = boards[id].zones;
    return zoneList.slice(0,2).map(([answerKey,label,fr],offset) => {
      const other = zoneList.filter(([key]) => key !== answerKey).slice(-3);
      return c.make("C4-BODY-"+(index+1)+"-"+(offset+1),"medical","anatomy","board",boards[id].title,
        "Travaille les repères anatomiques à partir du schéma.",offset ? "Écoute, puis place l’étiquette." : "Lis le terme, puis place l’étiquette.",
        label,[label,...other.map(([,en]) => en)],"« " + label + " » désigne cette zone : " + fr + ". " + boards[id].note,{
          family:"body-views-"+id,audio:label,visual:{ boardId:id,answerKey,keys:[answerKey,...other.map(([key]) => key)],sound:Boolean(offset) }
        });
    });
  });
  const exchanges = `
Préciser le haut du bras|front|My arm hurts.|Which arm hurts, and where exactly?|My left upper arm, just above the elbow.|l-upper-arm r-upper-arm l-wrist r-wrist
De quel côté du cou ?|throat|I have a stiff neck.|Which side feels stiff?|On the right side, halfway down my neck.|r-neck l-neck throat r-collarbone
Repérer le bas du dos|backDetail|My back aches.|Is that higher up or lower down?|Lower down, just above my hips.|lower-back upper-back spine r-shoulder-blade
Localiser la gêne dans la main|hand|I have pins and needles in my right hand.|Which part of that hand?|In my palm, not in the fingers.|r-palm r-thumb r-index r-wrist
Douleur à un genou|front|She says she fell and hurt her knee.|Which knee did she hurt?|She pointed to her right knee.|r-knee l-knee r-ankle l-wrist
Une côte sensible|chest|It hurts around my ribs when I move.|Which side of your ribs hurts?|The left side, just below my arm.|l-ribs r-ribs sternum chest
Préciser l’oreille|face|My ear still hurts.|Which ear is it?|My left ear. It has been sore since this morning.|l-ear r-ear forehead chin
Zone du ventre|abdomen|It hurts in my belly.|Is the pain higher up or lower down?|Lower down, below my belly button.|lower-abdomen upper-abdomen navel pelvis
Entre genou et hanche|leg|My left leg feels sore.|Where on your left leg?|In my thigh, above the knee.|l-thigh l-shin l-ankle l-foot
Le côté du mollet|legBack|One of my calves is cramping.|Which calf is it?|It’s the right one. It comes and goes.|r-calf l-calf r-knee-back l-achilles
Dessous du pied|sole|It’s sore underneath my left foot.|Is it at the front or near the heel?|At the heel, right at the back.|l-heel l-ball l-arch l-toes
Préciser une éraflure|arm|I scraped my left arm against the seat.|Which part of your arm was scraped?|My forearm, between my elbow and my wrist.|l-forearm l-wrist l-elbow l-upper-arm
`.trim().split("\n").map((row,index) => {
    const [title,board,first,ask,reply,regions] = row.split("|");
    const keys = regions.split(" ");
    const choices = keys.map((key) => boards[board].zones.find(([id]) => id === key)[1]);
    return c.make("C4-LOC-"+String(index+1).padStart(2,"0"),"medical","symptom-map","conversation",title,"Conversation fictive.",
      "Quelle question permet de préciser la zone ?",choices[0],choices,"Le repère correspond à la zone et au côté explicitement indiqués.",{
        channel:"patient",audio:first,difficulty:2,anatomyDialogue:{board,keys},
        conversation:{kind:"patient",level:7,first,ask,initialChoices:[ask,"What time is your flight?","Could you tell me your name?"],reply,
          finalPrompt:"Touche sur le schéma la zone précisée dans la réponse."}
      });
  });
  const equipment = {
    softKit:{ title:"Matériel · textile et protection",note:"Reconnais les objets. La planche travaille le vocabulaire.",
      image:'<rect x="34" y="46" width="72" height="66" rx="8"/><path class="detail" d="M37 68q26-18 65 6m-65 7q33-11 65 6"/><path d="M191 48h93v62h-93z"/><path class="detail" d="M205 59h65v38h-65z"/><path d="M52 274l-13-61q10-11 24 11l2-43q7-11 11 2l5 22 4-28q9-8 12 3l1 28 8-17q10-7 11 3l-6 44-16 29z"/><path d="M192 202h100v76H192z"/><path class="detail" d="M192 223h100m-90-12v57m13-57v57m13-57v57"/>',
      zones:[["bandage","Bandage","Bande",70,73],["dressing","Dressing","Pansement",237,78],["gloves","Gloves","Gants",78,231],["blanket","Blanket","Couverture",242,238]] },
    toolsKit:{ title:"Matériel · repères et contrôle",note:"Reconnais les objets, sans faire d’exercice de soin.",
      image:'<rect x="39" y="36" width="80" height="90" rx="7"/><path class="detail" d="M49 58h50v42H49zM48 124q14 32 61 11"/><path d="M207 39h21l10 81-11 8h-12z"/><path class="detail" d="M213 54h17m-14 16h12"/><path d="M36 199q40-39 91 0l-20 62H56z"/><path class="detail" d="M76 183v-15m-38 39-17-10m88 10 19-10"/><path d="M204 185h83v81h-83z"/><path class="detail" d="M209 198h72m-72 14h72m-72 14h72m-72 14h72m-72 14h72"/>',
      zones:[["cuff","Blood pressure cuff","Brassard de tension",78,77],["thermometer","Thermometer","Thermomètre",220,78],
        ["oxygen-mask","Oxygen mask","Masque à oxygène",78,211],["splint","Splint","Attelle",246,224]] }
  };
  Object.assign(boards,equipment);
  const equipmentTasks = Object.entries(equipment).flatMap(([boardId,board],group) =>
    board.zones.map(([answerKey,label,fr],index) => {
      const other = board.zones.filter(([id]) => id !== answerKey);
      return c.make("C4-KIT-"+(group*4+index+1),"medical","vocabulary","board",board.title,
        "Un collègue nomme un objet du matériel.", "Écoute, puis place l’étiquette sur le repère correspondant.",
        label,[label,...other.map(([,en]) => en)],"« " + label + " » signifie « " + fr + " ».",{
          family:"kit-"+answerKey,audio:label,visual:{ boardId,answerKey,keys:[answerKey,...other.map(([key]) => key)],sound:true }
        });
    }));
  c.episodes.push({
    id:"VIS-medical-gear",title:"Reconnaître le matériel de secours",universe:"medical",description:"Écoute et associe dix objets à leur représentation.",
    ids:[...equipmentTasks.map(({id}) => id),"BV23","BV24"]
  });
  c.original.push(...mapQuestions,...landmarkTasks,...exchanges,...equipmentTasks);
  window.FRE_VARIATIONS.push(...mapVariants);
  window.FRE_BODY = { views,terms,symptoms,labels,special,mapQuestions,mapVariants,landmarkTasks,exchanges };
}());
