/* Practice Mode. questions.js holds the original generators and checking rules. */

/* the complete problem of the previous version: nine answers for one random system */
const FULL = {full: ['Complete problem', () => {
  const n = pPick([2, 3, 4]), m = n + pPick([2, 3]), k = m + 1, z = 2 ** n, np = 2 ** (m - n), nf = 2 ** (k - n), pt = pMix([...Array(nf).keys()]).slice(0, np), la = pRnd(2 ** m);
  const p = Math.floor(la / z), d = la % z, f = pt[p], pa = f * z + d, F = (k, lab, a, hint, wrong) => ({...num(k, lab, a, v => wrong(v) || 'Incorrect. ' + hint), hint});
  return {text: `A byte-addressable system has a logical address space of <b>${2 ** m} bytes</b> and a physical memory of <b>${2 ** k} bytes</b>. The page size is <b>${z} bytes</b>. The page table of a running process is shown. The CPU generates logical address <b class="cB">${la}</b>.`, extra: pTable(pt),
    fields: [
      F('pages', 'Number of pages', np, 'Divide the logical address space size by the page size.', v => v === m - n ? 'This is the number of page-number bits. The number of pages is 2 raised to that value.' : v === nf ? 'This is the number of frames. Use the logical address space, not the physical memory.' : ''),
      F('frames', 'Number of frames', nf, 'Divide the physical memory size by the frame size (equal to the page size).', v => v === k - n ? 'This is the number of frame-number bits. The number of frames is 2 raised to that value.' : v === np ? 'This is the number of pages. Use the physical memory size.' : ''),
      F('obits', 'Offset bits n', n, 'How many bits are needed to number every byte inside one page? Use n = log₂ S.', v => v === z ? 'This is the page size in bytes. The offset field needs log₂ S bits.' : v === m - n ? 'This is the length of the page-number field.' : ''),
      F('pbits', 'Page-number bits', m - n, 'Find m = log₂(logical address space). Page-number bits = m − n.', v => v === np ? 'This is the number of pages, not the number of bits needed to write a page number.' : v === n ? 'This is the length of the offset field.' : v === m ? 'This is the whole logical address length m. Subtract the offset bits.' : ''),
      F('fbits', 'Frame-number bits', k - n, 'Find k = log₂(physical memory). Frame-number bits = k − n.', v => v === nf ? 'This is the number of frames, not the number of bits.' : v === m - n ? 'This is the page-number length. The frame field uses the physical address length k.' : v === k ? 'This is the whole physical address length k. Subtract the offset bits.' : ''),
      F('p', 'Page number p', p, 'How many complete pages come before the address? Use ⌊LA / S⌋.', v => v === Math.round(la / z) ? 'This value results from rounding. Use the floor: count only complete pages.' : v === d ? 'This value is the offset, not the page number.' : ''),
      F('d', 'Offset d', d, 'Subtract the base address of the page (p × S) from LA, or take LA mod S.', v => v === p ? 'This value is the page number. The offset is the remainder of the division.' : v >= z ? `An offset must be smaller than the page size (0 to ${z - 1}).` : ''),
      F('f', 'Frame number f', f, 'This value is not calculated. Read the page table entry whose index is your page number.', v => v === p ? 'This is the page number. The frame number is the entry stored in the page table for that page.' : pt.includes(v) ? 'This frame belongs to a different page. Check that you used the row whose index equals your page number.' : ''),
      F('pa', 'Physical address PA', pa, 'Find the base address of the frame (f × S) and add the offset.', v => v === p * z + d ? 'You used the page number instead of the frame number.' : v === f + d ? 'Multiply the frame number by the frame size before adding the offset.' : v === f * z ? 'This is the base address of the frame. Add the offset.' : '')],
    steps: [`Pages = ${2 ** m} / ${z} = <b>${np}</b>; frames = ${2 ** k} / ${z} = <b>${nf}</b>`, `n = log₂ ${z} = <b>${n}</b>; m = log₂ ${2 ** m} = ${m}; k = log₂ ${2 ** k} = ${k}`, `Page-number bits = ${m} − ${n} = <b>${m - n}</b>; frame-number bits = ${k} − ${n} = <b>${k - n}</b>`, `<span class="cB">p = ⌊${la} / ${z}⌋ = ${p}</span>`, `<span class="cO">d = ${la} mod ${z} = ${d}</span> (check: ${la} = ${p} × ${z} + ${d})`, `<span class="cG">f = PageTable[${p}] = ${f}</span>, looked up`, `<span class="cG">PA = ${f} × ${z} + ${d} = ${pa}</span>`, `Binary: <span class="cB">${pBin(p, m - n)}</span> <span class="cO">${pBin(d, n)}</span> → <span class="cG">${pBin(f, k - n)}</span> <span class="cO">${pBin(d, n)}</span> = ${pBin(pa, k)}₂`]};
}]};

