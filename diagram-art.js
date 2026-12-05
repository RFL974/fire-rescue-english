(function () {
  "use strict";
  const { boards } = window.FRE_BOARDS;

  function body(back) {
    const id = back ? "posterior" : "anterior";
    return `<defs><linearGradient id="${id}" x2="1" y2=".43" gradientUnits="objectBoundingBox">
      <stop stop-color="#6b94a7"/><stop offset=".52" stop-color="#b1ccd3"/><stop offset="1" stop-color="#577990"/>
    </linearGradient></defs>
    <g fill="none" stroke="#688ca5" opacity=".28">
      <path d="M37 48h23m-12-11v22m212-11h23m-11-11v22M37 286h23m-12-11v22m212-11h23m-11-11v22"/>
      <path d="M160 12v305" stroke-dasharray="3 7"/>
    </g>
    <ellipse cx="160" cy="316" rx="66" ry="7" style="fill:#061622;stroke:none" opacity=".8"/>
    <g fill="url(#${id})" stroke="#c5e0e6" stroke-width="1.15" stroke-linejoin="round">
      <path d="M145 51q1 14-10 20l-16 5q-11 3-16 14l-11 30-7 32-6 28-7 15c-3 6-4 18-3 23 1 4 5 4 7 0l4-13-1 16q0 5 4 4 5-2 7-14l3-24 13-27 9-27 10-19 2 28-4 29q-7 19-4 42l9 37 2 29-3 16-10 12q-4 6 3 8h26q5-1 5-8l-1-21 7-39 4-28 4 28 7 39-1 21q0 7 5 8h26q7-2 3-8l-10-12-3-16 2-29 9-37q3-23-4-42l-4-29 2-28 10 19 9 27 13 27 3 24q2 12 7 14 4 1 4-4l-1-16 4 13c2 4 6 4 7 0 1-5 0-17-3-23l-7-15-6-28-7-32-11-30q-5-11-16-14l-16-5q-11-6-10-20Z"/>
      <path d="M143 40q-6-4-5 5l5 8 3-1q4 13 14 14 10-1 14-14l3 1 5-8q1-9-5-5l1-9q0-13-10-18-8-4-16 0-10 5-10 18Z"/>
    </g>
    <g fill="#1e455d" opacity=".24">
      <path d="M121 82q-14 3-22 28l-8 39-9 31 16-25 16-42 9-17Z"/>
      <path d="M199 82q14 3 22 28l8 39 9 31-16-25-16-42-9-17Z"/>
      <path d="M130 182q2 28 15 45l-4 49-7 21-1-43-13-44Z"/>
      <path d="M190 182q-2 28-15 45l4 49 7 21 1-43 13-44Z"/>
    </g>
    <g fill="none" stroke="#335a6e" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
      ${back ? `<path d="M148 57q12 11 24 0m-21 5-7 18m25-18 7 18M160 74v90m-5-82q-19 0-29 19l21 14 4-15m14-18q19 0 29 19l-21 14-4-15m-36 37 20 12m34-12-20 12m-39 37q14 11 28 5m8 0q14 6 28-5m-59 70q-7 18 2 38m50-38q7 18-2 38"/>` :
      `<path d="M148 38l7-1m10 0 7 1m-13 3-1 7 4 1m-7 6q5 2 10 0M150 66l-5 13m25-13 5 13m-43 4q16-2 24 8m32-8q-16-2-24 8m-34 25q12 7 28 1m32-1q-12 7-28 1m-29 21q11 6 23 7m31-7q-11 6-23 7m-4-23v34m-3 5q3 3 6 0m-25 15q8 11 18 15m30-15q-8 11-18 15"/>`}
      <path d="M98 126q4 4 10 5m104 0q6-1 10-5m-144 58 11 3m142 0 11-3m-110 54q6-5 13 0m30 0q7-5 13 0m-59 61q8-2 18 0m26 0q10-2 18 0"/>
    </g>`;
  }
  boards.front.image = body(false);
  boards.back.image = body(true);

  boards.aircraft.image = `<g stroke="#c1d9e8" stroke-width="1.25" stroke-linejoin="round">
    <path d="M141 112 39 177l-9-7v18l12 9 101-26h34l101 26 12-9v-18l-9 7-102-65Z" fill="#809caf"/>
    <path d="m148 240-46 36-2 13 47-14h26l47 14-2-13-46-36Z" fill="#a5becb"/>
    <path d="M159 13c-16 10-24 37-24 73v86l7 64 10 47q8 11 16 0l10-47 7-64V86c0-36-8-63-24-73Z" fill="#b9d1db"/>
    <path d="M159 19q-17 17-17 55v89l9 65 9 38Z" fill="#e1edf0" stroke="none"/>
    <path d="M161 19q16 17 16 55v89l-9 65-7 38Z" fill="#80a1b3" stroke="none"/>
    <path d="M146 54q14-9 28 0v9q-14-6-28 0Z" fill="#203849"/>
    <path d="m156 247 3-20 5 21 2 29-7 8-3-12Z" fill="#52788f"/>
    <path d="M107 142h14v32h-14m92-32h14v32h-14" fill="#7e9bad"/>
    <rect x="88" y="141" width="27" height="48" rx="11" fill="#789aaa"/>
    <rect x="205" y="141" width="27" height="48" rx="11" fill="#789aaa"/>
    <ellipse cx="101.5" cy="150" rx="11" ry="6" fill="#294a60"/>
    <ellipse cx="218.5" cy="150" rx="11" ry="6" fill="#294a60"/>
  </g><g stroke="#3b637a" fill="none" stroke-width="1.15" stroke-linecap="round">
    <path d="m41 188 85-24m153 24-85-24M57 189l26-8m154 0 26 8M105 282l36-14m38 0 36 14M160 48v12m-17 75v62m34-62v62M96 161v20m11-20v20m106-20v20m11-20v20"/>
    <path d="M144 89v40m32-40v40" stroke-dasharray="2 5"/>
  </g><path d="m34 179 6 12" stroke="#edb281" stroke-width="3"/><path d="m286 179-6 12" stroke="#83e6c6" stroke-width="3"/>`;

  boards.profile.image = `<g stroke="#c4dce6" stroke-width="1.3" stroke-linejoin="round">
    <path d="m246 133 26-61q4-6 12-4l14 3-13 63-19 10Z" fill="#acc6d1"/>
    <path d="M20 151c12-12 22-25 38-28l187-1q20 0 41 16l21 7 6 4-28 14q-93 8-235 3-19-1-30-8Z" fill="#b9d0dc"/>
    <path d="M21 155q116 12 264 2l23-8-22 13q-109 8-236 3-18-1-29-8Z" fill="#5b8399" stroke="none"/>
    <path d="m42 137 11-9 13-2 6 6-4 5Z" fill="#1c4056"/>
    <path d="M92 135h13v23H92zm129-2h10v21h-10z" fill="#9db9ca" stroke="#486c80"/>
    <path d="m253 147 47-17h11l-23 18Z" fill="#90aebc"/>
    <path d="m127 153 94 31-14 9-96-31Z" fill="#8dabbd"/>
    <rect x="147" y="166" width="39" height="18" rx="8" fill="#bed5e0"/><path d="M154 168v14" fill="none" stroke="#416c83"/>
  </g><g fill="none" stroke-linecap="round">
    <path d="M114 141h99" stroke="#294c62" stroke-width="3" stroke-dasharray="1 5"/>
    <path d="M57 137v-9m208-17 9-23m-135 76 63 22" stroke="#678ba0" stroke-width="1.3"/>
    <path d="M78 164v36m7-30-7 23m104-10v20m-7-18 7 14m6-11-6 11" stroke="#b4ccd8" stroke-width="3"/>
  </g><g fill="#253b48" stroke="#a8c1d0" stroke-width="1.15">
    <circle cx="78" cy="205" r="7"/><circle cx="178" cy="205" r="9"/><circle cx="191" cy="205" r="7"/>
    <circle cx="78" cy="205" r="2"/><circle cx="178" cy="205" r="3"/><circle cx="191" cy="205" r="2"/>
  </g><path d="M29 217h267" style="fill:none;stroke:#7195a4;stroke-width:1;opacity:.5"/>`;

  boards.aerodrome.image = `<g stroke-linejoin="round">
    <rect x="12" y="13" width="296" height="306" rx="13" fill="#243f47" stroke="#426674"/>
    <path d="M65 26v281m28-271v220m183-224v242M21 107h72m-74 98h72m107 75h101m-81-245h82" fill="none" stroke="#35565e" stroke-dasharray="3 4"/>
    <path d="M122 22h58v285h-58Z" fill="#2b3846" stroke="#a3b0b8"/>
    <path d="M188 91h51v145q0 11-11 11h-39" fill="none" stroke="#596574" stroke-width="21"/>
    <path d="M188 91h51v145q0 11-11 11h-39" fill="none" stroke="#dbba77" stroke-dasharray="9 3"/>
    <path d="M244 127h54v83h-54Zm-33 10h33v64h-33Z" fill="#5c6e7c" stroke="#879cab"/>
    <path d="M249 143h44m-44 25h44m-44 26h44m-11-57v64" fill="none" stroke="#e1c383" stroke-width="1.3"/>
    <ellipse cx="283" cy="168" rx="15" ry="10" fill="none" stroke="#ffd99d" stroke-dasharray="2 3"/>
    <path d="M282 161v14m-7-5 7-4 7 4" fill="none" stroke="#fff0bd" stroke-width="1.3"/>
    <path d="M127 33h48m-48 5h48m-48 251h48m-48 5h48M150 54v219" fill="none" stroke="#eef3f6" stroke-width="2.1" stroke-dasharray="11 4"/>
    <path d="M127 45v240m48-240v240" fill="none" stroke="#a3b9c9" stroke-width="1"/>
    <path d="M209 82v17m5-17v17" fill="none" stroke="#ffe0a6" stroke-width="2"/>
    <rect x="274" y="97" width="31" height="24" rx="3" fill="#9ebac7" stroke="#cadbe0"/>
    <path d="M273 103h-16v14m46 4v7" fill="none" stroke="#97b1bf" stroke-width="2.25"/>
    <path d="M19 54h48v38H19Z" fill="#7395aa" stroke="#afc7d4"/>
    <path d="M24 64h37m-37 7h37m-37 7h37m-37 7h37" stroke="#acc1ca" stroke-width="1.2"/>
    <circle cx="45" cy="148" r="13" fill="#adc4cf" stroke="#d1e0e5"/>
    <path d="m39 143 7-4 7 4v9l-7 5-7-5Z" fill="#486d86" stroke="#d0dbe0"/>
    <path d="M24 229h48v38H24Z" fill="#b68e70" stroke="#ebbf8f"/>
    <path d="M28 257h40m-33-4v-16h10v16m6 0v-16h10v16" fill="none" stroke="#5d4739" stroke-width="2"/>
    <path d="M20 279h56m-56 7h56" stroke="#8098a3" opacity=".6"/>
  </g>`;

  const bays = `<g fill="#132f40" stroke="#405c70">
    <rect x="14" y="19" width="124" height="111" rx="13"/><rect x="181" y="19" width="124" height="111" rx="13"/>
    <rect x="14" y="161" width="155" height="135" rx="13"/><rect x="181" y="161" width="124" height="135" rx="13"/>
  </g>`;
  boards.medicalKit.image = bays + `<g stroke="#b9d2dc" stroke-width="1.4" stroke-linejoin="round">
    <path d="M49 53V39q0-6 7-6h32q7 0 7 6v14" fill="none" stroke-width="4"/>
    <rect x="28" y="48" width="90" height="63" rx="12" fill="#a96947" stroke="#f4b783"/>
    <rect x="38" y="67" width="70" height="35" rx="8" fill="#644837" stroke="#cd9170"/>
    <path d="M42 60h63m-61 30h17m17-10v14m-7-7h14" fill="none" stroke="#ffc89e" stroke-width="2"/>
    <rect x="206" y="42" width="79" height="54" rx="7" fill="#8c9fa7"/>
    <path d="M232 42V31h24v11" fill="none" stroke-width="5"/>
    <rect x="214" y="51" width="62" height="30" rx="4" fill="#122d3a" stroke="#486c80"/>
    <path d="M221 69h11l6-8 7 13 7-8h14" fill="none" stroke="#91ecd3" stroke-width="1.8"/>
    <path d="M222 89h12m7 0h8m7 0h12" stroke="#294758" stroke-width="2"/>
    <rect x="24" y="203" width="129" height="25" rx="7" fill="#82a7b3"/>
    <path d="M34 205h109m-69 4v14m38-14v14" stroke="#d6e9e9"/>
    <path d="m42 228 88 34m14-34-100 34m-5-1h98" fill="none" stroke="#e3ae77" stroke-width="4"/>
    <circle cx="42" cy="268" r="8" fill="#263e4d"/><circle cx="139" cy="268" r="8" fill="#263e4d"/>
    <rect x="220" y="188" width="32" height="80" rx="13" fill="#a5c4c0"/>
    <path d="M228 189v-14h16v14m-26 48h36" fill="none" stroke="#d4e6d9"/>
    <path d="M232 175v-5m-7 1h16m6 10h12" fill="none" stroke="#d4b28b" stroke-width="3"/>
    <path d="M230 204v39m11-39v39" stroke="#527b81"/>
  </g>`;
  boards.stationKit.image = bays + `<g stroke="#b9d4df" stroke-width="1.4" stroke-linejoin="round">
    <rect x="44" y="29" width="84" height="94" rx="5" fill="#6c8ea0"/>
    <path d="M52 34h68v89H52Z" fill="#3c687d"/><path d="M83 34v89m-24-76h17m13 0h19m-49 5h17m13 0h19m-44 25h8m23 0h8" stroke="#bed5de" fill="none"/>
    <rect x="213" y="41" width="40" height="72" rx="7" fill="#426277"/>
    <path d="M219 42V21h4v21" fill="none" stroke-width="3"/><rect x="219" y="54" width="28" height="14" rx="2" fill="#8bc4af"/>
    <path d="M221 77h24m-24 6h24m-24 6h24m-24 6h15" stroke="#adcad4"/>
    <circle cx="85" cy="231" r="38" fill="#9f724d" stroke="#e9b888"/>
    <path d="M88 201a30 30 0 1 0 27 28 25 25 0 1 1-28-23 20 20 0 1 0 18 20 15 15 0 1 1-18-15" fill="none" stroke="#edc49d" stroke-width="2"/>
    <path d="m110 247 16 12 12 3 3-6-11-7-15-11Z" fill="#9cb1bf"/>
    <path d="M202 194h83v36h-83Zm-11 38h105v13H191Z" fill="#a28771" stroke="#d8b493"/>
    <path d="M208 203h71m-71 10h71m-71 9h71m-84 47v-24m96 24v-24m-86-52v39m76-39v39" stroke="#d6c5a9" fill="none" stroke-width="2.5"/>
  </g>`;

  boards.softKit.image = bays + `<g stroke="#c5dae0" stroke-width="1.25" stroke-linejoin="round">
    <path d="M37 67q11-16 31-16h28v40H69q-26 0-32-12Z" fill="#849eaa"/>
    <ellipse cx="93" cy="72" rx="22" ry="25" fill="#b8cbd0"/>
    <ellipse cx="93" cy="72" rx="9" ry="11" fill="#456275"/>
    <path d="M45 77q-8 22-18 25h39q7-4 9-13" fill="#cfdbd9"/>
    <rect x="200" y="46" width="82" height="62" rx="6" fill="#829eac"/>
    <rect x="208" y="53" width="65" height="46" rx="3" fill="#b8cbd0"/>
    <path d="M216 61h49m-49 6h49m-49 6h49m-49 6h49m-49 6h49m-49 6h49" stroke="#688891" opacity=".8"/>
    <path d="M62 275q-10-25-14-38-11-3-15-16-3-6 3-9 7-2 17 10l5-42q2-9 8-7 6 1 5 10l2 17 10-28q4-6 10-3 5 2 3 10l-6 28 11-22q5-6 10-3 4 3 0 11l-8 25 11-13q5-5 9-2 4 4 1 9l-8 22-13 30Z" fill="#739ca6"/>
    <path d="M60 252q8-11 38-15m-38 35 38-8" fill="none" stroke="#aed5d4"/>
    <path d="M198 204 279 197l12 12 1 53-80 8-16-13Z" fill="#a5896e"/>
    <path d="m198 204 17 12 76-7m-76 6-1 54m10-54 1 52m8-53 2 53m8-54 2 53m8-54 2 53m8-54 2 53m8-54 2 53" fill="none" stroke="#e0c3a6"/>
  </g>`;

  boards.toolsKit.image = bays + `<g stroke="#c5dae0" stroke-width="1.25" stroke-linejoin="round">
    <path d="M41 54q17-13 65-10l11 58q-25 16-69 4Z" fill="#8ca7b4"/>
    <path d="M51 62q17-9 45-10l8 42q-20 11-47 7Z" fill="#294b5d"/>
    <path d="M99 48q23 3 25 30 1 26-18 28m-51-7q-20 11-13 20 9 10 39 5" fill="none" stroke="#9cd0d3" stroke-width="2.4"/>
    <path d="M207 39h15l14 64-4 13-7-2-4-10-18-57Z" fill="#a3bbc3"/>
    <path d="M209 49l11-3 5 20-11 2Z" fill="#25495b"/><circle cx="221" cy="76" r="3" fill="#abcdbf"/>
    <path d="M47 227q7-27 26-44 12-10 23 0 22 17 27 44-32 28-76 0Z" fill="#678f99"/>
    <path d="M51 226q36 8 68 0m-65-5 13-13 21-19 20 22m-44 28q0 12 12 13 27 3 31 16" stroke="#a8d7ce" fill="none" stroke-width="2"/>
    <path d="M202 211h83v49h-83Z" fill="#907d64" stroke="#e6c6a2"/>
    <path d="m202 211 12-9h73l-2 9m-76 8v33m7-33v33m7-33v33m7-33v33m7-33v33m7-33v33m7-33v33m7-33v33m7-33v33m7-33v33" stroke="#dbbd9e" fill="none"/>
  </g>`;

  // Preserve the coordinate system of all detailed views; the linework describes
  // surface features and does not illustrate care techniques.
  const detailedLinework = {
    face:'M130 132q11-12 24-5m12 0q13-7 24 5m-51 49q8 3 14-1m14 0q6 4 14 1m-53 34q6 15 22 25m42-25q-6 15-22 25',
    throat:'M131 95q11 31 20 46m38-46q-11 31-20 46m-25 30q-23-8-42-6m74 6q23-8 42-6',
    abdomen:'M114 111q12 14 23 21m69-21q-12 14-23 21m-58 68q12 17 24 18m46-18q-12 17-24 18',
    backDetail:'M132 68q-19 6-38 20m94-20q19 6 38 20m-78 93-23 27m47-27 23 27',
    hand:'M138 221q12 14 12 25m-3-54q22 1 34 14 13 13 24 12m-82-80 17-2m10-43 27-1m18 15 23 4m15 33 17 5',
    handBack:'M127 127l16-3m8-47 25-2m19 20 24 4m15 37 17 3m-121 71 16 13',
    arm:'M142 67q-20 36-12 58m39-34q-3 30-11 38m-20 39q6 29 9 65m22-56q4 21-2 42',
    leg:'M127 65q12 36 17 59m48-72q-5 40-20 65m-22 40q-5 19 0 31m24-23q4 23-5 62m-20 49q5 14 2 24',
    chest:'M129 91q12 4 23 10m39-10q-12 4-23 10m-65 49q23-19 49-10m65 10q-23-19-49-10m-60 25q23-12 41-10m63 10q-23-12-41-10m-59 31q19-7 39-2m57 2q-19-7-39-2',
    bodySide:'M168 32q15-9 24 11m-35 45q2 11 19 17m-36 37q17 10 40 4m-22 69q0 19 15 37m-31 31q8 11 11 20',
    legBack:'M96 53q12 19 20 50m108-50q-12 19-20 50m-102 44q13-9 31-5m65 5q-13-9-31-5m-61 36q-5 43 7 62m100-62q5 43-7 62',
    foot:'M112 83q7-14 17-7m22 13 13 8m18 1 12 8m9 0 9 8m9-2 7 9m-72 35q12 30 10 56',
    sole:'M123 109q37 28 99 23m-93 27q24 8 46 7m-44 82q18-20 42-10'
  };
  for (const [id,path] of Object.entries(detailedLinework)) {
    if (boards[id]) boards[id].image += '<path class="art-contour" d="' + path + '"/>';
  }
}());
