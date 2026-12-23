/* Shared engine. A screen is an object with paint(k), which draws the settled state of step k,
   and play(k), which animates the change from step k-1. Pressing Next during an animation
   finishes it at once, and nothing advances without the instructor. */
const $ = id => document.getElementById(id);
const svg = $('viz');
const S = 4, LETTERS = 'ABCDEFGHIJKLMNOP', PT0 = [5, 6, 4, 1], OTHERS = [0, 2, 3], RESERVED = [2, 3];
/* one ownership of the 8 frames in every topic: 0 another process, 2 and 3 reserved by the operating system (page tables), 1, 4, 5, 6 this process, 7 free */
const owner = f => RESERVED.includes(f) ? 'reserved by OS' : OTHERS.includes(f) ? 'other process' : 'free';
const bin = (v, w) => v.toString(2).padStart(w, '0');
const bytes = n => `${n} byte${n === 1 ? '' : 's'}`;
const compact = () => innerWidth < 1000;
const still = matchMedia('(prefers-reduced-motion:reduce)');

let run = 0;
const STOP = {};
function tween(ms, fn, ease = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2) {
  const id = run;
  return new Promise((ok, no) => {
    if (still.matches) { fn(1); ok(); return; }
    const t0 = performance.now();
    (function tick(now) {
      if (id !== run) { no(STOP); return; }
      const t = Math.min(1, Math.max(0, (now - t0) / ms)); fn(ease(t));
      if (t < 1) requestAnimationFrame(tick); else ok();
    })(t0);
  });
}
const wait = ms => tween(ms, () => {});

