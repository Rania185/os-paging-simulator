/* Screen: motivation for paging.
   P and physical memory use the same byte width, so what does not fit is visible as real overhang. */
const HOLES = [[4, 4], [16, 12]], REG = [[0, 4, 'Process A'], [8, 8, 'Operating system'], [28, 4, 'Process B']];
const Motivation = {
  title: 'Motivation for paging', last: 8, ledger: true, size: 16, note: '',
  scene(k) { return k < 3 ? `Contiguous allocation places a process in one unbroken region. P needs ${this.size} bytes; 16 bytes are free.` : `Process P (${this.size} bytes) is divided into blocks of 4 bytes. The same 16 bytes of memory were free at the start.`; },
  guide: k => k < 3 ? 'Can P be loaded although the free memory is split?' : 'How does paging avoid the problem?',
  geo() {
    return compact()
      ? {vw: 760, vh: 800, cw: 44, ch: 70, x: 24, per: 16, py: 76, my: [400, 662], gap: 6, ty: 30, st: [[24, 184], [390, 184]], fs: 30, ad: 18, nm: 20, lab: 22, num: 52, tl: 21}
      : {vw: 1840, vh: 624, cw: 56, ch: 104, x: 24, per: 32, py: 84, my: [414], gap: 20, ty: 32, st: [[1110, 54], [1480, 54]], fs: 38, ad: 21, nm: 25, lab: 25, num: 76, tl: 27};
  },
  at(g, a) { return [g.x + (a % g.per) * g.cw, g.my[Math.floor(a / g.per)]]; },
  home(g, i, split) { return [g.x + i * (4 * g.cw + (split ? g.gap : 0)), g.py]; },
  page(g, i, split, over) { /* page i of P; over: first byte of P that does not fit */
    let s = '';
    for (let c = 0; c < 4; c++) {
      const b = i * 4 + c, x = c * g.cw, used = b < this.size, bad = b >= over;
      if (!used && !split) continue;
      s += `<g class="cell" data-b="${b}">${R(x + 1.5, 0, g.cw - 3, g.ch, !used ? 'url(#hatch)' : bad ? V('redT') : V('blue'), !used || bad ? V('red') : V('blue'), 2, 6)}${T(x + g.cw / 2, g.ch / 2 + g.fs * .36, used ? LETTERS[b] : '×', g.fs, 'm ' + (!used || bad ? 'fR' : 'w'))}</g>`;
    }
    return s;
  },
  paint(k, fresh) {
    const g = this.geo(), n = Math.max(0, Math.min(4, k - 3)), split = k >= 3, sz = this.size, hover = k === 1 || k === 2;
    let s = DEFS, pw = Math.ceil(sz) * g.cw;
    /* process P */
    s += T(g.x, g.ty, `Process P: ${bytes(sz)}`, g.lab + 2, 'bold', 'start');
    if (hover) s += R(g.x, g.py, pw, g.ch, 'none', V('slate'), 2, 8, 'stroke-dasharray="7 7"');
    if (split) for (let i = 0; i < 4; i++) {
      const [x, y] = this.home(g, i, true);
      s += T(x + 2 * g.cw, y - 12, 'Page ' + i, g.lab - 2, 'bold fB');
      if (i < n) s += R(x, y, 4 * g.cw, g.ch, 'none', V('slate'), 2, 8, 'stroke-dasharray="7 7"') + T(x + 2 * g.cw, y + g.ch / 2 + 9, 'in frame ' + PT0[i], g.lab - 1, 'fG bold');
    }
    /* the two numbers that explain the failure */
    const done = n === 4, free = 16 - 4 * n;
    [['Free memory in total', free, k >= 2 && !split ? `${free} ≥ ${sz}: enough` : 'bytes', 'yes'], ['Largest contiguous hole', [12, 8, 4, 4, 0][n], k >= 1 && !split ? `12 &lt; ${sz}: too small` : 'bytes', 'no']].forEach(([l, v, t, c], i) => {
      const [x, y] = g.st[i], big = String(v).length * g.num * .62 + 14, cmp = t !== 'bytes';
      s += T(x, y, l, g.lab, 'mu', 'start') + T(x, y + g.num * .98, v, g.num, 'm', 'start') + T(x + big, y + g.num * .95, t, g.lab, cmp ? 'bold ' + (c === 'yes' ? 'fG' : 'fR') : 'mu', 'start');
    });
    /* physical memory */
    s += T(g.x, g.my[0] - g.lab * 2.9, 'Physical memory', g.tl, 'bold', 'start') + T(g.x, g.my[0] - g.lab * 1.65, '32 bytes', g.tl, 'mu', 'start');
    for (const [a, len, name] of REG) {
      const [x, y] = this.at(g, a), os = a === 8;
      s += R(x + 1, y, len * g.cw - 2, g.ch, os ? '#5f6b8a' : V('slate'));
      for (let c = 1; c < len; c++) s += `<path d="M${x + c * g.cw} ${y + g.ch - 12}v12" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>`;
      s += T(x + len * g.cw / 2, y + g.ch / 2 + 8, name, g.nm, 'bold w');
    }
    HOLES.forEach(([a, len], h) => {
      const [x, y] = this.at(g, a), red = k === 1 || k === 2;
      s += R(x + 2, y + 1, len * g.cw - 4, g.ch - 2, '#fff', red ? V('red') : V('slate'), red ? 4 : 3, 8, 'stroke-dasharray="10 7"');
      for (let c = 1; c < len; c++) s += `<path d="M${x + c * g.cw} ${y + g.ch - 14}v10" stroke="${V('line')}" stroke-width="2"/>`;
      if (!split) s += T(x + len * g.cw / 2, y + g.ch / 2 + 8, 'free', g.nm, 'mu') + T(x + len * g.cw / 2, y + g.ch + g.ad + g.lab + 16, `Hole of ${len} bytes`, g.lab, 'bold ' + (red ? 'fR' : ''));
    });
    for (let a = 0; a < 32; a++) { const [x, y] = this.at(g, a); s += T(x + g.cw / 2, y + g.ch + g.ad + 6, a, g.ad, 'm mu'); }
    if (split) for (let f = 0; f < 8; f++) {
      const [x, y] = this.at(g, f * 4), pg = PT0.indexOf(f), filled = pg >= 0 && pg < n;
      s += T(x + 2 * g.cw, y - 10, 'Frame ' + f, g.lab - 3, pg >= 0 ? 'bold fG' : 'mu') + (pg >= 0 ? `<g data-f="${f}" ${fresh && k === 3 ? 'class="new"' : ''}>${R(x + 2, y + 1, 4 * g.cw - 4, g.ch - 2, filled ? V('greenT') : '#fff', V('green'), filled ? 4 : 3, 8, 'class="hot"' + (filled ? '' : ' stroke-dasharray="10 7"'))}${filled ? '' : T(x + 2 * g.cw, y + g.ch / 2 + 8, 'free', g.nm, 'fG')}</g>` : `<rect data-f="${f}" x="${x}" y="${y}" width="${4 * g.cw}" height="${g.ch}" fill="transparent"/>`);
      if (filled) s += `<g transform="translate(${x},${y})" style="pointer-events:none">${this.page(g, pg, true, 99)}</g>` + T(x + 2 * g.cw, y + g.ch + g.ad + g.lab + 16, 'Page ' + pg, g.lab, 'bold fB') + (done && fresh && k === 7 ? `<g class="new">${R(x - 4, y - 5, 4 * g.cw + 8, g.ch + 10, 'none', V('green'), 5, 11)}</g>` : done ? R(x - 4, y - 5, 4 * g.cw + 8, g.ch + 10, 'none', V('green'), 5, 11) : '');
    }
    /* P itself, or the pages not yet placed */
    const [hx, hy] = hover ? [this.at(g, 16)[0], this.at(g, 16)[1] - g.ch - 16] : [0, 0];
    s += '<g id="P">';
    for (let i = n; i < 4; i++) {
      const [x, y] = this.home(g, i, split);
      s += `<g id="pg${i}" class="${split || hover ? 'shadow' : ''}" transform="translate(${hover ? hx + i * 4 * g.cw : x},${hover ? hy : y})">${this.page(g, i, split, hover ? 12 : 99)}</g>`;
    }
    s += '</g>';
    if (hover) s += this.fit(g, hx, hy, 12);
    view(g.vw, g.vh); svg.innerHTML = s;
    svg.setAttribute('aria-label', `Physical memory of 32 bytes: process A, hole of 4 bytes, operating system, hole of 12 bytes, process B. ${n ? n + ' of 4 pages of process P are placed in frames ' + PT0.slice(0, n).join(', ') + '.' : hover ? 'Process P is held above the 12-byte hole and ' + (sz - 12) + ' bytes do not fit.' : 'Process P is not loaded.'}`);
  },
  fit(g, x, y, len) { /* labels above P while it is held over a hole */
    const over = this.size - len, b = (x0, w, t, c) => `<path d="M${x0 + 4} ${y - 8}v-7h${w - 8}v7" fill="none" stroke="${V(c)}" stroke-width="3"/>` + T(x0 + w / 2, y - 24, t, g.lab, 'bold ' + (c === 'red' ? 'fR' : 'fB'));
    return b(x, len * g.cw, `${len} fit`, 'blue') + b(x + len * g.cw, over * g.cw, over > 3 ? `${over} do not fit` : `${over} do not`, 'red');
  },
  async play(k) {
    const g = this.geo(), move = (el, a, b, ms, lift = 0) => tween(ms, t => el.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * t},${a[1] + (b[1] - a[1]) * t - lift * Math.sin(Math.PI * t)})`));
    if (k === 1) {
      const els = [0, 1, 2, 3].map(i => $('pg' + i)), from = els.map((_, i) => this.home(g, i, false)); let pos = from;
      els.forEach(e => e.classList.add('shadow'));
      for (const [a, len] of HOLES) {
        const [x, y] = this.at(g, a), hy = y - g.ch - 16, to = els.map((_, i) => [x + i * 4 * g.cw, hy]);
        await Promise.all(els.map((e, i) => move(e, pos[i], to[i], 1000)));
        const lab = add(this.fit(g, x, hy, len));
        els.forEach((e, i) => { e.innerHTML = this.page(g, i, false, len); });
        /* pushes down towards the hole, is stopped by the occupied neighbour, and returns */
        for (const d of [13, 0, 10, 0]) await tween(130, t => $('P').setAttribute('transform', `translate(0,${(d || 13) * (d ? t : 1 - t)})`), t => t);
        await wait(1100); lab.remove();
        els.forEach((e, i) => { e.innerHTML = this.page(g, i, false, 99); }); pos = to;
      }
    } else if (k === 3) {
      const over = svg.querySelectorAll('#P>g'), hv = this.at(g, 16);
      svg.innerHTML += '';
      const els = [0, 1, 2, 3].map(i => $('pg' + i));
      els.forEach((e, i) => { e.innerHTML = this.page(g, i, false, 99); });
      [...svg.children].slice([...svg.children].indexOf($('P')) + 1).forEach(e => e.remove());
      const a = els.map((_, i) => [hv[0] + i * 4 * g.cw, hv[1] - g.ch - 16]), b = els.map((_, i) => this.home(g, i, false));
      await Promise.all(els.map((e, i) => move(e, a[i], b[i], 800)));
      const cut = add([1, 2, 3].map(i => `<path d="M${g.x + i * 4 * g.cw} ${g.py - 12}v${g.ch + 24}" stroke="${V('ink')}" stroke-width="4" stroke-dasharray="${g.ch + 24}"/>`).join(''));
      await tween(500, t => cut.querySelectorAll('path').forEach(p => p.setAttribute('stroke-dashoffset', (1 - t) * (g.ch + 24))));
      await wait(200); cut.remove();
      await Promise.all(els.map((e, i) => move(e, b[i], this.home(g, i, true), 600)));
    } else if (k >= 4 && k <= 7) {
      const i = k - 4, f = PT0[i], [x, y] = this.at(g, f * 4), el = $('pg' + i);
      $('P').appendChild(el);
      const ring = add(R(x - 4, y - 5, 4 * g.cw + 8, g.ch + 10, 'none', V('green'), 6, 11));
      svg.appendChild($('P')); $('P').style.pointerEvents = 'none';
      await tween(350, t => ring.setAttribute('opacity', t));
      await move(el, this.home(g, i, true), [x, y], 1000, 14);
    }
  },
  text(k) {
    const sz = this.size, n = k - 3, any = 'Every free frame has the same size, so any of them can hold any page.';
    if (k === 0) say('Is there room for process P?', 'Contiguous allocation places a process in one unbroken region of memory. Physical memory has 32 bytes, of which 16 are free.', ask('m0', `Can the ${sz}-byte process P be loaded into one contiguous region?`, [['Yes', 'Test your prediction: try contiguous allocation.'], ['No', 'Test your prediction: try contiguous allocation.']]));
    if (k === 1) say('Contiguous allocation fails', `${pred('m0', 1)}P needs one hole of at least ${bytes(sz)}. The largest hole has 12 bytes, so ${sz - 12} bytes would overlap memory that belongs to process B.`, ask('m1', `16 bytes are free and process P needs ${sz}. Why can P still not be loaded?`, [['Too little free memory', `Not the reason. 16 bytes are free in total, which is enough for ${sz}. Look at where they are.`], ['Free memory is split', 'Correct. The free bytes are in two separate holes, and neither is large enough.']]));
    if (k === 2) say('External fragmentation', 'External fragmentation occurs when sufficient total free memory exists, but it is divided into separate holes that cannot satisfy a contiguous allocation request.', ask('m2', 'What would change if process P did not have to stay in one piece?'));
    if (k === 3) say('P is divided into 4-byte blocks', 'Each block of the process is called a page. Memory is divided into blocks of the same size, called frames.', ask('m3', 'Which free frame could hold page 0 of process P? Select one in physical memory.', null, this.note));
    if (n >= 1 && n <= 3) say(`Page ${n - 1} is placed in frame ${PT0[n - 1]}`, `It occupies physical addresses ${PT0[n - 1] * 4} to ${PT0[n - 1] * 4 + 3}. ${any}`, ask('m' + k, `Which free frame could hold page ${n} of process P? Select one in physical memory.`, null, this.note));
    if (k === 7) say('Allocation succeeds', sz === 16 ? 'All 16 bytes of P are loaded. The pages are in frames 5, 6, 4 and 1 and do not need to be adjacent.' : `P is loaded in frames 5, 6, 4 and 1. Page 3 contains only 2 bytes (M, N). The 2 bytes marked × are allocated but unused: <b>internal fragmentation</b>.`, ask('m7', 'Was more memory free in this second attempt than in the first one?', [['Yes', 'No. The same 16 bytes were free in both attempts. Only the placement rule changed.'], ['No', 'Correct. The same 16 bytes were free. Only the placement rule changed.']]), true);
    if (k === 8) say('Why paging works', 'Paging divides a process into fixed-size blocks and places each block in any free location. The process no longer needs one contiguous region, so external fragmentation is avoided.', null, true);
    /* results appear only after the attempt; the requirement follows one step later */
    const res = (h, done, more, req, r, ok) => done ? `<h3>${h}</h3><p class="res ${ok ? 'yes' : 'no'}">${r}</p>${more ? `<p>${req}</p>` : ''}` : '';
    cards([res('Contiguous allocation', k >= 1, k >= 2, `Requires one hole of at least ${bytes(sz)}. The largest has 12.`, 'Allocation failed', false),
      res('Allocation in 4-byte blocks', k >= 7, k >= 8, `Requires ⌈${sz} / 4⌉ = 4 free blocks, in any location.`, 'Allocation succeeded', true)]);
  },
  tools() { return `<span class="lab">Process size</span><span class="seg">${[16, 14].map(v => `<button type="button" data-size="${v}" aria-pressed="${v === this.size}">${v} bytes</button>`).join('')}</span><button type="button" data-go="1">Try contiguous allocation</button><button type="button" data-go="3">Allocate in 4-byte blocks</button>`; },
  pick(f, k) {
    if (k < 3 || k > 6) return;
    const n = k - 3, pg = PT0.indexOf(f), next = PT0[n];
    this.note = OTHERS.includes(f) || f === 7 ? `Frame ${f} is occupied by ${f === 0 ? 'process A' : f === 7 ? 'process B' : 'the operating system'}. Choose a free frame.` : pg < n ? `Frame ${f} already holds page ${pg}. Choose a free frame.`
      : `Yes, frame ${f} could hold page ${n}. ${n < 3 ? 'So could every other free frame, because all have the same size.' : 'It is the last free frame.'}${f === next ? '' : ` In this example, the operating system uses frame ${next}.`}`;
    this.text(k);
  }
};
