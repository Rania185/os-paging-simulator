/* Screens: the translation look-aside buffer, and the TLB at a context switch.
   The TLB always uses the original page table PT0, so the guided example keeps its published results. */
const GUIDED = [13, 14, 6, 15, 9, 6], TLB_SIZE = 2;
/* fully associative TLB with LRU replacement: one record per reference */
function tlbRun(seq, size = TLB_SIZE, pt = PT0) {
  const slots = Array(size).fill(null); let hits = 0, acc = 0;
  return seq.map((la, r) => {
    const p = la >> 2, d = la & 3, f = pt[p], before = slots.slice(); let at = slots.findIndex(e => e && e.p === p); const hit = at >= 0; let victim = null;
    if (!hit) { at = slots.indexOf(null); if (at < 0) { at = slots.reduce((b, e, i) => e.used < slots[b].used ? i : b, 0); victim = slots[at]; } }
    slots[at] = {p, f, used: r + 1}; hits += hit; const acc0 = acc; acc += hit ? 1 : 2;
    return {r, la, p, d, f, pa: f * S + d, ch: LETTERS[la], hit, at, victim, before, after: slots.slice(), hits, acc0, acc};
  });
}
const frac = (a, b) => `<span class="fr"><i>${a}</i><i>${b}</i></span>`;
const near = x => `${Math.abs(+x.toFixed(4) - x) > 1e-9 ? '≈' : '='} ${+x.toFixed(4)}`;
const pct = (a, b) => b ? `${+(a / b * 100).toFixed(2)}%` : '–';

/* TLB: hardware, so drawn with a dark header. cols = [title, key, class, x share] */
function tlbBox(o, rows, {sel = -1, tone = '', cols, cmp = null, name = 'TLB'} = {}) {
  let s = T(o.x, o.y - 14, name, o.f, 'bold', 'start') + `<g class="shadow">${R(o.x, o.y, o.w, o.hh + rows.length * o.rh, '#fff', V('tlb'), 3, 10)}</g>` + `<path d="M${o.x} ${o.y + o.hh}V${o.y + 10}q0 -10 10 -10H${o.x + o.w - 10}q10 0 10 10V${o.y + o.hh}z" fill="${V('tlb')}"/>`;
  cols.forEach(([t, , , x]) => { s += T(o.x + o.w * x, o.y + o.hh * .7, t, o.f - 4, 'bold w'); });
  rows.forEach((e, i) => {
    const y = o.y + o.hh + i * o.rh, on = i === sel, z = Math.min(34, o.rh * .48), bg = on ? {hit: V('green'), bad: V('redT'), new: V('purpleT'), out: V('redT')}[tone] : '';
    if (i) s += `<path d="M${o.x} ${y}h${o.w}" stroke="${V('line')}" stroke-width="2"/>`;
    if (bg) s += R(o.x + 5, y + 5, o.w - 10, o.rh - 10, bg, tone === 'hit' ? 'none' : tone === 'new' ? V('purple') : V('red'), 3, 7);
    if (!e) s += T(o.x + o.w / 2, y + o.rh / 2 + 8, 'empty', o.f - 2, 'mu');
    else cols.forEach(([, k, c, x], j) => { s += T(o.x + o.w * x, y + o.rh / 2 + (k === 'last' ? .3 * o.f : z * .36), k === 'last' ? (e.used ? 'ref. ' + e.used : '') : e[k], k === 'last' ? o.f - 3 : z, (k === 'last' ? '' : 'm ') + (on && tone === 'hit' ? 'w' : c)); });
    if (cmp) { const m = cmp[i], cx = o.x - 22, cy = y + o.rh / 2; s += `<circle cx="${cx}" cy="${cy}" r="17" fill="${m === null ? '#fff' : m ? V('green') : '#fff'}" stroke="${m ? V('green') : V('slate')}" stroke-width="3"/>` + T(cx, cy + 8, m === null ? '?' : m ? '=' : '≠', 22, 'm ' + (m ? 'w' : 'mu')); }
  });
  return s;
}
const TCOL = [['Page', 'p', 'fB', .18], ['Frame', 'f', 'fG', .47], ['Last used', 'last', 'mu', .78]];
/* choices for the predicted number of hits: the result and its neighbours */
const hitOpts = (h, n) => [...new Set([h - 1, h, h + 1, h + 2, n].map(x => Math.max(0, Math.min(n, x))))].sort((a, b) => a - b);
const STG = {ask: 1, find: 2, pt: 3, hit: 3, upd: 4, pa: 5};

