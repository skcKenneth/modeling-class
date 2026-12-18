# 舊版教材遷移 · Modelling archive

[主站公開底本 · Original hub release](https://github.com/skcKenneth/skcKenneth.github.io/tree/45597c2c4d3031a8ccf720654b3d526905652af5/public/) · [檔案與轉向 · Inventory](migration-manifest.json) · [本機驗收 · Local QA](migration-qa.json)

## 可保留的連結 · Stable addresses

- 中英文主站的首頁卡片、選單及兩個舊工坊總入口均直達[建模班](https://skckenneth.github.io/modeling-class/)。其餘 90 條教材網址及工坊目錄內的指定段落保留原來的對應頁面。公開課堂參數按主站白名單傳送。
- The hub cards, navigation and two former workshop landing pages open the new bilingual course. The other 90 addresses and named sections of the original workshop index preserve their archive destinations. The hub forwards allowlisted classroom parameters.
- 課程公開目錄以 `src/data/legacy.json` 列出 11 個雙語入口。舊有混合槽公開教案及工坊的示範程式屬原版教學內容。獨立練習詳解、私人筆記及原書均不在移植範圍。
- The eleven bilingual entries include the published mixing-tank teaching guide and six guided workshops with reference implementations. The archive excludes private notes, new independent exercise solutions and the source textbook.

原站的 139 條直接下載連結繼續保留。靜態 HTML 轉址會令依賴 PDF、ZIP 或程式檔的讀取器失效。新站複本僅更新三份索引的網址或校驗值，其餘 136 份下載逐位元組相同。主站本機建置由 42,948,186 降至 38,635,942 bytes，扣除 `release.json`，節省 4,312,244 bytes。這是建置檔案大小差異，Git 歷史仍保留。

The hub keeps all 139 direct download paths to support applications expecting a file response. The new copies change two URL indexes and one integrity manifest. All other downloads are byte-identical. The measured saving is 4,312,244 bytes in built hub files excluding `release.json`. Git history remains intact.

## 三批教材 · Three library batches

| 教材 · Material | 單元 · Units | 兩語頁 · Pages | 單元 PDF · Unit PDFs |
|---|---:|---:|---:|
| 建模講座 · Lectures | 12 | 24 | 36 |
| 數學補充 · Supplements | 10 | 20 | 30 |
| 論文寫作 · Writing | 5 | 10 | 15 |

每課兩語頁均連到英文講義、繁中講義及英文投影片。驗收核對 81 個單元 PDF 的檔案標記、SHA-256 和雙語連結。另有 3 本合集。這些檢查沒有逐頁校對舊 PDF 的內文。

Each pair links to English and Traditional Chinese notes plus English slides. Checks covered PDF signatures, SHA-256 and bilingual links for all 81 unit PDFs. Three collections bring the total to 84. These are file integrity checks. The document contents have not undergone a new page-by-page editorial review.

## 本機重驗 · Local verification

在教材站根目錄執行。主站隔離副本須已建置，並具有上方來源 commit。更新 Git 歷史或回復時均勿更動學生瀏覽器的儲存空間。下列最後一行會用獨立 Chromium 測試環境，透過既有 CDN 載入 Pyodide、NumPy、SciPy 和 Matplotlib，執行六個公開參考例子。

From the course root, point `--hub` at the built hub clone with the pinned revision available. Set `CHROMIUM_PATH` if Playwright cannot find its browser. The last command uses synthetic drafts in an isolated Chromium context and downloads the original scientific runtime from its pinned CDN. No production learner data is required.

```powershell
python scripts/legacy-check.py --tree dist --hub ../modeling-class-ops/blog/dist
$env:CHECK_DRAFTS = '1'
node scripts/legacy-browser.mjs ../modeling-class-ops/blog/dist dist
```

不設定 `CHECK_DRAFTS` 可只測兩種螢幕寬度的轉向和編輯器。若設 `WORKSHOP_OFFLINE=1`，則附加測試只驗證草稿、匯入及還原，略過 Python。完整本機驗收涵蓋兩種寬度各 92 次轉向、六個工坊的草稿保存、備份、還原及參考程式運行。29 個檢查結果與原基準一致，39 個指標按 `|新值−原值|/max(1,|原值|)` 計算最大偏差約 2.68×10⁻⁸。

Omit `CHECK_DRAFTS` to run just the two viewport sweeps. With draft checks enabled, `WORKSHOP_OFFLINE=1` skips Python execution. The complete local run covered 184 redirects, six independent draft round trips and six reference runs. All 29 check outcomes matched the original baselines. The largest scaled difference across 39 metrics was approximately 2.68×10⁻⁸.

## 上線及回復 · Cutover and rollback

1. 先發佈並核對教材站。Publish the course first and check all 330 archive files against the inventory.
   ```powershell
   python scripts/legacy-check.py --tree dist --live
   ```
2. 新站通過後才切換主站。在隔離主站確認遠端更新可快轉。執行 `pnpm install --frozen-lockfile`、`pnpm audit --audit-level low`、`node scripts/validate-resources.mjs`、`pnpm run build`，核對後由受權維護人員發佈。Publish the reviewed hub revision only after the course passes. Check that the remote can fast-forward, run the hub gates above, and verify the deployed revision in its `release.json`.
3. 主站上線後回到教材站目錄核對兩語入口、全部舊頁、活動及部分直接下載。From the course directory check the live hub, both languages, all redirects and sample downloads.
   ```powershell
   python scripts/legacy-check.py --live-hub
   ```
4. 如需回復，先在最新主站建立回復提交，撤銷遷移改動並保留其他更新，再核對原有雙語頁、下載和工坊。確認主站可用後才處理教材站。For rollback, revert the migration on top of the current hub while preserving other updates. Verify the original pages, direct files and workshops before changing the course deployment. Keep the origin and local database names unchanged.

要重建歷史快照，先用乾淨分支或另一工作目錄執行以下命令並審閱差異。此命令重寫封存目錄、資源及目錄清單。To reproduce the historical snapshot in a clean working copy, regenerate and review the diff. This rewrites archive assets and indexes only.

```powershell
python scripts/legacy-import.py ../modeling-class-ops/blog
python scripts/legacy-check.py
```
