(function () {
  "use strict";
  const content = window.FRE_CONTENT;
  const learn = window.FRE_LEARNING;
  const key = "fire-rescue-english.progress";
  // Cached applications that predate multiple checkpoints must leave this save intact.
  const schema = 6;
  const language = window.FRE_LANGUAGE;
  const outcomes = ["autonomous","hinted","explained","incorrect","unknown","compare","partial"];
  const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  const isDate = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value));
  const stamp = (value) => typeof value === "string" && Number.isFinite(Date.parse(value)) ? value : null;
  const number = (value) => Number.isSafeInteger(value) && value >= 0 ? Math.min(value, 100000000) : 0;
  const list = (value) => Array.isArray(value) ? value : [];
  const text = (value, limit) => typeof value === "string" ? value.slice(0, limit) : "";
  const episodeIds = new Map(content.episodes.map(({ title,id }) => [title,id]));
  const practice = () => window.FRE_PRACTICE;
  const fieldSignals = {
    "brief-place":"place","brief-side":"side","brief-number":"number","brief-unit":"unit","brief-time":"time",
    "brief-negative":"negative","brief-certainty":"certainty","brief-symptom":"symptom","symptom-map":"association"
  };
  function supportsSkill(item,id) {
    return item?.concept === id || item?.legacyConcept === id ||
      (["units","relay"].includes(item?.brief?.mode) && item.brief.units.some(({concept}) => concept === id)) ||
      (item?.placement && ["brief-place","brief-side","brief-symptom"].includes(id));
  }

  function fresh() {
    return {
      version:schema, createdAt:new Date().toISOString(), updatedAt:null, xp:0, completed:{},
      concepts:Object.fromEntries(content.concepts.map(({ id }) => [id, learn.newSkill()])),
      trainingDays:[], history:[], samples:[], seen:[], presented:[], sessions:[], seconds:0, distinctions:{},
      diagnostic:{ done:false, legacyDone:false, completedAt:null, checkpoint:null, result:[] },
      active:null, parked:[], resumeOnLaunch:null, prefs:{ welcomed:false, voice:"", weeklyGoal:3, transcripts:false }
    };
  }
  function sanitizeAnswer(entry) {
    if (!isRecord(entry) || !learn.bank.has(entry.id) || !outcomes.includes(entry.outcome)) return null;
    return { id:entry.id, outcome:entry.outcome, day:isDate(entry.day) ? entry.day : null,
      signal:Object.hasOwn(learn.signals, entry.signal) ? entry.signal : null,
      ...(isRecord(entry.practice) ? { practice:sanitizePracticeResult(learn.bank.get(entry.id),entry.practice) } : {}),
      ...(isRecord(entry.interpretation) ? { interpretation:sanitizeInterpretation(entry.interpretation) } : {}) };
  }
  function sanitizeInterpretation(value) {
    if (!isRecord(value) || !language || !Object.hasOwn(language.categories,value.category)) return undefined;
    return { category:value.category,confidence:["certain","controlled","partial","uncertain","none"].includes(value.confidence) ? value.confidence : "none",
      code:Object.hasOwn(language.details,value.code) ? value.code : null, method:value.method === "alternate" ? "alternate" : "direct",
      meaning:["audio","text","undetermined"].includes(value.meaning) ? value.meaning : null,
      conversation:value.conversation === true, remediation:["success","review"].includes(value.remediation) ? value.remediation : null };
  }
  function sanitizePracticeResult(item,value) {
    const mode = item.brief?.mode || (item.placement ? "placement" : null);
    if (!mode) return undefined;
    return { mode, normal:Math.min(1000,number(value.normal)), slow:Math.min(1000,number(value.slow)),relay:Math.min(1000,number(value.relay)),
      transcript:value.transcript === true, failed:value.failed === true, hint:value.hint === true,
      explanation:value.explanation === true, rated:value.rated === true,
      self:practice()?.sanitize(item,{self:value.self}).self || [],
      facts:list(value.facts).slice(0,12).filter((fact) => isRecord(fact) && content.concepts.some(({id}) => id === fact.concept))
        .map(({concept,pass,status}) => ({ concept,pass:typeof pass === "boolean" ? pass : null,
          ...(["match","missing","uncertain","contradiction"].includes(status) ? {status} : {}) })) };
  }
  function checkpoint(value, diagnostic = false) {
    if (!isRecord(value) || !["daily","short","episode","single","review","challenge","diagnostic"].includes(value.kind) ||
        (value.kind === "diagnostic") !== diagnostic) return null;
    const ids = [...list(value.ids)];
    if (ids.length === 0 || ids.length > 30 || ids.some((id) => !learn.bank.has(id))) return null;
    if (!Number.isInteger(value.index) || value.index < 0 || value.index >= ids.length) return null;
    if (!diagnostic && ids.length !== 10) return null;
    const answers = list(value.answers).map(sanitizeAnswer);
    const answered = Boolean(value.result && outcomes.includes(value.result.outcome));
    if (answers.length !== value.index + Number(answered) ||
        answers.some((entry, i) => entry?.id !== ids[i])) return null;
    const old = ids[value.index];
    if (!diagnostic) {
      for (let index = value.index + Number(answered); index < ids.length; index += 1) {
        const previous = learn.bank.get(ids[index]);
        if (previous.retired) ids[index] = learn.replacementFor(previous,new Set(ids))?.id || previous.id;
      }
    }
    const replaced = old !== ids[value.index];
    const item = learn.bank.get(ids[value.index]);
    const order = list(value.order);
    const validOrder = order.length === item.choices.length && new Set(order).size === order.length &&
      order.every((index) => Number.isInteger(index) && index >= 0 && index < item.choices.length);
    const opening = item.conversation?.initialChoices || [];
    const openingOrder = list(value.openingOrder);
    return { kind:value.kind, title:text(value.title,100), ids:[...ids], index:value.index, answers,
      ...(value.kind === "episode" ? { episodeId:text(value.episodeId,100) || episodeIds.get(value.title) } : {}),
      order:validOrder ? [...order] : item.choices.map((_, i) => i),
      words:[...new Set(list(value.words).filter((index) => Number.isInteger(index) && index >= 0 && index < item.choices.length))],
      draft:replaced ? "" : text(value.draft,320), pair:item.choices.includes(value.pair) ? value.pair : "",
      recovered:replaced ? { id:old,draft:text(value.draft,320) } :
        learn.bank.has(value.recovered?.id) ? { id:value.recovered.id,draft:text(value.recovered.draft,320) } : null,
      exchange:item.conversation && [1,2].includes(value.exchange) ? value.exchange : 0,
      openingOrder:openingOrder.length === opening.length && new Set(openingOrder).size === opening.length &&
        openingOrder.every((index) => Number.isInteger(index) && index >= 0 && index < opening.length) ? [...openingOrder] : opening.map((_,i) => i),
      branch:opening.includes(value.branch) ? value.branch : "",
      visualTarget:(item.visual?.keys || item.anatomyDialogue?.keys)?.includes(value.visualTarget) ? value.visualTarget : "",
      ...(practice()?.config(item) ? { practice:practice().sanitize(item,value.practice) } : {}),
      ...(learn.hasAudio(item) && !practice()?.config(item) ? { audioStatus:{
        heard:!replaced && value.audioStatus?.heard === true,failed:!replaced && value.audioStatus?.failed === true
      } } : {}),
      labelArmed:value.labelArmed === true,
      aid:!replaced && ["hint","explanation"].includes(value.aid) ? value.aid : null,
      panels:replaced ? [] : [...new Set(list(value.panels).filter((panel) => ["hint","explanation","transcript"].includes(panel)))],
      result:answered ? { outcome:value.result.outcome, value:text(value.result.value,320),
        ...(value.result.interpretation ? {interpretation:sanitizeInterpretation(value.result.interpretation)} : {}) } : null,
      followup:isRecord(value.followup) && ids[value.followup.position] === value.followup.id &&
        Object.hasOwn(learn.signals,value.followup.signal) ? { position:value.followup.position,id:value.followup.id,signal:value.followup.signal } : null,
      startedAt:stamp(value.startedAt) || new Date().toISOString(), seconds:number(value.seconds) };
  }
  function missionKey({ kind, title, ids, episodeId }) {
    if (kind === "episode") {
      const id = episodeId || episodeIds.get(title);
      return id ? "episode:" + id : "episode-title:" + text(title,100);
    }
    if (kind === "single") return "single:" + ids[0];
    return kind;
  }
  function activateMission(progress, next) {
    const id = missionKey(next);
    progress.parked = progress.parked.filter((saved) => missionKey(saved) !== id);
    if (progress.active && missionKey(progress.active) !== id) progress.parked.unshift(progress.active);
    progress.active = next;
  }
  function migrate(input) {
    const next = fresh();
    if (!isRecord(input)) return next;
    const legacy = ![3,4,5,schema].includes(input.version);
    next.createdAt = stamp(input.createdAt) || next.createdAt;
    next.updatedAt = stamp(input.updatedAt);
    next.xp = number(input.xp);
    next.seconds = number(input.seconds);
    for (const [id, item] of learn.bank) {
      const old = input.completed?.[id];
      if (!isRecord(old)) continue;
      next.completed[id] = { attempts:Math.max(1,number(old.attempts)), correct:old.correct === true,
        autonomous:old.autonomous === true, awarded:old.awarded === undefined ? (old.correct ? item.xp : Math.ceil(item.xp / 2)) : Math.min(item.xp, number(old.awarded)),
        completedAt:stamp(old.completedAt) };
    }
    const validUniverses = new Set(content.universes.map(({ id }) => id));
    for (const { id } of content.concepts) {
      const old = input.concepts?.[id];
      if (!isRecord(old)) continue;
      const skill = next.concepts[id];
      for (const name of ["correct","wrong","streak","assisted","unknown","compared"]) skill[name] = number(old[name]);
      skill.status = Object.hasOwn(learn.labels,old.status) ? old.status : "unseen";
      skill.contexts = [...new Set(list(old.contexts).filter((universe) => validUniverses.has(universe)))];
      for (const name of ["nextReview","lastSeen","firstAutonomous"]) skill[name] = isDate(old[name]) ? old[name] : null;
      skill.stage = Math.min(learn.intervals.length - 1,number(old.stage));
      skill.legacy = old.legacy === true || (legacy && skill.status === "mastered");
      for (const signal of Object.keys(learn.signals)) {
        if (number(old.signals?.[signal])) skill.signals[signal] = number(old.signals[signal]);
      }
      skill.evidence = list(old.evidence).slice(0,220).flatMap((entry) => {
        const item = learn.bank.get(entry?.id);
        return supportsSkill(item,id) && isDate(entry.day) ? [{ id:item.id, family:item.family, universe:item.universe, type:item.type, day:entry.day }] : [];
      });
    }
    next.trainingDays = [...new Set(list(input.trainingDays).filter(isDate))].sort().slice(-366);
    next.history = list(input.history).slice(-600).map(sanitizeAnswer).filter(Boolean);
    next.samples = list(input.samples).slice(-12).flatMap((entry) => {
      const interpretation = sanitizeInterpretation(entry?.interpretation);
      return interpretation && learn.bank.has(entry.id) && isDate(entry.day) ?
        [{id:entry.id,day:entry.day,answer:text(entry.answer,320),interpretation}] : [];
    });
    next.presented = list(input.presented).slice(-240).filter((id) => learn.bank.has(id));
    next.seen = [...new Set([...Object.keys(next.completed), ...list(input.seen).filter((id) => learn.bank.has(id)), ...next.history.map(({ id }) => id), ...next.presented])];
    next.sessions = list(input.sessions).slice(-120).filter((row) => isRecord(row) && isDate(row.day))
      .map((row) => ({ day:row.day, title:text(row.title,100), autonomous:number(row.autonomous),
        assisted:number(row.assisted), count:number(row.count), seconds:number(row.seconds), kind:text(row.kind,20) }));
    for (const award of Object.keys(learn.distinctions)) {
      if (isDate(input.distinctions?.[award])) next.distinctions[award] = input.distinctions[award];
    }
    const oldDiagnostic = input.diagnostic;
    next.diagnostic = {
      done:!legacy && oldDiagnostic?.done === true,
      completedAt:stamp(oldDiagnostic?.completedAt),
      legacyDone:oldDiagnostic?.legacyDone === true || (legacy && oldDiagnostic?.done === true),
      checkpoint:checkpoint(oldDiagnostic?.checkpoint, true),
      result:list(oldDiagnostic?.result).slice(0,30).map(sanitizeAnswer).filter(Boolean)
    };
    next.active = checkpoint(input.active);
    const missionKeys = new Set(next.active ? [missionKey(next.active)] : []);
    for (const entry of list(input.parked)) {
      const saved = checkpoint(entry);
      if (!saved) continue;
      const id = missionKey(saved);
      if (missionKeys.has(id)) continue;
      missionKeys.add(id);
      next.parked.push(saved);
    }
    if (input.resumeOnLaunch === "mission" && next.active) next.resumeOnLaunch = "mission";
    if (input.resumeOnLaunch === "diagnostic" && next.diagnostic.checkpoint) next.resumeOnLaunch = "diagnostic";
    next.prefs = { welcomed:input.prefs?.welcomed === true || (legacy && Boolean(input.createdAt || input.xp || oldDiagnostic?.done)),
      voice:text(input.prefs?.voice,150), weeklyGoal:[1,3,5].includes(input.prefs?.weeklyGoal) ? input.prefs.weeklyGoal : 3,
      transcripts:input.prefs?.transcripts === true };
    return next;
  }
  function parseBackup(raw) {
    if (typeof raw !== "string" || raw.length > 2000000) throw new Error("invalid backup");
    const payload = JSON.parse(raw);
    if (!isRecord(payload) || ("application" in payload && payload.application !== "Fire Rescue English")) throw new Error("invalid backup");
    const value = payload.progress ?? payload;
    if (!isRecord(value) || !Number.isSafeInteger(value.xp) || value.xp < 0 ||
      !isRecord(value.completed) || !isRecord(value.concepts) ||
      (value.version !== undefined && ![1,2,3,4,5,schema].includes(value.version))) throw new Error("invalid backup");
    if (value.active && !checkpoint(value.active)) throw new Error("invalid checkpoint");
    if (value.diagnostic?.checkpoint && !checkpoint(value.diagnostic.checkpoint, true)) throw new Error("invalid checkpoint");
    return migrate(value);
  }
  function createStore(getStorage) {
    let storage;
    let data = fresh();
    let notice = "";
    let baseline = null;
    try {
      storage = getStorage();
      baseline = storage.getItem(key);
      if (baseline) {
        try { data = parseBackup(baseline); }
        catch { notice = "La sauvegarde locale est illisible ou trop récente. Elle reste intacte. Cette session se déroule en mémoire."; storage = null; }
      }
      if (storage) {
        storage.setItem(key + ".probe", "1");
        storage.removeItem(key + ".probe");
      }
    } catch { storage = null; notice = "Le stockage local est indisponible. Tu peux continuer et exporter ta progression avant de fermer l’application."; }
    function persist(next,replace = false) {
      next.updatedAt = new Date().toISOString();
      if (!storage) return false;
      try {
        if (!replace && storage.getItem(key) !== baseline) {
          notice = "Une autre page a changé la sauvegarde. Recharge cette page pour reprendre la dernière version, ou exporte cette session.";
          storage = null;
          return false;
        }
        const serialized = JSON.stringify(next);
        storage.setItem(key,serialized);
        baseline = serialized;
        return true;
      } catch {
        notice = "La sauvegarde locale a échoué. Exporte ta progression avant de fermer l’application.";
        storage = null;
        return false;
      }
    }
    return {
      get data() { return data; },
      get notice() { return notice; },
      save() { persist(data); },
      replace(next) { data = next; persist(data,true); },
      resetProgress() {
        const next = fresh();
        next.prefs = { ...data.prefs };
        if (!persist(next)) return false;
        data = next;
        return true;
      }
    };
  }
  function award(progress, id, today) {
    progress.distinctions[id] ||= today;
  }
  function record(progress, session, value, date = new Date()) {
    if (session.result) return session.result;
    const item = learn.bank.get(session.ids[session.index]);
    const assessment = practice()?.assess(item,session,value,learn);
    const interpreted = assessment ? assessment.interpretation : language?.interpret(item,value);
    const failedEvaluation = interpreted && !["exact","equivalent","minor","off_task"].includes(interpreted.category);
    const technical = assessment?.technical || (session.audioStatus?.failed && !session.audioStatus.heard && failedEvaluation);
    const fallbackSucceeded = assessment?.outcome === "explained" && assessment.history.transcript;
    const classification = technical && !fallbackSucceeded && language ? {category:"technical",confidence:"none"} : interpreted;
    const outcome = assessment?.outcome || (technical ? "compare" : classification ? language.outcome(classification,session.aid) : learn.evaluate(item,value,session.aid));
    const assessedFacts = assessment?.history.rated ? assessment.history.facts : !assessment ? classification?.facts : null;
    const observed = assessedFacts?.find(({concept,pass}) => pass === false && fieldSignals[concept]);
    const signal = technical ? null : observed ? fieldSignals[observed.concept] : classification?.code ?
      language.signals[classification.code] : outcome === "compare" ? null : learn.difficultySignal(item,value,outcome);
    const priorExplanations = classification?.code ? progress.history.filter((entry) => entry.interpretation?.code === classification.code) : [];
    const interpretation = classification ? sanitizeInterpretation({
      ...classification,method:priorExplanations.length % 2 ? "alternate" : "direct",
      meaning:classification.understood ? (session.panels?.includes("transcript") ? "text" : session.audioStatus?.heard ? "audio" : "undetermined") : null
    }) : undefined;
    const today = learn.day(date);
    const skill = progress.concepts[item.concept];
    const previousHelp = progress.history.findLast((entry) => {
      const previous = learn.bank.get(entry.id);
      return previous?.concept === item.concept && previous.universe !== item.universe && ["hinted","explained"].includes(entry.outcome);
    });
    const transcriptOnly = session.audioStatus?.failed && session.panels?.includes("transcript") && item.concept === "listening";
    if (!technical && !transcriptOnly && classification?.category !== "off_task" && learn.updateSkill(skill,item,outcome,value,date,signal)) award(progress,"durable",today);
    if (assessedFacts?.length && !technical) {
      const facts = assessedFacts;
      const auxiliarySkills = new Set(facts.filter(({concept,pass}) => concept !== item.concept && pass !== null).map(({concept}) => concept));
      for (const concept of auxiliarySkills) {
        const passed = facts.filter((fact) => fact.concept === concept && fact.pass !== null).every(({pass}) => pass);
        const aided = session.aid || (assessment?.history.slow || assessment?.history.normal > 1 || assessment?.history.relay > 1 ? "hint" : null);
        const target = progress.concepts[concept];
        const reason = fieldSignals[concept];
        learn.updateSkill(target,{ ...item,concept },passed ? (aided === "explanation" ? "explained" : aided ? "hinted" : "autonomous") : "incorrect",value,date,passed ? null : reason);
      }
    }
    if (outcome === "autonomous") {
      if (skill.wrong + skill.unknown >= 2 && new Set(skill.evidence.map((entry) => entry.family)).size >= 2) award(progress,"perseverance",today);
      if (previousHelp) award(progress,"breakthrough",today);
    }
    if (session.kind !== "diagnostic") {
      const previous = progress.completed[item.id];
      const earned = outcome === "autonomous" ? item.xp : ["hinted","explained"].includes(outcome) ? 15 : 10;
      const awarded = Math.max(previous?.awarded || 0,earned);
      progress.xp += awarded - (previous?.awarded || 0);
      progress.completed[item.id] = { attempts:(previous?.attempts || 0) + 1,
        awarded, correct:Boolean(previous?.correct || ["autonomous","hinted","explained"].includes(outcome)),
        autonomous:Boolean(previous?.autonomous || outcome === "autonomous"), completedAt:date.toISOString() };
    }
    if (!progress.trainingDays.includes(today)) progress.trainingDays.push(today);
    progress.trainingDays = progress.trainingDays.slice(-366);
    const entry = { id:item.id, outcome, day:today, signal,
      ...(assessment ? { practice:assessment.history } : {}),...(interpretation ? {interpretation} : {}) };
    session.answers.push(entry);
    progress.history.push(entry);
    progress.history = progress.history.slice(-600);
    if (interpretation && value && item.contract?.open && !["exact","equivalent","technical"].includes(interpretation.category)) {
      progress.samples.push({id:item.id,day:today,answer:text(value,320),interpretation});
      progress.samples = progress.samples.slice(-12);
    }
    session.result = { outcome, value:value ?? "",...(interpretation ? {interpretation} : {}) };
    return session.result;
  }
  function activeTime(progress, session, last, now = Date.now()) {
    const elapsed = Math.min(45,Math.max(0,Math.floor((now - last) / 1000)));
    session.seconds += elapsed;
    progress.seconds += elapsed;
  }
  function finish(progress, session, date = new Date()) {
    const today = learn.day(date);
    const autonomous = session.answers.filter((entry) => entry.outcome === "autonomous");
    if (session.kind === "episode" && new Set(autonomous.map((entry) => learn.bank.get(entry.id).concept)).size >= 3) award(progress,"mission",today);
    if (session.kind === "diagnostic") {
      progress.diagnostic = { done:true, legacyDone:progress.diagnostic.legacyDone, completedAt:date.toISOString(), checkpoint:null,
        result:[...session.answers] };
    } else progress.active = null;
    progress.resumeOnLaunch = null;
    progress.sessions.push({ title:session.title, kind:session.kind, day:today, count:session.answers.length,
      autonomous:autonomous.length, assisted:session.answers.filter((entry) => ["hinted","explained"].includes(entry.outcome)).length,
      seconds:session.seconds });
    progress.sessions = progress.sessions.slice(-120);
  }
  window.FRE_PROGRESS = { key, schema, fresh, migrate, parseBackup, createStore, record, finish, activeTime, missionKey, activateMission };
}());
