/* Screens on the derivations: page number, offset, frame number, physical address, binary fields, binary translation. */

/* 16 logical bytes in one row. The left edge of cell a lies exactly a bytes from the start,
   so the ruler below can show LA / S at the true position. */
const stripGeo = () => compact() ? {vw: 760, vh: 420, x: 28, y: 50, cw: 44, h: 72, f: 20, ry: 248, num: 26} : {vw: 1840, vh: 520, x: 56, y: 60, cw: 108, h: 124, f: 27, ry: 312, num: 40};
function strip16(g, la, {full = 0, cur = -1, off = -1, dRow = false} = {}) {
  const W4 = 4 * g.cw; let s = '';
  for (let i = 0; i < 4; i++) {
    const x = g.x + i * W4;
    if (i < full || i === cur) s += R(x + 1, g.y - 12, W4 - 2, g.h + 24, i < full ? V('blueT') : '#fff', i === cur ? V('blue') : 'none', 4, 12);
    s += T(x + W4 / 2, g.y - 28, 'Page ' + i, g.f, i < full || i === cur ? 'bold fB' : 'mu');
    for (let c = 0; c < 4; c++) { const a = i * 4 + c; s += cell(x + c * g.cw, g.y, g.cw, g.h, a, LETTERS[a], a === la ? (off >= 0 ? 'selo' : 'sel') : i === off && a < la ? 'off' : '', `data-la="${a}"`) + (dRow ? T(x + (c + .5) * g.cw, g.y + g.h + g.f + 24, 'd = ' + c, compact() ? 14 : g.f - 2, 'bold fO') : ''); }
  }
  return s;
}
const pageN = n => `${n} complete page${n === 1 ? '' : 's'}`;

const PageNumber = Screen({
  title: 'Determining the page number',
  scene: k => k >= 8 ? 'Logical address LA = 7. Page size: S = 4 bytes.' : `The CPU generates logical address LA = ${X.la}. The page size is S = 4 bytes.`,
  guide: () => `Which page contains address ${X.la}?`,
  last: 9, geo: stripGeo,
  shown: () => X.la, example: k => k >= 8 ? {la: 7, phys: null} : null,
  marker(g, u, t, c, up) { const x = g.x + u * 4 * g.cw; return `<path d="M${x} ${g.ry - 4}l-13 -22h26z" fill="${V(c)}"/>` + T(Math.max(g.x + 30, Math.min(g.vw - 60, x)), g.ry - 36, t, g.num, 'm f' + (c === 'ink' ? '' : c[0].toUpperCase())); },
  ruler(g, k) {
    let s = `<path d="M${g.x} ${g.ry}H${g.x + 16 * g.cw}" stroke="${V('ink')}" stroke-width="4"/>`;
    for (let a = 0; a <= 16; a++) s += `<path d="M${g.x + a * g.cw} ${g.ry}v${a % 4 ? 10 : 24}" stroke="${V('ink')}" stroke-width="${a % 4 ? 2 : 4}"/>` + (a % 4 ? '' : T(g.x + a * g.cw, g.ry + 24 + g.f + 8, a / 4, g.f + 6, 'm'));
    return s + T(g.x + 8 * g.cw, g.ry + 60 + g.f * 1.6, 'number of pages counted from the start: address / S', g.f, 'mu');
  },
  paint(k, fresh) {
    K = k; FRESH = fresh;
    const g = this.geo(), la = this.shown(k), p = la >> 2, r = la / 4;
    let s = strip16(g, la, {full: k >= 1 ? p : 0, cur: k >= 1 ? p : -1, off: k >= 2 ? p : -1});
    if (k === 2) s += from(2, (p ? brace(g.x, g.x + p * 4 * g.cw, g.y + g.h + 22, compact() ? `${p} × 4 = ${p * 4}` : `${p} × 4 = ${p * 4} bytes in complete pages`, 'blue', g.f, false) : '') + (la & 3 ? brace(g.x + p * 4 * g.cw, g.x + la * g.cw, g.y + g.h + 22, `+ ${la & 3}`, 'orange', g.f, false) : ''));
    if (k >= 3) {
      const x = g.x + la * g.cw, fl = k >= 4 && k !== 8; /* step 8 asks before the floor is shown */
      s += from(3, this.ruler(g, k) + `<path d="M${x} ${g.y + g.h + 14}V${g.ry - 32}" class="wire" style="stroke:${V('slate')}"/>`);
      s += fl ? (r !== p ? `<path d="M${x} ${g.ry - 15}H${g.x + p * 4 * g.cw + 18}" stroke="${V('blue')}" stroke-width="4" marker-end="url(#a-blue)"/>` + T(x + 8, g.ry - 24, r, g.f, 'm mu', 'start') : '') + this.marker(g, p, p, 'blue') : from(3, this.marker(g, r, r, 'ink'));
    }
    finish(g.vw, g.vh, s, `Logical memory in one row. ${pageN(p)} before address ${la}.` + (k >= 3 ? ` Address divided by page size is ${r}${k === 8 ? '' : `; the floor is ${p}`}.` : ''));
  },
  async play(k) {
    const g = this.geo(), v = calc();
    if (k === 1) for (let i = 0; i < v.p; i++) { const e = add(R(g.x + i * 4 * g.cw + 1, g.y - 12, 4 * g.cw - 2, g.h + 24, V('blue'), V('blue'), 3, 12, 'fill-opacity=".2"') + T(g.x + (i * 4 + 2) * g.cw, g.y + g.h * .72, i + 1, g.h * .7, 'm fB')); await tween(280, t => e.setAttribute('opacity', t)); await wait(320); e.lastChild.remove(); }
    if ((k === 4 || k === 9) && v.d) { const m = add(this.marker(g, v.la / 4, '', 'blue')), dx = -v.d * g.cw; await tween(900, t => m.setAttribute('transform', `translate(${dx * t},0)`)); }
  },
  text(k) {
    const v = calc(), {la, p, d} = v, q = la / 4, cols = [4, 7, 8].filter(x => x !== la).concat(la).sort((x, y) => x - y), m = f => cols.map(x => x === la ? [f(x)] : f(x));
    say(...[
      [`Which page contains address ${la}?`, `The CPU generates LA = ${la}. The page size is S = 4 bytes.`, ask('n0', `How many complete pages come before address ${la}?`, [0, 1, 2, 3].map(i => [i, i === p ? `Correct. ${i ? `${i} × 4 = ${i * 4} bytes come before page ${i}.` : 'Page 0 is the first page.'}` : 'Not quite. Count only pages that end before the address.']))],
      [`${pageN(p)[0].toUpperCase() + pageN(p).slice(1)} before the address`, `The address is in page ${p}. The count equals the page number, because pages are numbered from 0.`, ask('n1', `Which calculation gives the number of complete pages before address ${la}?`, [[`${la} / 4`, 'Correct. Division counts groups of 4 bytes.'], [`${la} − 4`, 'Subtraction removes only one group.'], [`${la} × 4`, 'Multiplication gives a larger number, not a count of groups.']])],
      ['Group the bytes before the address into pages', `${la} bytes come before address ${la}: ${pageN(p)} of 4 bytes and ${bytes(d)} more.`],
      ['Division counts the groups', `${la} ÷ 4 = ${q}. The ruler shows the address at ${q} pages from the start.`, ask('n3', `${la} ÷ 4 = ${q}. How is a whole page number obtained from this value?`, [['Round to the nearest', 'Not in general. For address 7, 1.75 would round to 2, but page 2 begins at address 8.'], ['Keep the whole part', 'Correct. Only complete pages are counted.']])],
      ['Keep complete pages only', 'The floor ⌊x⌋ is the largest integer not greater than x. It moves the marker back to the last page boundary.'],
      ['General formula', 'p is the page number. The formula applies to any valid logical address.'],
      [`Substitute LA = ${la} and S = 4`, `The result is page ${p}, the page that is outlined in the diagram.`],
      ['The page number counts complete pages before the address', 'Division counts pages, and floor discards the incomplete one. The count equals the page number because pages are numbered from 0.', null, true],
      ['Check your understanding', '', ask('n8', 'Consider logical address 7. Why must we use floor instead of rounding?', [['1.75 rounds to 2', 'Correct. 7 / 4 = 1.75 would round to 2, but page 2 begins at address 8.'], ['1.75 rounds to 1', 'Not quite. 1.75 is nearer to 2 than to 1.'], ['No difference', 'Not here. 1.75 is rounded up, while the floor keeps 1.']])],
      ['Address 7 is in page 1, not page 2', '⌊7 / 4⌋ = ⌊1.75⌋ = 1. Page 2 begins at address 8. Rounding would give the wrong page.', null, true]][k]);
    cards([
      card('Observation', '', k >= 1 && htab([['Address', m(x => x)], ['Complete pages', m(x => x >> 2)], ['Page', m(x => x >> 2)]])),
      card('Derivation', '', k >= 2 && wk(`${col('B', la)} = ${col('B', p)} × 4 + ${col('O', d)}`), k >= 3 && wk(`${la} ÷ 4 = ${q}`), k >= 4 && k !== 8 && wk(`⌊${q}⌋ = ${col('B', p)}`)),
      card('General formula', '', k >= 5 && gen('p = ⌊LA / S⌋'), k >= 6 && k !== 8 && wk(`⌊${sb(0, 'LA', la, 'B')} / ${sb(1, 'S', 4)}⌋ ${lt(2, `= ${col('B', p)}`)}`))], k >= 8 ? 1 : undefined);
  },
  tools: addrTool
});

