(function () {
  "use strict";
  const field = window.FRE_FIELD;
  const { boards } = window.FRE_BOARDS;
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g,(char) =>
    ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
  const en = (value) => '<span lang="en">' + esc(value) + '</span>';
  const btn = (label, action, css = "secondary") => '<button class="' + css + '" type="button" data-action="' + action + '">' + label + "</button>";
  const known = new Set(window.FRE_CONTENT.lexicon.map((row) => row.en.toLowerCase()));
  const shortEnglish = /^(?:i|we|you|he|she|it|they|my|your|am|are|is|was|were|be|did|does|do|have|has|had|can|will|must|might|should|could|a|an|the|not|on|at|in|under|next to|up|down|check|move|fall|fell|land|behind|checked|secured|went|saw|sent|received|speak|slowly|start|starts|started)(?:\b|$)/i;
  function isEnglish(value) {
    const word = value.trim().toLowerCase();
    return known.has(word) || shortEnglish.test(word) ||
      /\b(?:runway|taxiway|holding|every|firefighter|don't|doesn't|doesn’t|ready|terminal map|said|yesterday|stretcher|clearance|wind|wait|message from)\b/i.test(value);
  }
  function mixed(value) {
    const text = String(value ?? "");
    const explicit = /^(Complétez|Complète|Dans ce message|Corrige)(\s*[:：])\s*(.+)$/is.exec(text);
    if (explicit && (text.includes("___") || isEnglish(explicit[3]))) return esc(explicit[1] + explicit[2] + " ") + en(explicit[3]);
    return text.split(/(«[^»]+»)/g).map((part) =>
      part.startsWith("«") && isEnglish(part.slice(1,-1)) ? "«" + en(part.slice(1,-1)) + "»" : esc(part)).join("");
  }
  function radioAudio(value) {
    const response = String(value);
    const digits = ["zero","one","two","tree","four","fife","six","seven","eight","niner"];
    return response.replace(/\b\d(?:\.\d+|\d*)\b/g,(word) =>
      [...word].map((symbol) => symbol === "." ? "decimal" : digits[Number(symbol)]).join(" "))
      .replace(/\b(?:three|five|nine)\b/gi,(word) => ({ three:"tree",five:"fife",nine:"niner" })[word.toLowerCase()]);
  }
  function message(item, phase) { return phase >= 2 ? item.conversation.reply : item.conversation.first; }
  function conversationMarkup(item, session, preferences) {
    const { conversation: dialog } = item;
    const channel = field.familyInfo[dialog.kind];
    const phase = session.exchange;
    const radio = dialog.kind !== "patient";
    const heard = session.result || preferences.transcripts || session.panels.includes("transcript");
    const finish = session.result ? " disabled" : "";
    const final = phase >= 2;
    const options = final ? session.order.map((index) => item.choices[index]) :
      session.openingOrder.map((index) => dialog.initialChoices[index]);
    const pick = options.map((value) => '<button class="choice" type="button" data-' +
      (final ? "answer" : "reply") + '="' + esc(value) + '"' + finish + '>' + en(value) + '</button>').join("");
    const written = '<form id="answer-form"><label for="draft">Restitution écrite</label><textarea rows="2" maxlength="320" id="draft" autocomplete="off" spellcheck="false"' +
      finish + '>' + esc(session.draft) + '</textarea><button class="primary" type="submit"' + finish + '>Valider ma réponse</button></form>';
    return '<div class="simulator ' + (radio ? "radio-deck" : "patient-deck") + '"><header class="sim-head"><span class="sim-emblem" aria-hidden="true">' +
      (radio ? "◉" : "✚") + '</span><div><strong>' + esc(channel.label) + '</strong><small>' + esc(channel.speaker) + '</small></div>' +
      '<span class="channel-tag">' + (radio ? "Niv. " + dialog.level : "Fictif") + '</span></header>' +
      '<div class="transmissions">' +
      (final && heard ? '<div class="field-message earlier"><small>Premier message</small>' + en(dialog.first) + '</div>' : "") +
      (session.branch && phase > 0 ? '<div class="field-message response"><small>Ta relance</small>' + en(session.branch) + '</div>' : "") +
      (phase === 1 ? '<div class="field-message"><strong>La réponse n’est pas encore assez précise.</strong><p>' +
        mixed(dialog.reactions?.[session.branch] || "Reviens à l’information à vérifier, puis choisis une autre relance.") + '</p></div>' :
        '<div class="field-message"><small>' + esc(channel.speaker) + (radio ? " · " + esc(channel.call) : "") + '</small>' +
        (heard ? en(message(item,phase)) : '<span>Transcription masquée · écoute le message.</span>') + '</div>') +
      (final && dialog.relay ? '<div class="field-message earlier"><small>' + esc(dialog.relay[0]) + '</small>' +
        (heard ? en(dialog.relay[1]) : '<span>Un autre interlocuteur précise ce qu’il sait.</span>') +
        '<div class="button-row">' + btn("Écouter le relais","relay","ghost") + '</div></div>' : "") +
      '</div><div class="audio-controls">' + btn("Écouter","speak") + btn("Au ralenti","slow","ghost") +
      (!heard && !session.result ? btn("Transcription","transcript","ghost") : "") + '</div></div>' +
      (!session.result ? '<p class="question compact-question">' + esc(final ? dialog.finalPrompt : item.prompt) + '</p>' : "") +
      (final && item.anatomyDialogue ? anatomyReply(item,session) : final && dialog.written ? written : '<div class="answers">' + pick + '</div>') +
      (phase === 1 && !session.result ? '<div class="button-row">' + btn("Relance guidée","guided-reply","ghost") + '</div>' : "") +
      (final && !session.result ? '<details class="own-voice"><summary>Essaie à voix haute</summary><p>Dis la réponse, puis compare-la à la correction après validation. Aucun son n’est enregistré.</p></details>' : "");
  }
  function anatomyReply(item,session) {
    const board = boards[item.anatomyDialogue.board];
    return '<p class="field-note">' + esc(board.note) + '</p><div class="visual-board anatomy-map" aria-label="' + esc(board.title) +
      '"><svg viewBox="0 0 320 332" aria-hidden="true">' + board.image + '</svg>' +
      session.order.map((index,position) => {
        const key = item.anatomyDialogue.keys[index];
        const [,label,,x,y] = board.zones.find(([id]) => id === key);
        const correct = session.result && index === 0;
        return '<button type="button" class="map-pin' + (correct ? " right-pin" : "") + '" data-answer="' + esc(label) +
          '" aria-label="Repère ' + (position + 1) + (correct ? " · réponse attendue" : "") + '" style="--x:' +
          (100*x/320) + '%;--y:' + (100*y/332) + '%"' + (session.result ? " disabled" : "") + '>' + (position + 1) + (correct ? "<span>✓</span>" : "") + '</button>';
      }).join("") + '</div>';
  }
  function boardMarkup(item, session) {
    const { visual } = item;
    const board = boards[visual.boardId];
    const step = session.result;
    const reveal = !visual.sound || session.panels.includes("transcript") || step;
    const targetLabel = visual.sound && !reveal ? '<span>Étiquette audio</span>' : en(item.answer);
    const targetButtons = session.order.map((index) => {
      const key = visual.keys[index];
      const [,label,,x,y] = board.zones.find(([id]) => id === key);
      const pressed = session.visualTarget === key;
      const letter = "ABCD"[session.order.indexOf(index)];
      const right = step && key === visual.answerKey;
      return '<button class="map-pin' + (right ? " right-pin" : "") + '" data-zone="' + key + '" type="button" style="--x:' +
        (100*x/320) + '%;--y:' + (100*y/332) + '%" aria-label="Repère ' + letter + (right ? ' : ' + esc(label) : "") +
        '" aria-pressed="' + pressed + '"' + (step ? " disabled" : "") + '>' + letter + (right ? "<span>✓</span>" : "") + '</button>';
    }).join("");
    return '<p class="field-note">' + esc(board.note) + '</p>' +
      (visual.sound ? '<div class="audio-controls">' + btn("Écouter","speak") + btn("Au ralenti","slow","ghost") +
        (!reveal ? btn("Transcription","transcript","ghost") : "") + '</div>' : '<p class="visual-cue">' + en(item.audio) + '</p>') +
      (!step ? '<div class="map-controls"><button class="field-label" type="button" data-action="arm-label" aria-pressed="' + Boolean(session.labelArmed) + '">' +
        targetLabel + '</button><button type="button" class="drag-handle" data-drag-label aria-label="Faire glisser l’étiquette vers un repère">⠿</button>' +
        btn("Annuler","clear-label","ghost") + '</div><p class="field-note">Sélectionne l’étiquette puis touche un repère, ou utilise la poignée.</p>' : "") +
      '<div class="visual-board" aria-label="' + esc(board.title) + '"><svg viewBox="0 0 320 332" aria-hidden="true" focusable="false">' +
      board.image + '</svg>' + targetButtons + '</div>' +
      (!step ?
        '<button class="primary" type="button" data-action="check-zone"' + (session.visualTarget ? "" : " disabled") + '>Valider le repère</button>' : "");
  }
  function drag(root, drop) {
    let active;
    function clean() {
      active?.handle.classList.remove("dragging");
      active?.ghost.remove();
      active = null;
    }
    root.addEventListener("pointerdown",(event) => {
      const handle = event.target.closest("[data-drag-label]");
      if (!handle || event.button > 0) return;
      clean();
      const ghost = document.createElement("span");
      ghost.className = "drag-ghost";
      ghost.textContent = (handle.closest(".map-controls") || root).querySelector(".field-label")?.textContent || "Étiquette";
      ghost.style.transform = "translate(" + event.clientX + "px," + event.clientY + "px)";
      document.body.append(ghost);
      active = { handle,ghost,id:event.pointerId };
      handle.classList.add("dragging");
      if (event.isTrusted) handle.setPointerCapture?.(event.pointerId);
      event.preventDefault();
    });
    root.addEventListener("pointermove",(event) => {
      if (active?.id === event.pointerId) active.ghost.style.transform = "translate(" + event.clientX + "px," + event.clientY + "px)";
    });
    root.addEventListener("pointerup",(event) => {
      if (active?.id !== event.pointerId) return;
      const target = document.elementFromPoint(event.clientX,event.clientY)?.closest("[data-zone]");
      const label = active.handle.dataset.mapDrag;
      clean();
      if (target) drop(target.dataset.zone,label);
    });
    root.addEventListener("pointercancel",clean);
    root.addEventListener("lostpointercapture",clean);
  }
  window.FRE_IMMERSIVE = { esc,en,isEnglish,mixed,radioAudio,message,conversationMarkup,boardMarkup,drag };
}());
