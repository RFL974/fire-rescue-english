(function () {
  "use strict";
  const content = window.FRE_CONTENT;
  const learn = window.FRE_LEARNING;
  const progressModel = window.FRE_PROGRESS;
  const audio = window.FRE_AUDIO;
  const field = window.FRE_FIELD;
  const immersive = window.FRE_IMMERSIVE;
  const practice = window.FRE_PRACTICE;
  const listening = window.FRE_LISTENING;
  const language = window.FRE_LANGUAGE;
  const revision = window.FRE_REVIEW;
  const store = progressModel.createStore(() => localStorage);
  const view = document.getElementById("view");
  const toast = document.getElementById("toast");
  const skills = new Map(content.concepts.map((item) => [item.id,item]));
  const worlds = new Map(content.universes.map((item) => [item.id,item]));
  const outcomeLabels = {
    autonomous:"Réussite autonome", hinted:"Réussite avec indice", explained:"Réussite après explication",
    incorrect:"Un point à retravailler", unknown:"Tu peux continuer", compare:"Compare avec les formulations de référence",
    partial:"Informations partiellement comprises"
  };
  let session = null;
  let lastActive = Date.now();
  let routeName = "home";
  let toastTimer;
  let pronunciation;
  let playback = 0;
  let includeExamples = false;
  const data = () => store.data;
  const current = () => learn.bank.get(session.ids[session.index]);
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (char) =>
    ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
  const button = (label, action, css = "secondary") => '<button class="' + css + '" type="button" data-action="' + action + '">' + label + "</button>";
  const time = (seconds) => seconds < 60 ? "moins d’une minute" : Math.floor(seconds / 60) + " min";
  const countLabel = (count,one,many) => count + " " + (count === 1 ? one : many);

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
    pronunciation?.close();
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
    stopPlayback();
    if (!session) return;
    tick();
    data().resumeOnLaunch = null;
    save();
    session = null;
  }
  function resume(saved) {
    session = saved;
    if (current().conversation && data().prefs.transcripts && !session.result) session.aid = "explanation";
    lastActive = Date.now();
    data().resumeOnLaunch = saved.kind === "diagnostic" ? "diagnostic" : "mission";
    save();
    exercise();
  }
  function savedMission(id) {
    const p = data();
    if (p.active && progressModel.missionKey(p.active) === id) return p.active;
    return p.parked.find((saved) => progressModel.missionKey(saved) === id);
  }
  function resumeMission(id) {
    const saved = savedMission(id);
    if (!saved) return false;
    pause();
    progressModel.activateMission(data(),saved);
    resume(saved);
    return true;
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
      '<section class="hero dispatch-hero"><div class="dispatch-scene" aria-hidden="true"></div><div class="dispatch-copy"><p class="eyebrow">Mission du jour <span>5 à 15 min</span></p><h1>L’anglais, mission après mission.</h1>' +
      '<div class="hero-actions">' +
      (p.active ? button("Reprendre ma mission","resume","primary") : button("Lancer ma mission du jour","daily","primary")) +
      button("Commencer en 3 étapes","short","ghost") + '</div></div></section>' +
      '<div class="dispatch-stats"><span><strong>' + count + '</strong> situations travaillées</span><span><strong>' + p.xp + '</strong> XP</span></div>' +
      (p.parked.length ? '<section class="training-section"><h2>Missions en pause</h2><div class="mission-list">' + p.parked.map((saved) =>
        '<button class="mission-row compact-row" type="button" data-pending="' + safe(progressModel.missionKey(saved)) + '"><strong>' +
        safe(saved.title) + '</strong><span class="mission-xp">' + (saved.index + 1) + '/' + saved.ids.length + '</span></button>').join("") + '</div></section>' : "") +
      '<section class="training-section"><h2>Choisir un entraînement</h2>' + trainingTiles() + '</section>' +
      (!p.diagnostic.done ? '<section class="settings-card"><h2>Première prise de service</h2><p>Intègre l’équipe et découvre ton point de départ en 30 situations, à répartir sur plusieurs visites. Tu peux aussi commencer par une autre mission.</p>' +
        button(checkpoint ? "Reprendre la prise de service · " + (checkpoint.index + 1) + "/30" : "Commencer la prise de service","diagnostic") + "</section>" :
        '<section class="settings-card"><h2>Première prise de service</h2><p>Ton parcours s’appuie sur tes réponses et continue de s’adapter.</p>' + button("Consulter mon point de départ","diagnostic-summary") + "</section>") +
      '<div class="button-row">' + button("Réviser mes points fragiles","review") + button("Défi facultatif","challenge","ghost") + '</div>' +
      '<p class="app-note">Entraînement linguistique indépendant. Les scènes sont fictives et ne constituent ni une formation SSLIA ni des annales du concours ADP.</p>',{ focus });
  }
  function trainingTiles() {
    return '<div class="training-grid"><button class="training-tile" type="button" data-channel="atc"><strong>Radio</strong><small>ATC, PNT et équipes au sol</small></button>' +
      '<button class="training-tile" type="button" data-channel="patient"><strong>Face au patient</strong><small>Prise de contact et restitution</small></button>' +
      '<button class="training-tile visual-tile" type="button" data-action="visuals"><strong>Planches interactives</strong><small>Corps humain, matériel, aéronef et aérodrome</small></button>' +
      '<button class="training-tile oral-tile" type="button" data-action="practice"><strong>Écoute professionnelle</strong><small>Comprendre le message et le restituer</small></button>' +
      '<button class="training-tile anatomy-tile" type="button" data-action="anatomy"><strong>Anatomie interactive</strong><small>Reconnaître les zones et localiser les symptômes</small></button></div>';
  }
  const channels = {
    atc:"Tour et contrôle au sol", pnt:"Équipage technique", patient:"Patients et accompagnants", ground:"Personnels au sol",
    station:"Collègues de la caserne", airport:"Agents aéroportuaires", aircraft:"Observation d’aéronefs"
  };
  const anatomy = {
    landmarks:["Parties du corps","Associe les termes aux repères.",(item) => item.id.startsWith("C4-BODY-") && !item.visual.sound],
    anatomyAudio:["Repères à l’oreille","Écoute le terme puis touche le repère.",(item) => item.id.startsWith("C4-BODY-") && item.visual.sound],
    symptomsFr:["Symptômes après écoute","Repère les symptômes et les zones à partir du message.",(item) => item.placement?.sound],
    symptomsEn:["Localisation en anglais","Lis le récit et associe les étiquettes anglaises.",(item) => item.placement?.language === "en"],
    anatomyDialogue:["Préciser une localisation","Pose une relance, puis restitue le détail.",(item) => item.anatomyDialogue]
  };
  function exerciseTitle(item) {
    if (item.brief && item.brief.mode !== "discover") return ({
      atc:"Message de la tour",pnt:"Message de l’équipage",patient:"Paroles d’un passager",
      ground:"Message au sol",station:"Message à la caserne",airport:"Message au terminal",aircraft:"Observation près de l’aéronef"
    })[item.channel] || "Message à restituer";
    if (item.placement?.sound) return "Écouter et localiser";
    return item.title;
  }
  function practiceRow(id,title,description) {
    const saved = savedMission("episode:practice-" + id);
    return '<button class="mission-row compact-row" type="button" data-practice="' + safe(id) + '"><span><strong>' + safe(title) +
      '</strong><small>' + safe(description) + '</small></span><span class="mission-xp">' +
      (saved ? "À reprendre · " + (saved.index + 1) + "/10" : "10 étapes") + '</span></button>';
  }
  function showPractice(body = false) {
    render("missions",'<section class="area-intro area-' + (body ? "medical" : "comms") + '"><h1>' +
      (body ? "Anatomie interactive" : "Écoute professionnelle") + '</h1><p>' + (body ?
        "Utilise les repères pour localiser ce que la personne décrit." :
        "Écoute un message en anglais. Commence par restituer son sens en français.") + '</p></section><div class="mission-list">' +
      (body ? Object.entries(anatomy).map(([id,[title,description]]) => practiceRow(id,title,description)).join("") :
        listening.levels.map(([id,title,description],index) => practiceRow(id,title,"Niveau " + (index + 1) + " · " + description)).join("") +
        '</div><h2 class="spaced-heading">Choisir un interlocuteur</h2><div class="mission-list">' +
        Object.entries(channels).map(([id,title]) => practiceRow(id,title,"Restitue les informations en français.")).join("")) + '</div>');
  }
  function startPractice(id) {
    const key = "practice-" + id;
    if (resumeMission("episode:" + key)) return;
    const level = listening.levels.find(([mode]) => mode === id);
    const channel = channels[id];
    const module = anatomy[id];
    const pool = module ? module[2] : level ? (item) => item.brief?.mode === id || (id === "relay" && Boolean(item.conversation?.relay)) :
      (item) => item.channel === id && ["fr","units"].includes(item.brief?.mode);
    const ids = learn.select(data(),10,{ focus:pool }).map((item) => item.id);
    if (ids.length < 10 && channel) {
      ids.push(...learn.select(data(),10-ids.length,{ focus:(item) => item.brief?.mode === "fr", exclude:ids }).map((item) => item.id));
    }
    start("episode",module?.[0] || level?.[1] || channel,ids,key);
  }
  function episodeStatus(item) {
    const saved = savedMission(progressModel.missionKey({ kind:"episode",episodeId:item.id }));
    if (saved) return "À reprendre · " + (saved.index + 1) + "/" + saved.ids.length;
    return data().sessions.some((entry) => entry.title === item.title) ? "Déjà faite" : item.ids.length + " étapes";
  }
  function showChannels(selected) {
    const radio = selected !== "patient";
    const channels = Object.entries(field.familyInfo).filter(([id]) => radio ? id !== "patient" : id === "patient");
    render("missions",'<section class="area-intro area-' + (radio ? "comms" : "medical") + '"><h1>' +
      (radio ? "Simulateur radio" : "Conversation pompier-patient") + '</h1><p>' + (radio ?
        "Écoute, demande une précision et restitue le message. Les indicatifs et échanges sont fictifs." :
        "Pose une question, écoute la réponse et restitue les informations dans les mots de la personne.") +
      '</p></section><div class="mission-list">' + channels.map(([id,channel]) => '<section class="settings-card"><h2>' + safe(channel.label) + '</h2>' +
        content.episodes.filter((episode) => episode.channel === id).map((episode) => '<button class="mission-row compact-row" type="button" data-episode="' +
          episode.id + '"><strong>' + safe(episode.title) + '</strong><span class="mission-xp">' + episodeStatus(episode) + '</span></button>').join("") + '</section>').join("") +
      '</div><div class="button-row">' + button("Tous les univers","missions","ghost") + '</div>');
  }
  function showVisuals() {
    render("missions",'<h1>Planches interactives</h1><p>Utilise la poignée, ou touche une étiquette puis un repère. Chaque mission compte dix situations.</p><div class="mission-list">' +
      content.episodes.filter((item) => item.id.startsWith("VIS-")).map((item) => '<button class="mission-row compact-row" data-episode="' + item.id +
        '" type="button"><strong>' + safe(item.title) + '</strong><span class="mission-xp">' + episodeStatus(item) + '</span></button>').join("") + "</div>" +
      '<div class="button-row">' + button("Consulter l’atlas des silhouettes","atlas") + '</div>');
  }
  function atlasMarkup() {
    return '<div class="aircraft-atlas">' + window.FRE_BOARDS.aircraftTypes.map((type) =>
      '<figure>' + window.FRE_BOARDS.silhouette(type) + '<figcaption><strong>' + safe(type.name) + '</strong><small>' + safe(type.role) +
      '</small><small>Long. ' + type.length.toLocaleString("fr-FR") + " m · Env. " + type.span.toLocaleString("fr-FR") + ' m</small></figcaption></figure>').join("") + '</div>';
  }
  function showAtlas() {
    render("missions",'<h1>Atlas des silhouettes</h1><p>Vues du dessus schématiques, à comparer par famille et dimensions arrondies. Les portes et issues ne sont pas représentées.</p>' +
      atlasMarkup() + '<div class="button-row">' + button("Retour aux planches","visuals") + '</div>');
  }
  function showMissions(worldId) {
    const world = worlds.get(worldId);
    const episodes = content.episodes.filter((item) => !world || item.universe === worldId);
    const exercises = world ? content.original.filter((item) => item.universe === worldId) : [];
    render("missions", '<section class="area-intro' + (world ? " area-" + world.id : "") + '"><h1>' + (world ? safe(world.name) : "Missions") + '</h1><p>' + (world ? safe(world.description) : "Choisis un univers ou lance une simulation.") + '</p></section>' +
      (!world ? '<div class="training-section">' + trainingTiles() + '</div>' : "") +
      (world ? button("Tous les univers","missions","ghost") : '<div class="universe-grid">' + content.universes.map((item) =>
        '<button class="universe-card area-' + item.id + '" style="--accent:' + item.color + '" data-world="' + item.id + '" type="button">' +
        '<span><strong>' + safe(item.name) + '</strong><small>' + safe(item.description) + '</small></span></button>').join("") + '</div>') +
      '<h2 class="spaced-heading">Épisodes scénarisés</h2><div class="mission-list">' + episodes.map((item) =>
        '<button class="mission-row compact-row" data-episode="' + item.id + '" type="button"><span><strong>' + safe(item.title) + '</strong><small>' +
        safe(item.description) + '</small></span><span class="mission-xp">' + episodeStatus(item) + '</span></button>').join("") + "</div>" +
      (world ? '<h2 class="spaced-heading">Choisir une situation de départ</h2><p>Chaque choix ouvre une mission de dix étapes dans cet univers.</p><div class="mission-list">' + exercises.map((item) =>
        '<button class="mission-row compact-row" data-start="' + item.id + '" type="button"><span><strong>' + safe(exerciseTitle(item)) + '</strong><small>' +
        safe(content.mechanics[item.type]) + '</small></span><span class="mission-xp">' + (savedMission(progressModel.missionKey({ kind:"single",ids:[item.id] })) ?
          "À reprendre" : data().seen.includes(item.id) ? "Déjà vue" : "À découvrir") + '</span></button>').join("") + "</div>" :
        '<section class="settings-card"><h2>' + content.futureUniverse.name + '</h2><p>Les exercices dédiés et les examens blancs seront proposés quand les modalités officielles seront confirmées.</p></section>') +
      '<div class="button-row">' + button("Ouvrir le lexique","lexicon") + "</div>");
  }
  function start(kind, title, ids, episodeId) {
    if (kind !== "diagnostic" && resumeMission(progressModel.missionKey({ kind,episodeId,ids }))) return;
    if (kind === "diagnostic" ? !ids.length : ids.length !== 10) {
      say("La mission n’a pas pu être préparée. Essaie un autre univers.");
      return;
    }
    pause();
    session = { kind,title,episodeId,ids:[...ids],index:0,answers:[],startedAt:new Date().toISOString(),seconds:0 };
    if (kind === "diagnostic") data().diagnostic.checkpoint = session;
    else progressModel.activateMission(data(),session);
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
    session.exchange = 0;
    session.branch = "";
    session.openingOrder = learn.shuffle((item.conversation?.initialChoices || []).map((_,i) => i));
    session.visualTarget = "";
    session.labelArmed = false;
    session.practice = practice.config(item) ? practice.initial() : null;
    session.audioStatus = learn.hasAudio(item) && !session.practice ? { heard:false,failed:false } : null;
    session.recovered = null;
    if (item.conversation && data().prefs.transcripts) { session.aid = "explanation"; session.panels.push("transcript"); }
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
      if (resumeMission(kind)) return;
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
    const first = session.kind === "single" ? learn.bank.get(session.ids[0]) : null;
    const missionTitle = first ? worlds.get(first.universe).name + " · " + exerciseTitle(first) : session.title;
    render("mission", '<section class="mission-shell"><div class="mission-meta"><span>' + safe(missionTitle) +
      '</span><span aria-label="Étape ' + (session.index + 1) + ' sur ' + count + '">' + (session.index + 1) + "/" + count +
      '</span></div><progress class="step-meter" max="' + count + '" value="' + (session.index + 1) + '" aria-label="Avancement"></progress>' +
      '<article class="exercise-card stage-card' + (item.visual ? " visual-stage" : item.conversation ? " dialogue-stage" : "") + '"><p class="eyebrow">' +
      safe(item.visual || item.conversation ? content.mechanics[item.type] : stage + " · " + content.mechanics[item.type]) + '</p><h1>' + safe(exerciseTitle(item)) +
      '</h1>' + (item.conversation || practice.config(item) && item.brief?.mode !== "respond" ? "" :
      '<div class="situation">' + immersive.mixed(item.situation) + '</div>') + (item.conversation ? "" :
      '<p class="question" id="question">' + (item.visual ? safe(immersive.visualPrompt(item)) : item.prompt.startsWith("___") ? immersive.en(item.prompt) : immersive.mixed(item.prompt)) + '</p>') +
      (session.recovered ? '<details class="own-voice"><summary>Cette situation a été remplacée</summary>' +
        (session.recovered.draft ? '<p>Ta saisie précédente : ' + safe(session.recovered.draft) + '</p>' : '') + '</details>' : '') +
      (item.atlas ? '<details class="own-voice"><summary>Consulter les silhouettes</summary>' + atlasMarkup() + '</details>' : "") +
      '<div id="interaction">' + interaction(item) + '</div><div id="aid-zone">' + helpMarkup(item) + '</div>' +
      '<div id="feedback-zone" aria-live="polite">' + feedback(item) + '</div></article>' +
      '<div class="button-row">' + button("Mettre en pause","pause","ghost") + '</div></section>');
  }
  function interaction(item) {
    if (practice.config(item)) return practice.markup(item,session);
    if (item.conversation) return immersive.conversationMarkup(item,session,data().prefs);
    if (item.visual) return immersive.boardMarkup(item,session);
    const disabled = session.result ? " disabled" : "";
    if (item.type === "build") {
      return '<div id="sentence-zone" class="sentence-zone" aria-label="Phrase construite">' + words(item) + '</div><div id="word-bank" class="word-bank">' +
        session.order.map((index) => '<button class="word-chip" type="button" data-word="' + index + '"' +
          (session.result || session.words.includes(index) ? ' aria-disabled="true"' : "") + ">" + immersive.en(item.choices[index]) + '</button>').join("") +
        '</div><div class="button-row"><button class="primary" type="button" data-action="check-build"' + (session.words.length ? disabled : " disabled") +
        '>Valider la phrase</button>' + (!session.result ? button("Recommencer","clear-build","ghost") : "") + '</div>';
    }
    const audioOptions = content.audioTypes.includes(item.type) ? '<div class="audio-controls">' +
      button("Écouter","speak") + button("Écouter au ralenti","slow","ghost") +
      (!session.result && !session.panels.includes("transcript") ? button("Afficher la transcription","transcript","ghost") : "") + '</div>' : "";
    if (content.written.includes(item.type) || item.open) {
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
        (pairing ? ' aria-pressed="' + (session.pair === value) + '"' : "") + disabled + '>' +
        (immersive.isEnglish(value) ? immersive.en(value) : safe(value)) +
        (corrected ? ' <span class="answer-state">Référence</span>' : wasChosen ? ' <span class="answer-state">Ton choix</span>' : "") + '</button>';
    }).join("") + '</div>' + (pairing ? '<div class="button-row"><button class="primary" type="button" data-action="check-pair"' +
      (!session.pair ? " disabled" : disabled) + '>Valider l’association</button></div>' : "");
  }
  function words(item) {
    return session.words.map((index,i) => '<button class="word-chip" type="button" data-remove="' + i + '"' +
      (session.result ? " disabled" : "") + ' aria-label="Retirer ' + safe(item.choices[index]) + '">' + immersive.en(item.choices[index]) + "</button>").join("");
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
    const compact = item.visual || item.placement || item.anatomyDialogue;
    return (compact ? '<details class="diagram-help"' + (session.panels.length ? " open" : "") + '><summary>Aides de l’exercice</summary>' : "") +
      '<div class="help-actions">' +
      button("Un indice","hint","ghost") + button("Une explication","explanation","ghost") +
      button("Je ne sais pas","unknown","ghost") + button("Prononciation","pronounce","ghost") + '</div>' +
      (session.panels.includes("hint") ? '<p class="help-panel"><strong>Indice.</strong> ' + safe(hint(item)) + '</p>' : "") +
      (session.panels.includes("explanation") ? '<p class="help-panel"><strong>' + (alternate ? "Un autre angle." : "Point de repère.") + '</strong> ' +
        immersive.mixed(explanation) + '</p>' : "") +
      (session.panels.includes("transcript") && !item.conversation && !item.visual && !practice.config(item) ? '<p class="help-panel"><strong>Entraînement avec transcription.</strong> Cette étape sera comptée avec aide si tu la réussis. ' + immersive.en(item.audio) + '</p>' : "") + (compact ? '</details>' : "");
  }
  function showHelp(kind) {
    if (!session || session.result) return;
    if (!session.panels.includes(kind)) session.panels.push(kind);
    if (session.aid !== "explanation") session.aid = kind === "hint" ? "hint" : "explanation";
    tick();
    save();
    document.getElementById("aid-zone").innerHTML = helpMarkup(current());
    if (kind === "transcript" && (current().conversation || current().visual || current().type === "dictation" || practice.config(current()))) {
      refreshInteraction();
      view.querySelector('#interaction [data-action="speak"]')?.focus({preventScroll:true});
    }
  }
  function feedback(item) {
    if (!session.result) return "";
    if (practice.config(item)) return practice.correction(item,session,learn) + remediationMarkup() + nextButtons();
    const { outcome,value } = session.result;
    if (session.result.interpretation) return interpretedFeedback(item) + remediationMarkup() + nextButtons();
    const success = ["autonomous","hinted","explained"].includes(outcome);
    const guide = content.guides[item.concept];
    const anotherAngle = guide && !success && data().concepts[item.concept].wrong + data().concepts[item.concept].unknown >= 2;
    const reference = [item.answer, ...item.alternatives].map((value) =>
      item.conversation || item.visual || item.open || item.type === "build" || immersive.isEnglish(value) ? immersive.en(value) : safe(value)).join(" · ");
    const audioReview = content.audioTypes.includes(item.type) || item.visual?.sound ? '<p><strong>Transcription</strong> ' + immersive.en(item.audio) + '</p>' : "";
    return '<div class="feedback ' + (success ? "good" : "learn") + '"><strong>' + outcomeLabels[outcome] + '</strong>' +
      (outcome === "compare" ? '<p>Ta formulation ne figure pas parmi les références. Elle peut être valable. Compare le sens et la construction.</p>' : "") +
      (!success && value ? '<p>Ta réponse : ' + safe(value) + '</p>' : "") +
      '<p>' + immersive.mixed(item.explanation) + '</p><p><strong>Référence</strong> ' + reference + '</p>' + audioReview +
      (anotherAngle ? '<p><strong>Un autre angle</strong> ' + immersive.mixed(guide[1]) + '</p>' : "") + '</div>' +
      nextButtons();
  }
  function highlighted(value,part) {
    const i = part ? value.toLowerCase().indexOf(part.toLowerCase()) : -1;
    if (i < 0) return immersive.en(value);
    return '<span lang="en">' + safe(value.slice(0,i)) + '<mark>' + safe(value.slice(i,i+part.length)) + '</mark>' + safe(value.slice(i+part.length)) + '</span>';
  }
  function interpretedFeedback(item) {
    const { outcome,value,interpretation } = session.result;
    const analysis = language.interpret(item,value);
    const { category,code,method } = interpretation;
    const success = ["autonomous","hinted","explained"].includes(outcome);
    const advice = code && language.details[code];
    const guided = ["uncertain","ambiguous"].includes(category);
    const explain = advice?.[method === "alternate" && advice[3] ? 3 : 2];
    const deeper = advice?.[method === "alternate" ? 2 : 3];
    const reference = [item.answer,...item.alternatives].slice(0,4);
    const french = item.type === "enfr";
    const present = (value) => french ? safe(value) : immersive.isEnglish(value) || item.contract.open && item.type !== "gap" ? immersive.en(value) : safe(value);
    const chosen = ["grammar","minor"].includes(category) ? highlighted(value,analysis.from) : present(value);
    const expected = category === "grammar" ? highlighted(item.answer,analysis.to) : reference.map(present).join(" · ");
    const facts = analysis.facts?.length ? '<ul class="fact-results">' + analysis.facts.map(({ label,expected,status,actual }) => '<li><strong>' +
      safe(label) + '</strong> ' + safe(expected) + '<small>' + (status === "match" ? "Retrouvé" : status === "missing" ? "Non restitué" :
        status === "contradiction" ? "Contradiction" + (actual ? " · Ta réponse : " + safe(actual) : "") : "À préciser") + '</small></li>').join("") + '</ul>' : "";
    return '<section class="feedback contextual-feedback ' + (success ? "good" : "learn") + '"><strong>' +
      safe(success ? outcomeLabels[outcome] : language.categories[category]) + '</strong>' +
      (success && ["equivalent","minor"].includes(category) ? '<p>' + safe(language.categories[category]) + '</p>' : '') +
      (category === "off_task" ? '<p>Ta réponse est correcte en anglais. Tu as bien compris la question et tu y as répondu naturellement.</p>' :
        advice && category === "grammar" ? '<p>' + safe(advice[0]) + '</p>' : '') +
      (advice && ["off_task","grammar","minor","wrong","incomplete"].includes(category) ? '<p>' + safe(advice[1]) + '</p>' : "") +
      (guided ? '<p>Cette formulation reste à vérifier. Compare-la aux informations de la référence.</p>' : "") +
      (category === "technical" ? '<p>La voix était indisponible. Cette étape ne mesure pas ton écoute.</p>' : "") +
      (value && (!success || category === "minor") ? '<p class="answer-comparison answer-attempt"><strong>Ta réponse</strong> ' + chosen + '</p>' : "") +
      '<p class="answer-comparison"><strong>' + (item.type === "dictation" ? "Transcription attendue" : "Référence") + '</strong> ' + expected + '</p>' + facts +
      '<p>' + immersive.mixed(explain || item.explanation) + '</p>' +
      (content.audioTypes.includes(item.type) && item.type !== "dictation" ? '<p><strong>Transcription</strong> ' + immersive.en(item.audio) + '</p>' : "") +
      (deeper ? '<details class="own-voice"><summary>Approfondir</summary><p>' + immersive.mixed(deeper) + '</p></details>' : "") +
      '</section>';
  }
  function remediationMarkup() {
    const interpreted = session.result?.interpretation;
    const task = revision.remediation(interpreted?.code);
    if (!task || !["grammar","off_task","contradiction","wrong","partial","incomplete"].includes(interpreted.category)) return "";
    if (interpreted.remediation) return '<div class="section-mini"><strong>' +
      (interpreted.remediation === "success" ? "Repère réutilisé" : "Repère à reprendre") + '</strong><p>' + immersive.mixed(task.explanation) + '</p></div>';
    const reverse = current().id.codePointAt(current().id.length-1) % 2;
    const order = reverse ? [1,0] : [0,1];
    return '<details class="own-voice section-mini"><summary>Essayer un exemple court</summary><p>' + immersive.mixed(task.question) + '</p><div class="button-row">' +
      order.map((index) => '<button class="secondary" type="button" data-remediate="' + index + '">' +
        (immersive.isEnglish(task.choices[index]) ? immersive.en(task.choices[index]) : safe(task.choices[index])) + '</button>').join("") + '</div></details>';
  }
  function completeRemediation(index) {
    const result = session?.result?.interpretation;
    if (!result || result.remediation || !revision.remediation(result.code) || ![0,1].includes(index)) return;
    const response = index === 0 ? "success" : "review";
    result.remediation = response;
    const answer = session.answers.at(-1)?.interpretation;
    if (answer) answer.remediation = response;
    const previous = data().history.findLast((entry) => entry.id === current().id && entry.interpretation);
    if (previous) previous.interpretation.remediation = response;
    tick(); save();
    const zone = view.querySelector("#feedback-zone");
    zone.innerHTML = feedback(current());
    zone.querySelector('[data-action="next"]')?.focus({preventScroll:true});
  }
  function nextButtons() {
    return '<div class="button-row">' + button(session.index + 1 === (session.kind === "diagnostic" ? content.slots.length : session.ids.length) ? "Terminer" : "Continuer","next","primary") +
      (session.kind === "short" && session.index === 2 ? button("Faire une pause ici","pause","ghost") : "") + '</div>';
  }
  function refreshInteraction() {
    document.getElementById("interaction").innerHTML = interaction(current());
  }
  function selectZone(key) {
    if (!session || session.result) return;
    const item = current();
    const keys = item.visual?.keys || (session.exchange >= 2 ? item.anatomyDialogue?.keys : null);
    if (!keys?.includes(key)) return;
    session.visualTarget = key;
    if (item.visual && !item.visual.sound) { session.labelArmed = true; window.FRE_DIAGRAMS.used("word"); }
    tick(); save(); refreshInteraction();
    view.querySelector('[data-zone="' + key + '"]')?.focus({preventScroll:true});
  }
  function placeSymptom(key,index = session?.practice?.armed) {
    if (!session || session.result || !current().placement || !practice.targets(current()).includes(key)) return;
    const selected = session.practice.selected[index];
    if (!selected || selected === "?") { say("Choisis un symptôme, puis touche la zone."); return; }
    session.practice.placed[index] = key;
    session.practice.armed = index;
    if (current().placement.targets.length > 1) window.FRE_DIAGRAMS.used("symptoms");
    tick(); save(); refreshInteraction();
    view.querySelector('[data-zone="' + key + '"]')?.focus({preventScroll:true});
  }
  function chooseBranch(value) {
    if (!session || session.result || !current().conversation || session.exchange >= 2) return;
    const dialog = current().conversation;
    if (!dialog.initialChoices.includes(value)) return;
    session.branch = value;
    session.exchange = value === dialog.ask ? 2 : 1;
    if (session.exchange === 1 && !session.aid) session.aid = "hint";
    tick(); save(); refreshInteraction();
    view.querySelector('#interaction [data-action="speak"]')?.focus({preventScroll:true});
  }
  function answer(value) {
    if (!session || session.result || (value !== null && !value.trim())) return;
    const item = current();
    if (value !== null && practice.config(item) && !practice.listenReady(item,session)) return;
    stopPlayback();
    tick();
    progressModel.record(data(),session,value);
    learn.reviseMission(data(),session,data().history.at(-1)?.signal);
    save();
    document.getElementById("interaction").innerHTML = interaction(item);
    document.getElementById("aid-zone").innerHTML = "";
    const zone = document.getElementById("feedback-zone");
    zone.innerHTML = feedback(item);
    const advanceButton = zone.querySelector('[data-action="next"]');
    advanceButton.focus({preventScroll:true});
    advanceButton.scrollIntoView({block:"nearest"});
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
    else render("mission", '<section class="exercise-card mission-complete"><p class="eyebrow">Entraînement terminé</p><h1>' + safe(completed.title) +
      '</h1><div class="dispatch-stats"><span><strong>' + completed.answers.length + '</strong> situations travaillées</span><span><strong>' +
      completed.answers.filter((entry) => entry.outcome === "autonomous").length +
      '</strong> en autonomie</span></div><p>Les compétences à revoir alimentent les prochaines missions.</p><div class="button-row">' +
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
    render("progress", '<div class="progress-lead"><p class="eyebrow">Mon parcours</p><h1>Ma progression</h1><div class="stats-strip"><div class="stat"><strong>' + recent.length +
      '</strong><span>' + (recent.length === 1 ? "mission terminée" : "missions terminées") + '</span></div><div class="stat"><strong>' +
      (p.seconds > 0 && p.seconds < 60 ? "&lt; 1 min" : p.seconds ? safe(time(p.seconds)) : "0 min") +
      '</strong><span>temps actif estimé</span></div><div class="stat"><strong>' + mastered + '</strong><span>acquis confirmés</span></div></div></div>' +
      '<h2 class="spaced-heading">Entraînement professionnel</h2><div class="field-progress">' + areaProgress().map(({label,total,autonomous,assisted}) =>
        '<article><h3>' + label + '</h3><span>' + countLabel(total,"réponse","réponses") + '</span><small>' +
        countLabel(autonomous,"autonome","autonomes") + ' · ' + countLabel(assisted,"assistée","assistées") + '</small></article>').join("") + '</div>' +
      '<section class="settings-card"><h2>Écoute, restitution et anatomie</h2><ul class="practice-report">' +
      practiceReport().map((line) => "<li>" + safe(line) + "</li>").join("") + '</ul></section>' +
      '<section class="settings-card"><h2>Mes objectifs</h2><p>' + thisWeek + ' jour(s) d’entraînement sur les 7 derniers jours · objectif personnel ' +
      p.prefs.weeklyGoal + '. ' + reviews.length + ' notion(s) à revoir.</p><p>Sur les réponses enregistrées dans cette version : ' + autonomous +
      ' autonomes, ' + assisted + ' assistées.</p><ul class="interpretation-report">' +
      interpretationReport().map((line) => "<li>" + safe(line) + "</li>").join("") + '</ul>' +
      (p.samples.length ? '<label class="share-examples"><input id="share-examples" type="checkbox"> Joindre jusqu’à 12 exemples de réponses récentes</label>' : '') +
      '<div class="button-row">' + button("Partager mon bilan","share","primary") +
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
    render("settings", '<h1>Réglages</h1><section class="settings-card"><h2>Sauvegarde locale</h2>' +
      '<p>Exporte tes acquis pour les conserver ou les restaurer sur un autre appareil.</p>' +
      '<div class="button-row">' + button("Exporter la sauvegarde","export") +
      button("Réinitialiser la progression","reset-progress","danger") + '</div>' +
      '<label class="spaced-heading" for="import-file">Importer une sauvegarde JSON</label>' +
      '<input id="import-file" type="file" accept="application/json,.json"></section>' +
      '<section class="settings-card"><h2>Apprentissage</h2><label for="weekly-goal">Mon objectif sur 7 jours</label>' +
      '<select id="weekly-goal">' + [1,3,5].map((n) => '<option value="' + n + '"' + (n === data().prefs.weeklyGoal ? " selected" : "") +
        '>' + n + ' jour' + (n > 1 ? "s" : "") + '</option>').join("") + '</select><div class="button-row">' + button("Relire le contrat de confiance","trust") +
      '</div></section><section class="settings-card"><h2>Voix anglaise</h2><p>Le navigateur fournit les voix. Sans voix locale, l’écoute peut nécessiter une connexion.</p>' +
      '<label for="voice">Voix</label><select id="voice"><option value="">Automatique</option>' +
      voices.map((option) => '<option value="' + safe(option.voiceURI) + '"' + (option.voiceURI === voice ? " selected" : "") + '>' +
      safe(option.name + " (" + option.lang + ")") + '</option>').join("") + '</select>' +
      '<div class="button-row">' + button("Tester la voix","test-voice") + '</div></section><section class="settings-card"><h2>Simulations</h2>' +
      '<label for="transcripts">Affichage du texte</label><select id="transcripts"><option value="hidden">Masqué au départ</option><option value="visible"' +
      (data().prefs.transcripts ? " selected" : "") + '>Visible en mode accompagné</option></select><p>Une transcription consultée avant la réponse compte comme une aide.</p></section>' +
      '<section class="settings-card"><h2>Installation et hors ligne</h2>' +
      '<p>Depuis Safari sur iPhone, ouvre Partager puis Sur l’écran d’accueil. Sur Android, utilise le menu de Chrome. Après mise en cache, les exercices écrits restent accessibles hors ligne.</p>' +
      '<p class="app-note">Version <span id="app-version">5.1.1</span></p></section>');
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
  function resetProgress() {
    if (!window.confirm("Réinitialiser la progression sur cet appareil ? Les XP, l’historique, les missions et le diagnostic seront remis à zéro. Pour garder une copie, annule et exporte ta sauvegarde.")) return;
    if (!store.resetProgress()) {
      header();
      say("La réinitialisation a échoué. Recharge la page et réessaie.");
      return;
    }
    stopPlayback();
    session = null;
    includeExamples = false;
    settings();
    say("Progression réinitialisée.");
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
  function interpretationReport() {
    const judged = data().history.filter((entry) => entry.interpretation);
    const total = (categories) => judged.filter(({interpretation}) => categories.includes(interpretation.category)).length;
    const samples = judged.filter((x) => x.interpretation.remediation);
    const verified = (isRelevant) => judged.filter(({id,outcome}) => outcome === "autonomous" && isRelevant(learn.bank.get(id))).length;
    return judged.length ? [
      verified((item) => ["listen","board","placement"].includes(item.type) ||
        item.brief && !["free-en","respond"].includes(item.brief.mode)) + " réponses autonomes en compréhension ou repérage",
      verified((item) => ["build","correct","fren","transform"].includes(item.type) ||
        item.conversation?.written || item.brief?.mode === "free-en") + " réponses autonomes en construction ou expression",
      total(["off_task"]) + " réponses conversationnelles reconnues dans une autre consigne",
      total(["ambiguous","uncertain"]) + " réponses à comparer ou clarifier",
      samples.filter(({interpretation}) => interpretation.remediation === "success").length + " micro-activités réussies sur " + samples.length + " tentées"
    ] : ["Les nouvelles évaluations détaillées apparaîtront après tes prochaines réponses."];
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
      ...areaProgress().map((row) => row.label + " : " + row.total + " réponses, " + row.autonomous + " autonomes, " + row.assisted + " assistées"),
      "Écoute, restitution et anatomie",...practiceReport(),
      "Interprétation et remédiation",...interpretationReport(),
      "Avec indice : " + p.history.filter((entry) => entry.outcome === "hinted").length + " · Avec explication : " + p.history.filter((entry) => entry.outcome === "explained").length,
      ...statuses, "Difficultés récurrentes : " + (difficulties.join(" ; ") || "aucune détectée"),
      "Prochaines révisions : " + (due.join(", ") || "aucune programmée"),
      "Dernières missions : " + p.sessions.slice(-5).map((entry) => entry.day + " " + entry.title + " (" + entry.autonomous + " autonomes)").join(" ; "),
      ...(includeExamples ? ["Exemples joints volontairement",...p.samples.map(({id,answer,interpretation}) => {
        const item = learn.bank.get(id);
        const detail = language.details[interpretation.code];
        return [item.title,item.situation,item.prompt,"Réponse : " + answer,
          "Retour : " + language.categories[interpretation.category],
          "Référence : " + item.answer,detail?.[interpretation.method === "alternate" && detail[3] ? 3 : 2] || item.explanation].join("\n");
      })] : [])
    ].join("\n");
  }
  function areaProgress() {
    const groups = [
      ["ATC, PNT et équipes au sol",(q) => q.channel && q.channel !== "patient"],
      ["Conversation pompier-patient",(q) => q.channel === "patient" || ["symptoms","patient"].includes(q.concept)],
      ["Schémas et repérage",(q) => Boolean(q.visual || q.placement || q.anatomyDialogue)],
      ["Compréhension orale",(q) => Boolean(q.conversation || q.visual?.sound || q.placement?.sound || content.audioTypes.includes(q.type))],
      ["Construction des phrases",(q) => q.type === "build" || q.type === "transform"]
    ];
    return groups.map(([label,filter]) => {
      const entries = data().history.filter((entry) => {
        const item = learn.bank.get(entry.id);
        return item && filter(item);
      });
      return { label,total:entries.length,autonomous:entries.filter(({outcome}) => outcome === "autonomous").length,
        assisted:entries.filter(({outcome}) => ["hinted","explained"].includes(outcome)).length };
    });
  }
  function practiceReport() {
    const records = data().history.filter((entry) => entry.practice);
    if (!records.length) return ["L’activité apparaîtra après ta première situation d’écoute ou de localisation."];
    const heard = records.filter(({practice}) => practice.normal + practice.slow + practice.relay > 0);
    const plays = heard.reduce((total,{practice}) => total + practice.normal + practice.slow + practice.relay,0);
    const facts = records.flatMap(({practice}) => practice.rated ? practice.facts.filter(({pass}) => pass !== null) : []);
    const tally = (subset) => subset.filter(({pass}) => pass).length + "/" + subset.length;
    const side = facts.filter(({concept}) => concept === "brief-side");
    const locate = facts.filter(({concept}) => concept === "symptom-map");
    const status = (names) => records.filter(({practice}) => names.includes(practice.mode)).length;
    const autonomous = heard.filter(({outcome,practice}) => outcome === "autonomous" && !practice.transcript).length;
    return [
      new Set(heard.map(({id}) => learn.bank.get(id).family)).size + " messages différents écoutés parmi les réponses récentes",
      (heard.length ? (plays / heard.length).toLocaleString("fr-FR",{maximumFractionDigits:1}) : "0") + " écoutes en moyenne par situation écoutée",
      facts.filter(({pass}) => pass).length + " repères retrouvés et " + facts.filter(({pass}) => !pass).length + " à consolider",
      autonomous + " réussites autonomes après écoute · " + records.filter(({practice}) => practice.transcript).length + " avec texte · " +
        records.filter(({practice}) => practice.hint || practice.explanation).length + " avec indice ou explication",
      "Restitutions guidées ou libres proposées en français · " + status(["fr","free-fr","units"]),
      "Restitutions libres en anglais · " + status(["free-en"]) + " · Réponses à l’interlocuteur · " + status(["respond"]),
      "Faits cochés en auto-évaluation · " + records.reduce((sum,{practice}) => sum + practice.self.length,0),
      ...(side.length ? ["Latéralité · " + tally(side)] : []),
      ...(locate.length ? ["Associations symptôme et zone · " + tally(locate)] : []),
      ...Object.entries(channels).map(([id,label]) => ({label,count:heard.filter(({id:itemId}) => learn.bank.get(itemId).channel === id).length}))
        .filter(({count}) => count).map(({label,count}) => label + " · " + countLabel(count,"situation écoutée","situations écoutées"))
    ];
  }
  async function share() {
    includeExamples = view.querySelector("#share-examples")?.checked === true;
    const text = reportText();
    if (navigator.share) {
      try { await navigator.share({ title:"Mon bilan Fire Rescue English",text }); return; }
      catch (error) { if (error.name === "AbortError") return; }
    }
    render("progress", '<h1>Partager mon bilan</h1><p>Tu choisis qui reçoit ce bilan.</p><label for="report">Aperçu du bilan</label>' +
      '<textarea readonly id="report" rows="12">' + safe(text) + '</textarea><div class="button-row">' +
      button("Copier","copy","primary") + button("Télécharger","report-file") + button("Retour","progress","ghost") + '</div>');
  }
  function play(text, slow = false, inExercise = false, standard = false) {
    stopPlayback();
    const currentPlayback = playback;
    const pending = session;
    const step = session?.index;
    const status = inExercise && session?.audioStatus;
    const relevant = () => playback === currentPlayback && session === pending && session?.index === step;
    audio.speak(standard ? immersive.radioAudio(text) : text,{ slow,preference:data().prefs.voice,
      started() { if (status && relevant() && !session.result) {
        status.heard = true; save();
        if (current().visual?.sound) view.querySelector('#interaction [data-action="speak"]').textContent = "Réécouter";
      } },
      unavailable() {
      if (!relevant()) return;
      if (inExercise && session) {
        if (status && !session.result) status.failed = true;
        if (session.result) say("Voix indisponible. La transcription est affichée dans la correction.");
        else showHelp("transcript");
      } else say("Voix anglaise indisponible sur cet appareil.");
    } });
  }
  function stopPlayback() {
    playback += 1;
    audio.stop();
    view.querySelector(".practice-audio")?.classList.remove("is-playing");
  }
  function playPractice(item,slow,secondary = false) {
    stopPlayback();
    const version = playback;
    const ongoing = session;
    const index = session.index;
    const stillCurrent = () => playback === version && session === ongoing && session.index === index;
    const first = item.channel === "atc" ? immersive.radioAudio(item.audio) : item.audio;
    const voices = audio.voices().filter((voice) => navigator.onLine || voice.localService);
    const preference = data().prefs.voice;
    const primary = voices.find((voice) => voice.voiceURI === preference) ||
      voices.find((voice) => /^en-GB/i.test(voice.lang) && voice.localService) || voices[0];
    const counterpart = secondary && voices.find((voice) => voice.voiceURI !== primary?.voiceURI);
    audio.speak(secondary ? item.brief.relay[1] : first,{
      slow,preference:counterpart?.voiceURI || preference,
      started() {
        if (!stillCurrent()) return;
        if (!session.result) { session.practice[secondary ? "relay" : slow ? "slow" : "heard"] += 1; tick(); save(); }
        refreshInteraction();
        view.querySelector(".practice-audio")?.classList.add("is-playing");
        view.querySelector('#interaction [data-action="' + (secondary ? "practice-relay" : slow ? "slow" : "speak") + '"]')?.focus({preventScroll:true});
      },
      finished() { if (stillCurrent()) view.querySelector(".practice-audio")?.classList.remove("is-playing"); },
      unavailable() {
        if (!stillCurrent()) return;
        if (!session.result) { session.practice.failed = true; tick(); save(); refreshInteraction(); }
        say("Voix indisponible sur cet appareil.");
      }
    });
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
      case "pause": pause(); home(); break;
      case "hint": case "explanation": showHelp(name); break;
      case "transcript": showHelp("transcript"); break;
      case "guided-reply":
        if (session && !session.result && current().conversation && session.exchange === 1) {
          session.aid = "explanation";
          chooseBranch(current().conversation.ask);
        }
        break;
      case "pronounce":
        if (!pronunciation.openLine(document.activeElement)) say("Écoute le message ou affiche sa transcription.");
        break;
      case "unknown": answer(null); break;
      case "stop-audio": stopPlayback(); break;
      case "practice-relay": if (session && current().brief?.relay) playPractice(current(),false,true); break;
      case "check-practice":
        if (session?.practice && Object.keys(session.practice.selected).length) answer("association");
        break;
      case "check-pair": if (session?.pair) answer(session.pair); break;
      case "check-build": if (session?.words.length) answer(session.words.map((index) => current().choices[index]).join(" ")); break;
      case "clear-build": if (session && !session.result) { session.words = []; updateWords(); } break;
      case "next": advance(); break;
      case "speak": case "slow": if (session) {
        const item = current();
        if (practice.config(item)) playPractice(item,name === "slow");
        else play(item.conversation ? immersive.message(item,session.exchange) : item.audio,name === "slow",true,item.channel === "atc");
      } break;
      case "relay":
        if (session && current().conversation?.relay && session.exchange >= 2) play(current().conversation.relay[1],false,true);
        break;
      case "arm-label":
        if (session) { session.labelArmed = true; tick(); save(); document.querySelector('[data-action="arm-label"]').setAttribute("aria-pressed",String(session.labelArmed)); }
        break;
      case "clear-label":
        if (session) { session.labelArmed = false; session.visualTarget = ""; tick(); save(); refreshInteraction(); view.querySelector('[data-action="arm-label"],.diagram-zone')?.focus({preventScroll:true}); }
        break;
      case "check-zone":
        if (session?.visualTarget) {
          const item = current();
          const index = (item.visual?.keys || item.anatomyDialogue?.keys || []).indexOf(session.visualTarget);
          if (index >= 0) answer(item.choices[index]);
        }
        break;
      case "test-voice": play("Fire Rescue English. Welcome to your first shift."); break;
      case "lexicon": lexicon(); break;
      case "visuals": showVisuals(); break;
      case "practice": showPractice(); break;
      case "anatomy": showPractice(true); break;
      case "atlas": showAtlas(); break;
      case "export": exportFile(); break;
      case "reset-progress": resetProgress(); break;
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
    else if (item.channel) showChannels(item.channel);
    else if (item.pending) resumeMission(item.pending);
    else if (item.practice) startPractice(item.practice);
    else if (item.episode) {
      const episode = content.episodes.find(({ id }) => id === item.episode);
      start("episode",episode.title,episode.ids,episode.id);
    } else if (item.start) {
      const first = learn.bank.get(item.start);
      const followup = learn.select(data(),9,{ universe:first.universe, exclude:[first.id],audio:audio.available });
      start("single",worlds.get(first.universe).name + " · " + exerciseTitle(first),[first.id,...followup.map((entry) => entry.id)]);
    }
    else if (item.read) play(item.read);
    else if (item.remediate !== undefined) completeRemediation(Number(item.remediate));
    else if (session && !session.result) {
      if (item.mapLabel !== undefined && current().placement) {
        session.practice.armed = Number(item.mapLabel); tick(); save(); refreshInteraction();
        view.querySelector('[data-map-label="' + item.mapLabel + '"]')?.focus({preventScroll:true});
      } else if (item.mapClear !== undefined && current().placement) {
        delete session.practice.placed[item.mapClear]; session.practice.armed = Number(item.mapClear); tick(); save(); refreshInteraction();
        view.querySelector('[data-map-label="' + item.mapClear + '"]')?.focus({preventScroll:true});
      } else if (item.zone !== undefined) {
        const hit = event.detail && target.closest(".diagram-board") ?
          window.FRE_DIAGRAMS.targetAt(view,event.clientX,event.clientY) : target;
        if (!hit) return;
        if (current().placement) placeSymptom(hit.dataset.zone);
        else selectZone(hit.dataset.zone);
      }
      else if (item.reply !== undefined) chooseBranch(item.reply);
      else if (item.answer !== undefined) answer(item.answer);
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
    const { fact,self } = event.target.dataset;
    if (session?.practice && !session.result && fact !== undefined && practice.setFact(current(),session,Number(fact),value)) {
      tick(); save(); refreshInteraction(); view.querySelector('[data-fact="' + fact + '"]')?.focus({preventScroll:true});
    } else if (session?.practice && session.result && self !== undefined) {
      const active = session.answers.at(-1)?.practice;
      if (!active) return;
      const index = Number(self);
      session.practice.self = event.target.checked ? [...new Set([...session.practice.self,index])] : session.practice.self.filter((entry) => entry !== index);
      active.self = [...session.practice.self];
      const previous = data().history.findLast((entry) => entry.id === session.ids[session.index] && entry.practice);
      if (previous) previous.practice.self = [...session.practice.self];
      tick(); save();
    } else if (id === "import-file") { void importFile(files[0]); event.target.value = ""; }
    else if (id === "weekly-goal") { data().prefs.weeklyGoal = Number(value); save(); }
    else if (id === "voice") { data().prefs.voice = value; save(); }
    else if (id === "transcripts") { data().prefs.transcripts = value === "visible"; save(); }
  });
  document.addEventListener("visibilitychange",() => {
    if (document.hidden && session) { stopPlayback(); tick(); save(); }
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
  pronunciation = window.FRE_PRONUNCIATION.install(view,{
    play:(text,slow,standard) => play(text,slow,false,standard),
    translation:(word) => content.lexicon.find((entry) => entry.en.toLowerCase() === word.toLowerCase())?.fr,
    blockedTranslation:() => Boolean(session && !session.result),
    conventional:() => Boolean(session && current().channel === "atc"),
    onAssist:() => {
      if (session && !session.result && (current().conversation || current().visual?.sound || current().placement?.sound || content.audioTypes.includes(current().type))) {
        session.aid ||= "hint"; save();
      }
    }
  });
  window.FRE_DIAGRAMS.install(view,(key,label) => {
    if (label !== undefined) placeSymptom(key,Number(label));
    else selectZone(key);
  });
  if (!data().prefs.welcomed) trust(true);
  else if (data().resumeOnLaunch === "diagnostic") resume(data().diagnostic.checkpoint);
  else if (data().resumeOnLaunch === "mission") resume(data().active);
  else home(false);
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load",() => navigator.serviceWorker.register("sw.js",{ updateViaCache:"none" }).catch(() => {}));
  }
}());