const Offset = Screen({
  title: 'Determining the offset', example: k => k === 9 ? {la: 4, phys: null} : null,
  scene: k => k === 9 ? 'Start at the first byte of page 0 and move 4 bytes. This leads to logical address 4.' : `Address ${X.la} is in page p = ${X.la >> 2}. The offset d is its distance in bytes from the first byte of the page.`,
  guide: () => `How far is address ${X.la} from the start of its page?`,
  last: 9, geo: stripGeo,
  paint(k, fresh) {
    K = k; FRESH = fresh;
    const g = this.geo(), v = calc(), {la, p, d} = v, bx = g.x + p * 4 * g.cw, y = g.y + g.h + 26;
    const chk = k === 9, dRow = k >= 7 && !chk;
    let s = strip16(g, la, {cur: p, off: k >= 1 ? p : -1, full: k >= 2 && k < 7 ? p : 0, dRow});
    if (k >= 2 && k < 7) s += from(2, `<path d="M${bx} ${g.y + g.h + 14}V${g.ry + 10}" stroke="${V('blue')}" stroke-width="3" stroke-dasharray="6 6"/>` + T(Math.max(bx, g.x + 70), g.ry + 14 + g.f, compact() ? `base ${p * 4}` : `page base address ${p} × 4 = ${p * 4}`, g.f, 'bold fB', p > 1 ? 'middle' : 'start'));
    if (k >= 1 && k < 7) s += d ? `<path d="M${bx + 3} ${y + 22}H${bx + d * g.cw - 4}" class="flow sO" marker-end="url(#a-orange)"/>` + T(bx + d * g.cw + 14, y + 32, `${bytes(d)}`, g.f + 2, 'bold fO', 'start') : T(bx + 10, y + 32, '0 bytes: the first byte of the page', g.f, 'bold fO', 'start');
    if (chk) { const x0 = g.x, z = 4 * g.cw; s += `<path d="M${x0 + 3} ${y + 22}H${x0 + z + g.cw / 2 - 4}" class="flow sO" marker-end="url(#a-orange)"/>` + T(x0 + z / 2, y + 30 + g.f * 1.3, 'distance of 4 bytes', g.f, 'bold fO') + T(x0 + z + g.cw / 2 + 14, y + 32, compact() ? 'first byte of page 1' : 'first byte of the next page: page 1, offset 0', g.f, 'bold fR', 'start'); }
    if (dRow && !compact()) s += from(7, T(g.x + 8 * g.cw, g.ry + 40, 'The offset restarts at 0 in every page', g.f + 2, 'bold'));
    finish(g.vw, g.vh, s, `Address ${la} is ${bytes(d)} after the first byte of page ${p}, which has address ${p * 4}.`);
  },
  async play(k) {
    const g = this.geo(), v = calc();
    if (k === 1) for (let c = 0; c < v.d; c++) { const e = add(R(g.x + (v.p * 4 + c) * g.cw + 2, g.y, g.cw - 4, g.h, V('orange'), V('orange'), 4, 7, 'fill-opacity=".35"') + T(g.x + (v.p * 4 + c + .5) * g.cw, g.y + g.h + g.f + 22, c + 1, g.f + 6, 'm fO')); await tween(300, t => e.setAttribute('opacity', t)); await wait(250); }
    if (k === 2) for (let i = 0; i < v.p; i++) { const e = add(R(g.x + i * 4 * g.cw + 1, g.y - 12, 4 * g.cw - 2, g.h + 24, V('blue'), V('blue'), 3, 12, 'fill-opacity=".2"') + T(g.x + (i * 4 + 2) * g.cw, g.y + g.h * .66, '+ 4', g.h * .4, 'm fB')); await tween(260, t => e.setAttribute('opacity', t)); await wait(200); }
  },
  text(k) {
    const v = calc(), {la, p, d} = v, b = p * 4, s0 = Math.max(0, Math.min(11, la - 2)), cols = [0, 1, 2, 3, 4].map(i => s0 + i), m = f => cols.map(x => x === la ? [f(x)] : f(x));
    say(...[
      [`Where is address ${la} inside page ${p}?`, `Address ${la} is in page p = ${p}. The offset d is the distance in bytes from the first byte of the page.`, ask('o0', `How far is address ${la} from the beginning of page ${p}?`, [0, 1, 2, 3, 4].map(i => [i, i === d ? 'Correct.' : i === 4 ? 'Not possible. A distance of 4 bytes is already the next page.' : 'Not quite. The first byte of the page has distance 0.']))],
      [`The address is ${bytes(d)} from the page start`, `${d ? `Orange cells are the bytes of page ${p} before address ${la}.` : 'It is the first byte of the page.'}`, ask('o1', `At which address does page ${p} begin?`, [...new Set([p, b, la + 4])].sort((x, y) => x - y).map(x => [x, x === b ? `Correct. ${p} × 4 = ${b}.` : x === p ? 'This is the page number. Each page before it has 4 bytes.' : 'This lies after the selected address.']))],
      [`Page ${p} begins at address ${b}`, `${p ? `Page ${p} begins after ${pageN(p)}.` : 'Page 0 is the first page, so no complete page comes before it.'} Its base address is ${p} × 4 = ${b}.`],
      ['Subtract the page base address', `${la} − ${b} = ${d}. Subtraction removes all complete pages; what is left is the offset.`],
      ['The same value is a remainder', `It is the remainder of ${la} ÷ 4. The operator mod gives the remainder.`],
      ['General formulas', 'Both forms give the same offset for every valid address.'],
      [`Substitute LA = ${la}, p = ${p} and S = 4`, 'Both forms agree with the distance in the diagram.'],
      ['The offset is a position inside the page', 'Subtraction removes all complete pages; the remainder is what is left. The offset restarts at 0 in every page, so 0 ≤ d ≤ S − 1.', null, true],
      ['Check your understanding', 'S = 4 bytes.', ask('o8', 'The page size is 4 bytes. Can an offset equal 4?', [['Yes', 'No. Offsets are 0 to 3. A distance of 4 bytes is the first byte of the next page.'], ['No', 'Correct. Offsets are 0 to 3. A distance of 4 bytes is the first byte of the next page.']])],
      ['An offset can never equal S', 'Offsets are 0 to 3. A distance of 4 bytes is the first byte of the next page: address 4 has page number 1 and offset 0.', null, true]][k]);
    cards([
      card('Observation', '', k >= 1 && htab([['Address', m(x => x)], ['Distance', m(x => x % 4)]])),
      card('Derivation', '', k >= 2 && wk(`${col('B', p)} × 4 = ${col('B', b)}`), k >= 3 && wk(`${la} − ${b} = ${col('O', d)}`), k >= 4 && wk(`${la} mod 4 = ${col('O', d)}`)),
      card('General formulas', '', k >= 5 && gen('page base address = p × S').replace('gen', 'gen sm'), k >= 5 && gen('d = LA − p × S = LA mod S').replace('gen', 'gen sm'), k >= 6 && wk(`${sb(0, 'LA', la, 'B')} − ${sb(1, 'p', p, 'B')} × ${sb(2, 'S', 4)} ${lt(3, `= ${col('O', d)}`)}`) + ' ' + wk(`${sb(1, 'LA', la, 'B')} mod ${sb(2, 'S', 4)} ${lt(4, `= ${col('O', d)}`)}`))], k === 9 ? 1 : undefined);
  },
  tools: addrTool
});

