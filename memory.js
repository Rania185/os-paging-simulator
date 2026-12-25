/* Screens on memory organisation: pages and frames, counting, free frames, two memories, memory access, the problem. */

/* ---------- one page dropped into blocks of 2, 8 and 4 bytes ---------- */
const PagesFrames = Screen({
  title: 'Pages and frames',
  scene: () => 'A block of 4 bytes of the process must be stored in one block of physical memory.',
  guide: k => k < 4 ? 'Which block size fits every block of the process exactly?' : 'What are the blocks of logical memory and of physical memory called?',
  last: 7,
  geo: () => compact() ? {vw: 760, vh: 800, cw: 40, h: 66, x: 36, y: 72, gap: 14, f: 20, b: {2: [60, 290], 8: [60, 470], 4: [60, 650]}, res: false}
    : {vw: 1840, vh: 640, cw: 76, h: 104, x: 281, y: 78, gap: 20, f: 25, b: {2: [40, 322], 8: [560, 322], 4: [1400, 322]}, res: true},
  home(g) { return [g.x + 2 * (4 * g.cw + g.gap), g.y]; },
  paint(k, fresh) {
    K = k; FRESH = fresh;
    const g = this.geo(), pg = 'IJKL', W4 = 4 * g.cw;
    let s = '';
    for (let i = 0; i < 4; i++) {
      const x = g.x + i * (W4 + g.gap), me = i === 2;
      s += T(x + W4 / 2, g.y - 16, k >= 4 ? 'Page ' + i : `Block ${i}`, g.f, me || k >= 4 ? 'bold fB' : 'mu');
      for (let c = 0; c < 4; c++) s += cell(x + c * g.cw, g.y, g.cw, g.h, null, LETTERS[i * 4 + c], me ? 'blue' : 'pg');
    }
    s += T(g.x, g.y - (compact() ? 46 : 50), 'Logical memory of the process', g.f, 'bold', 'start');
    for (const [z, at, msg, c] of [[2, 1, 'Too small: K and L do not fit', 'red'], [8, 2, 'Fits, but 4 bytes are wasted each time', 'red'], [4, 3, 'Fits exactly, nothing left over', 'green']]) {
      const [x, y] = g.b[z], on = k >= at, fit = z === 4;
      s += T(x, y - 18, z === 4 && k >= 4 ? 'Frame: block of 4 bytes' : `Memory block of ${z} bytes`, g.f, 'bold' + (fit && k >= 4 ? ' fG' : ''), 'start');
      for (let i = 0; i < z; i++) s += cell(x + i * g.cw, y, g.cw, g.h, null, on ? pg[i] || '×' : '', on ? (i > 3 ? 'bad' : 'blue') : 'free');
      if (on && z === 2) for (let i = 2; i < 4; i++) s += cell(x + i * g.cw, y, g.cw, g.h, null, pg[i], 'over');
      if (on && fit) s += from(at, R(x - 6, y - 7, W4 + 12, g.h + 14, 'none', V('green'), 5, 12));
      s += from(at, T(x, y + g.h + g.f + 20, msg, g.f, 'bold ' + (c === 'red' ? 'fR' : 'fG'), 'start'));
    }
    if (k >= 5) { const [x, y] = g.b[4], hx = this.home(g)[0]; s += from(5, compact() ? brace(hx, hx + W4, g.y + g.h + 14, 'S = 4 bytes', 'blue', g.f, false) : brace(hx, hx + W4, g.y + g.h + 14, 'page size S = 4 bytes', 'blue', g.f, false) + brace(x, x + W4, y + g.h + 68, 'frame size S = 4 bytes', 'green', g.f, false)); }
    finish(g.vw, g.vh, s, 'A 4-byte block of the process is compared with memory blocks of 2, 8 and 4 bytes. Only the 4-byte block fits exactly.');
  },
  async play(k) {
    const z = {1: 2, 2: 8, 3: 4}[k]; if (!z) return;
    const g = this.geo(), html = [...'IJKL'].map((c, i) => cell(i * g.cw, 0, g.cw, g.h, null, c, 'blue')).join('');
    await fly(html, this.home(g), g.b[z], 1100); await wait(150);
  },
  text(k) {
    const Q = ask('pf0', 'Which memory-block size lets every 4-byte block of the process fit exactly?', [[ '2 bytes', 'Test it with Next step.'], ['4 bytes', 'Test it with Next step.'], ['8 bytes', 'Test it with Next step.']]);
    say(...[
      ['Which block size fits?', 'A block of 4 bytes of the process must be stored in one block of physical memory.', Q],
      ['A 2-byte block is too small', 'K and L do not fit into the memory block.', ask('pf1', 'Would a memory block of 8 bytes be a better choice than one of 2 bytes?', [['Yes', 'The page fits. Watch how many bytes are left over.'], ['No', 'The page does fit. Watch how many bytes are left over.']])],
      ['An 8-byte block wastes 4 bytes', 'The page fits, but the bytes marked × are wasted each time.', ask('pf2', 'How must the memory block compare with the process block so that no byte is wasted?', [['They are equal', 'Correct. Test it with the 4-byte block.'], ['Memory block larger', 'Then bytes are wasted, as here.'], ['Memory block smaller', 'Then the page does not fit.']])],
      ['A 4-byte block fits exactly', pred('pf0', 1) + 'Any block of the process now fits any block of memory.'],
      ['Page and frame', '<b class="B">Page:</b> a fixed-size block of logical memory, the memory seen by the process.<br><b class="G">Frame:</b> a fixed-size block of physical memory.'],
      ['Page size equals frame size', 'S denotes this common size in bytes. It is a power of 2 that depends on the architecture and operating system: 4 KiB is common, and the slides give 512 bytes to 16 MB. Some processors also support 1 GB pages. S = 4 bytes is chosen here for teaching.'],
      ['Equal sizes make every free frame suitable for every page', 'A page is the content to be stored; a frame is the place where it is stored.', null, true],
      ['Check your understanding', '', ask('pf7', 'Can one page be split between two frames?', [['Yes', 'No. In this model, each page in memory occupies exactly one frame.'], ['No', 'Correct. In this model, each page in memory occupies exactly one frame.']])]][k]);
    cards([]);
  }
});

