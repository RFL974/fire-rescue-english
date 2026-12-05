(function () {
  "use strict";
  const { esc,en } = window.FRE_IMMERSIVE;
  const boards = window.FRE_BOARDS?.boards || {};
  const body = window.FRE_BODY;
  const language = window.FRE_LANGUAGE;
  const cn = (value) => esc(String(value ?? ""));
  const button = (label,action,style = "secondary") => '<button class="' + style + '" type="button" data-action="' + action + '">' + label + "</button>";
  const text = (value,english) => english ? en(value) : esc(value);
  const config = (item) => item.brief || item.placement;
  const needsSound = (item) => Boolean(item.brief || item.placement?.sound);

  function initial() {
    return { selected:{}, placed:{}, armed:null, heard:0, slow:0, relay:0, failed:false, self:[] };
  }
  function targets(item) {
    return item.placement ? [...item.placement.keys,...body.special.map(([key]) => key)] : [];
  }
  function sanitize(item, value) {
    const state = initial();
    if (!value || typeof value !== "object" || !config(item)) return state;
    state.heard = Number.isInteger(value.heard) && value.heard >= 0 ? Math.min(value.heard,1000) : 0;
    state.slow = Number.isInteger(value.slow) && value.slow >= 0 ? Math.min(value.slow,1000) : 0;
    state.relay = Number.isInteger(value.relay) && value.relay >= 0 ? Math.min(value.relay,1000) : 0;
    state.failed = value.failed === true;
    if (item.brief) {
      for (const [index,unit] of item.brief.units.entries()) {
        const answer = value.selected?.[index];
        if (unit.options.includes(answer) || answer === "?") state.selected[index] = answer;
      }
      state.self = [...new Set(Array.isArray(value.self) ? value.self.filter((entry) => Number.isInteger(entry) && entry >= 0 && entry < item.brief.units.length) : [])];
    } else {
      for (const [index,target] of item.placement.targets.entries()) {
        if (target.options.includes(value.selected?.[index]) || value.selected?.[index] === "?") state.selected[index] = value.selected[index];
        if (targets(item).includes(value.placed?.[index])) state.placed[index] = value.placed[index];
      }
      if (Number.isInteger(value.armed) && item.placement.targets[value.armed]) state.armed = value.armed;
    }
    return state;
  }
  function listenReady(item, session) {
    const p = session.practice;
    return !needsSound(item) || item.brief?.mode === "discover" ||
      (p.heard > 0 || p.slow > 0) && (!item.brief?.relay || p.relay > 0) || session.panels.includes("transcript");
  }
  function shuffledOptions(options, salt) {
    function rank(value) {
      let hash = 2166136261;
      for (const char of salt + "|" + value) hash = Math.imul(hash ^ char.charCodeAt(0),16777619);
      return hash >>> 0;
    }
    return [...options].sort((a,b) => rank(a) - rank(b));
  }
  function select(index, caption, options, value, salt, disabled = false) {
    return '<label class="fact-select">' + esc(caption) + '<select data-fact="' + index + '"' + (disabled ? " disabled" : "") +
      '><option value="">Choisir</option>' + shuffledOptions(options.map(([key]) => key),salt).map((key) =>
        '<option value="' + esc(key) + '"' + (value === key ? " selected" : "") + '>' + esc(options.find(([id]) => id === key)[1]) + '</option>').join("") +
      '<option value="?"' + (value === "?" ? " selected" : "") + '>Je ne sais pas</option></select></label>';
  }
  function audioPanel(item, session) {
    const brief = item.brief;
    const relay = brief?.relay;
    const caption = brief?.speaker || "Patient ou accompagnant";
    const shown = session.result || brief?.mode === "discover" || session.panels.includes("transcript") || !needsSound(item);
    const member = item.channel === "atc" ? "atc" : item.channel === "pnt" ? "pnt" : item.channel === "patient" ? "patient" : "ground";
    const p = session.practice;
    return '<div class="simulator practice-audio practice-' + member + '"><header class="sim-head"><div><strong>' + esc(caption) +
      '</strong><small>Message simulé</small></div><div class="soundwave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></header>' +
      (shown ? '<div class="field-message"><small>' + (needsSound(item) ? "Transcription" : "Message") + '</small>' + en(item.audio) + '</div>' : "") +
      (shown && relay ? '<div class="field-message"><small>' + esc(relay[0]) + '</small>' + en(relay[1]) + '</div>' : "") +
      (needsSound(item) ? '<div class="audio-controls">' + button(p.heard || p.slow ? "Réécouter" : "Écouter","speak") +
        button("Au ralenti","slow","ghost") + button("Arrêter","stop-audio","ghost") +
        (!shown ? button("Afficher la transcription","transcript","ghost") : "") + '</div>' : "") +
      (relay ? '<div class="audio-controls relay-control">' + button(p.relay ? "Réécouter le relais" : "Écouter le relais","practice-relay") +
        '<small>' + esc(relay[0]) + '</small></div>' : "") +
      (p.failed ? '<p class="field-note">La voix n’est pas disponible. Essaie la transcription ou continue. Cette difficulté technique ne compte pas comme une erreur d’écoute.</p>' : "") +
      (!shown && !p.heard && !p.slow ? '<p class="field-note">Le texte apparaît après ta réponse. Tu peux demander la transcription à tout moment.</p>' : "") +
      '</div>';
  }
  function markup(item, session) {
    const p = session.practice;
    const ready = listenReady(item,session);
    const player = audioPanel(item,session);
    if (session.result) return player;
    const disabled = ' disabled';
    if (item.placement) return player + map(item,session,ready);
    const { mode,units,english } = item.brief;
    if (mode === "units" || mode === "relay") return player +
      '<div class="fact-grid">' + units.map((unit,index) => select(index,unit.label,unit.options.map((value) => [value,value]),
        p.selected[index],session.startedAt + item.id + index,!ready)).join("") + '</div>' +
      '<button class="primary" type="button" data-action="check-practice"' + (ready && units.some((_,i) => p.selected[i]) ? "" : disabled) + '>Valider les informations</button>';
    if (item.open) return player + '<form id="answer-form"><label for="draft">' + (english ? "Ta restitution en anglais" : "Ta restitution en français") +
      '</label><textarea rows="3" maxlength="320" id="draft"' + (!ready ? disabled : "") +
      ' autocomplete="off" spellcheck="false">' + esc(session.draft) + '</textarea><button class="primary" type="submit"' +
      (!ready ? disabled : "") + '>Comparer ma réponse</button></form>';
    return player + '<div class="answers">' + session.order.map((index) => {
      const option = item.choices[index];
      return '<button class="choice" type="button" data-answer="' + esc(option) + '"' + (!ready ? disabled : "") + '>' + text(option,english) + '</button>';
    }).join("") + '</div>';
  }
  function map(item,session,ready) {
    const p = session.practice;
    const placement = item.placement;
    const board = boards[placement.board];
    const english = placement.language === "en";
    const selection = placement.targets.map((target,index) => {
      const title = "Symptôme " + (index + 1);
      const side = zoneName(item,p.placed[index]);
      return '<div class="body-token">' + select(index,title,target.options.map((key) => [key,body.labels[key][Number(english)]]),
        p.selected[index],session.startedAt + item.id + index,!ready) + '<div class="map-controls">' +
        '<button type="button" class="field-label" data-map-label="' + index + '" aria-pressed="' + String(p.armed === index) + '"' + (!p.selected[index] ? " disabled" : "") + '>' +
        (p.selected[index] && p.selected[index] !== "?" ? text(body.labels[p.selected[index]][Number(english)],english) : "Étiquette " + (index + 1)) + '</button>' +
        '<button type="button" class="drag-handle" data-drag-label data-map-drag="' + index + '" aria-label="Déplacer l’étiquette ' + (index + 1) + '"' +
        (!p.selected[index] ? " disabled" : "") + '>⠿</button>' +
        '<button type="button" class="ghost" data-map-clear="' + index + '"' + (!side ? " disabled" : "") + '>Annuler</button></div>' +
        (side ? '<small class="placed-caption">Étiquette ' + (index + 1) + ' placée : ' + esc(side) + '</small>' : "") + '</div>';
    }).join("");
    const pins = placement.keys.map((key,index) => {
      const [,label,,x,y] = board.zones.find(([id]) => id === key);
      const marked = placement.targets.map((_,i) => p.placed[i] === key ? i + 1 : null).filter(Boolean);
      return '<button type="button" class="map-pin" data-zone="' + key + '" style="--x:' + (100*x/320) + '%;--y:' + (100*y/332) +
        '%" aria-label="Repère ' + (index + 1) + (marked.length ? ' · étiquette ' + marked.join(", ") : "") + '" aria-pressed="' +
        Boolean(marked.length) + '"' + (!ready ? " disabled" : "") + '>' + (index + 1) +
        (marked.length ? '<span>' + marked.join(",") + '</span>' : "") + '</button>';
    }).join("");
    return '<p class="field-note">' + esc(board.note) + '</p><p class="field-note">Touche une étiquette puis un repère, ou utilise la poignée ⠿.</p>' +
      '<div class="fact-grid">' + selection + '</div><div class="visual-board anatomy-map" aria-label="' + esc(board.title) +
      '"><svg viewBox="0 0 320 332" aria-hidden="true">' + board.image + '</svg>' + pins + '</div>' +
      '<div class="location-alternatives">' + body.special.map(([id,,name]) => '<button type="button" class="secondary" data-zone="' + id + '"' +
        (!ready ? " disabled" : "") + '>' + esc(name) + '</button>').join("") + '</div>' +
      '<button type="button" class="primary" data-action="check-practice"' + (ready && Object.keys(p.selected).length ? "" : " disabled") + '>Vérifier mes associations</button>';
  }
  function zoneName(item,key) {
    if (!item.placement || !key) return "";
    const mapped = item.placement.keys.indexOf(key);
    if (mapped >= 0) return "Repère " + (mapped + 1);
    return body.special.find(([id]) => id === key)?.[2] || "";
  }
  function zoneLabel(item,key) {
    return boards[item.placement.board].zones.find(([id]) => id === key)?.[2] ||
      body.special.find(([id]) => id === key)?.[2] || "Emplacement non sélectionné";
  }
  function correctedMap(item,state) {
    const board = boards[item.placement.board];
    const expected = item.placement.targets.map(({zone}) => zone);
    const pins = item.placement.keys.map((key,index) => {
      const placements = expected.flatMap((zone,i) => zone === key ? ["Étiquette " + (i + 1) + " attendue"] :
        state.placed[i] === key ? ["Ton étiquette " + (i + 1)] : []);
      if (!placements.length) return "";
      const [,label,,x,y] = board.zones.find(([id]) => id === key);
      return '<span class="map-pin' + (expected.includes(key) ? " right-pin" : "") + '" style="--x:' + (100*x/320) + '%;--y:' + (100*y/332) +
        '%" aria-label="Repère ' + (index + 1) + ' · ' + esc(label) + ' · ' + esc(placements.join(", ")) + '">' + (index + 1) + '</span>';
    }).join("");
    const legend = expected.map((zone,index) => {
      const actual = state.placed[index];
      return '<li>Étiquette ' + (index + 1) + ' attendue : ' + esc(zoneName(item,zone)) + ' · ' + esc(zoneLabel(item,zone)) +
        (actual && actual !== zone ? '. Ton choix : ' + esc(zoneName(item,actual)) + ' · ' + esc(zoneLabel(item,actual)) : '') + '</li>';
    }).join("");
    return '<details class="own-voice"><summary>Voir le schéma corrigé</summary><div class="visual-board anatomy-map" role="group" aria-label="' + esc(board.title) +
      '"><svg viewBox="0 0 320 332" aria-hidden="true">' + board.image + '</svg>' + pins + '</div><ul class="map-legend">' + legend + '</ul></details>';
  }
  function assess(item, session, value, learn) {
    if (!config(item)) return null;
    const state = session.practice;
    const mode = item.brief?.mode || "placement";
    const transcript = mode === "discover" || session.panels.includes("transcript");
    const actualHearing = state.heard + state.slow > 0 && (!item.brief?.relay || state.relay > 0);
    const guided = mode === "free-fr";
    const factsMode = ["units","relay","placement"].includes(mode);
    const heard = needsSound(item);
    const aid = transcript ? "explanation" : session.aid || (state.slow || state.heard > 1 || state.relay > 1 ? "hint" : null);
    const success = aid === "explanation" ? "explained" : aid === "hint" ? "hinted" : "autonomous";
    let interpretation = !factsMode ? language?.interpret(item,value) : undefined;
    const semantic = Boolean(item.semantic && value && interpretation?.facts);
    const facts = semantic ? [...interpretation.facts] : [];
    if (item.placement && value !== null) {
      for (const [index,target] of item.placement.targets.entries()) {
        const answer = state.selected[index];
        const zone = state.placed[index];
        const location = (key) => key?.replace(/^[lr]-/,"");
        const side = (key) => /^[lr]-/.test(key) ? key[0] : "";
        const title = "Symptôme " + (index + 1);
        const name = body.labels[target.symptom][0];
        facts.push({ label:title,expected:name,actual:body.labels[answer]?.[0],pass:answer === target.symptom,concept:"brief-symptom" });
        facts.push({ label:"Zone · " + name,expected:zoneLabel(item,target.zone),actual:zoneLabel(item,zone),
          pass:location(target.zone) === location(zone),concept:"brief-place" });
        if (side(target.zone)) facts.push({ label:"Côté · " + name,expected:side(target.zone) === "r" ? "Droit du patient" : "Gauche du patient",
          actual:side(zone) === "r" ? "Droit du patient" : side(zone) === "l" ? "Gauche du patient" : "",
          pass:side(target.zone) === side(zone),concept:"brief-side" });
        facts.push({ label:"Association · " + name,expected:zoneLabel(item,target.zone),actual:zoneLabel(item,zone),
          pass:answer === target.symptom && zone === target.zone,concept:"symptom-map" });
      }
    } else if (!semantic && item.brief && (factsMode || guided || mode === "free-en")) {
      for (const [index,unit] of item.brief.units.entries()) facts.push({
        label:unit.label,expected:unit.answer,actual:state.selected[index],
        pass:!factsMode || value === null ? null : state.selected[index] === unit.answer,concept:unit.concept
      });
    } else if (item.brief && ["fr","en","discover"].includes(mode) && value !== null) {
      facts.push({ label:"Sens du message",expected:item.answer,actual:value,pass:learn.evaluate(item,value,null) === "autonomous",english:item.brief.english,
        concept:item.brief.concept });
    }
    let outcome = interpretation ? language.outcome(interpretation,aid) : learn.evaluate(item,value,aid);
    if (value !== null && factsMode) outcome = facts.every(({pass}) => pass) ? success : facts.some(({pass}) => pass) ? "partial" : "incorrect";
    if (guided && !semantic && value !== null || heard && !actualHearing && !transcript) outcome = "compare";
    if (heard && transcript && ["incorrect","unknown","partial"].includes(outcome) ||
        state.failed && !actualHearing && ["incorrect","unknown","partial"].includes(outcome)) outcome = "compare";
    const attempted = value !== null && (factsMode || facts.some(({ pass }) => pass !== null)) &&
      !["uncertain","ambiguous"].includes(interpretation?.category);
    if (factsMode && language) {
      const missed = facts.find(({concept,pass}) => pass === false &&
        ["brief-side","brief-negative","brief-number","brief-unit","brief-certainty"].includes(concept));
      const codes = { "brief-side":"side","brief-negative":"negative","brief-number":"number","brief-unit":"unit","brief-certainty":"certainty" };
      interpretation = {
        category:({partial:"partial",incorrect:"wrong",compare:"uncertain",unknown:"empty"})[outcome] || "exact",
        confidence:outcome === "partial" ? "partial" : outcome === "compare" ? "uncertain" : "certain",
        code:missed ? codes[missed.concept] : null
      };
    }
    const history = {
      mode,normal:state.heard,slow:state.slow,relay:state.relay,transcript,failed:state.failed,
      hint:session.panels.includes("hint"),explanation:session.panels.includes("explanation"),
      rated:attempted && (!heard || actualHearing && !transcript),self:[...state.self],
      facts:facts.map(({ concept,pass,status }) => ({ concept,pass,...(status ? {status} : {}) }))
    };
    return { outcome, facts, history, interpretation, technical:heard && !actualHearing && state.failed };
  }
  function correction(item,session,learn) {
    const { outcome,value } = session.result;
    const assessment = assess(item,session,outcome === "unknown" || !value ? null : value,learn);
    const guided = item.brief?.mode === "free-fr" && (!item.semantic || outcome === "compare");
    const score = assessment.facts.filter(({pass}) => pass !== null);
    const passed = score.filter(({pass}) => pass).length;
    const compare = outcome === "compare";
    const success = ["autonomous","hinted","explained"].includes(outcome);
    const denominator = item.semantic ? assessment.facts.length : score.length;
    const caption = !value && !assessment.technical ? "Tu peux continuer" :
      denominator && !guided ? passed + " / " + denominator + " repères retrouvés" : guided ? "Compare les informations" : "Retour sur ta restitution";
    return '<section class="feedback ' + (success ? "good" : "learn") + '"><strong>' + esc(caption) + '</strong>' +
      (assessment.technical ? '<p>La voix n’était pas disponible. Cette étape ne mesure pas ton écoute.</p>' : session.panels.includes("transcript") || item.brief?.mode === "discover" ?
        '<p>Restitution avec le texte.</p>' : session.practice.slow ? '<p>Écoute ralentie.</p>' : session.practice.heard > 1 || session.practice.relay > 1 ? '<p>Restitution après plusieurs écoutes.</p>' : "") +
      (assessment.interpretation?.category === "contradiction" ? '<p>Un détail change le sens du message. Compare la formulation entendue au fait restitué.</p>' :
      guided ? '<p>Coche les faits que tu avais exprimés, même avec d’autres mots. C’est une auto-évaluation.</p>' :
      compare && item.open ? '<p>Compare ta formulation aux références. D’autres réponses peuvent convenir.</p>' : "") +
      (item.open && value ? '<p><strong>Ta restitution</strong> ' + text(value,item.brief.english) + '</p>' : "") +
      (assessment.facts.length ? '<ul class="fact-results">' + assessment.facts.map(({ label,expected,actual,pass,english,status },index) => '<li>' +
        (guided ? '<label><input type="checkbox" data-self="' + index + '"' + (session.practice.self.includes(index) ? " checked" : "") + '> ' : "") +
        '<strong>' + esc(label) + '</strong> ' + text(expected,english) +
        (guided ? '</label>' : pass === null && !status ? "" : '<small>' + (pass ? "Retrouvé" : status === "missing" ? "Non restitué" :
          status === "uncertain" ? "À préciser" : status === "contradiction" ? "Contradiction" + (actual ? " · Ta réponse : " + text(actual,english) : "") :
          "À reprendre" + (actual ? " · Ton choix : " + text(actual,english) : "")) + '</small>') + '</li>').join("") + '</ul>' : "") +
      (!item.placement && (item.open || !assessment.facts.length) ? '<p><strong>Référence</strong> ' +
        [item.answer,...item.alternatives].map((answer) => text(answer,item.brief.english)).join(" · ") + '</p>' : "") +
      (item.placement ? '<p>' + esc(boards[item.placement.board].note) + '</p>' + (score.length ? correctedMap(item,session.practice) : "") :
        '<p>' + window.FRE_IMMERSIVE.mixed(item.explanation) + '</p>') +
      (session.result.interpretation?.method === "alternate" && language?.details[session.result.interpretation?.code]?.[3] ?
        '<p>' + window.FRE_IMMERSIVE.mixed(language.details[session.result.interpretation.code][3]) + '</p>' : "") + '</section>';
  }
  function setFact(item, session, index, value) {
    const group = item.placement?.targets || item.brief?.units;
    if (!group?.[index] || value && value !== "?" && !group[index].options.includes(value)) return false;
    if (value) session.practice.selected[index] = value;
    else delete session.practice.selected[index];
    return true;
  }
  window.FRE_PRACTICE = { config,initial,sanitize,needsSound,listenReady,targets,markup,assess,correction,setFact };
}());
