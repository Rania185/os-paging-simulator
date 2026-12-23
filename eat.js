/* Screen: Effective Access Time. Every term of an equation is first seen as an animated operation.
   Colours: dark purple = TLB lookup, purple = page-table access, green = data access.
   The average is measured on 100 references, generalised, and then applied to the sequence of the TLB screen. */
const nz = (x, d = 2) => String(+x.toFixed(d)), num2 = x => pFmt(+x.toFixed(2));
const EQ = {tt: '<span class="L">t<sub>TLB</sub></span>', tm: 't<sub>m</sub>', h: 'T<sub>hit</sub>', s: 'T<sub>miss</sub>', a: 'α'};
const eq = (h, c = 'gen') => `<div class="${c}">${h.replace(/\{(\w+)\}/g, (_, k) => EQ[k])}</div>`;
/* equations drawn in the simulation. A part is a string, or {b, s, c, l}: base, subscript, colour, label below an underbrace */
const TT = (l, c = 'L') => ({b: 't', s: 'TLB', c, l}), TM = (l, c = '') => ({b: 't', s: 'm', c, l}), TH = (s, c = '') => ({b: 'T', s, c}), AL = {b: 'α', c: ''};
/* a part may also be a fraction {n, d}, a group {g: [...]}; l and m: words and symbols below an underbrace, sw: coloured operations below it */
const partW = (p, z) => typeof p === 'string' ? p.length * z * .6 : p.g ? p.g.reduce((a, q) => a + partW(q, z), 0) : p.n !== undefined ? Math.max(String(p.n).length, String(p.d).length) * z * .5 + z * .3 : p.b.length * z * .6 + (p.s ? p.s.length * z * .372 + z * .06 : 0);
const partSlot = (p, z, lz) => typeof p === 'string' ? partW(p, z) : Math.max(partW(p, z), p.l ? p.l.length * lz * .56 + 10 : 0, p.m ? p.m.reduce((a, q) => a + partW(q, lz * 1.3), 0) + 10 : 0);
function mathSvg(x, y, z, parts, lz = z * .5) {
  let s = ''; const at = [];
  parts.forEach(p => {
    const W = partSlot(p, z, lz);
    if (typeof p === 'string') s += T(x, y, p.replace(/ /g, '\u00a0'), z, 'm', 'start');
    else {
      const w = partW(p, z), x0 = x + (W - w) / 2, cl = p.c ? ' f' + p.c : ''; at.push(x + W / 2);
      if (p.g) s += mathSvg(x0, y, z, p.g, lz);
      else if (p.n !== undefined) s += T(x0 + w / 2, y - z * .5, p.n, z * .82, 'm' + cl) + `<path d="M${x0 + z * .05} ${y - z * .33}h${w - z * .1}" stroke="var(--ink)" stroke-width="3"/>` + T(x0 + w / 2, y + z * .46, p.d, z * .82, 'm' + cl);
      else { const bw = p.b.length * z * .6; s += T(x0, y, p.b, z, 'm' + cl, 'start') + (p.s ? T(x0 + bw + z * .03, y + z * .24, p.s, z * .62, 'm' + cl, 'start') : ''); }
      if (p.l || p.m || p.sw) {
        const a = x0 - 3, b = x0 + w + 3, m = (a + b) / 2, yy = y + z * .42; let ly = yy + 20 + lz;
        s += `<path d="M${a} ${yy}q1 9 9 9H${m - 9}q8 0 9 9q1 -9 9 -9H${b - 9}q8 0 9 -9" fill="none" stroke="var(--${{L: 'tlb', P: 'purple', G: 'green'}[p.c] || 'ink'})" stroke-width="3"/>`;
        if (p.m) { const mz = lz * 1.3, mW = p.m.reduce((q, r) => q + partW(r, mz), 0); s += mathSvg(m - mW / 2, ly + 4, mz, p.m); ly += lz * 1.35; }
        if (p.l) s += T(m, ly, p.l, lz, 'bold' + cl);
        if (p.sw) p.sw.forEach((q, i) => { s += R(m - p.sw.length * lz * .75 + i * lz * 1.5, yy + 22, lz * 1.4, lz * .8, V(q), 'none', 0, 4); });
      }
    }
    x += W;
  });
  mathSvg.at = at; return s;
}
const Eat = Screen({
  title: 'Effective Access Time', last: 23, tm: 10, tt: 1, a: 80, hold: false, chg: null,
  /* the two calculations of the slides: negligible TLB lookup time */
  example: k => k === 21 ? {tm: 10, tt: 0, a: 80} : k === 22 ? {tm: 10, tt: 0, a: 99} : null,
  count(k) { return `Step ${k} of ${this.last}`; },
  val() { const {tm, tt, a} = EXM || this, al = a / 100; return {tm, tt, a, al, m: 100 - a, w: 2 * tm, h: tt + tm, s: tt + 2 * tm, e: tt + (2 - al) * tm}; },
  /* counts of the TLB screen */
  meas() { const R0 = TLB.run, n = R0.length, H = R0[n - 1].hits, M = n - H, v = this.val(); return {R0, n, H, M, tot: H * v.h + M * v.s, avg: (H * v.h + M * v.s) / n}; },
  scene(k) {
    const v = this.val(), m = this.meas(), base = `Memory access: ${v.tm} ns. TLB lookup: ${v.tt === 0 ? 'negligible' : v.tt + ' ns'}.`;
    return k < 4 ? `System without a TLB. One main-memory access takes ${v.tm} ns.` : k < 8 ? base + (k === 4 || k === 5 ? ' The time to update the TLB is neglected.' : '') : k < 19 ? `100 references: ${v.a} hit${v.a === 1 ? '' : 's'} of ${v.h} ns and ${v.m} miss${v.m === 1 ? '' : 'es'} of ${v.s} ns.` : k === 19 ? `${base} The TLB simulation gave ${m.H} hit${m.H === 1 ? '' : 's'} and ${m.M} miss${m.M === 1 ? '' : 'es'} in ${m.n} references.` : `${base} Hit ratio: ${v.a}%.`;
  },
  guide: k => k < 4 ? 'How long does one memory reference take without a TLB?' : k < 8 ? 'How long does one memory reference take with a TLB?' : k === 18 ? 'Why does a reference need 2\u00a0−\u00a0α main-memory accesses on average?' : k === 19 ? 'What is the average access time of the references in the TLB simulation?' : k < 20 ? 'How long does a memory reference take on average?' : 'How much time does the TLB save on average?',
  geo: () => compact() ? {vw: 760, vh: 900, f: 20, lx: 20, lw: 600, ly: [120, 370, 620], lh: 64, bx: 30, bw: 700, by: 440, bh: 330, ty: 560} : {vw: 1840, vh: 640, f: 25, lx: 226, lw: 800, ly: [92, 278, 464], lh: 84, bx: 60, bw: 1080, by: 500, bh: 380, tx: 1240, ty: 110},
  /* definitions, visible in every step */
  legend(g, al = true) {
    const c = compact(), f = c ? 17 : 23, y = c ? 26 : 34, z = f + 5, sw = (x, cl) => R(x, y - z * .72, z * .85, z * .85, V(cl), 'none', 0, 4); let s = '';
    const one = (x, sq, sym, txt) => { let q = ''; sq.forEach((cl, i) => { q += sw(x + i * z, cl); }); const x1 = x + sq.length * z + (sq.length ? 6 : 0), w = (sym.b.length * .6 + (sym.s ? sym.s.length * .372 : 0)) * z; return q + mathSvg(x1, y, z, [sym]) + T(x1 + w + 12, y, txt, f, '', 'start'); };
    s += c ? one(20, ['tlb'], TT(), 'one TLB lookup') + one(300, ['purple', 'green'], TM(), 'one main-memory access') + (al ? mathSvg(20, y + 32, z, [AL]) + T(46, y + 32, 'TLB hit ratio', f, '', 'start') : '')
      : one(40, ['tlb'], TT(), 'time of one TLB lookup') + one(560, ['purple', 'green'], TM(), 'time of one main-memory access') + (al ? one(1290, [], AL, 'TLB hit ratio') : '');
    return s;
  },
  /* the operations of the three cases */
  ops(v) { return [[['pt', v.tm], ['data', v.tm]], [['tt', v.tt], ['data', v.tm]], [['tt', v.tt], ['pt', v.tm], ['data', v.tm]]]; },
  /* three timing bars; P = time already elapsed in each case, E = number of terms or stage of each equation */
  lanes(k, P, E) {
    const g = this.geo(), v = this.val(), f = g.f, c = compact(), u = g.lw / Math.max(v.s, v.w), names = ['Without a TLB', 'TLB hit', 'TLB miss'], O = this.ops(v), tot = [v.w, v.h, v.s]; let s = this.legend(g, false);
    names.forEach((name, i) => {
      const y = g.ly[i], live = k >= [0, 4, 5][i] || P[i] > 0; let x = g.lx, t = 0;
      s += T(c ? g.lx : 24, c ? y - 34 : y + g.lh / 2 + 9, name, f + 2, live ? 'bold' : 'mu', 'start');
      s += R(g.lx, y, g.lw, g.lh, '#fff', V('line'), 2, 10, P[i] ? '' : 'stroke-dasharray="10 8"') + (P[i] || !live ? '' : T(g.lx + g.lw / 2, y + g.lh / 2 + 9, 'how many accesses?', f, 'mu'));
      O[i].forEach(([id, d]) => {
        const w = Math.max(0, Math.min(d, P[i] - t)) * u, [cl, l] = {tt: ['tlb', 'TLB lookup'], pt: ['purple', 'page table'], data: ['green', 'data']}[id]; t += d;
        if (w > 0) s += R(x, y, w, g.lh, V(cl), '#fff', 3, 6);
        if (P[i] >= t && d > 0) s += d * u > 140 ? T(x + w / 2, y + g.lh * .42, l, f, 'bold w') + T(x + w / 2, y + g.lh * .82, `${d} ns`, f + 3, 'm w') : T(x + 2, y - 10, `${l} ${d} ns`, f - 4, 'bold fL', 'start');
        x += d * u;
      });
      if (i === 1 && P[1] > 0 && P[1] >= v.tt) s += R(x + 3, y + 3, v.tm * u - 6, g.lh - 6, 'none', V('purple'), 3, 6, 'stroke-dasharray="9 7"') + T(x + v.tm * u / 2, y + g.lh / 2 + 9, 'page table: skipped', f - 1, 'bold fP');
      if (i === 2 && P[2] >= v.tt + v.tm) { const X1 = g.lx + (v.tt + v.tm) * u; s += `<path d="M${X1} ${y - 4}v-12" stroke="${V('tlb')}" stroke-width="4"/>` + T(X1, y - 22, 'TLB updated', f - 4, 'bold fL'); }
      if (P[i] >= tot[i]) s += c ? T(g.lx + g.lw + 14, y + g.lh / 2 + 6, tot[i], 32, 'm', 'start') + T(g.lx + g.lw + 14, y + g.lh / 2 + 30, 'ns', f, 'mu', 'start') : T(g.lx + g.lw + 18, y + g.lh / 2 + 14, `${tot[i]} ns`, 38, 'm', 'start');
      /* equation: first one term per operation, simplified only later */
      if (E[i]) {
        const [ex, ey, z] = c ? [g.lx, y + g.lh + 48, 34] : [1196, y + 32, 40], n = E[i], sub = [TH('without'), TH('hit'), TH('miss')][i], all = [[TM('page table', 'P'), TM('data', 'G')], [TT('TLB lookup'), TM('data', 'G')], [TT('TLB lookup'), TM('page table', 'P'), TM('data', 'G')]][i], shown = all.slice(0, n), parts = [sub, ' = '];
        shown.forEach((p, j) => { if (j) parts.push(' + '); parts.push(p); });
        s += mathSvg(ex, ey, z, parts, c ? 18 : 20);
        const r = i === 1 ? n >= 3 && null : n > all.length ? (i ? [' = ', TT(), ' + 2', TM()] : [' = 2', TM()]) : null;
        if (r) s += `<g class="${K === (i ? 6 : 3) && FRESH ? 'new' : ''}">` + mathSvg(c ? ex + (i ? 80 : 420) : ex + sub.s.length * z * .372 + z * .66, c ? ey + (i ? 90 : 0) : ey + 104, z, r) + '</g>';
      }
    });
    if (k === 7 && v.tt > 0) { const y = g.ly[2]; s += R(g.lx - 6, y - 6, v.tt * u + 12, g.lh + 12, 'none', V('orange'), 5, 9); s += T(g.lx, y + g.lh + (c ? 190 : f + 14), `+ ${v.tt} ns: this lookup did not find the page`, f, 'bold fO', 'start'); }
    finish(g.vw, g.vh, s, 'Time of one reference.' + names.map((n, i) => P[i] >= tot[i] ? ` ${n}: ${tot[i]} nanoseconds.` : '').join(''));
  },
  /* one reference of the grid: every reference reads the data, a miss reads the page table as well */
  unit: (x, y, z, hit, show = true) => !show ? R(x, y, z, z, '#fff', V('slate'), 2, 5) : hit ? R(x, y, z, z, V('green'), 'none', 0, 5) : R(x, y, z, z, V('green'), 'none', 0, 5) + `<path d="M${x + 5} ${y}H${x + z / 2}V${y + z}H${x + 5}q-5 0 -5 -5V${y + 5}q0 -5 5 -5z" fill="${V('purple')}"/>`,
  grid(k, n = 100, hl = '') {
    const g = this.geo(), c = compact(), v = this.val(), z = c ? 28 : 47, x0 = c ? 20 : 40, y0 = c ? 110 : 96; let s = T(x0, y0 - 14, '100 references', g.f, 'bold', 'start');
    for (let i = 0; i < 100; i++) { const hit = i < v.a, u = this.unit(x0 + (i % 10) * z, y0 + Math.floor(i / 10) * z, z - 6, hit, hit ? i < n : i < n && k >= 9); s += hl && (hl === 'hit') !== hit ? `<g opacity=".22">${u}</g>` : u; }
    const X1 = c ? x0 + 10 * z + 20 : x0, Y1 = c ? y0 + 30 : y0 + 10 * z + 32, dim = h => hl && hl !== h ? '<g opacity=".35">' : '<g>';
    s += dim('hit') + this.unit(X1, Y1 - 20, 24, true) + T(X1 + 34, Y1, `${v.a} hit${v.a === 1 ? '' : 's'}`, g.f, 'bold fG', 'start') + '</g>' + (k >= 9 ? dim('miss') + this.unit(c ? X1 : X1 + 220, (c ? Y1 + 40 : Y1) - 20, 24, false) + T(c ? X1 + 34 : X1 + 254, c ? Y1 + 40 : Y1, `${v.m} miss${v.m === 1 ? '' : 'es'}`, g.f, 'bold fP', 'start') + '</g>' : '');
    return s;
  },
  /* the two forms of the weighted average, and where they stand */
  forms(v) {
    const c = compact(), hit = {b: 'α', c: 'G'};
    return {x: c ? 20 : 600, y1: c ? 440 : 138, z1: c ? 21 : 38, l1: c ? 14 : 22, y2: c ? 566 : 306, z2: c ? 26 : 44,
      num: ['EAT = ', {b: v.al.toFixed(2), c: 'G', m: [hit], l: 'hit ratio'}, ' × ', {b: String(v.h), c: 'G', m: [TH('hit', 'G')], l: 'hit time'}, ' + ', {b: (1 - v.al).toFixed(2), c: 'P', m: ['1 − ', AL], l: 'miss ratio'}, ' × ', {b: String(v.s), c: 'P', m: [TH('miss', 'P')], l: 'miss time'}, ` = ${nz(v.e)} ns`],
      sym: ['EAT = ', hit, TH('hit', 'G'), ' + ', {g: ['(1 − ', AL, ')'], c: 'P'}, TH('miss', 'P')]};
  },
  /* calculation beside the 100 references, one idea per step */
  derive(k, fresh) {
    const g = this.geo(), v = this.val(), c = compact(), f = g.f, z = c ? 24 : 38, x = c ? 20 : 600, F = num2, H = v.a * v.h, M = v.m * v.s, A = v.al.toFixed(2), B = (1 - v.al).toFixed(2); let s = this.legend(g, k >= 11) + this.grid(k, 100, k === 10 ? 'hit' : k === 11 ? 'miss' : '');
    const L = (at, y, parts, size = z, note = '', wait = 0) => { if (k < at) return; s += `<g class="${k === at && fresh ? 'new' : ''}" style="animation-delay:${wait}s">` + (note ? T(x, y - size * 1.15, note, c ? 17 : 22, 'mu', 'start') : '') + mathSvg(x, y, size, parts, c ? 14 : 22) + '</g>'; };
    if (k < 11) {
      const y = i => c ? 470 + i * 66 : 150 + i * 108;
      L(8, y(0), [`${v.a} × ${v.h} = ${F(H)} ns`], z, 'time of all hits'); L(9, y(1), [`${v.m} × ${v.s} = ${F(M)} ns`], z, 'time of all misses'); L(9, y(2), [`${F(H)} + ${F(M)} = ${F(H + M)} ns`], z, 'total time', 1.1);
      L(10, y(3) + (c ? 14 : 24), ['average time = ', {n: F(H + M), d: 100}, ` = ${nz(v.e)} ns`], z + 4);
    } else if (k < 13) {
      const y = c ? [460, 530, 610, 670, 730] : [140, 236, 350, 430, 510], G = {b: 'α', c: 'G'};
      L(11, y[0], ['Hit ratio = ', {n: v.a, d: 100}, ` = ${A}`]); L(11, y[1], [G, ` = ${A}`], c ? 34 : 60, '', .9);
      L(12, y[2], ['Hit ratio + Miss ratio = 1']); L(12, y[3], ['Miss ratio = 1 − ', AL], z, '', .8); L(12, y[4], [`Miss ratio = 1 − ${A} = `, {b: B, c: 'P'}], z, '', 1.6);
    } else if (k < 18) {
      const q = this.forms(v), op = c ? 21 : 36;
      L(13, q.y1, q.num, q.z1); L(14, q.y2, q.sym, q.z2);
      L(15, c ? 624 : 382, ['EAT = ', AL, {g: ['(', TT(), ' + ', TM(), ')'], sw: ['tlb', 'green']}, ' + (1 − ', AL, ')', {g: ['(', TT(), ' + 2', TM(), ')'], sw: ['tlb', 'purple', 'green']}], op);
      L(16, c ? 716 : 496, [c ? '= ' : '    = ', TT(), ' + ', AL, TM(), ' + 2', TM(), ' − 2', AL, TM()], op);
      L(17, c ? 782 : 584, ['EAT = ', TT(), ' + (2 − ', AL, ')', TM()], c ? 32 : 52);
    } else { /* why 2 − α accesses */
      const w = c ? 480 : 800, h = c ? 46 : 64, bar = (yy, n, cl, t) => R(x, yy, w * n / 100, h, V(cl), '#fff', 2, 6) + T(x + (n > 60 ? 16 : w * n / 100 + 14), yy + h / 2 + 9, t, f, 'bold ' + (n > 60 ? 'w' : cl === 'green' ? 'fG' : 'fP'), 'start');
      const q = c ? [440, 510, 610, 690, 760] : [96, 180, 310, 412, 510];
      s += `<g class="${fresh ? 'new' : ''}">` + bar(q[0], 100, 'green', '100 data accesses: every reference') + bar(q[1], v.m, 'purple', `${v.m} page-table accesses: only the misses`) + mathSvg(x, q[2] + 24, z, ['accesses per reference = ', {n: 100 + v.m, d: 100}, ` = ${nz(2 - v.al)}`]) + mathSvg(x, q[3] + 24, z, ['1 + (1 − ', AL, ') = 2 − ', AL]) + mathSvg(x, q[4] + 24, c ? 30 : 46, ['EAT = ', TT(), ' + (2 − ', AL, ')', TM()]) + '</g>';
    }
    finish(g.vw, g.vh, s, `100 references: ${v.a} hits, ${v.m} misses.` + (k >= 10 ? ` Average ${nz(v.e)} nanoseconds.` : '') + (k >= 11 ? ` Hit ratio ${A}.` : '') + (k >= 12 ? ` Miss ratio ${B}.` : ''));
  },
  /* one column per reference of the TLB sequence; t moves the columns from their order in time (0) into two groups (1) */
  bars(grow, t, fresh) {
    const g = this.geo(), v = this.val(), m = this.meas(), f = g.f, c = compact(), gap = c ? 24 : 60, cw = Math.min(c ? 112 : 170, (g.bw - gap) / m.n), u = g.bh / v.s, base = g.by; let s = this.legend(g), h = 0, q = 0;
    s += `<path d="M${g.bx - 10} ${base}H${g.bx + m.n * cw + gap + 10}" stroke="${V('ink')}" stroke-width="3"/>`;
    m.R0.forEach((r, i) => {
      const slot = r.hit ? h++ * cw : (m.H + q++) * cw + (m.H ? gap : 0), x = g.bx + (i * cw) * (1 - t) + slot * t + 5, w = cw - 10, P = Math.max(0, Math.min(1, grow - i)); let y = base;
      if (P <= 0) return;
      (r.hit ? [['tlb', v.tt], ['green', v.tm]] : [['tlb', v.tt], ['purple', v.tm], ['green', v.tm]]).forEach(([cl, d]) => { const H0 = d * u * P; y -= H0; if (H0 > 0) s += R(x, y, w, H0, V(cl), '#fff', 2, 4); });
      if (P === 1) s += T(x + w / 2, y - 12, r.hit ? v.h : v.s, f + 2, 'm');
      if (t < .5) s += T(x + w / 2, base + f + 8, r.la, f, 'm fB') + (c && m.n > 7 ? '' : T(x + w / 2, base + 2 * f + 12, r.hit ? 'hit' : 'miss', f - 2, 'bold ' + (r.hit ? 'fG' : 'fP')));
    });
    if (t === 1) {
      if (m.H) s += brace(g.bx, g.bx + m.H * cw, base + 12, `α = ${m.H}/${m.n}`, 'green', f + 2, false);
      if (m.M) { const x = g.bx + m.H * cw + (m.H ? gap : 0); s += brace(x, x + m.M * cw, base + 12, `1 − α = ${m.M}/${m.n}`, 'purple', f + 2, false); }
      const y = base - m.avg * u, x2 = g.bx + m.n * cw + gap; s += `<path d="M${g.bx - 10} ${y}H${x2 + 6}" stroke="${V('orange')}" stroke-width="4" stroke-dasharray="12 8"/>`;
      const X = c ? g.bx : g.tx, Y = c ? [575, 640, 700] : [190, 290, 390], z = c ? 24 : 32;
      s += `<g class="${fresh ? 'new' : ''}">` + mathSvg(X, Y[0], z, [{n: m.H, d: m.n}, ` × ${v.h} = ${nz(m.H / m.n * v.h)}`]) + mathSvg(X, Y[1], z, [{n: m.M, d: m.n}, ` × ${v.s} = ${nz(m.M / m.n * v.s)}`]) + T(X, Y[2], `EAT = ${nz(m.avg)} ns`, z + 6, 'm fO', 'start') + '</g>';
    }
    finish(g.vw, g.vh, s, `${m.n} references, ${m.H} hits of ${v.h} nanoseconds and ${m.M} misses of ${v.s} nanoseconds. Average ${nz(m.avg)} nanoseconds.`);
  },
  /* 100 references, and the time with and without a TLB */
  compare() {
    const g = this.geo(), v = this.val(), f = g.f, c = compact(), bx = c ? 20 : 640, by = c ? [500, 630] : [128, 312], bw = c ? 600 : 920, lh = c ? 62 : 100, mx = Math.max(2 * v.tm, v.s), u = bw / mx, hold = this.hold; let s = this.legend(g) + this.grid(20);
    const bar = (y, name, parts, tot, q) => {
      let x = bx, r = T(bx, y - 16, name, f, 'bold', 'start');
      if (q) return r + R(bx, y, bw, lh, '#fff', V('orange'), 4, 8, 'stroke-dasharray="12 8"') + T(bx + bw / 2, y + lh / 2 + 10, 'predict first', f, 'bold fO') + T(bx + bw + 24, y + lh / 2 + 16, '?', c ? 34 : 46, 'm fO', 'start');
      for (const [cl, d, l] of parts) { const w = d * u; if (w > 0) r += R(x, y, w, lh, V(cl), '#fff', 3, 6) + (w > l.length * f * .56 + 14 ? T(x + w / 2, y + lh / 2 + 9, l, f - 1, 'bold w') : ''); x += w; }
      return r + T(bx + bw + (c ? 12 : 24), y + lh / 2 + 16, nz(tot) + (c ? '' : ' ns'), c ? 30 : 46, 'm', 'start');
    };
    s += bar(by[0], `Without a TLB: 2 × ${v.tm} ns`, [['purple', v.tm, 'page table'], ['green', v.tm, 'data']], 2 * v.tm) + bar(by[1], 'With a TLB: EAT', [['tlb', v.tt, 'TLB'], ['purple', (1 - v.al) * v.tm, 'page table'], ['green', v.tm, 'data']], v.e, hold);
    if (!hold) { const y = by[1] + lh + f + 22, save = 2 * v.tm - v.e, t1 = `${v.m}% of the references read the page table`, t2 = save > 1e-9 ? `${nz(save)} ns saved per reference on average` : save < -1e-9 ? `${nz(-save)} ns slower than without a TLB` : 'no time saved'; s += T(bx, y, t1, f, 'bold fP', 'start') + T(bx, y + f + 14, t2, f, 'bold ' + (save > 1e-9 ? 'fG' : 'fR'), 'start'); }
    finish(g.vw, g.vh, s, `Hit ratio ${v.a} percent. Without a TLB: ${2 * v.tm} nanoseconds.` + (hold ? ' The result with a TLB is hidden until you predict it.' : ` With a TLB: ${nz(v.e)} nanoseconds.`));
  },
  paint(k, fresh) {
    K = k; FRESH = fresh;
    if (k !== 20 && k !== 23) { this.hold = false; this.chg = null; }
    const v = this.val(), m = this.meas();
    if (k < 8) this.lanes(k, [k >= 2 ? v.w : k === 1 ? v.tm : 0, k >= 4 ? v.h : 0, k >= 5 ? v.s : 0], [Math.min(3, k), k >= 4 ? 2 : 0, k >= 6 ? 4 : k === 5 ? 3 : 0]);
    else if (k < 19) this.derive(k, fresh); else if (k === 19) this.bars(m.n, 1, fresh); else this.compare();
  },
  async play(k) {
    const v = this.val(), m = this.meas(), lin = t => t, E0 = .001;
    /* the bar grows, and a term is added to the equation when its operation is complete */
    if (k === 1) await tween(1500, t => this.lanes(1, [Math.max(E0, v.tm * t), 0, 0], [0, 0, 0]), lin);
    if (k === 2) await tween(1500, t => this.lanes(2, [v.tm * (1 + t), 0, 0], [1, 0, 0]), lin);
    if (k === 4) { const a = Math.max(E0, v.tt); await tween(900, t => this.lanes(4, [v.w, a * t, 0], [3, 0, 0]), lin); await tween(500, () => this.lanes(4, [v.w, a, 0], [3, 1, 0]), lin); await tween(1500, t => this.lanes(4, [v.w, a + v.tm * t * .999, 0], [3, 1, 0]), lin); }
    if (k === 5) {
      const a = Math.max(E0, v.tt), go = (p, n) => this.lanes(5, [v.w, v.h, p], [3, 2, n]);
      await tween(900, t => go(a * t, 0), lin); await tween(400, () => go(a, 1), lin); await tween(1500, t => go(a + v.tm * t * .999, 1), lin); await tween(1000, () => go(v.tt + v.tm + E0, 2), lin); await tween(1500, t => go(v.tt + v.tm + E0 + v.tm * t * .998, 2), lin);
    }
    if (k === 8) await tween(1100, t => { const g = this.geo(); finish(g.vw, g.vh, this.legend(g, false) + this.grid(8, Math.floor(v.a * t)), 'Counting the hits.'); }, lin);
    if (k === 9) await tween(900, t => { this.derive(8, false); const g = this.geo(), q = this.legend(g, false) + this.grid(9, v.a + Math.floor(v.m * t)); add(q); }, lin);
    if (k === 14) { /* every number travels to the symbol that replaces it */
      const q = this.forms(v), num = q.num.filter(p => typeof p !== 'string'), sym = q.sym.filter(p => typeof p !== 'string'); this.derive(13, false);
      mathSvg(q.x, q.y1, q.z1, q.num, q.l1); const a = mathSvg.at; mathSvg(q.x, q.y2, q.z2, q.sym, q.l1); const b = mathSvg.at, mid = (p, z) => mathSvg(-partW(p, z) / 2, 0, z, [{...p, l: '', m: null}]);
      add(T(q.x, q.y2, 'EAT\u00a0=', q.z2, 'm', 'start'));
      for (const pair of [[0, 1], [2, 3]]) { await Promise.all(pair.map(async i => { const e = await fly(`<g>${mid(num[i], q.z1)}</g>`, [a[i], q.y1], [b[i], q.y2], 1000); await tween(250, t => e.setAttribute('opacity', 1 - t)); const n = add(mid(sym[i], q.z2)); n.setAttribute('transform', `translate(${b[i]},${q.y2})`); await tween(250, t => n.setAttribute('opacity', t)); })); }
      await wait(150);
    }
    if (k === 19) { await tween(m.n * 260, t => this.bars(m.n * t, 0), lin); await wait(400); await tween(1300, t => this.bars(m.n, t * .999)); }
  },
  text(k) {
    const v = this.val(), m = this.meas(), {tm, tt, a, h, s: ms, e, w: W} = v, T0 = 'Test it with Next step.', P = (n, ...q) => k === n ? pred(...q) : '', F = num2, H = a * h, M = v.m * ms, U = l => [...new Set(l)].sort((x, y) => x - y);
    const c = this.chg, live = c && ask('eaP', `The hit ratio changes from ${c.a}% to ${a}%. What happens to the EAT?`, [['It falls', e < c.e], ['It stays the same', e === c.e], ['It rises', e > c.e]].map(([l, ok]) => [l, `${ok ? 'Correct' : 'Not quite'}. It changes from ${nz(c.e)} ns to ${nz(e)} ns, because ${a > c.a ? 'fewer' : 'more'} references read the page table.`]));
    const gain = W > h ? `a hit saves ${nz(W - h)} ns` : W === h ? 'a hit costs the same as no TLB, so nothing is saved' : `even a hit costs ${nz(h - W)} ns more, because the lookup takes longer than a memory access`, half = a === 50;
    const slow = nz((e - tm) / tm * 100), sm = '<i>t</i><sub>m</sub>', st = '<i>t</i><sub>TLB</sub>', mid = (h + ms) / 2;
    say(...[
      ['', '', ask('ea0', 'How many main-memory accesses does one memory reference need without a TLB?', [[1, T0], [2, T0], [3, T0]])],
      ['Access 1 reads the page-table entry', `It takes one ${sm}.`, ask('ea1', 'After this first memory access, what has the MMU obtained?', [['The frame number', 'Correct. The data must still be read.'], ['The requested data', 'Not yet. The page-table entry contains only the frame number.']])],
      ['Access 2 reads the requested data', `It takes another ${sm}, because it is also a main-memory access.`, ask('ea2', `The two accesses take ${sm} + ${sm}. How can this be written more briefly?`, [[`2${sm}`, 'Correct. The same time occurs twice.'], [`${sm}²`, 'No. The times are added, not multiplied.'], [`${sm} + 2`, 'No. The second access takes tm, not 2 ns.'.replace('tm', sm)]])],
      [`Without a TLB: ${W} ns`, `${P(3, 'ea0', 1)}Two main-memory accesses of ${tm} ns.`, ask('ea3', 'The page number is found in the TLB. Which memory access is eliminated?', [['Page-table access', T0], ['Data access', T0], ['Both', T0]])],
      [`TLB hit: ${h} ns`, `${P(4, 'ea3', 0)}The TLB supplies the frame number, so the page table is not read. The data must still be read.`, ask('ea4', 'On a TLB miss, which operations are needed, and in which order?', [['TLB, data', T0], ['TLB, page table, data', T0], ['Page table, data', T0]])],
      ['TLB miss: three operations', `${P(5, 'ea4', 1)}The lookup fails, the page table is read, the TLB is updated, and the data is read.`, ask('ea5', `A miss takes ${st} + ${sm} + ${sm}. How can this be simplified?`, [[`${st} + 2${sm}`, 'Correct. Only the memory access occurs twice.'], [`2(${st} + ${sm})`, 'No. The TLB is searched only once.'], [`2${st} + ${sm}`, 'No. The memory access occurs twice, the lookup once.']])],
      [`TLB miss: ${ms} ns`, 'One lookup and two main-memory accesses.', tt > 0 ? ask('ea6', 'Why is a TLB miss slightly slower than having no TLB at all?', [['The lookup takes time', `Correct. ${ms} − ${W} = ${tt} ns.`], ['The table is read twice', 'No. It is read once, as in the system without a TLB.'], ['The data is on disk', 'No. The page is in main memory; only its translation is not in the TLB.']]) : ask('ea6', 'The lookup time is negligible. Is a TLB miss slower than having no TLB?', [['Yes', 'Not in this model. Both need two main-memory accesses.'], ['No', 'Correct. Both need two main-memory accesses.']])],
      ['Three cases, three times', tt > 0 ? `A miss costs ${tt} ns more than no TLB; ${gain}.` : `A miss costs the same as no TLB; ${gain}.`, ask('ea7', `${a} of 100 references are hits. Is the average time (${h} + ${ms}) / 2 = ${nz(mid)} ns?`, [['Yes', T0], [`No, closer to ${h}`, T0], [`No, closer to ${ms}`, T0]])],
      [`All hits together: ${F(H)} ns`, `${a} reference${a === 1 ? '' : 's'} of ${h} ns${a === 1 ? '' : ' each'}.`, ask('ea8', `What is the total time of the ${v.m === 1 ? 'miss' : v.m + ' misses'}?`, U([v.m * tm, M, v.m * h]).map(x => [F(x) + ' ns', x === M ? `Correct. ${v.m} × ${ms} = ${F(M)}.` : `Each miss takes ${ms} ns.`]))],
      [`All 100 references together: ${F(H + M)} ns`, `The misses take ${v.m} × ${ms} = ${F(M)} ns. With the hits, the total is ${F(H + M)} ns.`, ask('ea10', 'All 100 references take ' + F(H + M) + ' ns. How is the average time of one reference obtained?', [['Divide by 100', 'Correct. There are 100 references.'], ['Divide by 2', 'There are two cases, but 100 references.']])],
      [`Average: ${nz(e)} ns`, `${P(10, 'ea7', Math.abs(e - mid) < 1e-9 ? 0 : e < mid ? 1 : 2)}${half ? 'Hits and misses occur equally often, so the average lies exactly halfway between the hit time and the miss time.' : 'The average lies closer to the case that occurs more often.'}`, ask('ea11', 'What fraction of the memory references are TLB hits?', U([a, v.m, 100]).map(x => [`${x} / 100`, x === a ? `Correct. ${a} of the 100 references are hits.` : `Count the hits: ${a} of 100.`]))],
      [`The hit ratio is α = ${v.al.toFixed(2)}`, 'α is the symbol for the hit ratio, as in the TLB simulation.', ask('ea12', 'If the hit ratio is α, how can we express the miss ratio?', [['1 − α', 'Correct. Every reference is either a hit or a miss.'], ['α − 1', 'This would be negative. A ratio lies between 0 and 1.'], ['1 / α', 'This would be larger than 1. A ratio lies between 0 and 1.']])],
      [`The miss ratio is 1 − α = ${(1 - v.al).toFixed(2)}`, 'The two ratios add up to 1, because every reference is either a hit or a miss.', ask('ea13', 'How can the average time be calculated from the two ratios and the two times?', [[`${v.al.toFixed(2)} × ${h} + ${(1 - v.al).toFixed(2)} × ${ms}`, 'Correct. Each time is multiplied by its own ratio.'], half ? [`${h} + ${ms}`, 'Each time must first be multiplied by its ratio, here 0.50.'] : [`${v.al.toFixed(2)} × ${ms} + ${(1 - v.al).toFixed(2)} × ${h}`, 'The hit ratio belongs to the hit time, and the miss ratio to the miss time.']])],
      ['Each time is weighted by its ratio', `The result is again ${nz(e)} ns. Every number has a meaning, written below it.`, ask('ea14', 'The numbers may change. Which symbols can replace the hit ratio and the hit time?', [['α and T<sub>hit</sub>', 'Correct. The symbols hold for any values.'], ['1 − α and T<sub>miss</sub>', 'These belong to the misses.']])],
      ['Effective Access Time (EAT)', 'EAT is the average time of one memory reference, now for any hit ratio and any times.', ask('ea15', 'How can we express the hit and miss times using the TLB lookup time and the memory access time?', [[`${st} + ${sm} and ${st} + 2${sm}`, 'Correct. A hit needs one memory access, a miss needs two.'], [`${sm} and 2${sm}`, 'The TLB lookup also takes time in both cases.'], [`${st} and ${st} + ${sm}`, 'The data must be read from main memory in both cases.']])],
      ['Insert the hit time and the miss time', 'The coloured blocks show the operations of each bracket, as in the timing bars.'],
      ['Multiply out', `The two parts α${st} and (1 − α)${st} together give one ${st}.`, ask('ea16', 'Which terms of the expanded equation can be combined?', [[`α${sm} and −2α${sm}`, `Correct. They give −α${sm}.`], [`${st} and 2${sm}`, 'No. These are different times.']])],
      ['The simplified formula', `One lookup and 2 − α main-memory accesses.`, ask('ea17', 'How many main-memory accesses do the 100 references need in total?', U([100, 100 + v.m, 200]).map(x => [x, x === 100 + v.m ? `Correct. 100 for the data and ${v.m} for the page table.` : x === 200 ? 'Only the misses need two accesses.' : 'The misses read the page table as well.']))],
      [`Why 2 − α accesses`, 'Every reference reads the data once. Only the share 1 − α also reads the page table.'],
      ['The formula applied to the TLB simulation', `${m.H} hit${m.H === 1 ? '' : 's'} and ${m.M} miss${m.M === 1 ? '' : 'es'}: the average of these ${m.n} references is ${nz(m.avg)} ns.`],
      this.hold ? ['', '', live] : [`EAT = ${nz(e)} ns`, `Without a TLB every reference takes ${W} ns.`, live || ask('ea20', 'How does the EAT change with the hit ratio? Move the slider, then predict.')],
      ['Slide example: 80% hit ratio', `0.80 × 10 + 0.20 × 20 = 12 ns. Compared with one memory access of 10 ns, this is a slowdown of ${slow}%.`, ask('ea21', 'The hit ratio rises from 80% to 99%. What is the new EAT?', [['9.9 ns', 'The EAT cannot be shorter than one memory access of 10 ns.'], ['10.1 ns', 'Correct. 0.99 × 10 + 0.01 × 20 = 10.1 ns.'], ['11 ns', 'Weight 10 ns with 0.99 and 20 ns with 0.01.']])],
      ['Slide example: 99% hit ratio', `0.99 × 10 + 0.01 × 20 = 10.1 ns, a slowdown of only ${slow}%. This hit ratio is more realistic.`],
      this.hold ? ['', '', live] : ['The hit ratio determines the benefit', `The EAT lies between ${h} ns (α = 1) and ${ms} ns (α = 0). With α = 0 the TLB is ${tt ? 'a disadvantage: every lookup costs time and never helps' : 'of no use'}.${tt === tm ? ' Here the lookup takes as long as a memory access, so the TLB saves no time at any hit ratio.' : tt > tm ? ' Here the lookup takes longer than a memory access, so the TLB is slower at every hit ratio.' : ''}`, live || ask('ea23', 'Set the hit ratio to 0%. Is the system with a TLB then faster or slower than without one?'), true]][k]);
    const nh = this.hold, A = nz(v.al), A1 = nz(1 - v.al);
    cards([
      card('Three cases', '', k >= 8 && eq('T<sub>without</sub> = 2{tm}', 'gen sm'), k >= 8 && eq('{h} = {tt} + {tm}', 'gen sm'), k >= 8 && eq('{s} = {tt} + 2{tm}', 'gen sm')).filter((x, i) => k >= 8 || !i),
      card('Derivation', '', k >= 18 && eq('EAT = {a}{h} + (1 − {a}){s}', 'gen sm'), k >= 18 && eq('= {a}({tt} + {tm}) + (1 − {a})({tt} + 2{tm})', 'gen sm'), k >= 18 && eq('= {tt} + (2 − {a}){tm}', 'gen sm')),
      card('Result', '', k >= 20 && eq('EAT = {tt} + (2 − {a}){tm}'), k >= 20 && !nh && (tt === 0 ? wk(`${A} × ${tm} + ${A1} × ${2 * tm} = <b>${nz(e)}</b> ns`) : wk(`${tt} + (2 − ${A}) × ${tm} = <b>${nz(e)}</b> ns`)))], k >= 20 ? 2 : 0);
  },
  tools() {
    const v = this.val(), o = EXM ? 'disabled' : '', sl = (id, l, min, max, x, unit) => `${l ? `<label class="lab keep" for="e-${id}">${l}</label>` : ''}<input type="range" id="e-${id}" class="short" min="${min}" max="${max}" value="${x}" ${o} ${l ? '' : 'aria-label="TLB lookup time"'}><span class="num unit" id="v-${id}">${x}${unit}</span>`;
    return sl('tm', 'Memory', 1, 100, v.tm, ' ns') + `<span class="lab keep">TLB</span><span class="seg pre" role="group" aria-label="TLB lookup time">${[['0', 'Negligible', 'Negligible TLB lookup time'], ['1', 'Included', 'Include TLB lookup time']].map(([x, l, t]) => `<button type="button" data-x="preset" data-v="${x}" title="${t}" aria-label="${t}" aria-pressed="${(v.tt > 0) === (x === '1')}" ${o}>${l}</button>`).join('')}</span>` + sl('tt', '', 0, 20, v.tt, ' ns') + (AK >= 20 ? sl('a', 'Hit ratio', 0, 100, v.a, '%') : '');
  },
  reset() { Object.assign(this, {tm: 10, tt: 1, a: 80, hold: false, chg: null}); },
  act(a, x, k) { if (a !== 'preset' || EXM) return; Object.keys(picks).forEach(q => { if (/^ea/.test(q)) delete picks[q]; }); this.tt = +x ? this.tt || 1 : 0; this.hold = false; this.chg = null; settle(k); },
  /* a new hit ratio hides the result until it has been predicted */
  slide(t) {
    const key = t.id.slice(2), x = +t.value, k = target ?? pos[cur]; if (!['tm', 'tt', 'a'].includes(key) || EXM) return;
    Object.keys(picks).forEach(q => { if (/^ea/.test(q)) delete picks[q]; });
    if (key === 'a') { if (!this.hold) this.chg = {a: this.a, e: this.val().e}; this.a = x; this.hold = x !== this.chg.a; if (!this.hold) this.chg = null; }
    else { this[key] = x; this.hold = false; this.chg = null; }
    $('v-' + key).textContent = x + (key === 'a' ? '%' : ' ns');
    if (key === 'tt') document.querySelectorAll('#tools [data-x="preset"]').forEach(b => b.setAttribute('aria-pressed', String((x > 0) === (b.dataset.v === '1'))));
    const was = target !== null; run++; target = null; pos[cur] = k; activate(k); this.paint(k); this.text(k); if (mode === 'study') Study.refresh(); if (was) controls();
  },
  picked(q, k) { if (q === 'eaP' && this.hold) { this.hold = false; settle(k); return true; } return false; }
});

/* controls that belong to the new screens only */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-x]'), s = sc(); if (!t || !s.act || t.disabled) return;
  s.act(t.dataset.x, t.dataset.v, target ?? pos[cur]);
  if (e.detail > 0 && mode === 'lecture' && document.activeElement?.tagName === 'BUTTON') document.activeElement.blur();
});
$('tools').addEventListener('input', e => { if (e.target.type === 'range' && sc().slide) sc().slide(e.target); });
$('tools').addEventListener('change', e => { if (sc().field) sc().field(e.target); });