/* conceptual questions: the 16 statements and the checks of the lecture screens */
const YN = ['Yes', 'No'];
const CHECKS = [
  ['Can one page be split between two frames?', 'No', YN, 'In this model, each page in memory occupies exactly one frame.', 'What does it mean that both have the same size?'],
  ['Three frames are free. Can a process of four pages be loaded completely?', 'No', YN, 'Four pages need four free frames, in any positions.', 'Compare the number of pages with the number of free frames.'],
  ['Must the four pages of a process occupy neighbouring frames?', 'No', YN, 'The page table records the location of each page separately, so any free frames can be used.', 'What does the page table record?'],
  ['S = 4 bytes. Can an offset equal 4?', 'No', YN, 'Offsets are 0 to 3. A distance of 4 bytes is the first byte of the next page.', 'What is the distance of the last byte of a page from its first byte?'],
  ['A logical address space has 16 bytes. What is its largest address?', '15', ['4', '15', '16'], 'An address is the distance in bytes from the start, so the first byte has address 0. A space of N bytes has addresses 0 to N − 1.', 'Which address does the first byte have?'],
  ['A process uses 3 of the 4 pages in its logical address space. Does its page table necessarily have only 3 entries?', 'No', YN, 'A complete flat single-level page table has one entry for every possible logical page, here 4. The unused page has no frame, so it does not cause internal fragmentation.', 'What is the table indexed by?'],
  ['Smaller pages reduce internal fragmentation on average. Why are very small pages not used?', 'They need more page-table entries', ['They need more page-table entries', 'They cause external fragmentation', 'They make addresses longer'], 'Smaller pages require more page-table entries to map the same amount of memory, and each entry occupies memory.', 'What must be stored for every page?'],
  ['Without the page table, which quantities can still be found from LA and S?', 'p and d', ['p and d', 'f and PA', 'All of them'], 'p = ⌊LA / S⌋ and d = LA mod S use only LA and S. The frame number f must be looked up, and PA depends on it.', 'Which formulas contain only LA and S?']
];
const CONCEPTS = [...CHECKS.map(([t, a, o, why, h]) => ({name: 'Check your understanding', text: `<b>${t}</b>`, fields: [opt('c', 'Answer', a, o)], hint: h, steps: [`Answer: <b>${a}</b>.`, why]})),
  ...TF.map(([s, t, why]) => ({name: 'True or false', text: `<b>${s}</b>`, fields: [opt('t', 'Answer', t ? 'True' : 'False', ['True', 'False'])], hint: 'Test the statement on the example system: S = 4 bytes, page table 0→5, 1→6, 2→4, 3→1.', steps: [`The statement is <b>${t ? 'true' : 'false'}</b>.`, why]}))];
