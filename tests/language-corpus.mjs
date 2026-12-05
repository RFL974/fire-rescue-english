// Cases are intentionally explicit about the exercise. A response can be right in a conversation and off-task in dictation.
export const corpus = {
  "F3-airport-044-C":[
    ["Excuse me, is this badge yours?","exact"],[" EXCUSE ME, IS THIS BADGE YOURS? ","exact"],
    ["excuse me is this badge yours","exact"],["No, it’s not mine.","off_task"],["no its not mine","off_task"],
    ["No, this badge is not mine.","off_task"],["Yes, it is mine.","off_task"],["Excuse me, is this badge","incomplete"],
    ["Is this badge yours?","incomplete"],["Excuse me, is this card yours?","wrong"],["Excuse me, is that badge yours?","wrong"],
    ["It might be mine or yours.","wrong"],["","empty"],[null,"empty"]
  ],
  "F5-DID-EQUIP":[
    ["Did you check the equipment?","exact"],["DID YOU CHECK THE EQUIPMENT","exact"],
    ["Did you checked the equipment?","grammar","did-base"],["Did you check the equipement?","minor","spelling"],
    ["Do you check the equipment?","grammar","wrong-auxiliary"],["Did you check a different vehicle?","uncertain"],
    ["You checked the equipment yesterday?","uncertain"],["","empty"]
  ],
  "F5-HAVE-DONE":[
    ["Have you done the checks?","exact"],["Have you do the checks?","grammar","have-participle"],["Have you did the checks?","grammar","have-participle"],
    ["Did you do the checks?","uncertain"],["Have you done the safety checks?","uncertain"]
  ],
  "F5-WHERE-ARE":[
    ["Where are you?","exact"],["Where you are?","grammar","direct-question"],["Tell me where you are.","uncertain"],
    ["Where were you?","grammar","wrong-auxiliary"]
  ],
  "F5-AGE":[
    ["I am 38 years old.","exact"],["I'm 38 years old","equivalent"],["I’m 38.","equivalent"],
    ["I am thirty-eight years old.","equivalent"],["I have 38 years.","grammar","age"],["I am 83 years old.","uncertain"],
    ["I have been here for 38 years.","uncertain"]
  ],
  "F5-INJURED":[
    ["I am injured.","exact"],["I’m injured.","equivalent"],["I'm hurt.","equivalent"],["I am injurred","minor","spelling"],
    ["I am not injured.","contradiction","negative"],["My colleague is injured.","uncertain"],["I have an injury.","uncertain",null,"valid"],
    ["I am injured and I am not injured.","uncertain"],["","empty"]
  ],
  "F5-BADGE-REPLY":[
    ["Yes.","equivalent"],["No.","equivalent"],["No, it’s not mine.","equivalent"],["Yes, it's mine.","exact"],
    ["No, it belongs to someone else.","equivalent"],["No, it isn’t.","equivalent"],["no its not mine","minor","spelling"],["It may be mine.","uncertain"]
  ],
  "F5-IN-PAIN":[
    ["Yes, I’m in pain.","exact"],["Yes.","equivalent"],["Yes, I am.","equivalent"],["No.","equivalent"],
    ["No, I’m not.","equivalent"],["No, I don’t have any pain.","equivalent"],["I have no pain.","equivalent"],
    ["I can call a colleague.","uncertain"],["Yes, my shoulder hurts.","uncertain",null,"valid"]
  ],
  "F5-SHOULDER":[
    ["Douleur à l’épaule gauche.","equivalent"],["Douleur a l'epaule gauche","equivalent"],
    ["Il a mal à l’épaule gauche.","equivalent"],["Douleur à l’épaule droite.","contradiction","side"],
    ["Douleur au poignet gauche.","contradiction"],["Douleur à l’épaule.","partial"],
    ["Le patient n’a pas mal à l’épaule gauche.","contradiction"],["Je crois qu’il parle d'une épaule.","uncertain"],
    ["Le passager se plaint d’une douleur à l’épaule gauche.","uncertain",null,"valid"],
    ["Douleur à l’épaule gauche et douleur à l’épaule droite.","contradiction","side"]
  ],
  "C4-PNT-01-free-fr":[
    ["Il y a de la fumée dans la cabine, on ne voit pas de flammes et il y a 152 personnes dans l’avion.","equivalent"],
    ["Fumee en cabine. Aucune flamme n’est visible. Cent cinquante-deux personnes à bord.","equivalent"],
    ["Il y a de la fumée en cabine et 152 personnes à bord.","partial"],
    ["Il y a de la fumée et des flammes visibles dans la cabine.","contradiction","negative"],
    ["Des flammes sont visibles.","contradiction","negative"],["Il y a peut-être des flammes visibles.","ambiguous"],
    ["Il n’y a pas de fumée visible.","contradiction"],["Il n’y a pas de flammes visibles.","partial"],
    ["Fumée en cabine. Aucune flamme visible. 125 personnes à bord.","contradiction","number"],
    ["Fumée en cabine. Aucune flamme visible. 152 passagers à bord.","contradiction","number"],
    ["Fumée dans le cockpit. Pas de flammes. 152 personnes à bord.","contradiction"],
    ["Fumée en cabine. Aucune flamme visible. 1.52 personnes à bord.","uncertain"],
    ["Fumée en cabine. Aucune flamme visible. 152 personnes à bord. Sauf erreur du témoin.","uncertain"],
    ["Aucune flamme visible. Des flammes sont visibles.","contradiction","negative"],
    ["Quatre-vingts personnes à bord.","contradiction","number"],["Les flammes ne sont pas visibles.","partial"],
    ["Je voudrais parler à la tour.","uncertain"],
    ["On distingue de la fumée à l’intérieur de la cabine. On ne distingue aucune flamme. L’avion transporte 152 personnes.","uncertain",null,"valid"]
  ],
  "C4-PNT-03-free-fr":[
    ["Environ 3 200 kilogrammes de carburant.","equivalent"],["Environ trois mille deux cents kilogrammes.","equivalent"],
    ["À peu près 3200 kg.","equivalent"],["3200 kg","partial"],["3200","partial"],["Environ 3 200 litres.","contradiction","unit"],
    ["Exactement 3 200 kg.","contradiction","certainty"],["Environ 2 300 kg.","contradiction","number"],
    ["3200 kilogrammes, à confirmer selon mon collègue.","uncertain"]
  ],
  "F5-FUEL-UNKNOWN":[
    ["La quantité de carburant est inconnue.","equivalent"],["La quantité de carburant n’est pas communiquée.","equivalent"],
    ["On ne connaît pas la quantité de carburant.","equivalent"],["Il reste 900 litres.","contradiction","certainty"],
    ["Pas de carburant.","uncertain"],["La quantité est peut-être de zéro.","uncertain"]
  ],
  "C4-ATC-01-free-en":[
    ["The aircraft is not moving.","exact"],["The aircraft is standing still.","equivalent"],["It isn't moving.","equivalent"],
    ["The aircraft is moving.","contradiction","motion"],["The aircraft cannot move.","uncertain"],
    ["There is no movement from the aircraft.","uncertain",null,"valid"]
  ],
  "N34":[["Thirteen","exact"],["13","equivalent"],["Thirty","wrong"]],
  "PN03":[["114","exact"],["one hundred and fourteen","equivalent"],["cent quatorze","equivalent"],["140","uncertain"]],
  "PA02":[["Right shoulder","exact"],["Left shoulder","wrong","side"],["Right elbow","wrong","place"]],
  "N07":[["She speaks clearly.","exact"],["She speaks clear.","grammar","manner"],["She talks very clearly.","uncertain"]],
  "F3-airport-008":[["An","exact"],["a","grammar","article"]],
  "F3-airport-044":[["yours","exact"],["your","grammar","possessive-form"],["mine","uncertain"]]
};