const TLB = Screen({
  title: 'Translation Look-Aside Buffer', seq: GUIDED.slice(), whole: false, err: '',
  build() { this.run = tlbRun(this.seq); this.st = [{s: 'intro', r: 0}]; this.run.forEach((x, r) => (x.hit ? ['ask', 'find', 'hit', 'pa'] : ['ask', 'find', 'pt', 'upd', 'pa']).forEach(s => this.st.push({s, r}))); ['s1', 'sr', 'sa', 's2', 's3'].forEach(s => this.st.push({s, r: this.run.length - 1})); },
  own() { return this.seq.join() !== GUIDED.join(); },
  at(k) { const {s, r} = this.st[k], v = this.run[r], end = /^s.$/.test(s), q = end ? 5 : STG[s] || 0; return {s, r, v, q, end, hits: v.hits - (v.hit && q < 2 ? 1 : 0), seen: q >= 2 ? r + 1 : r, acc: q >= 5 ? v.acc : v.acc0 + (!v.hit && q >= 3 ? 1 : 0)}; },
  scene(k) { const {s, r, v, end} = this.at(k); return s === 'intro' ? `The MMU now has a translation look-aside buffer (TLB): fully associative, ${TLB_SIZE} entries, initially empty. Page size: 4 bytes. When the TLB is full, a new entry replaces the least recently used one (LRU), the entry whose last use is longest ago.` : end ? `Reference sequence: ${this.seq.join(', ')}. TLB with ${TLB_SIZE} entries, initially empty, LRU replacement.` : `Reference ${r + 1} of ${this.seq.length}: the CPU generates logical address ${v.la}.`; },
  guide(k) { const {s, v} = this.at(k); return s === 'sr' ? 'What does the hit ratio tell us about the TLB?' : s === 'pa' ? `How many main-memory accesses did address ${v.la} need?` : 'How many main-memory accesses does the TLB save?'; },
  count(k) { const {s, r, end} = this.at(k); return end ? 'Results' : s === 'intro' ? 'Start' : `Reference ${r + 1} of ${this.seq.length}`; },
  /* one click can play a whole reference; it always stops at the question of the next one */
  jump(k) { if (!this.whole || this.st[k].s !== 'ask') return k + 1; while (this.st[k].s !== 'pa') k++; return k; },
  geo: () => compact() ? {vw: 760, vh: 1190, f: 19, vf: 42, strip: [20, 8, 720, 62], stats: [20, 86, 720, 70], cpu: [20, 186, 126, 92], la: [196, 180, 150, 104], p: [396, 180, 150, 104], d: [596, 180, 144, 104], tlb: {x: 340, y: 366, w: 370, hh: 34, rh: 58, f: 19}, tb: {x: 340, y: 566, w: 200, hh: 34, rh: 46, f: 19}, pa: [20, 380, 226, 126], pm: {x: 24, y: 886, lab: 96, cw: 60, rh: 66, cols: 2, step: 368, f: 18}, mem: [6, 536, 748, 636], pt: null, lm: null}
    : {vw: 1840, vh: 716, f: 23, vf: 54, strip: [24, 6, 940, 70], stats: [1000, 6, 830, 70], cpu: [24, 128, 144, 116], la: [214, 128, 174, 116], p: [444, 128, 164, 116], d: [444, 560, 164, 116], tlb: {x: 700, y: 136, w: 372, hh: 38, rh: 72, f: 23}, tb: {x: 1220, y: 192, w: 200, hh: 40, rh: 54, f: 22}, pa: [780, 530, 280, 156], pm: {x: 1482, y: 158, lab: 104, cw: 60, rh: 68, cols: 1, step: 0, f: 20}, mem: [1186, 100, 652, 610], pt: [1482, 142], lm: {x: 24, y: 390, lab: 86, cw: 66, rh: 74, f: 21}},
  wires(g, v) {
    const row = i => g.tlb.y + g.tlb.hh + (i + .5) * g.tlb.rh, ty = ptY(g.tb, v.p), [mx, my0] = pmAt(g.pm, v.f * 4), my = my0 + (g.pm.rh - 11) / 2, X0 = g.tlb.x - 41, xl = mx - g.pm.lab - 4;
    if (compact()) return {cl: 'M146 232H190', lp: 'M346 232H390', ld: 'M300 284V304H568V232H590', c0: `M450 284V318H276V${row(0)}H${X0 - 4}`, c1: `M450 284V318H276V${row(1)}H${X0 - 4}`, pt: `M500 284V318H736V${ty}H546`, hf: `M710 ${row(v.at)}H722V528H268V444H252`, tf: `M340 ${ty}H190V512`, dp: 'M668 284V328H133V374', pm: `M60 506V860H${xl - 8}V${my}H${xl}`};
    return {cl: 'M168 186H208', lp: 'M388 170H438', ld: 'M388 210H414V618H438', c0: `M608 186H634V${row(0)}H${X0 - 4}`, c1: `M608 186H634V${row(1)}H${X0 - 4}`, pt: `M526 244V420H1200V${ty}H1214`, hf: `M1072 ${row(v.at)}H1120V478H920V524`, tf: `M1320 ${g.tb.y + g.tb.hh + 4 * g.tb.rh}V478H960V524`, dp: 'M608 618H774', pm: `M1060 640H1458V${my}H${xl}`};
  },
  paint(k, fresh) {
    K = k; FRESH = fresh;
    const g = this.geo(), {s: st, r, v, q, end, hits, seen, acc} = this.at(k), w = this.wires(g, v), f = g.f, c = compact(), n = this.seq.length, hitOn = v.hit && q >= 2, miss = !v.hit && q >= 2;
    let s = '';
    /* reference sequence: a click shows the beginning of that reference */
    { const [x, y, W, H] = g.strip, lab = c ? 0 : 130, cw = Math.min(118, (W - lab) / n); if (!c) s += T(x, y + H / 2 + 8, 'References', f, 'bold', 'start');
      this.run.forEach((u, i) => { const now = i === r && st !== 'intro' && !end, done = i < seen && st !== 'intro' || end, col = u.hit ? 'green' : 'purple', X1 = x + lab + i * cw;
        s += `<g data-x="ref" data-v="${i}" class="pick">${R(X1 + 3, y, cw - 6, H, done ? V(col + 'T') : '#fff', now ? V('ink') : done ? V(col) : V('line'), now ? 5 : 2, 10, 'class="hot"')}${T(X1 + cw / 2, y + H * .5, u.la, Math.min(30, cw * .42), 'm ' + (done || now ? 'fB' : 'mu'))}${T(X1 + cw / 2, y + H * .86, done ? (u.hit ? 'hit' : 'miss') : '·', Math.min(20, cw * .34), done ? 'bold ' + (u.hit ? 'fG' : 'fP') : 'mu')}</g>`; }); }
    { const [x, y, W, H] = g.stats, sh = [.13, .13, .15, .22, .37]; let X1 = x; [['Refs', seen, ''], ['Hits', hits, 'fG'], ['Misses', seen - hits, 'fP'], ['Hit ratio', pct(hits, seen), ''], [c ? 'Memory accesses' : 'Main-memory accesses', acc, '']].forEach(([l, a, cl], i) => { const z = W * sh[i]; s += R(X1 + 3, y, z - 6, H, '#fff', i === 4 ? V('ink') : V('line'), i === 4 ? 4 : 2, 10) + T(X1 + z / 2, y + H * .32, l, f - 4, 'mu') + T(X1 + z / 2, y + H * .84, st === 'intro' ? (i === 3 ? '–' : 0) : a, 30, 'm ' + cl); X1 += z; }); }
    /* main memory encloses the page table and the frames */
    s += R(...g.mem, '#fff', V('slate'), 3, 20, 'fill-opacity=".55"') + T(...(c ? [g.mem[0] + g.mem[2] - 30, g.mem[1] + 236, 'Main memory', f, 'bold', 'end'] : [g.mem[0] + 22, g.mem[1] + f + 8, 'Main memory', f, 'bold', 'start']));
    for (const [id, col, on] of [['cl', 'blue', q >= 1], ['lp', 'blue', q >= 1], ['ld', 'orange', q >= 1], ['c0', 'blue', q >= 2], ['c1', 'blue', q >= 2], ['pt', 'blue', miss && q >= 3], ['tf', 'green', miss && q >= 3], ['hf', 'green', hitOn && q >= 3], ['dp', 'orange', q >= 5], ['pm', 'green', q >= 5]]) s += wire(id, w[id], col, on);
    s += chip(...g.cpu, 'CPU', c ? 28 : 34) + (q >= 5 ? T(g.cpu[0], g.cpu[1] + g.cpu[3] + f + (c ? 6 : 18), `received ${v.ch}`, f, 'bold fG', 'start') : '');
    const B = (b, l, val, on, col) => vbox(...b, l, val, on, col, f - 3, g.vf);
    s += B(g.la, 'Logical address', v.la, q >= 1, 'blue') + B(g.p, 'Page number p', v.p, q >= 1, 'blue') + B(g.d, 'Offset d', v.d, q >= 1, 'orange');
    const T_ = q >= 4 || (v.hit && q >= 2) ? v.after : v.before;
    s += tlbBox(g.tlb, T_, {cols: TCOL, sel: end ? -1 : hitOn || (miss && q >= 4) ? v.at : -1, tone: v.hit ? 'hit' : 'new', cmp: end ? null : T_.map((e, i) => q < 2 ? null : !!v.before[i] && v.before[i].p === v.p), name: c ? 'TLB (in the MMU)' : 'TLB, inside the MMU'});
    if (q >= 2 && !end) { const [x, y] = [g.tlb.x + g.tlb.w, g.tlb.y - 14]; s += T(x, y, v.hit ? 'TLB hit' : 'TLB miss', f + 5, 'bold ' + (v.hit ? 'fG' : 'fP'), 'end'); }
    /* page table: bypassed on a hit */
    s += `<g opacity="${hitOn && !end ? .32 : 1}">${ptab(g.tb, {pt: PT0, sel: miss && q >= 3 && !end ? v.p : -1}).replace('>Page table<', '>Page table, frame 2<')}</g>`;
    if (hitOn && !end) s += T(g.tb.x + g.tb.w / 2, g.tb.y + g.tb.hh + 4 * g.tb.rh + (c ? 24 : 30), 'not accessed', f, 'bold fG');
    /* physical address */
    { const [x, y, W, H] = g.pa, on = q >= 5, F = q >= 3 ? `<tspan class="fG">${v.f}</tspan>` : 'f', D = on ? `<tspan class="fO">${v.d}</tspan>` : 'd';
      s += `<g class="${on ? 'shadow' : ''}">${R(x, y, W, H, on ? V('greenT') : '#fff', q >= 3 ? V('green') : V('line'), on ? 4 : 2, 14)}</g>` + T(x + W / 2, y + f + 9, 'Physical address', f, on ? 'bold' : 'mu') + T(x + W / 2, y + f * 2.4 + 10, `${F} × 4 + ${D}`, f + 3, 'm ' + (q >= 3 ? '' : 'mu')) + T(x + W / 2, y + H * .92, on ? v.pa : '?', g.vf, 'm ' + (on ? 'fG' : 'mu')); }
    s += (g.pt ? T(...g.pt, 'Frames', f - 2, 'bold', 'start') : '') + pmTables(g.pm, {pt: PT0, row: a => q >= 5 && a === v.f ? 'cur' : '', look: a => q >= 5 && a === v.pa ? 'pa' : ''}, [[TFRAME, PT0, {sel: miss && q >= 3 && !end ? v.p : -1, name: 'Table', sub: 'frame 2'}]]);
    if (miss && q >= 3) s += badge(...(c ? [736, 480] : [1150, 420]), 1, 'purple');
    if (q >= 5) s += badge(...(c ? [60, 700] : [1130, 640]), v.hit ? 1 : 2, 'green');
    if (g.lm) s += T(g.lm.x, g.lm.y - 18, 'Logical memory', f - 1, 'bold', 'start') + lm(g.lm, {hit: false, row: i => q >= 1 && i === v.p ? 'cur' : '', look: a => q >= 1 && a === v.la ? 'sel' : ''});
    finish(g.vw, g.vh, s, `TLB with ${TLB_SIZE} entries: ${T_.map(e => e ? `page ${e.p} to frame ${e.f}` : 'empty').join(', ')}. ` + (q ? `Reference ${r + 1}, logical address ${v.la}, page ${v.p}.` : '') + (q >= 2 ? ` TLB ${v.hit ? 'hit' : 'miss'}.` : '') + (q >= 5 ? ` Physical address ${v.pa}, byte ${v.ch}.` : '') + ` Hits ${hits}, misses ${seen - hits}, main-memory accesses ${acc}.`);
  },
  async play(k) {
    const {s, v} = this.at(k), g = this.geo(), L = g.tlb, row = i => [L.x, L.y + L.hh + i * L.rh, L.w, L.rh];
    if (s === 'ask') { this.paint(k); [...svg.querySelectorAll('#w-cl,#w-lp,#w-ld')].forEach(e => { e.setAttribute('class', 'wire'); e.removeAttribute('marker-end'); }); await pulse(g.cpu); await travel('cl', v.la, 'blue', 500); await Promise.all([travel('lp', v.p, 'blue', 700), travel('ld', v.d, 'orange', 1000)]); }
    else if (s === 'find') { /* the page number reaches every entry at the same moment */
      await Promise.all(v.before.map((_, i) => travel('c' + i, v.p, 'blue', 1000)));
      const e = add(v.before.map((x, i) => { const [a, b, c, d] = row(i); return R(a + 4, b + 4, c - 8, d - 8, x && x.p === v.p ? V('green') : V('slate'), 'none', 0, 7, 'fill-opacity=".3"'); }).join(''));
      for (let i = 0; i < 2; i++) await tween(320, t => e.setAttribute('opacity', Math.sin(Math.PI * t))); e.remove();
    } else if (s === 'pt') { await travel('pt', v.p, 'blue', 1500); const t = g.tb; await pulse([t.x + 4, t.y + t.hh + v.p * t.rh + 4, t.w - 8, t.rh - 8], 'purple', 7); await travel('tf', v.f, 'green', 1000); }
    else if (s === 'hit') { await pulse(row(v.at), 'green', 8); await travel('hf', v.f, 'green', 1100); }
    else if (s === 'upd') {
      const t = g.tb, [x, y, w, h] = row(v.at);
      if (v.victim) { const e = add(R(x + 5, y + 5, w - 10, h - 10, V('redT'), V('red'), 4, 7) + T(x + w / 2, y + h / 2 + 9, `page ${v.victim.p} removed`, L.f, 'bold fR')); await tween(350, q => e.setAttribute('opacity', q)); await wait(650); e.lastChild.remove(); }
      const e = await fly(R(0, 0, w - 14, h - 14, V('purple'), '#fff', 3, 8) + T((w - 14) / 2, h / 2 + 6, `${v.p} → ${v.f}`, 34, 'm w'), [t.x, t.y + t.hh + v.p * t.rh], [x + 7, y + 7], 1200, 60); await wait(150); e.remove();
    } else if (s === 'pa') {
      const O = g.pm, [x, y] = pmAt(O, v.pa), z = g.cpu; await travel('dp', v.d, 'orange', 700); await travel('pm', v.pa, 'green', 1100);
      await fly(tokenG(v.ch, 'green', tokenSize()), [x + O.cw / 2, y + O.rh / 2], [z[0] + z[2] / 2, z[1] + z[3] / 2], 1200, compact() ? 0 : 40);
    }
  },
  text(k) {
    const {s, r, v, q, end} = this.at(k), {la, p, d, f, pa, ch, hit, before, victim, after} = v, R0 = this.run, n = R0.length, H = R0[n - 1].hits, M = n - H, A = R0[n - 1].acc, full = !before.includes(null), T0 = 'Test it with Next step.', nm = e => `page ${e.p}`;
    const firstMiss = R0.findIndex(x => !x.hit), firstHit = R0.findIndex(x => x.hit), missNo = R0.slice(0, r + 1).filter(x => !x.hit).length, fresh = !this.seq.slice(0, r).includes(la), prev = R0.slice(0, r).filter(x => x.p === p).pop();
    const old = after.filter(Boolean).reduce((b, e) => e.used < b.used ? e : b), all = after.every(Boolean), key = x => 'tb' + x + r;
    const cnt = () => ask(key('c'), `How many main-memory accesses will address ${la} need?`, [[1, hit ? 'Correct. Only the data access remains.' : 'The page-table entry must also be read from main memory.'], [2, hit ? 'The frame number is already known, so the page table is not read.' : 'Correct. One for the page table and one for the data.']]);
    const pas = () => ask(key('a'), `Address ${la} is in frame ${f} at offset ${d}. What is its physical address?`, [...new Set([pa, f + d, la, f * 4])].sort((a, b) => a - b).map(x => [x, x === pa ? `Correct. ${f} × 4 + ${d} = ${pa}.` : x === la ? 'This is the logical address.' : x === f * 4 ? `This is the first byte of frame ${f}. Add the offset.` : 'Multiply the frame number by S before adding the offset.']));
    if (s === 'intro') {
      const o = hitOpts(H, n);
      say('', '', ask('tbH', `The CPU will generate ${this.seq.join(', ')}. How many of these ${n === 1 ? 'references' : n + ' references'} will find their translation in the TLB?`, o.map(x => [x, 'Keep your prediction. The simulation will check it.'])));
    } else if (s === 'ask') say(`Address ${la} is in page ${p}`, `The offset is ${d}. The TLB is searched before the page table.`, ask(key('q'), r === firstMiss && r === 0 ? `The TLB is empty. Will address ${la} produce a hit or a miss?` : fresh && prev ? `Address ${la} has never been requested before. Will it produce a hit or a miss?` : `Address ${la} is in page ${p}. Will the TLB lookup be a hit or a miss?`, [['Hit', T0], ['Miss', T0]]));
    else if (s === 'find') {
      pred(key('q'), hit ? 0 : 1);
      const Q = !hit && missNo === 1 ? ask(key('o'), 'Is the offset required for the TLB lookup?', [['Yes', 'No. The TLB stores one frame number per page, so only the page number is compared.'], ['No', 'Correct. Only the page number is compared. The offset is used later, unchanged.']])
        : hit && r === firstHit && fresh ? ask(key('w'), `Why can address ${la} produce a TLB hit even though it has never been requested before?`, [[`It is in the same page as ${prev.la}`, `Correct. The TLB remembers pages, not addresses. Address ${prev.la} already brought in page ${p}.`], ['Its byte was loaded earlier', 'No. The TLB does not store bytes. It stores the frame number of a page.'], ['The addresses are neighbours', `Not sufficient. Addresses 3 and 4 are neighbours but lie in different pages.`]])
        : !hit && missNo === 2 ? ask(key('m'), `Does this TLB miss mean that page ${p} is absent from physical memory?`, [['Yes', `No. Page ${p} is in frame ${f}. Only its translation is missing from the TLB.`], ['No', `Correct. Page ${p} is in frame ${f}. Only its translation is missing from the TLB.`]]) : cnt();
      say(hit ? `TLB hit: page ${p} is found` : `TLB miss: page ${p} is not found`, 'This fully associative TLB checks every entry in parallel. A set-associative TLB checks the selected set.', Q);
    } else if (s === 'hit') say('The page table is bypassed', `The TLB returns frame ${f} directly. No main-memory access has been needed so far.`, r === firstHit ? cnt() : pas());
    else if (s === 'pt') {
      const o = before.filter(Boolean).slice().sort((a, b) => a.p - b.p), lru = o.reduce((b, e) => b && b.used < e.used ? b : e, null);
      say('Access 1 reads the page table', `PageTable[${p}] = ${f}. The access takes place in main memory.`, full ? ask(key('v'), 'The TLB is full. Which entry will be replaced, and why?', o.map(e => ['Page ' + e.p, e === lru ? `Correct. Page ${e.p} was last used by reference ${e.used}, longer ago than any other entry.` : `Page ${e.p} was used more recently, by reference ${e.used}. Least recently used (LRU) removes the other entry.`]))
        : ask(key('s'), `What should the MMU do with the result “page ${p} is in frame ${f}”?`, [['Use it and forget it', 'Then the next reference to this page would need the page table again.'], ['Store it in the TLB', 'Correct. The next reference to this page can then be a hit.']]));
    } else if (s === 'upd') say(victim ? `Page ${p} replaces page ${victim.p}` : `Page ${p} → frame ${f} is stored in the TLB`, victim ? `Page ${victim.p} was last used by reference ${victim.used}. LRU removes the entry that has not been used for the longest time. Page ${victim.p} itself stays in physical memory.` : 'An empty entry is available, so nothing is replaced.', missNo === 1 ? ask(key('d'), 'Does the TLB now store the requested byte?', [['Yes', `No. It stores only the pair page ${p}, frame ${f}. The byte is still in main memory.`], ['No', `Correct. It stores only the pair page ${p}, frame ${f}. The byte must still be read from main memory.`]]) : pas());
    else if (s === 'pa') say(hit ? 'One main-memory access' : 'Two main-memory accesses', hit ? `Only byte ${ch} at physical address ${pa} was read from main memory.` : `Access 1 read the page-table entry. Access 2 read byte ${ch} at physical address ${pa}.`);
    else if (s === 's1') { pred('tbH', hitOpts(H, n).indexOf(H)); say(`${H} hit${H === 1 ? '' : 's'} and ${M} miss${M === 1 ? '' : 'es'}`, `The CPU made ${n} memory references.`, ask('tbF', `What fraction of the ${n} memory references are TLB hits?`, [...new Set([`${H} / ${n}`, `${M} / ${n}`, `${n} / ${n}`])].map(x => [x, x === `${H} / ${n}` ? `Correct. ${H} of all ${n} references are hits.` : `Compare the number of hits, ${H}, with all ${n} references.`]))); }
    else if (s === 'sr') say(`The hit ratio is ${pct(H, n)}`, 'It is the fraction of memory references whose translations are found in the TLB.');
    else if (s === 'sa') say('α denotes the hit ratio', 'α is a number between 0 and 1 without a unit: 0 means that no reference is a hit, 1 that every reference is a hit.', ask('tbW', `How many main-memory accesses would the same ${n} references need without a TLB?`, [...new Set([n, A, 2 * n])].sort((a, b) => a - b).map(x => [x, x === 2 * n ? `Correct. ${n} × 2 = ${2 * n}.` : `Without a TLB every reference needs two accesses.`])));
    else if (s === 's2') say(`${A} accesses instead of ${2 * n}`, `Every hit saves one main-memory access. This sequence has ${H} hit${H === 1 ? '' : 's'}.`, all ? ask('tbN', 'Another page is now requested that is not in the TLB. Which entry will be replaced, and why?', after.slice().sort((a, b) => a.p - b.p).map(e => ['Page ' + e.p, e === old ? `Correct. It was last used by reference ${e.used}, the longest time ago.` : `Page ${e.p} was used by reference ${e.used}, more recently than ${nm(old)}.`])) : null);
    else say('A small TLB helps because pages are reused', 'Programs usually make many references to the same few pages. The slides give 64 to 1,024 entries as an example. Larger TLBs exist. LRU is used here for illustration; other replacement policies exist.', null, true);
    const T1 = R0.slice(0, end ? n : r + (q >= 5 ? 1 : 0));
    cards([
      card('This reference', '', q >= 1 && !end && wk(`${col('B', `p = ${p}`)}, ${col('O', `d = ${d}`)}`), q >= 3 && !end && wk(hit ? `TLB: ${p} → ${col('G', f)}` : `${col('P', 'PageTable')}[${p}] = ${col('G', f)}`), q >= 5 && !end && wk(`${f} × 4 + ${d} = ${col('G', pa)}`), q >= 5 && !end && wk(hit ? '1 access' : `${col('P', 1)} + ${col('G', 1)} = 2 accesses`)),
      card('All references', '', T1.length > 0 && `<div class="hist">${htab([['Logical address', T1.map(x => x.la)], ['Page → frame', T1.map(x => `${x.p} → ${x.f}`)], ['Result', T1.map(x => x.hit ? col('G', 'hit') : col('P', 'miss'))], ['Physical address', T1.map(x => x.pa)]])}</div>`),
      card('Hit ratio', '', end && s !== 's1' && `<div class="gen hr">hit ratio = ${frac('number of hits', 'total references')}</div>`, end && s !== 's1' && `<div class="wk hr late" style="--i:1">${frac(H, n)} ${near(H / n)} = <b>${pct(H, n)}</b></div>`, end && s !== 's1' && s !== 'sr' && `<div class="gen hr late" style="--i:0">${col('G', 'α')} = hit ratio ${near(H / n)}</div>`),
      card('Accesses', '', (s === 's2' || s === 's3') && wk(`${H} × 1 + ${M} × 2 = <b>${A}</b> accesses`), s === 's3' && '<div class="gen sm">accesses = hits × 1 + misses × 2</div>')], end ? ({s1: 1, sr: 2, sa: 2}[s] || 3) : 0);
  },
  tools() { return `<label class="lab" for="seqIn">Addresses</label><input id="seqIn" class="wide" autocomplete="off" value="${this.seq.join(', ')}"><span id="seqErr" class="no" aria-live="polite"></span>${this.own() ? '<button type="button" data-x="guided" title="Return to 13, 14, 6, 15, 9, 6">Guided</button>' : ''}<button type="button" class="tog" data-x="whole" aria-pressed="${this.whole}">Whole reference</button><button type="button" data-x="again" ${this.st[target ?? pos[cur]].r === undefined || !STG[this.st[target ?? pos[cur]].s] ? 'disabled' : ''}>Replay reference</button>`; },
  load(seq) { this.seq = seq; this.build(); Object.keys(picks).forEach(q => { if (/^tb/.test(q)) delete picks[q]; }); settle(0, true); },
  act(a, v, k) {
    const first = r => this.st.findIndex(x => x.r === r && x.s === 'ask');
    if (a === 'ref') settle(first(+v)); else if (a === 'whole') { this.whole = !this.whole; settle(k); } else if (a === 'guided') this.load(GUIDED.slice());
    else if (a === 'again') { const r = this.st[k].r, b = first(r); let e = b; while (this.st[e].s !== 'pa') e++; sequence(b, e); }
  },
  field(t) {
    if (t.id !== 'seqIn') return;
    const raw = t.value.trim().split(/[\s,;]+/).filter(Boolean), ok = raw.length > 0 && raw.length <= 12 && raw.every(x => /^\d+$/.test(x) && +x <= 15);
    if (!ok) { $('seqErr').textContent = 'Enter 1 to 12 addresses from 0 to 15.'; t.setAttribute('aria-invalid', 'true'); return; }
    $('seqErr').textContent = ''; t.removeAttribute('aria-invalid');
    const s = raw.map(Number); if (s.join() !== this.seq.join()) this.load(s);
  },
  reset() { this.seq = GUIDED.slice(); this.whole = false; this.err = ''; this.build(); }
});
TLB.build(); Object.defineProperty(TLB, 'last', {get() { return this.st.length - 1; }, configurable: true, enumerable: true});

