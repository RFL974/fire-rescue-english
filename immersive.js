(function () {
  "use strict";
  const field = window.FRE_FIELD;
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
  function visualPrompt(item) {
    const { boardId,sound } = item.visual;
    if (!sound) return "Place le mot au bon endroit.";
    if (["aircraft","profile"].includes(boardId)) return "Écoute, puis touche la partie de l’avion mentionnée.";
    if (boardId === "aerodrome") return "Écoute, puis touche l’endroit indiqué sur le plan.";
    if (["medicalKit","stationKit","softKit","toolsKit"].includes(boardId)) return "Écoute, puis touche le matériel mentionné.";
    return "Écoute, puis touche la partie du corps mentionnée.";
  }
  function diagramControls(session) {
    if (session.result) return "";
    return '<div class="diagram-actions"><button class="primary" type="button" data-action="check-zone"' +
      (session.visualTarget ? "" : " disabled") + '>Valider</button>' +
      (session.visualTarget ? btn("Retirer mon choix","clear-label","ghost") : "") + '</div>';
  }
  function anatomyReply(item,session) {
    const { board,keys } = item.anatomyDialogue;
    return '<div class="diagram-activity">' + diagram(board,keys,keys[0],session) + diagramControls(session) + '</div>';
  }
  function diagram(boardId,keys,answer,session) {
    return window.FRE_DIAGRAMS.render(boardId,keys,{
      selected:session.visualTarget ? [session.visualTarget] : [],
      correct:session.result ? [answer] : [], editable:!session.result, reveal:Boolean(session.result)
    });
  }
  function boardMarkup(item,session) {
    const { visual } = item;
    const { boardId,sound } = visual;
    const reveal = session.panels.includes("transcript") || session.result;
    const label = !sound && !session.result ?
      '<div class="diagram-labels"><button class="diagram-chip" type="button" data-action="arm-label" data-drag-label aria-pressed="' +
      Boolean(session.labelArmed) + '">' + en(item.answer) + '</button></div>' + window.FRE_DIAGRAMS.cue("word") : "";
    const audio = sound ? '<div class="audio-controls diagram-audio">' + btn(session.audioStatus?.heard ? "Réécouter" : "Écouter","speak") +
      btn("Au ralenti","slow","ghost") + (!reveal ? btn("Transcription","transcript","ghost") : "") + '</div>' : "";
    return '<div class="diagram-activity">' + audio + (reveal && sound ? '<p class="visual-cue"><small>Entraînement avec transcription</small>' + en(item.audio) + '</p>' : "") +
      (!sound && /^(?:My |I |It )/.test(item.audio) && !session.result ? '<p class="visual-cue">' + en(item.audio) + '</p>' : "") +
      label + diagram(boardId,visual.keys,visual.answerKey,session) + diagramControls(session) + '</div>';
  }
  window.FRE_IMMERSIVE = { esc,en,isEnglish,mixed,radioAudio,message,conversationMarkup,boardMarkup,visualPrompt };
}());
