(function () {
  "use strict";
  const content = window.FRE_CONTENT;
  const language = window.FRE_LANGUAGE;
  const all = [...content.original, ...window.FRE_VARIATIONS].map((raw) => {
    const item = { difficulty:1,family:raw.id,alternatives:[],...raw };
    const load = Math.max(item.audio?.split(/\s+/).length || 0,item.answer.split(/\s+/).length);
    if (item.brief?.relay || (item.brief?.units.length >= 4 && ["units","free-fr"].includes(item.brief.mode))) item.difficulty = Math.max(2,item.difficulty);
    if (item.type === "dictation" && load > 14) item.difficulty = Math.max(2,item.difficulty);
    if (language) item.contract = language.contract(item);
    return item;
  });
  const bank = new Map(all.map((item) => [item.id, item]));
  const offer = all.filter((item) => !item.retired);
  const hasAudio = (item) => Boolean(content.audioTypes.includes(item.type) || item.conversation || item.visual?.sound || item.placement?.sound);
  const fieldSkills = new Set(content.concepts.filter((skill) => skill.fieldPractice).map(({id}) => id));
  const intervals = [1, 3, 7, 14, 30];
  const labels = {
    unseen: "Non abordée", review: "À retravailler", building: "En consolidation", mastered: "Acquise"
  };
  const distinctions = {
    perseverance: ["Persévérance", "Réussir deux situations en autonomie sur une notion qui a posé difficulté."],
    breakthrough: ["Le déclic", "Réemployer en autonomie, dans un autre univers, une notion déjà travaillée avec de l’aide."],
    durable: ["Maîtrise durable", "Démontrer une maîtrise différée, dans plusieurs contextes et avec une réponse construite."],
    mission: ["Mission accomplie", "Mobiliser au moins trois compétences en autonomie au cours d’un épisode." ]
  };
  const signals = {
    auxiliary:"Choix de l’auxiliaire", tense:"Repère temporel", order:"Ordre des mots",
    verb:"Forme du verbe", literal:"Traduction à comparer", lexical:"Vocabulaire à distinguer",
    listening:"Écoute à refaire", help:"Recours répété aux aides", place:"Localisation", side:"Latéralité",
    number:"Nombre entendu", unit:"Unité de mesure", time:"Horaire ou chronologie", negative:"Négation",
    certainty:"Certitude de l’information", symptom:"Symptôme exprimé", association:"Association du symptôme et de la zone",
    instruction:"Distinction entre dictée et dialogue", spelling:"Précision orthographique", transcription:"Transcription mot à mot"
  };
  const normalize = (value) => String(value).normalize("NFKC").toLowerCase().replace(/[’‘]/g, "'")
    .replace(/\b(can't|won't|shan't)\b/g, (word) => ({ "can't":"can not", "won't":"will not", "shan't":"shall not" })[word])
    .replace(/\b(do|does|did|is|are|was|were|has|have|had|could|would|should|must)n't\b/g, "$1 not")
    .replace(/\b(i|you|we|they)'ll\b/g, "$1 will").replace(/\b(i|you|we|they)'ve\b/g, "$1 have")
    .replace(/\b(you|we|they)'re\b/g, "$1 are").replace(/\bi'm\b/g, "i am").replace(/\bit's\b/g, "it is")
    .replace(/[.,!?;«»“”"()]/g, "").replace(/\s+/g, " ").trim();
  function evaluate(item, value, aid) {
    if (language) return language.outcome(language.interpret(item,value),aid);
    if (value === null) return "unknown";
    if ([item.answer, ...(item.alternatives || [])].some((reference) => normalize(reference) === normalize(value))) {
      return aid === "explanation" ? "explained" : aid === "hint" ? "hinted" : "autonomous";
    }
    return content.written.includes(item.type) || item.open || item.conversation?.written ? "compare" : "incorrect";
  }
  function difficultySignal(item, value, outcome) {
    if (!["incorrect","compare","unknown"].includes(outcome)) return null;
    if (outcome === "unknown") return null;
    const attempt = normalize(value);
    const answer = normalize(item.answer);
    if (content.audioTypes.includes(item.type) || item.conversation || item.visual?.sound) return "listening";
    if (item.type === "build" && attempt.split(" ").sort().join(" ") === answer.split(" ").sort().join(" ")) return "order";
    if (/^(am|is|are|do|does|did|have|has|will)\b/.test(attempt) &&
        /^(am|is|are|do|does|did|have|has|will)\b/.test(answer) &&
        attempt.split(" ")[0] !== answer.split(" ")[0]) return "auxiliary";
    if (["continuous","perfect","past","future"].includes(item.concept)) return "tense";
    if (["did","agreement","present"].includes(item.concept)) return "verb";
    if (["enfr","fren"].includes(item.type)) return "literal";
    if (["match","vocabulary"].includes(item.type) || item.concept === "vocabulary") return "lexical";
    return item.concept === "order" ? "order" : null;
  }
  function replacementFor(item,excluded) {
    if (!item.retired) return item;
    const base = bank.get(item.family);
    return base && !base.retired && !excluded.has(base.id) ? base :
      offer.find((candidate) => candidate.universe === item.universe && candidate.concept === item.concept && !excluded.has(candidate.id)) ||
      offer.find((candidate) => candidate.universe === item.universe && !excluded.has(candidate.id));
  }
  function reviseMission(progress,session,signal) {
    if (!signal || session.followup || !["daily","short","review"].includes(session.kind) || session.index > session.ids.length-3) return;
    const current = bank.get(session.ids[session.index]);
    const currentHistory = progress.history.at(-1);
    if (currentHistory?.signal !== signal || !["partial","incorrect"].includes(currentHistory.outcome)) return;
    const prior = progress.history.slice(-14,-1).find((entry) => entry.signal === signal && bank.get(entry.id)?.family !== current.family);
    if (!prior) return;
    const broad = { verb:"did", auxiliary:"questions",order:"order",side:"brief-side",negative:"brief-negative",number:"brief-number",
      place:"brief-place",unit:"brief-unit",certainty:"brief-certainty",literal:"be" };
    const target = ["verb","auxiliary","order"].includes(signal) ? current.concept : broad[signal];
    if (!target) return;
    const families = new Set(session.ids.map((id) => bank.get(id)?.family));
    const seen = new Set(progress.seen);
    const candidate = offer.find((item) => !families.has(item.family) && !seen.has(item.id) && item.difficulty <= current.difficulty &&
      (item.concept === target || (["units","relay"].includes(item.brief?.mode) && item.brief.units.some(({concept}) => concept === target))));
    if (!candidate) return;
    const position = session.index + 2;
    session.ids[position] = candidate.id;
    session.followup = { position,id:candidate.id,signal };
  }
  function day(date = new Date()) {
    const pad = (value) => String(value).padStart(2, "0");
    return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join("-");
  }
  function calendarDistance(first, second) {
    return (Date.parse(second) - Date.parse(first)) / 86400000;
  }
  function dueDate(date, offset) {
    const next = new Date(date);
    next.setDate(next.getDate() + offset);
    return day(next);
  }
  function newSkill() {
    return { status:"unseen", correct:0, wrong:0, streak:0, contexts:[], assisted:0, unknown:0, compared:0,
      evidence:[], firstAutonomous:null, nextReview:null, lastSeen:null, stage:0, signals:{}, legacy:false };
  }
  function updateSkill(skill, item, outcome, value, date, detected) {
    if (outcome === "compare") { skill.compared += 1; return false; }
    const today = day(date);
    const autonomous = outcome === "autonomous";
    const wasDue = Boolean(skill.nextReview && today >= skill.nextReview);
    const fragile = ["incorrect","unknown"].includes(outcome);
    if (autonomous) {
      skill.correct += 1;
      skill.streak += 1;
      skill.firstAutonomous ||= today;
      if (!skill.contexts.includes(item.universe)) skill.contexts.push(item.universe);
      if (!skill.evidence.some((entry) => entry.family === item.family)) {
        skill.evidence.push({ id:item.id, family:item.family, universe:item.universe, type:item.type, day:today });
      } else if (calendarDistance(skill.firstAutonomous,today) >= 3 &&
        !skill.evidence.some((entry) => calendarDistance(skill.firstAutonomous,entry.day) >= 3)) {
        // Keep a delayed observation even when a small bank requires the same family.
        skill.evidence.push({ id:item.id, family:item.family, universe:item.universe, type:item.type, day:today });
      }
      if (wasDue && skill.lastSeen !== today) skill.stage = Math.min(intervals.length - 1, skill.stage + 1);
    } else {
      if (outcome === "incorrect") skill.wrong += 1;
      else if (outcome === "unknown") skill.unknown += 1;
      else if (outcome === "partial") skill.compared += 1;
      else skill.assisted += 1;
      if (outcome !== "compare") {
        skill.streak = 0;
        if (fragile) skill.stage = 0;
      }
      if (skill.assisted >= 2 && skill.assisted > skill.correct) skill.signals.help = skill.assisted;
      const signal = detected === undefined ? difficultySignal(item, value, outcome) : detected;
      if (signal) skill.signals[signal] = (skill.signals[signal] || 0) + 1;
    }
    const evidence = skill.evidence;
    const fieldPractice = fieldSkills.has(item.concept);
    const examples = evidence.map(({id}) => bank.get(id));
    const modes = new Set(examples.map((example) => example?.brief?.mode || (example?.placement?.sound ? "heard-map" : example?.placement ? "written-map" : example?.type)));
    const contexts = new Set(examples.map((example) => example?.brief?.units[0]?.kind || example?.placement?.board || example?.universe));
    const demonstrated = fieldPractice ? modes.size >= 2 && contexts.size >= 2 &&
      examples.some((example) => example?.placement || ["units","relay","free-en"].includes(example?.brief?.mode)) :
      new Set(evidence.map((entry) => entry.universe)).size >= 2 && new Set(evidence.map((entry) => entry.type)).size >= 2 &&
      evidence.some((entry) => content.productive.includes(entry.type) || bank.get(entry.id)?.open);
    const durable = new Set(evidence.map((entry) => entry.family)).size >= 3 &&
      demonstrated &&
      calendarDistance(skill.firstAutonomous, today) >= 3 && skill.streak >= 2 &&
      evidence.some((entry) => calendarDistance(skill.firstAutonomous, entry.day) >= 3);
    if (fragile) skill.status = "review";
    else if (autonomous) skill.status = durable ? "mastered" : "building";
    else if (skill.status === "unseen") skill.status = "building";
    if (durable) skill.legacy = false;
    skill.lastSeen = today;
    if (fragile || autonomous || outcome !== "compare" || !skill.nextReview) {
      const next = dueDate(date, autonomous ? intervals[skill.stage] : 1);
      // Repeating early should not keep pushing the date further away.
      if (!autonomous || wasDue || !skill.nextReview) skill.nextReview = next;
    }
    return durable;
  }
  function diagnosticNext(index, answers) {
    const options = content.slots[index];
    if (!options) return null;
    const recent = answers.slice(-5);
    const confident = index >= 5 && recent.length >= 4 &&
      recent.filter((entry) => entry.outcome === "autonomous").length >= 4;
    return options[confident && options.length > 1 ? 1 : 0];
  }
  function select(progress, count, { reviewOnly = false, audio = true, today = day(), challenge = false, universe = null, exclude = [], random = Math.random, focus = null } = {}) {
    const history = progress.history;
    const seen = new Set(progress.seen);
    const recent = new Set([...history.slice(-14).map((entry) => entry.id), ...progress.presented.slice(-14)]);
    const recentFamilies = new Set(progress.presented.slice(-4).map((id) => bank.get(id)?.family));
    const isFragile = (concept) => {
      const skill = progress.concepts[concept];
      return skill.status === "review" || (skill.nextReview && skill.nextReview <= today);
    };
    const fragile = (item) => Boolean(isFragile(item.concept) ||
      (["units","relay"].includes(item.brief?.mode) && item.brief.units.some(({concept}) => isFragile(concept))) ||
      (item.placement && ["brief-place","brief-side","brief-symptom"].some(isFragile)));
    const accuracy = history.slice(-12).filter((entry) => entry.outcome === "autonomous").length;
    const beginner = history.length < 8 || accuracy < 6;
    const pools = {
      new: (item) => !seen.has(item.id) && !fragile(item) && progress.concepts[item.concept].status === "unseen",
      review: fragile,
      consolidate: (item) => progress.concepts[item.concept].status !== "unseen" && !fragile(item),
      surprise: (item) => item.difficulty >= 2 && !fragile(item)
    };
    const plan = beginner ? ["new","review","consolidate","new","review","consolidate","surprise","new","consolidate","review"]
      : ["new","review","new","consolidate","review","new","surprise","consolidate","review","new"];
    const available = offer.filter((item) => (!universe || item.universe === universe) && !exclude.includes(item.id))
      .filter((item) => !focus || focus(item))
      .filter((item) => !beginner || item.difficulty < 3 || (!item.variant && !item.conversation))
      .filter((item) => audio || !content.audioTypes.includes(item.type) && !item.placement?.sound);
    const candidates = reviewOnly && !available.some(fragile) ? [] : available;
    const result = [];
    for (let index = 0; index < count; index += 1) {
      const desired = reviewOnly && index % 3 !== 2 ? "review" : challenge ? "surprise" : plan[index % plan.length];
      const previous = result.at(-1);
      const remaining = candidates.filter((item) => !result.includes(item));
      const ideal = remaining.filter((item) => !recent.has(item.id) && !result.some((chosen) => chosen.family === item.family));
      const varietyLimit = result.filter((item) => item.variant).length >= (beginner ? 2 : 4);
      const limited = varietyLimit ? ideal.filter((item) => !item.variant) : ideal;
      const alternate = remaining.filter((item) => !result.some((chosen) => chosen.family === item.family));
      const focusedReview = reviewOnly && desired === "review" ? ideal.filter(fragile) : [];
      const pool = focusedReview.length ? focusedReview : limited.length ? limited : ideal.length ? ideal : alternate.length ? alternate : remaining;
      const ranked = pool.map((item) => ({
        item, score: Number(pools[desired](item)) * 14 + Number(!seen.has(item.id)) * 7 +
          Number(previous?.universe !== item.universe) * 5 + Number(previous?.type !== item.type) * 4 +
          Number(previous?.concept !== item.concept) * 5 + Number(!result.some((chosen) => chosen.concept === item.concept)) * 3 +
          Number(!result.some((chosen) => chosen.universe === item.universe)) * 6 +
          Number(!result.some((chosen) => chosen.type === item.type)) * 5 -
          result.filter((chosen) => chosen.universe === item.universe).length * 2 -
          Number(recentFamilies.has(item.family)) * 4 -
          (beginner && !challenge && item.difficulty === 3 ? -18 : 0) + random() * 2
      })).sort((a, b) => b.score - a.score);
      if (!ranked.length) break;
      result.push(ranked[0].item);
    }
    return result;
  }
  function shuffle(values, random = Math.random) {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  window.FRE_LEARNING = {
    all, bank, labels, distinctions, signals, day, evaluate, difficultySignal, diagnosticNext, select, shuffle,
    newSkill, updateSkill, intervals, replacementFor, reviseMission, hasAudio
  };
}());
