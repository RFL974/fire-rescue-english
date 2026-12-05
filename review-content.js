(function () {
  "use strict";
  const c = window.FRE_CONTENT;
  const variants = window.FRE_VARIATIONS;
  const byId = new Map([...c.original,...variants].map((item) => [item.id,item]));
  const outcomes = { corrected:[], replaced:[], retired:[], reviewed:[] };
  const edit = (id,patch,category = "corrected") => {
    const item = byId.get(id);
    if (!item) throw new Error("Missing editorial target " + id);
    Object.assign(item,patch,{review:"reviewed"});
    outcomes[category].push(id);
    return item;
  };
  const badge = "F3-airport-044-C";
  const curated = new Set([
    badge, "F3-station-001-C", "F3-station-004-C", "F3-station-006-C", "F3-station-009-C", "F3-station-016-C",
    "F3-station-018-C", "F3-station-021-C", "F3-station-028-C", "F3-station-033-C", "F3-station-038-C",
    "F3-airport-004-C", "F3-airport-005-C", "F3-airport-007-C", "F3-airport-008-C", "F3-airport-016-C",
    "F3-airport-024-C", "F3-airport-027-C", "F3-airport-029-C", "F3-airport-034-C", "F3-airport-039-C",
    "F3-airport-043-C", "F3-airport-046-C"
  ]);
  for (const item of variants) {
    if (!/^F3-[a-z]+-\d{3}-[QRC]$/.test(item.id)) continue;
    if (!curated.has(item.id)) {
      item.retired = true;
      item.review = "retired";
      outcomes.retired.push(item.id);
      continue;
    }
    const source = item.audio;
    const [,world] = item.id.split("-");
    edit(item.id,{
      title:item.id === badge ? "À qui est ce badge ?" : world === "station" ? "Dictée · relève à la caserne" : "Dictée · au terminal",
      situation:world === "station" ? "Tu notes les mots d’un collègue de la caserne." : "Tu notes les mots prononcés au terminal.",
      prompt:"Écris exactement ce que tu entends.",answer:source,audio:source,concept:"listening",
      explanation:"Découpe la phrase en petits groupes. Après réécoute, vérifie les mots de liaison et leur ordre.",
      difficulty:source.split(/\s+/).length > 11 ? 2 : 1
    },"replaced");
  }
  const badgeReplies = ["No, it is not mine.","No, that is not my badge.","No, this badge is not mine.","No, it belongs to someone else.",
    "Yes, it is mine.","Yes, that’s my badge.","Yes, this is my badge.","It’s mine.","It isn’t mine.","No, it is not my badge."];
  const badgeNote = "« Your badge » désigne ton badge. « Yours » remplace le nom et signifie le tien. « My badge » désigne mon badge. « Mine » signifie le mien.";
  Object.assign(byId.get(badge),{conversational:badgeReplies,explanation:badgeNote,intent:"transcription d’une question de possession"});
  edit("F3-airport-044",{
    explanation:badgeNote,intent:"pronom possessif sans nom",
    prompt:"Complète avec le pronom possessif qui remplace your badge : Excuse me, is this badge ___?"
  });
  edit("N20",{prompt:"Écris exactement ce que tu entends.",explanation:"« My ankle » signifie ma cheville. Le mot « hurts » indique qu’elle fait mal."});
  edit("N34",{prompt:"Note le numéro entendu. Tu peux l’écrire en lettres ou en chiffres.",intent:"transcrire un numéro"});
  edit("N04",{grammar:"did-base",explanation:"DID porte le passé dans cette question. La forme attendue est « Did you check the list? »."});
  edit("C4-PNT-01-free-fr",{semantic:"smoke",answer:"Fumée en cabine. Aucune flamme visible. 152 personnes à bord."});
  edit("C4-PNT-03-free-fr",{semantic:"fuelMass",answer:"Environ 3 200 kilogrammes de carburant."});
  edit("C4-ATC-01-free-en",{alternatives:["The aircraft is stationary.","It isn’t moving.","It is not moving.","The aircraft is standing still."],
    contradictions:{"The aircraft is moving.":"motion","The plane is moving.":"motion","It is moving.":"motion"}});
  const enrichDialogue = (id,patch,reactions) => {
    const original = byId.get(id);
    edit(id,{...patch,conversation:{...original.conversation,reactions}});
  };
  enrichDialogue("PA02",{distractors:{"Left shoulder":"side","Right elbow":"place"}},{
    "Did you hurt your left knee?":"Le patient a parlé de son épaule. Le côté de cette épaule reste à préciser.",
    "Does it feel better now?":"Cette question porte sur l’évolution. Ici, cherche d’abord le côté de l’épaule."
  });
  enrichDialogue("PN02",{},{
    "How much fuel is on board?":"La quantité de carburant est une autre information. Cette relance doit affiner le lieu de l’observation.",
    "Has the door been checked?":"Le message parle d’une observation en cabine. La porte n’a pas été mentionnée."
  });
  enrichDialogue("AT01",{},{
    "Standby.":"Standby demande d’attendre. Il manque toujours la répétition de l’indicatif.",
    "Wilco.":"Wilco indique que tu as compris une instruction et que tu vas la suivre. Ici, tu veux faire répéter un indicatif."
  });
  edit("PN06",{distractors:{"Aircraft’s right":"side","Observer’s left":"side"}});

  for (const item of c.original.filter((candidate) => candidate.anatomyDialogue)) {
    const questions = ["How bad is the discomfort?","When did it start?"];
    edit(item.id,{conversation:{...item.conversation,initialChoices:[item.conversation.ask,...questions],reactions:{
      [questions[0]]:"L’intensité peut être utile ensuite. La relance cherchée doit préciser la zone.",
      [questions[1]]:"Cette question précise le début. Le nom de la zone ou le côté reste à identifier."
    }}});
  }

  const add = (...args) => {
    const item = c.make(...args);
    item.review = "reviewed";
    c.original.push(item);
    outcomes.reviewed.push(item.id);
  };
  add("F5-DID-EQUIP","station","did","correct","La vérification du matériel",
    "Tu relis une question destinée à un collègue.", "Corrige en gardant DID : « Did you checked the equipment? »",
    "Did you check the equipment?",[],"DID place la question dans le passé. CHECK prend sa forme de base.",{grammar:"did-base",difficulty:1});
  add("F5-HAVE-DONE","station","perfect","correct","Le registre a-t-il été rempli ?","Tu vérifies avec un collègue ce qui est déjà fait.",
    "Corrige avec HAVE : « Have you do the checks? »", "Have you done the checks?",[],"HAVE + DONE forment le present perfect ici.",{grammar:"have-participle",difficulty:2});
  add("F5-WHERE-ARE","airport","order","correct","Où est ton collègue ?","Tu appelles un collègue dans le terminal.",
    "Corrige cette question directe : « Where you are? »", "Where are you?",[],"Pour cette question directe, place ARE avant YOU.",{grammar:"direct-question"});
  add("F5-AGE","medical","be","fren","Donner son âge","Un patient anglophone donne son âge.",
    "Dis en anglais : J’ai 38 ans.", "I am 38 years old.",[],"En anglais, l’âge se dit avec BE.",{grammar:"age",alternatives:["I’m 38.","I am thirty-eight years old.","I’m thirty-eight."]});
  add("F5-BADGE-REPLY","airport","possessive","fren","Répondre au sujet du badge","Un collègue demande « Is this badge yours? ».",
    "Réponds en anglais selon ton choix. Le contexte te laisse dire oui ou non.", "Yes, it’s mine.",[],
    badgeNote,{intent:"réponse conversationnelle libre sur la possession",alternatives:[...badgeReplies,"Yes.","No.","Yes, it is.","No, it isn’t."]});
  add("F5-IN-PAIN","medical","patient","fren","Dire si tu as mal","Tu joues le patient. On te demande « Are you in pain? ».",
    "Réponds en anglais. Tu peux indiquer que tu as mal ou que tu n’as pas mal.","Yes, I’m in pain.",[],
    "Une réponse courte reprend BE dans « Yes, I am » ou « No, I’m not ». Une réponse complète peut préciser l’état.",
    {intent:"réponse conversationnelle sur un état fictif",alternatives:["Yes.","Yes, I am.","No.","No, I am not.","No, I don’t have any pain.","I have no pain.","Yes, it hurts."]});
  add("F5-INJURED","medical","be","fren","Dire qu’on est blessé","Tu joues le passager.",
    "Formule en anglais : Je suis blessé.","I am injured.",[],"Le pronom I est suivi de AM. « I’m » en est la contraction.",
    {alternatives:["I’m hurt.","I am hurt."],contradictions:{"I am not injured.":"negative","I am not hurt.":"negative"}});
  add("F5-SHOULDER","medical","brief-side","enfr","L’épaule indiquée","Tu relis ce qu’a dit le patient.",
    "Restitue en français : « My left shoulder hurts. »","Douleur à l’épaule gauche.",[],"Le patient décrit une douleur à l’épaule du côté gauche.",
    {semantic:"shoulder",intent:"restituer un symptôme, une zone et une latéralité"});
  add("F5-FUEL-UNKNOWN","comms","brief-fr","briefing","Carburant : donnée non communiquée","Tu écoutes un pilote fictif.",
    "Quelle information est disponible sur la quantité de carburant ? Réponds en français.","La quantité de carburant est inconnue.",[],
    "« I don’t have a fuel figure for you yet » indique que la valeur n’a pas été communiquée.",{
      audio:"I can confirm the aircraft type. I don’t have a fuel figure for you yet.",open:true,channel:"pnt",
      semantic:"fuelUnknown",brief:{mode:"free-fr",speaker:"Équipage technique",concept:"radio-pnt",english:false,
        units:[{label:"Quantité de carburant",answer:"Non communiquée",concept:"brief-certainty",options:["Non communiquée","900 litres","Confirmée à zéro"]}]}
    });

  const micro = {
    possessive:["Quel mot remplace « your radio » dans « This radio is ___ » ?",["yours","your"],"Yours remplace le nom déjà cité."],
    "did-base":["Au vestiaire, complète « Did you ___ the logbook? ».",["open","opened"],"Après DID, OPEN garde sa forme de base."],
    "have-participle":["Le matériel est prêt. Complète « Have you ___ the spare radio? ».",["found","find"],"HAVE demande ici le participe passé FOUND."],
    "direct-question":["Un collègue attend. Comment demander directement où il est ?",["Where are you?","Where you are?"],"Dans la question directe, ARE précède YOU."],
    order:["Quel ordre convient pour demander où est le collègue ?",["Where is your colleague?","Where your colleague is?"],"Où → verbe BE → personne."],
    age:["Un passager donne son âge. Quelle formulation convient ?",["I’m 42.","I have 42 years."],"BE sert à exprimer l’âge."],
    side:["« My right wrist is sore. » Quel côté du patient est indiqué ?",["Droit","Gauche"],"Right indique la droite de la personne qui parle."],
    negative:["« There’s smoke but no visible flames. » Des flammes sont-elles visibles ?",["Non","Oui"],"NO porte sur les flammes visibles."],
    number:["Le collègue dit « one hundred and twenty-five ». Quel nombre transmet-il ?",["125","152"],"Twenty-five donne 25, fifty-two donne 52."],
    unit:["« Two hundred kilograms. » Quelle unité faut-il noter ?",["Kilogrammes","Litres"],"Kilograms indique une masse."],
    certainty:["« We can’t confirm the type. » Le type est-il établi ?",["Information incertaine","Information confirmée"],"Can’t confirm indique que le fait reste à vérifier."]
  };
  function remediation(code) {
    const entry = micro[code];
    if (!entry) return null;
    return { question:entry[0],choices:entry[1],explanation:entry[2] };
  }
  window.FRE_REVIEW = { outcomes,remediation };
}());
