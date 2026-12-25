/* Screens on fragmentation, page size, formula summary, comparisons and the classroom exercise. */
const Fragmentation = Screen({
  title: 'Internal fragmentation',
  scene: () => `A process of ${bytes(Fragmentation.n)} is stored in pages of ${Fragmentation.s} bytes. Memory is allocated in whole frames.`,
  guide: () => 'How much of the allocated memory is unused?',
  last: 8, n: 14, s: 4,
  geo: () => compact() ? {vw: 760, vh: 640, x: 24, cw: 43, h: 64, f: 20, y1: 60, y2: 230, gap: 6, ry: 470, num: 28} : {vw: 1840, vh: 680, x: 60, cw: 100, h: 108, f: 26, y1: 56, y2: 250, gap: 24, ry: 536, num: 38},
  at(g, a) { return [g.x + a * g.cw + Math.floor(a / this.s) * g.gap * this.s / 4, g.y2]; },
  paint(k, fresh) {
    K = k; FRESH = fresh;
    const g = this.geo(), {n, s: z} = this, v = fragValues(n, z), q = n / z, sc = z * g.cw + g.gap * z / 4;
    let s = T(g.x, g.y1 - 18, `Process: ${bytes(n)}`, g.f, 'bold', 'start') + T(g.x, g.y2 - 52, 'Allocated frames', g.f, 'bold', 'start');
    for (let a = 0; a < n; a++) s += cell(g.x + a * g.cw, g.y1, g.cw, g.h, null, LETTERS[a], k >= 1 ? 'pg' : 'blue');
    if (k < 1) s += R(g.x, g.y2, 16 * g.cw, g.h, 'none', V('slate'), 3, 10, 'stroke-dasharray="10 8"') + T(g.x + 8 * g.cw, g.y2 + g.h / 2 + 9, 'how many frames?', g.f, 'mu');
    else for (let i = 0; i < v.pages; i++) {
      const [x, y] = this.at(g, i * z), last = i === v.pages - 1, w = z * g.cw;
      s += T(x + w / 2, y - 14, 'Page ' + i, g.f - (z === 2 && compact() ? 5 : 2), 'bold fB');
      for (let c = 0; c < z; c++) { const a = i * z + c; s += cell(x + c * g.cw, y, g.cw, g.h, null, a < n ? LETTERS[a] : '×', a < n ? 'blue' : 'bad'); }
      s += R(x - 3, y - 5, w + 6, g.h + 10, 'none', V('green'), 4, 11);
      if (last && k >= 4 && v.waste) { const [ux] = this.at(g, n); s += from(4, brace(ux, ux + v.waste * g.cw, y + g.h + 16, compact() ? `${v.waste} unused` : `${bytes(v.waste)} unused`, 'red', g.f, false)); }
    }
    if (k >= 2) { /* ruler in pages: the ceiling moves right */
      const X0 = g.x, top = Math.ceil(16 / z), y = g.ry, u = (16 * g.cw + 3 * g.gap) / top; let r = `<path d="M${X0} ${y}h${top * u}" stroke="${V('ink')}" stroke-width="4"/>`;
      for (let i = 0; i <= top; i++) r += `<path d="M${X0 + i * u} ${y}v20" stroke="${V('ink')}" stroke-width="4"/>` + T(X0 + i * u, y + 26 + g.f, i, g.f + 2, 'm');
      r += T(X0 + top * u / 2, y + 48 + g.f * 2, 'process size / S, in pages', g.f, 'mu');
      const qx = X0 + q * u, cx = X0 + v.pages * u, P = (x, t, c) => `<path d="M${x} ${y - 4}l-13 -20h26z" fill="${V(c)}"/>` + T(Math.max(g.x + 26, Math.min(g.vw - 40, x)), y - 32, t, g.num - 4, 'm' + (c === 'ink' ? '' : ' fB'));
      s += from(2, r + (q === v.pages ? '' : `<path d="M${qx} ${y - 14}H${cx - 16}" stroke="${V('blue')}" stroke-width="4" marker-end="url(#a-blue)"/>` + T(qx - 10, y - 24, +q.toFixed(3), g.f, 'm mu', 'end')) + P(cx, v.pages, 'blue'));
    }
    finish(g.vw, g.vh, s, `A process of ${bytes(n)} with page size ${z} needs ${v.pages} frames; ${bytes(v.waste)} unused.`);
  },
  async play(k) {
    if (k !== 1) return;
    const g = this.geo(), {n, s: z} = this;
    await Promise.all(Array.from({length: Math.ceil(n / z)}, (_, i) => tween(1 + i * 220, () => {}).then(() => fly(Array.from({length: z}, (_, c) => i * z + c < n ? cell(c * g.cw, 0, g.cw, g.h, null, LETTERS[i * z + c], 'blue') : '').join(''), [g.x + i * z * g.cw, g.y1], this.at(g, i * z), 700))));
  },
  text(k) {
    const t = fragText(this.n, this.s), {n, s: z} = this, st = h => h.replace(/<\/?p[^>]*>/g, '');
    say(...[
      ['Memory is allocated in whole frames', t.scenario, ask('g0', t.question, [...new Set([t.full, t.pages, t.pages + 1])].map(x => [x + (x === 1 ? ' frame' : ' frames'), x === t.pages ? `Correct. ${bytes(t.waste)} of the last frame ${t.waste === 1 ? 'is' : 'are'} unused.` : x < t.pages ? 'Not enough. The bytes that remain also need a frame.' : 'One more than necessary.']))],
      [t.waste ? 'The last frame is only partly used' : 'Every allocated byte is used', t.observation, ask('g1', 'A process rarely fills whole pages. Should the number of pages be rounded down or up?', [['Down', t.waste ? 'The remaining bytes would have no frame.' : 'Here the division is exact, but in general the remaining bytes need a frame.'], ['Up', 'Correct. Every byte must be stored, so a partly filled page also counts.']])],
      ['Round up with the ceiling', `The ceiling ⌈x⌉ is the smallest integer not less than x. ${t.round}`],
      ['Allocated memory', `${t.pages} × ${z} = ${t.alloc} bytes are reserved for the process.`],
      ['Unused memory', `${t.alloc} − ${n} = ${t.waste}. × marks allocated but unused bytes.`],
      ['General formulas', 'They apply to any process size and page size.'],
      ['Internal fragmentation', `Unused memory within allocated blocks, here inside the final frame: 0 to S − 1 bytes. ${t.here} A frame that is completely free is not internal fragmentation.`, null, true],
      ['Every remainder from 0 to S − 1 is possible', `Processes of different sizes leave 0 to ${z - 1} bytes unused.`, ask('g8', `If every amount of unused memory is equally likely, what is the average of ${Array.from({length: z}, (_, i) => i).join(', ')} bytes?`, [z / 2 - .5, z / 2, z - 1].map(x => [x, x === z / 2 - .5 ? `Correct. ${z * (z - 1) / 2} / ${z} = ${x}.` : `Add the ${z} values and divide by ${z}.`]))],
      ['On average, about half a page is unused', 'If all remainders are equally likely, the average is (S − 1)/2 bytes, about S/2. Smaller pages reduce it but need more page-table entries.', ask('g7', `The page size doubles from ${z} to ${2 * z} bytes. How does the unused memory of ${bytes(n)} change?`, (() => { const a = t.waste, b = fragValues(n, 2 * z).waste, r = `${bytes(a)} with S = ${z}, ${bytes(b)} with S = ${2 * z}.`; return [['It grows', b > a], ['It stays the same', b === a], ['It becomes smaller', b < a]].map(([l, ok]) => [l, (ok ? 'Correct. ' : 'Not here. ') + r]); })())]][k]);
    const s0 = Math.max(1, Math.min(12, n - 2)), N = [0, 1, 2, 3, 4].map(i => s0 + i), m = f => N.map(x => x === n ? [f(x)] : f(x));
    cards([
      card('Observation', '', k >= 1 && htab([['Size', m(x => x)], ['Frames', m(x => fragValues(x, z).pages)], ['Unused', m(x => fragValues(x, z).waste)]])),
      card('Derivation', '', k >= 2 && wk(`⌈${n} / ${z}⌉ = ⌈${+(n / z).toFixed(3)}⌉ = ${col('B', t.pages)}`), k >= 3 && wk(`${t.pages} × ${z} = ${col('G', t.alloc)}`), k >= 4 && wk(`${t.alloc} − ${n} = ${col('no', t.waste)}`)),
      card('General formulas', '', k >= 5 && k < 7 && '<div class="gen sm">pages required = ⌈process size / S⌉</div>', k >= 5 && k < 7 && '<div class="gen sm">fragmentation = pages required × S − process size</div>', k >= 7 && wk(`(${Array.from({length: z}, (_, i) => i).join(' + ')}) / ${z} = <b>${(z - 1) / 2}</b> bytes`), k >= 8 && '<div class="gen sm">average = (S − 1) / 2 ≈ S / 2</div>')]);
  },
  tools() { return `<label class="lab" for="fragN">Process size</label><input type="range" id="fragN" data-range min="1" max="16" value="${this.n}"><span class="num" id="fragV">${this.n}</span>` + seg('Page size', 's', [2, 4, 8], this.s, ''); },
  set(key, v) { this[key] = v; ['g0', 'g7', 'g8'].forEach(q => delete picks[q]); }
});

