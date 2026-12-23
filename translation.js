/* Screen: address translation simulator. All values are computed from the selected address and the page table. */
const Translation = {
  title: 'Address translation simulator', last: 8, la: 13, bits: false, moved: null, note: '', ledger: true, steps: false,
  scene() { return `A program uses logical address ${this.la}. Page size: S = 4 bytes. Logical addresses: 0 to 15. Physical addresses: 0 to 31.`; },
  guide() { return `Where is logical address ${this.la} in physical memory?`; }, from: null,
  val() {
    const pt = PT0.slice(); if (this.moved !== null) pt[this.moved] = 7;
    const la = this.la, p = la >> 2, d = la & 3, f = pt[p];
    return {pt, la, p, d, f, base: f * S, pa: f * S + d, ch: LETTERS[la]};
  },
  geo(v) {
    if (compact()) {
      const g = {vw: 760, vh: 1010, cpu: [24, 20, 150, 104], la: [230, 20, 160, 104], p: [24, 292, 170, 110], d: [24, 540, 170, 110], f: [566, 292, 170, 110], pa: [506, 530, 230, 130],
        lm: {x: 432, y: 36, lab: 80, cw: 56, rh: 55}, lt: [432, 24], lc: [584, 276], tb: {x: 276, y: 300, w: 208, hh: 34, rh: 46, tt: 288}, pm: {x: 24, y: 752, lab: 84, cw: 64, rh: 60, cols: 2, step: 372}, pt: [24, 736], fs: 44, l: 19, ad: 15, ch: 21, by: [350, 582], tok: 26};
      const ry = g.tb.y + g.tb.hh + v.p * g.tb.rh + g.tb.rh / 2, col = v.f >> 2, my = g.pm.y + (v.f & 3) * g.pm.rh + g.pm.rh / 2, mx = g.pm.x + col * g.pm.step;
      g.w = {cl: 'M174 72H226', lp: 'M270 124V240H109V288', ld: 'M340 124V262H225V570H198', pt: `M194 ${347}H248V${ry}H272`, tf: `M484 ${ry}H525V347H562`, dp: 'M194 625H502', fp: 'M651 402V526', pm: `M621 660V700H${mx - 14}V${my}H${mx}`};
      return g;
    }
    const g = {vw: 1840, vh: 664, cpu: [24, 56, 180, 136], la: [270, 56, 200, 136], p: [566, 56, 200, 136], d: [566, 436, 200, 136], f: [1176, 56, 210, 136], pa: [1140, 420, 282, 168],
      lm: {x: 24, y: 282, lab: 94, cw: 88, rh: 80}, lt: [24, 264], lc: [247, 640], tb: {x: 860, y: 56, w: 226, hh: 46, rh: 62, tt: 38}, pm: {x: 1492, y: 48, lab: 100, cw: 58, rh: 75, cols: 1, step: 0}, pt: [1492, 30], fs: 62, l: 24, ad: 20, ch: 30, by: [950, 484], tok: 36};
    const ry = g.tb.y + g.tb.hh + v.p * g.tb.rh + g.tb.rh / 2, my = g.pm.y + v.f * g.pm.rh + g.pm.rh / 2;
    g.w = {cl: 'M204 124H264', lp: 'M470 124H560', ld: 'M470 158H518V504H560', pt: `M766 124H812V${ry}H854`, tf: `M1086 ${ry}H1130V124H1170`, dp: 'M766 504H1134', fp: 'M1281 192V414', pm: `M1422 504H1458V${my}H1488`};
    return g;
  },
  mem(g, a) { const f = a >> 2, m = g.pm; return m.cols === 2 ? [m.x + (f >> 2) * m.step + m.lab + (a & 3) * m.cw, m.y + (f & 3) * m.rh] : [m.x + m.lab + (a & 3) * m.cw, m.y + f * m.rh]; },
  bitText(kind, v) {
    const P = `<tspan class="fB">${bin(v.p, 2)}</tspan>`, D = `<tspan class="fO">${bin(v.d, 2)}</tspan>`, F = `<tspan class="fG">${bin(v.f, 3)}</tspan>`;
    return {la: P + ' ' + D, p: P, d: D, f: F, pa: F + ' ' + D}[kind];
  },
  paint(k, fresh) {
    const v = this.val(), g = this.geo(v), B = this.bits;
    let s = DEFS;
    const wires = [['cl', 1, 'blue', 'B'], ['lp', 2, 'blue', 'B'], ['ld', 2, 'orange', 'O'], ['pt', 3, 'blue', 'B'], ['tf', 5, 'green', 'G'], ['dp', 6, 'orange', 'O'], ['fp', 6.5, 'green', 'G'], ['pm', 8, 'green', 'G']];
    for (const [id, at, c, x] of wires) s += k >= at ? `<path id="w-${id}" class="flow s${x}" d="${g.w[id]}" marker-end="url(#a-${c})"/>` : `<path id="w-${id}" class="wire" d="${g.w[id]}"/>`;
    const box = (b, label, val, on, c, bk) => { const [x, y, w, h] = b, tb = B && on && bk; return `<g class="${on ? 'shadow' : ''}">${R(x, y, w, h, on ? V(c + 'T') : '#fff', on ? V(c) : V('line'), on ? 4 : 2, 14)}</g>` + T(x + w / 2, y + g.l + 10, label, g.l, on ? 'bold' : 'mu') + T(x + w / 2, y + h * (tb ? .7 : .84), on ? val : '?', tb ? g.fs * .8 : g.fs, 'm ' + (on ? 'f' + c[0].toUpperCase() : 'mu')) + (tb ? T(x + w / 2, y + h - 11, this.bitText(bk, v), g.l + 1, 'm') : ''); };
    /* CPU */
    { const [x, y, w, h] = g.cpu; let pins = ''; for (let i = 1; i < 6; i++) pins += `M${x + w * i / 6} ${y - 11}v${h + 22}`; s += `<g id="cpu"><path d="${pins}" stroke="${V('ink')}" stroke-width="7"/>${R(x, y, w, h, V('ink'), 'none', 0, 14)}${R(x + 12, y + 12, w - 24, h - 24, 'none', '#6d7aa0', 2, 8)}${T(x + w / 2, y + h / 2 + 13, 'CPU', g.fs * .62, 'bold w')}</g>`; }
    s += box(g.la, 'Logical address', v.la, k >= 1, 'blue', 'la') + box(g.p, 'Page number p', v.p, k >= 2, 'blue', 'p') + box(g.d, 'Offset d', v.d, k >= 2, 'orange', 'd') + box(g.f, 'Frame number f', v.f, k >= 5, 'green', 'f');
    /* physical address: built from f x S and d */
    { const [x, y, w, h] = g.pa, on = k >= 7, F = k >= 6.5 ? `<tspan class="fG">${v.f}</tspan>` : 'f', D = k >= 6 ? `<tspan class="fO">${v.d}</tspan>` : 'd';
      s += `<g class="${on ? 'shadow' : ''}">${R(x, y, w, h, on ? V('greenT') : '#fff', k >= 6 ? V('green') : V('line'), on ? 4 : 2, 14)}</g>` + T(x + w / 2, y + g.l + 10, 'Physical address', g.l, on ? 'bold' : 'mu') + T(x + w / 2, y + g.l * 2.45 + 12, `${F} × 4 + ${D}`, g.l + 5, 'm ' + (k >= 6 ? '' : 'mu')) + T(x + w / 2, y + h * (on && B ? .77 : .9), on ? v.pa : k >= 6.5 ? `${v.base} + ${v.d}` : '?', (on ? g.fs * (B ? .72 : .95) : g.fs * .7), 'm ' + (on ? 'fG' : 'mu')) + (on && B ? T(x + w / 2, y + h - 7, this.bitText('pa', v), g.l, 'm') : ''); }
    /* bypass label */
    s += T(g.by[0], g.by[1] + (compact() ? 20 : 0), k >= 6 ? 'offset copied, unchanged' : 'offset bypasses the page table', g.l - 1, k >= 6 ? 'bold fO' : 'mu');
    /* logical memory */
    const m = g.lm; s += T(g.lt[0], g.lt[1], 'Logical memory', g.l, 'bold', 'start');
    for (let i = 0; i < 4; i++) {
      const y = m.y + i * m.rh, full = k >= 2 && i < v.p, cur = k >= 2 && i === v.p;
      if (full || cur) s += R(m.x - 8, y - 2, m.lab + 4 * m.cw + 14, m.rh - 4, full ? V('blueT') : '#fff', cur ? V('blue') : 'none', 3, 10);
      s += T(m.x, y + m.rh / 2 + 5, 'Page ' + i, g.l - 1, full || cur ? 'bold fB' : 'mu', 'start');
      for (let c = 0; c < 4; c++) {
        const a = i * 4 + c, x = m.x + m.lab + c * m.cw, me = a === v.la && k >= 1, off = cur && c < v.d;
        s += `<g data-la="${a}">${R(x + 2, y + 2, m.cw - 5, m.rh - 12, me ? V('blue') : off ? V('orangeT') : '#fff', me ? (k >= 2 ? V('orange') : V('blue')) : off ? V('orange') : full ? '#a9c3f3' : V('line'), me ? 5 : 2, 7, 'class="hot"')}${T(x + m.cw / 2, y + g.ad + 4, a, g.ad, 'm ' + (me ? 'w' : 'mu'))}${T(x + m.cw / 2, y + m.rh - 17, LETTERS[a], g.ch, 'm ' + (me ? 'w' : ''))}</g>`;
      }
    }
    s += T(g.lc[0], g.lc[1], k >= 2 ? `<tspan class="fB">${v.p} complete page${v.p === 1 ? '' : 's'}</tspan>, then <tspan class="fO">${bytes(v.d)}</tspan>` : 'Select any byte to translate it', g.l - 1, k >= 2 ? 'bold' : 'mu');
    /* page table */
    const t = g.tb; s += T(t.x, t.tt, 'Page table', g.l, 'bold fP', 'start') + `<g class="shadow">${R(t.x, t.y, t.w, t.hh + 4 * t.rh, '#fff', V('purple'), 3, 10)}</g>` + T(t.x + t.w * .27, t.y + t.hh * .7, 'Page', g.l - 2, 'bold mu') + T(t.x + t.w * .73, t.y + t.hh * .7, 'Frame', g.l - 2, 'bold mu');
    for (let i = 0; i < 4; i++) {
      const y = t.y + t.hh + i * t.rh, hit = i === v.p, on = hit && k >= 4;
      s += `<path d="M${t.x} ${y}h${t.w}" stroke="${V('line')}" stroke-width="2"/>` + (on ? R(t.x + 3, y + 3, t.w - 6, t.rh - 6, V('purple'), 'none', 0, 7) : '');
      const z = B ? g.ch * .84 : g.ch + 2, yy = y + t.rh / 2 + z * .36;
      s += T(t.x + t.w * .27, yy, B ? bin(i, 2) : i, z, 'm ' + (on ? 'w' : hit && k >= 3 ? 'fB' : '')) + T(t.x + t.w * .73, yy, B ? bin(v.pt[i], 3) : v.pt[i], z, 'm ' + (on ? 'w' : 'fG'));
    }
    /* physical memory: contents stay hidden until the byte is located */
    const q = g.pm; s += T(g.pt[0], g.pt[1], 'Physical memory', g.l, 'bold', 'start');
    for (let f = 0; f < 8; f++) {
      const [x0, y] = this.mem(g, f * 4), pg = v.pt.indexOf(f), oth = OTHERS.includes(f), cur = f === v.f && k >= 6.5;
      if (cur) s += R(x0 - q.lab - 4, y - 3, q.lab + 4 * q.cw + 9, q.rh - 2, V('greenT'), V('green'), 3, 10);
      s += T(x0 - q.lab + 4, y + q.rh / 2 + 5, 'Frame ' + f, g.l - 2, cur ? 'bold fG' : 'mu', 'start');
      if (pg < 0) s += R(x0 + 2, y + 3, 4 * q.cw - 5, q.rh - 13, oth ? LOOK[RESERVED.includes(f) ? 'os' : 'oth'][0] : '#fff', oth ? '#c4ccdc' : V('slate'), 2, 6, oth ? '' : 'stroke-dasharray="7 6"');
      for (let c = 0; c < 4; c++) {
        const a = f * 4 + c, x = x0 + c * q.cw, me = a === v.pa && k >= 8, bs = a === v.base && k >= 6.5;
        s += (me && fresh ? '<g class="new">' : '<g>') + (pg < 0 ? '' : R(x + 2, y + 3, q.cw - 5, q.rh - 13, me ? V('green') : '#fff', me ? V('orange') : bs ? V('green') : V('line'), me ? 5 : bs ? 4 : 2, 6, bs && !me ? 'stroke-dasharray="8 5"' : '')) + T(x + q.cw / 2, y + g.ad + 4, a, g.ad - 1, 'm ' + (me ? 'w' : 'mu')) + (pg >= 0 ? T(x + q.cw / 2, y + q.rh - 17, k >= 8 ? LETTERS[pg * 4 + c] : '·', g.ch - 2, 'm ' + (me ? 'w' : '')) : '') + '</g>';
      }
      if (pg < 0) s += T(x0 + 2 * q.cw, y + q.rh - 19, owner(f), g.ad - 1, 'mu');
    }
    view(g.vw, g.vh); svg.innerHTML = s;
    svg.setAttribute('aria-label', `Address translation, step ${Math.floor(k)} of 8.` + (k >= 1 ? ` Logical address ${v.la}.` : '') + (k >= 2 ? ` Page number ${v.p}, offset ${v.d}.` : '') + (k >= 5 ? ` Frame number ${v.f}.` : '') + (k >= 7 ? ` Physical address ${v.pa}.` : '') + (k >= 8 ? ` Byte ${v.ch}.` : ''));
  },
  /* a value travels along one connection while the connection is drawn behind it */
  async travel(id, value, c, ms = 1100) {
    const x = c[0].toUpperCase(), p = $('w-' + id), len = p.getTotalLength(), k = this.geo(this.val()).tok;
    const g = add(`<path class="flow s${x}" d="${p.getAttribute('d')}" stroke-dasharray="${len}" stroke-dashoffset="${len}"/><g class="tok shadow">${R(-k, -k * .78, 2 * k, k * 1.56, V(c), '#fff', 4, k * .5)}${T(0, k * .33, value, k * .95, 'm w')}</g>`);
    const [line, tok] = g.children;
    const put = t => { const q = p.getPointAtLength(len * t); line.setAttribute('stroke-dashoffset', len * (1 - t)); tok.setAttribute('transform', `translate(${q.x},${q.y})`); };
    await tween(ms, put); await tween(180, t => tok.setAttribute('opacity', 1 - t));
  },
  async play(k) {
    const v = this.val(), g = this.geo(v), m = g.lm, B = this.bits, b = (n, w) => B ? bin(n, w) : n;
    if (k === 1) {
      const [x, y, w, h] = g.cpu, r = add('<rect fill="none" stroke="var(--blue)" stroke-width="6" rx="18"/>').firstChild;
      await tween(600, t => { const e = 26 * t; for (const [n, q] of [['x', x - e], ['y', y - e], ['width', w + 2 * e], ['height', h + 2 * e], ['opacity', 1 - t]]) r.setAttribute(n, q); });
      await this.travel('cl', v.la, 'blue', 700);
    } else if (k === 2) {
      /* count complete pages, then the remaining bytes */
      for (let i = 0; i < v.p; i++) { const r = add(R(m.x - 8, m.y + i * m.rh - 2, m.lab + 4 * m.cw + 14, m.rh - 4, V('blue'), V('blue'), 3, 10, 'fill-opacity=".22"') + T(m.x + m.lab + 2 * m.cw, m.y + i * m.rh + m.rh * .62, i + 1, m.rh * .62, 'm fB')); await tween(260, t => r.setAttribute('opacity', t)); await wait(230); r.lastChild.remove(); }
      for (let c = 0; c < v.d; c++) { const r = add(R(m.x + m.lab + c * m.cw + 2, m.y + v.p * m.rh + 2, m.cw - 5, m.rh - 12, V('orange'), V('orange'), 4, 7, 'fill-opacity=".3"')); await tween(260, t => r.setAttribute('opacity', t)); }
      await wait(200);
      await Promise.all([this.travel('lp', b(v.p, 2), 'blue', 900), this.travel('ld', b(v.d, 2), 'orange', 1200)]);
    } else if (k === 3) await this.travel('pt', b(v.p, 2), 'blue');
    else if (k === 4) {
      const t = g.tb, r = add(R(t.x + 3, t.y + t.hh + 3, t.w - 6, t.rh - 6, V('purple'), V('purple'), 3, 7, 'fill-opacity=".22"'));
      for (let i = 1; i <= v.p; i++) { await wait(200); await tween(240, q => r.setAttribute('transform', `translate(0,${(i - 1 + q) * t.rh})`)); }
      await wait(250);
    } else if (k === 5) await this.travel('tf', b(v.f, 3), 'green');
    else if (k === 6) await this.travel('dp', b(v.d, 2), 'orange', 1600);
    else if (k === 7) { await this.travel('fp', b(v.f, 3), 'green', 900); this.paint(6.5); await wait(1100); }
    else if (k === 8) await this.travel('pm', v.pa, 'green', 1100);
  },
  text(k) {
    const v = this.val(), {la, p, d, f, base, pa} = v;
    const M = [
      [`Translate logical address ${la}`, 'The page size is S = 4 bytes. The process sees logical addresses 0 to 15. Physical memory has addresses 0 to 31.', ask('t0', 'Which parts of this translation are calculated, and which value is only looked up?')],
      [`The CPU generates logical address ${la}`, 'It is a position in the memory of the process. It does not say where the byte is stored in physical memory.', ask('t1', `How many complete pages come before address ${la}?`, [0, 1, 2, 3].map(i => [i, i === p ? `Correct. ${i * 4} bytes lie in complete pages before it.` : `Not quite. Count only the pages that end before address ${la}.`]))],
      [`The address separates into page ${p} and offset ${d}`, `${p} complete page${p === 1 ? '' : 's'} (${bytes(p * 4)}) ${p === 1 ? 'comes' : 'come'} before address ${la}. The byte is ${bytes(d)} from the start of page ${p}.`, ask('t2', 'Which value is needed to find the frame: the page number or the offset?', [['Page number', 'Correct. The page table has one entry per page.'], ['Offset', 'Not quite. The page table has one entry per page, not one per byte.']])],
      ['The page number goes to the page table', `The MMU uses p = ${p} as the index of the page table. The offset is not sent there.`, ask('t3', `Can the frame number be calculated from page number ${p}?`, [['Yes', `No arithmetic rule links pages 0, 1, 2, 3 with frames ${v.pt.join(', ')}. The value must be looked up.`], ['No', 'Correct. The operating system chose the frames, so the value must be looked up.']])],
      [`Entry ${p} of the page table is selected`, `The entry records where the operating system placed page ${p}.`, ask('t4', `In which frame is page ${p} stored?`, [...new Set([f, p, v.pt[(p + 1) % 4]])].sort((a, b) => a - b).map(i => [i, i === f ? `Correct. PageTable[${p}] = ${f}.` : `Not quite. Read the frame column in row ${p}.`]))],
      [`Frame number ${f} is retrieved`, `Page ${p} is stored in frame ${f}. This value is looked up, not calculated.`, ask('t5', 'What happens to the offset when a page is placed in a different frame?', [['It changes', 'It does not. A page is stored as one block in a frame of the same size, so each byte keeps its distance from the start.'], ['It stays the same', 'Correct. A page is stored as one block, so each byte keeps its distance from the start.']])],
      ['The offset bypasses the page table', `d = ${d} is copied without change, because a page and a frame have the same size.`, ask('t6', `The byte is in frame ${f} at offset ${d}. What is its physical address?`, [...new Set([pa, f + d, la, base])].sort((a, b) => a - b).map(i => [i, i === pa ? `Correct. ${f} × 4 + ${d} = ${pa}.` : i === base ? `${base} is the first byte of frame ${f}. Add the offset.` : i === la ? `${la} is the logical address. Use the frame number, not the page number.` : `Multiply the frame number by the frame size before adding the offset.`]))],
      [`Frame ${f} and offset ${d} form address ${pa}`, `Frame ${f} begins at frame base address ${f} × 4 = ${base}. Moving ${bytes(d)} into the frame gives ${pa}.`, ask('t7', `Which byte is stored at physical address ${pa}?`, [...new Set([v.ch, LETTERS[(la + 1) % 16], LETTERS[(la + 4) % 16]])].sort().map(x => [x, x === v.ch ? `Correct. It is the byte at logical address ${la}.` : `Not quite. Which byte does the process see at logical address ${la}?`]))],
      [`Physical address ${pa} contains byte ${v.ch}`, this.note || `It is the same byte that the process sees at logical address ${la}. One byte has two addresses.`, this.after(v)]
    ][k];
    say(M[0], M[1], M[2], k === 8);
    const sub = (i, a, b, c) => `<span class="sub ${c}" style="--i:${i}"><i>${a}</i><b>${b}</b></span>`, late = (i, t) => `<span class="late" style="--i:${i};display:inline-block">${t}</span>`;
    const more = t => this.steps ? `<div class="stp">${t.join('<br>')}</div>` : '', bits = t => this.bits ? `<div class="bin">binary ${t}</div>` : '';
    cards([
      card('Page number', 'calculated', k >= 2 && '<div class="gen"><span class="B">p</span> = ⌊<span class="B">LA</span> / S⌋</div>', k >= 2 && `<div class="wk">⌊${sub(0, 'LA', la, 'B')} / ${sub(1, 'S', 4, '')}⌋ ${late(2, `= <b class="B">${p}</b>`)}</div>`, k >= 2 && bits(`<b class="B">${bin(p, 2)}</b>`), k >= 2 && more([`${la} / 4 = ${la / 4}`, `⌊${la / 4}⌋ = ${p}`])),
      card('Offset', 'calculated', k >= 2 && '<div class="gen"><span class="O">d</span> = <span class="B">LA</span> − <span class="B">p</span> × S</div>', k >= 2 && `<div class="wk">${sub(0, 'LA', la, 'B')} − ${sub(1, 'p', p, 'B')} × ${sub(2, 'S', 4, '')} ${late(3, `= <b class="O">${d}</b>`)}</div>`, k >= 2 && bits(`<b class="O">${bin(d, 2)}</b>`), k >= 2 && more([`${la} − ${p * 4} = ${d}`, `${la} mod 4 = ${d}`])),
      card('Frame number', 'looked up', k >= 4 && '<div class="gen"><span class="G">f</span> = <span class="P">PageTable</span>[<span class="B">p</span>]</div>', k >= 4 && `<div class="wk"><span class="P">PageTable</span>[${sub(0, 'p', p, 'B')}]${k >= 5 ? ` ${late(1, `= <b class="G">${f}</b>`)}` : ''}</div>`, k >= 5 && bits(`<b class="G">${bin(f, 3)}</b>`), k >= 5 && more([`entry ${p} contains ${f}`, 'not calculated'])),
      card('Physical address', 'calculated', k >= 7 && '<div class="gen"><span class="G">PA</span> = <span class="G">f</span> × S + <span class="O">d</span></div>', k >= 7 && `<div class="wk">${sub(0, 'f', f, 'G')} × ${sub(1, 'S', 4, '')} + ${sub(2, 'd', d, 'O')} ${late(3, `= <b class="G">${pa}</b>`)}</div>`, k >= 7 && bits(`<b class="G">${bin(f, 3)}</b> <b class="O">${bin(d, 2)}</b>`), k >= 7 && more([`base ${f} × 4 = ${base}`, `${base} + ${d} = ${pa}`]))]);
  },
  /* the last question follows what the students have just done */
  after(v) {
    const {la, p} = v, W = [['f and PA', 'Correct. The table entry changed, so the physical address changed. p and d depend only on LA and S.'], ['p and d', 'Not quite. LA and S did not change, so p and d stay the same.'], ['All four', 'Not quite. p and d depend only on LA and S.']];
    if (this.moved === p) return ask('t8m', `Page ${p} is now in frame 7. Which values changed?`, W);
    const o = this.from;
    if (o !== null && Math.abs(o - la) === 1) { const u = calc(o), same = u.p === p; return ask('t8s', `Which values changed from address ${o} to ${la}?`, [['Only d and PA', same ? `Correct. Both addresses are in page ${p}.` : `Not quite. Addresses ${o} and ${la} are in different pages.`], ['p, d, f and PA', same ? `Not quite. Both addresses are in page ${p}, so p and f stay the same.` : `Correct. A page boundary was crossed: page ${u.p} to ${p}, frame ${u.f} to ${v.f}, PA ${u.pa} to ${v.pa}.`]]); }
    return la % 4 === 3 && la < 15 ? ask('t8b', `What changes from address ${la} to ${la + 1}? Predict, then press +.`) : ask('t8', `What changes if page ${p} moves to another frame? Predict, then move it.`);
  },
  tools() {
    const p = this.la >> 2;
    return `<span class="lab">Logical address</span><button type="button" data-d="-1" aria-label="Previous logical address" ${this.la === 0 ? 'disabled' : ''}>−</button><span class="num">${this.la}</span><button type="button" data-d="1" aria-label="Next logical address" ${this.la === 15 ? 'disabled' : ''}>+</button><button type="button" class="tog" data-bits aria-pressed="${this.bits}">Binary</button><button type="button" data-move>${this.moved === null ? `Move page ${p} to frame 7` : 'Restore page table'}</button><button type="button" class="tog" data-steps aria-pressed="${this.steps}">Calculation steps</button>`;
  },
  /* returns the step to show after a change */
  select(a, k) {
    const o = this.val(); this.from = o.la; this.la = a; const v = this.val(); this.note = '';
    ['t1', 't4', 't6', 't7', 't8m', 't8s'].forEach(q => delete picks[q]);
    if (k === 8 && Math.abs(a - o.la) === 1) this.note = v.p === o.p ? `From ${o.la} to ${a}, the page stays the same. Only the offset changes (${o.d} to ${v.d}), so the physical address also moves by one byte.`
      : `From ${o.la} to ${a}, a page boundary is crossed. The page number changes from ${o.p} to ${v.p}, the offset from ${o.d} to ${v.d}, and the physical address jumps from ${o.pa} to ${v.pa}.${this.bits ? ` In binary: ${bin(o.la, 4)} to ${bin(a, 4)}.` : ''}`;
    return k === 8 ? 8 : Math.min(k, 1);
  },
  move(k) {
    const o = this.val(); this.moved = this.moved === null ? o.p : null; const v = this.val();
    this.from = null; ['t4', 't6', 't8m', 't8s'].forEach(q => delete picks[q]);
    this.note = o.f === v.f ? '' : `Page ${v.p} moved from frame ${o.f} to frame ${v.f}. Its table entry and the physical address change (${o.pa} to ${v.pa}). The page number and the offset stay the same.`;
  }
};
/* the address and the page table are shared with every other screen */
for (const k of ['la', 'moved', 'bits']) Object.defineProperty(Translation, k, {get: () => X[k], set: v => { X[k] = v; if (k === 'la') X.phys = null; }});
