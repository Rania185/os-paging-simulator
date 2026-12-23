/* Practice Mode: question generators for Levels 1 to 3.
   A question is {text, fields, hint, steps}. A field is
   {k, lab, ans, type: 'num' | 'bin' | 'opt', bits, opts, wrong(v)}. */
const pRnd = n => Math.floor(Math.random() * n);
const pPick = a => a[pRnd(a.length)];
const pMix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = pRnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pFmt = v => v.toLocaleString('en-US');
const pU = (v, w) => `${pFmt(v)} ${w}${v === 1 ? '' : 's'}`;
const pBin = (v, w) => v.toString(2).padStart(w, '0');
const pTable = pt => `<div class="scroll"><table class="htab"><tbody><tr><th scope="row">Page</th>${pt.map((_, i) => `<td>${i}</td>`).join('')}</tr><tr><th scope="row">Frame</th>${pt.map(f => `<td>${f}</td>`).join('')}</tr></tbody></table></div>`;
const num = (k, lab, ans, wrong) => ({k, lab, ans, type: 'num', wrong});
const opt = (k, lab, ans, opts) => ({k, lab, ans, type: 'opt', opts});
/* random system: S = 2^n, logical space 2^m, physical memory 2^k */
function pSys(ns = [2, 3, 4]) {
  const n = pPick(ns), m = n + pPick([2, 3]), k = m + pPick([1, 2]);
  const S = 2 ** n, np = 2 ** (m - n), nf = 2 ** (k - n);
  return {n, m, k, S, np, nf, pt: pMix([...Array(nf).keys()]).slice(0, np)};
}
const TF = [
  ['Paging avoids external fragmentation.', true, 'Any free frame can hold any page, so free memory does not need to be contiguous.'],
  ['Paging eliminates internal fragmentation.', false, 'The last page of a process may be only partly used, but it still occupies a whole frame.'],
  ['The pages of a process must be stored in consecutive frames.', false, 'The page table records each location separately, so pages may be placed in any free frames.'],
  ['The offset is the same in the logical and the physical address.', true, 'A page is stored as one block in a frame of equal size, so positions inside the block do not change.'],
  ['The frame number can be calculated from the logical address and the page size alone.', false, 'These give only p and d. The frame is chosen by the operating system and recorded in the page table.'],
  ['The number of frames must equal the number of pages.', false, 'The page size equals the frame size. The numbers depend on the sizes of the two memories, for example 4 pages and 8 frames.'],
  ['If the page size doubles, the offset needs one additional bit.', true, 'S = 2ⁿ, so 2S = 2ⁿ⁺¹ and the offset length becomes n + 1.'],
  ['If the page size doubles, the logical address becomes one bit longer.', false, 'The length m depends only on the logical address space. The offset gains one bit and the page number loses one.'],
  ['Two consecutive logical addresses always have consecutive physical addresses.', false, 'This always holds within one page. Across a page boundary it holds only if the next page is in the next frame.'],
  ['Two processes can use the same logical address for different physical bytes.', true, 'Each process has its own page table, so the same page number can lead to different frames.'],
  ['The operating system calculates the physical address at every memory access.', false, 'The MMU translates addresses in hardware. The operating system maintains the page table.'],
  ['A process whose size is a multiple of the page size has no internal fragmentation in its allocated pages.', true, 'The last page is completely filled, so every allocated byte is used.'],
  ['The page table stores the contents of the pages.', false, 'It stores one frame number for each page. The contents are in the frames.'],
  ['Moving a page to another frame requires new logical addresses in the program.', false, 'The logical addresses remain unchanged. The operating system updates the page-table entry and invalidates or updates any cached TLB translation for that page.'],
  ['Smaller pages always reduce the total memory cost of paging.', false, 'They reduce internal fragmentation on average, but mapping the same memory requires more page-table entries, which also occupy memory.'],
  ['Offset 0 always corresponds to the first byte of a frame.', true, 'PA = f × S + 0 = f × S, which is the frame base address.']
];
const QB = {
  1: {
    count: ['Number of pages and frames', () => {
      const n = pPick([3, 4, 5, 6, 8]), m = n + pPick([2, 3, 4]), k = m + pPick([-1, 1, 2]), S = 2 ** n;
      const np = 2 ** (m - n), nf = 2 ** (k - n);
      return {text: `A logical address space has <b>${pFmt(2 ** m)} bytes</b>, physical memory has <b>${pFmt(2 ** k)} bytes</b> and the page size is <b>${pFmt(S)} bytes</b>. Find the number of pages and the number of frames.`,
        fields: [num('np', 'Number of pages', np, v => v === nf ? 'This is the number of frames. Use the logical address space.' : v === m - n ? 'This is the length of the page-number field in bits.' : ''), num('nf', 'Number of frames', nf, v => v === np ? 'This is the number of pages. Use the physical memory.' : v === k - n ? 'This is the length of the frame-number field in bits.' : '')],
        hint: 'Count how many blocks of S bytes fit into each memory.',
        steps: [`Number of pages = ${pFmt(2 ** m)} / ${pFmt(S)} = <b>${np}</b>`, `Number of frames = ${pFmt(2 ** k)} / ${pFmt(S)} = <b>${nf}</b>`]};
    }],
    len: ['Logical and physical address lengths', () => {
      const n = pPick([4, 5, 6, 8, 10]), m = n + pPick([2, 3, 4, 6]), k = m + pPick([1, 2, 3]);
      return {text: `A logical address space has <b>${pFmt(2 ** m)} bytes</b> and a physical address space has <b>${pFmt(2 ** k)} bytes</b>. Find the logical address length <i>m</i> and the physical address length <i>k</i>.`,
        fields: [num('m', 'm (bits)', m, v => v === k ? 'This is the physical address length.' : ''), num('k', 'k (bits)', k, v => v === m ? 'This is the logical address length.' : '')],
        hint: 'Write each size as a power of 2. The exponent is the number of bits.',
        steps: [`${pFmt(2 ** m)} = 2<sup>${m}</sup>, so m = log₂ ${pFmt(2 ** m)} = <b>${m} bits</b>`, `${pFmt(2 ** k)} = 2<sup>${k}</sup>, so k = log₂ ${pFmt(2 ** k)} = <b>${k} bits</b>`]};
    }],
    pd: ['Page number and offset', () => {
      const S = 2 ** pPick([2, 3, 4, 5, 6, 8, 10]), p = 1 + pRnd(7), d = pRnd(S), la = p * S + d;
      return {text: `The page size is <b>${pFmt(S)} bytes</b>. Find the page number and the offset of logical address <b>${pFmt(la)}</b>.`,
        fields: [num('p', 'Page number p', p, v => v === d ? 'This is the offset.' : v === p + 1 ? 'Count complete pages only: use the floor.' : ''), num('d', 'Offset d', d, v => v === p ? 'This is the page number.' : v >= S ? `The offset must be smaller than ${pFmt(S)}.` : '')],
        hint: 'Divide the address by the page size. The quotient is p; the remainder is d.',
        steps: [`p = ⌊${pFmt(la)} / ${pFmt(S)}⌋ = <b>${p}</b>`, `Page base address = ${p} × ${pFmt(S)} = ${pFmt(p * S)}`, `d = ${pFmt(la)} − ${pFmt(p * S)} = <b>${pFmt(d)}</b>`]};
    }],
    pa: ['Frame base address and physical address', () => {
      const S = 2 ** pPick([2, 3, 4, 6, 8, 10]), f = 2 + pRnd(14), d = 1 + pRnd(S - 1), b = f * S;
      return {text: `A page is stored in frame <b>${f}</b>. The page size is <b>${pFmt(S)} bytes</b> and the offset is <b>${pFmt(d)}</b>. Find the frame base address and the physical address.`,
        fields: [num('b', 'Frame base address', b, v => v === f ? 'This is the frame number. Multiply it by the page size.' : ''), num('pa', 'Physical address', b + d, v => v === f + d ? 'Multiply the frame number by the page size before adding the offset.' : v === b ? 'This is the frame base address. Add the offset.' : '')],
        hint: 'Skip f complete frames, then move d bytes into the frame.',
        steps: [`Frame base address = ${f} × ${pFmt(S)} = <b>${pFmt(b)}</b>`, `PA = ${pFmt(b)} + ${pFmt(d)} = <b>${pFmt(b + d)}</b>`]};
    }],
    frag: ['Internal fragmentation', () => {
      const S = 2 ** pPick([2, 3, 4, 5]), size = S * (1 + pRnd(6)) + 1 + pRnd(S - 1), n = Math.ceil(size / S);
      return {text: `A process requires <b>${size} bytes</b>. The page size is <b>${S} bytes</b>. Find the pages required and the internal fragmentation.`,
        fields: [num('n', 'Pages required', n, v => v === n - 1 ? 'The partly filled last page also needs a frame: use the ceiling.' : ''), num('w', 'Internal fragmentation (bytes)', n * S - size, v => v === size % S ? 'These are the used bytes of the last page.' : v === n * S ? 'This is the allocated memory. Subtract the process size.' : '')],
        hint: 'Round the number of pages up. Then compare allocated memory with the process size.',
        steps: [`Pages required = ⌈${size} / ${S}⌉ = <b>${n}</b>`, `Allocated memory = ${n} × ${S} = ${n * S} bytes`, `Internal fragmentation = ${n * S} − ${size} = <b>${pU(n * S - size, 'byte')}</b>`]};
    }]
  },
  2: {
    dec: ['Decimal address translation', () => {
      const q = pSys(), la = pRnd(2 ** q.m), p = Math.floor(la / q.S), d = la % q.S, f = q.pt[p], pa = f * q.S + d;
      return {text: `The page size is <b>${q.S} bytes</b>. Translate logical address <b class="cB">${la}</b> with the page table below.`, extra: pTable(q.pt),
        fields: [num('p', 'Page number p', p, v => v === d ? 'This is the offset.' : ''), num('d', 'Offset d', d, v => v === p ? 'This is the page number.' : ''), num('f', 'Frame number f', f, v => v === p ? 'This is the page number. Read the entry stored at this index.' : q.pt.includes(v) ? 'This entry belongs to another page.' : ''), num('pa', 'Physical address PA', pa, v => v === f * q.S ? 'This is the frame base address. Add the offset.' : v === f + d ? 'Multiply f by S before adding d.' : v === la ? 'This is the logical address.' : '')],
        hint: 'Find p and d first. Use p as the index of the page table.',
        steps: [`p = ⌊${la} / ${q.S}⌋ = <b>${p}</b>`, `d = ${la} mod ${q.S} = <b>${d}</b>`, `f = PageTable[${p}] = <b>${f}</b> (lookup)`, `PA = ${f} × ${q.S} + ${d} = <b>${pa}</b>`]};
    }],
    bin: ['Binary address translation', () => {
      const q = pSys(), la = pRnd(2 ** q.m), p = la >> q.n, d = la % q.S, f = q.pt[p], pb = q.m - q.n, fb = q.k - q.n;
      return {text: `Logical addresses have <b>${q.m} bits</b>, physical addresses have <b>${q.k} bits</b> and the offset has <b>${q.n} bits</b>. Translate logical address <b class="cB mono">${pBin(la, q.m)}₂</b>.`, extra: pTable(q.pt),
        fields: [{k: 'pb', lab: `Page bits (${pb})`, ans: p, bits: pb, type: 'bin'}, {k: 'fb', lab: `Frame bits (${fb})`, ans: f, bits: fb, type: 'bin', wrong: v => v === p ? 'These are the page bits. Use the frame number from the page table.' : ''}, {k: 'pa', lab: `Physical address (${q.k} bits)`, ans: f * q.S + d, bits: q.k, type: 'bin', wrong: v => v === la ? 'This is the logical address. Replace the page bits.' : ''}],
        hint: `Separate the lowest ${q.n} bits. They are copied without change.`,
        steps: [`Split: ${pBin(p, pb)} | ${pBin(d, q.n)}`, `Page number = ${pBin(p, pb)}₂ = ${p}; offset = ${pBin(d, q.n)}₂ = ${d}`, `f = PageTable[${p}] = ${f} = <b>${pBin(f, fb)}₂</b>`, `PA = ${pBin(f, fb)} | ${pBin(d, q.n)} = <b>${pBin(f * q.S + d, q.k)}₂</b> = ${f * q.S + d}`]};
    }],
    fld: ['Address field lengths', () => {
      const n = pPick([4, 6, 8, 10, 12]), m = n + pPick([2, 4, 6, 8]), k = m + pPick([1, 2, 4]);
      return {text: `A system uses <b>${m}-bit</b> logical addresses, <b>${k}-bit</b> physical addresses and a page size of <b>${pFmt(2 ** n)} bytes</b>. Find the field lengths and the number of pages.`,
        fields: [num('n', 'Offset bits n', n), num('pb', 'Page-number bits', m - n, v => v === m ? 'Subtract the offset bits from m.' : ''), num('fb', 'Frame-number bits', k - n, v => v === k ? 'Subtract the offset bits from k.' : v === m - n ? 'This is the page-number length. Use k.' : ''), num('np', 'Number of pages', 2 ** (m - n), v => v === m - n ? 'This is a number of bits. The number of pages is 2 raised to this value.' : '')],
        hint: 'Find n = log₂ S first. The remaining bits number the page or the frame.',
        steps: [`n = log₂ ${pFmt(2 ** n)} = <b>${n} bits</b>`, `Page-number bits = m − n = ${m} − ${n} = <b>${m - n}</b>`, `Frame-number bits = k − n = ${k} − ${n} = <b>${k - n}</b>`, `Number of pages = 2<sup>${m - n}</sup> = <b>${pFmt(2 ** (m - n))}</b>`]};
    }],
    edge: ['Page boundary', () => {
      const q = pSys(), p = 1 + pRnd(q.np - 1);
      if (pRnd(2)) { /* next page in the next frame */
        const f = pRnd(q.nf - 1), rest = pMix([...Array(q.nf).keys()].filter(x => x !== f && x !== f + 1));
        q.pt = q.pt.map((_, i) => i === p - 1 ? f : i === p ? f + 1 : rest.pop());
      }
      const next = q.pt[p] === q.pt[p - 1] + 1;
      const la = p * q.S, A = q.pt[p - 1] * q.S + q.S - 1, B = q.pt[p] * q.S;
      return {text: `The page size is <b>${q.S} bytes</b>. A process reads logical addresses <b>${la - 1}</b> and <b>${la}</b>, one after the other. Find both physical addresses and state whether they are consecutive.`, extra: pTable(q.pt),
        fields: [num('a', `PA of ${la - 1}`, A), num('b', `PA of ${la}`, B, v => v === A + 1 ? `Address ${la} is in page ${p}. Look up its own page-table entry.` : ''), opt('c', 'Are the physical addresses consecutive?', next ? 'Yes' : 'No', ['Yes', 'No'])],
        hint: `Find the page of each address. Is ${la} a multiple of ${q.S}?`,
        steps: [`${la - 1} = ${p - 1} × ${q.S} + ${q.S - 1}: last byte of page ${p - 1}`, `PA = PageTable[${p - 1}] × ${q.S} + ${q.S - 1} = ${q.pt[p - 1]} × ${q.S} + ${q.S - 1} = <b>${A}</b>`, `${la} = ${p} × ${q.S} + 0: first byte of page ${p}`, `PA = PageTable[${p}] × ${q.S} + 0 = ${q.pt[p]} × ${q.S} = <b>${B}</b>`, `Crossing the page boundary requires another page-table entry. Page ${p - 1} is in frame ${q.pt[p - 1]} and page ${p} is in frame ${q.pt[p]}, ${next ? 'the next frame, so the physical addresses <b>are consecutive</b>' : 'which is not the next frame, so the physical addresses <b>are not consecutive</b>'}.`]};
    }],
    frag2: ['Internal fragmentation', () => {
      const S = 2 ** pPick([9, 10, 11, 12]), size = S * (3 + pRnd(12)) + 1 + pRnd(S - 1), n = Math.ceil(size / S);
      return {text: `A process requires <b>${pFmt(size)} bytes</b>. The page size is <b>${pFmt(S)} bytes</b>. Analyse the allocation.`,
        fields: [num('n', 'Frames allocated', n, v => v === n - 1 ? 'The partly filled last page also needs a frame.' : ''), num('r', 'Bytes used in the last page', size % S), num('w', 'Internal fragmentation (bytes)', n * S - size, v => v === size % S ? 'These bytes are used, not wasted.' : ''), num('l', 'Page number of the last byte', n - 1, v => v === n ? 'Pages are numbered from 0.' : '')],
        hint: 'Separate the process into complete pages and a remainder.',
        steps: [`${pFmt(size)} = ${n - 1} × ${pFmt(S)} + ${pFmt(size % S)}`, `Frames = ⌈${pFmt(size)} / ${pFmt(S)}⌉ = <b>${n}</b>`, `Bytes used in the last page = <b>${pFmt(size % S)}</b>`, `Internal fragmentation = ${pFmt(S)} − ${pFmt(size % S)} = <b>${pU(n * S - size, 'byte')}</b>`, `Last byte: ⌊${pFmt(size - 1)} / ${pFmt(S)}⌋ = page <b>${n - 1}</b>`]};
    }],
    rev: ['Reversing a translation', () => {
      const q = pSys(), p = pRnd(q.np), d = pRnd(q.S), f = q.pt[p], pa = f * q.S + d;
      return {text: `The page size is <b>${q.S} bytes</b>. A byte of the process is stored at physical address <b class="cG">${pa}</b>. Find its logical address.`, extra: pTable(q.pt),
        fields: [num('f', 'Frame number f', f, v => v === d ? 'This is the offset.' : ''), num('d', 'Offset d', d), num('p', 'Page number p', p, v => v === f ? 'This is the frame number. Search for it in the page table.' : v === q.pt[f] ? 'Do not use f as an index. Search for f among the entries.' : ''), num('la', 'Logical address LA', p * q.S + d, v => v === p * q.S ? 'This is the page base address. Add the offset.' : '')],
        hint: 'Divide PA by S to find f and d. Then find the page whose entry is f.',
        steps: [`f = ⌊${pa} / ${q.S}⌋ = <b>${f}</b>`, `d = ${pa} mod ${q.S} = <b>${d}</b>`, `Frame ${f} is the entry of page <b>${p}</b>`, `LA = ${p} × ${q.S} + ${d} = <b>${p * q.S + d}</b>`]};
    }],
    revp: ['Reversing field lengths', () => {
      const n = pPick([4, 6, 8, 10]), a = pPick([2, 3, 4, 6]), c = a + pPick([1, 2, 3]);
      return {text: `A logical address has <b>${a}</b> page-number bits and <b>${n}</b> offset bits. The frame number has <b>${c}</b> bits. Find the system parameters.`,
        fields: [num('S', 'Page size (bytes)', 2 ** n, v => v === n ? 'This is the number of offset bits.' : ''), num('ls', 'Logical address space (bytes)', 2 ** (a + n), v => v === 2 ** a ? 'This is the number of pages.' : ''), num('ps', 'Physical memory (bytes)', 2 ** (c + n), v => v === 2 ** c ? 'This is the number of frames.' : '')],
        hint: 'b bits represent 2 raised to b values. A complete address contains both fields.',
        steps: [`S = 2<sup>${n}</sup> = <b>${pFmt(2 ** n)} bytes</b>`, `m = ${a} + ${n} = ${a + n}; logical address space = 2<sup>${a + n}</sup> = <b>${pFmt(2 ** (a + n))} bytes</b>`, `k = ${c} + ${n} = ${c + n}; physical memory = 2<sup>${c + n}</sup> = <b>${pFmt(2 ** (c + n))} bytes</b>`]};
    }]
  },
  3: {
    tf: ['Conceptual true/false', () => {
      const [s, t, why] = pPick(TF);
      return {text: `True or false? <b>${s}</b>`, fields: [opt('t', 'Answer', t ? 'True' : 'False', ['True', 'False'])], hint: 'Test the statement on the example system: S = 4 bytes, page table 0→5, 1→6, 2→4, 3→1.', steps: [`The statement is <b>${t ? 'true' : 'false'}</b>.`, why]};
    }],
    miss: ['Missing information', () => {
      const S = pPick([256, 512, 1024]), p = 1 + pRnd(4), d = 1 + pRnd(S - 1), la = p * S + d;
      const O = ['p and d only', 'p, d, f and PA', 'f only', 'None of these quantities'];
      return pPick([
        () => ({text: `Known: LA = <b>${pFmt(la)}</b> and S = <b>${pFmt(S)} bytes</b>. The page table is not available. Which quantities can be determined?`, fields: [opt('c', 'Answer', O[0], O)], hint: 'Which formulas use only LA and S?', steps: [`p = ⌊${pFmt(la)} / ${pFmt(S)}⌋ = ${p} and d = ${pFmt(d)} can be calculated.`, `f = PageTable[${p}] is unknown, so PA = f × S + d cannot be determined.`]}),
        () => ({text: `Known: LA = <b>${pFmt(la)}</b> and the complete page table. The page size is not available. Which quantities can be determined?`, fields: [opt('c', 'Answer', O[3], O)], hint: 'Which formulas do not contain S?', steps: ['p = ⌊LA / S⌋ and d = LA mod S both require S.', 'Without p, the correct entry of the page table cannot be selected.', 'No quantity can be determined.']}),
        () => ({text: `Known: LA = <b>${pFmt(la)}</b>, S = <b>${pFmt(S)} bytes</b> and PageTable[${p}] = <b>${p + 4}</b>. The size of physical memory is not given. Which quantities can be determined?`, fields: [opt('c', 'Answer', O[1], O)], hint: 'Does PA = f × S + d use the size of physical memory?', steps: [`p = ${p}, d = ${pFmt(d)} and f = PageTable[${p}] = ${p + 4}`, `PA = ${p + 4} × ${pFmt(S)} + ${pFmt(d)} = ${pFmt((p + 4) * S + d)}`, 'The size of physical memory is needed for the number of frames and for k, but not for this translation.']}),
        () => ({text: `Known: S = <b>${pFmt(S)} bytes</b> and m = <b>${Math.log2(S) + 4} bits</b>. The size of physical memory is not given. Which quantity <b>cannot</b> be determined?`, fields: [opt('c', 'Answer', 'Number of frames', ['Number of pages', 'Offset bits', 'Number of frames', 'Page-number bits'])], hint: 'Which quantity belongs to physical memory?', steps: [`n = log₂ ${pFmt(S)} = ${Math.log2(S)}; page-number bits = 4; number of pages = 2⁴ = 16`, 'The number of frames requires the size of physical memory.']})
      ])();
    }],
    err: ['Error diagnosis', () => {
      let q, p, d, f, good, E, w;
      do {
        q = pSys(); p = pRnd(q.np); d = 1 + pRnd(q.S - 1); f = q.pt[p]; good = f * q.S + d;
        E = [['The page number was used instead of the frame number', p * q.S + d], ['The frame number was not multiplied by S', f + d], ['The offset was not added', f * q.S], ['The page number was used as the offset', f * q.S + p]];
      } while (new Set([good, ...E.map(x => x[1])]).size < 5 || p === 0);
      w = pPick(E); const la = p * q.S + d;
      return {text: `The page size is <b>${q.S} bytes</b> and page ${p} is stored in frame ${f}. A student translates logical address <b>${la}</b> and obtains <b>${w[1]}</b>. Find the correct physical address and identify the error.`,
        fields: [num('pa', 'Correct physical address', good, v => v === w[1] ? 'This is the value obtained by the student.' : ''), opt('e', 'Error', w[0], E.map(x => x[0]))],
        hint: 'Calculate p, d and PA. Then find which wrong step produces the value of the student.',
        steps: [`p = ⌊${la} / ${q.S}⌋ = ${p}; d = ${d}; f = ${f}`, `PA = ${f} × ${q.S} + ${d} = <b>${good}</b>`, `Error: <b>${w[0].charAt(0).toLowerCase() + w[0].slice(1)}</b> (${w[1] === E[0][1] ? `${p} × ${q.S} + ${d}` : w[1] === E[1][1] ? `${f} + ${d}` : w[1] === E[2][1] ? `${f} × ${q.S}` : `${f} × ${q.S} + ${p}`} = ${w[1]}).`]};
    }],
    entry: ['Reversing calculations', () => {
      const q = pSys(), p = pRnd(q.np), d = pRnd(q.S), f = q.pt[p], la = p * q.S + d, pa = f * q.S + d;
      return {text: `The page size is <b>${q.S} bytes</b>. The MMU translated logical address <b class="cB">${la}</b> into physical address <b class="cG">${pa}</b>. Which page-table entry can be deduced?`,
        fields: [num('p', 'Page number', p, v => v === f && f !== p ? 'This is the frame number.' : ''), num('f', 'Frame number', f, v => v === p && f !== p ? 'This is the page number.' : ''), opt('o', 'Do the two offsets agree?', 'Yes', ['Yes', 'No'])],
        hint: 'Divide both addresses by S.',
        steps: [`p = ⌊${la} / ${q.S}⌋ = <b>${p}</b>, d = ${d}`, `f = ⌊${pa} / ${q.S}⌋ = <b>${f}</b>, d = ${d}`, `The offsets agree, as required. The entry is PageTable[${p}] = ${f}.`, 'The entries of other pages cannot be deduced.']};
    }],
    psize: ['Effect of the page size', () => {
      const n = pPick([2, 3, 4]), m = n + pPick([3, 4]), la = pRnd(2 ** m), S2 = 2 ** (n + 1);
      return {text: `A logical address space has <b>${2 ** m} bytes</b>. The page size is doubled from <b>${2 ** n}</b> to <b>${S2} bytes</b>. Find the new values.`,
        fields: [num('np', 'Number of pages', 2 ** (m - n - 1), v => v === 2 ** (m - n) ? 'This is the value for the old page size.' : ''), num('n', 'Offset bits', n + 1, v => v === n ? 'This is the value for the old page size.' : ''), num('pb', 'Page-number bits', m - n - 1, v => v === m - n ? 'This is the value for the old page size.' : ''), opt('m', 'Logical address length', 'Unchanged', ['One bit longer', 'One bit shorter', 'Unchanged'])],
        hint: 'The logical address space does not change. Only the position of the split changes.',
        steps: [`Number of pages = ${2 ** m} / ${S2} = <b>${2 ** (m - n - 1)}</b> (halved)`, `Offset bits = log₂ ${S2} = <b>${n + 1}</b> (one more)`, `Page-number bits = ${m} − ${n + 1} = <b>${m - n - 1}</b> (one fewer)`, `m = log₂ ${2 ** m} = ${m}: <b>unchanged</b>`]};
    }],
    trade: ['Page-size trade-off', () => {
      const s = pPick([512, 1024]), b = s * 8, size = b * (1 + pRnd(3)) + 1 + pRnd(s * 3), A = Math.ceil(size / s), B = Math.ceil(size / b);
      return {text: `A process requires <b>${pFmt(size)} bytes</b>. Compare page sizes of <b>${pFmt(s)}</b> and <b>${pFmt(b)} bytes</b>.`,
        fields: [num('a', `Pages, S = ${pFmt(s)}`, A), num('wa', `Unused bytes, S = ${pFmt(s)}`, A * s - size), num('b', `Pages, S = ${pFmt(b)}`, B), num('wb', `Unused bytes, S = ${pFmt(b)}`, B * b - size), opt('c', 'Which choice requires fewer page mappings for this process?', 'The larger page size', ['The smaller page size', 'The larger page size'])],
        hint: 'Use the ceiling for each page size. Each allocated page needs one mapping.',
        steps: [`S = ${pFmt(s)}: ⌈${pFmt(size)} / ${pFmt(s)}⌉ = <b>${A}</b> pages; ${pFmt(A * s)} − ${pFmt(size)} = <b>${pU(A * s - size, 'unused byte')}</b>`, `S = ${pFmt(b)}: ⌈${pFmt(size)} / ${pFmt(b)}⌉ = <b>${B}</b> pages; ${pFmt(B * b)} − ${pFmt(size)} = <b>${pU(B * b - size, 'unused byte')}</b>`, `The larger page size requires fewer mappings (${B} instead of ${A}) but wastes more memory.`]};
    }]
  }
};
/* Units and separators. A field accepts only the unit that its own label names, for example "(ns)" or "(%)". */
const PUNITS = {'%': '%|percent', ns: 'ns', ms: 'ms', MB: 'MB', KB: 'KB', bytes: 'bytes?', bits: 'bits?'};
const pUnit = f => { const m = /\((%|ns|ms|MB|KB|bytes|bits)\)$/.exec(f.lab) || /\b(bits)( n)?$/.exec(f.lab); return m ? m[1] : ''; };
const ANYUNIT = /\s*(%|percent|[µu]s|ns|ms|s|KB|MB|GB|bytes?|bits?)$/i;
/* whole number with or without correct thousands separators: 1500, 1,500 or 1 500, but not 1,5 or 1 5 */
const pInt = s => /^\d+$/.test(s) || /^\d{1,3}(,\d{3})+$/.test(s) || /^\d{1,3}([ \u00a0\u202f]\d{3})+$/.test(s) ? +s.replace(/\D/g, '') : null;
/* decimal number; a comma before one or two final digits is a decimal comma */
const pDec = s => { const n = pInt(s); if (n !== null) return n; const t = /^\d+,\d{1,2}$/.test(s) ? s.replace(',', '.') : s, m = /^(.*)\.(\d+)$/.exec(t), w = m && pInt(m[1]); return m && w !== null ? +(w + '.' + m[2]) : null; };
/* returns {ok, msg} for one answer */
function pCheck(f, raw) {
  if (raw == null || String(raw).trim() === '') return {ok: null, msg: 'not answered.'};
  if (f.type === 'opt') return raw === f.ans ? {ok: true, msg: 'correct.'} : {ok: false, msg: 'incorrect.'};
  let s = String(raw).trim();
  if (f.type === 'bin') {
    s = s.replace(/₂$/, '').replace(/([01])[\s_]+(?=[01])/g, '$1').trim(); /* groups of digits may be separated by spaces */
    if (!/^[01]+$/.test(s)) return {ok: false, msg: 'enter binary digits only.'};
    const v = parseInt(s, 2);
    if (v === f.ans && s.length !== f.bits) return {ok: false, msg: `the value is correct, but the field has ${f.bits} bits. Add or remove leading zeros.`};
    return v === f.ans ? {ok: true, msg: 'correct.'} : {ok: false, msg: (f.wrong && f.wrong(v)) || 'incorrect.'};
  }
  const u = pUnit(f), given = ANYUNIT.exec(s);
  if (given) {
    if (!u) return {ok: false, msg: 'enter the number without a unit.'};
    if (!new RegExp(`^(${PUNITS[u]})$`, 'i').test(given[1])) return {ok: false, msg: `the unit of this field is ${u === '%' ? 'percent (%)' : u}, not ${given[1]}.`};
    s = s.slice(0, given.index);
  }
  if (f.type === 'dec') {
    const v = pDec(s); if (v === null) return {ok: false, msg: 'enter a number, for example 10.1.'};
    return Math.abs(v - f.ans) < 1e-6 ? {ok: true, msg: 'correct.'} : {ok: false, msg: (f.wrong && f.wrong(v)) || 'incorrect.'};
  }
  const v = pInt(s);
  if (v === null) return {ok: false, msg: /,/.test(s) ? 'enter a whole number. A comma may only separate groups of three digits, for example 1,500.' : 'enter a whole number.'};
  return v === f.ans ? {ok: true, msg: 'correct.'} : {ok: false, msg: (f.wrong && f.wrong(v)) || 'incorrect.'};
}