const SIZES = [512, 1024, 2048, 4096, 8192, 16384];
/* what the tested page sizes show for a process of n bytes */
const tradeText = n => {
  const by = {}; SIZES.forEach(q => { const w = fragValues(n, q).waste; (by[w] ||= []).push(pFmt(q)); });
  const [w, l] = Object.entries(by).sort((a, b) => b[1].length - a[1].length)[0], g = 'Smaller pages generally reduce internal fragmentation on average';
  return l.length > 1 ? `Of the six tested page sizes, ${l.slice(0, -1).join(', ')} and ${l[l.length - 1]} bytes all leave ${bytesF(+w)} unused for this process. ${g}, although different page sizes can produce identical fragmentation for a particular process.` : `${g}, but the unused memory of a particular process depends on the remainder of its size.`;
};
const bytesF = v => `${pFmt(v)} byte${v === 1 ? '' : 's'}`;
const TradeOff = Screen({
  title: 'Page-size trade-off',
  scene: () => `A process of ${pFmt(TradeOff.n)} bytes is stored in pages of ${pFmt(TradeOff.s)} bytes.`,
  guide: () => 'Which page size is a good choice for this process?',
  last: 6, n: 72766, s: 2048,
  geo: () => compact() ? {vw: 760, vh: 1000, f: 20, x: 24, w: 712, fy: 70, cols: 9, fw: 70, fh: 44, ly: 330, lh: 70, bx: 24, by: 520, rh: 74, a: 100, m: 300, b: 470, bw: 130} : {vw: 1840, vh: 640, f: 25, x: 40, w: 790, fy: 66, cols: 9, fw: 78, fh: 56, ly: 440, lh: 92, bx: 960, by: 100, rh: 84, a: 120, m: 390, b: 620, bw: 150},
  paint(k, fresh) {
    K = k; FRESH = fresh;
    const g = this.geo(), {n, s: z} = this, v = fragValues(n, z), F = pFmt, pct = v.last / z;
    let s = T(g.x, 34, k >= 1 ? `${F(v.pages)} frame${v.pages === 1 ? '' : 's'} of ${F(z)} bytes` : `Process of ${F(n)} bytes, frames of ${F(z)} bytes`, g.f + 1, 'bold', 'start');
    const max = g.cols * 4, list = v.pages <= max ? Array.from({length: v.pages}, (_, i) => i) : [...Array.from({length: max - 5}, (_, i) => i), -1, ...[4, 3, 2, 1].map(i => v.pages - i)];
    if (k >= 1) s += from(1, list.map((i, j) => {
      const x = g.x + (j % g.cols) * (g.fw + 10), y = g.fy + Math.floor(j / g.cols) * (g.fh + 14);
      if (i < 0) return T(x + g.fw / 2, y + g.fh * .65, '…', g.f + 8, 'bold mu');
      const last = i === v.pages - 1, u = last ? pct : 1;
      return R(x, y, g.fw, g.fh, last && v.waste ? 'url(#hatch)' : V('blue'), last && v.waste ? V('red') : V('blue'), 2, 6) + (last && v.waste ? R(x, y, Math.max(3, g.fw * u), g.fh, V('blue'), 'none', 0, 5) : '') + (!(last && v.waste) && (g.fh > 50 || i % 9 === 0) ? T(x + g.fw / 2, y + g.fh * .66, F(i), 21, 'm ' + (last && pct < .6 ? '' : 'w')) : '');
    }).join(''));
    else s += R(g.x, g.fy, g.w, 4 * g.fh + 42, 'none', V('slate'), 3, 12, 'stroke-dasharray="10 8"') + T(g.x + g.w / 2, g.fy + 2 * g.fh + 30, 'how many frames?', g.f, 'mu');
    if (k >= 2) {
      const uw = g.w * pct;
      s += from(2, T(g.x, g.ly - 18, `Last frame, page ${F(v.pages - 1)}`, g.f, 'bold', 'start') + R(g.x, g.ly, g.w, g.lh, v.waste ? 'url(#hatch)' : V('blue'), v.waste ? V('red') : V('blue'), 3, 10) + R(g.x, g.ly, uw, g.lh, V('blue'), V('blue'), 3, 10)
        + (pct > .28 ? T(g.x + uw / 2, g.ly + g.lh / 2 + 9, `${F(v.last)} used`, g.f, 'bold w') : T(g.x, g.ly + g.lh + g.f + 14, `${F(v.last)} used`, g.f, 'bold fB', 'start'))
        + (k >= 3 && v.waste ? (1 - pct > .3 ? `<g>${R(g.x + uw + (g.w - uw) / 2 - g.f * 4.4, g.ly + g.lh / 2 - g.f * .85, g.f * 8.8, g.f * 1.7, '#fff', 'none', 0, 8)}</g>` + T(g.x + uw + (g.w - uw) / 2, g.ly + g.lh / 2 + 9, `${F(v.waste)} unused`, g.f, 'bold fR') : T(g.x + g.w, g.ly + g.lh + g.f + 14, `${F(v.waste)} unused`, g.f, 'bold fR', 'end')) : ''));
    }
    const rows = SIZES.map(q => [q, fragValues(n, q)]), mp = Math.max(...rows.map(r => r[1].pages)), mw = Math.max(1, ...rows.map(r => r[1].waste));
    s += T(g.bx, g.by - 30, 'S', g.f, 'bold mu', 'start') + T(g.bx + g.a, g.by - 30, 'pages required', g.f - 2, 'bold fP', 'start') + T(g.bx + g.m, g.by - 30, 'allocated bytes', g.f - 2, 'bold mu', 'start') + T(g.bx + g.b, g.by - 30, 'unused bytes', g.f - 2, 'bold fR', 'start');
    rows.forEach(([q, r], i) => {
      const y = g.by + i * g.rh, on = q === z, h = g.rh * .5, show = k >= 4 || (on && k >= 3);
      s += `<g data-set="s" data-v="${q}" style="cursor:pointer">${R(g.bx - 12, y - 8, g.vw - g.bx - 12, g.rh - 8, on ? '#fff' : 'transparent', on ? V('ink') : 'none', 3, 10, 'class="hot"')}${T(g.bx, y + h * .75, F(q), g.f, 'm', 'start')}`
        + (show ? (k === 4 && fresh ? '<g class="new">' : '<g>') + R(g.bx + g.a, y + 6, Math.max(4, g.bw * r.pages / mp), h, V('purple'), 'none', 0, 5) + T(g.bx + g.a + g.bw * r.pages / mp + 10, y + h * .8, F(r.pages), g.f - 1, 'm fP', 'start') + T(g.bx + g.m, y + h * .8, F(r.alloc), g.f - 1, 'm', 'start') + (r.waste ? R(g.bx + g.b, y + 6, Math.max(4, g.bw * r.waste / mw), h, V('red'), 'none', 0, 5) : '') + T(g.bx + g.b + g.bw * r.waste / mw + 10, y + h * .8, F(r.waste), g.f - 1, 'm fR', 'start') + '</g>' : T(g.bx + g.a, y + h * .8, '?', g.f, 'm mu', 'start') + T(g.bx + g.m, y + h * .8, '?', g.f, 'm mu', 'start') + T(g.bx + g.b, y + h * .8, '?', g.f, 'm mu', 'start')) + '</g>';
    });
    finish(g.vw, g.vh, s, `A process of ${F(n)} bytes. ` + rows.map(([q, r]) => `Page size ${F(q)}: ${F(r.pages)} pages, ${F(r.alloc)} allocated bytes, ${F(r.waste)} unused bytes.`).join(' '));
  },
  text(k) {
    const {n, s: z} = this, v = fragValues(n, z), F = pFmt, d = n === 72766;
    say(...[
      ['A larger, realistic example', `A process of ${F(n)} bytes and a page size of ${F(z)} bytes.${d ? ' The process size is the example from the lecture slides.' : ''}`, ask('h0', 'How many pages are required, and how many bytes are unused?', (() => { const ok = [v.pages, v.waste], c = [ok, [v.full, v.last], [v.pages, v.last], [v.pages + 1, v.waste]], seen = new Set(); return c.filter(x => { const q = x.join(); if (seen.has(q) || x[0] < 1) return false; seen.add(q); return true; }).slice(0, 3).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(x => [`${F(x[0])} and ${F(x[1])}`, x === ok ? 'Correct. The simulation shows why.' : x[0] < v.pages ? `${F(v.last)} bytes remain after ${F(v.full)} full pages. They need one more page.` : x[1] === v.last && v.last !== v.waste ? `${F(v.last)} bytes are used in the last page. The rest of that page is unused.` : 'One page more than necessary.']); })())],
      [`${F(v.pages)} page${v.pages === 1 ? ' is' : 's are'} required`, v.waste ? `${F(v.full)} full page${v.full === 1 ? '' : 's'} hold${v.full === 1 ? 's' : ''} ${F(v.full * z)} bytes. The remaining ${F(v.last)} bytes need one more page, so the ceiling is used.` : `The division is exact: ${F(v.pages)} full page${v.pages === 1 ? '' : 's'} hold${v.pages === 1 ? 's' : ''} all ${F(n)} bytes.`],
      [`The last frame holds ${F(v.last)} bytes`, v.pages > 1 ? 'All other frames are completely full.' : 'It is the only frame of this process.'],
      [`${F(v.waste)} bytes are unused`, `This is ${(v.waste / v.alloc * 100).toFixed(2)}% of the allocated memory.`, ask('h3', 'Will a smaller page size always waste less memory?', [['Always', 'Not for every process. Compare the unused bytes in the next step.'], ['On average', 'Correct. For one particular process it may make no difference. Compare in the next step.']])],
      ['Same process, different page sizes', tradeText(n), ask('h4', 'Smaller pages reduce internal fragmentation on average. Why are very small pages not used?', [['Too many entries', 'Correct. More page-table entries are needed, and each entry occupies memory.'], ['Pages must be 4 KiB', 'No. 4 KiB is common, but the size depends on the architecture and operating system.']])],
      ['Smaller pages need more page-table entries', 'More entries are needed to map the same amount of memory, and each entry occupies memory. A complete flat single-level page table contains one entry for every possible logical page, including unmapped pages.'],
      ['Page size is a compromise', 'Many modern architectures support multiple page sizes. Larger pages can reduce page-table overhead and increase TLB coverage, while smaller pages generally reduce internal fragmentation.', null, true]][k]);
    cards([
      card('Pages required', '', k >= 1 && wk(`⌈${F(n)} / ${F(z)}⌉ = ${col('B', F(v.pages))}`), k >= 1 && `<p>Allocated: ${F(v.pages)} × ${F(z)} = ${F(v.alloc)} bytes</p>`),
      card('Internal fragmentation', '', k >= 3 && wk(`${F(v.alloc)} − ${F(n)} = ${col('no', F(v.waste))}`)),
      card('Trade-off', '', k >= 4 && '<p>Unused memory: less on average.</p>', k >= 5 && '<p>Page-table entries: more.</p>')]);
  },
  tools() { return `<label class="lab" for="tradeN">Process size in bytes</label><input id="tradeN" data-size-in inputmode="numeric" autocomplete="off" value="${this.n}"><span id="tradeErr" class="no" aria-live="polite"></span>`; },
  set(key, v) { this.s = v; }
});

