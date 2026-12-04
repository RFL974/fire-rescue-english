(function () {
  "use strict";
  const c = window.FRE_CONTENT;
  const body = '<ellipse cx="160" cy="33" rx="19" ry="25"/><path d="M149 52v14c-22 2-38 7-44 22l-21 62-10 48c-1 7 11 10 14 2l16-43 19-44 4 55-2 44 12 96h18l6-91 6 91h18l12-96-2-44 4-55 19 44 16 43c3 8 15 5 14-2l-10-48-21-62c-6-15-22-20-44-22V52z"/><path class="detail" d="M126 119h68m-67 51q33 18 67 0m-59 80h18m14 0h18"/>';
  const plane = '<path d="M160 12q-19 19-19 67l-5 52-104 50v18l110-20 4 68-43 29v15l57-15 57 15v-15l-43-29 4-68 110 20v-18l-104-50-5-52q0-48-19-67z"/><path class="detail" d="M146 60q14-12 28 0v10q-12-8-28 0zM160 14v260M50 195l78-15m65 0l77 15"/><rect x="91" y="146" width="23" height="48" rx="10"/><rect x="206" y="146" width="23" height="48" rx="10"/><path class="detail" d="M101 146v48m118-48v48"/>';
  const side = '<path d="M19 157q3-25 34-30h199l26-53h18l-10 58 21 9v12l-22 9H55q-26-1-36-5z"/><path class="detail" d="M39 132l16-4 14 10H45zM94 133h13v23H94zM224 133h13v23h-13zM138 137h17m10 0h16m10 0h16M78 163v38m104-39v39"/><path d="M147 152l57 42h-25l-73-39z"/><circle cx="78" cy="205" r="8"/><circle cx="182" cy="205" r="10"/>';
  const map = '<path class="runway" d="M113 17h75v289h-75z"/><path class="stripe" d="M151 28v266M122 37h58"/><path class="taxi" d="M188 91h67v155h-67"/><path class="detail" d="M190 92h59v155h-59"/><path class="apron" d="M210 130h100v76H210z"/><path class="detail" d="M259 146h43m-43 20h43m-43 20h43"/><path d="M272 93h39v35h-39zM22 51h42v43H22zM20 224h57v57H20z"/><circle cx="45" cy="148" r="13"/><path class="detail" d="M211 83v18m6-18v18M66 227v46m-25 13h35"/>';
  const kit = '<path d="M25 42h97v76H25zM49 42V25h48v17"/><path class="detail" d="M36 58h75m-58 42h44"/><path d="M203 37h88v66h-88zM234 37v-9h27v9"/><path class="detail" d="M224 70h10l10-17 10 29 10-12h11"/><path d="M35 202h121v28H35zM45 230l-10 31m106-31 13 31"/><circle cx="37" cy="263" r="8"/><circle cx="153" cy="263" r="8"/><rect x="225" y="186" width="25" height="80" rx="12"/><path class="detail" d="M233 185v-19h11v19"/>';
  const station = '<path d="M29 32h102v118H29zM48 51h63v83H48z"/><path class="detail" d="M76 58v62m16-38h11"/><path d="M209 29h52v83h-52zM222 29v-14m5 43h19m-19 18h19"/><circle cx="88" cy="233" r="40"/><path class="detail" d="M88 208a25 25 0 1 0 25 25"/><path d="M190 235h112v17H190zM201 235v-41h87v41M198 204h95"/>';

  const boards = {
    front:{ title:"Corps humain · face", note:"Le patient te fait face. Sa droite est à gauche de l’image.", image:body + '<path class="detail" d="M151 31h3m12 0h3m-14 15h10"/><path d="M125 305h30v18h-37m51-18h25l10 18h-35"/>',
      zones:[["head","Head","Tête",160,27],["neck","Neck","Cou",160,63],["r-shoulder","Right shoulder","Épaule droite",123,85],["l-shoulder","Left shoulder","Épaule gauche",197,85],
        ["chest","Chest","Poitrine",160,111],["abdomen","Abdomen","Abdomen",160,151],["r-wrist","Right wrist","Poignet droit",87,180],["l-wrist","Left wrist","Poignet gauche",233,180],
        ["r-knee","Right knee","Genou droit",138,242],["l-knee","Left knee","Genou gauche",182,242],["l-ankle","Left ankle","Cheville gauche",180,295],["r-ankle","Right ankle","Cheville droite",140,295]] },
    back:{ title:"Corps humain · dos", note:"Le patient te tourne le dos. Sa droite est à droite de l’image.", image:body + '<path class="detail" d="M160 69v99m-25-67 20 9m30-9-20 9"/><path d="M125 305h30v18h-37m51-18h25l10 18h-35"/>',
      zones:[["upper-back","Upper back","Haut du dos",160,104],["lower-back","Lower back","Bas du dos",160,155],["r-elbow","Right elbow","Coude droit",222,128],["l-elbow","Left elbow","Coude gauche",98,128],
        ["r-hip","Right hip","Hanche droite",183,184],["l-hip","Left hip","Hanche gauche",137,184],["r-calf","Right calf","Mollet droit",182,271],["l-calf","Left calf","Mollet gauche",138,271]] },
    aircraft:{ title:"Biréacteur générique · dessus", note:"Le nez pointe vers le haut. Les côtés sont ceux de l’avion.", image:plane,
      zones:[["nose","Nose","Nez",160,29],["fuselage","Fuselage","Fuselage",160,104],["l-engine","Left engine","Moteur gauche",101,162],["r-engine","Right engine","Moteur droit",219,162],
        ["l-wingtip","Left wingtip","Extrémité d’aile gauche",42,186],["r-wingtip","Right wingtip","Extrémité d’aile droite",278,186],["tail","Tail","Queue",160,263],["l-tail","Left horizontal stabiliser","Plan fixe horizontal gauche",117,281]] },
    profile:{ title:"Biréacteur générique · profil", note:"Repères de vocabulaire. Les ouvertures dessinées ne sont pas propres à un modèle.", image:side,
      zones:[["flight-deck","Flight deck","Poste de pilotage",55,134],["cabin","Passenger cabin","Cabine passagers",161,133],["door","Passenger door","Porte passagers",99,149],
        ["vertical","Vertical stabiliser","Dérive",282,97],["nose-gear","Nose landing gear","Train avant",78,205],["main-gear","Main landing gear","Train principal",182,205]] },
    aerodrome:{ title:"Aérodrome fictif · plan simplifié", note:"Repère les infrastructures. Le tracé sert uniquement au vocabulaire.", image:map,
      zones:[["runway","Runway","Piste",150,154],["threshold","Runway threshold","Seuil de piste",150,36],["taxiway","Taxiway","Voie de circulation",219,246],
        ["apron","Apron","Aire de trafic",233,168],["stand","Aircraft stand","Poste de stationnement",285,170],["holding","Holding point","Point d’attente",211,91],
        ["terminal","Terminal","Aérogare",291,109],["tower","Control tower","Tour de contrôle",45,148],["hangar","Hangar","Hangar",43,72],["station","Fire station","Caserne",49,248]] },
    medicalKit:{ title:"Matériel de secours", note:"Identifie les objets sans déduire leur usage clinique.", image:kit,
      zones:[["bag","First-aid bag","Sac de premiers secours",72,72],["monitor","Monitor","Moniteur",246,70],["stretcher","Stretcher","Brancard",98,218],["oxygen","Oxygen cylinder","Bouteille d’oxygène",236,222]] },
    stationKit:{ title:"Matériel de la caserne", note:"Repère les objets du vestiaire et du local.", image:station,
      zones:[["locker","Locker","Casier",86,89],["radio","Handheld radio","Radio portative",233,67],["hose","Fire hose","Tuyau d’incendie",88,231],["bench","Bench","Banc",243,220]] }
  };
  const tasks = [
    ["BV01","front","r-shoulder","l-shoulder r-wrist l-knee","Le passager décrit sa douleur.","My right shoulder hurts.",true],
    ["BV02","front","l-ankle","r-ankle r-knee l-wrist","Le passager suit l’illustration avec toi.","My left ankle is swollen.",true],
    ["BV03","front","chest","head abdomen r-shoulder","Le passager montre sa poitrine.","Point to the chest."],
    ["BV04","front","r-wrist","l-wrist l-shoulder r-knee","Tu repères le mot entendu.","I hurt my right wrist.",true],
    ["BV05","front","abdomen","head chest l-shoulder","Tu lis une mention du ventre.","Point to the abdomen."],
    ["BV06","back","l-calf","r-calf l-hip r-elbow","Le patient est représenté de dos.","My left calf feels tight.",true],
    ["BV07","back","r-elbow","l-elbow r-hip l-calf","Tu vérifies ce que désigne le patient.","It hurts near my right elbow."],
    ["BV08","back","lower-back","upper-back l-hip r-elbow","Tu distingues le haut et le bas du dos.","I have an ache in my lower back."],
    ["BV09","aircraft","l-engine","r-engine nose r-wingtip","Tu repères la localisation de l’observation.","Smoke is visible near the left engine.",true],
    ["BV10","aircraft","r-wingtip","l-wingtip nose tail","Le collègue décrit un repère extérieur.","Look at the right wingtip on the picture."],
    ["BV11","aircraft","fuselage","tail l-engine r-wingtip","Tu distingues corps et appendices.","Point to the fuselage."],
    ["BV12","aircraft","l-tail","l-wingtip r-engine nose","Tu localises la partie horizontale de la queue.","Find the left horizontal stabiliser."],
    ["BV13","profile","nose-gear","main-gear flight-deck door","Tu distingues les deux ensembles de roues.","Find the nose landing gear."],
    ["BV14","profile","flight-deck","cabin door vertical","Tu lis le nom de l’espace réservé aux pilotes.","Locate the flight deck."],
    ["BV15","profile","vertical","door main-gear flight-deck","Tu repères la dérive sur un profil.","Locate the vertical stabiliser."],
    ["BV16","profile","cabin","nose-gear flight-deck vertical","Tu situes la cabine sur un profil.","Locate the passenger cabin."],
    ["BV17","aerodrome","taxiway","runway apron tower","Tu différencies une piste et une voie de circulation.","Find the taxiway."],
    ["BV18","aerodrome","holding","threshold stand terminal","Un message nomme un repère du plan.","The message refers to the holding point.",true],
    ["BV19","aerodrome","apron","runway hangar taxiway","Ton collègue parle de l’aire de trafic.","Find the apron."],
    ["BV20","aerodrome","threshold","holding tower station","Tu repères le seuil dans le plan fictif.","Locate the runway threshold."],
    ["BV21","aerodrome","stand","apron tower runway","Tu distingues un poste de l’aire générale.","Point to a marked aircraft stand."],
    ["BV22","aerodrome","station","hangar tower terminal","Un agent te montre où se trouve la caserne.","Find the fire station."],
    ["BV23","medicalKit","stretcher","monitor oxygen bag","Tu reconnais l’équipement demandé.","Find the stretcher.",true],
    ["BV24","medicalKit","oxygen","stretcher bag monitor","Tu identifies un élément du matériel.","Find the oxygen cylinder."],
    ["BV25","stationKit","radio","hose locker bench","La garde ouvre le local de matériel.","Find the handheld radio.",true],
    ["BV26","stationKit","hose","locker radio bench","Tu vérifies une étiquette au retour de garde.","Find the fire hose."]
  ];
  const visuals = tasks.map(([id,boardId,answerKey,other,situation,english,sound]) => {
    const board = boards[boardId];
    const zones = [answerKey,...other.split(" ")].map((key) => board.zones.find(([id]) => id === key));
    const world = ["front","back","medicalKit"].includes(boardId) ? "medical" : boardId === "aerodrome" ? "airport" : boardId === "stationKit" ? "station" : "aircraft";
    const concept = world === "station" ? "vocabulary" : world === "airport" ? "airfield" : world === "medical" ? (boardId === "medicalKit" ? "vocabulary" : "anatomy") : "airframe";
    return c.make(id,world,concept,"board",board.title,situation,
      sound ? "Écoute, puis place l’étiquette sur le repère correspondant." : "Place l’étiquette sur le repère qui correspond à la consigne.",
      zones[0][1],zones.map((zone) => zone[1]),
      zones[0][1] + " signifie « " + zones[0][2] + " ». " + board.note,
      { family:boardId + "-" + answerKey, audio:english, visual:{ boardId,answerKey,keys:zones.map(([id]) => id),sound:Boolean(sound) } });
  });
  const episodes = [
    ["VIS-corps","Le corps et le matériel","medical",["BV01","BV02","BV03","BV04","BV05","BV06","BV07","BV08","BV23","BV24"]],
    ["VIS-avion","Reconnaître un aéronef","aircraft",["BV09","BV10","BV11","BV12","BV13","BV14","BV15","BV16","N29","N26"]],
    ["VIS-plan","Lire le plan d’aérodrome","airport",["BV17","BV18","BV19","BV20","BV21","BV22","N09","N11","N15","N43"]],
    ["VIS-garde","Repères et matériel de garde","station",["BV25","BV26","S03","S07","S09","N01","N02","N06","N08","N44"]]
  ];
  for (const [id,title,universe,ids] of episodes) c.episodes.push({ id,title,universe,ids,description:"Planche interactive · repères et vocabulaire" });
  c.original.push(...visuals);
  // Rounded reference dimensions, for comparing general silhouettes only.
  const aircraftTypes = [
    {name:"Airbus A320neo",length:37.6,span:35.8,shape:"narrow",role:"Biréacteur à couloir unique"},
    {name:"Airbus A330-300",length:63.7,span:60.3,shape:"wide",role:"Gros-porteur à deux couloirs"},
    {name:"Airbus A350-900",length:66.8,span:64.8,shape:"sweep",role:"Gros-porteur à deux couloirs"},
    {name:"Boeing 737-800 NG",length:39.5,span:35.8,shape:"narrow",role:"Biréacteur à couloir unique, version à ailettes"},
    {name:"Boeing 777-300ER",length:73.9,span:64.8,shape:"wide",role:"Gros-porteur à deux couloirs"},
    {name:"Boeing 787-9",length:62.8,span:60.1,shape:"sweep",role:"Gros-porteur à deux couloirs"},
    {name:"ATR 72-600",length:27.2,span:27.1,shape:"prop",role:"Turbopropulseur régional à aile haute"}
  ];
  function silhouette(type) {
    const wing = type.shape === "prop" ? "M76 134 14 112v-14l62-3h8l62 3v14l-62 22" :
      type.shape === "sweep" ? "M76 143 7 125l-5-8 74-20h8l74 20-5 8-69 18" :
      "M76 143 6 132v-9l70-30h8l70 30v9l-70 11";
    const props = type.shape === "prop" ? '<path class="props" d="M37 99h20m-10-10v20m56-10h20m-10-10v20"/>' :
      '<ellipse cx="46" cy="111" rx="6" ry="14"/><ellipse cx="114" cy="111" rx="6" ry="14"/>';
    return '<svg viewBox="0 0 160 204" aria-hidden="true"><g transform="translate(' + (80-type.span*1.1) +
      ',4) scale(' + (type.span*2.2/160) + ' ' + (type.length*2.53/200) + ')"><path d="' + wing +
      '"/><path d="M74 162 44 175v8l36-5 36 5v-8l-30-13M80 1q-12 14-12 38v113q0 27 12 47 12-20 12-47V39Q92 15 80 1z"/>' +
      props + '</g><path class="scale" d="M4 197h22"/></svg>';
  }
  const comparison = [
    ["AC01","Envergure et longueur","La fiche donne 64,8 m d’envergure pour une longueur de 73,9 m.","Quel modèle de la planche correspond à ces deux valeurs ?","Boeing 777-300ER",["Airbus A350-900","Boeing 787-9"],"Les deux largeurs sont proches sur la planche. La longueur distingue ici le 777-300ER."],
    ["AC02","Aile haute","Tu compares les familles de silhouettes montrées dans l’atlas.","Quel modèle de la planche est un turbopropulseur à aile haute ?","ATR 72-600",["Airbus A320neo","Boeing 737-800 NG"],"Le turbopropulseur se distingue des deux biréacteurs dans cette comparaison."],
    ["AC03","Lire deux longueurs","Tu compares deux valeurs dans l’atlas.","Lequel de ces trois avions est le plus court ?","Airbus A320neo",["Boeing 787-9","Airbus A330-300"],"37,6 m est inférieur à 62,8 et 63,7 m. Longer signifie plus long."],
    ["AC04","Une aile plus large","Tu compares uniquement les valeurs de la planche.","Lequel de ces trois types a la plus grande envergure ?","Airbus A350-900",["Airbus A320neo","ATR 72-600"],"Wingspan est l’envergure. L’A350-900 est le plus large de ces trois types."]
  ].map(([id,title,scene,prompt,answer,other,explanation]) =>
    c.make(id,"aircraft","airframe","choice",title,scene,prompt,answer,[answer,...other],explanation,{ atlas:true }));
  c.original.push(...comparison);
  c.episodes.push({id:"VIS-silhouettes",title:"Comparer les silhouettes",universe:"aircraft",
    ids:["AC01","AC02","AC03","AC04","BV09","BV10","BV13","BV15","BV16","N29"],description:"Dimensions, familles de formes et repères généraux"});
  window.FRE_BOARDS = { boards, visuals, episodes, aircraftTypes, silhouette };
}());
