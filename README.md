# 數學建模班 · Mathematical Modeling

## [初三自學路線 · First project](https://skckenneth.github.io/modeling-class/core/start/)

用名牌、圓環、等候紀錄和天象館試做建模，然後在[陌生題實驗室](https://skckenneth.github.io/modeling-class/core/transfer/)自選方法，最後寫出有圖和來源的建議。可下載[雙語自修冊](public/foundation/junior-guide.pdf)及[歷屆題自測表](public/transfer/contest-record.txt)。自查紀錄只存本機，文字理由須自行覆核。

Follow the six steps from a first decision to a written recommendation. Practise with new briefs, record a method before comparing, and reproduce one row without seeing the answer. Self-checks are local records. They do not certify mastery or independent peer review.

After regenerating the foundation review PDFs, run `python scripts/review-pages.py` with Poppler installed. After editing the junior exercises, run `node scripts/junior-book.mjs`. To check the student flow, run `npm run build` and `npm run test:self-study` with Playwright Chromium installed or `CHROMIUM_PATH` set.

## 論文寫作 · Paper writing

在[三人建模工作室](https://skckenneth.github.io/modeling-class/core/team/)各自寫一份提案，交換三個檔案，先議定主指標再做試算。下載[三人雙語實作冊](public/transfer/team-workbook.pdf)練習用第二種算法核對。最後一頁有參考答案。

The team workshop compares three local proposal files. Its optional world clock activity uses browser time-zone rules. Scores describe time windows only. Run `node scripts/team-book.mjs` to regenerate the workbook and `node scripts/team-clock-check.mjs` to verify the exercises.

[第一次獨立解題](https://skckenneth.github.io/modeling-class/core/contest/)附[雙語實作冊](public/transfer/contest-workbook.pdf)。先選一份未看過的題目，核對資料和假設，再到[圖文編輯器](https://skckenneth.github.io/modeling-class/writing/solo/competition/?case=other#wr-paper-editor)整理全文，經[交接練習](https://skckenneth.github.io/modeling-class/writing/solo/competition/?case=other#wr-team)追蹤每次修訂。

The contest workshop uses simulated examples. Audit a fresh problem, compare forecasts and decisions, then export the illustrated manuscript and a separate check request. A self-check leaves human review pending. Run `node scripts/contest-book.mjs` to rebuild the workbook and `npm run test:contest` after the site build with Chromium available.

[課程指南及 58 課對照表 · Course guide and lesson map](public/writing/course-guide.pdf) · [教材建置與驗收 · Build and checks](docs/writing.md)

由 C01 學寫第一句英文，C21–C24 合寫比賽論文。R01 可延伸賽題或另開研究，已有成果可由 R17 起稿。進入課程首頁的「論文寫作」，或從建模課直接開始。完整個人論文在第 13 章屬選修。

Visit Writing from the home page or any foundation lesson. Start with English sentences in C01 and work towards a complete team paper. R01 begins an original investigation. R17 opens the article writing sequence for students with existing results. The Chapter 13 solo paper is optional.

## [手寫講義 · Lecture notes](https://skckenneth.github.io/modeling-class/notes/)

共同基礎及五門選修共 401 節。每節可選繁中或英文的上堂留白版及課後版，亦可下載章冊和全科合訂本。鍵入課號或標題找課。上堂版保留無橫線的演算和繪圖空間。合訂本右上角的 TOC 可跳到書末目錄。

筆跡只存於本機瀏覽器。換機前在「檔案」匯出可編輯備份，在相同語言、版本和修訂的講義匯入。另可匯出手寫 PDF 供閱讀和列印。舊有程式草稿的備份不包含手寫資料。投影前先切回學生版。

The 401 lessons have separate Traditional Chinese and English classroom and review editions. Choose a lesson, chapter or full book. The same lesson page shares ink across volumes of the same edition. Use Files to back up editable ink before switching devices or clearing browser data. Annotated PDF exports are for reading and printing. Instructor PDFs open locally and are kept outside this repository.

The public inventory is in `public/notes-files/index.json`. The build checks 401 entry points and the file sizes and hashes of all 1,968 student PDFs. Run `npm run test:notes` after building to exercise the reader in Chromium. Set `CHROMIUM_PATH` if needed. After publishing, run `node scripts/verify-notes.mjs --live` to verify the deployed bytes and deep links. Only student PDF files and their public indexes belong under `public/notes-files/`.

[建模基礎 · Core](https://skckenneth.github.io/modeling-class/core/)　·　[五大選修 · Electives](https://skckenneth.github.io/modeling-class/#tracks)　·　[水缸案例 · Flushing](https://skckenneth.github.io/modeling-class/cases/flushing/)　·　[最優化 · Optimization](https://skckenneth.github.io/modeling-class/courses/optimization/)　·　[原有教材 · Library](https://skckenneth.github.io/modeling-class/library/)

由高中數學、第一行 Python 開始。每課的中英講解、投影和實驗室共用同一份資料。先自行分析，再分工參賽。學習紀錄按課節儲存在瀏覽器，可自行備份。無須登入，網站沒有收件功能。

Start from school mathematics and a first line of Python. Each lesson shares one source across the reader, projection and lab. Complete individual work before taking team roles. Drafts stay in the browser. Export a backup before changing devices. There are no accounts or submission service.

## 收錄範圍 · Scope

- 八個共同模組、27 講改編、八課自主先修、Rao 14 章配套導讀和附錄。另提供原有工坊、講義、案例和下載。
- Eight core modules, 27 redesigned units, eight prerequisites, a companion to 14 chapters and the appendices, plus the original archive.
- 五門選修平行開設。常微分方程、動力系統、數值方法及空間建模各設 13 章，含第 0 章先修。四科共 156 節、52 個共用章節實驗及 12 題研究專題。另設一個跨科互動案例。見[開課指南](docs/electives.md)。
- Each of the four new electives has an optional bridge and twelve main chapters. The five parallel tracks meet in a [shared flushing case and teaching guide](docs/electives.md). The existing Optimization routes and draft IDs remain in use.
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

Run `npm run test:electives` after building. The test uses a fresh Chromium context and a local preview by default. Set `PUBLIC_URL=https://skckenneth.github.io/modeling-class/` to check the deployed site. It checks all 156 new readers at two viewport sizes and runs six representative labs. Set `FULL=1` to exercise all 52 labs in the browser. The regular build separately runs all distinct default programs through Pyodide. The optional Lean 4 check `lean scripts/TwoRunRates.lean` covers only the two-run uniqueness argument in ODE 10.2.

## 增加教材 · Adding content

For the new electives, edit chapter records under `src/data/electives/`. The reading map in `readings.mjs` follows the eight specified editions. Keep the printed page and one-based PDF position distinct. Project briefs live in `projects.mjs`. The stage, entry, prerequisite, route and cross-course definitions live in `src/lib/electives.mjs`. Treat existing IDs such as `ode-02-3` as durable keys. The three lessons of each chapter share a starter program and store independent drafts. Output can include `xy x y label`, `xy x y dots:label` or `grid i j value`. The viewer supports 500 plotted points and a 40 × 40 grid. Keep raw course books, student work and instructor solutions out of the source tree.

1. Keep existing IDs stable. The public source data are in src/data. Keep one Chinese–English pair per paragraph. Use inline dollar signs for KaTeX. Each lesson contains its identifier, title, lead, steps, subsections, worked example, Python code, practice and hint. Use a numeric p on the first line and a bilingual explanation below it. Each output line beginning with xy and two numbers supplies a plotted point.
2. Register a new collection, its unique route prefix, chapter navigation and related lessons in src/lib/course.mjs. Route lists can reorder existing IDs without changing their canonical URLs or the mc:v1 storage keys. The reader, presentation and lab share src/pages/[...route].astro. Keep new book indexes separate from rao-index.json. Maintain page and edition metadata independently for every book.
3. Preserve chapter colours in src/data/colors.json. Entries 3, 7, 10, 12 and 14 recombine selected swatches from the academic plotting palettes. The text colour darkens the lead swatch. Compare the same data on a common scale and label it directly.
4. Keep solution sets, instructor code for independent practice, student work and source textbook files outside this repository and all deployment jobs. Existing public classroom guides and guided reference notebooks are catalogued in the archive manifest. Check new content before the first commit. Rebuild, preview, test both languages and publish through main.
5. For recovery, redeploy a previously tested workflow revision or revert only the failed changes in a new commit. Preserve local storage IDs and exported JSON. Switch hub URLs after live archive hashes and direct lesson tests succeed.

## 課堂使用 · In class

講義修訂 3 的 401 節均設有圖解。從閱讀器課節目錄按「圖解」，學生可在上堂版補畫，再用課後版對照。例子可見 [10.5 圖解](https://skckenneth.github.io/modeling-class/notes/?id=core-10.5&page=3)。舊版筆跡分開保存，可在「檔案」取回備份。講義及其手寫匯出檔保留淡色作者水印。

Revision 3 includes an illustrated activity in every one of the 401 lessons. Choose Figure in the reader, complete the sketch in class and compare it with the study edition. The figure map uses lesson-relative pages shared by both languages and all editions. Earlier ink stays in its original revision and can be exported through Files. A light author watermark is part of each page, including in annotated exports.

Projection uses horizontal arrows. Students may predict before revealing the next step. Lab code runs only on request in a worker. Stop a long run, inspect changes before rerunning imported work, and use the JSON download to move between devices. The Python and notebook downloads contain the current source. The notebook has no saved outputs. Retain a separate record of your results. Use only trusted code and avoid entering personal information on shared machines.