/* ---------- formula map ---------- */
const FormulaMap = Screen({
  title: 'Formula summary',
  scene: () => 'State each formula before it is revealed.',
  guide: () => 'Which formula gives each quantity?',
  last: 12, board: true, open: new Set(), count() { return `Formula ${target ?? pos[cur]} of ${this.last}`; },
  groups() {
    const v = calc(), c = 'calculated';
    return [
      ['Memory organisation', [['Number of pages', 'logical space size / S', c, 'Groups of S bytes in logical memory', '16 / 4 = 4', 'B'], ['Number of frames', 'physical memory size / S', c, 'Groups of S bytes in physical memory', '32 / 4 = 8', 'G']]],
      ['Address translation', [['Page number', 'p = ⌊LA / S⌋', c, 'Complete pages before the address', `⌊${v.la} / 4⌋ = ${v.p}`, 'B'], ['Offset', 'd = LA mod S', c, 'Distance from the page start', `${v.la} mod 4 = ${v.d}`, 'O'], ['Frame number', 'f = PageTable[p]', 'looked up', 'Frame chosen by the operating system', `PageTable[${v.p}] = ${v.f}`, 'G'], ['Frame base address', 'f × S', c, 'First byte of the frame', `${v.f} × 4 = ${v.base}`, 'G'], ['Physical address', 'PA = f × S + d', c, 'Frame start plus offset', `${v.base} + ${v.d} = ${v.pa}`, 'G']]],
      ['Field lengths', [['Offset bits', 'n = log₂ S', c, 'Bits that number S bytes', 'log₂ 4 = 2', 'O'], ['Page-number bits', 'm − n', c, 'Remaining bits of LA', '4 − 2 = 2', 'B'], ['Frame-number bits', 'k − n', c, 'Remaining bits of PA', '5 − 2 = 3', 'G']]],
      ['Allocation of a 14-byte process', [['Pages required', '⌈process size / S⌉', c, 'Whole frames, rounded up', '⌈14 / 4⌉ = 4', 'B'], ['Internal fragmentation', 'pages required × S − process size', c, 'Unused bytes in the last frame', '16 − 14 = 2', 'no']]],
      ...(mode === 'study' ? [['Page table in memory, access time, sharing and swapping (fixed example values, except the entry address)', [['Address of a page-table entry', 'PTBR + p × entry size', c, 'Start of the table plus p entries', `8 + ${v.p} × 1 = ${8 + v.p}`, 'P'], ['Effective Access Time', 'EAT = t<sub>TLB</sub> + (2 − α)t<sub>m</sub>', c, 'Average time of one reference', '1 + 1.2 × 10 = 13 ns', ''], ['Frames with shared code', 'C + N × D', c, 'Code once, private pages for each process', '3 + 2 × 2 = 7', 'G'], ['Frames saved by sharing', '(N − 1) × C', c, 'All copies of the code except one', '1 × 3 = 3', 'G'], ['Transfer time', 'amount of data / transfer rate', c, 'Time to move one memory image', '100 / 50 = 2 s', ''], ['Total swapping time', 'size out / rate + size in / rate', c, 'Swap out, then swap in', '2 s + 2 s = 4 s', '']]]] : [])];
  },
  paint(k, fresh) {
    let i = 0;
    $('board').innerHTML = `<div class="fmap">${this.groups().map(([h, rows]) => `<section><h3>${h}</h3>${rows.map(([q, f, src, mean, ex, c]) => { i++; const on = k >= i || this.open.has(i); return `<button type="button" data-open="${i}" class="fcell ${on ? 'on' : ''} ${k === i && fresh ? 'newh' : ''}" aria-expanded="${on}"><span class="q ${c}">${q}</span>${on ? `<span class="f">${/<sub>/.test(f) ? f : fm(f)}</span>${k === i || this.open.has(i) ? `<span class="mean">${mean}</span>` : ''}<span class="ex">${ex}</span><span class="src ${src === 'looked up' ? 'lk' : ''}">${src}</span>` : '<span class="f un">?</span>'}</button>`; }).join('')}</section>`).join('')}</div>`;
  },
  text(k) {
    const all = this.groups().flatMap(g => g[1]);
    if (k === 0) say('', 'State each formula before it is revealed.', ask('s0', 'Which of these quantities is not calculated?', [['Offset', 'The offset is calculated: LA mod S.'], ['Frame number', 'Correct. It is looked up in the page table.'], ['Frame base address', 'It is calculated: f × S.']]));
    else say('', '', k < this.last ? ask('s' + k, `Which formula gives the ${all[k][0].toLowerCase()}?`) : ask('s12', 'Which of these quantities is not calculated?', null, 'Only the frame number is looked up. Every other quantity is calculated.'));
    cards([]);
  },
  tools: () => addrTool() + moveTool()
});

