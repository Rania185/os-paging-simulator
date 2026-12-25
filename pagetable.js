/* Screen: where the page table is stored, PTBR, and the two main-memory accesses of one reference.
   The page table of the running example occupies frame 2 (addresses 8 to 11), one byte per entry.
   P1 is the running example; P2 is a second process with one page, used for context switches. */
LOOK.pt = [V('purpleT'), V('purple'), 2, 'fP']; LOOK.ptS = [V('purple'), V('purple'), 4, 'w'];
const TFRAME = 2, TFRAME2 = 3, PT2 = [0, null, null, null];

/* a page table drawn inside a frame of physical memory */
function tableFrame(o, f, ents, {sel = -1, name = 'Page table', sub = 'frame ' + f} = {}) {
  const [x, y] = pmAt(o, f * 4);
  return R(x, y - 1, 4 * o.cw, o.rh - 9, V('ground'), 'none', 0, 6) + ents.map((e, i) => cell(x + i * o.cw, y, o.cw, o.rh - 11, f * 4 + i, e === null ? '–' : e, i === sel ? 'ptS' : 'pt')).join('')
    + T(x - o.lab, y + o.rh / 2 - 7, name, o.f - 1, 'bold fP', 'start') + T(x - o.lab, y + o.rh / 2 + o.f - 9, sub, o.f - 5, 'mu', 'start');
}
/* physical memory in which some frames hold page tables: tabs = [[frame, entries, options], ...] */
function pmTables(o, opt, tabs) { let s = pm(o, opt); tabs.forEach(([f]) => { s = s.replace(`>Frame ${f}</text>`, '></text>'); }); return s + tabs.map(t => tableFrame(o, ...t)).join(''); }
const badge = (x, y, n, c, r = 19) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${V(c)}" stroke="#fff" stroke-width="4"/>` + T(x, y + r * .42, n, r * 1.2, 'm w');
const pulse = async ([x, y, w, h], c = 'blue', r = 14) => { const e = add(R(x - 5, y - 5, w + 10, h + 10, 'none', V(c), 6, r)); for (let i = 0; i < 2; i++) await tween(260, t => e.setAttribute('opacity', Math.sin(Math.PI * t))); e.remove(); };

/* Two phases. Steps 0 to 4: the operating system stores the table and loads the PTBR. Steps 5 to 10: the hardware translates.
   Step 11 is a context switch, done by the operating system; step 12 returns to P1. */
