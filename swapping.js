/* Screens on swapping (slides 39 to 45). One example with realistic sizes, separate from the 32-byte paging example:
   400 MB of RAM, 100 MB for the operating system, processes of 100 MB each. A process keeps its colour everywhere. */
const PCOL = {OS: '#4b5568', P1: '#64718f', P2: '#7a4fa3', P3: '#776c90', P4: '#0f7680'}, PRIO = {P1: 'medium', P2: 'low', P3: 'medium', P4: 'high'};
const blk = (x, y, w, h, n, sub = '', f = 24, ex = '') => R(x + 3, y + 3, w - 6, h - 6, PCOL[n], 'none', 0, 8, ex) + T(x + w / 2, y + h / 2 + (sub ? -2 : f * .36), n === 'OS' ? 'Operating system' : n, n === 'OS' ? f - 2 : f + 4, 'bold w') + (sub ? T(x + w / 2, y + h / 2 + f, sub, f - 5, 'w') : '');
/* RAM: a board of memory with contacts; o = {x, y, w, u: height of 100 MB}; list = [name, start MB, note] */
function ramCol(o, list, {f = 24, hole = '', note = {}, title = 'Physical memory (RAM)'} = {}) {
  let s = T(o.x, o.y - 18, title, f, 'bold', 'start') + `<g class="shadow">${R(o.x - 8, o.y - 8, o.w + 16, 4 * o.u + 16, '#fff', V('ink'), 4, 12)}</g>`;
  for (let i = 0; i <= 4; i++) s += T(o.x - 18, o.y + i * o.u + 7, i * 100, f - 5, 'm mu', 'end');
  const at = [0, 1, 2, 3].map(i => list.find(b => b[1] === i * 100));
  at.forEach((b, i) => { const y = o.y + i * o.u; s += b ? blk(o.x, y, o.w, o.u, b[0], b[2] ?? '100 MB', f) : R(o.x + 5, y + 5, o.w - 10, o.u - 10, hole === 'new' ? V('greenT') : '#fff', hole === 'new' ? V('green') : V('slate'), 3, 8, 'stroke-dasharray="10 7"') + T(o.x + o.w / 2, y + o.u / 2 + 8, 'free: 100 MB', f, hole === 'new' ? 'bold fG' : 'mu'); });
  return s;
}
/* backing store: a cylinder, never mistaken for RAM */
const disk = (x, y, w, h, f = 24, t = 'Backing store (disk)', r = Math.min(34, h * .12)) => { return `<g class="shadow"><path d="M${x} ${y + r}v${h - 2 * r}a${w / 2} ${r} 0 0 0 ${w} 0v${2 * r - h}" fill="${V('slateT')}" stroke="${V('slate')}" stroke-width="3"/><ellipse cx="${x + w / 2}" cy="${y + r}" rx="${w / 2}" ry="${r}" fill="#eef1f7" stroke="${V('slate')}" stroke-width="3"/></g>` + (t ? T(x + w / 2, y - 16, t, f, 'bold') : ''); };
const slotG = (x, y, w, h, n, f = 24) => n ? blk(x, y, w, h, n, '100 MB image', f) : R(x + 3, y + 3, w - 6, h - 6, 'none', V('slate'), 2, 8, 'stroke-dasharray="7 7"');
const flowTo = (id, d, col, on) => `<path id="w-${id}" d="${d}" ${on ? `class="flow" style="stroke:${col}"` : 'class="wire"'}/>`;
const head = (x, y, dir, col) => `<path d="M${x} ${y}l${-18 * dir} -11v22z" fill="${col}"/>`;
const cardG = (x, y, w, h, t, lines, col, f, on = true) => `<g class="shadow">${R(x, y, w, h, '#fff', on ? col : V('line'), on ? 4 : 2, 16)}</g>` + T(x + 24, y + f + 22, t, f + 4, 'bold', 'start').replace('<text', `<text style="fill:${col}"`) + lines.map((l, i) => T(x + 24, y + f * 2 + 48 + i * (f + 15), l, f - 1, /^!/.test(l) ? 'bold' : '', 'start').replace('>!', '>')).join('');
const pillG = (x, y, t, col, f) => { const w = t.length * f * .58 + 34; return R(x, y, w, f * 1.7, col, 'none', 0, f) + T(x + w / 2, y + f * 1.2, t, f, 'bold w'); };
const NS = 'Test it with Next step.';

