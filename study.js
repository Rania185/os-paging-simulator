/* Study Mode: pages of the original text, each with the simulations that belong to it.
   Numbers in the text follow the current address, page table, process size and page size. */
const SECTIONS = ['Overview', 'Motivation for Paging', 'Logical and Physical Memory', 'Pages and Frames', 'Page Table and Free-Frame Allocation', 'Address Translation', 'Binary Representation', 'Internal Fragmentation', 'Don’t Confuse and Formula Summary', 'Student Exercises', 'Page-Table Implementation', 'Translation Look-Aside Buffer', 'Effective Access Time', 'Memory Protection', 'Shared Pages', 'Swapping', 'Conclusion', 'References'];
const PAGES = [
  {id: 'overview', s: 0, t: 'Learning outcomes', x: ['s0.0'], sims: []},
  {id: 'external-fragmentation', s: 1, t: 'External fragmentation and paging', x: ['s1.0', 's1.1'], sims: ['motivation']},
  {id: 'memory-access', s: 2, t: 'CPU, MMU and main memory', x: ['s2.0'], sims: ['memory-access']},
  {id: 'address-spaces', s: 2, t: 'Addresses and address spaces', x: ['s2.1'], sims: ['two-memories']},
  {id: 'definitions', s: 3, t: 'Definitions and main example', x: ['s3.0'], sims: ['pages-frames']},
  {id: 'counting', s: 3, t: 'Counting pages and frames', x: ['s3.1'], sims: ['counting']},
  {id: 'loading', s: 4, t: 'Loading a process', x: ['s4.0'], sims: ['free-frames']},
  {id: 'paging-model', s: 4, t: 'Paging model and page table', x: ['s4.1', 's4.2'], sims: ['two-memories']},
  {id: 'problem', s: 5, t: 'The translation problem', x: ['s5.0'], sims: ['problem']},
  {id: 'page-offset', s: 5, t: 'Page number and offset', x: ['s5.1'], sims: ['page-number', 'offset']},
  {id: 'frame-number', s: 5, t: 'Frame number', x: ['s5.2'], sims: ['frame-number']},
  {id: 'physical-address', s: 5, t: 'Frame base address and physical address', x: ['s5.3'], sims: ['physical-address']},
  {id: 'simulator', s: 5, t: 'Complete translation simulator', x: ['s5.4'], sims: ['simulator']},
  {id: 'binary-fields', s: 6, t: 'Address fields', x: ['s6.0'], sims: ['binary-fields']},
  {id: 'binary-translation', s: 6, t: 'Translating addresses in binary', x: ['s6.1'], sims: ['binary-translation']},
  {id: 'internal-fragmentation', s: 7, t: 'Unused bytes in the last page', x: ['s7.0'], sims: ['internal-fragmentation']},
  {id: 'page-size', s: 7, t: 'Page-size trade-off', x: ['s7.1'], sims: ['page-size']},
  {id: 'dont-confuse', s: 8, t: 'Don’t Confuse', x: ['s8.0'], sims: ['dont-confuse']},
  {id: 'formulas', s: 8, t: 'Numerical and formula summary', x: ['s8.1'], sims: ['formulas']},
  {id: 'exercise-1', s: 9, t: 'Exercise 1: complete translation', x: ['s9.0'], sims: [], ex: 0},
  {id: 'exercise-2', s: 9, t: 'Exercise 2: crossing a page boundary', x: ['s9.1'], sims: [], ex: 1},
  {id: 'exercise-3', s: 9, t: 'Exercise 3: fragmentation and page size', x: ['s9.2'], sims: [], ex: 2},
  {id: 'page-table-memory', s: 10, t: 'Page table in main memory', x: ['s10.a', 's10.0', 's10.1'], sims: ['page-table-memory']},
  {id: 'tlb', s: 11, t: 'TLB hits and misses', x: ['s11.0', 's11.1'], sims: ['tlb']},
  {id: 'tlb-context', s: 11, t: 'Context switches, ASIDs and wired entries', x: ['s11.2'], sims: ['tlb-context']},
  {id: 'eat', s: 12, t: 'Effective Access Time', x: ['s12.0', 's12.1'], sims: ['eat']},
  {id: 'protection', s: 13, t: 'Memory protection', x: ['sp.0', 'sp.1', 'sp.2'], sims: ['protection']},
  {id: 'shared-pages', s: 14, t: 'Shared pages', x: ['sp.3', 'sp.4', 'sp.5'], sims: ['shared-pages']},
  {id: 'swapping', s: 15, t: 'Why swapping is needed', x: ['s13.0', 's13.1'], sims: ['swapping']},
  {id: 'swap-location', s: 15, t: 'Returning to physical memory', x: ['s13.2', 's13.3'], sims: ['swap-location']},
  {id: 'swap-cost', s: 15, t: 'The cost of swapping', x: ['s13.4', 's13.5'], sims: ['swap-cost']},
  {id: 'swap-modern', s: 15, t: 'Limits and modern swapping', x: ['s13.6', 's13.7', 's13.8'], sims: ['swap-modern']},
  {id: 'conclusion', s: 16, t: 'From Logical to Physical Memory', x: [], sims: ['conclusion']},
  {id: 'references', s: 17, t: 'References', x: [], sims: ['references']}
];
/* the introduction, shown on the Study overview and on the lecture title screen */
function hero(lecture) {
  const id = lecture ? 'k' : 'h';
  const L = {x: 20, y: 54, lab: 78, cw: 62, rh: 88, f: 21}, M = {x: 500, y: 50, lab: 92, cw: 58, rh: 74, cols: 1, step: 0, f: 20}, [qx, qy] = lmAt(L, 13);
  const pic = T(20, 28, 'What the program sees', 22, 'bold', 'start') + T(500, 28, 'Where the bytes are', 22, 'bold', 'start') + lm(L, {hit: false, look: a => a === 13 ? 'sel' : ''}) + pm(M, {pt: PT0, text: () => '?'})
    + `<path d="M${qx + 31} ${qy + 82}C${qx + 40} ${qy + 230} 400 560 484 370" class="flow sB" stroke-dasharray="3 13" stroke-linecap="round" marker-end="url(#a-blue)"/>` + T(250, 590, 'which address?', 24, 'bold fB');
  return `<div class="hero"><div><p class="caps">Operating Systems · Main Memory</p><h2>Paging and Address Translation</h2><p class="tag2">An Interactive Exploration of Memory Management</p><p class="caps who"><a href="https://www.linkedin.com/in/rania-shahwan-280718251/" target="_blank" rel="noopener noreferrer" aria-label="Rania Shahwan on LinkedIn, opens in a new tab">Rania Shahwan<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 5H4.5v10.5H15V12M11.5 4H16v4.5M16 4l-7 7"/></svg></a></p><p class="uni">Birzeit University</p><p class="qn">A program reads the byte at logical address 13. Where does that byte actually reside in physical memory?</p>${lecture ? `<button type="button" class="pri big" data-start>Start Lecture →</button>` : `<button type="button" class="pri big" data-page="1">Start exploring →</button>`}</div><figure><svg viewBox="0 0 840 650" role="img" aria-label="A program sees 16 bytes, A to P. Byte N is at logical address 13. Its position in the 32 bytes of physical memory is unknown.">${DEFS.replace(/id="(a-|hatch)/g, `id="${id}$1`)}${pic.replace(/url\(#a-/g, `url(#${id}a-`)}</svg></figure></div>`;
}
const Study = {
  fill(name, html) { document.querySelectorAll(`#article [data-d="${name}"]`).forEach(e => { if (e.innerHTML !== html) e.innerHTML = html; }); },
  refresh() {
    if (!$('article').innerHTML || !page) return;
    const v = calc(), all = (p, o, keys) => keys.forEach(([n, k]) => this.fill(p + n, o[k]));
    this.fill('a1-size', String(Motivation.size));
    all('pn-', addressText(v.la, S), [['question', 'question'], ['before', 'before'], ['values', 'values'], ['split', 'split'], ['divide', 'divide'], ['floor', 'floor'], ['start', 'start'], ['base', 'baseEq'], ['minus', 'minus'], ['mod', 'mod']]);
    this.fill('lp-answer', `Byte <b>${v.ch}</b>: the process sees address <b class="cB">${v.la}</b>; the byte is stored at address <b class="cG">${v.pa}</b>.`);
    all('pt-', lookupText(v.p, v.pt, PT0, S), ['question', 'observation', 'formula', 'compare', 'conclusion'].map(x => [x, x]));
    all('fb-', frameText(X.phys ?? v.pa, S, v.pt, LETTERS, OTHERS), [['question', 'question'], ['observation', 'observation'], ['skip', 'skip'], ['move', 'move'], ['base', 'baseEq'], ['add', 'addEq'], ['formula', 'formula']]);
    all('fg-', fragText(Fragmentation.n, Fragmentation.s), [['scenario', 'scenario'], ['question', 'question'], ['observation', 'observation'], ['values', 'values'], ['round', 'round'], ['ceil', 'ceil'], ['alloc', 'allocEq'], ['waste', 'wasteEq'], ['here', 'here']]);
    { const R = TLB.run, n = R.length, H = R[n - 1].hits, q = Eat.hold ? null : {tm: Eat.tm, tt: Eat.tt, a: Eat.a, e: nz(Eat.tt + (2 - Eat.a / 100) * Eat.tm)};
      this.fill('tlb-live', `sequence ${TLB.seq.join(', ')}: ${H} hit${H === 1 ? '' : 's'}, ${n - H} miss${n - H === 1 ? '' : 'es'}, hit ratio ${pct(H, n)}, ${R[n - 1].acc} main-memory accesses.`);
      this.fill('eat-live', q ? `<i>t</i><sub>m</sub> = ${q.tm} ns, <i>t</i><sub>TLB</sub> = ${q.tt} ns, α = ${q.a}%. EAT = ${q.tt} + (2 − ${nz(q.a / 100)}) × ${q.tm} = ${q.e} ns.` : 'answer the prediction question first.'); }
    const live = {la: v.la, p: v.p, d: v.d, f: v.f, base: v.base, pa: v.pa, pbase: v.p * 4, pb: bin(v.p, 2), db: bin(v.d, 2), fb: bin(v.f, 3), pab: bin(v.pa, 5), map: v.pt.map((f, i) => `${i} → ${f}`).join(', ')};
    document.querySelectorAll('#article [data-v]').forEach(e => { e.textContent = live[e.dataset.v]; });
    this.fill('tr-text', tradeText(TradeOff.n));
    this.fill('tr-table', `<table><thead><tr><th>Page size</th><th>Pages required</th><th>Allocated bytes</th><th>Unused bytes</th></tr></thead><tbody>${SIZES.map(q => { const r = fragValues(TradeOff.n, q); return `<tr><td>${pFmt(q)}</td><td>${pFmt(r.pages)}</td><td>${pFmt(r.alloc)}</td><td>${pFmt(r.waste)}</td></tr>`; }).join('')}</tbody></table>`);
    const m = $('msg7'), t = $('tab7');
    if (m) m.innerHTML = `Address ${v.la} is in <span class="cB">page ${v.p}</span>, which begins at address ${v.p * 4}. It is at <span class="cO">offset ${v.d}</span>${v.d === 0 ? ', the first byte of the page' : v.d === 3 ? ', the last byte of the page' : ''}.`;
    if (t) { const row = (h, f, c) => `<tr><th scope="row">${h}</th>${Array.from({length: 16}, (_, a) => `<td class="${c || ''} ${a === v.la ? 'on' : ''} ${a % 4 === 0 && a ? 'pb' : ''}">${f(a)}</td>`).join('')}</tr>`; t.innerHTML = `<tbody>${row('LA', a => a)}${row('Page number', a => a >> 2, 'cB')}${row('Offset', a => a % 4, 'cO')}</tbody>`; }
  },
  open(i) {
    const p = PAGES[i], el = $('article');
    el.className = p.id === 'overview' ? 'home' : '';
    if (p.id === 'overview') { el.innerHTML = this.overview(); return; }
    el.innerHTML = p.x.map(k => `<section class="txt">${TEXT[k]}</section>`).join('')
      + (p.ex !== undefined ? `<p class="toex"><button type="button" class="pri" data-exercise="${p.ex}">Enter your answers in Practice Mode</button></p>` : '')
      + `<nav class="pager" aria-label="Study pages"><button type="button" data-page="${i - 1}">Previous topic: ${i > 1 ? PAGES[i - 1].t : 'Overview'}</button>${i < PAGES.length - 1 ? `<button type="button" class="pri" data-page="${i + 1}">Next topic: ${PAGES[i + 1].t}</button>` : '<button type="button" class="pri" data-mode="practice">Continue with Practice Mode</button>'}</nav>`;
    el.querySelectorAll('[data-m]').forEach(e => { e.innerHTML = fm(e.textContent); });
    this.rows(p, el); this.refresh();
  },
  /* The text below a simulation becomes one list of expandable rows: explanation, derivations, questions.
     Nothing is removed. A question whose answer follows it becomes the title of its row. */
  rows(p, el) {
    const list = document.createElement('div'); list.className = 'theory txt';
    const row = (title, ...nodes) => { const d = document.createElement('details'); d.className = 'rev'; d.innerHTML = '<summary></summary><div></div>'; d.firstChild.append(title); d.lastChild.append(...nodes); list.append(d); return d; };
    const secs = [...el.querySelectorAll('.txt')];
    secs.forEach(sec => {
      const head = sec.querySelector('h3'), name = head ? head.textContent : '';
      if (p.ex !== undefined) { head?.remove(); return; }
      const later = [];
      sec.querySelectorAll('.chkq').forEach(q => { const t = q.querySelector('p').textContent, a = q.querySelector('details.rev > div'); later.push([t, a]); q.remove(); });
      sec.querySelectorAll('details.rev').forEach(d => {
        if (!sec.contains(d) || d.parentElement.closest('details')) return;
        const q = d.previousElementSibling?.matches('.q') ? d.previousElementSibling : null, t = d.querySelector('summary').textContent, a = d.querySelector('summary + div');
        if (q && t === 'Show answer') later.push([q.textContent, a]);
        else { if (q) { const s = document.createElement('p'); s.className = 'lead'; s.append(...q.childNodes); a.prepend(s); } later.push([t, a]); }
        q?.remove(); d.remove();
      });
      if (secs.length > 1 || name === p.t) head?.remove(); else if (sec.querySelectorAll('h3').length === 1) head?.remove();
      sec.querySelectorAll('.cols > div, .cols').forEach(x => { if (!x.textContent.trim()) x.remove(); });
      if (sec.textContent.trim()) row(secs.length > 1 ? name : p.id === 'dont-confuse' ? 'All comparisons in one table' : p.id === 'formulas' ? 'Values and formulas in two tables' : 'Explanation', ...sec.childNodes);
      later.forEach(([t, a]) => row(t, ...a.childNodes)); sec.remove();
    });
    if (list.children.length) { el.prepend(list); list.insertAdjacentHTML('beforebegin', `<div class="thead"><h3>Theory</h3>${list.children.length > 1 ? '<button type="button" class="quiet" data-all>Open all</button>' : ''}</div>`); }
  },
  overview() {
    const it = [['Logical address space', '16 bytes', 'B'], ['Physical memory', '32 bytes', 'G'], ['Page size S', '4 bytes', ''], ['Pages', '4, numbered 0 to 3', 'B'], ['Frames', '8, numbered 0 to 7', 'G'], ['Process contents', 'A to P', ''], ['Page table', '0→5, 1→6, 2→4, 3→1', 'P'], ['Default logical address', '13', 'B']];
    const box = (t, h) => `<details class="rev"><summary>${t}</summary><div>${h}</div></details>`, outcomes = /<ul class="objs">[\s\S]*<\/ul>/.exec(TEXT['s0.0'])[0];
    return `${hero(false)}
<div class="theory txt">${box('Learning outcomes', outcomes)}${box('Assumptions of the simplified model', '<ul><li>Memory is byte-addressable.</li><li>Pages and frames have equal sizes.</li><li>All pages of the main example process are resident in physical memory.</li><li>Each page occupies one frame in the example.</li><li>Page faults, shared frames, caches and TLBs are initially ignored.</li><li>Page sizes are powers of two for the binary address calculations.</li></ul><p>Real operating systems do not have to load all pages of a process into physical memory before it runs.</p>')}${box('Example system used in this lesson', `<dl class="sys">${it.map(([a, b, c]) => `<div><dt>${a}</dt><dd class="${c}">${b}</dd></div>`).join('')}</dl><p>This example is adapted from Chapter 9, slide 27. A different frame allocation is used to support the subsequent simulations.</p><p>When you change the address or move a page, the simulations of the running example and the calculations beside them follow. Worked examples, comparisons and exercises use fixed values. The topics from the TLB onwards use the original page table and their own controls.</p>`)}${box('Meaning of the colours', '<ul class="keys"><li><i style="background:var(--blue)"></i>Logical address, page number</li><li><i style="background:var(--orange)"></i>Offset</li><li><i style="background:var(--green)"></i>Frame number, physical address</li><li><i style="background:var(--purple)"></i>Page table lookup</li><li><i style="background:var(--red)"></i>Unused memory, does not fit</li></ul>')}</div>`;
  }
};
