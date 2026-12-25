/* Screen: memory protection (slides 35 and 36). Same page table as the running example, extended by a
   valid-invalid bit and three access permissions. Logical addresses have 5 bits here, so that some of them are illegal. */
const PENT = [['instructions', 5, 'r-x'], ['constants', 6, 'r--'], ['variables', 4, 'rw-'], ['stack', 1, 'rw-'], ['not used', null, '---'], ['not used', null, '---']], PTLR = PENT.length;
const POPS = {r: 'Read', w: 'Write', x: 'Execute'}, PBIT = {r: 0, w: 1, x: 2};
/* the three checks of one access: fail = number of the failed check, 0 if the access is permitted */
function protect(la, op) {
  const p = la >> 2, d = la & 3, e = PENT[p], fail = p >= PTLR ? 1 : e[1] === null ? 2 : e[2][PBIT[op]] !== op ? 3 : 0;
  return {la, op, p, d, fail, f: e && e[1] !== null ? e[1] : null, pa: fail ? null : e[1] * S + d};
}
const PGUIDE = {3: [9, 'r'], 4: [9, 'r'], 5: [14, 'w'], 6: [2, 'w'], 7: [9, 'x'], 8: [18, 'r'], 9: [26, 'r']};
const POUT = ['The access is permitted', 'Trap: page outside the table', 'Trap: invalid page', 'Trap: operation not permitted'];
const Protection = Screen({
  title: 'Memory protection', last: 11, la: 6, op: 'w', hold: true,
  scene(k) {
    return k === 0 ? 'So far, an entry holds only a frame number. In this topic, logical addresses have 5 bits, 0 to 31. The process uses only pages 0 to 3.' : k === 1 ? 'Each entry now also contains protection bits: r = read, w = write, x = execute an instruction.' : k === 2 ? 'Each entry also contains a valid–invalid bit.' : k === 10 ? 'Demand paging is the subject of the next chapter. It is used here only for comparison.' : k === 11 ? 'Choose an address from 0 to 31 and an operation, then predict the result.' : 'The page table has 6 entries, and the page-table length register (PTLR) contains 6. Page size: 4 bytes.';
  },
  guide: k => k === 10 ? 'Is every invalid access a recoverable page fault?' : k === 11 ? 'Which accesses does the hardware permit?' : 'How does the hardware prevent illegal memory accesses?',
  geo: () => compact() ? {vw: 760, vh: 1170, f: 19, vf: 40, op: [20, 10, 170, 96], la: [206, 10, 170, 96], p: [392, 10, 170, 96], d: [578, 10, 162, 96], t: {x: 20, y: 172, w: 400, hh: 36, rh: 50}, role: 434, ptlr: [570, 300, 170, 96], ch: [20, 556, 380, 84, 12], out: [420, 556, 320, 276], pm: {x: 20, y: 896, lab: 96, cw: 62, rh: 62, cols: 2, step: 372, f: 18}, lst: [20, 560], card: [400, 556, 340, 276]}
    : {vw: 1840, vh: 650, f: 23, vf: 52, cpu: [24, 34, 186, 104], op: [24, 196, 186, 124], la: [24, 356, 186, 124], p: [254, 356, 186, 124], d: [254, 516, 186, 124], t: {x: 500, y: 150, w: 400, hh: 44, rh: 74}, role: 914, ptlr: [712, 8, 188, 100], ch: [1064, 50, 300, 112, 14], out: [1064, 462, 300, 176], pm: {x: 1420, y: 50, lab: 108, cw: 76, rh: 74, cols: 1, step: 0, f: 21}, lst: [24, 60], card: [1064, 120, 740, 330]},
  acc(k) { return k === 11 ? protect(this.la, this.op) : PGUIDE[k] ? protect(...PGUIDE[k]) : null; },
  /* the page table with its additional columns: n = 1 permissions, 2 also validity */
  table(g, k, a, st) {
    const o = g.t, f = g.f, c = compact(), X = x => o.x + o.w * x, H = o.hh + PTLR * o.rh, bits = k >= 1, val = k >= 2, z = c ? 26 : 32;
    let s = T(o.x, o.y - 14, 'Page table', f, 'bold fP', 'start') + `<g class="shadow">${R(o.x, o.y, o.w, H, '#fff', V('purple'), 3, 10)}</g>`;
    [['Page', .1], ['Frame', .32], ...(val ? [['Valid', .53]] : []), ...(bits ? [['r', .7], ['w', .81], ['x', .92]] : [])].forEach(([t, x]) => { s += T(X(x), o.y + o.hh * .72, t, f - 3, 'bold mu'); });
    PENT.forEach(([role, fr, pm], i) => {
      const y = o.y + o.hh + i * o.rh, m = y + o.rh / 2, on = a && a.p === i && st >= 1, bad = i > 3, ask1 = k === 1 && i === 1 && picks.mp1 === undefined;
      s += `<path d="M${o.x} ${y}h${o.w}" stroke="${V('line')}" stroke-width="2"/>`;
      if (on) s += R(o.x + 4, y + 4, o.w - 8, o.rh - 8, V('purpleT'), V('purple'), 3, 7);
      s += T(X(.1), m + z * .36, i, z, 'm fB') + T(X(.32), m + z * .36, fr ?? '–', z, 'm ' + (fr === null ? 'mu' : 'fG'));
      if (val) { const t = on && st >= 2 && a.fail !== 1; s += (t ? R(X(.53) - 22, m - 24, 44, 48, V(bad ? 'redT' : 'greenT'), V(bad ? 'red' : 'green'), 3, 7) : '') + T(X(.53), m + z * .34, bad ? 'i' : 'v', z, 'm ' + (bad ? 'fR' : 'fG')); }
      if (bits) [...pm].forEach((q, j) => { const x = X([.7, .81, .92][j]), t = on && st >= 3 && (a.fail === 0 || a.fail === 3) && PBIT[a.op] === j, no = q === '-'; s += (t ? R(x - 19, m - 24, 38, 48, V(no ? 'redT' : 'greenT'), V(no ? 'red' : 'green'), 3, 7) : '') + T(x, m + z * .32, ask1 ? '?' : no ? '–' : q, z, 'm ' + (ask1 ? 'fO' : t && no ? 'fR' : no ? 'mu' : '')); });
      s += T(g.role, m + 7, role, f - 3, bad ? 'mu' : 'bold', 'start');
    });
    return s;
  },
  paint(k, fresh) { this.draw(k, fresh, k === 3 ? 0 : k === 11 && this.hold ? 0 : 4); },
  /* st: 0 address only, 1 to 3 checks, 4 result */
  draw(k, fresh, st) {
    K = k; FRESH = fresh; const g = this.geo(), f = g.f, c = compact(); if (k === 10) return this.versus(g);
    const a = this.acc(k); let s = '';
    if (k < 3) { /* the eight possible pages of the logical address space */
      const [x, y] = g.lst, rh = c ? 62 : 70, W = c ? 350 : 404;
      s += T(x, y - 18, 'Logical address space', f, 'bold', 'start');
      for (let i = 0; i < 8; i++) { const Y = y + i * (c ? 34 : rh), h = c ? 30 : rh - 10, on = i < 4; s += R(x, Y, W, h, on ? V('blueT') : '#fff', on ? '#a9c3f3' : V('slate'), 2, 7, on ? '' : 'stroke-dasharray="8 6"') + T(x + 14, Y + h / 2 + 7, 'Page ' + i, f - 2, on ? 'bold fB' : 'mu', 'start') + T(x + W / 2 + (c ? 0 : 6), Y + h / 2 + 7, on ? PENT[i][0] : 'not used', f - 2, on ? '' : 'mu') + T(x + W - 12, Y + h / 2 + 7, `${i * 4}–${i * 4 + 3}`, f - 2, 'm mu', 'end'); }
      const C = [['Frame number only', ['Every page can be read,', 'written and executed.', '!Nothing is checked.'], 'red'], ['Protection bits', ['r  read data', 'w  write data', 'x  execute instructions', '!read-only page: w is not set'], 'purple'], ['Valid–invalid bit', ['v  the page belongs to the', '    logical address space', 'i  it does not:', '!the address is illegal'], 'green']][k];
      s += cardG(...g.card, C[0], C[1], V(C[2]), c ? 21 : 32);
    } else {
      const v = (b, l, x, on, col) => vbox(...b, l, x, on, col, f - 2, g.vf), row = g.t.y + g.t.hh + (a.p + .5) * g.t.rh, inT = a.p < PTLR;
      if (!c) s += chip(...g.cpu, 'CPU', 36) + `<path class="flow sB" d="M210 418H248" marker-end="url(#a-blue)"/><path class="flow sO" d="M228 418V578H248" marker-end="url(#a-orange)"/>` + (inT ? wire('row', `M440 418H470V${row}H494`, 'blue', st >= 1) : '');
      s += v(g.op, 'Operation', POPS[a.op], true, 'ink').replace(/--inkT/g, '--panel').replace(/font-size="(52|40)"/, `font-size="${c ? 30 : 34}"`) + v(g.la, 'Logical address', a.la, true, 'blue') + v(g.p, 'Page number p', a.p, true, 'blue') + v(g.d, 'Offset d', a.d, true, 'orange') + v(g.ptlr, 'PTLR', PTLR, true, 'purple');
      /* the checks */
      const [x, y, W, H, gap] = g.ch; s += T(x, y - 18, 'Checked by the hardware', f, 'bold', 'start');
      [['1', 'Page in the table?', `${a.p} < ${PTLR}`], ['2', 'Page valid?', a.fail === 1 ? '' : a.fail === 2 ? 'i' : 'v'], ['3', POPS[a.op] + ' permitted?', a.fail && a.fail < 3 ? '' : a.op]].forEach(([n, t, w], i) => {
        const Y = y + i * (H + gap), done = st > i && (!a.fail || a.fail > i), no = a.fail === i + 1, col = !done ? 'line' : no ? 'red' : 'green';
        s += R(x, Y, W, H, done ? V(col + 'T') : '#fff', V(col), done ? 4 : 2, 14) + T(x + 18, Y + f + 14, `${n}. ${t}`, f, done ? 'bold' : 'mu', 'start') + T(x + 18, Y + H - (c ? 14 : 20), done ? w : '?', c ? 28 : 36, 'm ' + (done ? '' : 'mu'), 'start') + (done ? T(x + W - 18, Y + H - (c ? 14 : 20), no ? 'no' : 'yes', c ? 26 : 34, 'bold ' + (no ? 'fR' : 'fG'), 'end') : '');
      });
      /* the result: a physical address or a trap */
      const [ox, oy, ow, oh] = g.out, end = st >= 4, F = a.fail, w2 = c ? 28 : 30;
      if (!end) s += R(ox, oy, ow, oh, '#fff', k === 11 && this.hold ? V('orange') : V('line'), 3, 14, 'stroke-dasharray="10 8"') + T(ox + ow / 2, oy + oh / 2 + 9, k === 11 && this.hold ? 'predict first' : 'result', f, k === 11 && this.hold ? 'bold fO' : 'mu');
      else if (F) s += (c ? '' : `<path class="flow sR" d="M${x + W + 2} ${y + (F - 1) * (H + gap) + H / 2}H${x + W + 26}V${oy + oh / 2}H${x + W + 18}"/>` + head(x + W + 2, oy + oh / 2, -1, V('red'))) + `<g class="shadow">${R(ox, oy, ow, oh, PCOL.OS, V('red'), 5, 14)}</g>` + T(ox + ow / 2, oy + (c ? 90 : 48), 'Trap', w2 + 4, 'bold w') + T(ox + ow / 2, oy + (c ? 130 : 86), 'to the operating system', f, 'bold w') + T(ox + ow / 2, oy + (c ? 176 : 126), 'no access to', f - 2, 'w') + T(ox + ow / 2, oy + (c ? 202 : 152), 'physical memory', f - 2, 'w');
      else s += (c ? '' : `<path class="flow sG" d="M${ox + ow + 2} ${oy + oh / 2}H1392V${pmAt(g.pm, a.f * 4)[1] + 30}H1410" marker-end="url(#a-green)"/>`) + `<g class="shadow">${R(ox, oy, ow, oh, V('greenT'), V('green'), 4, 14)}</g>` + T(ox + ow / 2, oy + (c ? 80 : 36), 'Physical address', f, 'bold') + T(ox + ow / 2, oy + (c ? 130 : 76), `${a.f} × 4 + ${a.d}`, w2, 'm') + T(ox + ow / 2, oy + (c ? 200 : 140), a.pa, 56, 'm fG');
      s += T(g.pm.x, g.pm.y - 18, 'Physical memory', f, 'bold', 'start') + pm(g.pm, {pt: PT0, row: x => end && !F && x === a.f ? 'cur' : '', look: x => end && !F && x === a.pa ? 'pa' : ''});
    }
    s += this.table(g, k, a, st);
    if (a && a.p >= PTLR && st >= 1) { const [x, y, W, H] = g.ptlr; s += R(x - 6, y - 6, W + 12, H + 12, 'none', V('red'), 5, 16); }
    finish(g.vw, g.vh, s, 'Page table with 6 entries. Pages 0 to 3 are valid: page 0 read and execute, page 1 read only, pages 2 and 3 read and write. Entries 4 and 5 are invalid.' + (a && st >= 4 ? ` ${POPS[a.op]} at address ${a.la}: ${a.fail ? POUT[a.fail] : 'permitted, physical address ' + a.pa}.` : ''));
  },
  versus(g) {
    const c = compact(), F = c ? 24 : 31, W = c ? 720 : 860, H = c ? 400 : 440, A = c ? [20, 30] : [40, 60], B = c ? [20, 460] : [940, 60];
    finish(g.vw, c ? 900 : g.vh, cardG(...A, W, H, 'Invalid address (the model of this lesson)', ['The page is not in the logical address space', 'Example: address 18, page 4', '!The access is illegal', 'There is no content that could be loaded', 'The operating system usually terminates', 'the process'], V('red'), F) + cardG(...B, W, H, 'Valid page, temporarily not in memory', ['The page is in the logical address space', 'In swap, file-backed or awaiting a frame', '!A permitted access triggers a fault', 'If the OS resolves the fault,', 'the instruction is retried', 'Disk access is not always needed'], V('green'), F)
      + T(c ? 380 : 920, c ? 890 : 575, c ? 'Both cause a trap. The OS decides with its own records.' : 'Both cause a trap. The operating system distinguishes them with its own records.', g.f + (c ? 0 : 5), 'bold'), 'An invalid address is illegal. A valid page that is temporarily not in memory causes a page fault, which the operating system may resolve without disk access.');
  },
  async play(k) {
    if (k < 4 || k > 9) return; const a = this.acc(k);
    this.draw(k, false, 0); await wait(350); for (let i = 1; i <= (a.fail || 3); i++) { this.draw(k, false, i); await wait(650); }
  },
  text(k) {
    const P = (n, ...a) => k === n ? pred(...a) : '', two = [[POUT[0], NS], ['Trap to the operating system', NS]], three = ['1. Page in the table', '2. Page valid', '3. Operation permitted'].map(t => [t, NS]), a = this.acc(k);
    if (k === 11) {
      const why = [`Page ${a.p} is valid and permits this operation. The physical address is ${a.pa}.`, `Page number ${a.p} is not smaller than ${PTLR}, the value of the PTLR.`, `Entry ${a.p} is marked invalid.`, `Page ${a.p} is valid, but ${a.op} is not set in its entry.`][a.fail], w = `${{r: 'Read', w: 'Write', x: 'Execute the instruction'}[a.op]} at logical address ${a.la}. What happens?`;
      return say(this.hold ? '' : a.fail ? POUT[a.fail] : `Permitted: physical address ${a.pa}`, this.hold ? '' : 'The operating system sets the bits. The hardware checks them at every access, and any violation causes a trap to the operating system.', ask('mpX', w, POUT.map((t, i) => [t, (i === a.fail ? 'Correct. ' : 'Not quite. ') + why])), true), cards([]);
    }
    say(...[
      ['', '', ask('mp0', 'Page 0 contains the instructions of the program. A faulty program writes to address 2, in page 0. Can this page table prevent it?', [['Yes', NS], ['No', NS]])],
      ['Protection bits are added to each entry', `${P(1, 'mp0', 1)}A frame number alone does not specify permissions. The operating system therefore records which operations are allowed for each page.`, ask('mp1', 'Page 1 contains constants. Which permissions does it need?', [['Read only', 'Correct. Constants are neither changed nor executed. Page 1 is a read-only page.'], ['Read and write', 'A faulty program could then change the constants.'], ['Read and execute', 'Constants are data, not instructions.']])],
      ['The valid–invalid bit', 'Valid: the page is in the logical address space of the process. Invalid: it is not, so there is no frame to access.', ask('mp2', 'The page table has 6 entries, 0 to 5. What must be checked before entry p is read?', [['p is smaller than 6', 'Correct. The page-table length register (PTLR) holds this limit.'], ['The offset is smaller than 6', 'The offset selects a byte within the page, not an entry.'], ['Nothing', 'For page 7, memory behind the table would be read as if it were an entry.']])],
      ['The hardware checks every access', 'If one check fails, the access is not performed, and a trap transfers control to the operating system.', ask('mp3', 'The CPU reads address 9. What happens?', two)],
      ['A successful read', `${P(4, 'mp3', 0)}Page 2 is valid and readable, so the address is translated as before.`, ask('mp4', 'The CPU writes to address 14, in page 3. What happens?', two)],
      ['A successful write', `${P(5, 'mp4', 0)}Page 3 is valid and writable.`, ask('mp5', 'The CPU writes to address 2, in page 0. What happens?', two)],
      ['A write to a read-only page', `${P(6, 'mp5', 1)}Page 0 can be read and executed, but not written. The instructions remain unchanged.`, ask('mp6', 'The CPU tries to execute an instruction at address 9, in page 2. What happens?', two)],
      ['Execution of a non-executable page', `${P(7, 'mp6', 1)}Page 2 can be read and written, but x is not set. Data cannot be executed as instructions.`, ask('mp7', 'The CPU reads address 18. Which check fails?', three)],
      ['An access to an invalid page', `${P(8, 'mp7', 1)}Page 4 has an entry, but it is marked invalid.`, ask('mp8', 'The CPU reads address 26. Which check fails?', three)],
      ['A page number outside the table', `${P(9, 'mp8', 0)}The page number is 6, and 6 is not smaller than 6. No entry is read.`, ask('mp9', 'Can the operating system always resolve such a trap by loading a page from the disk?', [['Yes', NS], ['No', NS]])],
      ['Two different situations', `${P(10, 'mp9', 1)}In this lesson, all pages of the process are in memory, so an invalid page is always an illegal address.`]][k]);
    cards([]);
  },
  picked(q, k) { if (q === 'mp1') { settle(k); return true; } if (q === 'mpX' && this.hold) { this.hold = false; settle(k); return true; } return false; },
  tools() {
    if (AK === 11) return `<span class="lab">Logical address</span><button type="button" data-x="la" data-v="-1" aria-label="Previous logical address" ${this.la === 0 ? 'disabled' : ''}>−</button><span class="num">${this.la}</span><button type="button" data-x="la" data-v="1" aria-label="Next logical address" ${this.la === 31 ? 'disabled' : ''}>+</button><button type="button" data-x="la" data-v="4">Next page</button><span class="seg" role="group" aria-label="Operation">${Object.entries(POPS).map(([o, t]) => `<button type="button" data-x="op" data-v="${o}" aria-pressed="${o === this.op}">${t}</button>`).join('')}</span>`;
    return AK >= 3 && AK < 10 ? '<button type="button" data-x="own">Choose your own access</button>' : '';
  },
  act(x, v, k) {
    if (x === 'own') return settle(11);
    if (k !== 11) return; if (x === 'la') this.la = +v === 4 ? (this.la + 4) % 32 : Math.max(0, Math.min(31, this.la + +v)); else if (x === 'op') this.op = v; else return;
    this.hold = true; delete picks.mpX; settle(11);
  },
  reset() { Object.assign(this, {la: 6, op: 'w', hold: true}); }
});