/* ---------- both memories are cut into groups of S bytes ---------- */
const Counting = Screen({
  title: 'Counting pages and frames',
  scene: k => k === 5 ? 'Logical memory: 16 bytes. Physical memory: 32 bytes. Page size now: 4 bytes.' : `Logical address space: 16 bytes. Physical memory: 32 bytes. Page size: S = ${Counting.size(k)} bytes.`,
  guide: () => 'How many pages and how many frames are there?',
  last: 6, s: 4,
  size(k) { return k === 5 ? 4 : k === 6 ? 8 : this.s; },
  example: k => k >= 5 ? {s: 1} : null,
  geo: () => compact() ? {vw: 760, vh: 640, cw: 42, h: 62, x: 20, gap: 8, per: 16, ly: 60, py: [240, 380], f: 20} : {vw: 1840, vh: 600, cw: 52, h: 104, x: 30, gap: 15, per: 32, ly: 60, py: [292], f: 26},
  strip(g, n, ys, z, t, txt, look, name, num, fr) { /* t: how far the groups have moved apart */
    let s = '';
    for (let a = 0; a < n; a++) {
      const r = Math.floor(a / g.per), c = a % g.per, x = g.x + c * g.cw + t * Math.floor(c / z) * g.gap * z / 4, y = ys[r];
      s += cell(x, y, g.cw, g.h, a, txt(a), t > 0 ? look : '');
      if (t === 1 && a % z === 0) s += `<g class="${fr ? 'new' : ''}">` + brace(x, x + z * g.cw, y + g.h + 10, num ? name + ' ' + a / z : String(a / z + 1), look === 'pg' ? 'blue' : 'green', g.f - 1, false) + '</g>';
    }
    return s;
  },
  draw(k, fresh, tl, tp) {
    const g = this.geo(), z = this.size(k);
    finish(g.vw, g.vh, T(g.x, g.ly - 24, 'Logical memory: 16 bytes, seen by the process', g.f + 1, 'bold', 'start') + this.strip(g, 16, [g.ly], z, tl, a => LETTERS[a], 'pg', 'Page', k >= 4, fresh && (k === 1 || k === 4))
      + T(g.x, g.py[0] - 24, 'Physical memory: 32 bytes, no pages placed yet', g.f + 1, 'bold', 'start') + this.strip(g, 32, g.py, z, tp, () => '', 'fr', 'Frame', k >= 4, fresh && (k === 2 || k === 4)),
      `Logical memory of 16 bytes${tl ? ` divided into ${16 / z} pages` : ''}. Physical memory of 32 bytes${tp ? ` divided into ${32 / z} frames` : ''}.`);
  },
  paint(k, fresh) { this.draw(k, fresh, k >= 1 ? 1 : 0, k >= 2 ? 1 : 0); },
  async play(k) {
    if (k === 1) await tween(900, t => this.draw(1, false, t * .999, 0));
    if (k === 2) await tween(900, t => this.draw(2, false, 1, t * .999));
    if (k === 6) { await tween(500, t => this.draw(5, false, (1 - t) * .999, (1 - t) * .999)); await tween(700, t => this.draw(6, false, t * .999, t * .999)); }
  },
  text(k) {
    const z = k >= 5 ? 4 : this.s, z2 = 8, a = 16 / z, b = 32 / z;
    say(...[
      ['How many pages, how many frames?', `Logical address space: 16 bytes. Physical memory: 32 bytes. Page size: S = ${z} bytes.`, ask('c0', 'How many pages and how many frames do the two memories contain?', [[`${a} and ${b}`, 'Correct. Check it by cutting both memories into groups.'], [`${b} and ${a}`, 'These are exchanged. Logical memory gives pages.'], ['16 and 32', 'These are numbers of bytes, not of groups.']])],
      [`16 bytes form ${a} groups of ${z} bytes`, `Logical memory is divided into blocks of ${z} bytes, called pages. How many times does ${z} fit into 16?`, ask('c1', 'How many frames will the 32 bytes of physical memory give?', [a, b, 32].filter((v, i, l) => l.indexOf(v) === i).map(v => [v, v === b ? `Correct. ${z} fits into 32 exactly ${b} times.` : `Not quite. Count how many times ${z} fits into 32.`]))],
      [`32 bytes form ${b} groups of ${z} bytes`, `Physical memory is divided into blocks of ${z} bytes, called frames. How many times does ${z} fit into 32?`, ask('c2', `Which operation counts how many ${z}-byte groups fit into a memory?`, [['Division', 'Correct. The size is divided by S.'], ['Multiplication', 'Multiplication gives the total size from the number of groups.']])],
      ['Division counts groups of S bytes', 'The logical size gives pages; the physical size gives frames. The two sizes are independent.'],
      ['Numbering starts at 0', `${a} pages are numbered 0 to ${a - 1}, and ${b} frames are numbered 0 to ${b - 1}. A count and the largest number differ by 1.`, null, true],
      ['Check your understanding', '', ask('c5', 'What happens to the number of pages and frames if we double the page size from 4 bytes to 8 bytes?', [['Halved', 'Correct. 16 / 8 = 2 pages and 32 / 8 = 4 frames.'], ['Doubled', 'Not quite. Larger groups mean fewer groups.'], ['Unchanged', 'Not quite. The memories keep their size, but the groups are larger.']])],
      ['Both numbers are halved', 'S = 4 bytes: 4 pages and 8 frames. S = 8 bytes: 2 pages and 4 frames. Larger pages give fewer of them.', null, true]][k]);
    cards([
      card('Pages', '', k >= 1 && wk(k < 3 ? `16 bytes = ${col('B', a)} groups of ${z} bytes` : `16 ÷ ${z} = ${col('B', a)} pages`), k >= 6 && wk(`16 ÷ 8 = ${col('B', 2)} pages`)),
      card('Frames', '', k >= 2 && wk(k < 3 ? `32 bytes = ${col('G', b)} groups of ${z} bytes` : `32 ÷ ${z} = ${col('G', b)} frames`), k >= 6 && wk(`32 ÷ 8 = ${col('G', 4)} frames`)),
      card('General formulas', 'for any memory size', k >= 3 && `<div class="gen sm">pages = <span class="fr"><i>logical address space size</i><i>S</i></span></div>`, k >= 3 && `<div class="gen sm">frames = <span class="fr"><i>physical memory size</i><i>S</i></span></div>`)], k === 6 ? 0 : undefined);
  },
  tools() { return seg('Page size S', 's', [2, 4, 8], this.size(AK), ' bytes'); },
  set(key, v) { this.s = v; delete picks.c1; delete picks.c5; }
});