/* ---------- comparisons: two facing diagrams ---------- */
const DC = [
  {t: 'Logical address and physical address', q: 'Byte N has the addresses 13 and 5. Which one does the CPU generate?', a: 'Logical address', b: 'Physical address',
    r: [['Generated or used by', 'Generated by the CPU', 'Sent to the memory unit'], ['Refers to', 'Position in the memory of the process', 'Position in physical memory'], ['Example', 'LA = 13', 'PA = 5']],
    n: 'The same byte N has LA 13 and PA 5. The MMU converts the first into the second.'},
  {t: 'Address and address space', q: 'A logical address space has 16 bytes. Is 16 a valid logical address?', a: 'Address', b: 'Address space',
    r: [['Meaning', 'One number identifying one byte', 'The set of all valid addresses'], ['Measured as', 'A position', 'A size in bytes'], ['Example', '13', '0 to 15 (16 bytes)']],
    n: 'No. Numbering starts at 0, so the largest address is 16 − 1 = 15.'},
  {t: 'Address and stored data', q: 'Logical address 13 contains N. Which changes when the program writes X there: the address or the data?', a: 'Address', b: 'Stored data',
    r: [['Meaning', 'Where a byte is located', 'What the byte contains'], ['Changed by a write', 'No', 'Yes'], ['Example', '13', 'N']],
    n: 'After the write, address 13 contains X. The address is still 13.'},
  {t: 'Page and frame', q: 'Both have 4 bytes. What distinguishes a page from a frame?', a: 'Page', b: 'Frame',
    r: [['Belongs to', 'Logical memory', 'Physical memory'], ['Role', 'Content to be stored', 'Place where content is stored'], ['Example', 'Page 3 (M N O P)', 'Frame 1 (addresses 4 to 7)']],
    n: 'Page 3 is stored in frame 1. The numbers are unrelated.'},
  {t: 'Page size and number of pages', q: 'The page size doubles. What happens to the number of pages in the logical address space?', a: 'Page size S', b: 'Number of pages',
    r: [['Meaning', 'Bytes in one page', 'Pages in the logical address space'], ['Unit', 'Bytes', 'None (a count)'], ['If S doubles', '4 → 8 bytes', '4 → 2 pages']],
    n: 'Both equal 4 in the example system, but only by coincidence: 16 / 4 = 4. With S = 8 bytes: 16 / 8 = 2 pages.'},
  {t: 'Page number and number of pages', q: 'A logical address space has 4 pages. Does page number 4 exist?', a: 'Page number p', b: 'Number of pages',
    r: [['Meaning', 'Identifies one page', 'Counts all pages'], ['Range or value', '0 to 3', '4'], ['Formula', '⌊LA / S⌋', 'logical address space size / S']],
    n: 'No. The largest page number is 4 − 1 = 3.'},
  {t: 'Frame number and frame base address', q: 'Page 3 is in frame 1. Does frame 1 begin at physical address 1?', a: 'Frame number f', b: 'Frame base address',
    r: [['Meaning', 'Which frame', 'Address of the first byte of the frame'], ['Obtained by', 'Page table lookup', 'f × S'], ['Example', '1', '1 × 4 = 4']],
    n: 'No. Frame 1 begins at address 4. The two values are equal only for frame 0.'},
  {t: 'Frame number and physical address', q: 'The page table returns 1. Is this the physical address of byte N?', a: 'Frame number f', b: 'Physical address PA',
    r: [['Identifies', 'A block of S bytes', 'One byte'], ['Obtained by', 'Page table lookup', 'f × S + d'], ['Example', '1', '1 × 4 + 1 = 5']],
    n: 'No. The lookup gives the frame only. The offset is still needed to reach the byte.'},
  {t: 'Page number and offset', q: '13 = 3 × 4 + 1. Which value selects the page, and which selects the byte?', a: 'Page number p', b: 'Offset d',
    r: [['Result of', 'Quotient ⌊LA / S⌋', 'Remainder LA mod S'], ['During translation', 'Replaced by the frame number', 'Unchanged'], ['Example', '⌊13 / 4⌋ = 3', '13 mod 4 = 1']],
    n: 'Page 3 is the block; offset 1 is the second byte of that block.'},
  {t: 'Number of bits and number of possible values', q: 'An offset has 3 bits. How many different offsets exist?', a: 'Number of bits', b: 'Number of values',
    r: [['Conversion', 'log₂(values)', '2 raised to the number of bits'], ['One more bit', '+ 1', '× 2'], ['Example', '3 bits', '8 values (0 to 7)']],
    n: '2³ = 8 offsets. The largest is 2³ − 1 = 7.'},
  {t: 'Floor and ceiling', q: '14 / 4 = 3.5. When is the answer 3, and when is it 4?', a: 'Floor ⌊x⌋', b: 'Ceiling ⌈x⌉',
    r: [['Result', 'Largest integer ≤ x', 'Smallest integer ≥ x'], ['Used for', 'Page containing an address', 'Pages required by a process'], ['Example', 'Address 14: ⌊14 / 4⌋ = page 3', '14 bytes: ⌈14 / 4⌉ = 4 pages']],
    n: 'Floor counts complete pages before an address. Ceiling also counts the partly filled last page.'},
  {t: 'Fixed-size and contiguous allocation', q: 'Paging uses fixed-size blocks. Does it follow that a process is stored contiguously?', a: 'Fixed-size allocation', b: 'Contiguous allocation',
    r: [['Describes', 'The size of each allocated block', 'The placement of the whole process'], ['Condition', 'All blocks have the same size', 'All bytes occupy one unbroken region'], ['In paging', 'Yes: every frame has S bytes', 'Not required: pages may be scattered']],
    n: 'Pages 0 to 3 are in frames 5, 6, 4 and 1. Bytes are contiguous within a page, but the pages are not placed in order.'},
  {t: 'Internal and external fragmentation', q: 'Which form of fragmentation can remain when paging is used?', a: 'Internal fragmentation', b: 'External fragmentation',
    r: [['Definition', 'Unused memory within allocated blocks', 'Sufficient total free memory exists, but it is divided into separate holes that cannot satisfy a contiguous allocation request'], ['Location of the unused memory', 'Inside an allocated frame', 'Between allocated regions'], ['In paging', 'Possible, in the last page', 'Avoided']],
    n: 'Internal fragmentation: a 14-byte process receives 4 frames (16 bytes), and 2 bytes stay unused. The cause is a process size that is not a multiple of S.'},
  {t: 'Operating system and MMU responsibilities', q: 'Which one translates logical address 13 while the process runs: the operating system or the MMU?', a: 'Operating system (software)', b: 'MMU (hardware)',
    r: [['Task', 'Allocates frames and fills the page table', 'Reads the page table and translates LA into PA'], ['When', 'When memory is allocated or a mapping changes', 'During memory references'], ['Example', 'Records page 3 → frame 1', 'Converts 13 into 5']],
    n: 'The MMU. The operating system maintains the mappings that the MMU uses.'},
  {t: 'Summary: logical address 13', sum: true, q: 'S = 4 bytes; page 3 → frame 1. State the seven values for address 13.',
    r: [['cB', 'Logical address', 13, 'given', 'gv'], ['cB', 'Page number', 3, '⌊13 / 4⌋', 'cl'], ['cB', 'Page base address', 12, '3 × 4', 'cl'], ['cO', 'Offset', 1, '13 − 12', 'cl'], ['cG', 'Frame number', 1, 'PageTable[3]', 'lk'], ['cG', 'Frame base address', 4, '1 × 4', 'cl'], ['cG', 'Physical address', 5, '4 + 1', 'cl']],
    n: 'Offset 1 counts bytes; frame number 1 identifies a frame. The equality is a coincidence.'}
];
const DC0 = DC.length, dcN = () => mode === 'study' ? DC.length : DC0;
DC.push(
  {t: 'Invalid address and non-resident page', q: 'Can the operating system resolve every invalid access by loading a page?', a: 'Invalid address', b: 'Valid page, not in memory',
    r: [['In the logical address space', 'No', 'Yes'], ['After the trap', 'The access is refused', 'The OS tries to resolve the fault'], ['Occurs', 'In every model', 'On first use or after eviction, for example']],
    n: 'No. An address outside the logical address space is illegal, and there is no page to load. The diagram shows a swapped-out page. Other faults may require no disk access.'},
  {t: 'Shared code and private data', q: 'P1 and P2 execute the same program. Which pages can use the same frames?', a: 'Shared code', b: 'Private data',
    r: [['Copies in memory', 'One for all processes', 'One for each process'], ['Access', 'Read and execute', 'Read and write'], ['Example', 'P1 and P2: frame 3', 'P1: frame 7, P2: frame 5']],
    n: 'The read-only code pages. Reentrant code can safely be entered again before an earlier call has finished. Each process keeps its own private data.'},
  {t: 'Context switch and swapping', q: 'The CPU changes from P1 to P3, and both are in RAM. Is anything swapped?', a: 'Context switch', b: 'Swapping',
    r: [['Changes', 'The process that executes on the CPU', 'The location of a memory image'], ['Moves a memory image in this model', 'No', 'Yes'], ['Example', 'P1 → P3, both in RAM', 'P2: RAM → backing store']],
    n: 'No. Both processes are resident in this example.'},
  {t: 'Paging and swapping', q: 'All pages of a process are in RAM. Is the process paged, swapped, or both?', a: 'Paging', b: 'Swapping',
    r: [['Purpose', 'Divides memory into pages and frames', 'Frees RAM by moving data to the backing store'], ['Uses the disk', 'No', 'Yes, in the traditional disk-based model'], ['Example', 'Page 3 is in frame 1', 'P2 leaves RAM for a while']],
    n: 'It is paged, but not swapped. Both can be combined: swapping with paging.'},
  {t: 'Traditional and page-based swapping', q: 'Only 10 MB of RAM are needed. How much of a 100 MB process must leave?', a: 'Whole-process swapping', b: 'Swapping with paging',
    r: [['Unit of transfer', 'The complete memory image', 'Single pages'], ['Remains in RAM', 'Nothing', 'All other pages'], ['Example at 50 MB/s', '100 MB: 2 s', '10 MB: 0.2 s']],
    n: 'With traditional swapping all 100 MB, with paging only 10 MB (2,560 pages of 4 KB).'});
