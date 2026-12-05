(function () {
  "use strict";
  const categories = {
    exact:"Réponse exacte", equivalent:"Formulation équivalente", minor:"Sens juste, détail à revoir",
    partial:"Informations partiellement retrouvées", grammar:"Une construction à ajuster", off_task:"Une réponse naturelle à une autre consigne",
    wrong:"Un point à retravailler", contradiction:"Une information change le sens", incomplete:"Une information manque",
    ambiguous:"Une formulation à préciser", uncertain:"Comparons avec les repères", empty:"Tu peux continuer", technical:"Lecture indisponible"
  };
  const details = {
    possessive:["Tu as répondu naturellement à la question.","Pour une dictée, écris la question que tu as entendue.",
      "« Your badge » = ton badge. « Yours » = le tien. « My badge » = mon badge. « Mine » = le mien.",
      "Devant le nom, garde « my » ou « your ». Quand le nom est déjà connu et disparaît, emploie « mine » ou « yours »."],
    "did-base":["Tu as choisi DID pour placer la question dans le passé.","Après DID, remets le verbe à sa forme de base.",
      "DID porte déjà le passé. « Did you check? » emploie CHECK. « You checked » met le passé directement sur le verbe.",
      "Compare « We checked the equipment » et « Did we check the equipment? ». Dans la question, le passé passe de CHECKED à DID."],
    "have-participle":["Tu as placé HAVE au début de la question.","Le verbe principal doit prendre la forme du participe passé.",
      "Dans « Have you done? », HAVE et DONE forment le present perfect.",
      "Compare les trois formes « do », « did », « done ». Après HAVE dans ce temps, choisis DONE."],
    "direct-question":["Tu as trouvé les mots utiles.","Dans cette question directe, place BE avant le sujet.",
      "« Where are you? » demande directement le lieu. Dans « Tell me where you are », la question est intégrée à une autre phrase.",
      "Commence avec « You are here ». Pour interroger directement, déplace ARE devant YOU, puis ajoute WHERE."],
    age:["Tu as transmis le bon âge.","Pour dire l’âge en anglais, utilise BE.",
      "« I am 38 years old » exprime un âge. On peut aussi dire « I’m 38 ».",
      "Pense à BE pour la description d’une personne. « I’m 38 » fonctionne comme « I’m ready »."],
    order:["Les mots nécessaires sont là.","Regarde leur ordre dans cette phrase.",
      "Repère la personne ou la chose dont on parle, puis le verbe ou l’auxiliaire qui lance la question."],
    side:["Le côté fait partie du message.","Compare gauche et droite en gardant le point de vue du patient ou de l’aéronef.",
      "« Left » = gauche. « Right » = droite. De face, la gauche du patient apparaît à droite de l’image.",
      "Imagine que tu prends la place de la personne. Désigne d’abord son côté, puis replace-toi face au schéma."],
    negative:["Repère le fait et sa négation séparément.","Une négation modifie le statut de l’information.",
      "« No visible flames » indique qu’aucune flamme n’est visible. Cette formulation peut coexister avec un signalement de fumée.",
      "Compare « flames are visible » et « no flames are visible ». Cherche à quel nom le mot NO s’applique."],
    number:["Tu as identifié le type de donnée.","Vérifie la valeur chiffrée.",
      "Relis le nombre attendu et sépare les dizaines des unités. « Fifty-two » donne 52 et « twenty-five » donne 25.",
      "Note chaque groupe dans l’ordre où il est prononcé, puis reconstruis le nombre."],
    unit:["La valeur et l’unité forment deux repères.","Vérifie l’unité annoncée.",
      "« Kilograms » désigne une masse. « Litres » désigne un volume. La valeur seule ne suffit pas à les distinguer."],
    certainty:["Le degré de certitude compte.","Indique ce qui est connu, supposé ou absent du message.",
      "« Not confirmed » indique une information à vérifier. Une information non communiquée peut être mentionnée comme inconnue."],
    spelling:["La formulation transmet la bonne information.","Relis le mot signalé ou la contraction.",
      "Une correction de forme peut garder tout le sens de ta réponse."],
    dictation:["Tu travailles la transcription.","Reprends seulement les mots entendus, dans leur ordre.",
      "Réécoute en deux morceaux puis compare les mots un à un."],
    article:["Le nom attendu est là.","A et AN dépendent du son qui suit.",
      "On dit « an aircraft » car le mot commence par un son voyelle, mais « a uniform » car on entend le son /j/ au début."],
    agreement:["Tu as choisi le bon verbe.","Vérifie son accord avec le sujet.",
      "Dans ce présent simple, HE, SHE ou IT demande la forme avec -s. Avec I, YOU, WE et THEY, on garde la base."],
    manner:["Tu as identifié le mot qui décrit la manière.","Vérifie la forme employée après le verbe.",
      "« Clear » décrit une chose ou un état. « Clearly » peut préciser comment quelqu’un parle."],
    motion:["Tu as identifié de quel aéronef il s’agit.","Compare son état, en mouvement ou immobilisé.",
      "« Stationary » signifie immobilisé. « Is moving » indique au contraire un mouvement en cours."],
    "possessive-form":["Tu as compris qu’il s’agit d’une possession.","Vérifie si le nom apparaît dans la phrase.",
      "« Your badge » garde le nom après YOUR. « Yours » remplace le groupe quand le nom est déjà compris."],
    "wrong-auxiliary":["Tu as construit une question.","Le premier verbe change le repère demandé ici.",
      "Compare l’auxiliaire de la consigne à celui de la référence. DID renvoie au passé. DO et DOES servent ici à interroger au présent."]
  };
  const signals = {
    possessive:"instruction", "did-base":"verb", "have-participle":"verb", "direct-question":"order", age:"literal",
    order:"order", side:"side", negative:"negative", number:"number", unit:"unit", certainty:"certainty",
    spelling:"spelling", dictation:"transcription", "wrong-auxiliary":"auxiliary",
    article:"order",agreement:"verb",manner:"lexical","possessive-form":"lexical",motion:"lexical"
  };
  const spelling = { equipement:"equipment", injurred:"injured", sholder:"shoulder", staion:"station", receieved:"received" };
  const variants = {
    colour:"color", colours:"colors", tyre:"tire", tyres:"tires", centre:"center", centres:"centers",
    metre:"meter", metres:"meters", litre:"liter", litres:"liters", manoeuvre:"maneuver", manoeuvres:"maneuvers",
    stabiliser:"stabilizer", stabilisers:"stabilizers", authorised:"authorized", authorisation:"authorization"
  };
  const modes = {
    dictation:"transcrire", enfr:"traduire", fren:"traduire", correct:"corriger", transform:"transformer", build:"construire",
    gap:"compléter", spot:"repérer", listen:"comprendre", dialogue:"répondre", conversation:"répondre",
    board:"associer", placement:"localiser", match:"associer", choice:"identifier", briefing:"restituer"
  };
  const base = (value) => String(value ?? "").normalize("NFKC").toLowerCase().replace(/[’‘]/g,"'").trim();
  function surface(value) {
    return base(value).replace(/[.,](?!\d)|(?<!\d)[.,]|[!?;:«»“”"()]/g," ").replace(/\s+/g," ").trim();
  }
  function normalize(value) {
    return surface(value)
      .replace(/\b(can't|won't|shan't)\b/g,(word) => ({ "can't":"can not", "won't":"will not", "shan't":"shall not" })[word])
      .replace(/\b(do|does|did|is|are|was|were|has|have|had|could|would|should|must)n't\b/g,"$1 not")
      .replace(/\b(i|you|we|they|he|she|it)'ll\b/g,"$1 will").replace(/\b(i|you|we|they)'ve\b/g,"$1 have")
      .replace(/\b(you|we|they)'re\b/g,"$1 are").replace(/\bi'm\b/g,"i am")
      .replace(/\b(it|he|she)'s(?= been\b)/g,"$1 has").replace(/\b(it|he|she)'s/g,"$1 is")
      .replace(/\bcannot\b/g,"can not")
      .replace(/\b[a-z]+\b/g,(word) => variants[word] || word);
  }
  const fold = (value) => normalize(value).normalize("NFD").replace(/\p{M}/gu,"").replace(/œ/g,"oe");
  function contractedTypo(value) {
    return normalize(value.replace(/\b(no[ ,]+)?its not mine\b/i,(_,prefix = "") => prefix + "it's not mine"));
  }
  function contract(item) {
    const brief = item.brief;
    const open = item.open || item.conversation?.written || ["dictation","correct","fren","enfr","transform"].includes(item.type);
    const semantic = item.semantic || null;
    return {
      action:brief?.mode === "respond" ? "répondre" : modes[item.type], type:item.type, intent:item.intent || (item.type === "dictation" ? "transcription" : brief ? brief.mode : modes[item.type]),
      skill:item.concept, secondary:item.placement ? ["brief-symptom","brief-place","brief-side"] :
        [...new Set((brief?.units || []).map(({concept}) => concept))],
      context:item.situation, instruction:item.prompt, source:item.audio || item.conversation?.first || null,
      reference:item.answer, alternatives:item.alternatives || [], semantic, units:brief?.units || [],
      optional:item.optionalFacts || [], constraints:item.constraints || [],
      aids: item.audio || item.conversation ? ["hint","explanation","transcript"] : ["hint","explanation"],
      explanation:item.explanation, difficulty:item.difficulty, family:item.family, review:item.review || "structure",
      contradictions:item.contradictions || {},
      frequentErrors:item.grammar ? [item.grammar] : [], conversational:item.conversational || [], open:Boolean(open)
    };
  }
  function result(category,confidence,extra = {}) {
    return { category,confidence,...extra };
  }
  const englishSmall = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
  const frenchSmall = "zero un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize".split(" ");
  const englishTens = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
  const frenchTens = "vingt trente quarante cinquante soixante".split(" ");
  function under100(word, fr) {
    const small = fr ? frenchSmall : englishSmall;
    const index = small.indexOf(word);
    if (index >= 0) return index;
    if (!fr) {
      const [first,second,extra] = word.split(" ");
      const tens = englishTens.indexOf(first);
      const unit = second === undefined ? 0 : small.indexOf(second);
      return !extra && tens >= 0 && unit >= 0 && unit < 10 ? (tens+2)*10+unit : null;
    }
    if (/^dix (sept|huit|neuf)$/.test(word)) return 10+small.indexOf(word.slice(4));
    const eighty = /^quatre vingts?(?: (.+))?$/.exec(word);
    if (eighty) {
      const unit = eighty[1] ? under100(eighty[1],true) : 0;
      return unit !== null && unit <= 19 ? 80+unit : null;
    }
    const [first,...rest] = word.split(" ");
    const tens = frenchTens.indexOf(first);
    if (tens < 0) return null;
    const tail = rest.join(" ").replace(/^et /,"");
    const unit = tail ? under100(tail,true) : 0;
    return unit !== null && unit <= (tens === 4 ? 19 : 9) ? (tens+2)*10+unit : null;
  }
  function quantity(value, lower = false) {
    let word = fold(value).replace(/-/g," ").replace(/\s+/g," ").trim();
    // Thousands separators are locale-specific. Decimal marks must never become digit concatenation.
    if (/^\d+$/.test(word)) return Number(word);
    if (/^\d{1,3}( \d{3})+$/.test(word)) return Number(word.replaceAll(" ",""));
    const fr = /\b(?:mille|cents?|et|quatre|cinq|trois|deux|trente|cinquante|vingts?|dix|soixante|sept|huit|neuf|un|onze|douze|treize|quatorze|quinze|seize|quarante)\b/.test(word);
    const scale = fr ? /^(?:(\S+(?: \S+)?) )?(mille|cents?)(?: (.+))?$/ : /^(?:(\S+(?: \S+)?) )?(thousand|hundred)(?: (.+))?$/;
    const match = scale.exec(word);
    if (match) {
      const count = match[1] ? under100(match[1],fr) : 1;
      const amount = /mille|thousand/.test(match[2]) ? 1000 : 100;
      const remainder = match[3] ? quantity(match[3].replace(/^(?:and|et) /,""),true) : 0;
      return count > 0 && count <= 9 && remainder !== null && remainder < amount && (!lower || amount === 100) ? count*amount+remainder : null;
    }
    return under100(word,fr);
  }
  const lengths = {
    smoke:{ smoke:["Fumée","Présente","brief-detail"], cabin:["Lieu de la fumée","Cabine","brief-place"],
      flame:["Flammes visibles","Aucune flamme visible","brief-negative"], people:["Personnes à bord","152 personnes, équipage compris","brief-number"] },
    shoulder:{ pain:["Symptôme","Douleur","brief-symptom"], shoulder:["Zone","Épaule","brief-place"], side:["Côté","Gauche du patient","brief-side"] },
    fuelUnknown:{ fuel:["Quantité de carburant","Non communiquée","brief-certainty"] },
    fuelMass:{ amount:["Quantité","3 200","brief-number"], unit:["Unité","Kilogrammes","brief-unit"], estimate:["Précision","Valeur approximative","brief-certainty"] }
  };
  function recognize(scenario,clause) {
    const certain = (key,status = "match",actual) => ({key,status,actual});
    if (scenario === "smoke") {
      const smoke = /^(?:(?:il y a|on voit|il n'y a pas|on ne voit pas) )?(?:(?:de la|la|une|de) )?fumee(?: (?:est )?(?:visible|presente))?(?: (?:dans la|en|dans le|pres du) (cabine|cockpit|poste de pilotage|moteur))?$/.exec(clause);
      if (smoke) return [certain("smoke",/\bpas\b/.test(clause) ? "contradiction" : "match",clause),
        ...(smoke[1] ? [certain("cabin",smoke[1] === "cabine" ? "match" : "contradiction",smoke[1])] : [])];
      if (/^(?:en cabine|dans la cabine|la fumee vient de la cabine)$/.test(clause)) return [certain("cabin")];
      if (/^(?:aucunes? flammes?(?: n'est visible| ne sont visibles| visibles?)?|pas de flammes?(?: visibles?)?|(?:il n'y a pas|on ne voit pas) de flammes?(?: visibles?)?|(?:les flammes ne sont pas|aucune flamme n'est) visibles?)(?: (?:en cabine|dans la cabine))?$/.test(clause)) return [certain("flame")];
      if (/^(?:(?:il y a|on voit) )?(?:des|les) flammes(?:(?: sont)? visibles)?(?: (?:en cabine|dans la cabine))?$/.test(clause)) return [certain("flame","contradiction",clause)];
      const people = /^(?:(?:il y a|on compte|ils sont) )?(.+?) (personnes?|gens|passagers?) (?:sont )?(?:a bord|dans l'avion|dans l'aeronef)(?: equipage compris)?$/.exec(clause);
      if (people) {
        const n = quantity(people[1]);
        if (n !== null) return [certain("people",n === 152 && !people[2].startsWith("passager") ? "match" : "contradiction",n + " " + people[2])];
      }
      if (/^(?:il y a peut[- ]etre|on apercoit peut[- ]etre|peut[- ]etre) des flammes(?: visibles)?$/.test(clause)) return [certain("flame","uncertain",clause)];
    }
    if (scenario === "shoulder") {
      const pain = /^(?:(?:il|elle|le patient|la patiente) a mal|j'ai mal|(?:une )?douleur) (?:a l'|dans l'|au |a la |a son |dans son )?(epaule|coude|poignet)(?: (gauche|droite|droit))?$/.exec(clause);
      if (pain) return [certain("pain"),certain("shoulder",pain[1] === "epaule" ? "match" : "contradiction",pain[1]),
        ...(pain[2] ? [certain("side",pain[2] === "gauche" ? "match" : "contradiction",pain[2])] : [])];
      if (/^(?:il n'a|elle n'a|le patient n'a) pas mal a l'epaule(?: gauche)?$/.test(clause)) return [certain("pain","contradiction",clause)];
    }
    if (scenario === "fuelUnknown") {
      if (/^(?:(?:la )?quantite (?:de carburant )?(?:est |n'est )?(?:inconnue|non communiquee|pas communiquee|non indiquee|pas indiquee|n'est pas connue|pas precisee|non precisee)|(?:on ne connait pas|on ne sait pas) la quantite de carburant|aucune quantite (?:de carburant )?(?:n'a ete|n'est) (?:donnee|communiquee|indiquee)|(?:information|quantite) indisponible)$/.test(clause)) return [certain("fuel")];
      if (/^(?:il reste|il y a|le carburant est de) (.+?) (?:liters?|kg|kilogrammes?|tonnes?)$/.test(clause)) return [certain("fuel","contradiction",clause)];
    }
    if (scenario === "fuelMass") {
      const parsed = /^(?:(?:il reste|il y a) )?(environ |a peu pres |exactement )?(.+?)(?: (kilogrammes?|kg|liters?|l|tonnes?))?(?: de carburant)?$/.exec(clause);
      const n = parsed ? quantity(parsed[2]) : null;
      if (n !== null) return [certain("amount",n === 3200 ? "match" : "contradiction",String(n)),
        ...(parsed[3] ? [certain("unit",/^(?:kg|kilogramme)/.test(parsed[3]) ? "match" : "contradiction",parsed[3])] : []),
        ...(parsed[1] ? [certain("estimate",parsed[1] === "exactement " ? "contradiction" : "match",parsed[1].trim())] : [])];
    }
    return null;
  }
  function semantic(scenario,value) {
    const definition = lengths[scenario];
    if (!definition) return null;
    const clauses = base(value).replace(/(?<!\d)[.,;:!?]|[.,;:!?](?!\d)/g,";")
      .split(/;|\b(?:et|mais|en revanche)\b(?=\s+(?:il|elle|on|des|pas|aucunes?|les|de la|\d|la fumee|douleur))/)
      .map(fold).filter(Boolean);
    const observations = new Map();
    let uncovered = false;
    for (const clause of clauses) {
      const extracted = recognize(scenario,clause);
      if (!extracted) { uncovered = true; continue; }
      for (const observation of extracted) {
        const prior = observations.get(observation.key);
        const severity = { match:1, uncertain:2, contradiction:3 };
        if (!prior || severity[observation.status] > severity[prior.status]) observations.set(observation.key,observation);
      }
    }
    const facts = Object.entries(definition).map(([key,[label,expected,concept]]) => {
      const observation = observations.get(key);
      const status = observation?.status || "missing";
      return { key,label,expected,concept,status,actual:observation?.actual,pass:status === "match" ? true : status === "contradiction" ? false : null };
    });
    const incorrect = facts.find(({status}) => status === "contradiction");
    const code = incorrect && ({ "brief-side":"side","brief-negative":"negative","brief-number":"number","brief-unit":"unit","brief-certainty":"certainty" })[incorrect.concept];
    if (incorrect) return result("contradiction","certain",{facts,code});
    if (facts.some(({status}) => status === "uncertain")) return result("ambiguous","uncertain",{facts});
    if (uncovered || facts.every(({status}) => status === "missing")) return result("uncertain","uncertain",{facts});
    if (facts.every(({pass}) => pass === true)) return result("equivalent","controlled",{facts});
    return result("partial","partial",{facts});
  }
  function grammar(item,answer,normalized) {
    const candidate = (fixed,code,from,to) => fixed === answer && fixed !== normalized ? {code,from,to} : null;
    const past = /^(.*\bdid (?:not )?(?:i|you|he|she|we|they|it) )([a-z]+)(.*)$/.exec(normalized);
    if (past) {
      const irregular = { check:"checked", go:"went", see:"saw", take:"took", do:"did", have:"had", find:"found", leave:"left", speak:"spoke", hear:"heard", tell:"told" };
      const root = past[2];
      const derived = irregular[root] || (root.endsWith("e") ? root+"d" : root+"ed");
      const hit = candidate(past[1]+derived+past[3],"did-base",derived,root);
      if (hit) return hit;
    }
    const perfect = /^(.*\b(?:have|has) (?:i|you|he|she|we|they|it) )(done|seen|gone|taken|been)(.*)$/.exec(normalized);
    if (perfect) {
      const root = { done:"do",seen:"see",gone:"go",taken:"take",been:"be" }[perfect[2]];
      const hit = candidate(perfect[1]+root+perfect[3],"have-participle",root,perfect[2]);
      if (hit) return hit;
      if (perfect[2] === "done") {
        const marked = candidate(perfect[1]+"did"+perfect[3],"have-participle","did","done");
        if (marked) return marked;
      }
    }
    const direct = /^(where|what|how|who) (am|are|is|was|were) (i|you|he|she|it|we|they)(.*)$/.exec(normalized);
    if (direct) {
      const hit = candidate(direct[1]+" "+direct[3]+" "+direct[2]+direct[4],"direct-question",direct[3]+" "+direct[2],direct[2]+" "+direct[3]);
      if (hit) return hit;
    }
    const age = /^i am (\d{1,3})(?: years old)?$/.exec(normalized);
    if (age) {
      const hit = candidate("i have "+age[1]+" years","age","have","am");
      if (hit) return hit;
    }
    const single = (from,to,code) => candidate(normalized.replace(new RegExp("\\b"+to+"\\b"),from),code,from,to);
    if (item.concept === "articles") {
      const article = /\b(an|a)\b/.exec(normalized)?.[0];
      if (article) {
        const hit = single(article === "a" ? "an" : "a",article,"article");
        if (hit) return hit;
      }
    }
    if (item.concept === "manner" && /\bclearly\b/.test(normalized)) {
      const hit = single("clear","clearly","manner");
      if (hit) return hit;
    }
    if (item.concept === "possessive") {
      for (const [from,to] of [["your","yours"],["yours","your"],["my","mine"],["mine","my"]]) {
        const hit = single(from,to,"possessive-form");
        if (hit) return hit;
      }
    }
    if (item.concept === "agreement") {
      const verb = /^(?:she|he|it) ([a-z]+)s\b/.exec(normalized)?.[1];
      if (verb && !/[sex]$/.test(verb) && !["i","ha","doe","goe"].includes(verb)) {
        const hit = single(verb,verb+"s","agreement");
        if (hit) return hit;
      }
    }
    const auxiliary = /^(?:(where|what|who|how) )?(do|does|did|am|is|are|was|were|have|has|will) (.+)$/;
    const source = auxiliary.exec(normalized);
    const attempt = auxiliary.exec(answer);
    if (item.grammar && source && attempt && source[1] === attempt[1] && source[2] !== attempt[2] &&
        source[3] === attempt[3]) return {code:"wrong-auxiliary",from:attempt[2],to:source[2]};
    return null;
  }
  function interpret(item,value) {
    const definition = item.contract || contract(item);
    if (!value?.trim()) return result("empty","none");
    const answer = normalize(value);
    const canonical = normalize(item.answer);
    if (surface(value) === surface(item.answer) && !item.semantic) return result("exact","certain");
    if (definition.semantic) return semantic(definition.semantic,value) || result("uncertain","uncertain");
    if ([item.answer,...definition.alternatives].some((reference) => normalize(reference) === answer)) return result("equivalent","controlled");
    const repaired = contractedTypo(value);
    if (repaired !== answer && [item.answer,...definition.alternatives].some((reference) => normalize(reference) === repaired)) {
      return result("minor","controlled",{code:"spelling",from:"its",to:"it's"});
    }
    const contradiction = Object.entries(definition.contradictions).find(([form]) => normalize(form) === answer);
    if (contradiction) return result("contradiction","controlled",{code:contradiction[1]});
    if (/^(?:0|[1-9]\d*)$/.test(canonical) && (item.conversation?.written || item.concept === "numbers") &&
        quantity(answer) === Number(canonical)) return result("equivalent","controlled");
    if (item.type === "enfr" && [item.answer,...definition.alternatives].some((reference) => fold(reference) === fold(value))) return result("minor","controlled",{code:"spelling"});
    if (definition.conversational.some((reply) => normalize(reply) === answer || normalize(reply) === contractedTypo(value))) {
      return result("off_task","controlled",{code:"possessive",understood:true,conversation:true});
    }
    if (definition.open || item.type === "build") {
      const adapted = grammar(item,answer,canonical);
      if (adapted) return result("grammar","controlled",adapted);
      const corrected = answer.replace(/\b[a-z]+\b/g,(word) => spelling[word] || word);
      if (corrected !== answer && corrected === canonical) {
        const typo = answer.split(" ").find((word) => spelling[word]);
        return result("minor","controlled",{code:"spelling",from:typo,to:spelling[typo]});
      }
    }
    if (item.type === "dictation") {
      const words = canonical.split(" ");
      const attempt = answer.split(" ");
      let found = 0;
      for (const word of words) if (word === attempt[found]) found++;
      return result(found === attempt.length ? "incomplete" : "wrong","certain",{code:"dictation"});
    }
    if (definition.open) return result("uncertain","uncertain");
    return result("wrong","certain",{code:item.distractors?.[value]});
  }
  function outcome(value,aid) {
    if (["exact","equivalent","minor"].includes(value.category)) return aid === "explanation" ? "explained" : aid === "hint" ? "hinted" : "autonomous";
    if (value.category === "empty") return "unknown";
    if (["partial","incomplete"].includes(value.category)) return "partial";
    if (["wrong","grammar","contradiction"].includes(value.category)) return "incorrect";
    return "compare";
  }
  window.FRE_LANGUAGE = { categories,details,signals,normalize,quantity,contract,interpret,outcome,semantic };
}());