/* ---------- free-frame list, page table and physical memory ---------- */
const FreeFrames = Screen({
  title: 'Free frames and the page table',
  scene: k => k === 7 ? 'The process has terminated. Its four frames return to the free-frame list.' : k === 8 ? 'The same process is loaded again. Frame 7 is now at the head of the free-frame list.' : 'Pages 0 to 3 of a process must be loaded. Frame 0 belongs to another process. Frames 2 and 3 are reserved by the operating system.',
  guide: () => 'Which frame does each page receive, and where is this recorded?',
  last: 8,
  geo: () => compact() ? {vw: 760, vh: 860, f: 19, inc: {x: 20, y: 48, lab: 72, cw: 44, rh: 58}, li: {x: 356, y: 48, w: 92, h: 46, gap: 12}, tb: {x: 500, y: 56, w: 220, hh: 38, rh: 48, f: 19}, pm: {x: 20, y: 440, lab: 84, cw: 64, rh: 74, cols: 2, step: 372, f: 18}, pt: [20, 416]}
    : {vw: 1840, vh: 660, f: 24, inc: {x: 24, y: 62, lab: 92, cw: 66, rh: 96}, li: {x: 500, y: 62, w: 140, h: 72, gap: 24}, tb: {x: 780, y: 62, w: 240, hh: 48, rh: 76, f: 24}, pm: {x: 1220, y: 52, lab: 112, cw: 96, rh: 75, cols: 1, step: 0, f: 23}, pt: [1220, 32]},
  state(k) {
    const n = Math.min(4, k), free = [5, 6, 4, 1, 7], st = {pt: [null, null, null, null], n, done: k >= 7, ret: []};
    if (k < 7) { for (let i = 0; i < n; i++) st.pt[i] = free[i]; st.free = free.slice(n); }
    else if (k === 7) { st.free = [7, 5, 6, 4, 1]; st.ret = [5, 6, 4, 1]; }
    else { st.pt = [7, 5, 6, 4]; st.free = [1]; st.ret = [1]; }
    return st;
  },
  liAt: (g, i) => [g.li.x, g.li.y + i * (g.li.h + g.li.gap)],
  paint(k, fresh) {
    K = k; FRESH = fresh;
    const g = this.geo(), st = this.state(k), I = g.inc, now = k >= 1 && k <= 4 ? k - 1 : -1;
    let s = T(I.x, 32, 'Incoming pages', g.f, 'bold', 'start') + T(g.li.x, 32, 'Free frames', g.f, 'bold', 'start') + T(g.pt[0], g.pt[1], 'Physical memory', g.f, 'bold', 'start');
    for (let i = 0; i < 4; i++) {
      const y = I.y + i * I.rh, loaded = st.pt[i] !== null;
      s += T(I.x, y + I.rh * .42, 'Page ' + i, g.f - 1, loaded ? 'mu' : 'bold fB', 'start');
      if (loaded) s += R(I.x + I.lab + 2, y, 4 * I.cw - 4, I.rh - (compact() ? 12 : 26), 'none', V('slate'), 2, 8, 'stroke-dasharray="7 6"');
      else for (let c = 0; c < 4; c++) s += cell(I.x + I.lab + c * I.cw, y, I.cw, I.rh - (compact() ? 12 : 26), null, LETTERS[i * 4 + c], k === 7 ? 'pg' : 'blue');
      if (loaded) s += T(I.x + I.lab + 2 * I.cw, y + I.rh * .42, 'in frame ' + st.pt[i], g.f - 2, 'bold fG');
    }
    st.free.forEach((f, i) => {
      const [x, y] = this.liAt(g, i), h = i === 0, back = st.ret.includes(f);
      s += (k === 7 && fresh && back ? '<g class="new">' : '<g>') + R(x, y, g.li.w, g.li.h, h ? V('greenT') : '#fff', h ? V('green') : V('slate'), h ? 4 : 2, 10) + T(x + g.li.w * (compact() ? .5 : .28), y + g.li.h / 2 + 12, f, 32, 'm ' + (h ? 'fG' : '')) + (compact() ? '' : T(x + g.li.w * .68, y + g.li.h / 2 + 7, h ? 'head' : back ? 'back' : '', 20, h ? 'bold fG' : 'mu')) + '</g>';
      if (i) s += `<path d="M${x + g.li.w / 2} ${y - g.li.gap + 3}v${g.li.gap - 7}" stroke="${V('slate')}" stroke-width="3"/>`;
    });
    s += ptab(g.tb, {pt: st.pt, sel: now});
    s += pm(g.pm, {pt: st.pt, row: f => f === st.pt[now] ? 'cur' : k === 5 && st.pt.includes(f) ? 'full' : '', look: a => { const f = a >> 2; return st.pt.includes(f) ? (f === st.pt[now] ? 'blue' : 'pg') : k === 7 && st.ret.includes(f) ? 'base' : ''; }});
    finish(g.vw, g.vh, s, `Free-frame list: ${st.free.join(', ')}. Page table: ${st.pt.map((f, i) => `${i} to ${f === null ? 'none' : f}`).join(', ')}.`);
  },
  async load(i, f, g) { /* page i to frame f, and the number f to the table */
    const I = g.inc, [x, y] = pmAt(g.pm, f * 4), h = g.pm.rh - 11, src = [I.x + I.lab, I.y + i * I.rh], [lx, ly] = this.liAt(g, 0), k = tokenSize();
    const pg = fly([0, 1, 2, 3].map(c => cell(c * g.pm.cw, 0, g.pm.cw, h, null, LETTERS[i * 4 + c], 'blue')).join(''), src, [x, y], 1100, 20);
    await Promise.all([pg, fly(tokenG(f, 'green', k), [lx + g.li.w / 2, ly + g.li.h / 2], [g.tb.x + g.tb.w * .73, ptY(g.tb, i)], 1100)]);
  },
  async play(k) {
    const g = this.geo(), o = tokenSize();
    if (k >= 1 && k <= 4) await this.load(k - 1, [5, 6, 4, 1][k - 1], g);
    if (k === 7) for (let i = 0; i < 4; i++) { const [x, y] = this.liAt(g, i + 1); await fly(tokenG([5, 6, 4, 1][i], 'green', o), [g.tb.x + g.tb.w * .73, ptY(g.tb, i)], [x + g.li.w / 2, y + g.li.h / 2], 550); }
    if (k === 8) await Promise.all([7, 5, 6, 4].map((f, i) => tween(1 + i * 350, () => {}).then(() => this.load(i, f, g))));
  },
  tools() { const k = pos[cur]; return `<button type="button" data-seq="0,4">${k >= 4 ? 'Replay loading' : 'Load all pages'}</button>` + (k >= 4 ? '<button type="button" data-go="7">Terminate process</button>' : '') + (k >= 7 ? '<button type="button" data-go="8">Load again</button>' : ''); },
  text(k) {
    const F = [5, 6, 4, 1], i = k - 1;
    if (k === 0) say('Where will the four pages go?', 'Pages 0 to 3 must be loaded. Process B has terminated, so frame 7 is free as well. The page table is empty.', ask('f0', 'The free frame at the head of the list is used first. Which frame will page 0 receive?', [1, 4, 5].map(f => [f, f === 5 ? 'Correct. Frame 5 is at the head of the list.' : `Not quite. Frame ${f} is free, but it is not at the head of the list.`])));
    else if (k <= 4) say(`Page ${i} receives frame ${F[i]}`, `Frame ${F[i]} is taken from the head of the list. The operating system records ${i} → ${F[i]} in the page table: the page number is the index, and the entry contains the frame number.${k === 4 ? ' All pages are loaded. Free frame remaining: 7.' : ''}`, k < 4 ? ask('f' + k, `Which frame will be allocated to page ${k}?`, [6, 4, 1, 7].map(f => [f, f === F[k] ? `Correct. Frame ${f} is now at the head of the list.` : `Not quite. Look at the head of the free-frame list.`])) : ask('f4', 'Must the four pages occupy neighbouring frames?', [['Yes', 'No. The page table records the location of each page separately, so any free frames can be used.'], ['No', 'Correct. The page table records the location of each page separately, so any free frames can be used.']]));
    else say(...{5: ['Loading N pages requires N free frames', 'They can be in any positions. Here the operating system allocates from the head of the list; the list does not have to be sorted, and policies differ. In this model all pages are loaded; a real system may load a page only when it is needed.<span class="srcnote">This example is adapted from Chapter 9, slide 27. A different frame allocation is used to support the subsequent simulations.</span>', null, true],
      6: ['Check your understanding', '', ask('f6', 'Suppose that only three frames are free. Can all four pages of a process be loaded?', [['Yes', 'No. Four pages need four free frames, in any positions.'], ['No', 'Correct. Four pages need four free frames, in any positions.']])],
      7: ['The process terminates', 'Frames 5, 6, 4 and 1 are appended to the end of the free-frame list. The page table is discarded.', ask('f7', 'The process is loaded again. Will it receive the same frames as before?', [['Yes', 'Not here. The released frames are at the end of the list, so frame 7 is used first.'], ['No', 'Correct. The released frames are at the end of the list, so frame 7 is used first.']])],
      8: ['The new mapping differs from the original one', 'Pages 0 to 3 now use frames 7, 5, 6 and 4. The process still sees the same logical addresses. The other screens use the original page table.', null, true]}[k]);
    cards([]);
  }
});

