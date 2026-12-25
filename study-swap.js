/* Study text on swapping (slides 39 to 45). */
Object.assign(TEXT, {
's13.0': `<h3>Definition and terms</h3>
<p>Example in this section: 400 MB of RAM, of which the operating system uses 100 MB. P1, P2, P3 and P4 need 100 MB each, together with the operating system 500 MB while all four processes exist. This example is separate from the 32-byte paging example.</p>
<p><b>Swapping</b> moves a process temporarily out of memory to a backing store and later brings it back into memory for continued execution. The total memory of all processes can therefore exceed the physical memory.</p>
<div class="defs"><div><b>Swap out</b>Copies the memory image of a process from RAM to the backing store and releases its memory.</div><div><b>Swap in</b>Copies the image back into RAM. The process can then continue from its saved state.</div><div><b>Backing store</b>A fast disk, large enough for copies of the memory images of all users. It must provide direct access to these images.</div><div><b>Ready queue</b>The system maintains a ready queue of processes that are ready to run and whose memory images are on the disk or in memory.</div><div><b>Roll out, roll in</b>Variant for priority-based scheduling: a process with lower priority is swapped out so that a process with higher priority can be loaded and executed.</div></div>
${ANS('Can a process be executed while its memory is only in the backing store?', '<p>No. Main memory and registers are the only storage that the CPU can access directly. The required memory must first be restored.</p>')}`,
's13.1': `<h3>Swapping and context switching</h3>
<div class="scroll"><table class="stack"><thead><tr><th></th><th>Context switch</th><th>Swapping</th></tr></thead><tbody><tr><td>What changes</td><td>The process that executes on the CPU</td><td>The location of a memory image: RAM or backing store</td></tr><tr><td>Disk transfer</td><td>Not required</td><td>Required</td></tr><tr><td>When</td><td>Whenever the CPU changes to another process</td><td>When physical memory is not sufficient</td></tr></tbody></table></div>
<div class="concl"><p>A context switch does not necessarily involve swapping. In this example, a non-resident process must be swapped in before it can run.</p></div>`,
's13.2': `<h3>Must a process return to the same physical addresses?</h3>
<p>This depends on the address-binding method.</p>
<div class="scroll"><table class="stack"><thead><tr><th>Binding</th><th>The program contains</th><th>New location possible?</th></tr></thead><tbody><tr><td>Compile time or load time</td><td>Physical addresses that are already fixed</td><td>Generally not. The original location is needed, unless the process is relocated again.</td></tr><tr><td>Execution time</td><td>Logical addresses</td><td>Yes. Only the relocation register or the page table changes.</td></tr></tbody></table></div>
<p><b>Relocation register.</b> P2 uses logical address 30 MB. It first starts at 200 MB and later at 300 MB.</p>
<p class="eq">before: 30 + 200 = 230 MB</p><p class="eq">after: 30 + 300 = 330 MB</p>
<p><b>Paging.</b> With a page size of 4 MB in this example, page 0 was in frame 200 / 4 = 50 and is now in frame 300 / 4 = 75. The operating system updates the page-table entries of P2. A cached translation 0 → 50 in the TLB is stale and must be invalidated, because frame 50 now belongs to P4.</p>
<p>Pending I/O to or from the memory of the process must be considered as well. See the last page of this section.</p>
${ANS('A program with compile-time binding uses physical address 230 MB and is loaded at 300 MB. What goes wrong?', '<p>The address still leads to 230 MB, which now belongs to another process. P2 would use wrong data, or the access would be prevented by memory protection.</p>')}`,
's13.3': `<h3>When is swapping active?</h3>
<p>Modified versions of swapping are found on many systems, for example UNIX, Linux and Windows. In the policy described in the slides:</p>
<ul><li>In this simplified model, swapping starts out disabled.</li><li>It is started if more than a threshold amount of memory is allocated.</li><li>It is disabled again once memory demand falls below the threshold.</li></ul>
<p class="note">The threshold of 80% in the simulation is an illustrative value. Actual operating systems use different and more detailed policies.</p>`,
's13.4': `<h3>Transfer time</h3>
<p>The major part of the swap time is transfer time. For a fixed transfer rate it is directly proportional to the amount of memory swapped. Model: the transfers take place one after the other; disk latency and system overhead are neglected.</p>
<ol><li>A disk transfers 50 MB in 1 second, so after 2 seconds it has transferred 100 MB.<p class="fx">transfer time = amount of data / transfer rate</p></li><li>Swap out P2.<p class="eq">100 MB / 50 MB/s = 2 s = 2,000 ms</p></li><li>Swap in P4, which has the same size.<p class="eq">100 MB / 50 MB/s = 2 s = 2,000 ms</p></li><li>Add both transfers.<p class="eq">2,000 ms + 2,000 ms = 4,000 ms = 4 s</p></li></ol>
<p>For different sizes (the calculator is an independent example, not limited to 400 MB of RAM):</p><p class="fx">total swapping time = size out / transfer rate + size in / transfer rate</p>
<p>The 4 seconds are the <b>swapping component</b> of the context switch in this example. If the next process is already in RAM, no transfer is needed. If swapping is needed, it can dominate the context-switch time.</p>
${ANS('What happens if the size of both processes doubles? What happens if the transfer rate doubles?', '<p>Twice the data needs twice the time: 400 / 50 = 8 s. Twice the rate halves the time: 200 / 100 = 2 s.</p>')}`,
's13.5': `<h3>Reducing the amount of data</h3>
<p>The time becomes shorter if less memory is swapped. The operating system must know how much memory is really being used. If P2 and P4 use only 40 MB each:</p><p class="eq">40 / 50 + 40 / 50 = 0.8 + 0.8 = 1.6 s instead of 4 s</p>
<p>The slides mention two system calls with which a process informs the operating system about its memory use: <span class="mono">request_memory()</span> and <span class="mono">release_memory()</span>.</p>
<p class="note">These names are conceptual examples from the textbook. They are not system calls that exist under these names in every operating system.</p>`,
's13.6': `<h3>Pending I/O and double buffering</h3>
<p>An I/O device may write directly into the physical memory of a process. If the process is swapped out before the operation is complete, and the memory is given to another process, the data arrives in the wrong process. This is an unsafe hypothetical case; operating systems must prevent it.</p>
<div class="defs"><div><b>Solution 1: do not swap</b>The affected memory is not moved or reused until the I/O operation is complete.</div><div><b>Solution 2: double buffering</b>I/O always uses a buffer in kernel space. The data is copied between the kernel buffer and the process when the process is in memory. The additional copy is overhead.</div></div>
${ANS('Why does double buffering make swapping safe?', '<p>The device uses only kernel memory. The memory of the process is not involved in the I/O operation and can be moved or reused.</p>')}`,
's13.7': `<h3>Traditional swapping and swapping with paging</h3>
<p>Traditional swapping of whole processes is uncommon in modern general-purpose operating systems. Modified versions are common: they can move individual pages under memory pressure. The exact policy varies by system.</p>
<div class="scroll"><table class="stack"><thead><tr><th>P2 with 100 MB, pages of 4 KB, 50 MB/s</th><th>Whole process</th><th>Selected pages</th></tr></thead><tbody><tr><td>Data transferred</td><td>100 MB</td><td>10 MB</td></tr><tr><td>Pages (256 per MB)</td><td>25,600</td><td>2,560</td></tr><tr><td>Transfer time</td><td>2 s</td><td>0.2 s</td></tr><tr><td>Remains in RAM</td><td>Nothing</td><td>90 MB</td></tr></tbody></table></div>
<p class="eq">pages per MB = 1,024 KB / (4 KB per page) = 256 pages per MB</p>
<p class="note">Units in this section: 1 MB = 1,024 KB and 1 s = 1,000 ms.</p>
<div class="defs"><div><b>Page out</b>Moves a page from RAM to the backing store.</div><div><b>Page in</b>Moves a page from the backing store to RAM.</div></div>
<p><b>Paging</b> divides memory into pages and frames; all pages may be in RAM. <b>Swapping</b> moves data between RAM and the backing store. Swapping with paging combines both. Which pages are moved, and when, is the subject of the next chapter.</p>`,
's13.8': `<h3>Swapping on mobile systems</h3>
<p>The slides describe swapping as typically not supported on mobile systems, because their storage is flash memory:</p><ul><li>a small amount of space,</li><li>a limited number of write cycles,</li><li>poor throughput between flash memory and CPU.</li></ul>
<div class="scroll"><table class="stack"><thead><tr><th>Textbook example</th><th>What happens if free memory is low</th></tr></thead><tbody><tr><td>iOS</td><td>Asks apps to release allocated memory voluntarily. Read-only data is discarded and reloaded from flash if needed. Apps that do not free enough memory can be terminated.</td></tr><tr><td>Android</td><td>Android may terminate background processes under memory pressure. Apps can save UI state through lifecycle mechanisms and restore it when recreated. Devices may use compressed RAM (zRAM) for swap.</td></tr></tbody></table></div>
<p>Both operating systems support paging.</p>
<p class="note">These are examples from the time of the textbook. Current mobile systems may use memory compression, compressed RAM or storage-backed swapping, so it would be wrong to conclude that no mobile system swaps.</p>`
});