const hidden = (id, d, c, on) => on ? wire(id, d, c, true) : `<path id="w-${id}" d="${d}" fill="none"/>`;
const PageTableMemory = Screen({
  title: 'Page table in main memory', last: 12, pre: false,
  os: k => k < 5 || k === 11,
  scene(k) {
    return k < 2 ? 'The process with bytes A to P is now called P1. The operating system has given it four frames and now keeps two data structures.' : k === 2 ? 'The operating system has stored P1’s page table in frame 2, starting at physical address 8. The scheduler now selects P1 to execute.' : k === 3 ? 'P1’s page table starts at physical address 8. The MMU has a hardware register for such an address, the page-table base register (PTBR).' : k === 4 ? 'P1 is scheduled to execute, and the operating system has prepared the MMU.'
      : k === 11 ? 'The operating system switches from P1 to P2. P2 has its own page table, in frame 3.' : k === 12 ? `P1 runs again, and its table address is back in the PTBR. The CPU reads logical address ${X.la}.` : `P1 executes. The CPU reads logical address ${X.la}. Page size: S = 4 bytes.${k < 7 ? ' Each page-table entry occupies 1 byte in this model.' : ''}`;
  },
  guide: k => k < 5 ? 'How does the page table become accessible to the MMU?' : k < 10 ? `What must the hardware do to read the byte at logical address ${X.la}?` : 'What does it cost to keep the page table in main memory?',
  geo: () => compact() ? {vw: 760, vh: 1180, f: 19, vf: 42, cpu: [24, 24, 130, 96], la: [200, 24, 170, 96], cnt: [420, 14, 320, 150], mmu: [14, 190, 732, 420], p: [30, 236, 170, 100], ptbr: [30, 360, 170, 100], d: [30, 490, 170, 100], ea: [236, 280, 246, 130], fr: [540, 280, 180, 100], pa: [450, 468, 270, 124],
      pm: {x: 20, y: 870, lab: 100, cw: 60, rh: 66, cols: 2, step: 372, f: 19}, pt: [20, 846], pill: [14, -38, 215, 34, 17], bf: 17}
    : {vw: 1840, vh: 664, f: 24, vf: 56, cpu: [24, 72, 160, 116], la: [236, 68, 184, 124], cnt: [24, 300, 396, 236], mmu: [466, 14, 770, 640], p: [496, 60, 180, 124], ptbr: [496, 266, 180, 124], d: [496, 486, 180, 124], ea: [750, 150, 262, 150], fr: [1050, 244, 162, 124], pa: [932, 462, 280, 160],
      pm: {x: 1346, y: 50, lab: 132, cw: 86, rh: 75, cols: 1, step: 0, f: 23}, pt: [1346, 30], pill: [24, 6, 208, 38, 18], bf: 19},
  /* layout of the operating-system panel */
  pan(k) {
    const c = compact(), two = k < 2;
    return c ? {box: [14, 10, 732, two ? 400 : 168], li: [40, 100, 120, 54], tb: {x: 330, y: 104, w: 240, hh: 38, rh: 48, f: 19}, r1: [30, 80, 340, 74], r2: [390, 80, 340, 74], out: `M115 154V354`, out2: `M560 154V172H115V354`}
      : {box: [24, 60, 420, 590], li: [48, 152, 124, 62], tb: {x: 206, y: 152, w: 214, hh: 42, rh: 58, f: 22}, r1: [44, k === 11 ? 340 : 330, 380, 100], r2: [44, 460, 380, 100], out: `M424 380H456V328H490`, out2: `M424 510H456V328H490`};
  },
  point(g, f) { const [x, y] = pmAt(g.pm, f * 4), h = (g.pm.rh - 11) / 2; return compact() ? `M30 420H9V${y + h}H${x - g.pm.lab - 3}` : `M676 328H1284V${y + h}H${x - g.pm.lab - 8}`; },
  wires(g, v) {
    const [tx, ty] = pmAt(g.pm, TFRAME * 4), [dx, dy] = pmAt(g.pm, v.f * 4), h = (g.pm.rh - 11) / 2;
    if (compact()) return {cl: 'M154 72H194', lp: 'M285 120V170H115V230', ld: 'M250 120V178H22V540H24', pe: 'M200 286H218V320H230', be: 'M200 410H218V370H230',
      em: `M360 410V640H${tx + 2 * g.pm.cw + 40}V${ty - 40}H${tx + (v.p + .5) * g.pm.cw}V${ty - 6}`, mf: `M${tx + 4 * g.pm.cw - 6} ${ty - 4}V660H735V330H726`, fp: 'M630 380V462', dp: 'M200 540H444', pm: `M585 592V690H${dx - g.pm.lab - 8}V${dy + h}H${dx - g.pm.lab - 2}`};
    return {cl: 'M184 130H230', lp: 'M420 122H490', ld: 'M420 160H448V548H490', pe: 'M676 122H714V196H744', be: 'M676 328H714V254H744',
      em: `M1012 190H1276V${ty + h - 12}H${tx - g.pm.lab - 8}`, mf: `M${tx - g.pm.lab - 6} ${ty + h + 14}H1300V306H1218`, fp: 'M1131 368V456', dp: 'M676 548H926', pm: `M1212 562H1322V${dy + h}H${dx - g.pm.lab - 8}`};
  },
  /* frames that no process and no system structure uses */
  free: () => [5, 6, 4, 1, 7].filter(f => !table().includes(f)),
  paint(k, fresh) {
    K = k; FRESH = fresh;
    const g = this.geo(), v = calc(), c = compact(), f = g.f, os = this.os(k), sw = k === 11, now = sw && !this.pre, q = os ? 0 : k === 12 ? 10 : k - 2, w = this.wires(g, v);
    let s = '';
    /* the two phases */
    { const [x, y, W, H, z] = g.pill; [['OS setup', 'ink', os], ['Hardware translation', 'purple', !os]].forEach(([t, col, on], i) => { const X1 = x + i * (W * .78 + 10), W1 = i ? W * 1.15 : W * .78; s += R(X1, y, W1, H, on ? V(col) : '#fff', on ? V(col) : V('line'), 2, H / 2) + T(X1 + W1 / 2, y + H / 2 + z * .36, t, z, 'bold ' + (on ? 'w' : 'mu')); }); }
    if (!(c && k < 2)) s += `<g>${R(...g.mmu, '#fff', V('ink'), 3, 22, 'fill-opacity=".45" stroke-dasharray="12 8"')}</g>` + T(g.mmu[0] + g.mmu[2] - 18, g.mmu[1] + f + 10, 'MMU', f + 1, 'bold', 'end');
    if (os) s += this.setup(g, k, v, now);
    else {
      s += chip(...g.cpu, 'CPU', c ? 28 : 36) + T(g.cpu[0], g.cpu[1] + g.cpu[3] + f + 18, 'Running: P1', f, 'bold', 'start');
      for (const [id, at, col] of [['cl', 3, 'blue'], ['lp', 3, 'blue'], ['ld', 3, 'orange'], ['pe', 4, 'blue'], ['be', 4, 'purple'], ['em', 5, 'purple'], ['mf', 5, 'green'], ['fp', 6, 'green'], ['dp', 6, 'orange'], ['pm', 7, 'green']]) s += wire(id, w[id], col, q >= at);
      const B = (b, l, val, on, col, vf = g.vf) => vbox(...b, l, val, on, col, f - 2, vf);
      s += B(g.la, 'Logical address', v.la, q >= 3, 'blue') + B(g.p, 'Page number p', v.p, q >= 3, 'blue') + B(g.d, 'Offset d', v.d, q >= 3, 'orange') + B(g.ptbr, 'PTBR', TFRAME * 4, true, 'purple') + B(g.fr, 'Frame f', v.f, q >= 5, 'green');
      const sum = (b, l, line, val, on, col) => `<g class="${on ? 'shadow' : ''}">${R(...b, on ? V(col + 'T') : '#fff', on ? V(col) : V('line'), on ? 4 : 2, 14)}</g>` + T(b[0] + b[2] / 2, b[1] + f + 6, l, g.bf, on ? 'bold' : 'mu') + T(b[0] + b[2] / 2, b[1] + f * 2.3 + 10, line, f + 1, 'm ' + (on ? '' : 'mu')) + T(b[0] + b[2] / 2, b[1] + b[3] * .92, on ? val : '?', g.vf, 'm ' + (on ? 'f' + col[0].toUpperCase() : 'mu'));
      s += sum(g.ea, 'Physical address of entry', q >= 4 ? `<tspan class="fP">8</tspan> + <tspan class="fB">${v.p}</tspan> × 1` : '', 8 + v.p, q >= 4, 'purple')
        + sum(g.pa, 'Physical address of data', q >= 6 ? `<tspan class="fG">${v.f}</tspan> × 4 + <tspan class="fO">${v.d}</tspan>` : '', v.pa, q >= 6, 'green');
    }
    /* physical memory */
    s += T(...g.pt, 'Physical memory', f, 'bold', 'start');
    const tabs = k < 2 ? [] : [[TFRAME, v.pt, {sel: q >= 5 ? v.p : -1, sub: k >= 11 ? 'of P1' : 'frame 2'}]];
    if (k >= 11) tabs.push([TFRAME2, PT2, {sub: 'of P2'}]);
    s += pmTables(g.pm, {pt: v.pt, row: x => q >= 7 && x === v.f ? 'cur' : '', look: a => q >= 7 && a === v.pa ? 'pa' : '', text: a => LETTERS[a]}, tabs);
    if (k === 4 || sw) { const [x, y] = pmAt(g.pm, (now ? TFRAME2 : TFRAME) * 4); s += from(k, R(x - 2, y - 5, g.pm.cw + 4, g.pm.rh - 1, 'none', V('purple'), 6, 9)); }
    /* the two accesses and their counter */
    if (q >= 5) { const [x, y] = c ? [360, 530] : [1160, 190]; s += badge(x, y, 1, 'purple'); }
    if (q >= 7) { const [x, y] = c ? [585, 640] : [1268, 562]; s += badge(x, y, 2, 'green'); }
    if (!os) {
      const [x, y, W, H] = g.cnt, n = q >= 7 ? 2 : q >= 5 ? 1 : 0, r = c ? 14 : 19, y1 = y + H * .58, y2 = y + H * .83;
      s += `<g class="shadow">${R(x, y, W, H, '#fff', V('ink'), 3, 14)}</g>` + T(x + 18, y + f + 12, 'Main-memory accesses', f - 1, 'bold', 'start') + T(x + W - 20, y + (c ? 44 : 64), n, c ? 38 : 56, 'm', 'end');
      [[y1, 'page table', 'purple', n >= 1], [y2, `data${n >= 2 ? `: byte ${v.ch}` : ''}`, 'green', n >= 2]].forEach(([yy, t, col, on], i) => { s += (on ? badge(x + 34, yy, i + 1, col, r) : `<circle cx="${x + 34}" cy="${yy}" r="${r - 2}" fill="none" stroke="${V('slate')}" stroke-width="2" stroke-dasharray="5 5"/>`) + T(x + 66, yy + 8, t, f, on ? 'bold ' + (i ? 'fG' : 'fP') : 'mu', 'start'); });
    }
    if (!os) s += c ? T(g.pm.x + 372, g.pt[1], `OS still keeps the free-frame list`, f - 3, 'mu', 'start') : T(g.cnt[0], 580, 'Still kept by the operating system:', f - 4, 'bold mu', 'start') + T(g.cnt[0], 610, 'free-frame list, page-table addresses', f - 4, 'mu', 'start');
    finish(g.vw, g.vh, s, k < 2 ? `The operating system holds a free-frame list (${this.free().join(', ')}) and the page table of P1.` : `The page table of P1 is in frame 2 of physical memory, addresses 8 to 11.${k >= 4 ? ` PTBR = ${now ? 12 : 8}.` : ''}${k >= 11 ? ' The page table of P2 is in frame 3, addresses 12 to 15.' : ''}${q >= 5 ? ` Access 1 reads entry ${v.p}: frame ${v.f}.` : ''}${q >= 7 ? ` Access 2 reads byte ${v.ch} at physical address ${v.pa}.` : ''}`);
  },
  /* operating system on the left, the PTBR in the MMU */
  setup(g, k, v, now) {
    const c = compact(), P = this.pan(k), f = g.f, [bx, by, bw, bh] = P.box, sw = k === 11;
    let s = `<g class="shadow">${R(bx, by, bw, bh, '#fff', '#a7b0c8', 3, 18)}</g>` + T(bx + 20, by + f + 12, 'Operating system', f + 1, 'bold', 'start');
    const L = (i, on) => on ? '' : 'mu';
    if (k < 2 || !c) {
      const [x, y, W, H] = P.li, fr = this.free();
      s += T(x, y - 14, c ? 'Free-frame list' : 'Free frames', f - 2, 'bold', 'start') + fr.map((q, i) => R(x, y + i * (H + 12), W, H, V('greenT'), V('green'), 4, 10) + T(x + W / 2, y + i * (H + 12) + H / 2 + 12, q, 32, 'm fG')).join('');
      if (k < 2) s += ptab(P.tb, {pt: v.pt}); else s += T(x + W + 20, y + 26, 'kept for future', f - 3, 'mu', 'start') + T(x + W + 20, y + 52, 'allocation and release', f - 3, 'mu', 'start');
      if (k === 1) { const ty = P.tb.y + P.tb.hh + 4 * P.tb.rh, z = f - 4, ly = y + H + 34; s += from(1, T(x, ly, 'available', z, 'bold fG', 'start') + T(x, ly + z + 6, 'frames', z, 'bold fG', 'start') + T(P.tb.x, ty + 34, 'mappings of', z, 'bold fP', 'start') + T(P.tb.x, ty + 40 + z, 'one address space', z, 'bold fP', 'start')); }
    }
    if (k < 2 && !c) s += T(48, 560, `allocated: ${v.pt.join(', ')}`, f - 2, 'mu', 'start') + T(48, 594, 'to pages 0, 1, 2, 3', f - 2, 'mu', 'start');
    if (k === 2 && !c) s += T(g.mmu[0] + g.mmu[2] / 2, 330, 'Where does P1’s page table begin?', f + 6, 'bold fP');
    if (k === 1) { const [mx, my] = c ? [40, 470] : [500, 270]; s += from(1, T(mx, my, 'MMU reads the page table', f + 4, 'bold fP', 'start') + T(mx, my + 46, 'MMU does not read the free-frame list', f + 1, 'mu', 'start')); }
    /* the operating system remembers where each table begins */
    const rec = (r, n, a, on) => `<g>${R(...r, on ? V('purpleT') : '#fff', on ? V('purple') : V('line'), on ? 4 : 2, 12)}</g>` + T(r[0] + 16, r[1] + r[3] / 2 - (c ? 4 : 6), `${n}’s page-table`, f - 2, on ? 'bold' : 'mu', 'start') + T(r[0] + 16, r[1] + r[3] / 2 + f, 'base address', f - 2, on ? 'bold' : 'mu', 'start') + T(r[0] + r[2] - 22, r[1] + r[3] / 2 + 14, `= ${a}`, c ? 34 : 42, 'm ' + (on ? 'fP' : 'mu'), 'end');
    if (k >= 2 && !c) s += T(P.r1[0], P.r1[1] - 16, sw ? 'Recorded for each process' : 'Recorded for P1', f - 2, 'bold', 'start');
    if (k >= 2) s += rec(P.r1, 'P1', 8, !now);
    if (sw) s += rec(P.r2, 'P2', 12, now);
    if (k >= 3) {
      const set = k === 4 || sw;
      s += vbox(...g.ptbr, 'PTBR', now ? 12 : 8, set, 'purple', f - 1, g.vf) + hidden('os', sw ? P.out2 : P.out, 'purple', sw ? now : k === 4) + (sw && !now ? `<path class="flow sP" d="${this.point(g, TFRAME)}" marker-end="url(#a-purple)"/>` : sw ? `<path class="wire" d="${this.point(g, TFRAME)}"/>` : '') + hidden('ptr', this.point(g, now || (sw && this.pre) ? TFRAME2 : TFRAME), 'purple', sw ? now : k === 4);
      const [x, y, W, H] = g.ptbr, tx = c ? x + W + 40 : x, ty = c ? y + 40 : y + H + 40;
      s += T(tx, ty, k === 3 ? 'Page-table base register' : `PTBR ← ${now ? 12 : 8}`, f + (k === 3 ? 0 : 6), (k === 3 ? '' : 'm ') + 'bold fP', 'start') + T(tx, ty + 36, k === 3 ? 'existing hardware register' : 'loaded by the operating system', f - 1, 'mu', 'start');
      if (set && !c) s += T(740, 312, `starting address of the table`, f - 2, 'bold fP', 'start');
    }
    return s;
  },
  async play(k) {
    const g = this.geo(), v = calc(), O = g.pm, c = compact(), at = a => pmAt(O, a);
    if (k === 2) {
      const t = this.pan(1).tb; this.paint(2); const cover = add(R(at(8)[0] - 2, at(8)[1] - 3, 4 * O.cw + 4, O.rh - 5, LOOK.os[0], LOOK.os[1], 2, 7));
      await Promise.all(v.pt.map((f, i) => wait(1 + i * 170).then(() => fly(cell(0, 0, O.cw, O.rh - 11, null, f, 'ptS'), [t.x + t.w / 2, t.y + t.hh + i * t.rh], at(8 + i), 1000, 40)))); cover.remove();
    } else if (k === 3) { this.paint(3); await pulse(g.ptbr, 'purple'); }
    else if (k === 4) { await travel('os', 8, 'purple', 1000); await pulse(g.ptbr, 'purple'); await travel('ptr', 8, 'purple', 1300); }
    else if (k === 11) { this.pre = true; this.paint(11); this.pre = false; await wait(300); await travel('os', 12, 'purple', 1000); await pulse(g.ptbr, 'purple'); await travel('ptr', 12, 'purple', 1300); }
    else if (k === 5) { this.paint(5); svg.querySelectorAll('#w-cl,#w-lp,#w-ld').forEach(e => { e.setAttribute('class', 'wire'); e.removeAttribute('marker-end'); }); await pulse(g.cpu); await travel('cl', v.la, 'blue', 600); await Promise.all([travel('lp', v.p, 'blue', 800), travel('ld', v.d, 'orange', 1100)]); }
    else if (k === 6) await Promise.all([travel('be', 8, 'purple', 900), travel('pe', v.p, 'blue', 900)]);
    else if (k === 7) { await travel('em', 8 + v.p, 'purple', 1300); const [x, y] = at(8 + v.p); await pulse([x + 2, y, O.cw - 4, O.rh - 11], 'purple', 8); await travel('mf', v.f, 'green', 1100); }
    else if (k === 8) await Promise.all([travel('fp', v.f, 'green', 800), travel('dp', v.d, 'orange', 1100)]);
    else if (k === 9) { await travel('pm', v.pa, 'green', 1300); const [x, y] = at(v.pa), z = g.cpu; await fly(tokenG(v.ch, 'green', tokenSize()), [x + O.cw / 2, y + O.rh / 2], [z[0] + z[2] / 2, z[1] + z[3] / 2], 1300, c ? 0 : 60); }
  },
  text(k) {
    const v = calc(), {la, p, d, f, pa, ch} = v, e = 8 + p, u = a => [...new Set(a)].sort((x, y) => x - y), T0 = 'Test it with Next step.', q0 = p * 4, P = (n, ...a) => k === n ? pred(...a) : '';
    say(...[
      ['', '', ask('pi11', 'Which data structure does the MMU need in order to translate an address?', [['Free-frame list', T0], ['Page table', T0]])],
      ['Two data structures, two purposes', `${P(1, 'pi11', 1)}The free-frame list tracks available physical frames. The page table records the mappings of one address space. The operating system maintains both. It keeps the free-frame list for future allocations and releases, but the MMU uses only the page table.`, ask('pi0', 'We have allocated memory for the process. But the page table is itself a data structure. Where should we store it?', [['Inside the MMU', T0], ['In main memory', T0], ['On the disk', T0]])],
      ['The page table is stored in main memory', `${P(2, 'pi0', 1)}The operating system records its base address, 8. It also keeps the free-frame list for future allocations. A real table can have a million entries, far too many for registers.`, ask('pi1', 'How will the MMU locate P1’s page table?', [['It searches the memory', 'This would need many accesses for every translation.'], ['It asks the free-frame list', 'This list contains only free frames, and the MMU does not use it.'], ['A register holds the address', 'Correct. See the next step.']])],
      ['The page-table base register (PTBR)', 'The PTBR is an existing hardware register inside the MMU. It holds one address: the start of the active page table. The operating system’s own record is separate.', ask('pi12', 'Who writes the starting address of P1’s page table into the PTBR?', [['The program', 'No. Then a program could select a page table that is not its own.'], ['The operating system', 'Correct. It stored the table and knows where it begins.'], ['The CPU, at every access', 'No. The value is needed before the first access can be translated.']])],
      ['The operating system loads the PTBR', 'This happens when P1 is scheduled to execute. The PTBR now points to physical address 8, where the page table begins.', ask('pi2', 'What does the PTBR contain after it has been loaded?', [['The entire page table', 'No. It holds one address. The four entries stay in main memory.'], ['The starting address of the table', 'Correct. The four entries stay in main memory, at addresses 8 to 11.'], ['The free-frame list', 'No. That list stays with the operating system and is not used for translation.']])],
      [`Execution begins with logical address ${la}`, `The MMU separates it into page ${p} and offset ${d}. From here on the hardware works alone. The free-frame list still exists, but it is not used for translation.`, ask('pi3', `P1’s page table begins at physical address 8. At which address is the entry of page ${p}?`, u([p, 8, e, 8 + la]).slice(0, 4).map(a => [a, a === e ? `Correct. Move ${p} entr${p === 1 ? 'y' : 'ies'} from the start of the table.` : a === p ? `This is the page number. The table does not begin at address 0.` : a === 8 ? `This is the entry of page 0.` : 'Use the page number as the index, not the whole logical address.']))],
      [`Entry ${p} is at physical address ${e}`, `The PTBR gives the start of the table; the page number selects the entry. Each entry has 1 byte here, so the MMU adds ${p}.`, ask('pi4', `What is needed to read the page-table entry at physical address ${e}?`, [['A register access', 'No. The PTBR is a register that holds the table base address. The entry itself is in physical memory.'], ['A main-memory access', 'Correct. The entry is stored in physical memory like any other byte.']])],
      ['Access 1 reads the page-table entry', `Memory[${e}] = ${f}: page ${p} is in frame ${f}.`, ask('pi5', 'The page-table entry has been read. Has the program received its requested byte?', [['Yes', 'No. Only a frame number has been read, and the program never sees it.'], ['No', 'Correct. So far only the location of the byte is known.']])],
      [`The data is at physical address ${pa}`, `${e} and ${pa} are both physical addresses. At ${e} is the page-table entry; at ${pa} is the requested data.`, ask('pi6', `How many main-memory accesses will reading logical address ${la} need in total?`, [[1, 'One access was already used to read the page table.'], [2, 'Correct. Check it with Next step.'], [3, 'The calculation of the address needs no access.']])],
      [`Access 2 reads byte ${ch}`, `Only this access serves the program. Access 1 was needed for the translation.`, ask('pi7', 'Why does one logical memory reference require two main-memory accesses?', [['The table is in memory', 'Correct. One access reads the table entry, one reads the data or instruction.'], ['The byte is stored twice', 'No. There is one copy of the byte. The first access reads the table entry.'], ['p and d are read separately', 'No. The offset is part of the address and is not read from memory.']])],
      ['Every reference costs two accesses', 'This holds for a single-level page table without a TLB or cache. Memory appears twice as slow as it is.', ask('pi8', 'Another process, P2, will now run. What must the operating system change?', [['The PTBR for the new address space', 'Correct. Watch the next step.'], ['The table of P1 is overwritten', 'Not necessary. Both tables can stay in memory.'], ['The table of P2 is copied to the MMU', 'Not necessary. The MMU needs only its starting address.']])],
      ['A context switch changes the PTBR', 'The operating system loads 12, the starting address of the table of P2. Both page tables remain in memory. The page-table length register (PTLR), which gives the size of the table, is loaded as well.', ask('pi9', 'P1 will run again later. What must the operating system do?', [['Load 8 into the PTBR', 'Correct. The table of P1 is still in frame 2.'], ['Build the table of P1 again', 'Not necessary. The table of P1 is still in frame 2.']])],
      ['Neighbouring bytes read the same entry', `Addresses ${q0} to ${q0 + 3} are all in page ${p}. Each of the four references reads entry ${p} again and receives the same answer, ${f}.`, ask('pi10', `Entry ${p} is read again and again. What could the MMU do to avoid the additional memory access?`, [[`Remember: page ${p}, frame ${f}`, 'Correct. This is the idea of the translation look-aside buffer (TLB), the next topic.'], ['Remember the byte', 'This would help only if the same byte were requested again. The frame number helps for the whole page.'], ['Skip the translation', 'The byte cannot be located without the frame number.']]), true]][k]);
    const t = k >= 6 && k !== 11;
    cards([
      card('Entry address', '', t && wk(`${col('P', 8)} + ${col('B', p)} × 1 = ${col('P', e)}`), t && k >= 7 && '<div class="gen sm">entry address = <span class="P">PTBR</span> + <span class="B">p</span> × entry size</div>', t && k >= 7 && wk(`Memory[${col('P', e)}] = ${col('G', f)}`)),
      card('Data address', '', t && k >= 8 && wk(`${col('G', f)} × 4 + ${col('O', d)} = ${col('G', pa)}`), t && k >= 9 && wk(`Memory[${col('G', pa)}] = ${ch}`)),
      card('Memory accesses', '', t && k >= 9 && wk(`${col('P', 1)} + ${col('G', 1)} = 2`), t && k >= 10 && '<div class="gen sm">accesses = 2 × memory references</div>'),
      card('Four references', '', k >= 12 && `<div class="hist">${htab([['Address', [0, 1, 2, 3].map(i => q0 + i)], ['Entry read', [p, p, p, p]], ['Accesses', [2, 2, 2, 2]]])}</div>`)], k === 9 ? 1 : undefined);
  },
  tools() { return EXM || this.os(AK) ? '' : addrTool() + moveTool(); }
});
CROP['Page table in main memory'] = [undefined, [0, -46, 760, 1226]];
