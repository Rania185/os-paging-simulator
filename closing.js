/* Closing section, shared by Lecture and Study Mode: the opening question answered, the main concepts,
   and the way to continue. It always uses the original example (address 13, original page table). */
const RECAP = [['Page table', 'records the mappings'], ['PTBR', 'locates the page table'], ['MMU', 'translates addresses'], ['TLB', 'caches translations'], ['EAT', 'measures the average access time'], ['Protection bits', 'control every access'], ['Shared pages', 'save physical memory'], ['Swapping', 'frees RAM through the backing store']];
const calc0 = la => { const p = la >> 2, d = la & 3, f = PT0[p]; return {p, d, f, pa: f * S + d}; };
const Closing = Screen({
  title: 'From Logical to Physical Memory', last: 4, board: true, closing: true,
  scene: () => 'Original example: logical address 13, page size 4 bytes.', guide: () => 'Where does the byte at logical address 13 actually reside in physical memory?',
  picture(k, fresh) {
    const v = calc0(13), L = {x: 20, y: 66, lab: 80, cw: 60, rh: 92, f: 21}, B = {x: 420, y: 98, w: 190, hh: 42, rh: 66, f: 21}, M = {x: 740, y: 44, lab: 96, cw: 62, rh: 58, cols: 1, step: 0, f: 20};
    const ly = L.y + 3 * L.rh + 39, ry = ptY(B, 3), [mx, my] = pmAt(M, 4), draw = (at, d, c) => k >= at ? `<path d="${d}" pathLength="1" class="flow s${c} ${k === at && fresh ? 'draw' : ''}"/>` : '';
    const s = T(20, 32, 'Logical memory', 22, 'bold', 'start') + T(740, 28, 'Physical memory', 22, 'bold', 'start')
      + lm(L, {hit: false, row: i => k >= 1 && i === v.p ? 'cur' : '', look: a => a === 13 ? (k >= 1 ? 'selo' : 'sel') : k >= 1 && a === 12 ? 'off' : ''}) + ptab(B, {pt: PT0, sel: k >= 2 ? 3 : -1})
      + pm(M, {pt: PT0, row: f => k >= 3 && f === v.f ? 'cur' : '', look: a => k >= 3 && a === v.pa ? 'pa' : ''})
      + draw(2, `M${L.x + L.lab + 4 * L.cw + 10} ${ly}H380V${ry}H${B.x}`, 'B') + draw(3, `M${B.x + B.w} ${ry}H680V${my + 23}H${mx - M.lab - 8}`, 'G');
    return `<svg viewBox="6 0 1088 508" role="img" aria-label="Byte N is at logical address 13, in page 3.${k >= 2 ? ' The page table gives frame 1.' : ''}${k >= 3 ? ' It resides at physical address 5.' : ''}">${s}</svg>`;
  },
  paint(k, fresh) {
    const chips = [['B', 'LA = 13', 0], ['', 'S = 4 bytes', 0], ['B', 'p = ⌊13 / 4⌋ = 3', 1], ['O', 'd = 13 mod 4 = 1', 1], ['G', 'f = PageTable[3] = 1', 2], ['G', 'PA = 1 × 4 + 1 = 5', 3]], names = ['Logical address', 'Page size', 'Page number', 'Offset', 'Frame number', 'Physical address'];
    $('board').innerHTML = `<div class="fin"><div class="fintop"><div><p class="caps">Conclusion</p><h2>From Logical to Physical Memory</h2><p class="qn">A program reads the byte at logical address 13. Where does that byte actually reside in physical memory?</p>
<dl class="vals6">${chips.map(([c, t, at], i) => `<div class="${k >= at ? (k === at && at && fresh ? 'newh' : '') : 'wait'}"><dt>${names[i]}</dt><dd class="${c}">${t}</dd></div>`).join('')}</dl>
<p class="res6 ${k >= 3 ? (k === 3 && fresh ? 'newh' : '') : 'wait'}">Byte N resides at physical address 5, in frame 1.</p></div><figure>${this.picture(k, fresh)}</figure></div>
<ol class="flow6 ${k >= 4 ? (fresh ? 'go' : '') : 'wait'}"><li><b>Operating system</b>allocates frames</li>${RECAP.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ol>
<div class="finbtn ${k >= 4 ? (fresh ? 'go' : '') : 'wait'}"><button type="button" data-x="review">Review the concepts</button><button type="button" data-x="practise">Practise independently</button></div></div>`;
  },
  text() { say('', ''); cards([]); },
  act(a) { if (a === 'review') { page = 0; setMode('study'); } else if (a === 'practise') setMode('practice'); }
});

/* academic sources: the last item in the table of contents */
const References = Screen({
  title: 'References', last: 0, board: true, closing: true, refs: true, scene: () => '', guide: () => '',
  paint() { $('board').innerHTML = `<div class="refs"><h2>References</h2><h3>Primary References</h3><ol><li>Silberschatz, Galvin and Gagne. <cite>Operating System Concepts</cite>, 10th Edition. Chapter 9: Main Memory.</li><li>Silberschatz, Galvin and Gagne. <a href="https://www.os-book.com/OS10/slide-dir/index.html" target="_blank" rel="noopener noreferrer">Lecture slides</a> for <cite>Operating System Concepts</cite>, 10th Edition. Chapter 9: Main Memory. © 2018.</li></ol><h3>Supplementary Technical References</h3><p>For further reading on modern hardware and operating systems.</p><p><strong>Linux kernel</strong> · <a href="https://docs.kernel.org/mm/page_tables.html" target="_blank" rel="noopener noreferrer">Page tables</a> · <a href="https://docs.kernel.org/admin-guide/mm/concepts.html" target="_blank" rel="noopener noreferrer">Memory management</a> · <a href="https://docs.kernel.org/admin-guide/blockdev/zram.html" target="_blank" rel="noopener noreferrer">zRAM</a></p><p><strong>Linux manual pages</strong> · <a href="https://man7.org/linux/man-pages/man2/mmap.2.html" target="_blank" rel="noopener noreferrer">mmap(2) and shared mappings</a> · <a href="https://man7.org/linux/man-pages/man2/mprotect.2.html" target="_blank" rel="noopener noreferrer">mprotect(2) and access permissions</a></p><p><strong>Intel</strong> · <a href="https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html" target="_blank" rel="noopener noreferrer">Architecture and optimization manuals</a></p><p><strong>Android Developers</strong> · <a href="https://developer.android.com/topic/performance/memory-management" target="_blank" rel="noopener noreferrer">Memory allocation</a> · <a href="https://developer.android.com/guide/components/activities/activity-lifecycle" target="_blank" rel="noopener noreferrer">Activity lifecycle</a> · <a href="https://developer.android.com/topic/libraries/architecture/saving-states" target="_blank" rel="noopener noreferrer">Saving UI state</a></p><p><strong>Oracle</strong> · <a href="https://docs.oracle.com/en/operating-systems/solaris/oracle-solaris/11.4/kernel-zones/memory-page-size-policy-and-physical-memory.html" target="_blank" rel="noopener noreferrer">Solaris 11.4 kernel zones and page sizes</a></p><p><em>Online references accessed on 25 December 2026.</em></p></div>`; },
  text() { say('', ''); cards([]); }
});
