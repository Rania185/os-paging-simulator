/* Navigation, modes and controls. */
/* lecture screens in teaching order, with the slides they belong to */
const LECTURE = [
  ['motivation', Motivation, 'Slide 23'], ['pages-frames', PagesFrames, 'Slide 23'], ['counting', Counting, 'Slides 23, 27'], ['free-frames', FreeFrames, 'Slides 23, 29'], ['two-memories', TwoMemories, 'Slides 26, 27'], ['memory-access', MemoryAccess, 'Slide 25'],
  ['problem', Problem, 'Slides 24, 25'], ['page-number', PageNumber, 'Slide 24'], ['offset', Offset, 'Slide 24'], ['frame-number', Lookup, 'Slides 24, 25'], ['physical-address', BaseAddress, 'Slides 24, 25'], ['simulator', Translation, 'Slides 25–27'],
  ['binary-fields', BinaryFields, 'Slides 24, 27'], ['binary-translation', BinaryTranslation, 'Slides 24, 25'], ['internal-fragmentation', Fragmentation, 'Slide 28'], ['page-size', TradeOff, 'Slide 28'], ['formulas', FormulaMap, 'Slides 23–28'], ['dont-confuse', Confuse, 'Slides 21, 23–29'], ['exercise', Exercise, 'Exercise'],
  ['page-table-memory', PageTableMemory, 'Slide 30'], ['tlb', TLB, 'Slides 31–33'], ['tlb-context', TlbSwitch, 'Slide 31'], ['eat', Eat, 'Slide 34'], ['protection', Protection, 'Slides 35, 36'], ['shared-pages', Shared, 'Slides 37, 38'], ['swapping', SwapWhy, 'Slides 39, 41'], ['swap-location', SwapBack, 'Slide 40'], ['swap-cost', SwapCost, 'Slides 42, 43'], ['swap-modern', SwapModern, 'Slides 43–45'], ['conclusion', Closing, 'Conclusion'], ['references', References, '']];