/* ---------- 1: observation of a complete swap ---------- */
const SwapWhy = Screen({
  title: 'Why swapping is needed', last: 11,
  scene(k) {
    return ['New example: 400 MB of RAM. The operating system uses 100 MB; P1, P2 and P3 use 100 MB each. P4 has a higher priority and waits.', 'P4 needs 100 MB. RAM is full: 0 MB are free.', 'P2 has the lowest priority. RAM is still full.', 'P2 is in the backing store. 100 MB of RAM are free.', 'P2 and P4 are in the backing store. 100 MB of RAM are free.', 'P4 is in RAM, P2 in the backing store. 0 MB are free. P1 is still executing.', 'P4 executes. P2 is in the backing store. 0 MB are free.', 'P4 has terminated. 100 MB of RAM are free, and P2 is still in the backing store.', 'P2 is in RAM again. 0 MB are free. P1 executes.', 'P1, P2 and P3 are in RAM, 0 MB are free. P1 executes.', 'P1 has stopped, and P3 executes. P1, P2 and P3 are all still in RAM.', 'The two operations in comparison.'][k];
  },
  guide: k => k >= 10 ? 'What is the difference between a context switch and swapping?' : 'How can more processes be active than RAM can hold?',
  geo: () => compact() ? {vw: 760, vh: 1010, f: 19, cpu: [30, 24, 190, 84], q: {x: 400, y: 44, w: 340, h: 46}, ram: {x: 60, y: 360, w: 260, u: 140}, dk: [450, 350, 280, 580], slot: [[480, 440, 220, 150], [480, 650, 220, 150]], wy: [670, 720], msg: [400, 990]}
    : {vw: 1840, vh: 640, f: 24, cpu: [60, 60, 260, 120], q: {x: 60, y: 300, w: 440, h: 62}, ram: {x: 650, y: 60, w: 380, u: 136}, dk: [1380, 60, 400, 540], slot: [[1420, 150, 320, 150], [1420, 380, 320, 150]], wy: [372, 432], msg: [1206, 130]},
  /* one consistent moment per step: 0-2 full, 3-4 P2 out, 5 P4 in, 6 P4 executes, 7 P4 ended, 8-9 P2 back, 10 context switch P1 to P3 */
  state(k) {
    const ram = {P1: 100, P2: 200, P3: 300}, st = {ram, store: [null, 'P4'], run: k === 6 ? 'P4' : k >= 10 ? 'P3' : 'P1', out: k === 3 ? 'P2' : '', in: k === 5 ? 'P4' : k === 8 ? 'P2' : ''};
    if (k >= 3) { delete ram.P2; st.store[0] = 'P2'; } if (k >= 5) { ram.P4 = 200; st.store[1] = null; } if (k >= 7) delete ram.P4; if (k >= 8) { ram.P2 = 200; st.store[0] = null; }
    st.free = 300 - 100 * Object.keys(ram).length; st.queue = ['P4', 'P1', 'P3', 'P2'].filter(p => p !== st.run && (p !== 'P4' || k < 7)); return st;
  },
  paint(k, fresh) { this.draw(k, fresh); },
  draw(k, fresh, hide = '') {
    K = k; FRESH = fresh; const g = this.geo(), f = g.f, c = compact();
    if (k === 11) return this.versus(g);
    const st = this.state(k), o = g.ram, list = [['OS', 0]].concat(Object.entries(st.ram).filter(([p]) => p !== hide)); let s = chip(...g.cpu, 'CPU', c ? 28 : 36) + T(g.cpu[0], g.cpu[1] + g.cpu[3] + f + 22, `executes ${st.run}`, f + 2, 'bold', 'start').replace('<text', `<text style="fill:${PCOL[st.run]}"`);
    s += T(g.q.x, g.q.y - 16, 'Ready queue', f, 'bold', 'start') + st.queue.map((p, i) => { const y = g.q.y + i * (g.q.h + 10), dk = !(p in st.ram); return R(g.q.x, y, g.q.w, g.q.h, '#fff', dk ? PCOL[p] : V('line'), dk ? 4 : 2, 10, dk ? 'stroke-dasharray="9 6"' : '') + R(g.q.x + 8, y + 8, 60, g.q.h - 16, PCOL[p], 'none', 0, 7) + T(g.q.x + 38, y + g.q.h / 2 + 8, p, f, 'bold w') + T(g.q.x + 82, y + g.q.h / 2 + 8, PRIO[p] + ' priority', f - 3, '', 'start') + T(g.q.x + g.q.w - 14, y + g.q.h / 2 + 8, dk ? 'on disk' : 'in RAM', f - 3, dk ? 'bold' : 'mu', 'end'); }).join('');
    s += ramCol(o, list, {f, hole: st.free ? 'new' : ''}) + disk(...g.dk, f) + g.slot.map((q, i) => st.store[i] && st.store[i] !== hide ? slotG(...q, st.store[i], f) : slotG(...q, null)).join('');
    const x1 = o.x + o.w + 12, x2 = g.dk[0] - 6, [y1, y2] = g.wy, tint = (h, p) => h.replace('<text', `<text style="fill:${PCOL[p]}"`);
    /* an arrow belongs only to the step in which the transfer takes place */
    if (st.out) s += flowTo('out', `M${x1} ${y1}H${x2 - 14}`, PCOL[st.out], true) + head(x2, y1, 1, PCOL[st.out]) + tint(T((x1 + x2) / 2, y1 - 14, c ? 'swap out' : `swap out ${st.out}`, f, 'bold'), st.out);
    if (st.in) s += flowTo('in', `M${x2} ${y2}H${x1 + 14}`, PCOL[st.in], true) + head(x1, y2, -1, PCOL[st.in]) + tint(T((x1 + x2) / 2, y2 + f + 12, c ? 'swap in' : `swap in ${st.in}`, f, 'bold'), st.in);
    if (k === 2) s += from(2, R(o.x - 2, o.y + 2 * o.u - 2, o.w + 4, o.u + 4, 'none', V('orange'), 7, 12) + (c ? '' : T(x1 + 16, o.y + 2 * o.u + 34, 'lowest priority', f, 'bold fO', 'start')));
    { const need = k >= 1 && k <= 4, a = need ? 'P4 needs 100 MB' : '', b = `free: ${st.free} MB`, cl = st.free ? 'fG' : need ? 'fR' : 'mu'; s += c ? T(g.msg[0], g.msg[1], (a ? a + '; ' : '') + b, f, 'bold ' + cl) : (a ? T(g.msg[0], g.msg[1], a, f + 3, 'bold ' + cl) : '') + T(g.msg[0], g.msg[1] + 38, b, f + 3, 'bold ' + cl); }
    finish(g.vw, g.vh, s, `RAM holds the operating system and ${Object.keys(st.ram).join(', ')}. Free: ${st.free} MB. Backing store: ${st.store.filter(Boolean).join(', ') || 'empty'}. The CPU executes ${st.run}.`);
  },
  /* two different operations side by side */
  versus(g) {
    const c = compact(), f = g.f, W = c ? 720 : 860, H = c ? 440 : 560, A = c ? [20, 20] : [40, 40], B = c ? [20, 500] : [940, 40], bw = c ? 150 : 190, bh = c ? 80 : 100;
    const box = ([x, y], t, col) => `<g class="shadow">${R(x, y, W, H, '#fff', col, 4, 18)}</g>` + T(x + 30, y + 50, t, f + 6, 'bold', 'start').replace('<text', `<text style="fill:${col}"`), my = c ? 130 : 180;
    let s = box(A, 'Context switch', V('ink')) + box(B, 'Swapping', PCOL.P2);
    s += blk(A[0] + 40, A[1] + my, bw, bh, 'P1', 'in RAM', f) + chip(A[0] + W / 2 - bw / 2, A[1] + my, bw, bh, 'CPU', 30) + blk(A[0] + W - bw - 40, A[1] + my, bw, bh, 'P3', 'in RAM', f) + `<path d="M${A[0] + 46 + bw} ${A[1] + my + bh / 2}H${A[0] + W / 2 - bw / 2 - 18}" class="wire"/><path d="M${A[0] + W - bw - 46} ${A[1] + my + bh / 2}H${A[0] + W / 2 + bw / 2 + 14}" class="flow" style="stroke:${PCOL.P3}"/>` + head(A[0] + W / 2 + bw / 2 + 4, A[1] + my + bh / 2, -1, PCOL.P3);
    s += R(B[0] + 40, B[1] + my - 14, bw + 28, bh + 28, '#fff', V('ink'), 4, 10) + blk(B[0] + 54, B[1] + my, bw, bh, 'P2', '100 MB', f) + T(B[0] + 54 + bw / 2, B[1] + my - 28, 'RAM', f, 'bold') + disk(B[0] + W - bw - 70, B[1] + my - 30, bw + 30, bh + 60, f, 'Backing store') + `<path d="M${B[0] + bw + 84} ${B[1] + my + 32}H${B[0] + W - bw - 96}" class="flow" style="stroke:${PCOL.P2}"/><path d="M${B[0] + W - bw - 78} ${B[1] + my + 72}H${B[0] + bw + 100}" class="flow" style="stroke:${PCOL.P2}"/>` + head(B[0] + W - bw - 78, B[1] + my + 32, 1, PCOL.P2) + head(B[0] + bw + 82, B[1] + my + 72, -1, PCOL.P2);
    const L = ([x, y], a) => a.map((t, i) => T(x + 34, y + (c ? 300 : 390) + i * (f + 18), t, f + 1, i ? 'mu' : 'bold', 'start')).join('');
    s += L(A, ['Changes which process executes on the CPU', 'Both processes stay in RAM', 'No transfer to the disk']) + L(B, ['Moves a memory image between RAM and disk', 'Needed only when RAM is insufficient', 'Requires a data transfer']);
    finish(g.vw, g.vh, s, 'A context switch changes the process on the CPU. Swapping moves a memory image between RAM and backing store.');
  },
  async play(k) {
    const g = this.geo(), o = g.ram, y = o.y + 2 * o.u, go = async (p, a, b, wa, ha, wb, hb) => { const e = add(''); e.setAttribute('class', 'shadow'); await tween(1700, t => { const w = wa + (wb - wa) * t, h = ha + (hb - ha) * t; e.innerHTML = blk(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, w, h, p, '100 MB', g.f); }); }, S0 = g.slot[0], S1 = g.slot[1];
    if (k === 3) { this.draw(3, false, 'P2'); await go('P2', [o.x, y], S0, o.w, o.u, S0[2], S0[3]); }
    if (k === 5) { this.draw(5, false, 'P4'); await go('P4', S1, [o.x, y], S1[2], S1[3], o.w, o.u); }
    if (k === 7) { const e = add(R(o.x, y, o.w, o.u, '#fff', V('green'), 4, 8) + T(o.x + o.w / 2, y + o.u / 2 + 8, 'P4 terminates', g.f, 'bold fG')); await tween(700, t => e.setAttribute('opacity', t)); await wait(400); }
    if (k === 8) { this.draw(8, false, 'P2'); await go('P2', S0, [o.x, y], S0[2], S0[3], o.w, o.u); }
    if (k === 10) { /* the CPU changes from P1 to P3; RAM and disk stay as they are */
      const [a, b, w, h] = g.cpu, mid = [a + w / 2, b + h / 2], at = p => [o.x + 60, o.y + ({P1: 1, P3: 3}[p] + .5) * o.u], tk = p => tokenG(p, 'ink', tokenSize()).replace('var(--ink)', PCOL[p]);
      (await fly(tk('P1'), mid, at('P1'), 1100, 20)).remove(); (await fly(tk('P3'), at('P3'), mid, 1100, 20)).remove(); }
  },
  text(k) {
    const P = (n, ...a) => k === n ? pred(...a) : '';
    say(...[
      ['', '', ask('sa0', 'All available physical memory is occupied. A higher-priority process is ready to execute. What can the operating system do?', [['Move a process out for a while', NS], ['Start P4 on the disk', NS], ['Delete a process', NS]])],
      ['P4 cannot be loaded', 'P4 needs 100 MB, but no region of RAM is free. Its memory image waits in the backing store.', ask('sa1', 'One process must leave RAM temporarily. Which one is the best choice?', [['P1, medium priority', 'Possible, but a process with a lower priority is available.'], ['P2, low priority', 'Correct. Its interruption matters least.'], ['P3, medium priority', 'Possible, but a process with a lower priority is available.']])],
      ['The operating system selects P2', 'P2 has the lowest priority. It is only interrupted, not terminated.', ask('sa2', 'P2 must be able to continue later. Where should its memory image be kept?', [['In the backing store', 'Correct. The disk is large enough for the images of all processes.'], ['In the CPU registers', 'Registers hold only a few values, not 100 MB.'], ['Nowhere', 'Then P2 would lose its data and could not continue.']])],
      ['Swap out: P2 moves to the backing store', `${P(3, 'sa0', 0)}Its complete memory image is copied to the disk, which allows direct access to every stored image.`, ask('sa3', 'P2 has left RAM, and P4 needs 100 MB. Is there now enough memory for P4?', [['Yes', 'Correct. The region of P2 has exactly 100 MB.'], ['No', 'Look at the region from 200 to 300 MB. It is no longer used.']])],
      ['100 MB of RAM are free', 'The region from 200 to 300 MB can be used by another process.', ask('sa4', 'P4 is still in the backing store. Can it be executed directly from there?', [['Yes', 'No. The CPU can directly access only registers and main memory.'], ['No', 'Correct. Its image must first be brought into RAM.']])],
      ['Swap in: P4 moves into RAM', 'P4 now occupies the region that P2 has left, so RAM is full again.', ask('sa5', 'P4 is in RAM and P2 is in the backing store. Could the CPU execute P2 now?', [['Yes', 'No. The memory of P2 is on the disk.'], ['No', 'Correct. P2 must wait until its memory has been restored.']])],
      ['P4 executes', 'P1 returns to the ready queue. P2 is also in the ready queue, and the operating system records that its memory image is on the disk.', ask('sa6', 'P4 will terminate soon. What must happen before P2 can continue?', [['P2 must be swapped in', 'Correct. Free memory is needed, and the image must be restored.'], ['P2 must be started again', 'Not necessary. Its state has been saved.']])],
      ['P4 has terminated', 'Its region is free, and the CPU executes P1 again.', ask('sa9', 'P2 will now be swapped in. Where will it continue when the CPU selects it again?', [['From its saved state', 'Correct. The complete memory image was kept.'], ['From the beginning', 'No. It was interrupted, not terminated.']])],
      ['P2 is back in RAM', 'P2 is ready and waits for the CPU. It will continue from its saved state.', ask('sa7', 'Recap: while P4 still existed, how much memory did the operating system and the four processes need together?', [['400 MB', 'This is the size of RAM.'], ['500 MB', 'Correct. 100 + 4 × 100 = 500 MB, more than the 400 MB of RAM.']])],
      ['Swapping', 'A process is moved temporarily out of memory to a backing store and later brought back for continued execution. If the choice follows priorities, as here, the method is called <b>roll out, roll in</b>.', ask('sa8', 'P1 is executing, and P3 is also in RAM. The CPU now changes from P1 to P3. Is swapping needed?', [['Yes', NS], ['No', NS]])],
      ['An ordinary context switch', `${P(10, 'sa8', 1)}Only the CPU changed from P1 to P3. No memory image was moved.`],
      ['A context switch does not always involve swapping', 'In this example, switching between two resident processes requires no swap transfer.', null, true]][k]);
    cards([card('Recap: while P4 existed', '', k === 9 && wk(`100 + 4 × 100 = <b>500</b> MB &gt; 400 MB of RAM`))]);
  }
});

