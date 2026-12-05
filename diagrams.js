(function () {
  "use strict";
  const { boards } = window.FRE_BOARDS;
  const seen = new Set();
  const hintKey = "fire-rescue-english.visual-gestures";
  try {
    const saved = JSON.parse(localStorage.getItem(hintKey));
    if (Array.isArray(saved)) for (const kind of saved) seen.add(kind);
  } catch { /* The cues still disappear for the current visit. */ }

  function used(kind) {
    if (seen.has(kind)) return;
    seen.add(kind);
    try { localStorage.setItem(hintKey,JSON.stringify([...seen])); } catch { /* Optional preference. */ }
  }

  function cue(kind) {
    if (seen.has(kind)) return "";
    return '<p class="diagram-cue"><svg viewBox="0 0 42 17" aria-hidden="true"><rect class="cue-token" x="1" y="5" width="12" height="7" rx="3"/>' +
      '<path d="M17 8.5h11m-4-3 4 3-4 3"/><rect x="32" y="2.5" width="9" height="12" rx="4"/></svg>' +
      'Glisse l’étiquette ou touche-la puis touche la zone.</p>';
  }

  // Dimensions of the highlight in the 320 × 332 drawing coordinate system.
  // The actual controls retain a 44 CSS pixel hit area at narrow widths.
  const shapes = {
    front:{head:[38,51],neck:[32,23],"r-shoulder":[38,27,-25],"l-shoulder":[38,27,25],
      chest:[60,42],abdomen:[58,45],"r-upper-arm":[27,50,21],"l-upper-arm":[27,50,-21]},
    back:{"upper-back":[66,50],"lower-back":[61,44],"r-calf":[32,51],"l-calf":[32,51]},
    aircraft:{nose:[34,44],fuselage:[41,72],"l-engine":[32,57],"r-engine":[32,57],
      "l-wingtip":[34,28,-17],"r-wingtip":[34,28,17],tail:[33,54],"l-tail":[48,23,-21]},
    profile:{"flight-deck":[42,25],cabin:[95,31],door:[22,37],vertical:[33,49,22],"nose-gear":[37,33],"main-gear":[46,42]},
    aerodrome:{runway:[47,129],threshold:[51,23],taxiway:[33,60],apron:[43,61],stand:[41,43],
      holding:[32,30],tower:[32,32],hangar:[47,45],station:[53,46],terminal:[39,33]},
    medicalKit:{bag:[99,75],monitor:[79,63],stretcher:[136,45],oxygen:[30,97]},
    stationKit:{locker:[90,108],radio:[45,77],hose:[84,77],bench:[105,59]},
    softKit:{bandage:[66,53],dressing:[67,53],gloves:[64,72],blanket:[94,60]},
    toolsKit:{mask:[63,68],splint:[94,33],cuff:[86,64],thermometer:[43,67,30]}
  };
  const escape = (value) => String(value).replace(/[&<>"']/g,(char) =>
    ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);

  function render(boardId,keys,{ selected = [], correct = [], marks = {}, editable = true, reveal = false, details = true } = {}) {
    const board = boards[boardId];
    const zones = keys.map((key,index) => {
      const [,label,,x,y] = board.zones.find(([id]) => id === key);
      const [width,height,angle = 0] = shapes[boardId]?.[key] || [33,31];
      const picked = selected.includes(key);
      const expected = correct.includes(key);
      const style = '--x:' + (100*x/320) + '%;--y:' + (100*y/332) + '%;--w:' + (100*width/320) +
        '%;--h:' + (100*height/332) + '%;--angle:' + angle + 'deg';
      const spatial = (y < 114 ? "en haut" : y > 222 ? "en bas" : "au milieu") +
        (x < 141 ? " à gauche" : x > 179 ? " à droite" : " au centre");
      const name = reveal ? label : "Zone " + (index + 1) + " du dessin, " + spatial;
      const symbol = expected ? "✓" : marks[key] || (picked ? "●" : "");
      const highlight = '<span class="diagram-shape' + (expected ? " expected" : "") + (picked ? " picked" : "") +
        '" style="' + style + '" aria-hidden="true">' + (symbol ? '<span>' + escape(symbol) + '</span>' : '') + '</span>';
      const button = editable ? '<button class="diagram-zone" type="button" data-zone="' + key + '" style="' + style +
        '" aria-label="' + escape(name) + '" aria-pressed="' + picked + '"></button>' : "";
      return highlight + button;
    }).join("");
    return '<figure class="diagram' + (details ? "" : " diagram-inline") + '"><div class="visual-board diagram-board" role="group" aria-label="' +
      escape(board.title) + '"><svg class="diagram-art" viewBox="0 0 320 332" aria-hidden="true" focusable="false">' + board.image + '</svg>' + zones +
      '</div>' + (details ? '<figcaption>' + escape(board.title) + '</figcaption>' : "") + '</figure>';
  }

  function targetAt(scope,x,y) {
    const hit = document.elementFromPoint(x,y)?.closest("[data-zone]:not([disabled])");
    if (!hit || !scope.contains(hit)) return null;
    const board = hit.closest(".diagram-board");
    if (!board) return hit;
    // At small sizes a joint and the region beside it can share a few hit pixels.
    let nearest = hit;
    let distance = Infinity;
    for (const candidate of board.querySelectorAll("[data-zone]")) {
      const rect = candidate.getBoundingClientRect();
      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) continue;
      const measure = Math.hypot(x - (rect.left + rect.width/2),y - (rect.top + rect.height/2));
      if (measure < distance) { distance = measure; nearest = candidate; }
    }
    return nearest;
  }

  function install(root,drop) {
    let drag;
    let ignoreClick;
    let frame;
    const nav = document.querySelector(".bottom-nav");
    function clear() {
      cancelAnimationFrame(frame);
      frame = undefined;
      drag?.scope.classList.remove("drag-active");
      drag?.over?.classList.remove("drop-hover");
      drag?.ghost?.remove();
      drag = null;
    }
    function hover(target) {
      if (target === drag.over) return;
      drag.over?.classList.remove("drop-hover");
      target?.classList.add("drop-hover");
      drag.over = target;
    }
    function scrollWhileDragging() {
      if (!drag?.ghost) return;
      if (!drag.chip.isConnected) { clear(); return; }
      const top = 118;
      const bottom = Math.min(window.visualViewport?.height || innerHeight,nav?.getBoundingClientRect().top || innerHeight) - 48;
      const y = drag.point.y;
      const delta = y > bottom ? Math.min(12,(y-bottom)/3) : y < top ? Math.max(-12,(y-top)/3) : 0;
      if (delta) {
        window.scrollBy(0,delta);
        hover(targetAt(drag.scope,drag.point.x,y));
      }
      frame = requestAnimationFrame(scrollWhileDragging);
    }
    root.addEventListener("pointerdown",(event) => {
      ignoreClick = null;
      const chip = event.target.closest("[data-drag-label]");
      if (!chip || chip.disabled || !event.isPrimary || event.button > 0) return;
      clear();
      const scope = chip.closest(".diagram-activity");
      if (scope) drag = {chip,scope,id:event.pointerId,x:event.clientX,y:event.clientY};
    });
    window.addEventListener("pointermove",(event) => {
      if (drag?.id !== event.pointerId) return;
      if (!drag.chip.isConnected || document.getElementById("pronunciation")?.hidden === false) { clear(); return; }
      drag.point = { x:event.clientX,y:event.clientY };
      if (!drag.ghost) {
        if (Math.hypot(event.clientX - drag.x,event.clientY - drag.y) <= 10) return;
        const ghost = document.createElement("span");
        ghost.className = "drag-ghost";
        ghost.setAttribute("aria-hidden","true");
        ghost.textContent = drag.chip.textContent.trim();
        document.body.append(ghost);
        drag.ghost = ghost;
        drag.scope.classList.add("drag-active");
        frame = requestAnimationFrame(scrollWhileDragging);
        if (event.isTrusted && !drag.chip.hasPointerCapture?.(event.pointerId)) drag.chip.setPointerCapture?.(event.pointerId);
      }
      drag.ghost.style.transform = "translate(" + event.clientX + "px," + event.clientY + "px)";
      hover(targetAt(drag.scope,event.clientX,event.clientY));
    },{passive:true});
    window.addEventListener("pointerup",(event) => {
      if (drag?.id !== event.pointerId) return;
      if (!drag.ghost) { clear(); return; }
      const {scope,chip} = drag;
      const target = targetAt(scope,event.clientX,event.clientY);
      ignoreClick = {chip,zone:target?.dataset.zone,until:Date.now() + 450};
      clear();
      if (target) drop(target.dataset.zone,chip.dataset.mapDrag);
    });
    window.addEventListener("pointercancel",(event) => { if (drag?.id === event.pointerId) clear(); });
    root.addEventListener("lostpointercapture",(event) => { if (drag?.id === event.pointerId) clear(); });
    window.addEventListener("scroll",() => { if (drag && !drag.ghost) clear(); },{capture:true,passive:true});
    document.addEventListener("visibilitychange",() => { if (document.hidden) clear(); });
    window.addEventListener("blur",clear);
    root.addEventListener("click",(event) => {
      if (!ignoreClick || event.detail === 0 || Date.now() >= ignoreClick.until) return;
      const zone = event.target.closest("[data-zone]");
      if (ignoreClick.chip.contains(event.target) || zone && zone.dataset.zone === ignoreClick.zone) {
        ignoreClick = null;
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },true);
  }
  window.FRE_DIAGRAMS = {render,install,cue,used,targetAt};
}());