const dcB = (x, y, w, h, t, c) => R(x, y, w, h, c, 'none', 0, 8) + T(x + w / 2, y + h / 2 + 8, t, 22, 'bold w'), dcA = (d, c) => `<path d="${d}" class="flow s${c}" marker-end="url(#a-${{P: 'purple', G: 'green'}[c]})"/>`;
const dcDisk = (x, on, t) => `<path d="M${x} 62v90a65 12 0 0 0 130 0v-90" fill="${V('slateT')}" stroke="${V('slate')}" stroke-width="3"/><ellipse cx="${x + 65}" cy="62" rx="65" ry="12" fill="#eef1f7" stroke="${V('slate')}" stroke-width="3"/>` + T(x + 65, 38, 'disk', 20, 'mu') + (on ? t : '');
const DCX = [
  [on => [0, 1, 2, 3].map(i => dcB(40 + i * 62, 80, 56, 60, i, '#1c5bd0')).join('') + R(288, 80, 56, 60, '#fff', V('red'), 3, 8, 'stroke-dasharray="8 6"') + T(316, 118, 4, 22, 'bold fR') + T(160, 60, 'logical address space', 20, 'mu') + (on ? T(490, 118, 'no such page', 24, 'bold fR') : ''), on => dcB(60, 80, 110, 60, 'page 2', '#1c5bd0') + T(115, 60, 'legal page', 20, 'mu') + dcDisk(450, true, dcB(462, 88, 106, 54, 'page 2', '#1c5bd0')) + (on ? T(310, 118, 'can be loaded', 22, 'bold fG') : '')],
  [on => dcB(40, 80, 120, 60, 'P1', PCOL.P1) + dcB(480, 80, 120, 60, 'P2', PCOL.P2) + dcB(250, 80, 140, 60, on ? 'frame 3' : 'code', '#0d7a46') + (on ? dcA('M166 110H234', 'G') + dcA('M474 110H406', 'G') : ''), on => dcB(40, 50, 120, 50, 'P1', PCOL.P1) + dcB(40, 116, 120, 50, 'P2', PCOL.P2) + dcB(440, 50, 140, 50, on ? 'frame 7' : 'data', PCOL.P1) + dcB(440, 116, 140, 50, on ? 'frame 5' : 'data', PCOL.P2) + (on ? dcA('M166 75H424', 'P') + dcA('M166 141H424', 'P') : '')],
  [on => dcB(40, 80, 120, 60, 'P1', '#64718f') + chip(260, 76, 120, 68, 'CPU', 24) + dcB(480, 80, 120, 60, 'P3', '#776c90') + (on ? dcA('M474 110H396', 'P') : ''), on => R(40, 60, 170, 100, '#fff', V('ink'), 4, 8) + T(125, 38, 'RAM', 20, 'mu') + (on ? '' : dcB(65, 80, 120, 60, 'P2', '#7a4fa3')) + dcDisk(450, on, dcB(465, 88, 100, 54, 'P2', '#7a4fa3')) + (on ? dcA('M222 110H434', 'P') : '')],
  [on => [0, 1, 2, 3].map(i => dcB(40 + i * 62, 80, 56, 60, i, '#1c5bd0') + dcB(350 + i * 62, 80, 56, 60, [5, 6, 4, 1][i], '#0d7a46')).join('') + T(160, 60, 'pages', 20, 'mu') + T(472, 60, 'frames', 20, 'mu') + (on ? dcA('M292 110H338', 'P') : ''), on => R(40, 60, 170, 100, '#fff', V('ink'), 4, 8) + T(125, 38, 'RAM', 20, 'mu') + dcDisk(450, true, '') + (on ? dcA('M222 92H434', 'P') + dcA('M444 132H226', 'P') : '')],
  [on => R(40, 60, 170, 100, '#fff', V('ink'), 4, 8) + T(125, 38, 'RAM', 20, 'mu') + (on ? '' : dcB(48, 68, 154, 84, '100 MB', '#7a4fa3')) + dcDisk(450, on, dcB(462, 84, 106, 60, '100 MB', '#7a4fa3')) + (on ? dcA('M222 110H434', 'P') : ''), on => R(40, 60, 170, 100, '#fff', V('ink'), 4, 8) + T(125, 38, 'RAM', 20, 'mu') + dcB(48, 68, on ? 138 : 154, 84, on ? '90 MB' : '100 MB', '#7a4fa3') + dcDisk(450, on, dcB(478, 90, 74, 48, '10', '#7a4fa3')) + (on ? dcA('M222 110H434', 'P') : '')]];
