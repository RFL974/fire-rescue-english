(function () {
  "use strict";
  const content = window.FRE_CONTENT;
  const learn = window.FRE_LEARNING;
  const progressModel = window.FRE_PROGRESS;
  const audio = window.FRE_AUDIO;
  const store = progressModel.createStore(() => localStorage);
  const view = document.getElementById("view");
  const toast = document.getElementById("toast");
  const skills = new Map(content.concepts.map((item) => [item.id,item]));
  const worlds = new Map(content.universes.map((item) => [item.id,item]));
  const outcomeLabels = {
    autonomous:"Réussite autonome", hinted:"Réussite avec indice", explained:"Réussite après explication",
    incorrect:"Un point à retravailler", unknown:"Tu peux continuer", compare:"Compare avec les formulations de référence"
  };
  let session = null;
  let lastActive = Date.now();
  let routeName = "home";
  let replacement = null;
  let toastTimer;
  const data = () => store.data;
  const current = () => learn.bank.get(session.ids[session.index]);
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (char) =>
    ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
  const button = (label, action, css = "secondary") => '<button class="' + css + '" type="button" data-action="' + action + '">' + label + "</button>";
  const time = (seconds) => seconds < 60 ? "moins d’une minute" : Math.floor(seconds / 60) + " min";

  function say(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("show");
    toastTimer = setTimeout(() => toast.classList.remove("show"), 4200);
  }
  function header() {
    document.getElementById("xp-value").textContent = data().xp;
    document.getElementById("level-value").textContent = Math.floor(data().xp / 200) + 1;
    document.getElementById("storage-alert").textContent = store.notice;
  }
  function render(name, html, { focus = true } = {}) {
    routeName = name;
    view.innerHTML = html;
    document.querySelectorAll(".bottom-nav [data-route]").forEach((item) => {
      const active = item.dataset.route === name;
      item.classList.toggle("active", active);
      if (active) item.setAttribute("aria-current","page");
      else item.removeAttribute("aria-current");
    });
    document.getElementById("app").dataset.screen = name;
    if (focus) {
      window.scrollTo(0,0);
      view.focus({ preventScroll:true });
    }
    header();
  }
  function save() {
    store.save();
    header();
  }
  function tick() {
    if (!session) return;
    progressModel.activeTime(data(),session,lastActive);
    lastActive = Date.now();
  }
  function pause() {
    if (!session) return;
    tick();
    data().resumeOnLaunch = null;
    save();
    session = null;
  }
  function resume(saved) {
    session = saved;
    lastActive = Date.now();
    data().resumeOnLaunch = saved.kind === "diagnostic" ? "diagnostic" : "mission";
    save();
    exercise();
  }
  function trust(first) {
    render(first ? "welcome" : "settings",
      '<section class="hero welcome-card"><p class="eyebrow">Le contrat de confiance</p><h1>Bienvenue dans Fire Rescue English.</h1>' +
      '<p class="lead">Ici, tu n’as rien à prouver. Au fil de ta carrière, tu as déjà acquis de nombreuses compétences. L’anglais en est une nouvelle à développer.</p>' +
      '<ul class="principles"><li>L’erreur est le moteur de la réussite.</li><li>La diversité est le moteur de l’engagement.</li><li>La compréhension est le moteur de l’autonomie.</li></ul>' +
      '<p>Tu vas te tromper, parfois plusieurs fois sur la même notion. C’est normal. Chaque erreur nous aide à adapter ton apprentissage.</p>' +
      '<p>Il n’y a ni classement, ni comparaison, ni sanction. Tu peux demander de l’aide autant de fois que nécessaire. Si une explication ne te convient pas, on essaiera autrement.</p>' +
      '<p>Tu peux avancer un peu chaque jour. L’application t’aide à progresser et à développer ta confiance, sans garantie de réussite au concours.</p>' +
      '<p><strong>Cherche à progresser par rapport à hier, à ton rythme.</strong></p>' +
      button(first ? "Je suis prêt à commencer" : "Retour aux réglages",first ? "welcome" : "settings","primary") + "</section>");
  }
  function home(focus = true) {
    const p = data();
    const checkpoint = p.diagnostic.checkpoint;
    const count = Object.keys(p.completed).length;
    render("home",
      '<section class="hero"><p class="eyebrow">Entraînement linguistique · 5 à 15 min</p><h1>L’anglais, mission après mission.</h1>' +
      '<p class="lead">Entraîne-toi dans des situations familières et suis tes progrès à ton rythme.</p><div class="hero-actions">' +
      (p.active ? button("Reprendre ma mission","resume","primary") : button("Lancer ma mission du jour","daily","primary")) +
      button("Commencer en 3 étapes","short") + '</div></section>' +
      (!p.diagnostic.done ? '<section class="settings-card"><h2>Première prise de service</h2><p>Intègre l’équipe et découvre ton point de départ en 30 situations, à répartir sur plusieurs visites. Tu peux aussi commencer par une autre mission.</p>' +
        button(checkpoint ? "Reprendre la prise de service · " + (checkpoint.index + 1) + "/30" : "Commencer la prise de service","diagnostic") + "</section>" :
        '<section class="settings-card"><h2>Première prise de service</h2><p>Ton parcours s’appuie sur tes réponses et continue de s’adapter.</p>' + button("Consulter mon point de départ","diagnostic-summary") + "</section>") +
      '<div class="stats-strip"><div class="stat"><strong>' + count + '</strong><span>situations pratiquées</span></div><div class="stat"><strong>' + p.xp +
      '</strong><span>points XP</span></div><div class="stat"><strong>' + p.sessions.filter((entry) => entry.kind !== "diagnostic").length + '</strong><span>missions terminées</span></div></div>' +
      '<div class="button-row">' + button("Réviser mes points fragiles","review") + button("Défi facultatif","challenge","ghost") + '</div>' +
      '<p class="app-note">Entraînement linguistique indépendant. Les scènes sont fictives et ne constituent ni une formation SSLIA ni des annales du concours ADP.</p>',{ focus });
  }
  function showMissions(worldId) {
    const world = worlds.get(worldId);
    const episodes = content.episodes.filter((item) => !world || item.universe === worldId);
    const exercises = world ? content.original.filter((item) => item.universe === worldId) : [];
    render("missions", '<h1>' + (world ? safe(world.name) : "Missions") + '</h1><p>' + (world ? safe(world.description) : "Choisis un épisode ou une situation à la carte.") + '</p>' +
      (world ? button("Tous les univers","missions","ghost") : '<div class="universe-grid">' + content.universes.map((item) =>
        '<button class="universe-card" style="--accent:' + item.color + '" data-world="' + item.id + '" type="button"><span class="universe-icon" aria-hidden="true">' +
        item.icon + '</span><span><strong>' + safe(item.name) + '</strong><small>' + safe(item.description) + '</small></span></button>').join("") + '</div>') +
      '<h2 class="spaced-heading">Épisodes scénarisés</h2><div class="mission-list">' + episodes.map((item) =>
        '<button class="mission-row compact-row" data-episode="' + item.id + '" type="button"><span><strong>' + safe(item.title) + '</strong><small>' +
        safe(item.description) + '</small></span><span class="mission-xp">' + item.ids.length + ' étapes</span></button>').join("") + "</div>" +
      (world ? '<h2 class="spaced-heading">Choisir une situation de départ</h2><p>Chaque choix ouvre une mission de dix étapes dans cet univers.</p><div class="mission-list">' + exercises.map((item) =>
        '<button class="mission-row compact-row" data-start="' + item.id + '" type="button"><span><strong>' + safe(item.title) + '</strong><small>' +
        safe(content.mechanics[item.type]) + '</small></span><span class="mission-xp">' + (data().seen.includes(item.id) ? "Déjà vue" : "À découvrir") + '</span></button>').join("") + "</div>" :
        '<section class="settings-card"><h2>' + content.futureUniverse.name + '</h2><p>Les exercices dédiés et les examens blancs seront proposés quand les modalités officielles seront confirmées.</p></section>') +
      '<div class="button-row">' + button("Ouvrir le lexique","lexicon") + "</div>");
  }
  function start(kind, title, ids, confirmed = false) {
    if (kind === "diagnostic" ? !ids.length : ids.length !== 10) {
      say("La mission n’a pas pu être préparée. Essaie un autre univers.");
      return;
    }
    if (!confirmed && kind !== "diagnostic" && data().active) {
      replacement = { kind,title,ids };
      render("mission",'<section class="exercise-card"><h1>Une mission est en cours</h1><p>Tu peux reprendre cette mission ou commencer une autre session. Les réponses déjà enregistrées restent dans ton bilan.</p><div class="button-row">' +
        button("Reprendre ma mission","resume","primary") + button("Commencer une nouvelle session","replace","ghost") + "</div></section>");
      return;
    }
    session = { kind,title,ids:[...ids],index:0,answers:[],startedAt:new Date().toISOString(),seconds:0 };
    if (kind === "diagnostic") data().diagnostic.checkpoint = session;
    else data().active = session;
    prepare();
  }
  function prepare() {
    const item = current();
    session.order = learn.shuffle(item.choices.map((_,i) => i));
    session.words = [];
    session.draft = "";
    session.pair = "";
    session.aid = null;
    session.panels = [];
    session.result = null;
    data().resumeOnLaunch = session.kind === "diagnostic" ? "diagnostic" : "mission";
    if (!data().seen.includes(item.id)) data().seen.push(item.id);
    data().presented.push(item.id);
    data().presented = data().presented.slice(-240);
    lastActive = Date.now();
    save();
    exercise();
  }
  function startSelected(kind) {
    const options = { audio:audio.available, reviewOnly:kind === "review", challenge:kind === "challenge" };
    const config = { daily:"Mission du jour", short:"Mission du jour · en plusieurs temps", review:"Révisions ciblées", challenge:"Défi facultatif" }[kind];
    const ids = learn.select(data(),10,options).map((item) => item.id);
    if (kind === "review" && !ids.length) {
      render("missions",'<section class="empty-state"><h1>Révisions ciblées</h1><p>Aucune révision n’est prévue pour le moment.</p>' + button("Lancer la mission du jour","daily","primary") + '</section>');
      return;
    }
    start(kind,config,ids);
  }
  function startDiagnostic() {
    if (data().diagnostic.done) { diagnosticSummary(); return; }
    if (data().diagnostic.checkpoint) resume(data().diagnostic.checkpoint);
    else start("diagnostic","Première prise de service",[learn.diagnosticNext(0,[])]);
  }
  function diagnosticSummary() {
    const result = data().diagnostic.result;
    const strengths = [...new Set(result.filter((row) => row.outcome === "autonomous").map((row) => skills.get(learn.bank.get(row.id).concept).label))];
    const support = [...new Set(result.filter((row) => row.outcome !== "autonomous").map((row) => skills.get(learn.bank.get(row.id).concept).label))];
    render("progress", '<p class="eyebrow">Bilan de départ</p><h1>Première prise de service</h1><section class="settings-card"><h2>Compétences déjà mobilisées seul</h2><p>' +
      safe(strengths.join(" · ") || "Ce premier parcours a surtout permis de repérer des situations à reprendre.") + '</p></section><section class="settings-card"><h2>À travailler ou à vérifier</h2><p>' +
      safe(support.join(" · ") || "Le parcours va maintenant varier les contextes pour confirmer les premiers repères.") +
      '</p></section><section class="settings-card"><h2>Ton prochain entraînement</h2><p>La mission du jour alterne nouveautés, reprises et consolidations. Les acquis se confirmeront au fil des séances.</p>' +
      button("Lancer ma mission du jour","daily","primary") + '</section>');
  }
  function exercise() {
    const item = current();
    const diagnostic = session.kind === "diagnostic";
    const count = diagnostic ? content.slots.length : session.ids.length;
    const stage = diagnostic ? ["Arrivée et présentation","Organisation de la garde","En route vers l’aéroport","Échanges avec l’équipe","Compte rendu","Fin de prise de service"][Math.floor(session.index / 5)] : worlds.get(item.universe).name;
    render("mission", '<section class="mission-shell"><div class="mission-meta"><span>' + safe(session.title) +
      '</span><span aria-label="Étape ' + (session.index + 1) + ' sur ' + count + '">' + (session.index + 1) + "/" + count +
      '</span></div><progress class="step-meter" max="' + count + '" value="' + (session.index + 1) + '" aria-label="Avancement"></progress>' +
      '<article class="exercise-card"><p class="eyebrow">' + safe(stage) + ' · ' + safe(content.mechanics[item.type]) + '</p><h1>' + safe(item.title) +
      '</h1><div class="situation">' + safe(item.situation) + '</div><p class="question" id="question">' + safe(item.prompt) +
      '</p><div id="interaction">' + interaction(item) + '</div><div id="aid-zone">' + helpMarkup(item) + '</div>' +
      '<div id="feedback-zone" aria-live="polite">' + feedback(item) + '</div></article>' +
      '<div class="button-row">' + button("Mettre en pause","pause","ghost") + '</div></section>');
  }
  function interaction(item) {
    const disabled = session.result ? " disabled" : "";
    if (item.type === "build") {
      return '<div id="sentence-zone" class="sentence-zone" aria-label="Phrase construite">' + words(item) + '</div><div id="word-bank" class="word-bank">' +
        session.order.map((index) => '<button class="word-chip" type="button" data-word="' + index + '"' +
          (session.result || session.words.includes(index) ? ' aria-disabled="true"' : "") + ">" + safe(item.choices[index]) + '</button>').join("") +
        '</div><div class="button-row"><button class="primary" type="button" data-action="check-build"' + (session.words.length ? disabled : " disabled") +
        '>Valider la phrase</button>' + (!session.result ? button("Recommencer","clear-build","ghost") : "") + '</div>';
    }
    const audioOptions = content.audioTypes.includes(item.type) ? '<div class="audio-controls">' +
      button("Écouter","speak") + button("Écouter au ralenti","slow","ghost") + '</div>' : "";
    if (content.written.includes(item.type)) {
      return audioOptions + '<form id="answer-form"><label for="draft">Ta réponse</label><textarea rows="2" maxlength="320" id="draft" autocomplete="off" autocapitalize="off" spellcheck="false"' +
        disabled + '>' + safe(session.draft) + '</textarea><button class="primary" type="submit"' + disabled + '>Valider ma réponse</button></form>';
    }
    const pairing = item.type === "match";
    return audioOptions + '<div class="answers">' + session.order.map((index) => {
      const value = item.choices[index];
      const wasChosen = session.result?.value === value;
      const corrected = session.result && item.answer === value;
      const classes = corrected ? " correct" : wasChosen ? " incorrect" : session.pair === value ? " selected" : "";
      return '<button class="choice' + classes + '" type="button" data-' + (pairing ? "pair" : "answer") + '="' + safe(value) + '"' +
        (pairing ? ' aria-pressed="' + (session.pair === value) + '"' : "") + disabled + '>' + safe(value) +
        (corrected ? ' <span class="answer-state">Référence</span>' : wasChosen ? ' <span class="answer-state">Ton choix</span>' : "") + '</button>';
    }).join("") + '</div>' + (pairing ? '<div class="button-row"><button class="primary" type="button" data-action="check-pair"' +
      (!session.pair ? " disabled" : disabled) + '>Valider l’association</button></div>' : "");
  }
  function words(item) {
    return session.words.map((index,i) => '<button class="word-chip" type="button" data-remove="' + i + '"' +
      (session.result ? " disabled" : "") + ' aria-label="Retirer ' + safe(item.choices[index]) + '">' + safe(item.choices[index]) + "</button>").join("");
  }
  function updateWords() {
    document.getElementById("sentence-zone").innerHTML = words(current());
    document.querySelectorAll("[data-word]").forEach((node) => {
      if (session.words.includes(Number(node.dataset.word))) node.setAttribute("aria-disabled","true");
      else node.removeAttribute("aria-disabled");
    });
    view.querySelector('[data-action="check-build"]').disabled = !session.words.length;
    tick();
    save();
  }
  function hint(item) {
    if (content.audioTypes.includes(item.type)) return "Réécoute au ralenti et cherche uniquement le mot, le lieu ou le nombre demandé.";
    if (item.type === "build") return "Repère la personne ou la chose dont on parle, puis le verbe ou l’auxiliaire qui lance la phrase.";
    return content.guides[item.concept]?.[0] || skills.get(item.concept).logic;
  }
  function helpMarkup(item) {
    if (session.result) return "";
    const guide = content.guides[item.concept];
    const alternate = data().concepts[item.concept].wrong + data().concepts[item.concept].unknown >= 2;
    const explanation = content.audioTypes.includes(item.type) ? content.guides.listening[1] :
      (alternate && guide ? guide[1] : item.explanation);
    return '<div class="help-actions">' +
      button("Un indice","hint","ghost") + button("Une explication","explanation","ghost") +
      button("Je ne sais pas","unknown","ghost") + '</div>' +
      (session.panels.includes("hint") ? '<p class="help-panel"><strong>Indice.</strong> ' + safe(hint(item)) + '</p>' : "") +
      (session.panels.includes("explanation") ? '<p class="help-panel"><strong>' + (alternate ? "Un autre angle." : "Point de repère.") + '</strong> ' +
        safe(explanation) + '</p>' : "") +
      (session.panels.includes("transcript") ? '<p class="help-panel"><strong>Entraînement avec transcription.</strong> La voix n’est pas disponible ici. Cette étape sera comptée avec aide si tu la réussis. <span lang="en">' + safe(item.audio) + '</span></p>' : "");
  }
  function showHelp(kind) {
    if (!session || session.result) return;
    if (!session.panels.includes(kind)) session.panels.push(kind);
    if (session.aid !== "explanation") session.aid = kind === "hint" ? "hint" : "explanation";
    tick();
    save();
    document.getElementById("aid-zone").innerHTML = helpMarkup(current());
  }
  function feedback(item) {
    if (!session.result) return "";
    const { outcome,value } = session.result;
    const success = ["autonomous","hinted","explained"].includes(outcome);
    const guide = content.guides[item.concept];
    const anotherAngle = guide && !success && data().concepts[item.concept].wrong + data().concepts[item.concept].unknown >= 2;
    const reference = [item.answer, ...item.alternatives].map(safe).join(" · ");
    const audioReview = content.audioTypes.includes(item.type) ? '<p><strong>Transcription</strong> <span lang="en">' + safe(item.audio) + '</span></p>' : "";
    return '<div class="feedback ' + (success ? "good" : "learn") + '"><strong>' + outcomeLabels[outcome] + '</strong>' +
      (outcome === "compare" ? '<p>Ta formulation ne figure pas parmi les références. Elle peut être valable. Compare le sens et la construction.</p>' : "") +
      (!success && value ? '<p>Ta réponse : ' + safe(value) + '</p>' : "") +
      '<p>' + safe(item.explanation) + '</p><p><strong>Référence</strong> ' + reference + '</p>' + audioReview +
      (anotherAngle ? '<p><strong>Un autre angle</strong> ' + safe(guide[1]) + '</p>' : "") + '</div>' +
      '<div class="button-row">' + button(session.index + 1 === (session.kind === "diagnostic" ? content.slots.length : session.ids.length) ? "Terminer" : "Continuer","next","primary") +
      (session.kind === "short" && session.index === 2 ? button("Faire une pause ici","pause","ghost") : "") + '</div>';
  }
  function answer(value) {
    if (!session || session.result || (value !== null && !value.trim())) return;
    const item = current();
    tick();
    progressModel.record(data(),session,value);
    save();
    document.getElementById("interaction").innerHTML = interaction(item);
    document.getElementById("aid-zone").innerHTML = "";
    const zone = document.getElementById("feedback-zone");
    zone.innerHTML = feedback(item);
    zone.querySelector("button").focus();
  }
  function advance() {
    if (!session?.result) return;
    tick();
    if (session.kind === "diagnostic") {
      const id = learn.diagnosticNext(session.index + 1,session.answers);
      if (id) session.ids.push(id);
    }
    if (session.index + 1 < session.ids.length) {
      session.index += 1;
      prepare();
      return;
    }
    const completed = session;
    progressModel.finish(data(),completed);
    save();
    session = null;
    if (completed.kind === "diagnostic") diagnosticSummary();
    else render("mission", '<section class="exercise-card"><p class="eyebrow">Entraînement terminé</p><h1>' + safe(completed.title) +
      '</h1><p>' + completed.answers.filter((entry) => entry.outcome === "autonomous").length +
      ' réussites autonomes sur ' + completed.answers.length + ' situations. Les compétences à revoir alimentent les prochaines missions.</p><div class="button-row">' +
      button("Retour à l’accueil","home","primary") + button("Voir ma progression","progress") + '</div></section>');
  }

  function progressScreen() {
    const p = data();
    const owned = Object.keys(p.distinctions);
    const autonomous = p.history.filter((entry) => entry.outcome === "autonomous").length;
    const assisted = p.history.filter((entry) => ["hinted","explained"].includes(entry.outcome)).length;
    const recent = p.sessions.filter((entry) => entry.kind !== "diagnostic");
    const now = new Date();
    now.setDate(now.getDate() - 6);
    const thisWeek = p.trainingDays.filter((date) => date >= learn.day(now)).length;
    const mastered = content.concepts.filter((item) => p.concepts[item.id].status === "mastered" && !p.concepts[item.id].legacy).length;
    const reviews = content.concepts.filter((item) => {
      const skill = p.concepts[item.id];
      return skill.status === "review" || (skill.nextReview && skill.nextReview <= learn.day());
    });
    render("progress", '<h1>Ma progression</h1><div class="stats-strip"><div class="stat"><strong>' + recent.length +
      '</strong><span>missions terminées</span></div><div class="stat"><strong>' + (p.seconds ? safe(time(p.seconds)) : "0 min") +
      '</strong><span>temps actif estimé</span></div><div class="stat"><strong>' + mastered + '</strong><span>acquis confirmés</span></div></div>' +
      '<section class="settings-card"><h2>Mes objectifs</h2><p>' + thisWeek + ' jour(s) d’entraînement sur les 7 derniers jours · objectif personnel ' +
      p.prefs.weeklyGoal + '. ' + reviews.length + ' notion(s) à revoir.</p><p>Sur les réponses enregistrées dans cette version : ' + autonomous +
      ' autonomes, ' + assisted + ' assistées.</p><div class="button-row">' + button("Partager mon bilan","share","primary") +
      button("Réviser","review") + '</div></section>' +
      '<h2 class="spaced-heading">Qualifications virtuelles</h2><div class="mastery-grid">' + Object.entries(learn.distinctions).map(([id,[label,criteria]]) =>
        '<article class="mastery-row"><strong>' + label + '</strong><p>' + criteria + '</p><span class="status-badge ' +
        (owned.includes(id) ? "status-mastered" : "status-unseen") + '">' + (owned.includes(id) ? "Obtenue · " + p.distinctions[id] : "À découvrir") +
        '</span></article>').join("") + '</div><h2 class="spaced-heading">Mes compétences</h2><div class="mastery-grid">' +
      content.concepts.map(({ id,label }) => {
        const skill = p.concepts[id];
        const signals = Object.entries(skill.signals).filter(([,n]) => n >= 2).map(([signal]) => learn.signals[signal]);
        const goal = skill.nextReview ? 'Révision prévue le ' + skill.nextReview : '';
        return '<article class="mastery-row"><div class="mastery-top"><strong>' + safe(label) + '</strong><span class="status-badge status-' + skill.status + '">' +
          (skill.legacy ? "Acquis antérieur · à confirmer" : learn.labels[skill.status]) + '</span></div>' +
          (goal ? '<small>' + safe(goal) + '</small>' : "") + (signals.length ? '<small>' + safe(signals.join(" · ")) + '</small>' : "") + '</article>';
      }).join("") + '</div><h2 class="spaced-heading">Historique récent</h2>' + (p.sessions.length ? '<ul class="session-log">' +
      [...p.sessions].reverse().slice(0,10).map((row) => '<li><strong>' + safe(row.title) + '</strong><small>' + row.day + " · " +
        row.autonomous + ' autonomes · ' + row.assisted + ' assistées</small></li>').join("") + '</ul>' :
      '<p>Les missions terminées apparaîtront ici.</p>'));
  }
  function settings() {
    const voices = audio.voices();
    const voice = data().prefs.voice;
    render("settings", '<h1>Réglages</h1><section class="settings-card"><h2>Apprentissage</h2><label for="weekly-goal">Mon objectif sur 7 jours</label>' +
      '<select id="weekly-goal">' + [1,3,5].map((n) => '<option value="' + n + '"' + (n === data().prefs.weeklyGoal ? " selected" : "") +
        '>' + n + ' jour' + (n > 1 ? "s" : "") + '</option>').join("") + '</select><div class="button-row">' + button("Relire le contrat de confiance","trust") +
      '</div></section><section class="settings-card"><h2>Voix anglaise</h2><p>Le navigateur fournit les voix. Sans voix locale, l’écoute peut nécessiter une connexion.</p>' +
      '<label for="voice">Voix</label><select id="voice"><option value="">Automatique</option>' +
      voices.map((option) => '<option value="' + safe(option.voiceURI) + '"' + (option.voiceURI === voice ? " selected" : "") + '>' +
      safe(option.name + " (" + option.lang + ")") + '</option>').join("") + '</select>' +
      '<div class="button-row">' + button("Tester la voix","test-voice") + '</div></section><section class="settings-card"><h2>Sauvegarde locale</h2>' +
      '<p>Exporte tes acquis pour les conserver ou les restaurer sur un autre appareil. L’import demande une confirmation avant de remplacer la progression locale.</p>' +
      '<div class="button-row">' + button("Exporter la sauvegarde","export") + '</div><label class="spaced-heading" for="import-file">Importer une sauvegarde JSON</label>' +
      '<input id="import-file" type="file" accept="application/json,.json"></section><section class="settings-card"><h2>Installation et hors ligne</h2>' +
      '<p>Depuis Safari sur iPhone, ouvre Partager puis Sur l’écran d’accueil. Sur Android, utilise le menu de Chrome. Après mise en cache, les exercices écrits restent accessibles hors ligne.</p>' +
      '<p class="app-note">Version <span id="app-version">2.0.0</span></p></section>');
  }
  function lexicon() {
    render("missions", '<h1>Lexique</h1><p>' + content.lexicon.length + ' mots et expressions en contexte. Tu peux écouter leur prononciation.</p>' +
      content.universes.map((world) => '<details class="settings-card"><summary>' + safe(world.name) + '</summary><ul class="lexicon-list">' +
        content.lexicon.filter((item) => item.universe === world.id).map((item) => '<li><span><strong lang="en">' + safe(item.en) +
          '</strong><small>' + safe(item.fr) + '</small></span><button class="ghost" type="button" data-read="' + safe(item.en) +
          '" aria-label="Écouter ' + safe(item.en) + '">Écouter</button></li>').join("") + '</ul></details>').join(""));
  }
  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text],{ type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url),2000);
  }
  function exportFile() {
    const report = { application:"Fire Rescue English",schemaVersion:progressModel.schema,exportedAt:new Date().toISOString(),progress:data() };
    download("fire-rescue-english-" + learn.day() + ".json",JSON.stringify(report,null,2),"application/json");
    say("Sauvegarde exportée.");
  }
  async function importFile(file) {
    if (!file) return;
    try {
      if (file.size > 2000000) throw new Error("file too large");
      const next = progressModel.parseBackup(await file.text());
      if (!window.confirm("Remplacer la progression de cet appareil par cette sauvegarde ?")) return;
      session = null;
      store.replace(next);
      settings();
      say(store.notice ? "Sauvegarde ouverte pour cette session." : "Progression restaurée.");
    } catch { say("Ce fichier n’est pas une sauvegarde Fire Rescue English valide."); }
  }
  function reportText() {
    const p = data();
    const statuses = ["mastered","building","review"].map((status) => learn.labels[status] + " : " +
      (content.concepts.filter(({ id }) => p.concepts[id].status === status && !p.concepts[id].legacy).map((item) => item.label).join(", ") || "aucune"));
    const difficulties = content.concepts.flatMap(({ id,label }) => Object.entries(p.concepts[id].signals).filter(([,count]) => count >= 2)
      .map(([signal,count]) => label + " — " + learn.signals[signal] + " (" + count + ")"));
    const due = content.concepts.filter(({ id }) => p.concepts[id].nextReview)
      .sort((a,b) => p.concepts[a.id].nextReview.localeCompare(p.concepts[b.id].nextReview)).slice(0,5)
      .map(({ id,label }) => label + " (" + p.concepts[id].nextReview + ")");
    return ["Fire Rescue English — bilan pédagogique",learn.day(), "XP : " + p.xp + " · Temps actif estimé : " + (p.seconds ? time(p.seconds) : "0 min"),
      "Missions terminées : " + p.sessions.filter((entry) => entry.kind !== "diagnostic").length + " · Situations pratiquées : " + Object.keys(p.completed).length,
      "Réponses autonomes : " + p.history.filter((entry) => entry.outcome === "autonomous").length,
      "Réponses assistées : " + p.history.filter((entry) => ["hinted","explained"].includes(entry.outcome)).length,
      ...statuses, "Difficultés récurrentes : " + (difficulties.join(" ; ") || "aucune détectée"),
      "Prochaines révisions : " + (due.join(", ") || "aucune programmée"),
      "Dernières missions : " + p.sessions.slice(-5).map((entry) => entry.day + " " + entry.title + " (" + entry.autonomous + " autonomes)").join(" ; ")
    ].join("\n");
  }
  async function share() {
    const text = reportText();
    if (navigator.share) {
      try { await navigator.share({ title:"Mon bilan Fire Rescue English",text }); return; }
      catch (error) { if (error.name === "AbortError") return; }
    }
    render("progress", '<h1>Partager mon bilan</h1><p>Tu choisis qui reçoit ce bilan.</p><label for="report">Aperçu du bilan</label>' +
      '<textarea readonly id="report" rows="12">' + safe(text) + '</textarea><div class="button-row">' +
      button("Copier","copy","primary") + button("Télécharger","report-file") + button("Retour","progress","ghost") + '</div>');
  }
  function play(text, slow = false, inExercise = false) {
    audio.speak(text,{ slow,preference:data().prefs.voice,unavailable() {
      if (inExercise && session) {
        if (session.result) say("Voix indisponible. La transcription est affichée dans la correction.");
        else showHelp("transcript");
      } else say("Voix anglaise indisponible sur cet appareil.");
    } });
  }
  function route(name) {
    pause();
    if (name === "home") home();
    else if (name === "missions") showMissions();
    else if (name === "progress") progressScreen();
    else if (name === "settings") settings();
  }
  function action(name) {
    if (["home","missions","progress","settings"].includes(name)) { route(name); return; }
    if (["short","daily","review","challenge"].includes(name)) { pause(); startSelected(name); return; }
    switch (name) {
      case "welcome": data().prefs.welcomed = true; save(); home(); break;
      case "trust": trust(false); break;
      case "diagnostic": pause(); startDiagnostic(); break;
      case "diagnostic-summary": diagnosticSummary(); break;
      case "resume": if (data().active) resume(data().active); break;
      case "replace": if (replacement) { start(replacement.kind,replacement.title,replacement.ids,true); replacement = null; } break;
      case "pause": pause(); home(); break;
      case "hint": case "explanation": showHelp(name); break;
      case "unknown": answer(null); break;
      case "check-pair": if (session?.pair) answer(session.pair); break;
      case "check-build": if (session?.words.length) answer(session.words.map((index) => current().choices[index]).join(" ")); break;
      case "clear-build": if (session && !session.result) { session.words = []; updateWords(); } break;
      case "next": advance(); break;
      case "speak": case "slow": if (session) play(current().audio,name === "slow",true); break;
      case "test-voice": play("Fire Rescue English. Welcome to your first shift."); break;
      case "lexicon": lexicon(); break;
      case "export": exportFile(); break;
      case "share": void share(); break;
      case "copy":
        if (navigator.clipboard) navigator.clipboard.writeText(reportText()).then(() => say("Bilan copié.")).catch(() => say("Sélectionne le texte pour le copier ou télécharge le bilan."));
        else say("Sélectionne le texte pour le copier ou télécharge le bilan.");
        break;
      case "report-file": download("bilan-fire-rescue-" + learn.day() + ".txt",reportText(),"text/plain;charset=utf-8"); break;
    }
  }
  document.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target || target.disabled || target.getAttribute("aria-disabled") === "true") return;
    const item = target.dataset;
    if (item.route) { if (data().prefs.welcomed) route(item.route); }
    else if (item.action) action(item.action);
    else if (item.world) showMissions(item.world);
    else if (item.episode) {
      const episode = content.episodes.find(({ id }) => id === item.episode);
      start("episode",episode.title,episode.ids);
    } else if (item.start) {
      const first = learn.bank.get(item.start);
      const followup = learn.select(data(),9,{ universe:first.universe, exclude:[first.id],audio:audio.available });
      start("single",worlds.get(first.universe).name + " · " + first.title,[first.id,...followup.map((entry) => entry.id)]);
    }
    else if (item.read) play(item.read);
    else if (session && !session.result) {
      if (item.answer !== undefined) answer(item.answer);
      else if (item.pair !== undefined) {
        session.pair = item.pair;
        tick();
        save();
        document.querySelectorAll("[data-pair]").forEach((node) => {
          node.setAttribute("aria-pressed",String(node.dataset.pair === item.pair));
          node.classList.toggle("selected",node.dataset.pair === item.pair);
        });
        view.querySelector('[data-action="check-pair"]').disabled = false;
      } else if (item.word !== undefined) { session.words.push(Number(item.word)); updateWords(); }
      else if (item.remove !== undefined) {
        const [index] = session.words.splice(Number(item.remove),1);
        updateWords();
        view.querySelector('[data-word="' + index + '"]')?.focus();
      }
    }
  });
  document.addEventListener("submit",(event) => {
    if (event.target.id !== "answer-form") return;
    event.preventDefault();
    answer(session.draft);
  });
  document.addEventListener("input",(event) => {
    if (event.target.id === "draft" && session && !session.result) {
      session.draft = event.target.value.slice(0,320);
      tick();
      save();
    }
  });
  document.addEventListener("change",(event) => {
    const { id,value,files } = event.target;
    if (id === "import-file") { void importFile(files[0]); event.target.value = ""; }
    else if (id === "weekly-goal") { data().prefs.weeklyGoal = Number(value); save(); }
    else if (id === "voice") { data().prefs.voice = value; save(); }
  });
  document.addEventListener("visibilitychange",() => {
    if (document.hidden && session) { tick(); save(); }
    else lastActive = Date.now();
  });
  window.addEventListener("pagehide",() => { if (session && !document.hidden) { tick(); save(); } });
  window.addEventListener("pageshow",() => { lastActive = Date.now(); });
  window.speechSynthesis?.addEventListener("voiceschanged",() => {
    const select = routeName === "settings" && document.getElementById("voice");
    if (!select) return;
    const voices = audio.voices();
    for (const voice of voices) {
      if ([...select.options].some((option) => option.value === voice.voiceURI)) continue;
      const option = document.createElement("option");
      option.value = voice.voiceURI;
      option.textContent = voice.name + " (" + voice.lang + ")";
      option.selected = option.value === data().prefs.voice;
      select.append(option);
    }
  });
  if (!data().prefs.welcomed) trust(true);
  else if (data().resumeOnLaunch === "diagnostic") resume(data().diagnostic.checkpoint);
  else if (data().resumeOnLaunch === "mission") resume(data().active);
  else home(false);
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load",() => navigator.serviceWorker.register("sw.js",{ updateViaCache:"none" }).catch(() => {}));
  }
}());