/* Screen: shared pages (slides 37 and 38). Two processes run the same editor: 3 pages of code, 1 of data, 1 stack. Page size 4 KB. */
const SHP = ['code 1', 'code 2', 'code 3', 'data', 'stack', 'shared data'], SH1 = [3, 4, 6, 7, 2, 1], SH2 = [8, 9, 10, 5, 11, 1], SHC = 3, SHD = 2;
const Shared = Screen({
  title: 'Shared pages', last: 9, n: 40,
  scene: k => k === 6 ? 'Two processes. Page size: 4 KB. Each uses 3 pages of code and 2 private pages.' : k === 7 ? 'The same editor, now with a variable number of processes N.' : k >= 8 ? 'Both processes now have an additional page 5, which they use for communication.' : `P1 and P2 execute the same text editor: 3 pages of code, 1 page of data and 1 stack page each. ${k === 0 ? '' : k < 3 ? 'Every page has its own frame.' : 'One copy of the code is in memory.'}`,
  guide: k => k >= 8 ? 'Can processes also share pages that they write to?' : k >= 6 ? 'How much physical memory does sharing save?' : 'Must every process have its own copy of the same code?',
  geo: () => compact() ? {vw: 760, vh: 1010, f: 18, t1: {x: 14, y: 70, w: 358, hh: 36, rh: 52}, t2: {x: 388, y: 70, w: 358, hh: 36, rh: 52}, m: {x: 14, y: 520, w: 358, h: 72, cols: 2, step: 374}} : {vw: 1840, vh: 660, f: 23, l1: [24, 180], t1: {x: 218, y: 74, w: 300, hh: 44, rh: 86}, t2: {x: 1322, y: 74, w: 300, hh: 44, rh: 86}, l2: [1636, 180], m: {x: 764, y: 62, w: 312, h: 48, cols: 1, step: 0}},
  at(g, f) { const m = g.m, r = m.cols === 2 ? 6 : 12; return [m.x + (f >= r ? m.step : 0), m.y + (f % r) * m.h]; },
  st(k) { return {placed: k >= 1, share: k >= 3, perm: k >= 4, ipc: k >= 8, n: k >= 8 ? 6 : 5, f2: SH2.map((f, i) => k >= 3 && i < SHC ? SH1[i] : f)}; },
  paint(k, fresh) { this.draw(k, fresh); },
  /* mv: 0 to 1, the entries of P2 move from their own copies to the shared frames */
  draw(k, fresh, mv = null, hide = false) {
    K = k; FRESH = fresh; if (k === 6 || k === 7) return this.bars(k === 6 ? 2 : this.n);
    const g = this.geo(), f = g.f, c = compact(), t = this.st(k), C1 = PCOL.P1, C2 = PCOL.P2, G = V('green'), both = i => (t.share && i < SHC) || i === 5, hot = i => k === 2 ? i < SHC : k === 4 ? i < SHC : k === 5 ? i === 3 || i === 4 : k >= 8 ? i === 5 : true;
    let s = '';
    const proc = (o, l, name, col, fr, right) => {
      const PX = c ? .1 : .16, FX = c ? .62 : t.perm ? .48 : .66;
      s += T(c ? o.x : l[0], o.y - (c ? 34 : 40), `${name}: text editor`, f + 2, 'bold', 'start').replace('<text', `<text style="fill:${col}"`) + (c ? '' : T(l[0], o.y - 12, 'Logical memory', f - 4, 'mu', 'start')) + T(o.x, o.y - 12, 'Page table of ' + name, f - 3, 'bold fP', 'start') + `<g class="shadow">${R(o.x, o.y, o.w, o.hh + t.n * o.rh, '#fff', V('purple'), 3, 10)}</g>`;
      [['Page', PX], ...(c ? [['Content', .34]] : []), ['Frame', FX], ...(t.perm ? [['Access', c ? .86 : .82]] : [])].forEach(([h, x]) => { s += T(o.x + o.w * x, o.y + o.hh * .72, h, f - 4, 'bold mu'); });
      for (let i = 0; i < t.n; i++) {
        const y = o.y + o.hh + i * o.rh, m = y + o.rh / 2, z = c ? 26 : 32, b = both(i), fill = b ? G : col;
        s += `<g opacity="${hot(i) ? 1 : .38}"><path d="M${o.x} ${y}h${o.w}" stroke="${V('line')}" stroke-width="2"/>` + T(o.x + o.w * PX, m + z * .36, i, z, 'm fB') + (c ? R(o.x + o.w * .19, y + 6, o.w * .32, o.rh - 12, fill, 'none', 0, 6) + T(o.x + o.w * .35, m + 6, SHP[i], i === 5 ? 15 : 16, 'bold w') : R(l[0], y + 5, l[1], o.rh - 10, fill, 'none', 0, 8) + T(l[0] + l[1] / 2, m + 8, SHP[i], f, 'bold w'))
          + T(o.x + o.w * FX, m + z * .36, t.placed ? fr[i] : '?', z, 'm ' + (t.placed ? 'fG' : 'mu')) + (t.perm ? T(o.x + o.w * (c ? .86 : .82), m + z * .32, i < SHC ? 'r–x' : 'rw–', z - 4, 'm ' + (k === 4 && i < SHC ? 'fP' : '')) : '') + '</g>';
      }
    };
    proc(g.t1, g.l1, 'P1', C1, SH1, false); proc(g.t2, g.l2, 'P2', C2, t.f2, true);
    /* physical memory */
    const m = g.m, rows = m.cols === 2 ? 6 : 12, own = {}; if (t.placed && !hide) { SH1.slice(0, t.n).forEach((q, i) => { own[q] = ['P1', i]; }); SH2.slice(0, t.n).forEach((q, i) => { if (!(t.share && i < SHC)) own[q] = [q in own ? 'both' : 'P2', i]; else if (mv !== null) own[q] = ['gone', i]; }); if (t.share) for (let i = 0; i < SHC; i++) own[SH1[i]] = ['both', i]; }
    s += T(m.x, m.y - 20, 'Physical memory', f, 'bold', 'start');
    if (!c) s += `<g class="shadow">${R(m.x - 8, m.y - 6, m.w + 16, 12 * m.h + 12, '#fff', V('ink'), 4, 12)}</g>`;
    for (let q = 0; q < 12; q++) {
      const [x, y] = this.at(g, q), o = own[q], lx = x + 34, bx = x + 48, bw = m.w - 54, h = m.h - 6, who = o && o[0], i = o && o[1], dim = o && !hot(i);
      s += T(lx, y + h / 2 + 10, q, f - 1, 'm mu', 'end');
      if (q === 0) s += R(bx, y + 2, bw, h, PCOL.OS, 'none', 0, 7) + T(bx + bw / 2, y + h / 2 + 9, 'operating system', f - 3, 'bold w');
      else if (!o) s += R(bx, y + 2, bw, h, '#fff', k === 3 && q >= 8 && q <= 10 ? G : V('slate'), k === 3 && q >= 8 && q <= 10 ? 4 : 2, 7, 'stroke-dasharray="8 6"') + T(bx + bw / 2, y + h / 2 + 9, 'free', f - 3, k === 3 && q >= 8 && q <= 10 ? 'bold fG' : 'mu');
      else s += `<g opacity="${who === 'gone' ? 1 - mv : dim ? .38 : 1}">${R(bx, y + 2, bw, h, who === 'both' ? G : who === 'P1' ? C1 : C2, k === 2 && i < SHC ? V('orange') : 'none', k === 2 && i < SHC ? 6 : 0, 7)}${T(bx + bw / 2, y + h / 2 + 9, SHP[i] + (who === 'both' ? ' (P1 and P2)' : ` (${who === 'gone' ? 'P2' : who})`), f - 2, 'bold w')}</g>`;
    }
    /* arrows from both page tables to the frames */
    if (!c && t.placed && !hide) for (const [o, fr, col, dir] of [[g.t1, SH1, C1, 1], [g.t2, t.f2, C2, -1]]) for (let i = 0; i < t.n; i++) {
      let y2 = this.at(g, fr[i])[1] + m.h / 2 - 1; if (dir < 0 && mv !== null && i < SHC) { const y0 = this.at(g, SH2[i])[1] + m.h / 2 - 1; y2 = y0 + (y2 - y0) * mv; }
      const y1 = o.y + o.hh + (i + .5) * o.rh, x1 = dir > 0 ? o.x + o.w + 4 : o.x - 4, x2 = dir > 0 ? m.x - 14 : m.x + m.w + 14, e = x2 - dir * 16, cc = both(i) ? G : col;
      s += `<g opacity="${hot(i) ? 1 : .2}"><path d="M${x1} ${y1}C${x1 + dir * 110} ${y1} ${e - dir * 110} ${y2} ${e} ${y2}" fill="none" stroke="${cc}" stroke-width="${hot(i) ? 5 : 4}"/>${head(x2, y2, dir, cc)}</g>`;
    }
    finish(g.vw, g.vh, s, t.placed ? `P1 uses frames ${SH1.slice(0, t.n).join(', ')}. P2 uses frames ${t.f2.slice(0, t.n).join(', ')}.${t.share ? ' Frames 3, 4 and 6 hold the shared code.' : ''}${t.ipc ? ' Frame 1 holds shared data that both can write.' : ''}` : 'Two processes with five pages each. The frames are not yet assigned.');
  },
  val(n) { const a = n * (SHC + SHD), b = SHC + n * SHD; return {a, b, d: a - b}; },
  bars(n, grow = 1) {
    const g = this.geo(), c = compact(), f = c ? 20 : 27, v = this.val(n), x = c ? 30 : 60, W = c ? 700 : 1400, u = W / v.a, H = c ? 80 : 100, Y = c ? [120, 400] : [96, 356], G = V('green');
    let s = '';
    [['Without sharing', [[n * SHC, V('purple'), 'code'], [n * SHD, PCOL.P1, 'data and stack']], v.a, `${n} × (3 + 2) = ${v.a} frames`], ['With shared code', [[SHC, G, 'code'], [n * SHD, PCOL.P1, 'data and stack']], v.b, `3 + ${n} × 2 = ${v.b} frames`]].forEach(([t, parts, tot, eq], i) => {
      const y = Y[i]; let X = x; s += T(x, y - 20, t, f + 2, 'bold', 'start');
      for (const [q, col, l] of parts) { const w = q * u * (i ? grow : 1); s += R(X, y, w, H, col, '#fff', 3, 6); if (n <= 8) for (let j = 1; j < q; j++) s += `<path d="M${X + j * u} ${y + 3}v18m0 ${H - 42}v18" stroke="#fff" stroke-width="3"/>`; if (w > l.length * f * .56 + 16) s += T(X + w / 2, y + H / 2 + 9, l, f, 'bold w', 'middle'); X += w; }
      if (i && n > 8) s += T(c ? x : x + 640, y + H + (c ? f * 2 + 40 : f + 18), 'green: one copy of the code', f - 3, 'bold fG', 'start');
      s += T(x, y + H + f + 18, eq, f + 4, 'm', 'start') + T(c ? x + W : x + W + 40, c ? y - 20 : y + H / 2 + 14, `${pFmt(tot * 4)} KB`, c ? 30 : 46, 'm', c ? 'end' : 'start');
    });
    s += T(x, c ? 680 : 590, c ? `Saved: ${v.a} − ${v.b} = ${v.d} frames` : `Saved: ${v.a} − ${v.b} = ${v.d} frames, that is ${v.d} × 4 KB = ${pFmt(v.d * 4)} KB`, f + 5, 'bold fG', 'start') + (c ? T(x, 722, `${v.d} × 4 KB = ${pFmt(v.d * 4)} KB`, f + 5, 'bold fG', 'start') : '');
    finish(g.vw, c ? 760 : g.vh, s, `${n} processes: ${v.a} frames without sharing, ${v.b} frames with shared code, ${v.d} frames saved.`);
  },
  async play(k) {
    const g = this.geo(), c = compact();
    if (k === 1) { this.draw(1, false, null, true); const mw = g.m.w - 54, mh = g.m.h - 6; await Promise.all([[SH1, g.t1, g.l1, 'P1'], [SH2, g.t2, g.l2, 'P2']].flatMap(([fr, o, l, n]) => [0, 1, 2, 3, 4].map(i => wait(1 + i * 130).then(() => { const [x, y] = this.at(g, fr[i]); return fly(R(0, 2, mw, mh, PCOL[n], '#fff', 2, 7) + T(mw / 2, mh / 2 + 9, `${SHP[i]} (${n})`, g.f - 2, 'bold w'), [c ? o.x : l[0], o.y + o.hh + i * o.rh], [x + 48, y], 1100, 20); })))); }
    if (k === 3) await tween(1800, t => this.draw(3, false, t));
    if (k === 6) await tween(900, t => this.bars(2, Math.max(.01, t)));
    if (k === 8) { this.draw(8, false); const [x, y] = this.at(g, 1); await pulse([x + 48, y + 2, g.m.w - 54, g.m.h - 6], 'green', 8); }
  },
  text(k) {
    const P = (n, ...a) => k === n ? pred(...a) : '', v = this.val(this.n);
    say(...[
      ['', '', ask('sh0', 'How many frames do P1 and P2 need together if nothing is shared?', [[5, NS], [7, NS], [10, NS]])],
      ['Without sharing: 10 frames', `${P(1, 'sh0', 2)}2 processes × 5 pages = 10 frames.`, ask('sh1', 'Which pages have the same content in both processes?', [['The code pages', 'Correct. Both processes execute the same program.'], ['The data pages', 'The data changes independently in each process, for example two different texts.'], ['The stack pages', 'Each process has its own function calls and local variables.']])],
      ['Three frames hold copies', 'Frames 8, 9 and 10 contain the same code as frames 3, 4 and 6.', ask('sh2', 'What must the operating system change so that P2 uses the code of P1?', [['The page table of P2', 'Correct. Three entries receive other frame numbers.'], ['The logical addresses of P2', 'Not necessary. The program still uses the same logical addresses.'], ['The program', 'Not necessary. The code is identical.']])],
      ['Two page tables, the same frames', 'Pages 0 to 2 of both processes now lead to frames 3, 4 and 6. Three frames become free.', ask('sh3', 'What would happen if P1 could write to the shared code?', [['The code of P2 would change too', 'Correct. There is only one copy. It must therefore be protected.'], ['Only P1 would be affected', 'No. Both page tables lead to the same frames.']])],
      ['Shared code is read-only and reentrant', 'The entries permit reading and executing, but not writing. Reentrant code can safely be entered again before an earlier call has finished. Here, processes share read-only instructions and keep separate execution states.', ask('sh4', 'Page 3 of both processes contains data. Should both entries lead to the same frame?', [['Yes', 'Then the two processes would overwrite each other’s data.'], ['No', 'Correct. Each process works with its own data.']])],
      ['Data and stack stay private', 'Page 3 of P1 is in frame 7, page 3 of P2 in frame 5: the same logical page number, but different frames. Each process also has its own registers.', ask('sh5', 'How many frames are needed now?', [[5, 'The private pages exist once for each process.'], [7, 'Correct. 3 shared code frames + 2 × 2 private frames.'], [10, 'This is the number without sharing.']])],
      ['Sharing saves 3 frames', '40 KB without sharing, 28 KB with shared code.', ask('sh6', '40 processes execute the editor. How many frames are needed with shared code?', [[80, NS], [83, NS], [200, NS]])],
      [this.n === 1 ? 'One process: nothing is saved' : `${this.n} processes: ${v.b} instead of ${v.a} frames`, `${this.n === 40 ? P(7, 'sh6', 1) : ''}The code is stored once, however many processes execute it. Only the private pages are multiplied by N.`, ask('sh7', 'How many additional frames does each further process need with shared code?', [[2, 'Correct. One data page and one stack page.'], [3, 'The code is already in memory.'], [5, 'This holds only without sharing.']])],
      ['Shared writable memory for communication', 'Page 5 of both processes leads to frame 1. Both entries permit writing (rw–), so what one process writes, the other can read. This is a form of interprocess communication (IPC), set up through the operating system.', ask('sh8', 'Both processes write to frame 1 at the same time. Do the permissions in the page tables prevent wrong results?', [['Yes', NS], ['No', NS]])],
      ['Permissions do not replace synchronization', `${P(9, 'sh8', 1)}The hardware checks only whether an access is allowed, not in which order the accesses occur. The processes must coordinate them, for example with a mutex or a semaphore.`, null, true]][k]);
    cards([card('Frames', '', k === 7 && '<div class="gen sm">without: N × (C + D)</div>', k === 7 && '<div class="gen sm">with: C + N × D</div>', k === 7 && `<div class="gen sm">saved: (N − 1) × C = ${v.d}</div>`)]);
  },
  tools() { return AK === 7 ? `<label class="lab keep" for="sh-n">Processes N</label><input type="range" id="sh-n" min="1" max="40" value="${this.n}"><span class="num unit" id="v-n">${this.n}</span>` : ''; },
  slide(t) { this.n = +t.value; $('v-n').textContent = this.n; run++; const w = target !== null; target = null; pos[cur] = 7; activate(7); this.paint(7); this.text(7); if (w) controls(); },
  reset() { this.n = 40; }
});
