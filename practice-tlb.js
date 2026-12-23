/* Practice Mode: page table in main memory, TLB and Effective Access Time. Every question states its assumptions. */
const dec = (k, lab, ans, wrong) => ({k, lab, ans, type: 'dec', wrong}), r2 = x => +x.toFixed(4);
const TLBQ = {
  entry: ['Address of a page-table entry', () => {
    const S = pPick([256, 512, 1024, 4096]), z = pPick([2, 4, 8]), base = 1024 * (2 + pRnd(30)), p = 1 + pRnd(11), d = pRnd(S), la = p * S + d, a = base + p * z;
    return {text: `The CPU generates logical address <b>${pFmt(la)}</b>. The PTBR contains <b>${pFmt(base)}</b>. Assumptions: single-level page table in contiguous physical memory, page size <b>${pFmt(S)} bytes</b>, entry size <b>${z} bytes</b>, byte-addressable memory. The PTBR holds a physical address.`,
      fields: [num('p', 'Page number p', p, v => v === d ? 'This is the offset.' : v === p + 1 ? 'Count complete pages only: use the floor.' : ''), num('o', 'Distance of the entry from the start of the table (bytes)', p * z, v => v === p ? 'This is the number of entries before it. Multiply by the entry size.' : v === p * S ? 'Use the size of an entry, not the size of a page.' : ''), num('a', 'Physical address of the entry', a, v => v === base + p ? 'Multiply the page number by the entry size.' : v === base ? 'This is the address of entry 0.' : v === base + la ? 'Use the page number as the index, not the whole logical address.' : '')],
      hint: 'Find the page number first. Then skip p entries from the start of the table.',
      steps: [`p = ⌊${pFmt(la)} / ${pFmt(S)}⌋ = <b>${p}</b>`, `${p} entries × ${z} bytes = <b>${p * z} bytes</b>`, `Entry address = PTBR + p × entry size = ${pFmt(base)} + ${p * z} = <b>${pFmt(a)}</b>`]};
  }],
  lru: ['TLB hits and misses with LRU', () => {
    let q, R; do { q = [...Array(6)].map(() => pRnd(16)); R = tlbRun(q); } while (R[5].hits < 1 || R[5].hits > 4 || !R.some(x => x.victim) || new Set(q).size < 5);
    const last = R[5].after, old = last[0].used < last[1].used ? last[0] : last[1];
    return {text: `The CPU generates the logical addresses <b>${q.join(', ')}</b> in this order. Assumptions: page size <b>4 bytes</b>; fully associative TLB with <b>two entries</b>, initially empty; least recently used (LRU) replacement; one process, no flush.`,
      fields: [...q.map((la, i) => opt('r' + i, `${i + 1}. Address ${la}`, R[i].hit ? 'Hit' : 'Miss', ['Hit', 'Miss'])).map(x => ({...x, short: true})), opt('n', 'After the last reference, which page would be replaced next?', 'Page ' + old.p, last.map(e => e.p).sort((a, b) => a - b).map(x => 'Page ' + x))],
      hint: 'Write down the page number of every address. For each TLB entry, note the reference that used it last.',
      steps: [`Page numbers: ${R.map(x => x.p).join(', ')}`, ...R.map((x, i) => `Reference ${i + 1}: address ${x.la}, page ${x.p}: <b>${x.hit ? 'hit' : 'miss'}</b>${x.victim ? `, page ${x.victim.p} is replaced (last used by reference ${x.victim.used})` : ''}. TLB: page${x.after.filter(Boolean).length > 1 ? 's' : ''} ${x.after.filter(Boolean).map(e => e.p).join(' and ')}.`), `Page ${old.p} was last used by reference ${old.used}, longer ago than the other entry. It would be replaced next.`]};
  }],
  ratio: ['Hit ratio and memory accesses', () => {
    const n = pPick([20, 25, 50, 100, 200]), h = pPick([0, 1, 2, 3, 4, 5].map(i => Math.round(n * [.4, .6, .8, .9, .96, 1][i])).filter(x => Number.isInteger(x / n * 100))), m = n - h;
    return {text: `A process makes <b>${n}</b> memory references, and <b>${h}</b> of them are TLB hits. Assumptions: single-level page table in main memory, no data cache, no page faults; the TLB lookup is not a main-memory access.`,
      fields: [num('m', 'TLB misses', m, v => v === h ? 'This is the number of hits.' : ''), num('a', 'Hit ratio α (%)', h / n * 100, v => v === m / n * 100 ? 'This is the miss ratio.' : ''), num('c', 'Total main-memory accesses', h + 2 * m, v => v === 2 * n ? 'This is the number without a TLB. A hit needs only one access.' : v === n ? 'A miss needs two accesses.' : v === 2 * h + m ? 'Hits and misses are exchanged: a miss needs two accesses.' : '')],
      hint: 'A hit needs one main-memory access, a miss needs two.',
      steps: [`Misses = ${n} − ${h} = <b>${m}</b>`, `α = ${h} / ${n} = ${r2(h / n)} = <b>${r2(h / n * 100)}%</b>`, `Accesses = ${h} × 1 + ${m} × 2 = <b>${h + 2 * m}</b>`]};
  }],
  switch: ['Context switches and ASIDs', () => ({fixed: true, text: 'The TLB contains the translation page 0 → frame 5 of process P1. The operating system switches to P2, whose page 0 is in frame 8. Assumptions: the TLB is not flushed at the switch; each process has its own page table and its own address space.',
    fields: [opt('a', 'The entries have no ASIDs, and P2 requests its page 0. What does the TLB return?', 'Frame 5', ['Frame 5', 'Frame 8', 'A miss']), opt('b', 'The entries have ASIDs, and P2 requests its page 0 for the first time. What happens?', 'A TLB miss', ['A TLB hit with frame 5', 'A TLB hit with frame 8', 'A TLB miss']), opt('c', 'Page 0 of P1 is later moved to frame 9. What must be done with the entry page 0 → frame 5?', 'It must be invalidated or updated', ['Nothing, because the ASID is correct', 'It must be invalidated or updated', 'The logical addresses of P1 must change']), opt('d', 'What does an ASID identify?', 'An address space', ['An address space', 'A physical frame', 'A replacement policy'])],
    hint: 'Which parts of an entry are compared in the lookup: only the page number, or also the ASID?',
    steps: ['Without ASIDs only the page number is compared. Page 0 matches the entry of P1, so the TLB returns <b>frame 5</b>, which is wrong for P2.', 'With ASIDs the entry of P1 does not match. The result is a <b>TLB miss</b>, and frame 8 is read from the page table of P2.', 'The mapping has changed, so the cached translation is stale. It must be <b>invalidated or updated</b>, even if the ASID matches.', 'An ASID identifies an <b>address space</b>.']})],
  eat0: ['Access time, negligible TLB lookup', () => {
    const tm = pPick([10, 20, 50, 80, 100]), a = pPick([0, 60, 75, 80, 90, 95, 99, 100]), e = r2((200 - a) / 100 * tm);
    return {text: `One main-memory access takes <b>${tm} ns</b>. The TLB hit ratio is <b>${a}%</b>. Assumptions: the TLB lookup time is negligible (0 ns), single-level page table, no data cache, no page faults.`,
      fields: [dec('h', 'Time of a TLB hit (ns)', tm, v => v === 2 * tm ? 'A hit does not read the page table.' : ''), dec('m', 'Time of a TLB miss (ns)', 2 * tm, v => v === tm ? 'The page table must be read before the data.' : ''), dec('e', 'Effective Access Time (ns)', e, v => a !== 50 && Math.abs(v - r2((100 + a) / 100 * tm)) < 1e-6 ? 'The weights of hit and miss are exchanged.' : v === 1.5 * tm ? 'Weight each time with its ratio.' : '')],
      hint: 'Find the two times first. Then multiply each time by its ratio and add.',
      steps: [`T<sub>hit</sub> = <b>${tm} ns</b>`, `T<sub>miss</sub> = 2 × ${tm} = <b>${2 * tm} ns</b>`, `EAT = ${a / 100} × ${tm} + ${r2(1 - a / 100)} × ${2 * tm} = <b>${e} ns</b>`]};
  }],
  eat1: ['Access time including the TLB lookup', () => {
    const tm = pPick([10, 20, 50, 80, 100]), t = pPick([1, 2, 5]), a = pPick([0, 60, 75, 80, 90, 95, 99, 100]), h = t + tm, m = t + 2 * tm, e = r2(t + (200 - a) / 100 * tm), D = r2(2 * tm - e);
    return {text: `One main-memory access takes <b>${tm} ns</b>, one TLB lookup <b>${t} ns</b>. The TLB hit ratio is <b>${a}%</b>. Assumptions: the TLB is searched before the page table (sequential lookup), single-level page table, the time of a TLB update is neglected, no data cache, no page faults.`,
      fields: [dec('h', 'Time of a TLB hit (ns)', h, v => v === tm ? 'The TLB lookup also takes time.' : v === m ? 'A hit does not read the page table.' : ''), dec('m', 'Time of a TLB miss (ns)', m, v => v === 2 * tm ? 'The unsuccessful TLB lookup also takes time.' : v === 2 * h ? 'The TLB is searched only once.' : ''), dec('e', 'Effective Access Time (ns)', e, v => Math.abs(v - r2(e - t)) < 1e-6 ? 'Add the TLB lookup time.' : ''), opt('f', 'Compared with a system without a TLB (two memory accesses per reference), this system is', D > 0 ? 'faster on average' : 'slower on average', ['faster on average', 'slower on average'])],
      hint: 'Every reference needs one lookup and one data access. Only a miss needs a second memory access.',
      steps: [`T<sub>hit</sub> = ${t} + ${tm} = <b>${h} ns</b>`, `T<sub>miss</sub> = ${t} + 2 × ${tm} = <b>${m} ns</b>`, `EAT = ${a / 100} × ${h} + ${r2(1 - a / 100)} × ${m} = <b>${e} ns</b>`, `Without a TLB: 2 × ${tm} = ${2 * tm} ns, so the system with a TLB is <b>${D > 0 ? `${D} ns faster` : `${-D} ns slower`}</b> on average.`]};
  }]
};
