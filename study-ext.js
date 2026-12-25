/* Study text for page-table implementation, the TLB and Effective Access Time (slides 30 to 34). */
const HX = s => s.replace(/\{(\w+)\}/g, (_, k) => ({tt: '<i>t</i><sub>TLB</sub>', tm: '<i>t</i><sub>m</sub>', h: '<i>T</i><sub>hit</sub>', s: '<i>T</i><sub>miss</sub>', a: 'α'})[k]);
const ANS = (q, a) => `<div class="q">${q}</div><details class="rev"><summary>Show answer</summary><div>${a}</div></details>`;
Object.assign(TEXT, {
's10.a': `<h3>From frame allocation to the PTBR</h3>
<p>After loading a process, the operating system has two data structures with different purposes.</p>
<div class="scroll"><table class="stack"><thead><tr><th></th><th>Free-frame list</th><th>Page table</th></tr></thead><tbody><tr><td>Records</td><td>Available physical frames</td><td>Mappings of one address space: page → frame</td></tr><tr><td>Number</td><td>One for the physical memory</td><td>One for each process</td></tr><tr><td>Managed by</td><td>Operating system</td><td>Operating system</td></tr><tr><td>Read by the MMU during translation</td><td><b>No</b></td><td><b>Yes</b></td></tr></tbody></table></div>
<p>The operating system keeps the free-frame list for all future allocations and releases. When a diagram of address translation does not show the list, it still exists; it is only not needed for the translation.</p>
<div class="defs"><div><b>Free-frame list</b>Tracks the available physical frames.</div><div><b class="cP">Page table</b>Records page-to-frame mappings.</div><div><b>Record of the operating system</b>Page-table base address of each address space: 8 for P1, 12 for P2.</div><div><b class="cP">PTBR</b>Holds the physical starting address of the active page table, in this simplified model.</div></div>
<h4>Phase 1: OS setup and memory management</h4>
<ol><li>Allocate frames from the free-frame list: 5, 6, 4 and 1.</li><li>Construct the page table: 0 → 5, 1 → 6, 2 → 4, 3 → 1.</li><li>Store the page table in main memory: frame 2, physical addresses 8 to 11.</li><li>Load the starting address of the table into the PTBR when the process is scheduled to execute.<p class="eq"><span class="cP">PTBR</span> ← 8</p></li></ol>
<h4>Phase 2: hardware address translation (fixed example: address 13, original page table)</h4>
<ol><li>The CPU generates logical address 13: <span class="cB">p = 3</span>, <span class="cO">d = 1</span>.</li><li>The MMU calculates the physical address of the page-table entry.<p class="eq">8 + 3 × 1 = 11</p></li><li>It reads the entry: Memory[11] = 1, so page 3 is in <span class="cG">frame 1</span>.</li><li>It calculates the physical address of the requested data.<p class="eq">1 × 4 + 1 = 5</p></li></ol>
<p>Addresses 11 and 5 are both physical addresses. At 11 is the page-table entry; at 5 is the requested data, byte N.</p>
${ANS('How does the MMU know where the page table begins?', '<p>The page-table base register (PTBR), an existing hardware register in the MMU, holds its starting physical address. The operating system loads it. The PTBR contains neither the table itself nor the free-frame list.</p>')}
${ANS('What happens to the page tables when the operating system switches to another process?', '<p>Both tables remain in main memory. The PTBR changes as follows: in the simulation from 8 (table of P1, frame 2) to 12 (table of P2, frame 3).</p>')}`,
's10.0': `<h3>Page table, PTBR and PTLR</h3>
<p>The page table is kept in <b>main memory</b>. It is too large for registers: a 32-bit logical address space with 4 KB pages has about one million entries per process.</p>
<div class="defs"><div><b class="cP">Page-table base register (PTBR)</b>Points to the page table: it holds the physical address at which the table begins.</div><div><b class="cP">Page-table length register (PTLR)</b>Indicates the size of the page table.</div><div><b class="cP">Page-table entry</b>Holds the frame number of one page. Real entries also contain protection and validity bits.</div></div>
<p>In the simulation the table occupies frame 2, addresses 8 to 11, with 1 byte per entry. Real entries are larger, commonly 4 or 8 bytes.</p>
<p class="fx">entry address = <span class="cP">PTBR</span> + <span class="cB">p</span> × entry size</p>
<p class="eq">8 + <span data-v="p"></span> × 1 gives the entry of page <span data-v="p"></span>, which contains frame <span data-v="f"></span></p>
${ANS('Does the PTBR contain the entire page table?', '<p>No. It is one register that holds one address. The entries remain in main memory.</p>')}
${ANS('What happens to the PTBR during a context switch?', '<p>The operating system loads the starting address of the page table of the next process. No table is copied. If a PTLR is used, the operating system also loads the appropriate table length.</p>')}`,
's10.1': `<h3>The two-memory-access problem</h3>
<p>In this scheme every data or instruction access requires two main-memory accesses:</p>
<ol><li>One for the page-table entry, at PTBR + p × entry size.</li><li>One for the data or instruction, at PA = f × S + d.</li></ol>
<p class="fx">main-memory accesses = 2 × memory references</p>
<p class="note">Model: single-level page table, no TLB, no cache, no page faults.</p>
${ANS('Why does one logical memory reference require two main-memory accesses?', '<p>The frame number is itself stored in main memory. It must be read before the physical address of the data is known, so the two accesses cannot be exchanged.</p>')}
${ANS('How can we reduce the additional memory-access overhead?', '<p>By keeping recently used translations in a special fast-lookup hardware cache, the <b>translation look-aside buffer (TLB)</b>.</p>')}`,
's11.0': `<h3>What the TLB stores</h3>
<p>The <b>translation look-aside buffer (TLB)</b> is a small, fast hardware cache. Each entry holds a <span class="cB">page number</span> and its <span class="cG">frame number</span>. Our <b>fully associative TLB</b> compares the page number with every entry in parallel. A set-associative TLB searches only the selected set.</p>
<div class="defs"><div><b class="cG">TLB hit</b>The page number is found. The frame number is available without reading the page table.</div><div><b class="cP">TLB miss</b>The page number is not found. The frame number is read from the page table in memory and loaded into the TLB for faster access next time.</div><div><b>Hit ratio</b>Percentage of times that a page number is found in the TLB.</div></div>
<div class="scroll"><table class="stack"><thead><tr><th>Step</th><th>TLB hit</th><th>TLB miss</th></tr></thead><tbody><tr><td>TLB lookup</td><td>Page number found</td><td>Page number not found</td></tr><tr><td>Page table in main memory</td><td>Bypassed</td><td>Read: access 1</td></tr><tr><td>TLB update</td><td>No new entry</td><td>Page and frame are stored; an entry may be replaced</td></tr><tr><td>Data in main memory</td><td>Read: access 1</td><td>Read: access 2</td></tr><tr><td>Main-memory accesses</td><td><b>1</b></td><td><b>2</b></td></tr></tbody></table></div>
${ANS('Does the TLB store the actual data?', '<p>No. It stores translations: page number and frame number. The data must still be read from memory.</p>')}
${ANS('Is the offset required for the TLB lookup?', '<p>No. All bytes of a page have the same frame number, so only the page number is compared. The offset is copied unchanged into the physical address.</p>')}
${ANS('Does a TLB miss necessarily mean that the page is absent from physical memory?', '<p>No. Only the translation is absent from the TLB. In the example all four pages are in physical memory, and four of the six references are still misses. A page that is absent from physical memory is a different situation.</p>')}`,
's11.1': `<h3>Worked example (fixed): 13, 14, 6, 15, 9, 6</h3>
<p class="note">These values do not change when another sequence is entered in the simulation.</p>
<p>The TLB has two entries and is initially empty. It is fully associative, and the page size is 4 bytes. Replacement policy, chosen for illustration: least recently used (LRU). When the TLB is full, the entry whose last use is longest ago is replaced.</p>
<div class="scroll"><table class="stack"><thead><tr><th>Logical address</th><th>Page</th><th>Frame</th><th>Result</th><th>TLB afterwards</th><th>Physical address</th><th>Accesses</th></tr></thead><tbody>
${tlbRun(GUIDED).map(x => `<tr><td class="cB">${x.la}</td><td>${x.p}</td><td class="cG">${x.f}</td><td class="${x.hit ? 'cG' : 'cP'}">${x.hit ? 'Hit' : 'Miss'}</td><td>${x.after.filter(Boolean).map(e => `${e.p} → ${e.f}`).join(', ')}${x.victim ? ` (page ${x.victim.p} removed)` : ''}</td><td class="cG">${x.pa}</td><td>${x.hit ? 1 : 2}</td></tr>`).join('')}</tbody></table></div>
<p class="eq">hit ratio = number of hits / total references = 2 / 6 ≈ 0.3333 = 33.33%</p><p>The hit ratio is denoted by <b>α</b>. It is a value between 0 and 1 without a unit: the fraction of memory references whose translations are found in the TLB. The miss ratio is 1 − α = 4 / 6 ≈ 0.6667.</p><p class="eq">main-memory accesses = 2 × 1 + 4 × 2 = 10</p>
<p class="fx">main-memory accesses = hits × 1 + misses × 2</p>
<p class="note">Without a TLB, the six references would need 12 accesses.</p>
<p><b>Current simulation:</b> <span data-d="tlb-live"></span></p>
${ANS('Why can address 14 produce a TLB hit even though it has never been requested before?', '<p>Addresses 13 and 14 are both in page 3. The miss of address 13 stored the translation of the whole page.</p>')}
${ANS('At the end, the TLB contains pages 1 and 2. Which entry will be replaced next, and why?', '<p>Page 2. It was last used by reference 5, page 1 by reference 6. LRU replaces the entry that has not been used for the longest time.</p>')}`,
's11.2': `<h3>ASIDs, flushing and wired entries</h3>
<p>Every process has its own page table, so the same page number can lead to different frames. After a context switch, the TLB entries of the previous address space must not be used.</p>
<div class="defs"><div><b>Flushing</b>This simulation clears the entire TLB on an address-space switch. Hardware may preserve global mappings or use ASIDs. Switching threads in one address space need not change the page table.</div><div><b>Address-space identifier (ASID)</b>Stored in each entry by some TLBs. It identifies an address space and provides address-space protection. An entry matches only if ASID and page number both match. ASIDs reduce the need for flushing during context switches. Reusing an ASID or changing a mapping can still require invalidation.</div><div><b>Wired-down entry</b>Gives permanent fast access: it is protected from normal replacement until it is explicitly changed or released. It is used, for example, for important operating-system code.</div></div>
<p>The lecture slides give 64 to 1,024 entries as an example. Some processors have larger TLBs. A replacement policy is therefore needed. LRU is one possibility.</p>
${ANS('What would happen without ASIDs and without flushing?', '<p>A process could receive the frame number of another process and access memory that does not belong to it.</p>')}`,
's12.0': HX(`<h3>Derivation</h3>
<p>Assumptions: the TLB is searched before the page table (sequential lookup), the page table has a single level, and there are no page faults.</p>
<div class="defs"><div><b>{tt}</b>Time of one TLB lookup.</div><div><b class="cG">{tm}</b>Time of one main-memory access.</div><div><b>{a}</b>TLB hit ratio, the probability of a hit, from 0 to 1.</div><div><b>EAT</b>Effective Access Time: the average time of one memory reference.</div></div>
<ol><li><b>Without a TLB.</b> The first access reads the page-table entry, the second reads the data. Each takes {tm}.<p class="eq"><i>T</i><sub>without</sub> = <span class="cP">{tm}</span> + <span class="cG">{tm}</span> = 2{tm}</p></li>
<li><b>Hit.</b> The TLB is searched, the page table is skipped, and the data is read.<p class="eq">{h} = {tt} + <span class="cG">{tm}</span></p></li>
<li><b>Miss.</b> The TLB is searched, then the page-table entry is read, the TLB is updated, and the data is read. The time of the update is neglected.<p class="eq">{s} = {tt} + <span class="cP">{tm}</span> + <span class="cG">{tm}</span> = {tt} + 2{tm}</p></li>
<li><b>100 references</b> (fixed example values, also used in the next step). With {tm} = 10 ns, {tt} = 1 ns, 80 hits and 20 misses:<p class="eq">80 × 11 + 20 × 21 = 880 + 420 = 1,300 ns</p><p class="eq">1,300 / 100 = 13 ns</p></li>
<li><b>Ratios.</b> The hit ratio is {a} = 80 / 100 = 0.80. Every reference is either a hit or a miss, so the two ratios add up to 1 and the miss ratio is 1 − {a} = 0.20.<p class="eq">0.80 × 11 + 0.20 × 21 = 13 ns</p><p>Here 0.80 is {a}, 11 is {h}, 0.20 is 1 − {a} and 21 is {s}.</p></li>
<li><b>Average.</b> Of <i>N</i> references, {a}<i>N</i> are hits and (1 − {a})<i>N</i> are misses. The total time is {a}<i>N</i>{h} + (1 − {a})<i>N</i>{s}. Division by <i>N</i> gives the average, in which each time is weighted by its probability.<p class="eq">EAT = {a}{h} + (1 − {a}){s}</p></li>
<li><b>Substitute and simplify.</b><p class="eq">EAT = {a}({tt} + {tm}) + (1 − {a})({tt} + 2{tm})</p><p class="eq">= {tt} + {a}{tm} + 2{tm} − 2{a}{tm}</p><p class="fx">EAT = {tt} + (2 − {a}){tm}</p></li></ol>
<p>Interpretation: every reference needs the lookup and one data access. The share 1 − {a} needs one more access, which gives 1 + (1 − {a}) = 2 − {a} accesses on average.</p>
${ANS('Why is a TLB miss slightly slower than having no TLB at all?', '<p>Both need two main-memory accesses, but a miss also needs the unsuccessful TLB lookup: {tt} + 2{tm} instead of 2{tm}, here 21 ns instead of 20 ns.</p>')}
${ANS('Why is (T<sub>hit</sub> + T<sub>miss</sub>) / 2 not the average time?', '<p>It would be correct only if hits and misses occurred equally often, {a} = 0.5. In general each time must count as often as it occurs.</p>')}
${ANS('When is a system with a TLB faster than one without?', '<p>Without a TLB each reference takes 2{tm}. The EAT is smaller if {tt} + (2 − {a}){tm} &lt; 2{tm}, that is, if {tt} &lt; {a}{tm}: the lookup must cost less than the time it saves on average.</p>')}`),
's12.1': HX(`<h3>Worked examples (fixed values)</h3>
<h4>From the slides: {tm} = 10 ns, TLB lookup time negligible</h4>
<div class="scroll"><table class="stack"><thead><tr><th>Hit ratio</th><th>Calculation</th><th>EAT</th><th>Slowdown compared with 10 ns</th></tr></thead><tbody><tr><td>80%</td><td class="mono">0.80 × 10 + 0.20 × 20</td><td><b>12 ns</b></td><td>20%</td></tr><tr><td>99%, more realistic</td><td class="mono">0.99 × 10 + 0.01 × 20</td><td><b>10.1 ns</b></td><td>1%</td></tr></tbody></table></div>
<h4>Guided TLB sequence 13, 14, 6, 15, 9, 6: {tm} = 10 ns, {tt} = 1 ns, 2 hits and 4 misses</h4>
<p class="eq">EAT = 2/6 × 11 + 4/6 × 21 = 106 / 6 = 17.67 ns</p>
<p class="note">The hit ratio of 33.33% is low because the TLB has only two entries and the sequence is very short.</p>
<p><b>Current simulation:</b> <span data-d="eat-live"></span></p>`)
});
