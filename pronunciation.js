(function () {
  "use strict";
  function tokenAt(doc,x,y,root) {
    const point = doc.caretPositionFromPoint?.(x,y);
    const range = point ? null : doc.caretRangeFromPoint?.(x,y);
    const node = point?.offsetNode || range?.startContainer;
    const offset = point?.offset ?? range?.startOffset;
    const phrase = node?.parentElement?.closest('[lang^="en"]');
    if (node?.nodeType !== 3 || !phrase || !root.contains(phrase)) return null;
    const parts = node.textContent.matchAll(/[\p{L}\p{N}]+(?:[’'.-][\p{L}\p{N}]+)*/gu);
    for (const match of parts) {
      if (offset >= match.index && offset <= match.index + match[0].length) {
        return { word:match[0], phrase:phrase.textContent.trim(), node:phrase };
      }
    }
    return null;
  }
  function install(root, { play, translation, onAssist, blockedTranslation, conventional, delay = 520 }) {
    const panel = document.getElementById("pronunciation");
    let press = null;
    let current = null;
    let noClickUntil = 0;
    let blockTarget = null;
    let opener = null;
    const form = panel.querySelector("[data-sound-word]");
    const definition = panel.querySelector("[data-sound-definition]");
    const hint = panel.querySelector("[data-sound-standard]");
    function show(token, button) {
      current = token;
      opener = button;
      form.textContent = current.word;
      const meaning = !blockedTranslation() && translation(current.word);
      definition.textContent = meaning || "";
      definition.hidden = !meaning;
      const radioKey = /^\d$/.test(current.word) ? ["zero","one","two","three","four","five","six","seven","eight","nine"][Number(current.word)] : current.word.toLowerCase();
      const specific = current.radio && window.FRE_FIELD.pronunciation[radioKey];
      hint.textContent = specific ? "Convention : " + specific + ". Voix de synthèse indicative." : "";
      hint.hidden = !specific;
      panel.hidden = false;
      if (opener) panel.querySelector("[data-close-sound]").focus();
    }
    function close() {
      panel.hidden = true;
      if (opener?.isConnected) opener.focus();
      current = null;
      opener = null;
    }
    function stopPress() { clearTimeout(press?.timer); press = null; }
    function speak(value,slow) {
      if (current) { onAssist(); play(value,slow,current.radio); }
    }
    root.addEventListener("pointerdown",(event) => {
      stopPress();
      if (!event.isPrimary || event.button > 0 || event.target.closest("[data-drag-label],input,textarea,select")) return;
      const english = event.target.closest('[lang^="en"]');
      if (!english) return;
      const token = tokenAt(document,event.clientX,event.clientY,root);
      if (!token && !english.textContent.trim().match(/^[\p{L}\p{N}]+(?:[’'.-][\p{L}\p{N}]+)*$/u)) return;
      const entry = token || { word:english.textContent.trim(),phrase:english.textContent.trim(),node:english };
      entry.radio = conventional();
      press = { entry,x:event.clientX,y:event.clientY,id:event.pointerId,opened:false };
      press.timer = setTimeout(() => {
        if (!press) return;
        press.opened = true;
        noClickUntil = Date.now() + 1400;
        blockTarget = press.entry.node.closest("button") || press.entry.node;
        show(press.entry,null);
      },delay);
    },true);
    window.addEventListener("pointermove",(event) => {
      if (press?.id === event.pointerId && Math.hypot(event.clientX-press.x,event.clientY-press.y) > 10) stopPress();
    },{ passive:true });
    window.addEventListener("pointerup",(event) => {
      if (press?.id !== event.pointerId) return;
      if (press.opened) { noClickUntil = Date.now() + 650; speak(press.entry.word,false); }
      stopPress();
    },true);
    window.addEventListener("pointercancel",stopPress,true);
    window.addEventListener("scroll",stopPress,{ capture:true,passive:true });
    root.addEventListener("contextmenu",(event) => {
      if ((press && event.target.closest('[lang^="en"]')) || (Date.now() < noClickUntil && blockTarget?.contains(event.target))) event.preventDefault();
    },true);
    root.addEventListener("click",(event) => {
      if (Date.now() < noClickUntil && blockTarget?.contains(event.target)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },true);
    panel.addEventListener("click",(event) => {
      const target = event.target.closest("button");
      if (!target || !current) return;
      if (target.hasAttribute("data-close-sound")) close();
      else if (target.dataset.sound === "phrase") speak(current.phrase,false);
      else if (target.dataset.sound) speak(current.word,target.dataset.sound === "slow");
    });
    document.addEventListener("keydown",(event) => { if (event.key === "Escape" && !panel.hidden) close(); });
    return { close, openLine(button) {
      const candidates = [...root.querySelectorAll('#view [lang^="en"]')].map((node) => node.textContent.trim()).filter(Boolean);
      if (!candidates.length) return false;
      const phrase = candidates[0];
      show({ word:phrase.split(/\s+/)[0],phrase,radio:conventional() },button);
      return true;
    } };
  }
  window.FRE_PRONUNCIATION = { install, tokenAt };
}());