/* ---------- 2: address binding, and memory pressure ---------- */
const SwapBack = Screen({
  title: 'Returning to physical memory', last: 7, u: 92, TH: 80,
  scene: k => k === 7 ? 'Simplified policy with an illustrative threshold of 80%. Real operating systems use different policies.' : k === 5 ? 'The same move with paging. Page size in this example: 4 MB. Frame 50 begins at 200 MB, frame 75 at 300 MB.' : k === 6 ? 'P2 has moved from the region at 200 MB to the region at 300 MB.' : k >= 4 ? 'Execution-time binding: P2 uses logical addresses, and a relocation register is added to every address.' : k >= 2 ? 'Compile-time or load-time binding: the program contains the fixed physical address 230 MB.' : k === 1 ? 'P2 is in the backing store. P4 occupies its former region, and P3 has terminated.' : 'The same memory sizes, a new situation: P2 occupies 200 to 300 MB of RAM, and P4 waits in the backing store.',
  guide: k => k === 7 ? 'When should the operating system swap?' : 'Must P2 return to its original physical location?',
  geo: () => compact() ? {vw: 760, vh: 900, f: 19, bx: 40, bu: 170, by: 250, bh: 110, dk: [270, 40, 220, 140], row: 560, bw: 210, bg: 25, z: 32} : {vw: 1840, vh: 620, f: 25, bx: 400, bu: 340, by: K < 2 ? 190 : 90, bh: 130, dk: [60, K < 2 ? 170 : 70, 220, 180], row: 420, bw: 340, bg: 110, z: 46},
  X(g, mb) { return g.bx + mb * g.bu / 100; },
  bar(g, list, k, mark, bad) {
    const f = g.f; let s = T(g.bx, g.by - 22, 'Physical memory (RAM), in MB', f, 'bold', 'start') + `<g class="shadow">${R(g.bx - 8, g.by - 8, 4 * g.bu + 16, g.bh + 16, '#fff', V('ink'), 4, 12)}</g>`;
    for (let i = 0; i < 4; i++) { const b = list.find(q => q[1] === i * 100), x = g.bx + i * g.bu; s += b ? (b[0] === 'OS' && compact() ? R(x + 3, g.by + 3, g.bu - 6, g.bh - 6, PCOL.OS, 'none', 0, 8) + T(x + g.bu / 2, g.by + g.bh / 2 + 7, 'OS', f + 3, 'bold w') : blk(x, g.by, g.bu, g.bh, b[0], '', f)) : R(x + 5, g.by + 5, g.bu - 10, g.bh - 10, '#fff', V('slate'), 3, 8, 'stroke-dasharray="10 7"') + T(x + g.bu / 2, g.by + g.bh / 2 + 8, 'free', f, 'mu'); }
    for (let i = 0; i <= 4; i++) s += T(g.bx + i * g.bu, g.by + g.bh + f + 14, i * 100, f - 3, 'm mu');
    if (mark) { const x = this.X(g, mark), col = V(bad ? 'red' : 'green'); s += `<path d="M${x} ${g.by - 6}v${g.bh + 12}" stroke="#fff" stroke-width="9"/><path d="M${x} ${g.by - 6}v${g.bh + 46}" stroke="${col}" stroke-width="5"/>` + T(x, g.by + g.bh + f + 46, `${mark} MB`, f + 1, 'm ' + (bad ? 'fR' : 'fG')); }
    return s;
  },
  paint(k, fresh) { this.draw(k, fresh); },
  draw(k, fresh, hide = '', reg = 300) {
    K = k; FRESH = fresh; const g = this.geo(), f = g.f, c = compact(); if (k === 7) return this.gauge(this.u); if (k === 6) return this.table(g);
    const list = [['OS', 0], ['P1', 100], ...(k === 0 ? [['P2', 200], ['P3', 300]] : [['P4', 200]]), ...(k >= 3 ? [['P2', 300]] : [])].filter(b => b[0] !== hide), store = k === 0 ? 'P4' : k < 3 ? 'P2' : null;
    const y = g.row, B = i => [c ? 20 + i * (g.bw + g.bg) : 220 + i * (g.bw + g.bg), y, g.bw, c ? 110 : 130], mk = k === 0 ? 230 : k === 3 ? 230 : k === 4 ? 30 + reg : 0;
    let s = this.bar(g, list, k, mk, k === 3) + disk(...g.dk, f - 3, 'Backing store') + (store && store !== hide ? blk(g.dk[0] + 30, g.dk[1] + g.dk[3] * .36, g.dk[2] - 60, g.dk[3] * .48, store, '', f) : '');
    const bx = (i, l, v, col, on = true) => vbox(...B(i), l, v, on, col, f - (c ? 3 : 2), g.z), mid = y + (c ? 55 : 65);
    if (k === 0) s += T(c ? 380 : 1420, g.by + g.bh + f + (c ? 100 : 100), 'P2 reads a byte at physical address 230 MB', f + 1, 'bold fG');
    if (k === 2 || k === 3) s += bx(0, 'Address in the program', '230', 'blue') + (k === 3 ? bx(2, 'Physical address', '230', 'purple').replace(/--purpleT/g, '--redT').replace(/--purple/g, '--red').replace(/fP/g, 'fR') + `<path d="M${B(0)[0] + g.bw} ${mid}H${B(2)[0] - 16}" class="flow sR"/>` + head(B(2)[0] - 2, mid, 1, V('red')) + T(B(1)[0] + g.bw / 2, mid - 18, 'unchanged', f, 'bold fR') : '') + (k === 3 ? T(c ? 380 : 1010, y + (c ? 170 : 180), 'P2 is now at 300 MB, but its fixed address points into P4', f + 1, 'bold fR') : '');
    if (k === 4) s += bx(0, 'Logical address', '30', 'blue') + bx(1, 'Relocation register', reg, 'purple') + bx(2, 'Physical address', 30 + reg, 'green') + T(B(0)[0] + g.bw + g.bg / 2, mid + 14, '+', c ? 26 : f + 20, 'm') + T(B(1)[0] + g.bw + g.bg / 2, mid + 14, '=', c ? 26 : f + 20, 'm') + T(c ? 380 : 1010 - 90, y + (c ? 170 : 184), reg === 300 ? 'register changed from 200 to 300; the program is unchanged' : 'before the move', f + 1, 'bold fP');
    if (k === 5) {
      const tw = c ? 230 : 300, hh = c ? 38 : 44, rh = c ? 46 : 52, tab = (x, t, a, old) => ptab({x, y: y - 40, w: tw, hh, rh, f: f - 1}, {pt: a}).replace('>Page table<', `>${t}<`), x1 = c ? 10 : 220, x2 = c ? 262 : 700, x3 = c ? 515 : 1220;
      s += tab(x1, 'Before', [50, 51], true) + tab(x2, 'After the move', [75, 76]) + `<path d="M${x1 + tw + 8} ${y + 40}H${x2 - 20}" class="flow sP"/>` + head(x2 - 6, y + 40, 1, V('purple'));
      const o = {x: x3, y: y - 40, w: c ? 235 : 360, hh, rh, f: f - 1}; s += tlbBox(o, [{p: 0, f: 50}, null], {cols: [['Page', 'p', 'fB', .27], ['Frame', 'f', 'fG', .73]], sel: 0, tone: 'bad', name: c ? 'TLB: stale' : 'TLB: stale entry'}) + `<path d="M${o.x + 14} ${o.y + hh + rh / 2}h${o.w - 28}" stroke="${V('red')}" stroke-width="5"/>` + T(o.x + o.w / 2, o.y + hh + 2 * rh + f + 16, 'invalidated', f, 'bold fR') + T(x1 + tw / 2, y - 40 + hh + 2 * rh + f + 16, '…', f, 'mu') + T(x2 + tw / 2, y - 40 + hh + 2 * rh + f + 16, 'updated by the OS', f, 'bold fP');
    }
    finish(g.vw, g.vh, s, `RAM: ${list.map(b => `${b[0]} at ${b[1]} MB`).join(', ')}.` + (k === 3 ? ' The fixed address 230 MB now lies in P4.' : k === 4 ? ` 30 + ${reg} = ${30 + reg} MB.` : ''));
  },
  table(g) {
    const c = compact(), f = g.f, F = c ? f : 33, W = c ? 720 : 860, H = c ? 330 : 380, A = c ? [20, 30] : [40, 60], B = c ? [20, 400] : [940, 60];
    const s = cardG(...A, W, H, 'Compile-time or load-time binding', ['Physical addresses are fixed in the program', '!Original location needed,', '!unless the program is relocated again', 'Example: 230 MB stays 230 MB'], V('red'), F) + cardG(...B, W, H, 'Execution-time binding', ['The program contains logical addresses', '!Any suitable location is possible', 'The OS updates the register or page table', 'Example: 30 MB → 230 MB, then 330 MB'], V('green'), F)
      + T(c ? 380 : 920, c ? 790 : 520, c ? 'Pending I/O must be considered as well.' : 'Pending I/O to or from the memory of the process must be considered as well.', f + 1, 'bold');
    finish(g.vw, g.vh, s, 'Fixed physical addresses need the original location. Logical addresses allow a different location.');
  },
  gauge(u) {
    const g = this.geo(), c = compact(), f = g.f, x = c ? 30 : 120, w = c ? 700 : 1600, y = c ? 200 : 190, h = c ? 110 : 130, on = u > this.TH, tx = x + w * this.TH / 100;
    let s = T(x, y - 70, 'Memory in use', f, 'bold', 'start') + `<g class="shadow">${R(x, y, w, h, '#fff', V('ink'), 4, 12)}</g>` + R(x + 5, y + 5, Math.max(0, (w - 10) * u / 100), h - 10, on ? V('orange') : V('slate'), 'none', 0, 8) + T(x + Math.max(60, w * u / 200), y + h / 2 + 14, `${Math.round(u)}%`, 40, 'm w');
    s += `<path d="M${tx} ${y - 26}v${h + 52}" stroke="${V('red')}" stroke-width="5" stroke-dasharray="11 7"/>` + T(tx, y - 40, `threshold ${this.TH}%`, f, 'bold fR');
    const W = c ? 330 : 700, by = y + h + (c ? 110 : 90), bh = c ? 150 : 150, st = (X0, t, l, a, col) => `<g class="${a ? 'shadow' : ''}">${R(X0, by, W, bh, a ? V(col + 'T') : '#fff', a ? V(col) : V('line'), a ? 5 : 2, 14)}</g>` + T(X0 + W / 2, by + 62, t, f + 6, a ? 'bold' : 'mu') + T(X0 + W / 2, by + 108, l, f - 1, a ? '' : 'mu');
    s += st(x, 'Swapping off', 'enough free memory', !on, 'green') + st(x + w - W, 'Swapping on', 'memory is reclaimed', on, 'orange');
    finish(g.vw, g.vh, s, `Memory in use: ${Math.round(u)} percent. Threshold ${this.TH} percent. Swapping is ${on ? 'on' : 'off'}.`);
  },
  async play(k) {
    const g = this.geo(), D = g.dk, small = [D[0] + 30, D[1] + D[3] * .36, D[2] - 60, D[3] * .48], big = mb => [this.X(g, mb), g.by, g.bu, g.bh];
    const go = async (p, a, b) => { const e = add(''); e.setAttribute('class', 'shadow'); await tween(1200, t => { const q = a.map((v, i) => v + (b[i] - v) * t); e.innerHTML = blk(...q, p, '', g.f); }); return e; };
    if (k === 1) { this.draw(0, false, 'P2'); const e = await go('P2', big(200), [small[0], small[1] - 70, small[2], small[3]]); this.draw(1, false, 'P4'); await go('P4', [small[0], small[1] + 40, small[2], small[3]], big(200)); e.remove(); }
    if (k === 3) { this.draw(2, false, 'P2'); await go('P2', small, big(300)); }
    if (k === 4) { this.draw(4, false, '', 200); await wait(900); await tween(900, t => this.draw(4, false, '', Math.round(200 + 100 * t))); }
    if (k === 7) { await tween(1700, t => this.gauge(35 + 57 * t)); await wait(600); }
  },
  text(k) {
    const P = (n, ...a) => k === n ? pred(...a) : '', u = this.u;
    say(...[
      ['', '', ask('sb0', 'When P2 returns to physical memory, must it occupy exactly the same physical addresses as before?', [['Yes, always', NS], ['No, never', NS], ['It depends on address binding', NS]])],
      ['The former region of P2 is occupied', 'P4 now uses 200 to 300 MB. Only the region from 300 to 400 MB is free.', ask('sb1', 'P2 needs 100 MB in order to return. Where could it be placed now?', [['At 200 MB', 'This region now belongs to P4.'], ['At 300 MB', 'Correct. This is the only free region. Will the addresses of P2 still be right?']])],
      ['Case A: a fixed physical address', 'The address was bound when the program was compiled or loaded.', ask('sb2', 'P2 is loaded at 300 MB, but its program still uses physical address 230 MB. Whose memory does it access?', [['Memory of P2', NS], ['Memory of P4', NS]])],
      ['The fixed address points into P4', `${P(3, 'sb2', 1)}P2 needs its original location, unless its addresses are relocated again.`, ask('sb3', 'With execution-time binding, the program contains only the logical address 30 MB. What must change when P2 moves to 300 MB?', [['The addresses in the program', NS], ['The relocation register', NS]])],
      ['Case B: only the register changes', `${P(4, 'sb3', 1)}Before: 30 + 200 = 230 MB. After: 30 + 300 = 330 MB. The logical address stays the same.`, ask('sb4', 'With paging, which structure must the operating system update instead of a relocation register?', [['The page table', 'Correct. It contains the new frame of every page.'], ['The ready queue', 'It records which processes are ready, not where pages are stored.'], ['The program', 'The logical addresses of the program do not change.']])],
      ['With paging, the page-table entries change', 'Page 0 was in frame 50 (200 / 4) and is now in frame 75 (300 / 4). The old translation in the TLB is stale.', ask('sb5', 'Why must the stale TLB entry for frame 50 be invalidated?', [['It would lead to memory of P4', 'Correct. Frame 50 now belongs to P4.'], ['The TLB is full', 'The size is not the reason. The entry is wrong.']])],
      ['The answer depends on address binding', `${P(6, 'sb0', 2)}Logical addresses separate the program from its physical location.`, ask('sb6', 'Memory use is low, and all processes fit into RAM. Is swapping necessary?', [['Yes', NS], ['No', NS]])],
      [u > this.TH ? 'Above the threshold, swapping starts' : 'At or below the threshold, swapping is off', `${P(7, 'sb6', 1)}In this simplified model, swapping starts out disabled. It starts when more than a threshold amount of memory is in use, and stops when demand falls below it. UNIX, Linux and Windows use modified versions of swapping.`, ask('sb7', 'Memory use falls from 92% to 50%. What happens to swapping? Predict, then move the slider.', [['It continues', 'Not in this policy. At or below the threshold it is disabled.'], ['It is disabled again', 'Correct. Enough memory is free.']]), true]][k]);
    cards([card('Relocation', '', k === 4 && wk(`before: ${col('B', 30)} + ${col('P', 200)} = ${col('G', 230)} MB`), k === 4 && wk(`after: ${col('B', 30)} + ${col('P', 300)} = ${col('G', 330)} MB`))]);
  },
  tools() { return AK === 7 ? `<label class="lab keep" for="sw-u">Memory in use</label><input type="range" id="sw-u" min="0" max="100" value="${this.u}"><span class="num unit" id="v-u">${this.u}%</span>` : ''; },
  slide(t) { this.u = +t.value; $('v-u').textContent = this.u + '%'; run++; const k = target ?? pos[cur], w = target !== null; target = null; pos[cur] = k; activate(k); this.paint(k); this.text(k); if (w) controls(); },
  reset() { this.u = 92; }
});

