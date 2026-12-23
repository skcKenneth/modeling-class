# 論文寫作課程 · Writing course

## 用法 · Using the course

先閱讀[課程指南](../public/writing/course-guide.pdf)。課程首頁搜尋「9.5」，選 C15。先寫一段英文，保留初稿，記下同伴意見，再另寫修訂稿與理由。要交給隊友時，在修訂稿選取段落，填上圖表出處和適用條件，核對預覽後複製或下載 TXT。每個稿件都可另存私人 JSON 備份。

Search for 9.5 in Writing and open C15. Keep your first draft and feedback, then write a separate revision. Select a passage in the revision and add the source and conditions. Review the handoff before sharing the TXT file. Save a separate private JSON backup for each version.

- 學生資料只存於目前的瀏覽器和網站來源。換機、換瀏覽器、切換預覽網址或清除資料前，請先備份。匯入時要回到相同寫作單元，預覽後會另開副本。
- Browser storage belongs to a single origin. Export before changing browsers, devices or preview addresses, or clearing site data. Restore in the same writing unit. The preview opens as a separate copy when confirmed.
- 自測、等待互評和已互評分開記錄。使用團隊自選的 Word 或 Overleaf 文件合稿。R24 分別記錄研究完成、導師建議與實際投稿狀態。
- Self-check, pending feedback and peer review are separate. Combine sections in your own team document. R24 records completion, mentor advice and external submission separately. The site never sends papers or comments.

## Local preview

Use Node 24, run the project build from the repository root and keep the preview address stable if you plan to resume coursework. The content is static. A local HTTP server is needed for the interactive pages and shared storage.

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4638
```

Open [Writing](http://127.0.0.1:4638/modeling-class/writing/) or [the 9.5 bridge](http://127.0.0.1:4638/modeling-class/core/unit/9.5/#writing).

## Editing and release checks

- `src/data/writing/competition.json` and `research.json` contain the original teaching examples. Pair ordering is Traditional Chinese, then English. The draft, revision and model are deliberately in English. `context.json` adds each reader and the preparation needed.
- `chapters.json` lists 12 chapters. `links.json` maps the 58 existing lesson IDs to writing tasks. The first code is the primary activity. Keep IDs stable to preserve learner work. `readings.json` records the reading locations, team identifiers, article links and official award records.
- Use the two books as reading references. Neither book is distributed. Teaching examples and synthetic QA drafts are separate from the published evidence. Check new external readings against their originals before editing the cited teaching points.
- Writing records use the `mc:writing:v1:` namespace, scoped by unit, case and copy. The entry point controls navigation. The existing `mc:v1:` lab records remain independent.
- Build the chapter documents using Python, XeLaTeX and pdftotext. For editable templates also install python-docx, xlsxwriter and lxml. The ZIP files contain TeX sources. Use XeLaTeX with a Traditional Chinese font. The Overleaf starter files use `main.tex`. Inspect each rendered file after changing source text.

```sh
node scripts/writing/audit.mjs --source-only
python scripts/writing/packs.py --jobs 4
python scripts/writing/guide.py
python scripts/writing/templates.py
python scripts/writing/kit.py ../Writing-course.zip
npm run build
npm run test:writing
python scripts/check-handouts.py
python scripts/check-notebook-bundle.py
```

To rebuild one chapter, pass its code to the pack generator, for example `python scripts/writing/packs.py C4`. Regenerate the guide after changing lesson titles, aims or the foundation links. Run `python scripts/writing/refresh-notebooks.py` after regenerating the 13.2 and 13.3 student notebooks. Check all four handwriting editions when changing the requirements for Chapter 13.

The regular build checks the generated HTML against the bilingual lesson data, the course links, the chapter content hashes, package signatures and page counts. The weekly workflow runs the writing suite with synthetic records. For a separate live check, set `PUBLIC_URL` to `https://skckenneth.github.io/modeling-class/` and run `node scripts/writing/browser.mjs`. Set `EXPECTED_REVISION` to the full deployed commit ID to catch stale deployments. The suite holds the script response open for one visit to check that students can only edit after their saved case loads. Set `CHROMIUM_PATH` for a locally installed Chromium executable and `ARTIFACTS` for optional screenshots. All tests run without uploading drafts. External sites and cloud LaTeX compilation require separate verification.
