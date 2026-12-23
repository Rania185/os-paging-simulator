/* Numerical text for the interactive demonstrations.
   Every value is derived from the current selection, so the diagrams,
   questions, derivations and conclusions in all modes agree. */
const unit = (v, w) => `${v.toLocaleString('en-US')} ${w}${v === 1 ? '' : 's'}`;
const plainTex = t => t.replace(/\\(lfloor|rfloor|lceil|rceil|times|div|bmod|rightarrow)\s?/g, (_, c) => ({lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉', times: '×', div: '÷', bmod: 'mod', rightarrow: '→'})[c]).replace(/\\text\{([^}]*)\}/g, '$1').replace(/\\c[bogp]|\\mathit|\\mathrm|\\;|\\|[{}]/g, '').replace(/ - /g, ' − ');
const eqn = (t, cls = 'eq') => `<p class="${cls}">${fm(plainTex(t).replace(/([×÷→])(?=\S)/g, '$1 ').replace(/mod(?=\d)/g, 'mod ').replace(/([⌊⌈]) /g, '$1').replace(/ ([⌋⌉])/g, '$1').replace(/([⌋⌉])(?=[=÷×])/g, '$1 '))}</p>`;
const htab = rows => `<div class="scroll"><table class="htab"><tbody>${rows.map(([h, c]) => `<tr><th scope="row">${h}</th>${c.map(x => Array.isArray(x) ? `<td class="on">${x[0]}</td>` : `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

/* logical address a, page size S */
function addressText(a, S) {
  const p = Math.floor(a / S), base = p * S, d = a - base, c = n => `${n} complete page${n === 1 ? '' : 's'}`;
  const start = p === 0 ? 'Page 0 is the first page, so no complete page comes before it.' : `Page ${p} begins after ${c(p)}.`;
  return {p, base, d, start,
    question: `How many complete pages come before address ${a}, and how far is it from the first byte of its page?`,
    before: p === 0 ? `No complete page comes before address ${a}.` : `${c(p).replace(/^./, x => x.toUpperCase())} (${unit(base, 'byte')}) ${p === 1 ? 'comes' : 'come'} before address ${a}.`,
    values: `<table class="vals"><tbody>${[['Selected logical address', a, 'cB'], ['Complete pages before it', p, ''], ['Page number', p, 'cB'], ['Page base address', base, 'cB'], ['Offset', d, 'cO']].map(r => `<tr><td>${r[0]}</td><td class="${r[2]}">${r[1]}</td></tr>`).join('')}</tbody></table>`,
    split: eqn(`${a} = ${p} \\times ${S} + ${d}`), divide: eqn(`${a} \\div ${S} = ${a / S}`), floor: eqn(`\\lfloor ${a / S} \\rfloor = ${p}`),
    baseEq: eqn(`${p} \\times ${S} = ${base}`), minus: eqn(`${a} - ${base} = ${d}`), mod: eqn(`${a} \\bmod ${S} = ${d}`)};
}

/* page p with the mapping pt; orig is the original page table */
function lookupText(p, pt, orig, S) {
  const la = p * S + 1, f = pt[p], pa = f * S + 1, g = orig[p], moved = f !== g, any = pt.some((x, i) => x !== orig[i]);
  const row = (n, x, y, c) => `<tr><td class="${c}">${n}</td>${any ? `<td>${x}</td>` : ''}<td><b>${y}</b></td>${any ? `<td>${x === y ? 'unchanged' : '<b>changed</b>'}</td>` : ''}</tr>`;
  return {la, f, pa, moved,
    scenario: `Address ${la} is in page <b class="cB">p = ${p}</b>, at offset <b class="cO">d = 1</b>. Page ${p} is stored in one frame of physical memory.`,
    question: `Page ${p} contains address ${la}. Can its frame number be calculated from the page number?`,
    observation: `No arithmetic rule links pages 0, 1, 2, 3 with frames ${pt.join(', ')}. The operating system chose the frames. Entry ${p} contains ${f}.`,
    table: htab([['Page', pt.map((_, i) => i === p ? [i] : i)], ['Frame', pt.map((x, i) => i === p ? [x] : x)]]),
    index: eqn(`\\cb{p} = ${p} \\;\\rightarrow\\; \\text{entry } ${p}`), read: eqn(`\\text{entry } ${p} \\;\\rightarrow\\; \\text{frame } ${f}`),
    formula: eqn(`\\cg{f} = \\cp{\\mathrm{PageTable}}[${p}] = \\cg{${f}}`, 'fx'),
    compare: `<table class="vals"><thead><tr><th>Address ${la}</th>${any ? '<th>Original</th>' : ''}<th>${any ? 'After relocation' : 'Value'}</th>${any ? '<th></th>' : ''}</tr></thead><tbody>${row('Page number', p, p, 'cB')}${row('Offset', 1, 1, 'cO')}${row('Frame number', g, f, 'cG')}${row('Physical address', g * S + 1, pa, 'cG')}</tbody></table>`,
    conclusion: moved ? `Moving page ${p} changes its page-table entry from ${g} to ${f}, so the physical address of the byte at logical address ${la} changes from ${g * S + 1} to ${pa}. The page number and offset do not change.`
      : any ? `Page 3 has moved, but the entry of page ${p} is unchanged.` : `The frame number is looked up, not calculated. It records where the operating system placed the page.`};
}

/* physical address a in the original allocation */
function frameText(a, S, PT, L, OTHER) {
  const f = Math.floor(a / S), base = f * S, d = a - base, pg = PT.indexOf(f), c = `${f} complete frame${f === 1 ? '' : 's'}`;
  return {f, base, d, pg,
    known: `<b class="cG">f = ${f}</b>, <b class="cO">d = ${d}</b>, <b>S = ${unit(S, 'byte')}</b>.`,
    status: pg >= 0 ? `Frame ${f} contains page ${pg}. The selected byte is ${L[pg * S + d]}, at logical address ${pg * S + d}.` : RESERVED.includes(f) ? `Frame ${f} is reserved by the operating system. Its contents are not shown.` : OTHER.includes(f) ? `Frame ${f} belongs to another process. Its contents are not shown.` : `Frame ${f} is free. It contains no page of this process.`,
    question: `Where does frame ${f} begin, and which of its bytes is selected?`,
    observation: `${f === 0 ? 'Frame 0 is the first frame and begins at physical address 0.' : `Frame ${f} follows ${c} and begins at physical address ${base}.`} ${d === 0 ? 'The selected byte is the first byte of the frame.' : d === S - 1 ? `The selected byte is the last byte of the frame, ${unit(d, 'byte')} after the first.` : `The selected byte is ${unit(d, 'byte')} after the first byte.`}`,
    skip: f === 0 ? 'No frame comes before frame 0.' : `Skip ${c} of ${unit(S, 'byte')}.`,
    move: d === 0 ? 'The offset is 0, so the address is the frame base address.' : `Move ${unit(d, 'byte')} into the frame.`,
    baseEq: eqn(`${f} \\times ${S} = ${base}`), addEq: eqn(`${base} + ${d} = ${a}`),
    formula: eqn(`\\cg{\\mathit{PA}} = ${f} \\times ${S} + ${d} = \\cg{${a}}`, 'fx'),
    table: (() => { const s = Math.max(0, Math.min(3, f - 2)), F = [0, 1, 2, 3, 4].map(i => s + i); return htab([['Frame', F.map(x => x === f ? [x] : x)], ['First address', F.map(x => x === f ? [x * S] : x * S)]]); })()};
}

/* process of n bytes, page size S */
function fragValues(n, S) {
  const pages = Math.ceil(n / S);
  return {full: Math.floor(n / S), pages, alloc: pages * S, last: n % S === 0 ? S : n % S, waste: pages * S - n};
}
function fragText(n, S) {
  const v = fragValues(n, S), {full, pages, alloc, last, waste} = v;
  const rows = [['Complete pages', full], ['Pages required', pages], ['Allocated memory', unit(alloc, 'byte')], ['Used in the final page', unit(last, 'byte')], ['Internal fragmentation', unit(waste, 'byte')]];
  const s = Math.max(1, Math.min(12, n - 2)), N = [0, 1, 2, 3, 4].map(i => s + i), m = f => N.map(x => x === n ? [f(x)] : f(x));
  return {...v,
    scenario: `The selected process requires <b>${unit(n, 'byte')}</b>, and the page size is <b>${unit(S, 'byte')}</b>. Memory is allocated in whole frames.`,
    question: `How many frames does a process of ${unit(n, 'byte')} need, and how many allocated bytes remain unused?`,
    observation: waste === 0 ? (pages === 1 ? 'The process fills its only page completely. No allocated byte is unused.' : `The process fills all ${pages} pages completely, including the final page. No allocated byte is unused.`)
      : `${full === 0 ? 'The process has only one page. It' : `${unit(full, 'page')} ${full === 1 ? 'is' : 'are'} completely full. The final page`} contains ${unit(last, 'byte')} but occupies a complete frame of ${unit(S, 'byte')}.`,
    values: `<table class="vals"><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table>`,
    round: waste === 0 ? 'The division is exact, so no partly filled page is added.' : 'The ceiling counts the partly filled final page.',
    ceil: eqn(`\\lceil ${n} \\div ${S} \\rceil = \\lceil ${n / S} \\rceil = ${pages}\\ \\text{page${pages === 1 ? '' : 's'}}`),
    allocEq: eqn(`${pages} \\times ${S} = ${alloc}\\ \\text{bytes}`), wasteEq: eqn(`${alloc} - ${n} = ${waste}\\ \\text{byte${waste === 1 ? '' : 's'}}`),
    here: waste === 0 ? 'Here the final page is completely full, so internal fragmentation is 0 bytes.' : `Here ${unit(waste, 'byte')} of the final frame ${waste === 1 ? 'is' : 'are'} unused.`,
    tableLabel: `Numerical observation (S = ${S})`,
    table: htab([['Process size', m(x => x)], ['Frames', m(x => fragValues(x, S).pages)], ['Unused bytes', m(x => fragValues(x, S).waste)]])};
}

