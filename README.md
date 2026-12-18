# 數學建模班 · Mathematical Modeling

[建模基礎 · Core](https://skckenneth.github.io/modeling-class/core/)　·　[最優化 · Optimization](https://skckenneth.github.io/modeling-class/courses/optimization/)　·　[原有教材 · Library](https://skckenneth.github.io/modeling-class/library/)

由高中數學、第一行 Python 開始。每課的中英講解、投影和實驗室共用同一份資料。先自行分析，再分工參賽。學習紀錄按課節儲存在瀏覽器，可自行備份。無須登入，網站沒有收件功能。

Start from school mathematics and a first line of Python. Each lesson shares one source across the reader, projection and lab. Complete individual work before taking team roles. Drafts stay in the browser. Export a backup before changing devices. There are no accounts or submission service.

## 收錄範圍 · Scope

- 八個共同模組、27 講改編、八課自主先修、Rao 14 章配套導讀和附錄。另提供原有工坊、講義、案例和下載。
- Eight core modules, 27 redesigned units, eight prerequisites, a companion to 14 chapters and the appendices, plus the original archive.
- 章節編排參照 Singiresu S. Rao, *Engineering Optimization: Theory and Practice*, fourth edition, Wiley, 2009. The page map uses the supplied edition. The course uses original teaching examples. Consult your copy for full textbook treatment and its original exercises.
- [遷移清單及還原 · Archive and rollback](docs/migration.md)　·　[機讀目錄 · Release inventory](https://skckenneth.github.io/modeling-class/release.json)

## 本機建置 · Build

Use Node 24, npm and Python 3.11 or later. Run from the repository root.

~~~sh
npm ci
npm run build
python scripts/legacy-check.py --tree dist
npm run preview
~~~

The project path is /modeling-class/. A first build copies the pinned Pyodide distribution and downloads the NumPy wheel specified in the Pyodide lock file. Its SHA-256 is checked. The release test executes every default Python example in the same runtime and tests files, links, formula rendering, book coverage and original unit downloads. The GitHub Pages workflow publishes only dist. Node 24 uses the patched css-what version pinned in package.json for the SVG optimizer.

Use CHROMIUM_PATH to select a local headless Chromium binary and set FULL=1 to include the writing, extra mathematics, appendix and core checks. Run `node scripts/browser.mjs`. Set PUBLIC_URL to the published base ending in / for a live smoke test. See docs/migration.md for the archive. The simulated storage tests use synthetic records.

## 增加教材 · Adding content

1. Keep existing IDs stable. The public source data are in src/data. Keep one Chinese–English pair per paragraph. Use inline dollar signs for KaTeX. Each lesson contains its identifier, title, lead, steps, subsections, worked example, Python code, practice and hint. Use a numeric p on the first line and a bilingual explanation below it. Each output line beginning with xy and two numbers supplies a plotted point.
2. Register a new collection, its unique route prefix, chapter navigation and related lessons in src/lib/course.mjs. Route lists can reorder existing IDs without changing their canonical URLs or the mc:v1 storage keys. The reader, presentation and lab share src/pages/[...route].astro. Keep new book indexes separate from rao-index.json. Maintain page and edition metadata independently for every book.
3. Preserve chapter colours in src/data/colors.json. Entries 3, 7, 10, 12 and 14 recombine selected swatches from the academic plotting palettes. The text colour darkens the lead swatch. Compare the same data on a common scale and label it directly.
4. Keep solution sets, instructor code for independent practice, student work and source textbook files outside this repository and all deployment jobs. Existing public classroom guides and guided reference notebooks are catalogued in the archive manifest. Check new content before the first commit. Rebuild, preview, test both languages and publish through main.
5. For recovery, redeploy a previously tested workflow revision or revert only the failed changes in a new commit. Preserve local storage IDs and exported JSON. Switch hub URLs after live archive hashes and direct lesson tests succeed.

## 課堂使用 · In class

Projection uses horizontal arrows. Students may predict before revealing the next step. Lab code runs only on request in a worker. Stop a long run, inspect changes before rerunning imported work, and use the JSON download to move between devices. The Python and notebook downloads contain the current source. The notebook has no saved outputs. Retain a separate record of your results. Use only trusted code and avoid entering personal information on shared machines.
