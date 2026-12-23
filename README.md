# Paging and Address Translation

An interactive Operating Systems lesson by **Rania Shahwan · Birzeit University**.

Where does the byte at logical address 13 live in RAM? Follow it through a page table, move its page to a different frame and see which parts of the address change.

[Study](https://rania185.github.io/os-paging-simulator/#study-overview) · [Lecture](https://rania185.github.io/os-paging-simulator/#lecture-title) · [Practice](https://rania185.github.io/os-paging-simulator/#practice)

## Using the simulator

- **Lecture** includes 31 topics. Use the left and right arrows to step through a demonstration and the up and down arrows to change topics.
- **Study** includes 34 pages with worked examples, interactive diagrams and explanations.
- **Practice** includes 67 exercises and question types with feedback, hints and solutions.

Topics include frame allocation, binary translation, fragmentation, page tables, TLB replacement, effective access time, protection, shared pages and swapping. A laptop or tablet works best for the diagrams. Progress is stored locally in the browser when available.

## Running locally

Extract the files together and open `index.html`. For a local HTTP preview, run `python -m http.server 8000` in the extracted directory and visit [localhost](http://localhost:8000). No build step is required. Google Fonts are optional.

## GitHub Pages

Publish the repository root from the main branch in Settings → Pages. If you change the account or repository name, update the links above.

## Reference

Silberschatz, Galvin and Gagne, *Operating System Concepts*, 10th edition, Chapter 9, Main Memory. The running example adapts the frame allocation from slide 27.