const LGROUPS = [['Memory organisation', 0, 6], ['Address translation', 6, 12], ['Binary representation', 12, 14], ['Fragmentation', 14, 16], ['Summary and exercise', 16, 19], ['Page table and TLB', 19, 23], ['Protection and sharing', 23, 25], ['Swapping', 25, 29], ['Conclusion', 29, 30], ['References', 30, 31]];
const idx = id => LECTURE.findIndex(l => l[0] === id);
/* topics that show the running example, with its common address and page table */
const RUNNING = new Set(['two-memories', 'memory-access', 'problem', 'page-number', 'offset', 'frame-number', 'physical-address', 'simulator', 'binary-fields', 'binary-translation', 'formulas', 'page-table-memory']);
/* the steps reached in Lecture Mode and in Study Mode are kept separately; lec = last topic of Lecture Mode */
const POS = {lecture: LECTURE.map(() => 0), study: LECTURE.map(() => 0)};
let pos = POS.lecture, lec = 0;
let mode = 'lecture', titled = true, cur = 0, page = 0, target = null; /* target: the step being animated */
const visited = new Set();
const sc = () => LECTURE[cur][1];
const store = {get(k) { try { return JSON.parse(localStorage.getItem('paging-' + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('paging-' + k, JSON.stringify(v)); } catch (e) { /* storage not available */ } }};
function saveProgress() { store.set('progress', {v: [...visited], p: [...Practice.solved]}); }
const hasSim = () => (mode === 'lecture' && !titled) || (mode === 'study' && PAGES[page].sims.length > 0);

/* every description knows which step it belongs to */
LECTURE.forEach(([, s]) => { const t = s.text; s.text = function (k) { TK = k; t.call(this, k); }; });
const open = new Set(); /* chapters opened by hand in the contents */

function controls() {
  const s = sc(), k = target ?? pos[cur], n = s.last;
  $('tools').innerHTML = s.tools();
  $('dots').innerHTML = n > 13 ? '' : Array.from({length: n + 1}, (_, i) => `<i class="${i === k ? 'c' : i < k ? 'd' : ''}"></i>`).join('');
  $('count').textContent = s.count ? s.count(k) : n > 13 ? `${(k >> 1) + 1} of ${(n + 1) / 2}` : `Step ${k} of ${n}`; $('count').className = n > 13 ? 'lab' : 'vh';
  $('back').disabled = k === 0; $('replay').disabled = k === 0;
  const end = target === null && k === n, more = mode === 'lecture' && cur < LECTURE.length - 1;
  $('next').textContent = target !== null ? 'Finish step' : end ? (more ? 'Next topic' : 'Last step') : s === Confuse ? (k & 1 ? 'Next comparison' : 'Reveal distinction') : 'Next step';
  $('next').disabled = end && !more; $('next').classList.toggle('leave', end && more); /* leaves the simulation, so it looks like topic navigation */
}
function settle(k, fresh = false) {
  run++; target = null; const s = sc(); k = Math.max(0, Math.min(s.last, k)); if (fresh || k !== pos[cur]) { TAB = null; MORE = false; } pos[cur] = k;
  document.body.classList.toggle('board', !!s.board); document.body.classList.toggle('closing', !!s.closing); document.body.classList.toggle('refsview', !!s.refs);
  activate(k); s.paint(k, fresh); s.text(k); controls(); if (mode === 'study') Study.refresh();
}
async function advance(k) {
  run++; const s = sc(), id = run;
  if (k !== pos[cur] + 1 || target !== null) pos[cur] = k - 1;
  if (s.enter) s.enter();
  activate(k - 1); s.paint(k - 1); target = k; controls(); s.note = ''; if (s === Translation) s.from = null; s.text(k - 1);
  activate(k); /* the animation already shows the values of its own step */
  try { await s.play(k); } catch (e) { if (e !== STOP) throw e; return false; }
  if (id !== run) return false;
  s.note = ''; settle(k, true); return true;
}
/* rewrites the text of the settled step while an animation of the next one may be running */
function describe(k) { const e = EXM, a = AK, j = target === null ? k : target - 1; activate(j); sc().text(j); EXM = e; AK = a; }
async function sequence(a, b) { for (let k = a; k <= b; k++) if (!await advance(k)) return; }
function next() {
  if (target !== null) { sc().note = ''; settle(target); return; }
  if (pos[cur] < sc().last) { const s = sc(), k = pos[cur] + 1, e = s.jump ? s.jump(pos[cur]) : k; if (e > k) sequence(k, e); else advance(k); }
  else if (mode === 'lecture' && cur < LECTURE.length - 1) goScreen(cur + 1);
}
function back() { sc().note = ''; settle((target ?? pos[cur]) - 1); }
function replay() { const k = target ?? pos[cur]; if (k) advance(k); }
function clearPicks() { Object.keys(picks).forEach(q => { if (/^([tnokbjla]|pi)\d/.test(q)) delete picks[q]; }); }
function reset() {
  const s = sc(); (s.asked || []).forEach(q => delete picks[q]); s.note = '';
  if (s === Motivation) s.size = 16; else if (s === Counting) s.s = 4; else if (s === Fragmentation) Object.assign(s, {n: 14, s: 4}); else if (s === TradeOff) Object.assign(s, {n: 72766, s: 2048});
  else if (RUNNING.has(LECTURE[cur][0])) { /* the address and the page table are shared by these topics on purpose */
    if (BASE.la !== 13 || BASE.moved !== null || BASE.phys !== null) clearPicks();
    Object.assign(BASE, {la: 13, moved: null, bits: false, phys: null}); if (s === Translation) Object.assign(s, {steps: false, from: null});
  }
  if (s.reset) s.reset();
  if (s.open instanceof Set) s.open.clear();
  if (s.enter) s.enter();
  settle(0);
}

/* ---------- views ---------- */
function showSim(i) { cur = i; TAB = null; MORE = false; $('cards').innerHTML = ''; const s = sc(); if (s.enter) s.enter(); settle(pos[cur]); }
/* title screen of the lecture: separate from the numbered topics */
function showTitle(hash = true) { titled = true; run++; target = null; document.body.classList.add('title'); $('title').innerHTML = hero(true); heading(); toc(); if (hash) setHash(); $('main').scrollTo(0, 0); if (compact()) scrollTo(0, 0); }
function goScreen(i, hash = true) { titled = false; document.body.classList.remove('title'); cur = lec = Math.max(0, Math.min(LECTURE.length - 1, i)); showSim(cur); heading(); toc(); if (hash) setHash(); if (compact()) scrollTo(0, 0); }
function goPage(i, hash = true) {
  if (PAGES[i] && PAGES[i].s !== PAGES[page].s) open.clear();
  page = Math.max(0, Math.min(PAGES.length - 1, i)); const p = PAGES[page];
  visited.add(p.id); saveProgress(); Study.open(page);
  document.body.classList.toggle('nosim', !p.sims.length);
  if (p.sims.length) showSim(idx(p.sims[0])); else { run++; target = null; }
  heading(); toc(); if (hash) setHash(); $('main').scrollTo(0, 0); if (compact()) scrollTo(0, 0);
}
function setMode(m, hash = true) {
  if (target !== null) pos[cur] = target; /* leaving during an animation completes its step */
  mode = m; run++; target = null; open.clear(); pos = POS[m === 'lecture' ? 'lecture' : 'study'];
  document.body.classList.remove('lecture', 'study', 'practice', 'nosim', 'title'); document.body.classList.add(m);
  document.querySelectorAll('header [data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
  $('main').insertBefore($('foot'), $('dock')); /* step controls belong to the simulation */
  contents(m !== 'lecture' && !compact() && store.get('toc') !== false);
  if (m === 'lecture') { if (titled) { cur = lec; showTitle(hash); } else goScreen(lec, hash); }
  else if (m === 'study') goPage(page, hash);
  else { if (!Practice.q) Practice.load(0, 'count'); else Practice.draw(); heading(); toc(); if (hash) setHash(); $('main').scrollTo(0, 0); }
}
const ARROW = ['M12 4l-6 6 6 6', 'M8 4l6 6-6 6'].map(d => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`);
function heading() {
  const p = PAGES[page];
  $('where').textContent = (mode === 'study' && !page) || (mode === 'lecture' && titled) ? '' : mode === 'lecture' ? `${cur + 1}. ${sc().title}` : mode === 'study' ? (p.s ? `${p.s}. ` : '') + SECTIONS[p.s] : 'Practice';
  document.title = 'Paging and Address Translation';
  const n = mode === 'lecture' ? cur : page, z = mode === 'lecture' ? LECTURE.length : PAGES.length;
  $('prevS').disabled = false; /* before topic 1 comes the title screen */ $('nextS').disabled = n === z - 1; $('prevS').hidden = $('nextS').hidden = mode !== 'lecture' || titled; /* Study Mode has them beside the page heading */
  $('phead').innerHTML = mode !== 'study' || !page ? '' : `<h2>${p.t}</h2>${p.sims.length > 1 ? `<div class="seg" role="group" aria-label="Simulation">${p.sims.map(s => `<button type="button" data-sim="${s}" aria-pressed="${idx(s) === cur}">${LECTURE[idx(s)][1].title.replace('Determining the page', 'Page').replace('Determining the offset', 'Offset')}</button>`).join('')}</div>` : ''}<div class="topics"><button type="button" class="topic" data-page="${page - 1}">${ARROW[0]}Previous topic</button><button type="button" class="topic fwd" data-page="${page + 1}" ${page === z - 1 ? 'disabled' : ''}>Next topic${ARROW[1]}</button></div>`;
}
/* ---------- table of contents ---------- */
function toc() {
  const li = (attr, t, on, done, sub = '') => `<li><button type="button" ${attr} ${on ? 'aria-current="true"' : ''} class="${done ? 'done' : ''}"><span>${t}</span>${sub ? `<small>${sub}</small>` : ''}</button></li>`;
  const bar = (n, z, t) => `<div class="prog"><div><i style="width:${n / z * 100}%"></i></div>${t ? `<small>${t}</small>` : ''}</div>`;
  let h = '';
  if (mode === 'lecture') h = `<ol>${li('data-title', 'Title screen', titled, false)}</ol>` + LGROUPS.map(([g, a, b]) => `<h3>${g}</h3><ol>${LECTURE.slice(a, b).map((l, i) => li(`data-screen="${a + i}"`, `${a + i + 1}. ${l[1].title}`, a + i === cur && !titled, false, l[2])).join('')}</ol>`).join('');
  else {
    /* accordion: the active chapter is open, any other can be opened by hand */
    const ch = (i, t, on, body, done) => { const o = on !== open.has(i); return `<section><h3><button type="button" data-chapter="${i}" aria-expanded="${o}" class="${on ? 'here' : ''}"><span>${t}</span><small>${done}</small></button></h3>${o ? body : ''}</section>`; };
    if (mode === 'study') h = bar(PAGES.filter(p => visited.has(p.id)).length, PAGES.length, '') + li('data-page="0"', 'Overview', page === 0, false).replace(/^<li>|<\/li>$/g, '').replace('<button', '<button style="width:100%"').replace(/^/, '<ol><li>').replace(/$/, '</li></ol>')
      + SECTIONS.map((t, s) => { if (!s) return ''; const own = PAGES.filter(p => p.s === s); return ch(s, `${s}. ${t}`, PAGES[page].s === s, `<ol>${PAGES.map((p, i) => p.s === s ? li(`data-page="${i}"`, p.t, i === page, visited.has(p.id)) : '').join('')}</ol>`, `${own.filter(p => visited.has(p.id)).length}/${own.length}`); }).join('');
    else { const all = SETS.reduce((n, x) => n + Practice.keys(x).length, 0); h = bar(Practice.solved.size, all, '') + SETS.map((s, j) => { const ks = Practice.keys(s), ok = k => Practice.solved.has(s.id + ':' + k); return ch(j, s.name, j === Practice.set, `<ol class="${s.id === 'concepts' ? 'grid' : ''}">${ks.map((k, i) => li(`data-set-q="${j}" data-key="${k}"`, s.id === 'concepts' ? i + 1 : Practice.topic(s, k), j === Practice.set && k === Practice.key, ok(k))).join('')}</ol>`, `${ks.filter(ok).length}/${ks.length}`); }).join(''); }
  }
  const el = $('toc'), y = el.scrollTop; el.innerHTML = h; el.scrollTop = y;
  const c = el.querySelector('[aria-current]'); if (c && !el.hidden) { const r = c.getBoundingClientRect(), q = el.getBoundingClientRect(); if (r.top < q.top || r.bottom > q.bottom) el.scrollTop += r.top - q.top - q.height / 2; }
}
function contents(on) { $('toc').hidden = !on; document.body.classList.toggle('tocopen', on); $('tocBtn').setAttribute('aria-expanded', String(on)); }
const overlay = () => mode === 'lecture' || compact();

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-mode],[data-start],[data-title],[data-screen],[data-page],[data-sim],[data-set-q],[data-exercise],[data-go],[data-seq],[data-size],[data-q],[data-f],[data-la],[data-pa],[data-d]:not(#article *),[data-bits],[data-move],[data-set],[data-open],[data-src],[data-jump],[data-tab],[data-more],[data-steps],[data-chapter],[data-all]');
  if (!t) { if (overlay() && !$('toc').hidden && !e.target.closest('#toc,#tocBtn')) contents(false); }
  else {
    const d = t.dataset, s = sc(), k = target ?? pos[cur];
    if (d.chapter !== undefined) { const c = +d.chapter; open.has(c) ? open.delete(c) : open.add(c); toc(); document.querySelector(`#toc [data-chapter="${c}"]`).focus({preventScroll: true}); return; }
    if (overlay() && !e.target.closest('header')) contents(false);
    if ('start' in d) goScreen(0);
    else if ('title' in d) showTitle();
    else if (EXM && (d.la || d.d || d.pa || 'move' in d || d.set === 's')) return; /* a comparison example has fixed values */
    else if (d.mode) setMode(d.mode);
    else if (d.screen) goScreen(+d.screen);
    else if (d.page) goPage(+d.page);
    else if (d.sim) { showSim(idx(d.sim)); heading(); }
    else if (d.setQ) { if (+d.setQ !== Practice.set) open.clear(); Practice.load(+d.setQ, d.key); toc(); $('main').scrollTo(0, 0); }
    else if (d.exercise) { Practice.load(SETS.findIndex(s => s.id === 'exercises'), d.exercise); setMode('practice'); }
    else if (d.tab) { TAB = +d.tab; describe(k); }
    else if ('more' in d) { MORE = !MORE; describe(k); }
    else if ('steps' in d) { s.steps = !s.steps; settle(k); }
    else if ('all' in d) { const L = [...document.querySelectorAll('#article .theory > details')], on = L.some(x => !x.open); L.forEach(x => { x.open = on; }); t.textContent = on ? 'Close all' : 'Open all'; }
    else if (d.go) { s.note = ''; if (s === Motivation && d.go === '3') sequence(3, 7); else advance(+d.go); }
    else if (d.seq) { const [a, b] = d.seq.split(',').map(Number); sequence(a + 1, b); }
    else if (d.size) { s.size = +d.size; settle(k); }
    else if (d.q) { picks[d.q] = +d.i; if (!s.picked || !s.picked(d.q, k)) describe(k); }
    else if (d.f && s === Motivation) { if (target === null) s.pick(+d.f, k); }
    else if (d.jump) settle(+d.jump);
    else if (d.open || d.src) { const id = d.src ?? +d.open; s.open.has(id) ? s.open.delete(id) : s.open.add(id); settle(k); if (d.open) document.querySelector(`[data-open="${d.open}"]`)?.focus({preventScroll: true}); }
    else if (d.set) { s.set(d.set, +d.v); settle(k); }
    else if (d.la || d.d) {
      const a = d.la ? +d.la : X.la + +d.d;
      if (s === Translation) settle(s.select(a, d.la ? Math.max(k, 1) : k)); else { X.la = a; s.note = ''; clearPicks(); settle(k); }
    }
    else if (d.pa) { const a = +d.pa, pg = table().indexOf(a >> 2); if (pg >= 0) X.la = pg * 4 + (a & 3); X.phys = a; clearPicks(); settle(k); }
    else if ('bits' in d) { X.bits = !X.bits; settle(k); }
    else if ('move' in d) { Translation.move(k); if (s !== Translation) { s.note = Translation.note; Translation.note = ''; } X.phys = null; clearPicks(); settle(k); }
  }
  if (e.detail > 0 && mode === 'lecture' && document.activeElement?.tagName === 'BUTTON') document.activeElement.blur(); /* keeps Space for Next */
});
for (const [id, fn] of Object.entries({next, back, replay, reset})) $(id).addEventListener('click', fn);
$('tocBtn').addEventListener('click', () => { const on = $('toc').hidden; contents(on); if (!overlay()) store.set('toc', on); if (on) toc(); });
const go = n => mode === 'lecture' ? (cur + n < 0 ? showTitle() : goScreen(cur + n)) : goPage(page + n);
$('prevS').addEventListener('click', () => go(-1)); $('nextS').addEventListener('click', () => go(1));
$('tools').addEventListener('input', e => { if ('range' in e.target.dataset) { const f = Fragmentation, k = target ?? pos[cur]; f.n = +e.target.value; ['g0', 'g7', 'g8'].forEach(q => delete picks[q]); run++; activate(k); target = null; pos[cur] = k; f.paint(k); f.text(k); $('fragV').textContent = f.n; if (mode === 'study') Study.refresh(); } });
$('tools').addEventListener('change', e => {
  if (!('sizeIn' in e.target.dataset)) return;
  const v = pInt(e.target.value.trim().replace(/\s*bytes?$/i, ''));
  if (v === null || +v < 1 || +v > 1e9) { $('tradeErr').textContent = 'Enter a whole number from 1 to 1,000,000,000.'; e.target.setAttribute('aria-invalid', 'true'); return; }
  TradeOff.n = +v; ['h0', 'h3', 'h4'].forEach(q => delete picks[q]); settle(target ?? pos[cur]);
});
document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'Escape' && overlay() && !$('toc').hidden) { contents(false); $('tocBtn').focus(); return; }
  const f = e.target.closest?.('input,textarea,select');
  if (f) { /* the keys belong to the field until the entry is finished */
    if (!hasSim() || !f.closest('#tools')) return;
    const range = f.type === 'range';
    if (e.key === 'Escape' || (range && e.key === 'Enter')) { e.preventDefault(); f.blur(); }
    else if (e.key === 'Enter') setTimeout(() => { if (f.isConnected && f.getAttribute('aria-invalid') !== 'true') f.blur(); }); /* after the entry has been checked */
    else if (range && e.key === ' ' && mode === 'lecture') { e.preventDefault(); f.blur(); next(); }
    return;
  }
  if (mode === 'lecture' && titled) { if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key) && !(e.key === ' ' && e.target.closest?.('button,a'))) { e.preventDefault(); goScreen(0); } return; }
  if (!hasSim()) return;
  const btn = e.target.closest?.('button,summary,a'), lec = mode === 'lecture', K = e.key, go1 = f => { e.preventDefault(); f(); };
  if (K === 'ArrowRight' || (lec && (K === 'PageDown' || (K === ' ' && !btn)))) go1(next);
  else if (K === 'ArrowLeft' || (lec && K === 'PageUp')) go1(back);
  else if (lec && K === 'ArrowDown') go1(() => go(1));
  else if (lec && K === 'ArrowUp') go1(() => go(-1));
  else if (lec && K === 'Home') go1(() => showTitle());
  else if (lec && K === 'End') go1(() => goScreen(LECTURE.length - 1));
  else if (K.toLowerCase() === 'r') replay();
  else if (K.toLowerCase() === 'e') document.querySelector('#say [data-more]')?.click();
});
/* a slider moved with the mouse or a finger gives the arrow keys back to the lecture; a slider used with the keyboard keeps them */
let pointer = false;
document.addEventListener('pointerdown', () => { pointer = true; }, true); document.addEventListener('keydown', () => { pointer = false; }, true);
$('tools').addEventListener('change', e => { if (e.target.type === 'range' && pointer) e.target.blur(); });
$('fs').addEventListener('click', async () => {
  $('fsMsg').textContent = '';
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
  catch (e) { $('fsMsg').textContent = 'Press F11 for fullscreen.'; }
});
document.addEventListener('click', async e => {
  if (e.target.id !== 'copyC') return;
  try { await navigator.clipboard.writeText($('ccode').textContent); $('copyMsg').textContent = 'Copied.'; } catch (err) { $('copyMsg').textContent = 'Copying is not available here; select the code and copy it manually.'; }
});
let was = compact();
addEventListener('resize', () => { if (compact() !== was) { was = compact(); contents(mode !== 'lecture' && !was); if (hasSim()) settle(target ?? pos[cur]); } });

/* ---------- address of the current view, saved state, start ---------- */
function setHash() { try { history.replaceState(null, '', '#' + (mode === 'lecture' ? 'lecture-' + (titled ? 'title' : LECTURE[cur][0]) : mode === 'study' ? 'study-' + PAGES[page].id : 'practice')); } catch (e) { /* not available */ } }
function fromHash() {
  const [, m, id] = /^#(lecture|study|practice)(?:-(.+))?$/.exec(location.hash) || []; if (!m) return false;
  if (m === 'lecture') { titled = idx(id) < 0; if (!titled) lec = idx(id); }
  if (m === 'study') page = Math.max(0, PAGES.findIndex(p => p.id === id));
  setMode(m, false); return true;
}
addEventListener('hashchange', fromHash);
// Restore progress for this browser and honor direct links to each mode.
const progress = store.get('progress');
if (progress) {
  (progress.v || []).forEach(x => visited.add(x));
  (progress.p || []).forEach(x => Practice.solved.add(x));
}
if (!fromHash()) setMode('lecture', false);