/* ---------- 3: transfer time ---------- */
const ms_ = x => num2(x * 1000) + ' ms', FO = (a, b, c = '') => ({n: a, d: b, c});
const SwapCost = Screen({
  title: 'The cost of swapping', last: 7, o: 100, i: 100, r: 50, hold: false, chg: null,
  example: k => k === 7 ? {swap: 1} : null,
  v(k) { const o = k < 6 ? 100 : k === 7 ? 40 : this.o, i = k < 6 ? 100 : k === 7 ? 40 : this.i, r = k < 6 || k === 7 ? 50 : this.r; return {o, i, r, a: o / r, b: i / r, t: o / r + i / r}; },
  scene(k) { const v = this.v(k); return k < 3 ? 'Example from the slides: P2 has 100 MB. The disk transfers 50 MB per second. Disk latency and system overhead are neglected.' : k < 6 ? 'P2 must be swapped out, then P4 (also 100 MB) must be swapped in. The transfers take place one after the other, at 50 MB/s.' : k === 7 ? 'P2 and P4 have 100 MB each, but only 40 MB of each are really in use.' : `Independent example with adjustable sizes, not limited to the 400 MB of RAM used before. Out: ${v.o} MB. In: ${v.i} MB. Rate: ${v.r} MB/s.`; },
  guide: k => k < 3 ? 'How long does the transfer of one process take?' : 'How long does swapping take in total?',
  geo: () => compact() ? {vw: 760, vh: 900, f: 19, ram: [30, 60, 270, 220], dk: [470, 40, 260, 240], tx: 50, tw: 660, ty: 370, th: 60, e: [[30, 560], [30, 640], [30, 720], [30, 810]], z: 25} : {vw: 1840, vh: 660, f: 25, ram: [100, 62, 480, 230], dk: [1290, 44, 440, 270], tx: 120, tw: 1600, ty: 372, th: 64, e: [[120, 540], [880, 540], [120, 628], [880, 628]], z: 33},
  paint(k, fresh) { if (k !== 6) { this.hold = false; this.chg = null; } const v = this.v(k); this.draw(k, [0, 1, 2, v.a, v.t, v.t, v.t, v.t][k], fresh); },
  /* t: seconds since the start of the first transfer */
  draw(k, t, fresh) {
    K = k; FRESH = fresh; const g = this.geo(), v = this.v(k), f = g.f, c = compact(), [rx, ry, rw, rh] = g.ram, [dx, dy, dw, dh] = g.dk, two = k >= 3, mo = Math.min(v.o, v.r * t), mi = Math.max(0, Math.min(v.i, v.r * (t - v.a))), bw = rw - 40, bh = c ? 62 : 70;
    const cap = 100 * Math.max(1, v.o / 100, v.i / 100), part = (x, y, w, n, full, now, right) => { const W = w * full / cap, q = W * now / full; return R(x, y, W, bh, '#fff', PCOL[n], 3, 8, 'stroke-dasharray="8 6"') + (q > 1 ? R(right ? x + W - q : x, y, q, bh, PCOL[n], 'none', 0, 7) : '') + T(x + 14, y + bh / 2 + 8, n, f, 'bold' + (q > (right ? W - 60 : 50) ? ' w' : ''), 'start'); };
    let s = T(rx, ry - 20, 'RAM', f, 'bold', 'start') + `<g class="shadow">${R(rx, ry, rw, rh, '#fff', V('ink'), 4, 12)}</g>` + disk(dx, dy, dw, dh, f, 'Backing store', c ? 16 : 22), y1 = ry + 30, y2 = ry + 48 + bh, ex = dx + 20, ew = dw - 40;
    s += part(rx + 20, y1, bw, 'P2', v.o, v.o - mo, true) + part(ex, y1 + 14, ew, 'P2', v.o, mo) + (two ? part(rx + 20, y2, bw, 'P4', v.i, mi) + part(ex, y2 + 14, ew, 'P4', v.i, v.i - mi, true) : '');
    const xa = rx + rw + 16, xb = dx - 12, xm = (xa + xb) / 2, ln = (y, n, dir, on, txt) => flowTo(n, dir > 0 ? `M${xa} ${y}H${xb - 14}` : `M${xb} ${y}H${xa + 14}`, PCOL[n], on) + (on ? head(dir > 0 ? xb : xa, y, dir, PCOL[n]) : '') + T(xm, y - 14, txt, f, on ? 'bold' : 'mu');
    s += ln(y1 + bh / 2 + 6, 'P2', 1, t > 0 && t <= v.a + 1e-9 || k >= 5, c ? `out: ${nz(mo, 0)} MB` : `swap out: ${nz(mo, 0)} of ${v.o} MB`) + (two ? ln(y2 + bh / 2 + 6, 'P4', -1, t > v.a, c ? `in: ${nz(mi, 0)} MB` : `swap in: ${nz(mi, 0)} of ${v.i} MB`) : '') + T(xm, ry + rh + (c ? 24 : 6), `${v.r} MB/s`, f + 2, 'm mu');
    /* timeline: two segments, one after the other */
    const mx = k < 6 ? 5 : k === 7 ? 5 : Math.max(v.t, .01), u = g.tw / mx, Y = g.ty, H = g.th, st = [.01, .02, .05, .1, .2, .5, 1, 2, 5, 10, 20, 50, 100].find(q => mx / q <= (c ? 6 : 11)) || 200;
    s += `<path d="M${g.tx} ${Y + H}h${g.tw}" stroke="${V('ink')}" stroke-width="4"/>`; if (!this.hold) for (let q = 0; q <= mx + 1e-9; q += st) s += `<path d="M${g.tx + q * u} ${Y + H}v12" stroke="${V('ink')}" stroke-width="3"/>` + T(g.tx + q * u, Y + H + f + 16, nz(q), f - 1, 'm'); s += T(g.tx + g.tw, Y - 14, 'time in seconds', f - 3, 'mu', 'end');
    if (this.hold) s += R(g.tx, Y, g.tw, H - 3, '#fff', V('orange'), 4, 8, 'stroke-dasharray="12 8"') + T(g.tx + g.tw / 2, Y + H / 2 + 8, 'predict first', f, 'bold fO');
    else { const seg = (a, b, n, l) => { const w = (b - a) * u; return w > 0 ? R(g.tx + a * u, Y, w, H - 3, PCOL[n], '#fff', 3, 7) + (w > l.length * f * .55 + 12 ? T(g.tx + a * u + w / 2, Y + H / 2 + 8, l, f, 'bold w') : '') : ''; }; s += seg(0, Math.min(t, v.a), 'P2', t >= v.a ? `swap out ${nz(v.a)} s` : 'swap out') + seg(v.a, Math.max(v.a, t), 'P4', t >= v.t ? `swap in ${nz(v.b)} s` : 'swap in'); if (k === 7) s += R(g.tx, Y, 4 * u, H - 3, 'none', V('slate'), 3, 7, 'stroke-dasharray="9 7"') + T(g.tx + 2.8 * u, Y + H / 2 + 8, 'before: 4 s', f, 'mu'); }
    /* equations appear after the observation */
    const E = (i, parts, at, z = g.z) => { s += `<g class="${k === at && fresh ? 'new' : ''}">${mathSvg(...g.e[i], z, parts)}</g>`; }, S_ = x => `${nz(x)} s = ${ms_(x)}`;
    if (k === 1 || k === 2) E(0, [`after ${k} s: ${50 * k} MB of 100 MB`], k);
    if (k === 3) { E(0, ['Transfer time = ', FO('amount of data', 'transfer rate')], 3, c ? 22 : g.z); E(c ? 1 : 2, ['Swap-out time = ', FO('100 MB', '50 MB/s'), ' = ' + S_(2)], 3, c ? 22 : g.z); }
    if (k === 4 || k === 5) { E(0, ['Swap-out time = ', FO('100 MB', '50 MB/s'), ' = ' + ms_(2)], 3, c ? 22 : g.z); if (t >= v.t) E(1, ['Swap-in time = ', FO('100 MB', '50 MB/s'), ' = ' + ms_(2)], 4, c ? 22 : g.z); }
    if (k === 5) E(2, [c ? 'Total = 2,000 + 2,000 = 4,000 ms = 4 s' : 'Total swapping time = 2,000 ms + 2,000 ms = 4,000 ms = 4 s'], 5, c ? 27 : 38);
    if (k >= 6) { E(0, ['Total = ', FO('size out', 'transfer rate'), ' + ', FO('size in', 'transfer rate')], 6, c ? 21 : g.z); E(c ? 1 : 2, ['Total = ', FO(`${v.o} MB`, `${v.r} MB/s`), ' + ', FO(`${v.i} MB`, `${v.r} MB/s`), this.hold ? ' = ?' : ` = ${nz(v.t)} s${c ? '' : ' = ' + ms_(v.t)}`], k, c ? 21 : 36); }
    finish(g.vw, g.vh, s, `Transfer rate ${v.r} MB per second. ${nz(mo, 0)} of ${v.o} MB swapped out` + (two ? `, ${nz(mi, 0)} of ${v.i} MB swapped in.` : '.') + (this.hold ? ' The result is hidden until you predict it.' : k >= 5 ? ` Total ${nz(v.t)} seconds.` : ''));
  },
  async play(k) { const lin = x => x, v = this.v(k), go = (a, b, ms, q = k) => tween(ms, t => this.draw(q, a + (b - a) * t, false), lin); if (k === 1) await go(.001, 1, 1600); if (k === 2) await go(1, 2, 1600); if (k === 4) await go(2, 4, 2800); if (k === 7) await go(.001, v.t, 1600); },
  text(k) {
    const P = (n, ...a) => k === n ? pred(...a) : '', v = this.v(k), c = this.chg;
    const live = c && ask('scP', c.q, c.kind === 'both' ? [['It doubles', 0], ['It is halved', 0], ['It stays the same', 0]].map((x, i) => [x[0], `${i === 0 ? 'Correct' : 'Not quite'}. It changes from ${nz(c.t)} s to ${nz(v.t)} s: twice the data needs twice the time.`]) : c.kind === 'rate' ? ['It doubles', 'It is halved', 'It stays the same'].map((x, i) => [x, `${i === 1 ? 'Correct' : 'Not quite'}. It changes from ${nz(c.t)} s to ${nz(v.t)} s: the same data is transferred twice as fast.`])
      : [['It becomes shorter', v.t < c.t - 1e-9], ['It stays the same', Math.abs(v.t - c.t) < 1e-9], ['It becomes longer', v.t > c.t + 1e-9]].map(([l, ok]) => [l, `${ok ? 'Correct' : 'Not quite'}. It changes from ${nz(c.t)} s to ${nz(v.t)} s.`]));
    say(...[
      ['', '', ask('sc0', 'How long does it take to transfer a 100 MB process to a disk that transfers 50 MB every second?', [['0.5 seconds', NS], ['2 seconds', NS], ['5 seconds', NS]])],
      ['After 1 second: 50 MB', 'Half of P2 has been transferred.', ask('sc1', 'How much of P2 will be on the disk after 2 seconds?', [['75 MB', 'Every second adds the same amount, 50 MB.'], ['100 MB', 'Correct. 50 MB + 50 MB.'], ['150 MB', 'P2 has only 100 MB.']])],
      ['After 2 seconds: 100 MB', `${P(2, 'sc0', 1)}The complete process is on the disk.`, ask('sc2', 'Which calculation gives the 2 seconds?', [['100 / 50', 'Correct. It counts how many portions of 50 MB fit into 100 MB.'], ['100 × 50', 'This would grow with a faster disk.'], ['100 − 50', 'This gives the data that remains after 1 second.']])],
      ['Transfer time', 'For a fixed transfer rate, the time is directly proportional to the amount of data.', ask('sc3', 'P4 must run next, and it is still on the disk. Have we finished after these two seconds?', [['Yes', NS], ['No', NS]])],
      ['P4 needs the same time', `${P(4, 'sc3', 1)}P4 also has 100 MB, so its transfer takes another 2 seconds.`, ask('sc4', 'What is the total time of both transfers?', [['2,000 ms', 'The transfers do not take place at the same time.'], ['4,000 ms', 'Correct. The times are added.'], ['4 ms', 'Check the units: 1 s = 1,000 ms.']])],
      ['Total swapping time: 4 seconds', 'This is only the swapping component of this context switch. A context switch between two processes that are both in RAM needs no transfer.', ask('sc5', 'Can swapping dominate the time of a context switch?', [['Yes', 'Correct. The transfer time is by far the largest part.'], ['No', 'It can. Here the two transfers take 4 seconds.']])],
      this.hold ? ['', '', live] : [`Total time: ${nz(v.t)} s`, 'The two sizes may differ. Both transfers use the same rate.', live || ask('sc6', 'What happens to the total time if the process size or the transfer rate doubles? Use the buttons, then predict.')],
      ['Less data, less time', 'If the operating system knows how much memory is really in use, it transfers only that part.', ask('sc7', 'How could the operating system reduce the time for swapping?', [['Transfer only the memory in use', 'Correct. 40 MB instead of 100 MB: 1.6 s instead of 4 s.'], ['Transfer both images twice', 'This doubles the time.'], ['Use a faster CPU', 'The disk limits the transfer, not the CPU.']]), true]][k]);
    cards([]);
  },
  tools() {
    if (AK !== 6) return ''; const sl = (id, l, x, u, max) => `<label class="lab keep" for="s-${id}">${l}</label><input type="range" id="s-${id}" class="short" min="10" max="${max}" step="10" value="${x}"><span class="num unit" id="v-${id}">${x}${u}</span>`;
    return sl('o', 'Out', this.o, ' MB', 1000) + sl('i', 'In', this.i, ' MB', 1000) + sl('r', 'Rate', this.r, '', 1000) + `<button type="button" data-x="both" ${this.o > 500 || this.i > 500 ? 'disabled' : ''}>Double sizes</button><button type="button" data-x="rate" ${this.r > 500 ? 'disabled' : ''}>Double rate</button>`;
  },
  begin(kind, q) { const t = this.chg && this.hold ? this.chg.t : this.v(6).t; delete picks.scP; this.chg = {t, kind, q}; this.hold = true; },
  act(a, x, k) { if (k !== 6) return; if (a === 'both') { this.hold = false; this.begin('both', 'Both process sizes double. What happens to the total swapping time?'); this.o *= 2; this.i *= 2; } else if (a === 'rate') { this.hold = false; this.begin('rate', 'The transfer rate doubles. What happens to the total swapping time?'); this.r *= 2; } else return; settle(6); },
  slide(t) { const id = t.id.slice(2), old = {...this.v(6)}; if (!this.hold) this.begin('', ''); else this.chg.kind = ''; this[id] = +t.value; this.chg.q = `The values are now ${this.o} MB out, ${this.i} MB in and ${this.r} MB/s. How does the total time change?`; delete picks.scP; $('v-' + id).textContent = t.value + (id === 'r' ? '' : ' MB'); run++; const w = target !== null; target = null; pos[cur] = 6; activate(6); this.paint(6); this.text(6); if (w) controls(); },
  picked(q, k) { if (q === 'scP' && this.hold) { this.hold = false; settle(k); return true; } return false; },
  reset() { Object.assign(this, {o: 100, i: 100, r: 50, hold: false, chg: null}); }
});

