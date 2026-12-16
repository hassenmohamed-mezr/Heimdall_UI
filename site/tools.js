// Home page, "What comes next": the four planned tools stay veiled until the visitor points at one (mouse, tap or
// keyboard). The drawings are cartoons that explain the idea; they are not results.
(() => {
  const root = document.querySelector('.tools');
  if (!root) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tools = [...root.querySelectorAll('.tool')];
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const r1 = n => Math.round(n * 10) / 10;

  // ---- shared pieces
  const tool = (x, y) => `<g><rect class="box" x="${x - 31}" y="${y - 31}" width="62" height="62" rx="16"/>
    <path d="M${x - 19} ${y}c7-9 13-12 19-12s12 3 19 12c-7 9-13 12-19 12s-12-3-19-12Z" fill="none" stroke="#F6F8F8" stroke-width="2"/><circle class="pup" cx="${x}" cy="${y}" r="5.5"/></g>`;
  const chips = (list, x, w, calm) => list.map((t, i) => {
    const y = 19 + i * 48;
    return `<path class="wire out-wire" d="M263 110C282 110 278 ${y + 18} ${x} ${y + 18}"/><g class="chip${calm === i ? ' calm' : ''}" data-i="${i}" style="--i:${i}"><rect x="${x}" y="${y}" width="${w}" height="36" rx="18"/><text x="${x + w / 2}" y="${y + 23}" font-size="13.5" text-anchor="middle">${t}</text></g>`;
  }).join('');
  const svg = (label, body) => `<svg class="art" viewBox="0 0 460 220" role="img" aria-label="${label}">${body}</svg>`;

  // ---- 1 pathology report
  const CASES = [['+', '+', '−', 'low'], ['+', '+', '−', 'high'], ['−', '−', '+', 'high'], ['−', '−', '−', 'high']];
  const report = svg('Drawing: a pathology report goes into the tool and one of four subtypes comes out',
    `<path class="wire" d="M150 110H201"/>
    <rect class="ghost" x="10" y="14" width="138" height="192" rx="8" fill="none" stroke="#C3CDD2" stroke-dasharray="5 5" stroke-width="1.4"/>
    <g class="enter"><path class="paper" d="M18 14H126L148 36V198a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V22a8 8 0 0 1 8-8Z"/><path d="M126 14V36H148" fill="#E8ECEE" stroke="#C3CDD2" stroke-width="1.4"/>
      <text x="24" y="38" font-size="11.5" font-weight="600">Pathology</text>
      <path d="M24 52H112M24 62H92" stroke="#DDE4E7" stroke-width="4" stroke-linecap="round"/>
      ${['ER', 'PR', 'HER2', 'Ki-67'].map((k, i) => `<text class="q" x="24" y="${92 + i * 28}" font-size="13">${k}</text><g class="mark4" style="--i:${i}"><rect x="82" y="${76 + i * 28}" width="52" height="22" rx="11" fill="#F5E4C0"/><text class="val" x="108" y="${92 + i * 28}" font-size="13" font-weight="600" text-anchor="middle"></text></g>`).join('')}
      <rect class="scan" style="--sy:112px" x="14" y="72" width="130" height="3" rx="1.5" fill="#D9930F"/></g>
    ${tool(232, 110)}${chips(['Luminal A', 'Luminal B', 'HER2-positive', 'Triple-negative'], 306, 150)}`);

  // ---- 2 biopsy tiles
  const cell = (x, y, r, bad) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${Math.round(rnd() * 180)})"><ellipse rx="${r1(r * (bad ? 1.25 : 1))}" ry="${r1(r)}" fill="${bad ? '#E7B7C8' : '#EBD3DE'}"/><circle cx="${r1(r * .12)}" r="${r1(r * (bad ? .62 : .4))}" fill="${bad ? '#7B3F6B' : '#9C7FA6'}"/></g>`;
  const blob = (cx, cy, rad, n, r, bad) => { let s = '', pts = []; for (let k = 0; k < 400 && pts.length < n; k++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * rad, p = [cx + Math.cos(a) * d, cy + Math.sin(a) * d]; if (pts.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > r * 1.75)) { pts.push(p); s += cell(p[0], p[1], r, bad); } } return s; };
  const ringCells = (cx, cy, rx, ry, n, r) => Array.from({ length: n }, (_, i) => cell(cx + Math.cos(i / n * 6.283) * rx, cy + Math.sin(i / n * 6.283) * ry, r, false)).join('');
  const fibres = () => Array.from({ length: 9 }, (_, i) => `<path d="M0 ${8 + i * 17}c34 ${r1(-12 + rnd() * 20)} 60 ${r1(rnd() * 18)} 148 ${r1(-6 + rnd() * 12)}" fill="none" stroke="#EBC9D6" stroke-width="2.4"/>`).join('');
  const TILES = [
    // DCIS: cells fill the duct, the wall is whole
    () => `<circle cx="74" cy="74" r="51" fill="#F9EDF2" stroke="#A86A8C" stroke-width="4"/>${blob(74, 74, 40, 26, 6.6, true)}`,
    // invasive ductal: the wall is broken, nests outside it
    () => `<path d="M97 34A40 40 0 1 0 92 98" fill="#F9EDF2" stroke="#A86A8C" stroke-width="4" stroke-linecap="round" stroke-dasharray="40 9"/>${blob(54, 66, 28, 13, 6.4, true)}${blob(114, 52, 19, 7, 6.2, true)}${blob(108, 108, 23, 9, 6.2, true)}${blob(44, 125, 14, 4, 6, true)}`,
    // invasive lobular: single cells in lines
    () => [22, 50, 78, 106, 132].map((y, k) => Array.from({ length: 8 }, (_, i) => cell(13 + i * 17.5, y + Math.sin(i * .9 + k) * 6, 5.4, true)).join('')).join(''),
    // fibroadenoma: smooth round edge, calm ducts
    () => `<ellipse cx="74" cy="74" rx="60" ry="54" fill="#F6E3EB" stroke="#B9C9CF" stroke-width="3.5"/>${ringCells(52, 58, 15, 9, 9, 4)}${ringCells(94, 64, 10, 17, 10, 4)}${ringCells(62, 98, 19, 8, 11, 4)}`];
  const grid = Array.from({ length: 16 }, (_, i) => `<rect x="${(i % 4) * 37}" y="${(i >> 2) * 37}" width="37" height="37" fill="none" stroke="#17242C" stroke-opacity=".16"/>`).join('');
  const biopsy = svg('Drawing: a biopsy image goes into the tool and it names the kind of tissue',
    `<defs><clipPath id="tile-clip"><rect width="148" height="148" rx="10"/></clipPath></defs><path class="wire" d="M156 110H201"/>
    <rect class="ghost" x="6" y="36" width="148" height="148" rx="10" fill="none" stroke="#C3CDD2" stroke-dasharray="5 5" stroke-width="1.4"/>
    <g class="enter" style="--dy:0px"><g transform="translate(6 36)" clip-path="url(#tile-clip)"><rect width="148" height="148" fill="#FBF3F6"/>${fibres()}${TILES.map((t, i) => `<g class="tile" data-i="${i}">${t()}</g>`).join('')}${grid}<rect class="scan" style="--sy:111px" width="148" height="37" fill="#D9930F" fill-opacity=".3"/></g><rect x="6" y="36" width="148" height="148" rx="10" fill="none" stroke="#C3CDD2" stroke-width="1.4"/></g>
    ${tool(232, 110)}${chips(['DCIS', 'Invasive ductal', 'Invasive lobular', 'Fibroadenoma'], 306, 150, 3)}`);

  // ---- 3 ultrasound next to a dense mammogram
  const haze = Array.from({ length: 16 }, () => `<circle cx="${r1(34 + rnd() * 56)}" cy="${r1(58 + rnd() * 84)}" r="${r1(12 + rnd() * 14)}" fill="#fff" fill-opacity=".2"/>`).join('');
  const specks = Array.from({ length: 70 }, () => { const a = (rnd() - .5) * 1.15, d = 34 + rnd() * 104; return `<circle cx="${r1(336 + Math.sin(a) * d)}" cy="${r1(44 + Math.cos(a) * d)}" r="${r1(.8 + rnd() * 1.5)}" fill="#fff" fill-opacity="${r1(.2 + rnd() * .4)}"/>`; }).join('');
  const ultrasound = svg('Drawing: a lump hidden in a dense mammogram stands out on ultrasound',
    `<defs><clipPath id="br"><path d="M14 30C76 36 118 70 118 104S76 172 14 178Z"/></clipPath><clipPath id="fan"><path d="M318 44H354L412 172Q336 200 260 172Z"/></clipPath></defs>
    <rect x="8" y="22" width="126" height="164" rx="10" fill="#17242C"/><g clip-path="url(#br)"><path d="M14 30C76 36 118 70 118 104S76 172 14 178Z" fill="#9FB0B8"/>${haze}<ellipse cx="68" cy="108" rx="13" ry="10" fill="#fff" fill-opacity=".3"/></g>
    <text class="q" x="71" y="208" font-size="13" text-anchor="middle">Mammogram</text>
    <path d="M152 148C164 96 200 78 226 104" fill="none" stroke="#C3CDD2" stroke-width="3" stroke-linecap="round"/>
    <g transform="translate(190 96)"><g class="probe"><g transform="translate(0 -4)">${[0, 1, 2].map(i => `<path class="wave" style="--i:${i}" d="M-24 50Q0 64 24 50" fill="none" stroke="#D9930F" stroke-width="2.4" stroke-linecap="round"/>`).join('')}</g><rect x="-13" y="-34" width="26" height="26" rx="6" fill="#33454F"/><path d="M-17-10H17V-4Q0 4-17-4Z" fill="#17242C"/><path d="M0-34C0-56 18-50 20-68" fill="none" stroke="#33454F" stroke-width="4" stroke-linecap="round"/></g></g>
    <rect x="250" y="22" width="172" height="164" rx="10" fill="#17242C"/><g clip-path="url(#fan)"><rect x="250" y="22" width="172" height="164" fill="#4B616C"/><path d="M250 84Q336 108 422 84M250 112Q336 136 422 112M250 150Q336 172 422 150" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="7"/>${specks}<g class="lump"><ellipse cx="344" cy="120" rx="21" ry="15" fill="#0B1418"/><path d="M328 138L322 190H370L360 138Z" fill="#0B1418" fill-opacity=".35"/></g><g transform="translate(336 30)"><path class="sweep" d="M0 0L-7 170H7Z" fill="#F5E4C0" fill-opacity=".55"/></g></g>
    <ellipse class="ring" cx="344" cy="120" rx="32" ry="25" fill="none" stroke="#D9930F" stroke-width="3"/>
    <text class="q" x="336" y="208" font-size="13" text-anchor="middle">Ultrasound</text>`);

  // ---- 4 wider risk
  const FACTS = [['Type 2 diabetes', '<path d="M0-12C7-3 9 1 9 5A9 9 0 0 1-9 5C-9 1-7-3 0-12Z" fill="#D9930F"/>'],
    ['Family history', '<path d="M0-5V2M-10 8V2H10V8" fill="none" stroke="#33454F" stroke-width="2"/><circle cy="-9" r="4.5" fill="#33454F"/><circle cx="-10" cy="10" r="4.5" fill="#33454F"/><circle cx="10" cy="10" r="4.5" fill="#D9930F"/>'],
    ['BRCA1/2', '<path d="M-7-13C-7-4 7-4 7 4S-7 8-7 15M7-13C7-4-7-4-7 4S7 8 7 15" fill="none" stroke="#33454F" stroke-width="2.2"/><path d="M-5-9H5M-5 4H5M-5 11H5" stroke="#D9930F" stroke-width="2.2"/>']];
  const risk = svg('Drawing: each new factor moves her risk against what is usual for her age',
    `${FACTS.map(([t, icon], i) => { const y = 42 + i * 66; return `<path class="wire" d="M172 ${y}C200 ${y} 186 110 208 110"/><g class="fact" style="--i:${i}"><rect x="6" y="${y - 24}" width="166" height="48" rx="24" fill="#fff" stroke="#C3CDD2" stroke-width="1.4"/><g transform="translate(34 ${y})">${icon}</g><text x="58" y="${y + 5}" font-size="13.5">${t}</text></g><circle class="drop" style="--i:${i};--tx:56px;--ty:${110 - y}px" cx="176" cy="${y}" r="5" fill="#D9930F"/>`; }).join('')}
    ${tool(240, 110)}<path class="wire out-wire" d="M271 110H308"/>
    <rect x="310" y="20" width="144" height="180" rx="12" fill="#F6F8F8" stroke="#C3CDD2" stroke-width="1.4"/><path d="M311 92V32a11 11 0 0 1 11-11H442a11 11 0 0 1 11 11V92Z" fill="#DCE5E9"/><path d="M310 92H454" stroke="#17242C" stroke-width="2.2"/>
    <text class="q" x="320" y="82" font-size="11">Usual for her age</text>
    <circle cx="340" cy="150" r="6" fill="none" stroke="#7D909B" stroke-width="2"/><circle cx="424" cy="168" r="6" fill="none" stroke="#7D909B" stroke-width="2"/><circle cx="358" cy="180" r="6" fill="none" stroke="#7D909B" stroke-width="2"/>
    <g class="her"><circle cx="396" cy="56" r="17" fill="#D9930F" fill-opacity=".22"/><circle cx="396" cy="56" r="9" fill="#D9930F"/></g>`);

  // ---- behaviour
  const LID = '<svg class="lid" viewBox="0 0 30 20" aria-hidden="true"><path class="lash" d="M5 13L2.500 16M11 16.500L10 20M19 16.500L20 20M25 13L27.500 16"/><path class="low" d="M2 9C7 15 11 16.500 15 16.500S23 15 28 9"/><path class="up" d="M2 9C7 15 11 16.500 15 16.500S23 15 28 9"/><circle cx="15" cy="10" r="3.800"/></svg>';
  const timers = new Map();
  tools.forEach((t, i) => {
    const copy = document.createElement('div');
    copy.className = 'copy';
    copy.append(...t.childNodes);
    copy.querySelector('h3').insertAdjacentHTML('afterbegin', LID);
    t.append(copy);
    t.insertAdjacentHTML('beforeend', [report, biopsy, ultrasound, risk][i] + '<span class="plan">Planned, not built yet</span>');
    t.tabIndex = 0;
    t.n = 0;
    example(t);
  });

  function example(t) {
    const k = t.n % 4, art = t.querySelector('.art');
    art.querySelectorAll('.val').forEach((v, j) => { v.textContent = i18n.t(CASES[k][j]); });
    art.querySelectorAll('.tile').forEach((g, j) => { g.style.display = j === k ? '' : 'none'; });
    art.querySelectorAll('.chip').forEach((c, j) => c.classList.toggle('hit', j === k));
  }
  document.addEventListener('langchange', () => tools.forEach(example));
  function play(t) {
    const art = t.querySelector('.art');
    art.classList.remove('run');
    example(t);
    art.getBoundingClientRect();
    art.classList.add('run');
    timers.set(t, setTimeout(() => { t.n++; play(t); }, 6900));
  }
  function look(t) {
    if (t && t.classList.contains('on')) return;
    tools.forEach(o => {
      if (!o.classList.contains('on')) return;
      o.classList.remove('on');
      clearTimeout(timers.get(o));
      o.querySelector('.art').classList.remove('run');
      o.n++;
    });
    root.classList.toggle('looking', !!t);
    if (!t) return;
    t.classList.add('on');
    if (!still) play(t);
  }
  tools.forEach(t => {
    t.addEventListener('pointerenter', e => e.pointerType === 'mouse' && look(t));
    t.addEventListener('focus', () => look(t));
    t.addEventListener('click', () => look(t));
  });
  root.addEventListener('pointerleave', e => e.pointerType === 'mouse' && look(null));
  root.addEventListener('focusout', e => !root.contains(e.relatedTarget) && !root.matches(':hover') && look(null));
  root.classList.add('alive');
  if (still) tools.forEach(t => t.classList.add('on'));
})();
