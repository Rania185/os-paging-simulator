/* Practice Mode: memory protection and shared pages. */
const TRAPS = ['Permitted', 'Trap: page number outside the table', 'Trap: page marked invalid', 'Trap: operation not permitted'];
const prTable = (e, n) => `<div class="scroll"><table class="htab"><tbody><tr><th scope="row">Page</th>${e.map((_, i) => `<td>${i}</td>`).join('')}</tr><tr><th scope="row">Frame</th>${e.map(x => `<td>${x.f ?? '–'}</td>`).join('')}</tr><tr><th scope="row">Valid</th>${e.map(x => `<td>${x.f === null ? 'i' : 'v'}</td>`).join('')}</tr><tr><th scope="row">Access</th>${e.map(x => `<td>${x.b}</td>`).join('')}</tr></tbody></table></div><p>PTLR = <b>${n}</b> entries. In the row “Access”, r = read, w = write, x = execute.</p>`;
/* random page table: code, constants, data, stack in valid pages; one or two invalid entries */
function prSys() {
  const S = pPick([16, 32, 64, 256]), n = pPick([5, 6]), inv = pMix([...Array(n).keys()].slice(1)).slice(0, n - 4), fr = pMix([...Array(16).keys()]), kinds = ['r–x', ...pMix(['r––', 'rw–', 'rw–'])]; let j = 0;
  return {S, n, e: [...Array(n).keys()].map(i => inv.includes(i) ? {f: null, b: '–––'} : {f: fr[i], b: kinds[j++]})};
}
const prRes = (q, p, op) => p >= q.n ? 1 : q.e[p].f === null ? 2 : q.e[p].b.includes(op) ? 0 : 3;
const prWhy = (q, p, op, r) => [`Page ${p} is valid and permits the operation (${op}).`, `${p} is not smaller than ${q.n}, so no entry is read.`, `${p} &lt; ${q.n}, but entry ${p} is marked i.`, `Page ${p} is valid, but its access bits ${q.e[p]?.b} do not contain ${op}.`][r];
const PROTQ = {
  valid: ['Valid and invalid pages', () => {
    const q = prSys(), p = pRnd(q.n), d = pRnd(q.S), la = p * q.S + d, ok = q.e[p].f !== null;
    return {text: `The CPU reads logical address <b class="cB">${pFmt(la)}</b>. The page size is <b>${q.S} bytes</b>. All valid pages are in physical memory.`, extra: prTable(q.e, q.n),
      fields: [num('p', 'Page number p', p, v => v === d ? 'This is the offset.' : v === p + 1 ? 'Count complete pages only: use the floor.' : ''), opt('v', 'Is this page in the logical address space of the process?', ok ? 'Yes' : 'No', ['Yes', 'No']), opt('t', 'What happens?', ok ? 'The address is translated' : 'Trap to the operating system', ['The address is translated', 'Trap to the operating system', 'The page is always loaded from the disk'])],
      hint: 'Find the page number first, then read the row “Valid” at this page.',
      steps: [`p = ⌊${pFmt(la)} / ${q.S}⌋ = <b>${p}</b>, and ${p} &lt; ${q.n}, so the entry exists.`, `Entry ${p} is marked <b>${ok ? 'v' : 'i'}</b>: the page is ${ok ? '' : 'not '}in the logical address space.`, ok ? `Every valid page here permits reading. The address is translated with frame ${q.e[p].f}.` : 'The access is illegal. The hardware causes a trap; there is no page that could be loaded.']};
  }],
  perm: ['Read, write and execute permissions', () => ({fixed: true, text: 'The operating system chooses the access permissions for the pages of a process. Select the smallest set of permissions that each page needs.',
    fields: [opt('a', 'A page with program instructions', 'Read and execute', ['Read and execute', 'Read and write', 'Read, write and execute']), opt('b', 'A page with constants', 'Read only', ['Read only', 'Read and write', 'Read and execute']), opt('c', 'A stack page', 'Read and write', ['Read only', 'Read and write', 'Read, write and execute']), opt('d', 'Who checks the permissions at each memory access?', 'The hardware', ['The hardware', 'The compiler', 'The program itself'])],
    hint: 'For each page ask: is it changed during execution, and is it executed?',
    steps: ['Instructions are executed but not changed: <b>read and execute</b>.', 'Constants are neither changed nor executed: <b>read only</b>.', 'The stack is changed during execution but contains no instructions: <b>read and write</b>.', 'The operating system sets the bits; the <b>hardware</b> checks them at every access.']})],
  violation: ['Protection violations', () => {
    let q, A, t = 0; do { q = prSys(); A = [0, 1, 2].map(() => { const p = pRnd(q.n + 1), d = pRnd(q.S), op = pPick(['r', 'w', 'x']); return {p, op, la: p * q.S + d, r: prRes(q, p, op)}; }); } while (++t < 500 && (new Set(A.map(x => x.r)).size < 3 || !A.some(x => x.r === 3) || new Set(A.map(x => x.p)).size < 3));
    return {text: `The page size is <b>${q.S} bytes</b>. Find the result of each access.`, extra: prTable(q.e, q.n),
      fields: A.map((x, i) => opt('a' + i, `${i + 1}. ${POPS[x.op]}${x.op === 'x' ? ' an instruction' : ''} at address ${pFmt(x.la)}`, TRAPS[x.r], TRAPS)),
      hint: 'Find p for each address. Then check in this order: p < PTLR, valid bit, access bits.',
      steps: A.map((x, i) => `Access ${i + 1}: p = ⌊${pFmt(x.la)} / ${q.S}⌋ = ${x.p}. ${prWhy(q, x.p, x.op, x.r)} <b>${TRAPS[x.r]}</b>.`)};
  }],
  ptlr: ['Checking the page-table length', () => {
    const S = pPick([256, 512, 1024, 4096]), n = 3 + pRnd(10), p = n - 2 + pRnd(4), d = pRnd(S), la = p * S + d, ok = p < n;
    return {text: `The page-table length register contains <b>${n}</b> (number of entries). The page size is <b>${pFmt(S)} bytes</b>. The CPU generates logical address <b class="cB">${pFmt(la)}</b>.`,
      fields: [num('p', 'Page number p', p, v => v === d ? 'This is the offset.' : v === p + 1 ? 'Count complete pages only: use the floor.' : ''), num('l', 'Largest page number inside the table', n - 1, v => v === n ? 'Entries are numbered from 0.' : ''), opt('o', 'Result of the check p < PTLR', ok ? 'Passed: entry p can be read' : 'Failed: trap to the operating system', ['Passed: entry p can be read', 'Failed: trap to the operating system']), num('m', 'First logical address outside the table', n * S, v => v === n * S - 1 ? 'This is the last address inside the table.' : v === n ? 'This is a page number. Multiply by the page size.' : '')],
      hint: 'A table with n entries has the page numbers 0 to n − 1.',
      steps: [`p = ⌊${pFmt(la)} / ${pFmt(S)}⌋ = <b>${p}</b>`, `The entries are numbered 0 to <b>${n - 1}</b>.`, `${p} &lt; ${n} is ${ok ? 'true: the check is <b>passed</b>' : 'false: the check <b>fails</b>, and a trap occurs'}.`, `The first page outside the table is page ${n}. It begins at address ${n} × ${pFmt(S)} = <b>${pFmt(n * S)}</b>.`]};
  }],
  share: ['Shared code and private data', () => ({fixed: true, text: 'P1 and P2 execute the same compiler. Page 0 of both processes contains reentrant code and is in frame 9. Page 4 of both processes contains data.',
    fields: [opt('a', 'Which access should both entries for frame 9 permit?', 'Read and execute', ['Read and execute', 'Read and write', 'Read, write and execute']), opt('b', 'Page 4 of P1 is in frame 12, and the data is private. Where can page 4 of P2 be?', 'In another free frame', ['Also in frame 12', 'In another free frame', 'Only in frame 13']), opt('c', 'What is separate for each process although the code is shared?', 'Page table, registers, data and stack', ['Page table, registers, data and stack', 'Only the page table', 'Nothing']), opt('d', 'Both processes concurrently update the same counter on a shared writable page. What do they additionally need?', 'Synchronization', ['A second page size', 'Synchronization', 'The execute permission'])],
    hint: 'Which pages change during execution?',
    steps: ['Code is read and executed. If one process could write to it, the code of the other would change as well: <b>read and execute</b>.', 'Private data needs its own copy: <b>another free frame</b>. The equal page number is no problem, because each process has its own page table.', 'Only the instructions are shared. <b>Page table, registers, data and stack</b> belong to each process.', 'Permissions do not order the accesses. The processes need <b>synchronization</b>.']})],
  saving: ['Memory saved by shared pages', () => {
    const N = pPick([2, 3, 4, 5, 8, 10, 20, 40]), C = 2 + pRnd(9), D = 1 + pRnd(5), z = pPick([2, 4, 8]), a = N * (C + D), b = C + N * D;
    return {text: `<b>${N}</b> processes execute the same program. It has <b>${C}</b> pages of reentrant code; each process also has <b>${D}</b> private page${D > 1 ? 's' : ''}. The page size is <b>${z} KB</b>. The memory for page tables is not counted.`,
      fields: [num('a', 'Frames without sharing', a, v => v === b ? 'This is the number with shared code.' : v === C + D ? 'This is the number for one process.' : ''), num('b', 'Frames with shared code', b, v => v === a ? 'This is the number without sharing.' : v === C + D ? 'Every process needs its own private pages.' : v === N * D ? 'One copy of the code is still needed.' : ''), num('s', 'Memory saved (KB)', (a - b) * z, v => v === a - b ? 'This is the number of frames. Multiply by the page size.' : v === N * C * z ? 'One copy of the code remains in memory.' : '')],
      hint: 'With sharing, the code pages exist once. The private pages exist once for each process.',
      steps: [`Without sharing: ${N} × (${C} + ${D}) = <b>${a} frames</b>`, `With shared code: ${C} + ${N} × ${D} = <b>${b} frames</b>`, `Saved: ${a} − ${b} = ${a - b} frames = (${N} − 1) × ${C}`, `${a - b} × ${z} KB = <b>${pFmt((a - b) * z)} KB</b>`]};
  }]
};