/* ---------- 4: pending I/O, paging, mobile systems ---------- */
const SOME = [3, 8, 14, 27, 35, 42, 58, 66, 79, 91]; /* the ten 1 MB parts that are moved with paging */
const SwapModern = Screen({
  title: 'Limits and modern swapping', last: 7,
  scene: k => k === 0 ? 'P2 has requested input. The device will write the data directly into the physical memory of P2.' : k === 1 ? 'Unsafe hypothetical example, without any protection.' : k < 4 ? 'The same request, with protection.' : k < 6 ? 'P2 has 100 MB in pages of 4 KB: 25,600 pages. Each square stands for 1 MB = 1,024 KB, that is 256 pages. Transfer rate: 50 MB/s.' : k === 6 ? 'Paging and swapping answer different questions, and they can be combined.' : 'Examples from the textbook. Current mobile systems differ: some use memory compression, compressed RAM or storage-backed swapping.',
  guide: k => k < 4 ? 'How can pending I/O be protected?' : k < 7 ? 'How does swapping with paging differ from swapping a whole process?' : 'How did mobile systems free memory without swapping?',
  geo: () => compact() ? {vw: 760, vh: 1000, f: 19, ram: {x: 70, y: 330, w: 300, u: 140}, dev: [470, 640, 260, 120], st: [30, 60], A: [60, 74], B: [440, 74], z: 26, mid: [380, 440]} : {vw: 1840, vh: 630, f: 25, ram: {x: 700, y: 60, w: 400, u: 134}, dev: [1430, 336, 330, 140], st: [60, 120], A: [90, 80], B: [1230, 80], z: 48, mid: [920, 200]},
  paint(k, fresh) { this.draw(k, fresh); },
  draw(k, fresh, o = {}) {
    K = k; FRESH = fresh; const g = this.geo(), f = g.f, c = compact();
    if (k === 6) return this.trio(g); if (k === 7) return this.mobile(g); if (k >= 4) return this.pages(k, o.t ?? 1);
    const r = g.ram, bad = k === 1, [dx, dy, dw, dh] = g.dev, y2 = r.y + 2 * r.u, p = bad ? 'P4' : 'P2', cy = y2 + r.u / 2, dc = dy + dh / 2;
    let s = ramCol(r, [['OS', 0, ''], ['P1', 100, ''], [p, 200, ''], ['P3', 300, '']], {f});
    const buf = (y, t, col) => R(r.x + r.w - (c ? 112 : 150), y + 24, c ? 100 : 132, r.u - 48, '#fff', col, 5, 7) + T(r.x + r.w - (c ? 62 : 84), y + r.u / 2 + 7, t, f - 4, 'bold');
    s += `<g class="shadow">${R(dx, dy, dw, dh, V('slateT'), V('slate'), 4, 14)}</g>` + T(dx + dw / 2, dy + dh * .42, 'I/O device', f + 2, 'bold') + T(dx + dw / 2, dy + dh * .76, 'data for P2', f, 'bold').replace('<text', `<text style="fill:${PCOL.P2}"`);
    const xr = r.x + r.w + 14, L = (id, y, col, on) => { const kx = (xr + dx) / 2; return `<path id="w-${id}" d="M${dx} ${dc}H${kx}V${y}H${xr + 12}" ${on ? `class="flow" style="stroke:${col}"` : 'class="wire"'}/>` + (on ? head(xr, y, -1, col) : ''); };
    if (k === 0) s += buf(y2, 'expected', PCOL.P2) + L('io', cy, V('slate'), false);
    if (k === 1) s += buf(y2, 'data for P2', V('red')) + L('io', cy, V('red'), true) + R(r.x - 2, y2 - 2, r.w + 4, r.u + 4, 'none', V('red'), 7, 12);
    if (k === 2) s += buf(y2, 'data', V('green')) + L('io', cy, V('green'), true) + R(r.x - 2, y2 - 2, r.w + 4, r.u + 4, 'none', V('ink'), 7, 12, 'stroke-dasharray="14 8"');
    if (k === 3) { const x0 = r.x - (c ? 4 : 6), X = r.x - (c ? 50 : 90); s += R(r.x + 3, r.y + 3, r.w - 6, r.u - 6, PCOL.OS, 'none', 0, 8) + T(r.x + (r.w - (c ? 112 : 150)) / 2, r.y + r.u / 2 + 8, 'Kernel', f + 2, 'bold w') + buf(r.y, 'buffer', V('orange')) + L('io', r.y + r.u / 2, V('orange'), true) + buf(y2, 'data', V('green')) + `<path id="w-copy" d="M${x0} ${r.y + r.u / 2}H${X}V${cy}H${x0 - 14}" class="flow sG"/>` + head(x0 - 1, cy, 1, V('green')) + badge((xr + dx) / 2, (r.y + dc) / 2, 1, 'orange') + badge(X, (r.y + cy) / 2 + 20, 2, 'green'); }
    const st = [[], ['P2 requests input', 'P2 is swapped out', 'P4 receives the same memory', 'the input arrives in P4'], ['P2 requests input', 'P2 is locked in memory', 'the input arrives in P2', 'P2 may be swapped out'], ['input arrives in a kernel buffer', 'P2 may be swapped meanwhile', 'P2 is in memory again', 'the kernel copies the data to P2']][k];
    if (k === 1) s += pillG(g.st[0], c ? 14 : 40, 'Unsafe, hypothetical', V('red'), f - 2); if (k === 2 || k === 3) s += pillG(g.st[0], c ? 14 : 40, k === 2 ? 'Solution 1: do not move P2' : 'Solution 2: kernel buffer', V('ink'), f - 2);
    s += `<g class="${fresh ? 'new' : ''}">` + st.map((t, i) => { const y = g.st[1] + 30 + i * (c ? 50 : 84), last = i === 3; return badge(g.st[0] + 20, y, i + 1, last ? (bad ? 'red' : 'green') : 'slate', c ? 16 : 20) + T(g.st[0] + 54, y + 8, t, f, last ? 'bold ' + (bad ? 'fR' : 'fG') : '', 'start'); }).join('') + '</g>';
    finish(g.vw, g.vh, s, k === 0 ? 'P2 waits for input into its memory from 200 to 300 MB.' : k === 1 ? 'P2 has been swapped out. The input for P2 is written into memory that now belongs to P4.' : k === 2 ? 'P2 stays in memory until the input has arrived.' : 'The input goes into a kernel buffer and is copied to P2 later.');
  },
  /* the same process moved completely, or only a few of its pages */
  pages(k, t) {
    const g = this.geo(), f = g.f, c = compact(), z = g.z, all = k === 4, mv = i => all || SOME.includes(i), N = all ? 100 : 10, ord = i => all ? i : SOME.indexOf(i); let s = '';
    s += T(g.A[0], g.A[1] - 24, 'P2 in RAM', f, 'bold', 'start') + `<g class="shadow">${R(g.A[0] - 12, g.A[1] - 12, 10 * z + 20, 10 * z + 20, '#fff', V('ink'), 4, 12)}</g>` + disk(g.B[0] - 26, g.B[1] - 44, 10 * z + 48, 10 * z + 76, f, '', 18) + T(g.B[0], g.B[1] - 50, 'Backing store', f, 'bold', 'start');
    for (let i = 0; i < 100; i++) { const X0 = (i % 10) * z, Y0 = Math.floor(i / 10) * z, gone = mv(i) && ord(i) < N * t; s += R(g.A[0] + X0, g.A[1] + Y0, z - 4, z - 4, gone ? '#fff' : PCOL.P2, gone ? PCOL.P2 : 'none', 2, 4, gone ? 'stroke-dasharray="4 4"' : '') + (gone ? R(g.B[0] + X0, g.B[1] + Y0, z - 4, z - 4, PCOL.P2, 'none', 0, 4) : ''); }
    const mb = Math.round(N * t), [mx, my] = g.mid, L = (i, a, cl, zz = f) => T(mx, my + i * (c ? 42 : 56), a, zz, cl);
    s += c ? '' : `<path d="M620 ${my + 256}H1180" class="flow" style="stroke:${PCOL.P2}"/>` + head(1196, my + 256, 1, PCOL.P2);
    s += L(0, all ? 'Whole process' : 'Selected pages', 'bold', f + 8) + L(1, `${mb} MB`, 'm', c ? 34 : 46) + L(2, `${num2(mb * 256)} pages`, 'bold', f + 2) + L(3, `${mb} / 50 = ${nz(mb / 50)} s`, 'm', f + 2) + (c ? '' : T(mx, my + 238, all ? 'swap out' : 'page out', f, 'bold')) + (t === 1 ? T(mx, my + (c ? 180 : 310), all ? 'nothing remains in RAM' : '90 MB remain in RAM', f, 'mu') : '');
    finish(g.vw, c ? 700 : g.vh, s, `${mb} MB, ${mb * 256} pages, are moved to the backing store in ${nz(mb / 50)} seconds.`);
  },
  trio(g) {
    const c = compact(), f = g.f - (c ? 0 : 1), F = c ? f : 30, W = c ? 720 : 570, H = c ? 290 : 400, at = i => c ? [20, 20 + i * 315] : [40 + i * 600, 70];
    const s = cardG(...at(0), W, H, 'Paging', ['Divides memory into pages, frames', '!Where is a page in RAM?', 'Page table and MMU', 'No transfer to the disk needed'], V('purple'), F) + cardG(...at(1), W, H, 'Traditional swapping', ['Moves a whole memory image', '!Which processes are in RAM?', 'Uncommon in current', 'general-purpose systems'], PCOL.P2, F) + cardG(...at(2), W, H, 'Swapping with paging', ['Moves single pages', '!Page out: RAM to backing store', '!Page in: backing store to RAM', 'Common in modified forms'], V('green'), F) + (c ? '' : T(920, 540, 'Modified forms swap only when free memory is very low.', f + 1, 'bold'));
    finish(g.vw, g.vh, s, 'Paging organises memory. Traditional swapping moves whole processes. Swapping with paging moves single pages.');
  },
  mobile(g) {
    const c = compact(), f = g.f - (c ? 0 : 1), F = c ? f : 30, W = c ? 720 : 570, H = c ? 290 : 400, at = i => c ? [20, 20 + i * 315] : [40 + i * 600, 70];
    const s = cardG(...at(0), W, H, 'Flash storage', ['Small amount of space', 'Limited number of write cycles', 'Poor throughput to the CPU', '!Swapping not typical'], V('ink'), F) + cardG(...at(1), W, H, 'iOS (textbook)', ['Asks apps to release memory', 'Read-only data is discarded and', 'reloaded from flash if needed', '!Apps may be terminated'], V('blue'), F) + cardG(...at(2), W, H, 'Android', ['May kill background processes', 'Apps can restore saved UI state', 'when recreated', '!zRAM can hold compressed pages'], V('green'), F) + T(c ? 380 : 920, c ? 975 : 540, 'Both systems support paging.', f + 1, 'bold');
    finish(g.vw, g.vh, s, 'Examples of memory management on iOS and Android.');
  },
  async play(k) {
    const g = this.geo(), r = g.ram, lin = t => t;
    if (k >= 1 && k <= 3) { this.draw(k, false); const p = $('w-io'), len = p.getTotalLength(), e = add(tokenG('data', k === 1 ? 'red' : k === 2 ? 'green' : 'orange', compact() ? 18 : 24)); await tween(1500, t => { const q = p.getPointAtLength(len * t); e.setAttribute('transform', `translate(${q.x},${q.y})`); }); e.remove(); if (k === 3) { const p2 = $('w-copy'), l2 = p2.getTotalLength(), e2 = add(tokenG('copy', 'green', compact() ? 18 : 24)); await tween(1300, t => { const q = p2.getPointAtLength(l2 * t); e2.setAttribute('transform', `translate(${q.x},${q.y})`); }); e2.remove(); } if (k === 1) await pulse([r.x, r.y + 2 * r.u, r.w, r.u], 'red'); }
    if (k === 4) await tween(2400, t => this.pages(4, t), lin); if (k === 5) await tween(900, t => this.pages(5, t), lin);
  },
  text(k) {
    const P = (n, ...a) => k === n ? pred(...a) : '';
    say(...[
      ['', '', ask('sd0', 'What could happen if P2 is swapped out before the I/O operation finishes?', [['Nothing', NS], ['The data arrives in memory of another process', NS], ['The device waits for P2', NS]])],
      ['The data arrives in memory of P4', `${P(1, 'sd0', 1)}The device still uses the old physical address. P4 is damaged, and P2 never receives its data.`, ask('sd1', 'How can this be prevented without a kernel buffer?', [['Keep P2 in memory until the I/O is complete', 'Correct. The memory is neither moved nor reused.'], ['Swap P2 out faster', 'The device would still write to the old address.']])],
      ['Solution 1: P2 stays in memory', 'The affected memory is not moved or reused before the I/O operation is complete.', ask('sd2', 'Suppose that the device always writes into memory of the operating system instead. Can P2 be swapped out safely?', [['Yes', NS], ['No', NS]])],
      ['Solution 2: double buffering', `${P(3, 'sd2', 0)}The data goes first into a kernel buffer and later into the memory of P2.`, ask('sd3', 'What is the disadvantage of double buffering?', [['The data is copied twice', 'Correct. The additional copy is overhead.'], ['P2 can never be swapped', 'It can, because the device does not use its memory.'], ['The data is lost', 'No. It waits in the kernel buffer.']])],
      ['Traditional swapping moves everything', '100 MB at 50 MB/s take 2 seconds, and nothing of P2 remains in RAM.', ask('sd4', 'Suppose that only 10 MB of RAM are needed. Why transfer the entire process if only some of its pages must be removed?', [['It is not necessary', NS], ['A process cannot be divided', NS]])],
      ['With paging, selected pages move', `${P(5, 'sd4', 0)}10 MB are 2,560 pages and take 0.2 seconds, a tenth of the time.`, ask('sd5', 'P2 is paged. Does this mean that its pages are being swapped?', [['Yes', 'Not necessarily. Paging divides memory; all pages may stay in RAM.'], ['No', 'Correct. Paging divides memory; swapping moves data to and from the disk.']])],
      ['Paging and swapping are different', 'Paging organises memory, swapping moves data. Which pages are moved, and when, is the subject of the next chapter.', ask('sd6', 'Phones store data in flash memory. Why did they typically not support swapping?', [['Little space and limited write cycles', 'Correct. Frequent swapping would also be slow.'], ['They have no operating system', 'They have one, for example iOS or Android.']])],
      ['Mobile systems free memory differently', 'These are examples from the textbook, not rules for all current devices.', null, true]][k]);
    cards([]);
  },
  tools() { return AK === 4 || AK === 5 ? `<span class="lab keep">Transfer</span><span class="seg"><button type="button" data-x="v4" aria-pressed="${AK === 4}">Whole process</button><button type="button" data-x="v5" aria-pressed="${AK === 5}">Selected pages</button></span>` : ''; },
  act(a) { if (a === 'v4') advance(4); if (a === 'v5') advance(5); }
});