/* ---------- the frame number can only be looked up ---------- */
const Lookup = Screen({
  title: 'Determining the frame number', example: k => k >= 7 ? {la: 9, moved: null, phys: null} : null,
  scene: k => k >= 7 ? 'Logical address 9, page size S = 4 bytes, default page table.' : `Address ${X.la} is in page p = ${X.la >> 2}, at offset d = ${X.la & 3}. The page is stored in one frame of physical memory.`,
  guide: k => k >= 7 ? 'Which frame contains logical address 9?' : `In which frame is page ${X.la >> 2} stored?`,
  last: 8,
  geo: () => compact() ? {vw: 760, vh: 760, f: 19, px: 16, pw: 180, py: 60, ph: 100, tb: {x: 280, y: 130, w: 190, hh: 40, rh: 64, f: 19}, fx: 560, fw: 184, fy: 60, fh: 82}
    : {vw: 1840, vh: 660, f: 25, px: 60, pw: 400, py: 62, ph: 148, tb: {x: 770, y: 116, w: 300, hh: 54, rh: 100, f: 26}, fx: 1380, fw: 400, fy: 50, fh: 75},
  paint(k, fresh) {
    if (k === 7) k = 1; /* the question step shows only the mapping */
    K = k; FRESH = fresh;
    const g = this.geo(), v = calc(), c = compact(), bh = g.ph - 22, fh = g.fh - 10;
    let s = T(g.px, 36, 'Pages', g.f, 'bold', 'start') + T(g.fx, 32, 'Frames', g.f, 'bold', 'start');
    const P = i => g.py + i * g.ph + bh / 2, F = f => g.fy + f * g.fh + fh / 2, tx = g.tb.x, te = tx + g.tb.w;
    for (let i = 0; i < 4; i++) {
      const on = i === v.p, one = `M${g.px + g.pw + 6} ${P(i)}C${tx - (c ? 30 : 140)} ${P(i)} ${tx - (c ? 50 : 160)} ${ptY(g.tb, i)} ${tx - 6} ${ptY(g.tb, i)}`, two = `M${te + 4} ${ptY(g.tb, i)}C${te + (c ? 50 : 160)} ${ptY(g.tb, i)} ${g.fx - (c ? 40 : 150)} ${F(v.pt[i])} ${g.fx - 8} ${F(v.pt[i])}`;
      if (k >= 1) { const act = on && k >= 2, act2 = on && k >= 3; s += from(1, act ? '' : `<path d="${one}" fill="none" stroke="#8fb0ea" stroke-width="3"/>`) + from(1, act2 ? '' : `<path d="${two}" fill="none" stroke="#7fbf9f" stroke-width="3"/>`); if (on) s += (act ? wire('i', one, 'blue', true) : `<path id="w-i" d="${one}" fill="none"/>`) + (act2 ? wire('r', two, 'green', true) : `<path id="w-r" d="${two}" fill="none"/>`); }
      s += `<g data-la="${i * 4 + (X.la & 3)}">${R(g.px, g.py + i * g.ph, g.pw, bh, on ? V('blue') : V('blueT'), on ? V('blue') : '#a9c3f3', 3, 12, 'class="hot"')}${T(g.px + g.pw / 2, P(i) + (c ? -4 : 9), 'Page ' + i + (c ? '' : `: ${LETTERS.slice(i * 4, i * 4 + 4).split('').join(' ')}`), g.f + (c ? 0 : 2), 'bold ' + (on ? 'w' : ''))}${c ? T(g.px + g.pw / 2, P(i) + 24, LETTERS.slice(i * 4, i * 4 + 4).split('').join(' '), g.f, 'm ' + (on ? 'w' : '')) : ''}</g>`;
    }
    s += ptab(g.tb, {pt: v.pt, sel: k >= 2 ? v.p : -1});
    for (let f = 0; f < 8; f++) { const pg = v.pt.indexOf(f), oth = OTHERS.includes(f), on = k >= 3 && f === v.f; s += R(g.fx, g.fy + f * g.fh, g.fw, fh, on ? V('green') : oth ? LOOK[RESERVED.includes(f) ? 'os' : 'oth'][0] : pg >= 0 ? V('greenT') : '#fff', on ? V('green') : pg >= 0 ? '#7fbf9f' : V('slate'), on ? 4 : 2, 10, pg < 0 && !oth ? 'stroke-dasharray="8 6"' : '') + T(g.fx + 16, F(f) + (c ? -4 : 9), 'Frame ' + f, g.f, 'bold ' + (on ? 'w' : pg < 0 ? 'mu' : ''), 'start') + T(c ? g.fx + 16 : g.fx + g.fw - 18, F(f) + (c ? 20 : 9), pg >= 0 ? 'page ' + pg : owner(f), g.f - 2, on ? 'w' : 'mu', c ? 'start' : 'end'); }
    finish(g.vw, g.vh, s, 'Mapping: ' + v.pt.map((f, i) => `page ${i} to frame ${f}`).join(', '));
  },
  async play(k) { const v = calc(); if (k === 2) await travel('i', v.p, 'blue', 900); if (k === 3) await travel('r', v.f, 'green', 900); if (k === 8) { await travel('i', v.p, 'blue', 900); await travel('r', v.f, 'green', 900); } },
  text(k) {
    const v = calc(), {la, p, d, f, pt} = v, c9 = calc(9), nt = lookupText(p, pt, PT0, S);
    say(...[
      [`Page ${p} is stored in one frame. Which one?`, `Address ${la} is in page p = ${p}, at offset d = ${d}. Page ${p} is stored in one frame of physical memory.`, ask('k0', `Can the frame number of page ${p} be calculated from its page number?`, [['Yes', 'Test it: look for a rule in the mapping.'], ['No', 'Test it: look for a rule in the mapping.']])],
      ['No arithmetic rule links pages and frames', `${pred('k0', 1)}Pages 0, 1, 2, 3 are in frames ${pt.join(', ')}. The operating system chose the frames.`],
      ['Use the page number as the index', `p = ${p} selects entry ${p} of the page table.`],
      ['Read the stored frame number', `Entry ${p} contains ${f}, so page ${p} is in frame ${f}.`],
      ['General rule', 'f is the frame number. It is looked up, not calculated. In this simplified model, each page-table entry displays only the frame number. Real page-table entries may also contain validity, protection, reference and modification bits.'],
      [`Substitute p = ${p}`, `PageTable[${p}] = ${f}.`, X.moved === p ? ask('k5m', `Page ${p} is now in frame 7. Which values changed?`, [['f and PA', 'Correct. The table entry changed. p and d depend only on LA and S.'], ['p and d', 'Not quite. LA and S did not change.'], ['All four', 'Not quite. p and d depend only on LA and S.']]) : ask('k5', `What changes if page ${p} moves to another frame? Predict, then move it.`)],
      [this.note ? 'Moving a page changes its table entry, not the program' : 'The page table is indispensable', (this.note || 'The frame number is looked up, not calculated. It records where the operating system placed the page.') + ' Without the page table, p and d can be found, but f and PA cannot.', null, true],
      ['Check your understanding', '', ask('k7', 'Which frame contains logical address 9?', [...new Set([c9.f, 2, pt[1]])].sort((a, b) => a - b).map(x => [x, x === c9.f ? `Correct. p = ⌊9 / 4⌋ = 2 and PageTable[2] = ${c9.f}.` : x === 2 ? 'This is the page number. Read the table entry with this index.' : 'This entry belongs to page 1. Address 9 is in page ⌊9 / 4⌋ = 2.']))],
      [`Address 9 is in frame ${c9.f}`, `p = ⌊9 / 4⌋ = 2. PageTable[2] = ${c9.f}.`, null, true]][k]);
    const o = PT0[p];
    cards([
      card('Observation', '', k >= 1 && k !== 7 && htab([['Page', [0, 1, 2, 3].map(i => i === p ? [i] : i)], ['Frame', pt.map((x, i) => i === p ? [x] : x)]]), k >= 5 && X.moved === p && `<p>Before the move: frame ${o}, PA ${o * 4 + d}. Now: frame ${f}, PA ${f * 4 + d}.</p>`),
      card('Derivation', '', k >= 2 && k !== 7 && wk(`${col('B', `p = ${p}`)} → entry ${p}`), k >= 3 && k !== 7 && wk(`entry ${p} → ${col('G', `frame ${f}`)}`)),
      card('General rule', '', k >= 4 && gen('f = PageTable[p]'), k >= 5 && k !== 7 && wk(`<span class="P">PageTable</span>[${sb(0, 'p', p, 'B')}] ${lt(1, `= ${col('G', f)}`)}`))]);
  },
  tools: () => addrTool() + moveTool()
});