const Confuse = Screen({
  title: 'Don’t Confuse',
  scene: k => (k >> 1) >= DC0 + 2 ? 'These terms belong to swapping (section 15).' : (k >> 1) >= DC0 ? `These terms belong to ${(k >> 1) === DC0 ? 'memory protection (section 13)' : 'shared pages (section 14)'}.` : 'These terms are easily confused. Unless otherwise stated, examples use logical address 13 and the original page table.',
  guide: () => 'What is the difference?',
  board: true, last: DC0 * 2 - 1,
  mini(i, side, on) {
    const w = 30, W = 640, lx = a => 14 + a * w + Math.floor(a / 4) * 12 + 48, y0 = 74, h = 58;
    const A = h => on ? h : '', H = f => on ? f : () => '', L = (look, o = {}) => Array.from({length: 16}, (_, a) => cell(lx(a), y0, w, h, a, o.t && o.t[a] || LETTERS[a], look(a))).join('') + (o.lab ? [0, 1, 2, 3].map(p => T(lx(p * 4) + 2 * w, y0 - 14, o.lab(p), 19, 'bold ' + (o.on === undefined || o.on === p ? 'fB' : 'mu'))).join('') : '');
    const P = (look, o = {}) => Array.from({length: 32}, (_, a) => { const pg = PT0.indexOf(a >> 2), r = a >> 4, c = a & 15; return cell(lx(c), 42 + r * 78, w, 44, a, pg < 0 ? '' : LETTERS[pg * 4 + (a & 3)], look(a) || (pg < 0 ? 'oth' : '')) + (a % 4 ? '' : T(lx(c) + 2 * w, 36 + r * 78, 'Frame ' + (a >> 2), 16, o.fr === a >> 2 ? 'bold fG' : 'mu')); }).join('');
    const line = (m, up) => { const x = v => 60 + (v - 3) * 520, y = 120; return `<path d="M40 ${y}H600" stroke="${V('ink')}" stroke-width="4"/>` + [3, 4].map(n => `<path d="M${x(n)} ${y - 10}v24" stroke="${V('ink')}" stroke-width="4"/>` + T(x(n), y + 50, n, 30, 'm ' + (on && n === m ? 'fB' : 'mu'))).join('') + T(x(3.5), y - 40, '3.5', 26, 'm') + `<circle cx="${x(3.5)}" cy="${y}" r="9" fill="${V('ink')}"/>` + A(`<path d="M${x(3.5) + (up ? 16 : -16)} ${y - 20}H${x(m) + (up ? -14 : 14)}" class="flow sB" marker-end="url(#a-blue)"/>`); };
    const boxes = (n, wd, t) => Array.from({length: n}, (_, j) => bitBox((W - n * wd) / 2 + j * wd, 66, wd, 66, t(j), 'orange')).join('');
    const blk = (xs, len, oc) => R(20, 74, 600, 62, V('slateT'), '#c4ccdc', 2, 8) + xs.map((x, j) => R(20 + x * 37.5, 74, len * 37.5, 62, V('blue'), '#fff', 3, 8) + T(20 + (x + len / 2) * 37.5, 114, oc ? 'P' : 'P' + j, 24, 'bold w')).join('');
    const N = c => a => a >= 12 ? c : '', D = [
      [() => L(a => a === 13 ? 'sel' : ''), () => P(a => a === 5 ? 'pa' : '')],
      [() => L(a => a === 13 ? 'sel' : ''), () => L(() => 'pg') + A(brace(lx(0), lx(15) + w, 146, '0 to 15: 16 bytes', 'blue', 21, false))],
      [() => L(a => a === 13 ? 'sel' : '', on ? {t: {13: 'X'}} : {}) + A(T(lx(13) + w / 2, 162, 'still 13', 21, 'bold fB')), () => L(a => a === 13 ? 'over' : '', on ? {t: {13: 'X'}} : {}) + A(T(lx(13) + w / 2, 162, 'N → X', 21, 'bold fR'))],
      [() => L(N('blue'), {lab: p => 'Page ' + p, on: 3}), () => P(a => a >> 2 === 1 ? 'fr' : '', {fr: 1})],
      [() => L(a => a < 4 ? 'blue' : '') + brace(lx(0), lx(3) + w, 146, 'S = 4 bytes', 'blue', 21, false), () => L(() => 'pg', on ? {lab: p => String(p + 1)} : {}) + A(T(W / 2, 168, '4 pages', 21, 'bold fB'))],
      [() => L(H(N('blue')), on ? {lab: p => 'Page ' + p, on: 3} : {}), () => L(() => 'pg', on ? {lab: p => String(p + 1)} : {}) + A(T(W / 2, 168, 'count: 4', 21, 'bold fB'))],
      [() => P(a => a >> 2 === 1 ? 'fr' : '', {fr: 1}), () => P(H(a => a === 4 ? 'pa' : ''))],
      [() => P(a => a >> 2 === 1 ? 'fr' : '', {fr: 1}), () => P(H(a => a === 5 ? 'pa' : ''))],
      [() => L(H(N('blue')), on ? {lab: p => 'Page ' + p, on: 3} : {}), () => L(H(a => a === 13 ? 'selo' : a === 12 ? 'off' : '')) + A(T(lx(13), 164, 'offset 1', 21, 'bold fO'))],
      [() => boxes(3, 80, () => '?') + T(W / 2, 168, '3 bits', 22, 'bold fO'), () => on ? boxes(8, 76, j => bin(j, 3)) + T(W / 2, 168, '8 values', 22, 'bold fO') : T(W / 2, 112, 'how many?', 26, 'mu')],
      [() => line(3, false), () => line(4, true)],
      [() => blk([1, 6, 9, 13], 2, false), () => blk([4], 8, true)],
      [() => [0, 1, 2, 3].map(p => [0, 1, 2, 3].map(c => cell(lx(p * 4 + c), y0, w, h, null, p * 4 + c < 14 ? LETTERS[p * 4 + c] : '×', p * 4 + c < 14 ? 'blue' : 'bad')).join('')).join('') + T(lx(15), 164, '2 unused', 21, 'bold fR'), () => R(20, 74, 600, 62, V('slate'), 'none', 0, 8) + [[4, 4], [16, 12]].map(([a, n]) => R(20 + a * 18.75, 74, n * 18.75, 62, '#fff', V('red'), 3, 6, 'stroke-dasharray="8 6"') + T(20 + (a + n / 2) * 18.75, 113, n, 24, 'm fR')).join('') + T(W / 2, 168, '16 free, but split', 21, 'bold fR')],
      [() => R(210, 50, 220, 110, '#fff', V('purple'), 4, 12) + T(320, 84, 'Page table', 21, 'bold fP') + T(320, 136, '3 → 1', 34, 'm') + T(110, 112, 'records', 22, 'bold') + `<path d="M160 106H200" class="flow sP" marker-end="url(#a-purple)"/>`, () => chip(230, 56, 180, 100, 'MMU', 32) + T(90, 118, '13', 40, 'm fB') + T(550, 118, '5', 40, 'm fG') + `<path d="M130 106H216" class="flow sB" marker-end="url(#a-blue)"/><path d="M416 106H510" class="flow sG" marker-end="url(#a-green)"/>`]];
    return `<svg viewBox="0 0 ${W} 190" aria-hidden="true">${DEFS.replace(/id="(a-|hatch)/g, `id="m${side}$1`)}${(D[i] ? D[i][side] : () => DCX[i - DC0][side](on))().replace(/url\(#/g, `url(#m${side}`)}</svg>`; /* own patterns: the main drawing is hidden here */
  },
  paint(k, fresh) {
    const i = k >> 1, on = k & 1, c = DC[i];
    const nav = `<div class="dcnav" role="group" aria-label="Comparison">${DC.slice(0, dcN()).map((x, j) => `<button type="button" data-jump="${j * 2}" aria-pressed="${j === i}" class="${j < i ? 'seen' : ''}">${x.t}</button>`).join('')}</div>`;
    const side = (j, name) => `<section class="${j ? 'g' : 'b'}"><h3>${name}</h3>${this.mini(i, j, on)}<dl class="${on ? (fresh ? 'newh' : '') : 'hid'}">${c.r.map(r => `<dt>${r[0]}</dt><dd>${r[1 + j]}</dd>`).join('')}</dl></section>`;
    const sum = () => `<div class="seven">${c.r.map((r, j) => `<div class="${r[0].slice(1)}"><small>${r[1]}</small><b>${on ? r[2] : '?'}</b><span>${on ? r[3] + (r[4] === 'lk' ? ', looked up' : r[4] === 'cl' ? '' : '') : ''}</span></div>`).join('')}</div>`;
    $('board').innerHTML = `<div class="dc">${nav}<div class="pair">${c.sum ? sum() : side(0, c.a) + side(1, c.b)}</div></div>`;
  },
  text(k) { const c = DC[k >> 1], on = k & 1; say('', '', ask('dc' + (k >> 1), c.q, null, on ? c.n : '')); cards([]); }
});

