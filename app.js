(function () {
  "use strict";

  const DATA = window.FRE_DATA;
  const STORAGE_KEY = "fire-rescue-english.progress";
  const SCHEMA_VERSION = 2;
  const view = document.getElementById("view");
  const toast = document.getElementById("toast");
  let storageAvailable = true;
  let session = null;
  let selectedWords = [];
  let answered = false;
  let toastTimer;

  function localDay(date) {
    const pad = (part) => String(part).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
  function today() { return localDay(new Date()); }
  function futureDate(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return localDay(date);
  }
  function emptyConcept() { return { correct: 0, wrong: 0, streak: 0, contexts: [], lastSeen: null, nextReview: null, status: "unseen" }; }
  function freshProgress() {
    const conceptProgress = {};
    DATA.concepts.forEach((concept) => { conceptProgress[concept.id] = emptyConcept(); });
    return {
      version: SCHEMA_VERSION,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      xp: 0,
      completed: {},
      concepts: conceptProgress,
      trainingDays: [],
      diagnostic: { done: false, completedAt: null }
    };
  }
  function normalizeProgress(input) {
    const base = freshProgress();
    if (!input || typeof input !== "object") return base;
    base.createdAt = typeof input.createdAt === "string" ? input.createdAt : base.createdAt;
    base.updatedAt = typeof input.updatedAt === "string" ? input.updatedAt : base.updatedAt;
    base.xp = Number.isFinite(Number(input.xp)) ? Math.max(0, Number(input.xp)) : 0;
    if (input.completed && typeof input.completed === "object") {
      DATA.missions.forEach((mission) => {
        const item = input.completed[mission.id];
        if (item && typeof item === "object") {
          base.completed[mission.id] = {
            attempts: Math.max(1, Number(item.attempts) || 1),
            correct: Boolean(item.correct),
            completedAt: typeof item.completedAt === "string" ? item.completedAt : new Date().toISOString()
          };
        }
      });
    }
    DATA.concepts.forEach((concept) => {
      const item = input.concepts && input.concepts[concept.id];
      if (!item || typeof item !== "object") return;
      base.concepts[concept.id] = {
        correct: Math.max(0, Number(item.correct) || 0),
        wrong: Math.max(0, Number(item.wrong) || 0),
        streak: Math.max(0, Number(item.streak) || 0),
        contexts: [...new Set(DATA.missions.filter((mission) => mission.concept === concept.id && (
          base.completed[mission.id]?.correct || (Array.isArray(item.contexts) && item.contexts.includes(mission.universe))
        )).map((mission) => mission.universe))],
        lastSeen: typeof item.lastSeen === "string" ? item.lastSeen : null,
        nextReview: typeof item.nextReview === "string" ? item.nextReview : null,
        status: ["unseen", "review", "building", "mastered"].includes(item.status) ? item.status : "unseen"
      };
    });
    base.trainingDays = Array.isArray(input.trainingDays)
      ? [...new Set(input.trainingDays.filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day)))].slice(-180)
      : [];
    base.diagnostic = {
      done: Boolean(input.diagnostic && input.diagnostic.done),
      completedAt: input.diagnostic && typeof input.diagnostic.completedAt === "string" ? input.diagnostic.completedAt : null
    };
    return base;
  }
  function loadProgress() {
    try {
      const probe = "__fre_probe__";
      localStorage.setItem(probe, "1");
      localStorage.removeItem(probe);
      return normalizeProgress(JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"));
    } catch (error) {
      storageAvailable = false;
      return freshProgress();
    }
  }
  let progress = loadProgress();

  function saveProgress(training = false) {
    progress.version = SCHEMA_VERSION;
    progress.updatedAt = new Date().toISOString();
    if (training && !progress.trainingDays.includes(today())) progress.trainingDays.push(today());
    progress.trainingDays = progress.trainingDays.slice(-180);
    if (!storageAvailable) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (error) {
      storageAvailable = false;
      showToast("La progression ne peut pas être enregistrée sur cet appareil.");
    }
  }
  function showToast(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("show");
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
  }
  function level() { return Math.floor(progress.xp / 200) + 1; }
  function updateHeader() {
    document.getElementById("level-value").textContent = String(level());
    document.getElementById("xp-value").textContent = String(progress.xp);
  }
  function conceptInfo(id) { return DATA.concepts.find((concept) => concept.id === id); }
  function universeInfo(id) { return DATA.universes.find((universe) => universe.id === id); }
  function missionInfo(id) { return DATA.missions.find((mission) => mission.id === id); }
  function completedCount(universeId) {
    return DATA.missions.filter((mission) => (!universeId || mission.universe === universeId) && progress.completed[mission.id]).length;
  }
  function streakDays() {
    const days = new Set(progress.trainingDays);
    let streak = 0;
    const date = new Date();
    if (!days.has(localDay(date))) date.setDate(date.getDate() - 1);
    while (days.has(localDay(date))) {
      streak += 1;
      date.setDate(date.getDate() - 1);
    }
    return streak;
  }
  function statusLabel(status) {
    return { unseen: "Non abordé", review: "À retravailler", building: "En consolidation", mastered: "Acquis" }[status];
  }
  function statusClass(status) { return `status-${status}`; }
  function statusScore(item) {
    if (item.status === "mastered") return 5;
    if (item.status === "building") return Math.min(4, Math.max(2, item.correct));
    if (item.status === "review") return 1;
    return 0;
  }
  function recalculateConcept(item) {
    const total = item.correct + item.wrong;
    const accuracy = total ? item.correct / total : 0;
    if (!total) item.status = "unseen";
    else if (item.wrong > item.correct || (item.wrong > 0 && item.streak === 0)) item.status = "review";
    else if (item.correct >= 4 && item.streak >= 2 && accuracy >= 0.75 && item.contexts.length >= 2) item.status = "mastered";
    else item.status = "building";
    item.nextReview = futureDate(item.status === "mastered" ? 14 : item.status === "building" ? 3 : 1);
  }
  function recordAnswer(mission, isCorrect, isDiagnostic) {
    const item = progress.concepts[mission.concept] || emptyConcept();
    if (isCorrect) {
      item.correct += 1;
      item.streak += 1;
      if (!item.contexts.includes(mission.universe)) item.contexts.push(mission.universe);
    } else {
      item.wrong += 1;
      item.streak = 0;
    }
    item.lastSeen = today();
    recalculateConcept(item);
    progress.concepts[mission.concept] = item;
    if (!isDiagnostic) {
      const previous = progress.completed[mission.id];
      if (!previous) progress.xp += isCorrect ? mission.xp : Math.ceil(mission.xp / 2);
      else if (isCorrect && !previous.correct) progress.xp += Math.floor(mission.xp / 2);
      progress.completed[mission.id] = {
        attempts: (previous ? previous.attempts : 0) + 1,
        correct: Boolean((previous && previous.correct) || isCorrect),
        completedAt: new Date().toISOString()
      };
    }
    saveProgress(true);
    updateHeader();
  }
  function storageNotice() {
    return storageAvailable ? "" : '<div class="notice"><strong>Progression non enregistrée.</strong> Le stockage local est bloqué dans ce navigateur. L’application reste utilisable, mais vos acquis seront perdus à la fermeture.</div>';
  }
  function renderHome() {
    view.innerHTML = `
      ${storageNotice()}
      <section class="hero">
        <p class="eyebrow">Entraînement linguistique · 5 à 15 min</p>
        <h1>L’anglais, mission après mission.</h1>
        <p class="lead">Progressez dans des situations familières : prise de garde, piste, secours, intervention et radio. Chaque erreur devient un point d’appui.</p>
        <div class="hero-actions">
          ${progress.diagnostic.done
            ? '<button class="primary" type="button" data-action="daily">Lancer la série du jour</button>'
            : '<button class="primary" type="button" data-action="diagnostic">Faire le diagnostic</button>'}
          <button class="secondary" type="button" data-route="review">Réviser mes points fragiles</button>
        </div>
      </section>
      <section class="stats-strip" aria-label="Résumé de progression">
        <div class="stat"><strong>${completedCount()}</strong><span>missions réalisées</span></div>
        <div class="stat"><strong>${progress.xp}</strong><span>points XP</span></div>
        <div class="stat"><strong>${streakDays()}</strong><span>jours de régularité</span></div>
      </section>
      <div class="section-head"><div><p class="eyebrow">Terrain d’entraînement</p><h2>Choisissez un univers</h2></div><button class="text-button" data-route="missions" type="button">Tout voir</button></div>
      <section class="universe-grid">${DATA.universes.map(universeCard).join("")}</section>
      <p class="app-note">Exercices de langue fictifs. Outil indépendant, sans affiliation au Groupe ADP. Pour les gestes et consignes de terrain, référez-vous à votre formation SSLIA.</p>`;
    activateNav("home");
  }
  function universeCard(universe) {
    const total = DATA.missions.filter((mission) => mission.universe === universe.id).length;
    const done = completedCount(universe.id);
    const percent = Math.round(done / total * 100);
    return `<button class="universe-card" style="--accent:${universe.color}" type="button" data-universe="${universe.id}">
      <span class="universe-icon" aria-hidden="true">${universe.icon}</span>
      <span><strong>${universe.name}</strong><small>${universe.description} · ${done}/${total}</small><span class="progress-line"><span style="width:${percent}%"></span></span></span>
      <span class="chevron" aria-hidden="true">›</span>
    </button>`;
  }
  function renderMissions(universeId) {
    const universe = universeId ? universeInfo(universeId) : null;
    const list = DATA.missions.filter((mission) => !universeId || mission.universe === universeId);
    view.innerHTML = `
      <p class="eyebrow">${universe ? universe.name : "Catalogue complet"}</p>
      <h1>${universe ? universe.description : "51 missions de terrain"}</h1>
      <p>${universe ? "Chaque mission dure quelques minutes. Vous pouvez les refaire sans perdre de points." : "Explorez les cinq univers ou reprenez une situation déjà rencontrée."}</p>
      <section class="mission-list">${list.map((mission, index) => {
        const done = progress.completed[mission.id];
        return `<button class="mission-row ${done ? "done" : ""}" type="button" data-start="${mission.id}">
          <span class="mission-index">${done ? "✓" : index + 1}</span>
          <span><strong>${mission.title}</strong><small>${universeInfo(mission.universe).name} · ${conceptInfo(mission.concept).label}</small></span>
          <span class="mission-xp">${done ? "Refaire" : `+${mission.xp} XP`}</span>
        </button>`;
      }).join("")}</section>`;
    activateNav("missions");
  }
  function reviewMissions() {
    const due = DATA.concepts.filter((concept) => {
      const item = progress.concepts[concept.id];
      return item.status === "review" || (item.nextReview && item.nextReview <= today());
    }).map((concept) => concept.id);
    return DATA.missions.filter((mission) => due.includes(mission.concept))
      .sort((a, b) => Number(Boolean(progress.completed[a.id]?.correct)) - Number(Boolean(progress.completed[b.id]?.correct)));
  }
  function renderReview() {
    const list = reviewMissions().slice(0, 8);
    view.innerHTML = `
      <p class="eyebrow">Répétition espacée</p><h1>Révisions ciblées</h1>
      <p>Les notions fragiles reviennent dans plusieurs situations. Une seule bonne réponse ne suffit pas pour les considérer comme acquises.</p>
      ${list.length ? `<section class="mission-list">${list.map((mission, index) => `<button class="mission-row" type="button" data-start="${mission.id}"><span class="mission-index">${index + 1}</span><span><strong>${mission.title}</strong><small>${conceptInfo(mission.concept).label} · ${universeInfo(mission.universe).name}</small></span><span class="mission-xp">Réviser</span></button>`).join("")}</section>`
      : '<section class="empty-state"><h2>Aucune révision urgente</h2><p>Continuez une nouvelle mission : les prochaines révisions apparaîtront ici au bon moment.</p><button class="primary" type="button" data-route="missions">Voir les missions</button></section>'}`;
    activateNav("review");
  }
  function renderProgress() {
    const mastered = DATA.concepts.filter((concept) => progress.concepts[concept.id].status === "mastered").length;
    view.innerHTML = `
      ${storageNotice()}
      <p class="eyebrow">Tableau de bord</p><h1>Votre progression</h1>
      <section class="stats-strip"><div class="stat"><strong>${level()}</strong><span>niveau</span></div><div class="stat"><strong>${mastered}/15</strong><span>notions acquises</span></div><div class="stat"><strong>${streakDays()}</strong><span>jours consécutifs</span></div></section>
      <div class="section-head"><div><p class="eyebrow">Maîtrise</p><h2>15 notions essentielles</h2></div></div>
      <section class="mastery-grid">${DATA.concepts.map((concept) => {
        const item = progress.concepts[concept.id];
        const score = statusScore(item);
        return `<article class="mastery-row"><div class="mastery-top"><strong>${concept.label}</strong><span class="status-badge ${statusClass(item.status)}">${statusLabel(item.status)}</span></div><div class="concept-meter" style="--meter:${item.status === "mastered" ? "var(--green)" : item.status === "review" ? "var(--red)" : "var(--yellow)"}">${[1,2,3,4,5].map((n) => `<span class="${n <= score ? "filled" : ""}"></span>`).join("")}</div></article>`;
      }).join("")}</section>
      <div class="section-head"><div><p class="eyebrow">Sauvegarde</p><h2>Garder vos acquis</h2></div></div>
      <section class="settings-card"><h3>Exporter la progression</h3><p>Téléchargez un fichier de sauvegarde pour changer de téléphone ou partager un bilan pédagogique.</p><button class="secondary" type="button" data-action="export">Exporter</button></section>
      <section class="settings-card"><h3>Importer une sauvegarde</h3><p>Restaurez un fichier exporté par Fire Rescue English. L’import remplace la progression de cet appareil après confirmation.</p><label class="ghost" for="import-file">Choisir un fichier</label><input class="file-input" id="import-file" type="file" accept="application/json,.json"></section>
      <section class="settings-card"><h3>Réinitialiser</h3><p>Efface uniquement la progression enregistrée dans ce navigateur.</p><button class="danger" type="button" data-action="reset">Effacer ma progression</button></section>`;
    activateNav("progress");
  }
  function startMission(id) {
    session = { ids: [id], index: 0, diagnostic: false };
    renderExercise();
  }
  function startDaily() {
    const ordered = [...new Set([
      ...reviewMissions().slice(0, 2),
      ...DATA.missions.filter((mission) => !progress.completed[mission.id]),
      ...DATA.missions
    ])];
    session = { ids: ordered.slice(0, 5).map((mission) => mission.id), index: 0, diagnostic: false };
    renderExercise();
  }
  function startDiagnostic() {
    session = { ids: ["S01", "A04", "M07", "I04", "C07"], index: 0, diagnostic: true };
    renderExercise();
  }
  function renderExercise() {
    answered = false;
    selectedWords = [];
    const mission = missionInfo(session.ids[session.index]);
    const step = session.index + 1;
    const total = session.ids.length;
    const typeLabel = { choice: "Choix guidé", build: "Construction de phrase", listen: "Compréhension orale" }[mission.type];
    view.innerHTML = `<section class="mission-shell">
      <div class="mission-meta"><span>${session.diagnostic ? "Diagnostic" : universeInfo(mission.universe).name}</span><div class="mission-progress"><span style="width:${Math.round(step / total * 100)}%"></span></div><span>${step}/${total}</span></div>
      <article class="exercise-card">
        <p class="eyebrow">${typeLabel} · ${conceptInfo(mission.concept).label}</p>
        <h1>${mission.title}</h1>
        <div class="situation">${mission.situation}</div>
        <div class="question">${mission.prompt}</div>
        ${exerciseMarkup(mission)}
        <div id="feedback-zone"></div>
      </article>
      <div class="button-row"><button class="ghost" type="button" data-action="leave-mission">Quitter la mission</button></div>
    </section>`;
    activateNav("");
    view.focus({ preventScroll: true });
  }
  function exerciseMarkup(mission) {
    if (mission.type === "build") {
      return `<div id="sentence-zone" class="sentence-zone" aria-label="Phrase construite"></div><div id="word-bank" class="word-bank">${mission.choices.map((word, index) => `<button type="button" class="word-chip" data-word-index="${index}">${word}</button>`).join("")}</div><div class="button-row"><button class="primary" type="button" data-action="check-build" disabled>Vérifier la phrase</button><button class="ghost" type="button" data-action="clear-build">Recommencer</button></div>`;
    }
    const speech = mission.type === "listen" ? `<button class="speech-button" type="button" data-action="speak" data-text="${escapeAttribute(mission.audio)}"><span aria-hidden="true">◖)))</span> Écouter le message</button>` : "";
    return `${speech}<div class="answers">${mission.choices.map((choice) => `<button class="choice" type="button" data-answer="${escapeAttribute(choice)}">${choice}</button>`).join("")}</div>`;
  }
  function escapeAttribute(value) { return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }
  function normalize(value) { return value.toLowerCase().replace(/[?.!,']/g, "").replace(/\s+/g, " ").trim(); }
  function answerMission(value, clicked) {
    if (answered) return;
    const mission = missionInfo(session.ids[session.index]);
    const isCorrect = normalize(value) === normalize(mission.answer);
    answered = true;
    recordAnswer(mission, isCorrect, session.diagnostic);
    document.querySelectorAll(".choice, .word-chip, [data-action='check-build'], [data-action='clear-build']").forEach((button) => { button.disabled = true; });
    if (clicked && clicked.classList.contains("choice")) clicked.classList.add(isCorrect ? "correct" : "incorrect");
    if (!isCorrect) {
      document.querySelectorAll(".choice").forEach((button) => {
        if (normalize(button.dataset.answer) === normalize(mission.answer)) button.classList.add("correct");
      });
    }
    const feedback = document.getElementById("feedback-zone");
    feedback.innerHTML = `<div class="feedback ${isCorrect ? "good" : "learn"}"><strong>${isCorrect ? "Bien joué." : "On ajuste, sans perdre de points."}</strong>${mission.explanation}${isCorrect ? "" : `<br><span class="muted">Réponse attendue : ${mission.answer}</span>`}</div><div class="button-row"><button class="primary" type="button" data-action="continue">${session.index + 1 < session.ids.length ? "Continuer" : "Terminer"}</button></div>`;
    feedback.querySelector("button").focus();
  }
  function continueSession() {
    if (session.index + 1 < session.ids.length) {
      session.index += 1;
      renderExercise();
      return;
    }
    if (session.diagnostic) {
      progress.diagnostic = { done: true, completedAt: new Date().toISOString() };
      saveProgress();
      session = null;
      showToast("Diagnostic terminé : votre parcours est prêt.");
      renderHome();
      return;
    }
    session = null;
    showToast(storageAvailable ? "Entraînement terminé. Progression enregistrée." : "Entraînement terminé. Le stockage local est indisponible.");
    renderHome();
  }
  function updateWordBuilder() {
    const mission = missionInfo(session.ids[session.index]);
    const zone = document.getElementById("sentence-zone");
    const bank = document.getElementById("word-bank");
    zone.innerHTML = selectedWords.map((index, position) => `<button class="word-chip" type="button" data-selected-position="${position}">${mission.choices[index]}</button>`).join("");
    bank.querySelectorAll("[data-word-index]").forEach((button) => { button.disabled = selectedWords.includes(Number(button.dataset.wordIndex)); });
    document.querySelector("[data-action='check-build']").disabled = selectedWords.length === 0;
  }
  function speak(text) {
    if (!("speechSynthesis" in window)) {
      showToast("La synthèse vocale n’est pas disponible sur ce navigateur.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-GB";
    utterance.rate = 0.82;
    utterance.onerror = (event) => {
      if (event.error !== "canceled" && event.error !== "interrupted") {
        showToast("La voix anglaise n’est pas disponible sur cet appareil.");
      }
    };
    window.speechSynthesis.speak(utterance);
  }
  function exportProgress() {
    const payload = { application: "Fire Rescue English", exportedAt: new Date().toISOString(), schemaVersion: SCHEMA_VERSION, progress };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `fire-rescue-english-${today()}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Sauvegarde exportée.");
  }
  function importProgress(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const payload = JSON.parse(reader.result);
        const source = payload && payload.progress ? payload.progress : payload;
        if (!source || typeof source !== "object" || (!source.completed && !source.concepts)) throw new Error("invalid");
        if (!window.confirm("Remplacer la progression de cet appareil par cette sauvegarde ?")) return;
        progress = normalizeProgress(source);
        saveProgress();
        updateHeader();
        renderProgress();
        showToast("Progression restaurée.");
      } catch (error) {
        showToast("Ce fichier n’est pas une sauvegarde valide.");
      }
    };
    reader.readAsText(file);
  }
  function resetProgress() {
    if (!window.confirm("Effacer toute la progression enregistrée sur cet appareil ?")) return;
    progress = freshProgress();
    if (storageAvailable) localStorage.removeItem(STORAGE_KEY);
    updateHeader();
    renderProgress();
    showToast("Progression effacée.");
  }
  function activateNav(route) {
    document.querySelectorAll(".bottom-nav [data-route]").forEach((button) => button.classList.toggle("active", button.dataset.route === route || (route === "universe" && button.dataset.route === "missions")));
  }
  function route(name) {
    if (name === "home") renderHome();
    else if (name === "missions") renderMissions();
    else if (name === "review") renderReview();
    else if (name === "progress") renderProgress();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;
    if (target.dataset.route) route(target.dataset.route);
    else if (target.dataset.universe) renderMissions(target.dataset.universe);
    else if (target.dataset.start) startMission(target.dataset.start);
    else if (target.dataset.answer !== undefined) answerMission(target.dataset.answer, target);
    else if (target.dataset.wordIndex !== undefined) { selectedWords.push(Number(target.dataset.wordIndex)); updateWordBuilder(); }
    else if (target.dataset.selectedPosition !== undefined) { selectedWords.splice(Number(target.dataset.selectedPosition), 1); updateWordBuilder(); }
    else if (target.dataset.action === "clear-build") { selectedWords = []; updateWordBuilder(); }
    else if (target.dataset.action === "check-build") {
      const mission = missionInfo(session.ids[session.index]);
      answerMission(selectedWords.map((index) => mission.choices[index]).join(" "), target);
    }
    else if (target.dataset.action === "speak") speak(target.dataset.text);
    else if (target.dataset.action === "continue") continueSession();
    else if (target.dataset.action === "diagnostic") startDiagnostic();
    else if (target.dataset.action === "daily") startDaily();
    else if (target.dataset.action === "leave-mission") { session = null; renderHome(); }
    else if (target.dataset.action === "export") exportProgress();
    else if (target.dataset.action === "reset") resetProgress();
  });
  document.addEventListener("change", (event) => {
    if (event.target.id === "import-file") importProgress(event.target.files[0]);
  });
  window.addEventListener("hashchange", () => {
    const name = location.hash.replace("#", "");
    if (["home", "missions", "review", "progress"].includes(name)) route(name);
  });

  updateHeader();
  renderHome();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
}());