/* svg pieces */
const T = (x, y, s, size, cls = '', anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" class="${cls}" text-anchor="${anchor}">${s}</text>`;
const R = (x, y, w, h, fill, stroke = 'none', sw = 2, r = 8, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;
const V = c => `var(--${c})`;
const DEFS = `<defs>${['blue', 'orange', 'green', 'purple'].map(c => `<marker id="a-${c}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--${c})"/></marker>`).join('')}
<pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#ffe0e3"/><rect width="4" height="10" fill="#f3a5af"/></pattern></defs>`;
function add(html) { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = html; svg.appendChild(g); return g; }

/* questions */
const picks = {};
function ask(key, q, opts, note = '') { const s = sc(); (s.asked ??= new Set()).add(key); /* which topic owns which answer */ const p = picks[key], o = opts && opts[p]; return {key, q, opts: opts || [], p, why: o ? o[1] : note}; }
/* The panel beside the simulation shows one thing at a time.
   Cards are lists of lines, or html strings. A ledger screen shows all cards side by side;
   every other screen shows the newest card, and earlier ones stay available as tabs.
   Only changed lines are redrawn, so a finished substitution is not replayed. */
let TAB = null, MORE = false, TK = 0; /* chosen tab, explanation open, step being described */
function cards(list, active) {
  const el = $('cards'), s = sc(), ledger = typeof s.ledger === 'function' ? s.ledger(TK) : !!s.ledger, has = h => typeof h === 'string' ? !!h : h.length > 1;
  while (el.children.length > list.length) el.lastChild.remove();
  let last = -1; list.forEach((h, i) => { if (has(h)) last = i; });
  const now = TAB !== null && list[TAB] && has(list[TAB]) ? TAB : active !== undefined && has(list[active]) ? active : last;
  list.forEach((h, i) => {
    let c = el.children[i];
    if (!c) { c = document.createElement('div'); c.className = 'card'; el.appendChild(c); }
    c.hidden = !has(h) || (!ledger && i !== now);
    if (typeof h === 'string') { if (c._h !== h) { c._h = h; c._l = null; c.innerHTML = h; } return; }
    const old = c._l || []; if (!c._l) c.innerHTML = '';
    let n = 0; while (n < old.length && n < h.length && old[n] === h[n]) n++;
    while (c.children.length > n) c.lastChild.remove();
    h.slice(n).forEach(x => { const d = document.createElement('div'); d.className = 'ln'; d.innerHTML = x; c.appendChild(d); });
    c._l = h.slice(); c._h = null;
  });
  const name = h => /<h3>(.*?)<\/h3>/.exec(h[0])[1];
  $('tabs').innerHTML = ledger ? '' : list.map((h, i) => has(h) ? `<button type="button" data-tab="${i}" aria-pressed="${i === now}">${name(h)}</button>` : '').join('');
  el.className = ledger ? 'ledger n' + list.length : '';
  const D = $('dock').classList, quiet = !$('say').textContent;
  D.toggle('solo', last < 0); D.toggle('led', ledger); D.toggle('steps', !!s.steps && ledger); D.toggle('nosay', quiet && last >= 0); D.toggle('empty', quiet && last < 0);
}
/* Learning flow. Above the simulation: the scenario and the current question with its choices; once answered,
   the question moves up and its feedback takes the second line, so nothing else on the page moves.
   Below the simulation: what was observed. Its explanation stays closed while a question is still open. */
let PRED = '', LASTQ = '';
function say(title, text, question = null, end = false) {
  const s = sc(), check = /^Check your/.test(title), a = question, done = a && a.why, body = TK > 0 && !check;
  const q = a ? a.q : s.guide(TK), mark = EXM ? TAGX : '', top = mark + (check && !EXM ? `Check your understanding. ${text}` : s.scene(TK));
  /* the question comes first; its context, or after an answer the feedback, follows below */
  const fresh = LASTQ !== q ? 'fresh' : ''; LASTQ = q;
  $('intro').className = done ? 'answered' : '';
  $('intro').innerHTML = `<div class="itx ${fresh}"><p class="iq">${done ? mark : ''}${q}</p>${done ? `<p class="why ${/^(Correct|Yes)/.test(done) ? 'ok' : ''}">${done}</p>` : `<p class="scn">${top}</p>`}</div>`
    + (a && a.opts.length ? `<div class="opts" role="group" aria-label="Answers">${a.opts.map((x, i) => `<button type="button" data-q="${a.key}" data-i="${i}" class="${i === a.p ? 'sel' : ''}" aria-pressed="${i === a.p}">${x[0]}</button>`).join('')}</div>` : '');
  const I = $('intro'); if (!compact() && mode === 'lecture') for (const c of ['tight', 'tighter']) if (I.scrollHeight > I.clientHeight + 1) I.classList.add(c); /* long feedback stays inside the panel */
  const open = body && text && (!a || done || MORE);
  $('say').className = end ? 'end' : '';
  $('say').innerHTML = (body && title ? `<div class="hd"><h2>${title}</h2>${PRED}${body && text && a && !done ? `<button type="button" class="more" data-more>${MORE ? 'Hide explanation' : 'Show explanation'}</button>` : ''}</div>` : '') + (open ? `<p>${text}</p>` : '');
  PRED = '';
}
/* compares an earlier prediction with the result */
const pred = (key, right) => { if (picks[key] !== undefined) PRED = picks[key] === right ? '<p class="pred yes">Your prediction was correct.</p>' : '<p class="pred no">Your prediction was different.</p>'; return ''; };

/* ---------- state shared by every screen and mode ---------- */
/* BASE holds the running example, as chosen by the user. A step may declare a comparison example
   (example(k) of its screen); while that step is active, X reads from it. Scenario, controls, diagram,
   formulas and Study text all read X, so they always agree, and the running example is never overwritten. */
const BASE = {la: 13, moved: null, bits: false, phys: null}, X = {};
let EXM = null, AK = 0;
for (const k of Object.keys(BASE)) Object.defineProperty(X, k, {enumerable: true, get: () => EXM && k in EXM ? EXM[k] : BASE[k], set: v => { BASE[k] = v; }});
function activate(k) { const s = sc(); AK = k; EXM = s.example && s.example(k) || null; }
const TAGX = '<span class="cmp">Comparison example</span> ';
const table = () => { const t = PT0.slice(); if (X.moved !== null) t[X.moved] = 7; return t; };
const calc = (la = X.la) => { const pt = table(), p = la >> 2, d = la & 3, f = pt[p]; return {pt, la, p, d, f, base: f * S, pa: f * S + d, ch: LETTERS[la]}; };

/* ---------- mathematics as text ---------- */
/* colours the variables: LA p m blue, d n orange, f k PA green, PageTable purple */
const VAR = {LA: 'B', p: 'B', m: 'B', d: 'O', n: 'O', f: 'G', k: 'G', PA: 'G', PageTable: 'P'};
const fm = s => s.replace(/2\^\(([^)]+)\)|2\^(\w+)/g, (_, a, b) => `2<sup>${a || b}</sup>`).replace(/<[^>]+>|\b(PageTable|LA|PA|[pdfmnk])\b/g, (a, v) => v ? `<span class="${VAR[v]}">${v}</span>` : a);
const gen = s => `<div class="gen">${fm(s)}</div>`;
const wk = s => `<div class="wk">${s}</div>`;
const sb = (i, a, b, c = '') => `<span class="sub ${c}" style="--i:${i}"><i>${a}</i><b>${b}</b></span>`;
const lt = (i, t) => `<span class="late" style="--i:${i};display:inline-block">${t}</span>`;
const col = (c, t) => `<b class="${c}">${t}</b>`;
const TAG = {calculated: 'calc', 'looked up': 'look'};
const card = (h, tag, ...lines) => [`<h3>${h}</h3>${TAG[tag] ? `<span class="tag ${TAG[tag]}">${tag}</span>` : ''}`, ...lines.filter(Boolean)];

/* ---------- drawing components ---------- */
let K = 0, FRESH = false;
const from = (n, h) => K < n ? '' : K === n && FRESH ? `<g class="new">${h}</g>` : h;
/* The visible part of each drawing: the area its content really uses over all steps, addresses and page tables.
   It is the same for every step, so the picture never jumps and animations keep their coordinates. */
const CROP = {};
function view(w, h) { const c = CROP[sc().title]?.[compact() ? 1 : 0]; svg.setAttribute('viewBox', c ? c.join(' ') : `0 0 ${w} ${h}`); }
function finish(w, h, s, label) { view(w, h); svg.innerHTML = DEFS + s; svg.setAttribute('aria-label', label); }
const LOOK = { /* fill, stroke, width, text class, dash */
  '': ['#fff', V('line'), 2, ''], sel: [V('blue'), V('blue'), 4, 'w'], selo: [V('blue'), V('orange'), 5, 'w'], blue: [V('blue'), V('blue'), 2, 'w'], off: [V('orangeT'), V('orange'), 3, ''], pg: [V('blueT'), '#a9c3f3', 2, ''],
  pa: [V('green'), V('orange'), 5, 'w'], base: ['#fff', V('green'), 4, '', '8 5'], fr: [V('greenT'), V('green'), 3, ''], oth: [V('slateT'), '#c4ccdc', 2, ''], os: ['#c9cfe0', '#a7b0c8', 2, ''], free: ['#fff', V('slate'), 2, '', '6 5'], bad: ['url(#hatch)', V('red'), 3, 'fR'], over: [V('redT'), V('red'), 3, 'fR']};
function cell(x, y, w, h, a, t, look = '', attr = '') {
  const [fill, st, sw, c, dash] = LOOK[look], af = Math.min(20, w * .36, h * .3), tf = Math.min(32, w * .58, h * .4);
  return `<g ${attr}>${R(x + 2, y, w - 4, h, fill, st, sw, 7, (dash ? `stroke-dasharray="${dash}" ` : '') + 'class="hot"')}${a === null ? '' : T(x + w / 2, y + af + 5, a, af, 'm ' + (c || 'mu'))}${t === '' ? '' : T(x + w / 2, a === null ? y + h / 2 + tf * .36 : y + h - h * .13, t, tf, 'm ' + c)}</g>`;
}
/* logical memory, one page per row: o = {x, y, lab, cw, rh, f} */
const lmAt = (o, a) => [o.x + o.lab + (a & 3) * o.cw, o.y + (a >> 2) * o.rh];
function lm(o, {row = () => '', look = () => '', hit = true, text = a => LETTERS[a]} = {}) {
  let s = '';
  for (let i = 0; i < 4; i++) {
    const y = o.y + i * o.rh, r = row(i);
    if (r) s += R(o.x - 10, y - 6, o.lab + 4 * o.cw + 18, o.rh - 2, r === 'full' ? V('blueT') : '#fff', r === 'cur' ? V('blue') : 'none', 3, 11);
    s += T(o.x, y + o.rh / 2 + 2, 'Page ' + i, o.f, r ? 'bold fB' : 'mu', 'start');
    for (let c = 0; c < 4; c++) { const a = i * 4 + c; s += cell(o.x + o.lab + c * o.cw, y, o.cw, o.rh - 14, a, text(a), look(a), hit ? `data-la="${a}"` : ''); }
  }
  return s;
}
/* physical memory: o adds cols and step for two columns of frames */
const pmAt = (o, a) => { const f = a >> 2; return o.cols === 2 ? [o.x + (f >> 2) * o.step + o.lab + (a & 3) * o.cw, o.y + (f & 3) * o.rh] : [o.x + o.lab + (a & 3) * o.cw, o.y + f * o.rh]; };
function pm(o, {pt = table(), row = () => '', look = () => '', text = a => LETTERS[a], hit = false, others = OTHERS} = {}) {
  let s = '';
  for (let f = 0; f < 8; f++) {
    const [x, y] = pmAt(o, f * 4), pg = pt.indexOf(f), oth = others.includes(f), r = row(f);
    if (r) s += R(x - o.lab - 6, y - 5, o.lab + 4 * o.cw + 12, o.rh - 2, V('greenT'), r === 'cur' ? V('green') : 'none', 3, 10);
    s += T(x - o.lab, y + o.rh / 2 + 2, 'Frame ' + f, o.f, r ? 'bold fG' : 'mu', 'start');
    const whole = pg < 0 && !look(f * 4); if (whole) { const [fi, st, sw, , da] = LOOK[RESERVED.includes(f) ? 'os' : oth ? 'oth' : 'free']; s += R(x + 2, y, 4 * o.cw - 4, o.rh - 11, fi, st, sw, 7, da ? `stroke-dasharray="${da}"` : ''); }
    for (let c = 0; c < 4; c++) { const a = f * 4 + c, l = look(a); if (whole) { const z = Math.min(20, o.cw * .36, o.rh * .3 - 3); s += T(x + (c + .5) * o.cw, y + z + 5, a, z, 'm mu'); continue; } s += cell(x + c * o.cw, y, o.cw, o.rh - 11, a, pg >= 0 ? text(pg * 4 + c) : '', l || (oth ? 'oth' : pg < 0 ? 'free' : ''), hit ? `data-pa="${a}"` : ''); }
    if (pg < 0) s += T(x + 2 * o.cw, y + o.rh - 20, owner(f), Math.min(19, o.f - 2), 'mu');
  }
  return s;
}
/* page table: o = {x, y, w, hh, rh, f} */
const ptY = (o, i) => o.y + o.hh + i * o.rh + o.rh / 2;
function ptab(o, {pt = table(), sel = -1, bits = false, only} = {}) {
  let s = T(o.x, o.y - 14, 'Page table', o.f, 'bold fP', 'start') + `<g class="shadow">${R(o.x, o.y, o.w, o.hh + pt.length * o.rh, '#fff', V('purple'), 3, 10)}</g>` + T(o.x + o.w * .27, o.y + o.hh * .7, 'Page', o.f - 2, 'bold mu') + T(o.x + o.w * .73, o.y + o.hh * .7, 'Frame', o.f - 2, 'bold mu');
  pt.forEach((f, i) => {
    const y = o.y + o.hh + i * o.rh, on = i === sel, z = Math.min(32, o.rh * .5);
    s += `<path d="M${o.x} ${y}h${o.w}" stroke="${V('line')}" stroke-width="2"/>` + (on ? R(o.x + 3, y + 3, o.w - 6, o.rh - 6, V('purple'), 'none', 0, 7) : '') + T(o.x + o.w * .27, y + o.rh / 2 + z * .36, bits ? bin(i, 2) : i, z, 'm ' + (on ? 'w' : '')) + T(o.x + o.w * .73, y + o.rh / 2 + z * .36, f === null ? '–' : bits ? bin(f, 3) : f, z, 'm ' + (on ? 'w' : f === null ? 'mu' : 'fG'));
  });
  return s;
}
const wire = (id, d, c, on) => on ? `<path id="w-${id}" class="flow s${c[0].toUpperCase()}" d="${d}" marker-end="url(#a-${c})"/>` : `<path id="w-${id}" class="wire" d="${d}"/>`;
const tokenG = (v, c, k) => { const w = Math.max(k, String(v).length * k * .33 + k * .4); return R(-w, -k * .78, 2 * w, k * 1.56, V(c), '#fff', 4, k * .5) + T(0, k * .33, v, k * .95, 'm w'); };
const tokenSize = () => compact() ? 24 : 34;
/* a value travels along a connection while the connection is drawn behind it */
async function travel(id, value, c, ms = 1100) {
  const p = $('w-' + id), len = p.getTotalLength();
  const g = add(`<path class="flow s${c[0].toUpperCase()}" d="${p.getAttribute('d')}" stroke-dasharray="${len}" stroke-dashoffset="${len}"/><g class="shadow">${tokenG(value, c, tokenSize())}</g>`), [line, tok] = g.children;
  await tween(ms, t => { const q = p.getPointAtLength(len * t); line.setAttribute('stroke-dashoffset', len * (1 - t)); tok.setAttribute('transform', `translate(${q.x},${q.y})`); });
  await tween(180, t => tok.setAttribute('opacity', 1 - t));
}
/* any drawing moves straight from a to b */
async function fly(html, a, b, ms = 900, lift = 0) {
  const g = add(html); g.setAttribute('class', 'shadow');
  await tween(ms, t => g.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * t},${a[1] + (b[1] - a[1]) * t - lift * Math.sin(Math.PI * t)})`));
  return g;
}
const brace = (x1, x2, y, t, c, size, up = true) => { const s = up ? -1 : 1; return `<path d="M${x1 + 3} ${y}v${8 * s}H${x2 - 3}v${-8 * s}" fill="none" stroke="${V(c)}" stroke-width="3"/>` + T((x1 + x2) / 2, up ? y - 18 : y + 14 + size, t, size, 'bold f' + c[0].toUpperCase()); };
/* title box with a value, as in the simulator */
function vbox(x, y, w, h, label, val, on, c, f, vf) {
  return `<g class="${on ? 'shadow' : ''}">${R(x, y, w, h, on ? V(c + 'T') : '#fff', on ? V(c) : V('line'), on ? 4 : 2, 14)}</g>` + T(x + w / 2, y + f + 10, label, f, on ? 'bold' : 'mu') + T(x + w / 2, y + h * .84, on ? val : '?', vf, 'm ' + (on ? 'f' + c[0].toUpperCase() : 'mu'));
}
function chip(x, y, w, h, t, f) { let p = ''; for (let i = 1; i < 6; i++) p += `M${x + w * i / 6} ${y - 11}v${h + 22}`; return `<path d="${p}" stroke="${V('ink')}" stroke-width="7"/>${R(x, y, w, h, V('ink'), 'none', 0, 14)}${R(x + 12, y + 12, w - 24, h - 24, 'none', '#6d7aa0', 2, 8)}${T(x + w / 2, y + h / 2 + f * .35, t, f, 'bold w')}`; }

/* controls shared by several screens */
const addrTool = () => `<span class="lab">Logical address</span><button type="button" data-d="-1" aria-label="Previous logical address" ${X.la === 0 || EXM ? 'disabled' : ''}>−</button><span class="num">${X.la}</span><button type="button" data-d="1" aria-label="Next logical address" ${X.la === 15 || EXM ? 'disabled' : ''}>+</button>`;
const moveTool = () => EXM ? '' : `<button type="button" data-move>${X.moved === null ? `Move page ${X.la >> 2} to frame 7` : 'Restore page table'}</button>`;
const seg = (label, key, vals, cur, suffix = '') => `<span class="lab">${label}</span><span class="seg">${vals.map(v => `<button type="button" data-set="${key}" data-v="${v}" aria-pressed="${v === cur}" ${EXM ? 'disabled' : ''}>${v}${suffix}</button>`).join('')}</span>`;
const Screen = o => Object.assign({scene: () => '', guide: () => '', note: '', last: 0, async play() {}, tools: () => ''}, o);