/* ---------- skip whole frames, then move into the frame ---------- */
const BaseAddress = Screen({
  title: 'Frame base address and physical address', example: k => k >= 7 ? {phys: 19, la: 11, moved: null} : null,
  scene: () => { const a = X.phys ?? calc().pa; return `Known: f = ${a >> 2}, d = ${a & 3}, S = 4 bytes. The frame base address is the address of the first byte of the frame.`; },
  guide: () => 'What is the physical address of the selected byte?',
  last: 8,
  geo: () => compact() ? {vw: 760, vh: 620, x: 24, cw: 44, ch: 70, per: 16, my: [170, 420], f: 20} : {vw: 1840, vh: 560, x: 24, cw: 56, ch: 118, per: 32, my: [236], f: 25},
  at: Motivation.at,
  pa: () => X.phys ?? calc().pa,
  hop(g, f, t = 1) { /* one jump over frame f */ const [x, y] = this.at(g, f * 4), w = 4 * g.cw, L = 2 * w; return `<path d="M${x + 4} ${y - 34}C${x + w * .25} ${y - 34 - g.cw * 1.35} ${x + w * .75} ${y - 34 - g.cw * 1.35} ${x + w - 4} ${y - 38}" class="flow sG" ${t < 1 ? `stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - t)}"` : 'marker-end="url(#a-green)"'}/>` + T(x + w / 2, y - 42 - g.cw * 1.02 - 8, '+ 4', g.f, 'm fG'); },
  paint(k, fresh) {
    K = k; FRESH = fresh;
    const g = this.geo(), pt = table(), pa = this.pa(k), f = pa >> 2, d = pa & 3, b = f * 4, [bx, by] = this.at(g, b);
    let s = T(g.x, 34, 'Physical memory: 32 bytes', g.f + 1, 'bold', 'start');
    for (let i = 0; i < 8; i++) { const [x, y] = this.at(g, i * 4), on = i === f; if (on || (k >= 2 && k !== 7 && i < f)) s += R(x - 1, y - 8, 4 * g.cw + 2, g.ch + 16, V('greenT'), on ? V('green') : 'none', 4, 10); s += T(x + 2 * g.cw, y - 14, 'Frame ' + i, g.f - 3, on ? 'bold fG' : 'mu'); }
    for (let a = 0; a < 32; a++) { const [x, y] = this.at(g, a), pg = pt.indexOf(a >> 2), oth = OTHERS.includes(a >> 2); s += cell(x, y, g.cw, g.ch, a, pg >= 0 ? LETTERS[pg * 4 + (a & 3)] : '', a === pa && k !== 7 ? 'pa' : a >> 2 === f && (a & 3) < d && k >= 3 && k !== 7 ? 'off' : a === b && k >= 1 && k !== 7 ? 'base' : oth ? (RESERVED.includes(a >> 2) ? 'os' : 'oth') : pg < 0 ? 'free' : '', `data-pa="${a}"`); }
    if (k === 1) for (let i = 0; i < 8; i++) { const [x, y] = this.at(g, i * 4); s += from(1, `<path d="M${x + g.cw / 2} ${y + g.ch + 52}v-30" stroke="${V('green')}" stroke-width="4" marker-end="url(#a-green)"/>` + T(x + g.cw / 2, y + g.ch + 56 + g.f, i * 4, g.f + 3, 'm fG')); }
    if (k >= 2 && k !== 7) for (let i = 0; i < f; i++) s += this.hop(g, i);
    if (k >= 2 && k !== 7) s += `<path d="M${bx + g.cw / 2} ${by + g.ch + 52}v-30" stroke="${V('green')}" stroke-width="4" marker-end="url(#a-green)"/>` + T(Math.max(g.x, bx - g.cw), by + g.ch + 58 + g.f, `frame base address ${f} × 4 = ${b}`, g.f, 'bold fG', f > 5 ? 'end' : 'start').replace(f > 5 ? `x="${Math.max(g.x, bx - g.cw)}"` : '~', f > 5 ? `x="${bx + 4 * g.cw}"` : '~');
    if (k >= 3 && k !== 7) s += (d ? `<path d="M${bx + 4} ${by + g.ch + 86 + g.f}H${bx + d * g.cw + g.cw / 2}" class="flow sO" marker-end="url(#a-orange)"/>` : '') + T(d ? bx + (d + .5) * g.cw + 16 : bx, by + g.ch + 95 + g.f, `+ ${d}`, g.f + 2, 'bold fO', 'start');
    finish(g.vw, g.vh, s, `Physical memory. Frame ${f} begins at address ${b}. The selected byte is at offset ${d}, physical address ${pa}.`);
  },
  async play(k) {
    const g = this.geo(), pa = this.pa(k), f = pa >> 2, d = pa & 3, [bx, by] = this.at(g, f * 4);
    if (k === 2 || k === 8) for (let i = 0; i < f; i++) { const e = add(''); await tween(380, t => { e.innerHTML = this.hop(g, i, Math.min(.999, t)); }); }
    if (k === 3 || k === 8) for (let c = 0; c < d; c++) { const e = add(R(bx + c * g.cw + 2, by, g.cw - 4, g.ch, V('orange'), V('orange'), 4, 7, 'fill-opacity=".35"')); await tween(300, t => e.setAttribute('opacity', t)); await wait(180); }
  },
  text(k) {
    const pt = table(), pa = X.phys ?? calc().pa, Tx = frameText(pa, S, pt, LETTERS, OTHERS), {f, d, base} = Tx, s0 = Math.max(0, Math.min(3, f - 2)), F = [0, 1, 2, 3, 4].map(i => s0 + i);
    say(...[
      [`Where does frame ${f} begin?`, `f = ${f}, d = ${d}, S = 4 bytes. The frame base address is the address of the first byte of the frame.`, ask('b0', `At which physical address does frame ${f} begin?`, [...new Set([f, base, base + d])].sort((x, y) => x - y).map(x => [x, x === base ? `Correct. ${f ? `${f} × 4 = ${base}.` : 'Frame 0 is the first frame.'}` : x === f ? 'This is the frame number. Each frame before it has 4 bytes.' : 'This is the selected byte, not the first byte of the frame.']))],
      ['Frames begin at multiples of 4', `${Tx.observation} ${Tx.status}`],
      [f ? `Skip ${f} complete frame${f === 1 ? '' : 's'}` : 'No frame has to be skipped', `${Tx.skip} The frame base address is ${base}.`],
      [d ? `Move ${bytes(d)} into the frame` : 'The offset is 0', `${Tx.move} The physical address is ${pa}.`, ask('b3', 'Which formula combines skipping whole frames and moving into the frame?', [['f × S + d', 'Correct. Multiplication skips the frames, addition moves into the frame.'], ['f + d', 'The frames before f have S bytes each, so f must be multiplied by S.'], ['(f + d) × S', 'The offset counts single bytes, not frames.']])],
      ['General formulas', 'Multiplication locates the frame; addition locates the byte.'],
      [`Substitute f = ${f}, S = 4 and d = ${d}`, `The result is physical address ${pa}. Select any byte to test the formula.`],
      ['Multiplication skips frames; addition moves into the frame', 'The offset is unchanged because a page is stored as one block in a frame of equal size.', null, true],
      ['Check your understanding', 'S = 4 bytes.', ask('b7', 'Now consider frame 4 and offset 3. What is the physical address of the last byte in this frame?', [[7, 'Multiply the frame number by S before adding the offset.'], [16, 'This is the frame base address. Add the offset.'], [19, 'Correct. 4 × 4 + 3 = 19, the last byte of frame 4.']])],
      ['4 × 4 + 3 = 19', 'Physical address 19 is the last byte of frame 4.', null, true]][k]);
    cards([
      card('Observation', '', k >= 1 && k !== 7 && htab([['Frame', F.map(x => x === f ? [x] : x)], ['First address', F.map(x => x === f ? [x * 4] : x * 4)]])),
      card('Derivation', '', k >= 2 && k !== 7 && wk(`${col('G', f)} × 4 = ${col('G', base)}`), k >= 3 && k !== 7 && wk(`${base} + ${col('O', d)} = ${col('G', pa)}`)),
      card('General formulas', '', k >= 4 && gen('frame base address = f × S').replace('gen', 'gen sm'), k >= 4 && gen('PA = f × S + d'), k >= 5 && k !== 7 && wk(`${sb(0, 'f', f, 'G')} × ${sb(1, 'S', 4)} + ${sb(2, 'd', d, 'O')} ${lt(3, `= ${col('G', pa)}`)}`))], k === 8 ? 1 : undefined);
  },
  tools: () => addrTool() + moveTool()
});