const binf = (k, lab, ans, bits, wrong) => ({k, lab, ans, bits, type: 'bin', wrong});
const EXERCISES = [
  {name: 'Exercise 1: complete translation', alt: ['complete', 'full'], text: 'A byte-addressable system has a logical address space of <b>128 bytes</b>, a physical memory of <b>64 bytes</b> and a page size of <b>16 bytes</b>. A process uses pages 0 to 2 only. The CPU generates logical address <b class="cB">39</b>.', extra: pTable([2, 0, 3]),
    fields: [num('np', 'Number of pages in the logical address space', 8, v => v === 3 ? 'This is the number of pages used by the process. The question asks about the whole logical address space.' : v === 4 ? 'This is the number of frames.' : ''), num('nf', 'Number of frames', 4, v => v === 8 ? 'This is the number of pages.' : ''), num('m', 'm (bits)', 7), num('k', 'k (bits)', 6), num('n', 'n (bits)', 4), num('pb', 'Page-number bits', 3), num('fb', 'Frame-number bits', 2), num('p', 'Page number p', 2, v => v === 7 ? 'This is the offset.' : v === 3 ? 'Count complete pages only: use the floor.' : ''), num('d', 'Offset d', 7, v => v === 2 ? 'This is the page number.' : ''), num('f', 'Frame number f', 3, v => v === 2 ? 'This is the page number, or the entry of page 0. Read the entry with index p.' : ''), num('pa', 'Physical address PA', 55, v => v === 48 ? 'This is the frame base address. Add the offset.' : v === 39 ? 'This is the logical address.' : ''), binf('pb2', 'PA in binary (6 bits)', 55, 6, v => v === 39 ? 'Replace the page bits by the frame bits.' : '')],
    hint: 'Work in the order of the fields: memory organisation, address lengths, decimal translation, binary translation.',
    steps: ['Memory organisation: 128 / 16 = <b>8 pages</b>; 64 / 16 = <b>4 frames</b>. The logical address space may be larger than physical memory. This process uses only 3 of its 8 pages.', 'Address lengths: m = log₂ 128 = <b>7</b>; k = log₂ 64 = <b>6</b>; n = log₂ 16 = <b>4</b>', 'Page number: 7 − 4 = <b>3 bits</b>; frame number: 6 − 4 = <b>2 bits</b>', '<span class="cB">p = ⌊39 / 16⌋ = 2</span>; <span class="cO">d = 39 − 2 × 16 = 7</span>', '<span class="cG">f = PageTable[2] = 3</span>; <span class="cG">PA = 3 × 16 + 7 = 55</span>', 'Binary: 39 = <span class="cB">010</span> <span class="cO">0111</span> → <span class="cG">11</span> <span class="cO">0111</span>; 110111₂ = 32 + 16 + 4 + 2 + 1 = <b>55</b>']},
  {name: 'Exercise 2: crossing a page boundary', alt: ['level2', 'edge'], text: 'The page size is <b>8 bytes</b>. A process reads logical addresses <b>14, 15, 16 and 17</b> in this order. Find the physical address of each reference and explain why the physical addresses are not all consecutive.', extra: pTable([3, 6, 1]),
    fields: [num('a', 'PA of 14', 54), num('b', 'PA of 15', 55), num('c', 'PA of 16', 8, v => v === 56 ? 'Address 16 is in page 2. Look up its own page-table entry.' : ''), num('e', 'PA of 17', 9, v => v === 57 ? 'Address 17 is in page 2. Look up its own page-table entry.' : ''), opt('w', 'Why are they not all consecutive?', 'Page 2 is not in the frame that follows the frame of page 1', ['The offset is lost at a page boundary', 'Page 2 is not in the frame that follows the frame of page 1', 'Logical addresses 15 and 16 are not consecutive'])],
    hint: 'Find p and d for each address. Is 16 a multiple of 8?',
    steps: ['14: p = 1, d = 6, f = 6, PA = 6 × 8 + 6 = <b>54</b>', '15: p = 1, d = 7, f = 6, PA = 6 × 8 + 7 = <b>55</b>', '16: p = 2, d = 0, f = 1, PA = 1 × 8 + 0 = <b>8</b>', '17: p = 2, d = 1, f = 1, PA = 1 × 8 + 1 = <b>9</b>', 'Address 15 is the last byte of page 1, and address 16 is the first byte of page 2. These pages are stored in different, non-neighbouring frames. Consecutive logical addresses are always physically consecutive within one page. Across a page boundary, this occurs only if the next page is in the next frame; here, page 2 would have to be in frame 7.']},
  {name: 'Exercise 3: fragmentation and page size', alt: ['level3', 'trade'], text: 'A process requires <b>10,000 bytes</b>. Compare page sizes of <b>4,096 bytes</b> and <b>1,024 bytes</b>. Find the pages required and the internal fragmentation for each, and state the advantage of each page size.',
    fields: [num('a', 'Pages, S = 4,096', 3, v => v === 2 ? 'The partly filled last page also needs a frame: use the ceiling.' : ''), num('b', 'Unused bytes, S = 4,096', 2288, v => v === 1808 ? 'These are the used bytes of the last page.' : ''), num('c', 'Pages, S = 1,024', 10, v => v === 9 ? 'The partly filled last page also needs a frame: use the ceiling.' : ''), num('e', 'Unused bytes, S = 1,024', 240, v => v === 784 ? 'These are the used bytes of the last page.' : ''), opt('w', 'Which page size wastes less memory here?', '1,024 bytes', ['4,096 bytes', '1,024 bytes']), opt('x', 'Which page size requires fewer mappings?', '4,096 bytes', ['4,096 bytes', '1,024 bytes'])],
    hint: 'Use the ceiling for the pages, then subtract the process size from the allocated memory.',
    steps: ['S = 4,096: ⌈2.44⌉ = <b>3</b> pages; 12,288 − 10,000 = <b>2,288 bytes</b> unused', 'S = 1,024: ⌈9.77⌉ = <b>10</b> pages; 10,240 − 10,000 = <b>240 bytes</b> unused', 'The 1,024-byte pages waste less memory. The 4,096-byte pages require fewer mappings: 3 instead of 10.']},
  {name: 'Classroom exercise', alt: ['complete', 'full'], text: 'A byte-addressable system has a logical address space of <b>64 bytes</b>, a physical memory of <b>128 bytes</b> and a page size of <b>8 bytes</b>. The CPU generates logical address <b class="cB">45</b>.', extra: pTable([3, 9, 14, 0, 6, 11, 2, 15]),
    fields: [num('np', 'Number of pages', 8), num('nf', 'Number of frames', 16), num('m', 'm (bits)', 6), num('k', 'k (bits)', 7), num('n', 'n (bits)', 3), num('pb', 'Page-number bits', 3), num('fb', 'Frame-number bits', 4), num('p', 'Page number p', 5, v => v === 6 ? 'Count complete pages only: use the floor.' : ''), num('d', 'Offset d', 5), num('f', 'Frame number f', 11, v => v === 5 ? 'This is the page number. Read the entry stored at this index.' : ''), num('b', 'Frame base address', 88, v => v === 11 ? 'This is the frame number. Multiply it by the page size.' : ''), num('pa', 'Physical address PA', 93, v => v === 88 ? 'This is the frame base address. Add the offset.' : v === 45 ? 'This is the logical address.' : v === 16 ? 'Multiply f by S before adding d.' : ''), binf('bb', 'PA in binary (7 bits)', 93, 7), opt('w', 'Which quantity is looked up, not calculated?', 'Frame number', ['Page number', 'Offset', 'Frame number', 'Frame base address'])],
    hint: 'Work in the order of the fields. Use p as the index of the page table.',
    steps: ['64 / 8 = <b>8 pages</b>; 128 / 8 = <b>16 frames</b>', 'm = log₂ 64 = <b>6</b>; k = log₂ 128 = <b>7</b>; n = log₂ 8 = <b>3</b>', 'Page number: 6 − 3 = <b>3 bits</b>; frame number: 7 − 3 = <b>4 bits</b>', '<span class="cB">p = ⌊45 / 8⌋ = ⌊5.625⌋ = 5</span>; <span class="cO">d = 45 − 5 × 8 = 5</span>', '<span class="cG">f = PageTable[5] = 11</span>, looked up', 'Frame base address = 11 × 8 = 88; <span class="cG">PA = 88 + 5 = 93</span>', '<span class="cB">101</span> <span class="cO">101</span> → <span class="cG">1011</span> <span class="cO">101</span>; 1011101₂ = 64 + 16 + 8 + 4 + 1 = <b>93</b>', 'The frame number is looked up. The operating system chooses the frame, and the page table records the mapping.']}
];
const SETS = [
  {id: 'level1', name: 'Level 1', sub: 'Direct application of formulas', bank: QB[1]},
  {id: 'level2', name: 'Level 2', sub: 'Multi-step calculations and analysis', bank: QB[2]},
  {id: 'level3', name: 'Level 3', sub: 'Critical thinking and conceptual reasoning', bank: QB[3]},
  {id: 'complete', name: 'Complete problems', sub: 'Nine quantities of one system', bank: FULL},
  {id: 'concepts', name: 'Concept checks', sub: `${CONCEPTS.length} statements and questions`, list: CONCEPTS},
  {id: 'tlb', name: 'Page table, TLB and access time', sub: 'Address of an entry, LRU, hit ratio and EAT', bank: TLBQ},
  {id: 'protection', name: 'Protection and shared pages', sub: 'Valid bit, permissions, PTLR and shared memory', bank: PROTQ},
  {id: 'swapping', name: 'Swapping', sub: 'Concepts and transfer times', bank: SWAPQ},
  {id: 'exercises', name: 'Written exercises', sub: 'From the lesson, with solutions', list: EXERCISES}
];
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
const Practice = {
  set: 0, key: 'count', q: null, ans: [], res: null, hint: false, shown: 0, solved: new Set(),
  keys: s => s.bank ? Object.keys(s.bank) : s.list.map((_, i) => String(i)),
  topic: (s, k) => s.bank ? s.bank[k][0] : s.list[+k].name,
  load(set, key, same) {
    const s = SETS[set]; this.set = set; this.key = key;
    if (s.bank) { const last = this.q && this.q.text; let t = 0; do this.q = s.bank[key][1](); while (!this.q.fixed && this.q.text === last && ++t < 20); this.q.name = s.bank[key][0]; }
    else this.q = s.list[+key];
    this.ans = this.q.fields.map(() => ''); this.res = null; this.hint = false; this.shown = 0; this.draw();
  },
  next() { const k = this.keys(SETS[this.set]), i = k.indexOf(this.key); if (i < k.length - 1) this.load(this.set, k[i + 1]); else { const n = (this.set + 1) % SETS.length; this.load(n, this.keys(SETS[n])[0]); } },
  draw() {
    const s = SETS[this.set], q = this.q, r = this.res, ks = this.keys(s), i = ks.indexOf(this.key);
    const msg = j => r && r[j].ok !== null ? `<span class="fm ${r[j].ok ? 'yes' : 'no'}">${r[j].ok ? 'Correct.' : r[j].msg[0].toUpperCase() + r[j].msg.slice(1)}</span>` : r && r[j].msg ? '<span class="fm todo">Not answered yet.</span>' : '';
    const st = j => r && r[j].ok !== null ? (r[j].ok ? 'ok' : 'bad') : '';
    const f = q.fields.map((x, j) => x.type === 'opt'
      ? `<fieldset class="pfield opt ${x.short ? 'short' : ''} ${st(j)}"><legend>${x.lab}</legend><div class="choices">${x.opts.map(o => `<label><input type="radio" name="p${j}" data-j="${j}" value="${o}" ${this.ans[j] === o ? 'checked' : ''}><span>${o}</span></label>`).join('')}</div>${msg(j)}</fieldset>`
      : `<div class="pfield ${st(j)}"><label for="p${j}">${x.lab}</label><input id="p${j}" data-j="${j}" inputmode="${x.type === 'dec' ? 'decimal' : x.type === 'bin' || !pUnit(x) ? 'numeric' : 'text'}" autocomplete="off" value="${esc(this.ans[j])}" ${st(j) === 'bad' ? 'aria-invalid="true"' : ''}>${msg(j)}</div>`).join('');
    const right = r ? r.filter(x => x.ok).length : 0, wrong = r ? r.filter(x => x.ok === false).length : 0, todo = r ? r.length - right - wrong : 0, all = right === q.fields.length;
    const hint = () => { const j = q.fields.findIndex((x, j) => pCheck(x, this.ans[j]).ok !== true); return q.fields[0].hint && j >= 0 ? `<b>Hint for ${q.fields[j].lab}.</b> ${q.fields[j].hint}` : `<b>Hint.</b> ${q.hint || 'All answers are correct.'}`; };
    $('practice').innerHTML = `<div class="phead"><div><h2>${q.name}</h2><p>${s.name}, question ${i + 1} of ${ks.length}</p></div><p class="score"><b>${this.solved.size}</b> of ${SETS.reduce((n, x) => n + this.keys(x).length, 0)} solved</p></div>
<form id="pform" novalidate><div class="prob"><p>${q.text}</p>${q.extra || ''}</div><div class="fields ${q.fields.length === 1 ? 'one' : ''}">${f}</div>
<div class="pres" aria-live="polite">${r ? (r.every(x => x.ok === null) ? '<p>Enter an answer first.</p>' : all ? '<p class="yes res">All answers are correct. Try new numbers or continue with the next question.</p>' : `<p><b>${right} of ${r.length} correct${wrong ? `, ${wrong} incorrect` : ''}${todo ? `, ${todo} not answered yet` : ''}.</b> ${wrong ? `Correct the marked answers${todo ? ', complete the others' : ''} and check again.` : 'Complete the remaining answers and check again.'}</p>`) : ''}</div>
<div class="pbtn"><button type="submit" class="pri">Check answers</button><button type="button" data-p="hint" aria-pressed="${this.hint}">Hint</button><button type="button" data-p="step" ${this.shown >= q.steps.length ? 'disabled' : ''}>${this.shown ? 'Next solution step' : 'Show solution step by step'}</button><button type="button" class="quiet" data-p="clear">Clear answers</button><span class="grow"></span>${s.bank && !q.fixed ? '<button type="button" data-p="new">New numbers</button>' : q.alt ? '<button type="button" data-p="alt">Similar problem, new numbers</button>' : ''}<button type="button" data-p="next">Next question</button></div>
${this.hint ? `<div class="hint">${hint()}</div>` : ''}${this.shown ? `<ol class="sol" aria-live="polite">${q.steps.slice(0, this.shown).map((t, j) => `<li class="${j === this.shown - 1 ? 'newh' : ''}">${t}</li>`).join('')}</ol>` : ''}</form>`;
  },
  check() {
    this.res = this.q.fields.map((f, j) => pCheck(f, this.ans[j]));
    if (this.res.every(r => r.ok)) { this.solved.add(SETS[this.set].id + ':' + this.key); saveProgress(); }
    this.draw(); toc();
  },
  act(a) {
    if (a === 'hint') this.hint = !this.hint;
    if (a === 'step') this.shown++;
    if (a === 'clear') { this.ans = this.ans.map(() => ''); this.res = null; }
    if (a === 'new') return this.load(this.set, this.key), toc();
    if (a === 'next') return this.next(), toc(), $('main').scrollTo(0, 0);
    if (a === 'alt') return this.load(SETS.findIndex(s => s.id === this.q.alt[0]), this.q.alt[1]), toc();
    this.draw(); document.querySelector(`#practice [data-p="${a}"]:not(:disabled)`)?.focus({preventScroll: true});
  }
};
$('practice').addEventListener('input', e => {
  const j = e.target.dataset.j; if (j === undefined) return;
  Practice.ans[j] = e.target.value;
  if (Practice.res) { Practice.res[j] = {ok: null}; const w = e.target.closest('.pfield'); w.classList.remove('ok', 'bad'); w.querySelector('.fm')?.remove(); e.target.removeAttribute('aria-invalid'); }
});
$('practice').addEventListener('submit', e => { e.preventDefault(); Practice.check(); });
$('practice').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) Practice.act(b.dataset.p); });
