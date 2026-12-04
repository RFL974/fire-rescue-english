(function () {
  "use strict";
  const synth = window.speechSynthesis;
  const voices = () => synth?.getVoices().filter((voice) => /^en(?:-|_)/i.test(voice.lang)) || [];
  function speak(text, { slow = false, preference = "", unavailable = () => {} } = {}) {
    if (!synth || !window.SpeechSynthesisUtterance) { unavailable(); return; }
    const options = voices();
    const preferred = options.find((voice) => voice.voiceURI === preference);
    const available = navigator.onLine === false ? options.filter((voice) => voice.localService) : options;
    if (navigator.onLine === false && !available.length) { unavailable(); return; }
    const voice = available.find((option) => option === preferred) ||
      available.find((option) => /^en-GB/i.test(option.lang) && option.localService) || available[0];
    const utterance = new window.SpeechSynthesisUtterance(text);
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || "en-GB";
    utterance.rate = slow ? 0.72 : 0.95;
    utterance.onerror = (event) => {
      if (!["canceled","interrupted"].includes(event.error)) unavailable();
    };
    synth.cancel();
    synth.speak(utterance);
  }
  window.FRE_AUDIO = { available:Boolean(synth && window.SpeechSynthesisUtterance), voices, speak };
}());