/* ---------- which bits number the page, which number the byte ---------- */
const bitBox = (x, y, w, h, t, c) => R(x + 3, y, w - 6, h, c ? V(c + 'T') : '#fff', c ? V(c) : V('slate'), c ? 4 : 2, 9) + T(x + w / 2, y + h * .68, t, h * .52, 'm ' + (c ? 'f' + c[0].toUpperCase() : 'mu'));
const BinaryFields = Screen({
  title: 'Binary address fields', example: k => k >= 11 ? {sys: 64} : null,
  scene: k => k >= 11 ? 'A different system: logical address space 64 bytes, page size S = 8 bytes.' : 'The logical address has m bits, the physical address has k bits, and the offset has n bits.',
  guide: () => 'Which bits number the page, and which number the byte?',
  last: 12, up: null, lo: null,
  geo: () => compact() ? {vw: 760, vh: 840, f: 20, gx: 90, gy: 56, gw: 164, gh: 78, bz: 30, lx: 40, ly: 450, bw: 92, bh: 76, py: 670} : {vw: 1840, vh: 640, f: 25, gx: 136, gy: 74, gw: 196, gh: 134, bz: 42, lx: 1080, ly: 96, bw: 136, bh: 110, py: 396},
  paint(k, fresh) {
    K = k; FRESH = fresh;
    if (k >= 11) { this.paint64(k); return; }
    const g = this.geo(), up = this.up ?? k >= 1, lo = this.lo ?? k >= 2, v = calc();
    let s = T(g.gx, 32, 'The 16 logical addresses, one page per row', g.f, 'bold', 'start');
    for (let i = 0; i < 4; i++) {
      s += T(g.gx - 14, g.gy + i * g.gh + g.gh * .55, 'Page ' + i, g.f - 1, up ? 'bold fB' : 'mu', 'end');
      for (let c = 0; c < 4; c++) {
        const a = i * 4 + c, x = g.gx + c * g.gw, y = g.gy + i * g.gh, w = g.gw - 10, h = g.gh - 12, me = a === v.la, bw = g.bz * 1.24, y2 = y + h * .42, bh = h * .5;
        s += `<g data-la="${a}">${R(x, y, w, h, '#fff', me ? V('blue') : V('line'), me ? 4 : 2, 10, 'class="hot"')}${T(x + w / 2, y + h * .32, a, g.f - 3, 'm mu')}${up ? R(x + w / 2 - bw - 3, y2, bw, bh, V('blueT'), 'none', 0, 6) : ''}${lo ? R(x + w / 2 + 3, y2, bw, bh, V('orangeT'), 'none', 0, 6) : ''}${T(x + w / 2 - bw / 2 - 3, y2 + bh * .76, bin(i, 2), g.bz, 'm ' + (up ? 'fB' : ''))}${T(x + w / 2 + bw / 2 + 3, y2 + bh * .76, bin(c, 2), g.bz, 'm ' + (lo ? 'fO' : ''))}</g>`;
      }
    }
    const field = (y, n, total, bitsT, c1, name, count) => {
      const kn = k >= total, off = k >= 6, hi = k >= (c1 === 'blue' ? 7 : 8); let r = T(g.lx, y - 18, name, g.f, 'bold', 'start');
      for (let i = 0; i < n; i++) { const isO = i >= n - 2; r += kn ? bitBox(g.lx + i * g.bw, y, g.bw, g.bh, bitsT[i], isO ? (off ? 'orange' : '') : hi ? c1 : '') : ''; }
      if (!kn) r += T(g.lx, y + g.bh * .6, 'how many bits?', g.f, 'mu', 'start');
      if (kn && !off) r += brace(g.lx, g.lx + n * g.bw, y + g.bh + 14, count, 'ink', g.f, false);
      if (off) r += (hi ? brace(g.lx, g.lx + (n - 2) * g.bw, y + g.bh + 14, c1 === 'blue' ? 'm − n = 2 bits' : 'k − n = 3 bits', c1, g.f, false) : '') + brace(g.lx + (n - 2) * g.bw, g.lx + n * g.bw, y + g.bh + 14, 'n = 2 bits', 'orange', g.f, false);
      return r;
    };
    s += field(g.ly, 4, 4, bin(v.la, 4), 'blue', `Logical address ${v.la}`, 'm = 4 bits, 16 values') + field(g.py, 5, 5, bin(v.pa, 5), 'green', `Physical address ${v.pa}`, 'k = 5 bits, 32 values');
    finish(g.vw, g.vh, s, 'Logical addresses 0 to 15 in binary. The upper two bits equal the page number, the lower two bits equal the offset.');
  },
  /* comparison system: 64 bytes, S = 8, drawn as 8 pages of 8 addresses */
  paint64(k) {
    const g = this.geo(), c = compact(), w = c ? 78 : 96, h = c ? 44 : 66, x0 = g.gx + (c ? 6 : 0), on = k === 12, la = 13, b = bin(la, 6), bw = c ? 92 : 112;
    let s = T(g.gx, 32, 'The 64 logical addresses, one page per row', g.f, 'bold', 'start');
    for (let i = 0; i < 8; i++) { s += T(g.gx - 14, g.gy + i * h + h * .55, 'Page ' + i, g.f - 2, on ? 'bold fB' : 'mu', 'end'); for (let j = 0; j < 8; j++) { const a = i * 8 + j; s += R(x0 + j * w, g.gy + i * h, w - 6, h - 8, '#fff', a === la ? V('blue') : V('line'), a === la ? 4 : 2, 7) + T(x0 + j * w + (w - 6) / 2, g.gy + i * h + h * .58, a, g.f - 3, 'm' + (a === la ? ' fB' : ' mu')); } }
    const y = c ? g.ly + 40 : 200; s += T(g.lx, y - 20, `Logical address ${la} in this system`, g.f, 'bold', 'start');
    if (on) s += from(12, [...b].map((t, i) => bitBox(g.lx + i * bw, y, bw, g.bh, t, i < 3 ? 'blue' : 'orange')).join('') + brace(g.lx, g.lx + 3 * bw, y + g.bh + 14, 'page number: 3 bits', 'blue', g.f, false) + brace(g.lx + 3 * bw, g.lx + 6 * bw, y + g.bh + 14, 'n = 3 bits', 'orange', g.f, false) + T(g.lx, y + g.bh + (c ? 90 : 120), 'm = 6 bits, 64 values', g.f, 'bold', 'start'));
    else s += T(g.lx, y + g.bh * .6, 'how many bits?', g.f, 'mu', 'start');
    finish(g.vw, g.vh, s, 'Comparison system with 64 logical addresses in 8 pages of 8 bytes.' + (on ? ' An address has 6 bits: 3 page-number bits and 3 offset bits.' : ''));
  },
  text(k) {
    say(...[
      ['Look for a pattern in the bits', 'm: bits in LA. k: bits in PA. n: bits in the offset.', ask('i0', 'Which bits are constant within a page? Which bits repeat in every page?')],
      ['The upper bits equal the page number', 'They stay constant inside a row and change only from one page to the next.'],
      ['The lower bits equal the offset', 'They repeat in every page: 00, 01, 10, 11.', ask('i2', 'Which bits change when going from address 11 to address 12?', [['Lower bits only', '1011 becomes 1100. A page boundary is crossed, so the upper bits change too.'], ['Upper and lower bits', 'Correct. 1011 becomes 1100: the page number increases and the offset returns to 00.']])],
      ['Each extra bit doubles the number of values', 'b bits represent 2 raised to b values.', ask('i3', 'How many bits are needed to number 16 logical addresses?', [[3, '3 bits give only 8 values.'], [4, 'Correct. 2⁴ = 16.'], [16, '16 is the number of values. 16 bits would give 65,536 values.']])],
      ['A logical address needs 4 bits', '16 bytes need 16 different addresses, and 2⁴ = 16.'],
      ['A physical address needs 5 bits', '32 bytes need 32 different addresses, and 2⁵ = 32.'],
      ['The offset needs 2 bits', 'It must number the S = 4 bytes of a page, and 2² = 4.', ask('i6', 'What do the bits that are not offset bits number?', [['The page or the frame', 'Correct. Pages in LA, frames in PA.'], ['The process', 'No. The address contains no process number.']])],
      ['The remaining logical bits number the page', 'Bits that are not offset bits form the page number: 4 − 2 = 2 bits, for 4 pages.'],
      ['The remaining physical bits number the frame', 'In the same way, 5 − 2 = 3 bits number the 8 frames.'],
      ['General formulas', 'log₂ converts a number of values into a number of bits.'],
      ['Splitting off the lower n bits is division by S', 'S = 2ⁿ, so the upper bits are the quotient and the lower bits are the remainder. This applies because S is a power of 2. The offset field has the same length in both addresses.', null, true],
      ['Check your understanding', 'Logical space 64 bytes, S = 8 bytes.', ask('i11', 'Logical space 64 bytes, page size 8 bytes: what are m, n and the page-number length?', [['6, 3, 3', 'Correct. log₂ 64 = 6, log₂ 8 = 3 and 6 − 3 = 3 bits.'], ['64, 8, 8', 'These are numbers of values. Use log₂ to obtain numbers of bits.'], ['6, 3, 6', 'The whole address has 6 bits. Subtract the offset bits.']])],
      ['m = 6, n = 3, page number 3 bits', 'm = log₂ 64 = 6; n = log₂ 8 = 3; 6 − 3 = 3 bits.', null, true]][k]);
    cards([
      card('Observation', '', k >= 3 && htab([['Bits', [1, 2, 3, 4, 5, 6].slice(0, k >= 11 ? 6 : 5)], ['Values', [2, 4, 8, 16, 32, 64].slice(0, k >= 11 ? 6 : 5)]])),
      ...(k >= 11 ? [card('Address lengths', '', k === 12 && wk(fm('m = log₂ 64 = ') + col('B', 6)), k === 12 && wk(fm('n = log₂ 8 = ') + col('O', 3))), card('Field lengths', '', k === 12 && wk(fm('m − n = 6 − 3 = ') + col('B', '3 bits')))] : [
      card('Address lengths', '', k >= 4 && wk(fm('2^m = 16, so m = ') + col('B', 4)), k >= 5 && wk(fm('2^k = 32, so k = ') + col('G', 5)), k >= 6 && wk(fm('2^n = S = 4, so n = ') + col('O', 2))),
      card('Field lengths', '', k >= 7 && wk(fm('m − n = 4 − 2 = ') + col('B', '2 bits')), k >= 8 && wk(fm('k − n = 5 − 2 = ') + col('G', '3 bits')))]),
      card('General formulas', '', k >= 9 && gen('n = log₂ S'), k >= 9 && gen('page-number bits = m − n').replace('gen', 'gen sm'), k >= 9 && gen('frame-number bits = k − n').replace('gen', 'gen sm'))], k === 12 ? 2 : undefined);
  },
  tools() { return EXM ? '<span class="lab">Logical address space: 64 bytes. Page size: S = 8 bytes.</span>' : `<button type="button" class="tog" data-set="up" data-v="1" aria-pressed="${this.up ?? K >= 1}">Mark upper 2 bits</button><button type="button" class="tog" data-set="lo" data-v="1" aria-pressed="${this.lo ?? K >= 2}">Mark lower 2 bits</button>` + addrTool(); },
  set(key) { this[key] = !(this[key] ?? (key === 'up' ? K >= 1 : K >= 2)); },
  enter() { this.up = this.lo = null; }
});