/* ---------- one byte in both memories ---------- */
const TwoMemories = Screen({
  title: 'Logical versus physical memory',
  scene: () => `A process sees byte ${calc().ch} at logical address ${X.la}.`,
  guide: () => `At which physical address is byte ${calc().ch} stored?`,
  last: 5,
  geo: () => compact() ? {vw: 760, vh: 920, f: 20, lm: {x: 20, y: 56, lab: 78, cw: 58, rh: 74, f: 19}, tb: {x: 530, y: 86, w: 200, hh: 38, rh: 52, f: 19}, pm: {x: 20, y: 500, lab: 84, cw: 64, rh: 74, cols: 2, step: 372, f: 18}, pt: [20, 476], lt: [20, 32]}
    : {vw: 1840, vh: 660, f: 25, lm: {x: 40, y: 78, lab: 100, cw: 98, rh: 124, f: 25}, tb: {x: 770, y: 126, w: 240, hh: 50, rh: 76, f: 25}, pm: {x: 1290, y: 52, lab: 112, cw: 96, rh: 75, cols: 1, step: 0, f: 23}, pt: [1290, 32], lt: [40, 48]},
  paths(g, v) {
    const [bx, by] = lmAt(g.lm, v.p * 4 + 3), ry = ptY(g.tb, v.p), [px, py] = pmAt(g.pm, v.f * 4), ly = by + (g.lm.rh - 14) / 2, my = py + (g.pm.rh - 11) / 2;
    if (compact()) { const l = px - g.pm.lab - 8; return {a: `M${bx + g.lm.cw + 8} ${ly}H${(bx + g.lm.cw + g.tb.x) / 2 + 6}V${ry}H${g.tb.x - 6}`, b: `M${g.tb.x + g.tb.w / 2} ${g.tb.y + g.tb.hh + 4 * g.tb.rh + 4}V${g.pm.y - 46}H${v.f < 4 ? l + 390 - 28 : l - 12}V${my}H${v.f < 4 ? l + 4 * g.pm.cw + g.pm.lab + 14 : l}`}; }
    return {a: `M${bx + g.lm.cw + 8} ${ly}H690V${ry}H${g.tb.x - 6}`, b: `M${g.tb.x + g.tb.w} ${ry}H1150V${my}H${px - g.pm.lab - 12}`};
  },
  paint(k, fresh) {
    K = k; FRESH = fresh;
    const g = this.geo(), v = calc(), w = this.paths(g, v), all = k >= 4;
    let s = T(g.lt[0], g.lt[1], 'Logical memory (process)', g.f, 'bold', 'start') + T(g.pt[0], g.pt[1], 'Physical memory', g.f, 'bold', 'start');
    if (all && !compact()) for (let i = 0; i < 4; i++) if (i !== v.p) { const u = calc(i * 4), q = this.paths(g, u); s += from(4, `<path d="${q.a}" class="wire" style="stroke:#8fb0ea"/><path d="${q.b}" class="wire" style="stroke:#7fbf9f"/>`); }
    const hide = h => k >= 1 ? h : h.replace('class="wire"', 'fill="none"'); /* no path before the prediction */
    s += hide(wire('a', w.a, 'blue', k >= 1)) + hide(wire('b', w.b, 'green', k >= 1));
    s += lm(g.lm, {row: i => k >= 1 && i === v.p ? 'cur' : '', look: a => a === v.la ? 'sel' : all ? 'pg' : ''}) + ptab(g.tb, {pt: v.pt, sel: k >= 1 ? v.p : -1}) + pm(g.pm, {pt: v.pt, row: f => k >= 1 && f === v.f ? 'cur' : '', look: a => k >= 1 && a === v.pa ? 'pa' : all && v.pt.includes(a >> 2) ? 'fr' : ''});
    finish(g.vw, g.vh, s, `Byte ${v.ch}: logical address ${v.la}` + (k ? `, physical address ${v.pa}.` : '.'));
  },
  async play(k) { if (k === 1) { const v = calc(); await travel('a', v.ch, 'blue', 900); await travel('b', v.ch, 'green', 1100); } },
  text(k) {
    const v = calc();
    say(...[
      [`Where is byte ${v.ch} stored?`, `The process sees byte ${v.ch} at address ${v.la}.`, ask('l0', `Is byte ${v.ch} also stored at address ${v.la} in physical memory?`, [['Yes', 'Test it with Next step.'], ['No', 'Test it with Next step.']])],
      [`Byte ${v.ch}: address ${v.la} for the process, ${v.pa} in memory`, pred('l0', v.la === v.pa ? 0 : 1) + 'Select any other byte in logical memory to compare.'],
      ['Logical address (LA)', `Generated by the CPU: a position in the memory of the process. It is also called a virtual address. Here LA = ${v.la}.`],
      ['Physical address (PA)', `Sent to the memory unit: a position in physical memory. Here PA = ${v.pa}.`, ask('l3', 'Pages 0 and 1 are neighbours in logical memory. Must they be neighbours in physical memory?', [['Yes', 'No. Each page can be in any frame, because the table records every location separately.'], ['No', 'Correct. Each page can be in any frame.']])],
      ['One byte has two addresses', 'Contiguous pages in logical memory may be scattered in physical memory. The process sees only its own address space, 0 to 15; physical memory has 0 to 31. Either space may be the larger one.', null, true],
      ['The MMU translates LA into PA', 'The memory-management unit performs this translation during memory references, using the page table.', null, true]][k]);
    cards([]);
  },
  tools: () => addrTool() + moveTool()
});