/* ---------- context switches: flushing, address-space identifiers, wired entries ---------- */
const TlbSwitch = Screen({
  title: 'TLB and context switches', last: 5,
  scene: k => k === 3 ? 'The same switch to P2, with a TLB that also stores the process of each entry.' : k === 4 ? 'The operating system switches back to P1. No entry has been removed from the TLB.' : k === 5 ? 'Some translations are needed again and again, for example those of important operating-system code.' : k === 2 ? 'The same switch to P2. All entries of this TLB were removed when the address space changed.' : 'The operating system switches from P1 to P2 without flushing the TLB. The entries do not show which process they belong to: this TLB has no address-space identifiers (ASIDs).',
  guide: k => k === 5 ? 'How can an important TLB entry be protected from replacement?' : 'Are the TLB entries of P1 still useful after a context switch?',
  geo: () => compact() ? {vw: 760, vh: 670, f: 19, a: {x: 24, y: 56, w: 200, hh: 34, rh: 44, f: 19}, b: {x: 24, y: 350, w: 200, hh: 34, rh: 44, f: 19}, req: [300, 56, 200, 110], tlb: {x: 330, y: 250, w: 400, hh: 36, rh: 68, f: 19}, res: [330, 490, 400, 130], tag: [120, 22]}
    : {vw: 1840, vh: 600, f: 24, a: {x: 60, y: 56, w: 250, hh: 38, rh: 46, f: 24}, b: {x: 60, y: 356, w: 250, hh: 38, rh: 46, f: 24}, req: [470, 210, 210, 140], tlb: {x: 820, y: 180, w: 500, hh: 44, rh: 84, f: 24}, res: [1450, 180, 360, 200]},
  view(k) {
    const e = (id, p, f, x = {}) => ({id, p, f, ...x}), A = e(1, 0, 5), B = e(1, 3, 1), P2 = e(2, 0, 0);
    return [
      {run: 2, p: 0, rows: [A, B]}, {run: 2, p: 0, rows: [A, B], sel: 0, tone: 'bad', f: 5, ok: false, note: 'belongs to P1'}, {run: 2, p: 0, rows: [P2, null], sel: 0, tone: 'new', f: 0, ok: true, note: 'from the table of P2'},
      {run: 2, p: 0, rows: [P2, B], sel: 0, tone: 'hit', f: 0, ok: true, note: 'page and ASID match', id: true}, {run: 1, p: 3, rows: [P2, B], sel: 1, tone: 'hit', f: 1, ok: true, note: 'still in the TLB', id: true},
      {run: 1, p: 2, rows: [e(1, 2, 4), B], sel: 0, tone: 'new', f: 4, ok: true, note: 'page 3 was not replaced', id: true, wired: 1}][k];
  },
  paint(k, fresh) {
    K = k; FRESH = fresh;
    const g = this.geo(), f = g.f, v = this.view(k), c = compact(), L = g.tlb;
    const tab = (o, pt, n) => `<g opacity="${v.run === n ? 1 : .45}">${ptab(o, {pt}).replace('>Page table<', `>${c ? 'Table' : 'Page table'} of P${n}<`)}</g>` + (v.run === n ? (c ? T(o.x + o.w / 2, o.y + o.hh + 4 * o.rh + 24, 'running', f - 1, 'bold') : T(o.x + o.w + 16, o.y + 26, 'running', f - 2, 'bold', 'start')) : '');
    let s = tab(g.a, PT0, 1) + tab(g.b, PT2, 2);
    const row = i => L.y + L.hh + (i + .5) * L.rh, w = c ? i => `M400 166V210H290V${row(i)}H${L.x - 45}` : i => `M680 280H745V${row(i)}H${L.x - 45}`;
    s += wire('q0', w(0), 'blue', k > 0) + wire('q1', w(1), 'blue', k > 0) + (k > 0 && !v.ok ? `<path id="w-r" class="flow sR" d="${c ? 'M530 422V484' : `M${L.x + L.w} ${row(0)}H1442`}"/>` : wire('r', c ? 'M530 422V484' : `M${L.x + L.w} ${row(v.sel || 0)}H1442`, 'green', k > 0));
    s += vbox(...g.req, `P${v.run} requests page`, v.p, true, 'blue', f - 2, c ? 44 : 60) + (v.id ? T(...(c ? [g.req[0] + g.req[2] + 18, g.req[1] + 60] : [g.req[0] + g.req[2] / 2, g.req[1] + g.req[3] + f + 12]), `ASID ${v.run}`, f, 'bold', c ? 'start' : 'middle') : '');
    const cols = v.id ? [['ASID', 'id', '', .17], ['Page', 'p', 'fB', .47], ['Frame', 'f', 'fG', .79]] : [['Page', 'p', 'fB', .3], ['Frame', 'f', 'fG', .7]];
    s += tlbBox(L, v.rows, {cols, sel: v.sel ?? -1, tone: v.tone, cmp: v.rows.map((e, i) => k === 0 ? null : k === 2 || k === 5 ? false : i === v.sel)});
    if (v.wired !== undefined) { const y = row(v.wired); s += from(5, R(L.x + 5, y - L.rh / 2 + 5, L.w - 10, L.rh - 10, 'none', V('ink'), 4, 7, 'stroke-dasharray="10 7"') + T(L.x + L.w / 2, c ? g.res[1] + g.res[3] + 32 : L.y + L.hh + 2 * L.rh + f + 14, 'dashed: wired down, not replaced normally', f - 3, 'bold')); }
    const [x, y, W, H] = g.res, col = k === 0 ? 'mu' : v.ok ? 'fG' : 'fR';
    s += R(x, y, W, H, k === 0 ? '#fff' : v.ok ? V('greenT') : V('redT'), k === 0 ? V('line') : v.ok ? V('green') : V('red'), k ? 4 : 2, 14) + T(x + W / 2, y + f + 12, 'Frame number f', f - 1, k ? 'bold' : 'mu') + T(x + W / 2, y + H * .66, k ? v.f : '?', c ? 44 : 62, 'm ' + col) + T(x + W / 2, y + H * .9, k ? v.note : '', f - 2, 'bold ' + col);
    finish(g.vw, g.vh, s, `P${v.run} requests page ${v.p}. TLB: ${v.rows.map(e => e ? `${v.id ? `ASID ${e.id}, ` : ''}page ${e.p} to frame ${e.f}` : 'empty').join('; ')}.` + (k ? ` Result: frame ${v.f}, ${v.note}.` : ''));
  },
  async play(k) {
    const g = this.geo(), L = g.tlb, v = this.view(k), look = () => Promise.all([travel('q0', v.p, 'blue', 900), travel('q1', v.p, 'blue', 900)]), at = i => [L.x + 7, L.y + L.hh + i * L.rh + 7];
    const store = async (o, p, f, i) => { const e = await fly(R(0, 0, L.w - 14, L.rh - 14, V('purple'), '#fff', 3, 8) + T((L.w - 14) / 2, L.rh / 2 + 6, `${p} → ${f}`, 32, 'm w'), [o.x, o.y + o.hh + p * o.rh], at(i), 1200, 30); e.remove(); };
    if (k === 1) await look();
    if (k === 2) { const e = add([0, 1].map(i => R(...at(i), L.w - 14, L.rh - 14, '#fff', V('red'), 4, 7) + T(L.x + L.w / 2, at(i)[1] + L.rh / 2 + 2, 'flushed', L.f, 'bold fR')).join('')); await tween(400, t => e.setAttribute('opacity', t)); await wait(700); await look(); await store(g.b, 0, 0, 0); }
    if (k === 3 || k === 4) { this.paint(k); await look(); }
    if (k === 5) { this.paint(4); await look(); await store(g.a, 2, 4, 0); }
  },
  text(k) {
    const P = (n, ...a) => k === n ? pred(...a) : '';
    say(...[
      ['', '', ask('ts0', 'P2 requests its own page 0. Which frame would this TLB incorrectly return?', [['Frame 0', 'Test it with Next step.'], ['Frame 1', 'Test it with Next step.'], ['Frame 5', 'Test it with Next step.']])],
      ['The TLB returns the wrong frame', `${P(1, 'ts0', 2)}Page 0 of P1 is in frame 5, but page 0 of P2 is in frame 0. P2 would read memory that belongs to P1.`, ask('ts1', 'What would prevent P2 from receiving a frame number of P1?', [['Empty the TLB at the switch', 'This works. It is called flushing; see the next step.'], ['Mark each entry with its process', 'This works as well. It is shown after flushing.'], ['Use a larger TLB', 'The size does not help. Both processes would still have a page 0.']])],
      ['Solution 1: flush the TLB', 'This is one possible strategy for a TLB without ASIDs: all entries are removed when the address space changes. The lookup misses, and the correct frame comes from the page table of P2.', ask('ts2', 'The TLB was emptied for P2. What happens when P1 runs again?', [['It starts with misses', 'Correct. Its translations were removed and must be read from the page table again.'], ['It continues with hits', 'No. Its translations were removed as well.']])],
      ['Solution 2: address-space identifiers', 'Some TLBs store an address-space identifier (ASID) in each entry. It identifies an address space. An entry matches only if the ASID and the page number both match.', ask('ts3', 'P1 runs again and requests its page 3. Will the TLB lookup be a hit or a miss?', [['Hit', 'Test it with Next step.'], ['Miss', 'Test it with Next step.']])],
      ['The entry of P1 is still usable', `${P(4, 'ts3', 0)}With ASIDs, entries of several processes can be in the TLB at the same time, so fewer flushes are needed. Reused ASIDs and changed mappings can still require invalidation.`],
      ['Wired entries stay in the TLB', 'A wired-down entry is protected from normal replacement until it is explicitly changed or released. Page 3 is wired here, so the new translation replaces the other entry.', null, true]][k]);
    cards([]);
  }
});