const BinaryTranslation = Screen({
  title: 'Binary address translation', example: k => k >= 7 ? {la: 6, moved: null, phys: null} : null,
  scene: k => k >= 7 ? 'Logical address LA = 6 = 0110₂, translated with the default page table.' : 'Logical addresses have 2 page bits and 2 offset bits. Physical addresses have 3 frame bits and 2 offset bits.',
  guide: () => `How is address ${X.la} translated without division?`,
  last: 8,
  geo: () => compact() ? {vw: 760, vh: 800, f: 20, bx: 300, bw: 84, bh: 84, y1: 70, y2: 620, tb: {x: 24, y: 280, w: 220, hh: 40, rh: 54, f: 20}, sx: 380, s1: 200, s2: 780} : {vw: 1840, vh: 640, f: 26, bx: 640, bw: 130, bh: 118, y1: 74, y2: 466, tb: {x: 90, y: 112, w: 290, hh: 46, rh: 62, f: 26}, sx: 1380, s1: 0, s2: 0},
  paint(k, fresh) {
    if (k === 7) k = 0; /* the question step shows only the address */
    K = k; FRESH = fresh;
    const g = this.geo(), v = calc(), L = bin(v.la, 4), Q = bin(v.pa, 5), full = k >= 4, bx = i => g.bx + i * g.bw; /* five columns: LA uses 1 to 4 */
    const place = (n, i, y) => T(bx(i) + g.bw / 2, y - 12, 2 ** n, g.f - 4, 'm mu');
    let s = T(bx(0) - (compact() ? 6 : 24), g.y1 + g.bh * .62, 'LA', g.f + 8, 'bold ', 'start') + T(bx(0) - (compact() ? 6 : 24), g.y2 + g.bh * .62, 'PA', g.f + 8, 'bold', 'end');
    for (let i = 0; i < 4; i++) s += place(3 - i, i + 1, g.y1) + bitBox(bx(i + 1), g.y1, g.bw, g.bh, L[i], k >= 1 ? (i < 2 ? 'blue' : 'orange') : '');
    for (let i = 0; i < 5; i++) { const o = i > 2, on = k >= 3 && !o || full && o; s += place(4 - i, i, g.y2) + bitBox(bx(i), g.y2, g.bw, g.bh, on ? Q[i] : '?', on ? (o ? 'orange' : 'green') : ''); }
    const ry = ptY(g.tb, v.p), te = g.tb.x + g.tb.w, m = g.y1 + g.bh, px = bx(2), fx = bx(1) + g.bw / 2, lane = te + (compact() ? 26 : 60);
    s += wire('pt', `M${px} ${m + 8}V${m + (compact() ? 40 : 34)}H${lane}V${ry - 8}H${te + 8}`, 'blue', k >= 2) + wire('tf', `M${te + 4} ${ry + 12}H${fx}V${g.y2 - 40}`, 'green', k >= 3) + wire('d1', `M${bx(3) + g.bw / 2} ${m + 8}V${g.y2 - 40}`, 'orange', full) + wire('d2', `M${bx(4) + g.bw / 2} ${m + 8}V${g.y2 - 40}`, 'orange', full);
    s += ptab(g.tb, {pt: v.pt, sel: k >= 2 ? v.p : -1, bits: true});
    const sum = (b, t) => [...b].map((x, i) => x === '1' ? 2 ** (b.length - 1 - i) : 0).filter(Boolean).join(' + ') + (b.replace(/0/g, '').length > 1 ? ` = ${t}` : b.includes('1') ? '' : '0');
    if (!compact()) {
      s += T(g.sx, g.y1 + g.bh * .42, k >= 1 ? sum(L, v.la) : `${v.la}`, g.f + 10, 'm fB', 'start') + T(g.sx, g.y1 + g.bh * .84, k >= 1 ? `page bits ${bin(v.p, 2)}, offset bits ${bin(v.d, 2)}` : 'logical address', g.f - 1, 'mu', 'start');
      if (full) s += from(4, T(g.sx, g.y2 + g.bh * .42, sum(Q, v.pa), g.f + 10, 'm fG', 'start') + T(g.sx, g.y2 + g.bh * .84, `frame bits ${bin(v.f, 3)}, offset bits ${bin(v.d, 2)}`, g.f - 1, 'mu', 'start'));
      if (k >= 5) s += from(5, T(g.sx, 282, 'page field: replaced', g.f, 'bold fB', 'start') + T(g.sx, 326, 'offset field: copied', g.f, 'bold fO', 'start'));
    }
    finish(g.vw, g.vh, s, `Logical address ${v.la} is ${L} in binary.` + (full ? ` Physical address ${v.pa} is ${Q}.` : ''));
  },
  async play(k) { const v = calc(); if (k === 2) await travel('pt', bin(v.p, 2), 'blue'); if (k === 3) await travel('tf', bin(v.f, 3), 'green'); if (k === 4) await Promise.all([travel('d1', bin(v.d, 2)[0], 'orange'), travel('d2', bin(v.d, 2)[1], 'orange')]); if (k === 8) { await travel('pt', bin(v.p, 2), 'blue'); await travel('tf', bin(v.f, 3), 'green'); await Promise.all([travel('d1', bin(v.d, 2)[0], 'orange'), travel('d2', bin(v.d, 2)[1], 'orange')]); } },
  text(k) {
    const v = calc(), {la, p, d, f, pa} = v, c = calc(6);
    say(...[
      [`Translate ${la} without division`, 'Logical addresses have 4 bits: 2 page bits and 2 offset bits. Physical addresses have 5 bits: 3 frame bits and 2 offset bits.', ask('j0', 'Which field changes during translation, and which field is copied?', [['The page field changes', 'Correct. The offset is copied, as in the decimal translation.'], ['The offset changes', 'Not quite. A byte keeps its position inside the block.']])],
      ['Split the logical address', `Upper bits: ${bin(p, 2)}₂ = ${p}, the page number. Lower bits: ${bin(d, 2)}₂ = ${d}, the offset.`],
      ['The page bits select the table entry', `PageTable[${p}] = ${f}.`, ask('j2', `How is frame number ${f} written in the 3-bit frame field?`, [[bin(f, 3), 'Correct. Leading zeros fill the field.'], [f.toString(2) === bin(f, 3) ? '0' + bin(f, 2) : f.toString(2), 'The value or the field length is not right. The frame field has 3 bits.']])],
      ['The frame number replaces the page number', `Written in 3 bits: ${f} = ${bin(f, 3)}₂. Leading zeros fill the field.`],
      ['The offset bits are copied', `PA = ${bin(pa, 5)}₂ = ${pa}. This agrees with f × S + d = ${f} × 4 + ${d} = ${pa}.`],
      ['General rule', 'The page field is replaced by the frame field, and the offset field is copied.'],
      ['No division is needed', 'Placing f above n bits multiplies it by 2ⁿ = S, so the result equals f × S + d. The two fields may differ in length because the two memories may differ in size.', null, true],
      ['Check your understanding', '', ask('j7', 'Second example: which physical address belongs to logical address 6 = 0110₂?', [...new Set([bin(c.pa, 5), '00110', bin(c.f, 3)])].map(x => [x + '₂', x === bin(c.pa, 5) ? `Correct. The value is ${c.pa}.` : x === '00110' ? 'The page bits were not replaced. Look up page 01 in the table.' : 'This is only the frame number. Append the offset bits.']))],
      [`0110₂ becomes ${bin(c.pa, 5)}₂ = ${c.pa}`, `p = 01₂ = 1 and d = 10₂. PageTable[1] = ${c.f} = ${bin(c.f, 3)}₂. The page number 1 is replaced by frame number ${c.f}; the offset 2 is copied.`, null, true]][k]);
    const F = (c, t) => `<span class="bf ${c}">${t}</span>`;
    cards([
      card('Observation', '', k >= 1 && k !== 7 && wk(`${la} = ${F('B', bin(p, 2))}${F('O', bin(d, 2))}`)),
      card('Derivation', '', k >= 2 && k !== 7 && wk(`<span class="P">PageTable</span>[${col('B', p)}] = ${col('G', f)}${k >= 3 ? ` = ${col('G', bin(f, 3) + '₂')}` : ''}`), k >= 4 && k !== 7 && wk(`PA = ${F('G', bin(f, 3))}${F('O', bin(d, 2))} = ${col('G', pa)}`)),
      card('General rule', '', k >= 5 && wk(`LA: ${F('B', 'p')}${F('O', 'd')} `), k >= 5 && '<p>m − n bits and n bits</p>', k >= 5 && wk(`PA: ${F('G', 'f')}${F('O', 'd')}`) + ' <span>k − n bits and n bits</span>')], k === 8 ? 1 : undefined);
  },
  tools: () => addrTool() + moveTool()
});