/* ---------- a memory read ---------- */
const MemoryAccess = Screen({
  title: 'CPU, MMU and main memory',
  scene: () => `A program reads the byte at logical address ${X.la}.`,
  guide: () => 'What does each unit contribute to a memory read?',
  last: 5,
  geo: () => compact() ? {vw: 760, vh: 880, f: 24, cpu: [40, 60, 220, 130], mmu: [40, 330, 260, 150], mem: [40, 640, 260, 150], os: [450, 330, 270, 150], w: {a: 'M150 202V322', b: 'M150 480V632', c: 'M300 715H400V125H270', o: 'M450 405H308'}, l: [[172, 270, 'start'], [172, 565, 'start'], [416, 240, 'start'], [370, 385, 'middle']]}
    : {vw: 1840, vh: 620, f: 28, cpu: [60, 110, 330, 180], mmu: [755, 110, 330, 180], mem: [1450, 110, 330, 180], os: [755, 368, 330, 100], w: {a: 'M396 200H747', b: 'M1085 200H1442', c: 'M1615 290V516H225V310', o: 'M920 368V298'}, l: [[572, 172, 'middle'], [1264, 172, 'middle'], [1340, 498, 'middle'], [944, 342, 'start']]},
  paint(k, fresh) {
    K = k; FRESH = fresh;
    const g = this.geo(), v = calc(), [cx, cy, cw, ch] = g.cpu, f = g.f;
    const box = (b, t, sub, on, c) => R(...b, on ? V(c + 'T') : '#fff', on ? V(c) : V('slate'), on ? 4 : 2, 14) + T(b[0] + b[2] / 2, b[1] + b[3] * (sub === '' ? .58 : .42), t, f + 2, 'bold') + T(b[0] + b[2] / 2, b[1] + b[3] * .42 + f * 1.6, sub, f, sub === '' ? '' : 'm ' + (on ? 'f' + c[0].toUpperCase() : 'mu'));
    let s = chip(cx, cy, cw, ch, 'CPU', 44) + wire('a', g.w.a, 'blue', k >= 1) + wire('b', g.w.b, 'green', k >= 2) + wire('c', g.w.c, 'orange', false).replace('class="wire"', k >= 3 ? `class="flow" style="stroke:${V('ink')}"` : 'class="wire"') + wire('o', g.w.o, 'purple', k >= 4);
    s += box(g.mmu, 'MMU', k >= 2 ? `${v.la} → ${v.pa}` : '? → ?', k >= 2, 'purple') + box(g.mem, 'Main memory', k >= 3 ? `address ${v.pa}: ${v.ch}` : `address ?`, k >= 3, 'green') + (k >= 4 ? from(4, box(g.os, 'Operating system', '', true, 'purple')) : box(g.os, 'Operating system', '', false, 'purple'));
    const L = (i, t, c, on) => T(g.l[i][0], g.l[i][1], t, f - 1, on ? 'bold ' + c : 'mu', g.l[i][2]);
    s += L(0, k >= 1 ? `logical address ${v.la}` : 'logical address', 'fB', k >= 1) + L(1, k >= 2 ? `physical address ${v.pa}` : 'physical address', 'fG', k >= 2) + L(2, k >= 3 ? `requested data ${v.ch}` : 'requested data', '', k >= 3) + (compact() ? '' : L(3, 'maintains the page table', 'fP', k >= 4));
    finish(g.vw, g.vh, s, 'The CPU sends a logical address to the MMU. The MMU sends a physical address to main memory. Main memory returns the requested data to the CPU.');
  },
  async play(k) { const v = calc(); if (k === 1) await travel('a', v.la, 'blue'); if (k === 2) { await wait(200); await travel('b', v.pa, 'green'); } if (k === 3) await travel('c', v.ch, 'ink', 1700); if (k === 4) await travel('o', 'page table', 'purple', 900); },
  text(k) {
    const v = calc();
    say(...[
      ['What happens during a memory read?', `A program reads the byte at logical address ${v.la}.`, ask('a0', 'Which unit translates the logical address into a physical address?', [['CPU', 'The CPU generates the logical address. It does not translate it.'], ['MMU', 'Correct. The memory-management unit translates it. Follow the address in the simulation.'], ['Operating system', 'It prepares the page table but does not translate each address.']])],
      [`The CPU sends logical address ${v.la}`, 'The CPU generates logical addresses during memory references.'],
      [`The MMU translates ${v.la} into ${v.pa}`, 'The translation is performed in hardware, with the page table of the process.'],
      [`Main memory returns byte ${v.ch}`, 'Main memory stores resident instructions and data. The data goes back to the same CPU, and the program never sees the physical address.', ask('a3', `Who decided that page ${v.p} is stored in frame ${v.f}?`, [['MMU', 'The MMU only reads the page table.'], ['Operating system', 'Correct. It allocated the frame and filled the page table.']])],
      ['The operating system maintains the mapping', 'It manages memory allocation and address mappings. It acts when memory is allocated or a mapping changes, not at every access.'],
      ['The MMU translates; the operating system maintains', 'This is a successful memory read in a simplified model that ignores cache effects and page faults.', null, true]][k]);
    cards([]);
  },
  tools: addrTool
});

