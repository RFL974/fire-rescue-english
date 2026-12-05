import { writeFile } from "node:fs/promises";
import { runtime } from "./pedagogy-data.mjs";
import { corpus } from "../tests/language-corpus.mjs";

const { FRE_LEARNING:learning,FRE_CONTENT:content,FRE_LANGUAGE:language,FRE_BOARDS:visual,FRE_PRACTICE:practice,FRE_REVIEW:review } = runtime;
const { bank,all } = learning;
const skills = new Set(content.concepts.map(({id}) => id));
const defects = [];
const grouped = {};
const normalize = language.normalize;
const checks = [];
const signal = (id,message) => defects.push({id,message});

for (const item of all) {
  const {id,contract} = item;
  const errors = [];
  const fail = (message) => errors.push(message);
  if (!contract?.action || !contract.reference || !contract.context || !contract.instruction || !contract.explanation ||
      !skills.has(contract.skill) || contract.secondary.some((concept) => !skills.has(concept))) fail("Contrat incomplet");
  if (!item.retired && (learning.evaluate(item,item.answer,null) !== "autonomous" ||
      item.alternatives.some((answer) => learning.evaluate(item,answer,null) !== "autonomous"))) fail("Référence ou alternative non acceptée");
  if (new Set(item.alternatives.map(normalize)).size !== item.alternatives.length) checks.push({id,observation:"Équivalences redondantes après normalisation"});
  if (item.type === "dictation" && (!item.audio || normalize(item.audio) !== normalize(item.answer) ||
      /here is the complete message|listen to the following sentence|this is the corrected message/i.test(item.audio))) fail("Décalage dictée/audio");
  if (item.choices.length && item.type !== "build" &&
      new Set(item.choices.map(normalize)).size !== item.choices.length) fail("Distracteurs indiscernables");
  if (item.choices.length && item.type !== "build" &&
      item.choices.filter((choice) => learning.evaluate(item,choice,null) === "autonomous").length !== 1) fail("Évaluation ambiguë parmi les choix");
  if (item.type === "build") {
    const pile = [...item.choices];
    for (const word of item.answer.split(" ")) {
      const index = pile.indexOf(word);
      if (index < 0) fail("Mot manquant dans la reconstruction");
      else pile.splice(index,1);
    }
  }
  if (item.conversation && (!item.conversation.first || !item.conversation.reply ||
      item.conversation.initialChoices.filter((choice) => normalize(choice) === normalize(item.conversation.ask)).length !== 1)) fail("Branche de dialogue incohérente");
  for (const unit of item.brief?.units || []) {
    if (!unit.label || !unit.answer || !skills.has(unit.concept) ||
        unit.options.filter((answer) => normalize(answer) === normalize(unit.answer)).length !== 1 ||
        new Set(unit.options.map(normalize)).size !== unit.options.length) fail("Unité de sens ou choix incohérents");
  }
  if (item.visual) {
    const board = visual.boards[item.visual.boardId];
    if (!board || !item.visual.keys.includes(item.visual.answerKey) ||
        item.visual.keys.some((key) => !board.zones.some((zone) => zone[0] === key))) fail("Repère visuel absent");
  }
  if (item.placement && item.placement.targets.some(({zone}) => !practice.targets(item).includes(zone))) fail("Symptôme sans cible");
  if (!item.retired) errors.forEach((error) => signal(id,error));
  const category = item.retired ? "désactivé" : item.review === "reviewed" ? "relecture ciblée" : "contrôlé par règles";
  grouped[item.type] ||= { "désactivé":0,"relecture ciblée":0,"contrôlé par règles":0 };
  grouped[item.type][category]++;
  checks.push({id,type:item.type,skill:contract.skill,family:contract.family,status:category,intent:contract.intent,
    difficulty:contract.difficulty,issues:errors});
}
for (const episode of content.episodes) {
  if (episode.ids.length !== 10 || new Set(episode.ids).size !== 10 || episode.ids.some((id) => !bank.has(id) || bank.get(id).retired)) {
    signal(episode.id,"Épisode incompatible avec la banque active");
  }
}
for (const {en,fr,universe} of content.lexicon) {
  if (!en?.trim() || !fr?.trim() || !content.universes.some(({id}) => id === universe)) signal(en,"Entrée de lexique incomplète");
}
for (const [view,side] of [["front","r"],["back","l"]]) {
  if (visual.boards[view].zones.some(([id,, ,x]) => id.startsWith(side+"-") && x >= 160)) signal(view,"Latéralité du schéma");
}
const quality = {};
const promoted = new Set(["exact","equivalent","minor"]);
for (const [id,cases] of Object.entries(corpus)) {
  const item = bank.get(id);
  const group = item.semantic ? "Unités de sens libres" : item.type === "dictation" ? "Dictée" :
    item.conversation ? "Dialogue" : item.brief ? "Restitution libre" : "Écriture, grammaire et traduction";
  quality[group] ||= {total:0,expected:{},classified:{},correct:0,falsePositive:0,falseNegative:0,mismatches:[]};
  const stats = quality[group];
  for (const [answer,expected,code,linguisticValidity] of cases) {
    const actual = language.interpret(item,answer);
    stats.total++;
    stats.expected[expected] = (stats.expected[expected] || 0) + 1;
    stats.classified[actual.category] = (stats.classified[actual.category] || 0) + 1;
    if (expected === actual.category && (!code || actual.code === code)) stats.correct++;
    else stats.mismatches.push({id,answer,expected,actual:actual.category});
    const acceptable = linguisticValidity ? linguisticValidity === "valid" : promoted.has(expected);
    if (promoted.has(actual.category) && !acceptable) stats.falsePositive++;
    if (!promoted.has(actual.category) && acceptable) stats.falseNegative++;
  }
}
const count = review.outcomes;
const summary = {
  identified:all.length, baseline:all.length-count.reviewed.length, active:all.filter((item) => !item.retired).length,
  lexicon:content.lexicon.length, episodes:content.episodes.length, boards:Object.keys(visual.boards).length,
  corrected:count.corrected.length,replaced:count.replaced.length,retired:count.retired.length,newReferenceCases:count.reviewed.length,
  pendingIndividualReview:all.filter((item) => !item.retired && item.review !== "reviewed").length,
  grouped,quality,defects
};
if (process.env.FRE_AUDIT_OUTPUT) await writeFile(process.env.FRE_AUDIT_OUTPUT,JSON.stringify({summary,checks},null,2)+"\n");
console.log(JSON.stringify(summary,null,2));
if (defects.length || Object.values(quality).some(({mismatches}) => mismatches.length)) process.exitCode = 1;
