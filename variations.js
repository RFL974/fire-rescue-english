(function () {
  "use strict";
  const { make } = window.FRE_CONTENT;
  // Each row is a compatible action, object and professional setting. No Cartesian product.
  const scenes = [
    ["01","station","la liste de garde","the duty roster","check","checked","checked","checking"],
    ["02","station","la lampe de secours","the spare torch","find","found","found","looking for"],
    ["03","station","le registre de garde","the duty log","open","opened","opened","opening"],
    ["04","station","les batteries","the batteries","charge","charged","charged","charging"],
    ["05","airport","le plan du terminal","the terminal map","read","read","read","reading"],
    ["06","airport","la nouvelle porte","the new gate","find","found","found","looking for"],
    ["07","airport","le numéro du vol","the flight number","write down","wrote down","written down","writing down"],
    ["08","airport","le panneau des départs","the departures board","check","checked","checked","checking"],
    ["09","medical","le nom du passager","the passenger’s name","write down","wrote down","written down","writing down"],
    ["10","medical","le message du passager","the passenger’s message","read","read","read","reading"],
    ["11","medical","une couverture","a blanket","bring","brought","brought","bringing"],
    ["12","medical","les coordonnées","the contact details","confirm","confirmed","confirmed","confirming"],
    ["13","aircraft","l’heure de l’alerte","the time of the alert","note","noted","noted","noting"],
    ["14","aircraft","la fumée au loin","the smoke in the distance","see","saw","seen",null],
    ["15","aircraft","l’immatriculation de l’aéronef","the aircraft registration","read","read","read","reading"],
    ["16","aircraft","la fiche d’observation","the observation sheet","complete","completed","completed","completing"],
    ["17","comms","le message radio","the radio message","hear","heard","heard",null],
    ["18","comms","le lieu de rendez-vous","the meeting point","confirm","confirmed","confirmed","confirming"],
    ["19","comms","le compte rendu final","the final report","send","sent","sent","sending"],
    ["20","comms","le numéro de rappel","the callback number","repeat","repeated","repeated","repeating"]
  ];

  const variations = scenes.flatMap(([id, universe, label, object, base, past, participle, ongoing]) => {
    const family = "scene-" + id;
    const variations = [
      make("V" + id + "D", universe, "did", "gap", "Vérifier un fait passé",
        "Tu poses une question sur un fait d’hier. Sujet du message : " + label + ".",
        "Did you ___ " + object + " yesterday?", base,
        [...new Set([base, past, base.split(" ")[0] + "s" + (base.includes(" ") ? " " + base.split(" ").slice(1).join(" ") : ""), "will " + base])],
        "Did porte déjà le passé, donc utilise " + base + ".", { family, difficulty: 2, variant: true }),
      make("V" + id + "P", universe, "perfect", "transform", "Faire le point maintenant",
        "Le résultat compte maintenant. Tu le notes dans le bilan concernant " + label + ".",
        "Reformule avec have + participe : We " + past + " " + object + ".",
        "We have " + participle + " " + object, [],
        "Have + " + participle + " met en lien l’action terminée et le bilan actuel.", { family, difficulty: 3, variant: true }),
      make("V" + id + "F", universe, "future", "build", "Annoncer la suite",
        "Tu annonces une décision. Sujet du message : " + label + ".",
        "Reconstruis en commençant par « We will ». Termine par « later ».",
        "We will " + base + " " + object + " later",
        ["We", "will", ...base.split(" "), ...object.split(" "), "later", "did"],
        "Will annonce la décision. Le verbe " + base + " reste à sa forme de base.", { family, difficulty: 2, variant: true })
    ];
    if (ongoing) {
      variations.push(make("V" + id + "C", universe, "continuous", "correct", "Décrire l’action en cours",
        "Tu décris ce que fait l’équipe maintenant. Sujet du message : " + label + ".",
        "Corrige en gardant le sujet : They is " + ongoing + " " + object + ".",
        "They are " + ongoing + " " + object, [],
        "Pour une action en cours : they → are → forme en -ing.", { family, difficulty: 2, variant: true }));
    }
    return variations;
  });
  window.FRE_VARIATIONS = variations;
}());