/* ---------- classify the quantities ---------- */
const Problem = Screen({
  title: 'The address translation problem',
  scene: () => `The CPU generates logical address ${X.la}. Its physical address must be found.`,
  guide: () => 'How is each quantity of the translation obtained?',
  last: 5, open: new Set(),
  items() { const v = calc(); return {
    known: [['Logical address space', '16 bytes', 1, 'given'], ['Physical memory', '32 bytes', 1, 'given'], ['Page size S', '4 bytes', 1, 'given'], ['Page table', v.pt.map((f, i) => `${i}→${f}`).join(', '), 1, 'given'], ['Logical address LA', v.la, 1, 'given'], ['Frame size', '4 bytes', 2, 'inferred'], ['Valid logical addresses', '0 to 15', 2, 'inferred']],
    need: [['Page number p', 'blue', 3, 'calculated'], ['Offset d', 'orange', 3, 'calculated'], ['Frame number f', 'green', 4, 'looked up'], ['Frame base address', 'green', 4, 'calculated'], ['Physical address PA', 'green', 4, 'calculated']]}; },
  geo: () => compact() ? {vw: 760, vh: 1010, f: 20, kx: 20, ky: 50, rh: 56, kw: 720, vx: 300, px: 640, nx: 20, ny: 484, box: [[20, 520, 220, 110], [20, 760, 220, 110], [270, 520, 220, 110], [520, 520, 220, 110], [520, 760, 220, 110]], w: {}, t: 484}
    : {vw: 1840, vh: 640, f: 25, kx: 30, ky: 62, rh: 78, kw: 830, vx: 380, px: 768, box: [[960, 90, 230, 150], [960, 390, 230, 150], [1270, 90, 230, 150], [1580, 90, 230, 150], [1580, 390, 230, 150]], t: 40, nx: 960},
  paint(k, fresh) {
    K = k; FRESH = fresh;
    const g = this.geo(), {known, need} = this.items(), f = g.f;
    const pill = (x, y, id, at, t) => { const on = k >= at || this.open.has(id), w = f * 5.6, c = t === 'looked up' ? 'purple' : t === 'given' ? 'ink' : t === 'inferred' ? 'slate' : 'line'; return `<g data-src="${id}" style="cursor:pointer" class="${on && k === at && fresh ? 'new' : ''}">${R(x - w / 2, y - f * .95, w, f * 1.8, on ? (c === 'line' ? '#fff' : V(c)) : '#fff', on && c !== 'line' ? V(c) : V('ink'), 2, f, (on ? '' : 'stroke-dasharray="6 5" ') + 'class="hot"')}${T(x, y + f * .3, on ? t : '?', f - 3, 'bold' + (on && c !== 'line' && c !== 'slate' ? ' w' : ''))}</g>`; };
    let s = T(g.kx, g.ky - 22, 'Known information', f + 1, 'bold', 'start') + T(g.nx, g.t, 'Required information', f + 1, 'bold', 'start') + `<g class="shadow">${R(g.kx, g.ky, g.kw, known.length * g.rh, '#fff', 'none', 0, 14)}</g>`;
    known.forEach(([t, v, at, src], i) => {
      const y = g.ky + i * g.rh;
      s += (i ? `<path d="M${g.kx} ${y}h${g.kw}" stroke="${V('line')}" stroke-width="2"/>` : '') + T(g.kx + 18, y + g.rh / 2 + f * .35, t, f, '', 'start') + T(g.vx, y + g.rh / 2 + f * .35, v, f - (String(v).length > 14 && compact() ? 2 : 0), 'm' + (i === 4 ? ' fB' : ''), 'start') + pill(g.px, y + g.rh / 2, 'k' + i, at, src);
    });
    const b = g.box, mid = i => b[i][1] + b[i][3] / 2, r = i => b[i][0] + b[i][2], on = k >= 5;
    const W = (id, d, c) => wire(id, d, c, on);
    s += W('x1', `M${r(0)} ${mid(0)}H${b[2][0] - 6}`, 'blue') + W('x2', `M${r(2)} ${mid(2)}H${b[3][0] - 6}`, 'green') + W('x3', `M${b[3][0] + b[3][2] / 2} ${b[3][1] + b[3][3] + (compact() ? 46 : 60)}V${b[4][1] - 6}`, 'green') + W('x4', `M${r(1)} ${mid(1)}H${b[4][0] - 6}`, 'orange');
    need.forEach(([t, c, at, src], i) => { const [x, y, w, h] = b[i]; s += `<g class="shadow">${R(x, y, w, h, V(c + 'T'), V(c), 3, 14)}</g>` + T(x + w / 2, y + h * .55, t, f - 3, 'bold f' + c[0].toUpperCase()) + pill(x + w / 2, y + h + f * 1.3, 'n' + i, at, src); });
    if (on) s += T((r(0) + b[2][0]) / 2, mid(0) - 16, compact() ? '' : 'index', f - 3, 'fP bold');
    finish(g.vw, g.vh, s, 'Quantities of the translation problem and how each one is obtained.');
  },
  text(k) {
    const v = calc();
    say(...[
      [`Determine the physical address of ${v.la}`, `The CPU generates logical address ${v.la}. Select a question mark to check a quantity.`, ask('p0', 'Which of these quantities are given, and which must be calculated or looked up?')],
      ['Five facts are given', 'Both memory sizes, the page size, the page table and the logical address.', ask('p1', 'Which further facts follow from the given facts, without translating the address?')],
      ['Two facts can be inferred', 'Frames have the same size as pages. An address space of 16 bytes has the addresses 0 to 15.', ask('p2', 'Which required quantities can be found from LA and S alone?', [['p and d', 'Correct. Both follow from the address and the page size.'], ['f and PA', 'Not quite. These depend on where the page is stored.']])],
      ['p and d are calculated', 'They depend only on the logical address and the page size.', ask('p3', 'Can the frame number f also be calculated from LA and S?', [['Yes', 'No. The operating system chose the frame, so it must be looked up.'], ['No', 'Correct. It must be looked up in the page table.']])],
      ['f is looked up', 'The frame base address and the physical address are then calculated from f, S and d.'],
      ['Two calculated parts joined by one table lookup', 'LA gives p and d. The page table turns p into f. The frame base address and d give PA.', null, true]][k]);
    cards([]);
  },
  tools: addrTool
});