/* ---------- classroom exercise ---------- */
const Exercise = Screen({
  title: 'Classroom exercise',
  scene: () => 'A byte-addressable system has a logical address space of 64 bytes, a physical memory of 128 bytes and a page size of 8 bytes.',
  guide: () => 'Translate logical address 45.',
  last: 8, ledger: true, pt: [3, 9, 14, 0, 6, 11, 2, 15],
  geo: () => compact() ? {vw: 760, vh: 900, f: 20, la: [20, 40, 160, 120], p: [220, 40, 150, 120], d: [410, 40, 150, 120], tx: 20, ty: 250, tw: 78, lab: 90, f1: [20, 440, 170, 120], b: [250, 440, 220, 120], pa: [530, 440, 210, 120], by: 650, bx: 20} : {vw: 1840, vh: 640, f: 26, la: [40, 70, 240, 150], p: [400, 70, 240, 150], d: [400, 400, 240, 150], tx: 760, ty: 96, tw: 78, lab: 100, f1: [760, 400, 230, 150], b: [1110, 400, 270, 150], pa: [1520, 400, 270, 150], by: 0},
  paint(k, fresh) {
    K = k; FRESH = fresh;
    const g = this.geo(), f = g.f, c = compact(), B = (b, l, v, on, cl) => vbox(...b, l, v, on, cl, f, c ? 44 : 60), mid = b => b[1] + b[3] / 2;
    let s = '';
    if (!c) {
      const cx = g.tx + g.lab + 5.5 * g.tw;
      s += wire('1', `M282 145H392`, 'blue', k >= 4) + wire('2', `M282 175H340V475H392`, 'orange', k >= 4) + wire('3', `M640 145H700V60H${cx}V88`, 'blue', k >= 5) + wire('4', `M${cx} 262V330H875V392`, 'green', k >= 5) + wire('5', `M990 475H1102`, 'green', k >= 6) + wire('6', `M1380 475H1512`, 'green', k >= 6) + `<path id="w-7" d="M520 550V600H1655V558" ${k >= 6 ? 'class="flow sO" marker-end="url(#a-orange)"' : 'class="wire"'}/>`;
    }
    s += B(g.la, 'Logical address', 45, true, 'blue') + B(g.p, 'Page number p', 5, k >= 4, 'blue') + B(g.d, 'Offset d', 5, k >= 4, 'orange') + B(g.f1, 'Frame number f', 11, k >= 5, 'green') + B(g.b, 'Frame base address', 88, k >= 6, 'green') + B(g.pa, 'Physical address', 93, k >= 6, 'green');
    s += T(g.tx, g.ty - (c ? 18 : 60), 'Page table', f, 'bold fP', 'start') + `<g class="shadow">${R(g.tx, g.ty, g.lab + 8 * g.tw + 6, 160, '#fff', V('purple'), 3, 12)}</g>` + T(g.tx + 14, g.ty + 52, 'Page', f - 2, 'bold mu', 'start') + T(g.tx + 14, g.ty + 128, 'Frame', f - 2, 'bold mu', 'start') + `<path d="M${g.tx} ${g.ty + 80}h${g.lab + 8 * g.tw + 6}" stroke="${V('line')}" stroke-width="2"/>`;
    this.pt.forEach((fr, i) => { const x = g.tx + g.lab + i * g.tw, on = k >= 5 && i === 5; s += (on ? R(x + 4, g.ty + 5, g.tw - 6, 150, V('purple'), 'none', 0, 8) : '') + T(x + g.tw / 2, g.ty + 54, i, 30, 'm ' + (on ? 'w' : '')) + T(x + g.tw / 2, g.ty + 130, fr, 30, 'm ' + (on ? 'w' : 'fG')); });
    if (k >= 7) { /* binary form */
      const bw = c ? 40 : 34, h = c ? 56 : 44, row = (x, y, bits, n, cl) => [...bits].map((b, i) => bitBox(x + i * bw, y, bw, h, b, i >= n ? 'orange' : cl)).join('');
      s += from(7, c ? row(20, g.by + 40, '101101', 3, 'blue') + T(20, g.by + 24, 'LA in binary', f, 'mu', 'start') + row(400, g.by + 40, '1011101', 4, 'green') + T(400, g.by + 24, 'PA in binary', f, 'mu', 'start') : row(56, 250, '101101', 3, 'blue') + row(1536, 330, '1011101', 4, 'green'));
    }
    finish(g.vw, g.vh, s, 'Exercise: logical address 45, page size 8 bytes, page table with eight entries.' + (k >= 6 ? ' Physical address 93.' : ''));
  },
  async play(k) { if (compact()) return; if (k === 4) await Promise.all([travel('1', 5, 'blue', 700), travel('2', 5, 'orange', 900)]); if (k === 5) { await travel('3', 5, 'blue', 900); await travel('4', 11, 'green', 700); } if (k === 6) { await travel('5', '× 8', 'green', 600); await Promise.all([travel('6', 88, 'green', 700), travel('7', 5, 'orange', 1000)]); } },
  text(k) {
    const Q = ['Find the number of pages and the number of frames.', 'Find m, k and n.', 'Find the lengths of the page-number and frame-number fields.', 'Find the page number and the offset.', 'Find the frame number.', 'Find the frame base address and the physical address.', 'Verify the physical address in binary.', 'State which quantity is looked up, and explain why it cannot be calculated.'];
    const A = ['64 / 8 = <b>8 pages</b>; 128 / 8 = <b>16 frames</b>', 'm = log₂ 64 = <b>6</b>; k = log₂ 128 = <b>7</b>; n = log₂ 8 = <b>3</b>', 'Page number: 6 − 3 = <b>3 bits</b>; frame number: 7 − 3 = <b>4 bits</b>', '<span class="B">p = ⌊45 / 8⌋ = ⌊5.625⌋ = <b>5</b></span>; <span class="O">d = 45 − 5 × 8 = <b>5</b></span>', '<span class="G">f = PageTable[5] = <b>11</b></span>, looked up', 'Frame base address = 11 × 8 = <b>88</b>; <span class="G">PA = 88 + 5 = <b>93</b></span>', '<span class="B">101</span> <span class="O">101</span> → <span class="G">1011</span> <span class="O">101</span>; 1011101₂ = 64 + 16 + 8 + 4 + 1 = <b>93</b>', 'The frame number. The operating system chooses the frame, and the page table records the mapping.'];
    if (k === 0) say('Translate logical address 45', 'Byte-addressable system. Logical address space: 64 bytes. Physical memory: 128 bytes. Page size: 8 bytes. The CPU generates logical address 45.', ask('e0', 'Translate logical address 45 and answer parts 1 to 8. Suggested time: 5 minutes, individually, then compare with a neighbour.'));
    else say('', '', ask('e' + k, `${k}. ${Q[k - 1]}`, null, A[k - 1]));
    const li = (a, b) => `<ol start="${a + 1}" class="tasks">${Q.slice(a, b).map((q, i) => `<li>${k > a + i ? `<span class="${k === a + i + 1 ? 'late' : ''}" style="--i:0">${A[a + i]}</span>` : `<span class="mute">${q}</span>`}</li>`).join('')}</ol>`;
    cards([['<h3>Parts 1 to 4</h3>', li(0, 4)], ['<h3>Parts 5 to 8</h3>', li(4, 8)]]);
  }
});
/* more formulas and comparisons exist once the later sections are included */
Object.defineProperty(FormulaMap, 'last', {get: () => mode === 'study' ? 18 : 12, enumerable: true, configurable: true});
Object.defineProperty(Confuse, 'last', {get: () => dcN() * 2 - 1, enumerable: true, configurable: true});
