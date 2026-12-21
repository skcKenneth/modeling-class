# 五大建模選修 · Teaching the five electives

[五大選修目錄 · Directory](https://skckenneth.github.io/modeling-class/#tracks)　·　[共用案例 · Flushing](https://skckenneth.github.io/modeling-class/cases/flushing/)　·　[作品集 · Portfolio](https://skckenneth.github.io/modeling-class/core/unit/15.3/)

學生可帶着一條問題直接選科。每門新課設第 0 章自主先修、第 1–3 章高中入門、第 4–8 章本科應用及第 9–12 章研究型建模。選讀一章時，在同一章內依次試建模、推導、實驗。需要補讀時才展開「先修與原書對照」。最優化保留既有 Rao 第四版導讀。

Choose a course by the question a student wants to answer. In each new course, Chapter 0 is an optional bridge. Chapters 1–3, 4–8 and 9–12 cover school-level foundations, undergraduate applications and research modeling. Each chapter develops a model, a derivation and a computational experiment. Optimization retains the existing Rao companion.

## 第一課可以怎樣開始 · First lesson options

| 出發點 · Foundation | 直接試教 · Start here | 檢查學生能否解釋 · Evidence to ask for |
|---|---|---|
| 9.1–9.2 | [最優化 · Optimization](https://skckenneth.github.io/modeling-class/courses/optimization/0.8/) | 由圍欄長度寫出可行範圍。改變限制後哪些方案仍可行？ · Which garden dimensions remain feasible under a new constraint? |
| 10.3 | [常微分方程 · ODE 2.1](https://skckenneth.github.io/modeling-class/courses/differential-equations/ode-02-1/) | 指出排水帶走多少色素，核對單位和首次達標區間。 · Account for discharge and bracket the first threshold crossing. |
| 4.1 | [動力系統 · DS 1.1](https://skckenneth.github.io/modeling-class/courses/dynamical-systems/ds-01-1/) | 由三個初值作預測，再解釋固定點與收斂條件。 · Predict from three starts and state when they converge. |
| 6.3 | [數值方法 · NM 2.1](https://skckenneth.github.io/modeling-class/courses/numerical-methods/nm-02-1/) | 留起部分測點，分開報告端點附近與內部的誤差。 · Hold out readings and compare errors near the ends and inside. |
| 10.5 | [空間建模 · PDE 1.1](https://skckenneth.github.io/modeling-class/courses/spatial-modeling/pde-01-1/) | 在封閉槽畫出相鄰格的交換，檢查總量與局部濃度。 · Track transfers in a sealed tank and distinguish total mass from local concentration. |

## 用水缸串連五科 · One question across all five courses

1. **先獨立預測。** 從 [10.5 的兩室色素題](https://skckenneth.github.io/modeling-class/core/unit/10.5/) 進入[共用案例](https://skckenneth.github.io/modeling-class/cases/flushing/)。按「封閉」，先畫流向，再說明交換會否令總量下降。
   **Predict individually.** Seal the chambers and sketch the flows. Can exchange alone remove dye?
2. **只改步長。** 重設後保留 2.2 L/min，依次用 1、0.5、0.25、0.125 分鐘。記錄第 20 分鐘甲、乙、平均濃度及兩室是否同時達標。以未捨入值判斷，再跟解析解比較。
   **Change only the time step.** At 2.2 L/min, log both concentrations, their mean and the joint decision for each step. Compare with the exact solution before rounding.
3. **再改一項假設。** 各組分別處理流量、擾動、求解誤差、局部混合或成本。跨課例子有不同參數，重新列明體積、初值、流向、單位和時限。
   **Change one assumption.** Investigate flow, perturbations, solver error, local mixing or cost. Restate volumes, initial values, directions, units and the deadline before transferring any example.
4. **交換重跑。** 學生先保留預測和初稿，同伴獨立重跑並提出一項質疑。修訂時指出哪份證據改變或維持原有建議。
   **Swap and rerun.** Keep the first prediction and draft. Ask a peer to rerun the comparison and raise one objection. Explain the evidence behind the revised or retained recommendation.

## 作品集 · Portfolio

| 課程位置 · Stage | 最小提交內容 · Evidence |
|---|---|
| 共同基礎 12.3 | 原模型及一項改動，列出共同輸入與評量準則。 · A baseline and one change with the same inputs and criteria. |
| 共同基礎 13.1 | 一個獨立核對、一張誤差或敏感度圖、一個失效情境。 · An independent check, error or sensitivity plot and failure case. |
| 共同基礎 14.2 | 記錄同伴換手後能否重跑，分工前各自交預測。 · Individual predictions and a handover record. |
| 共同基礎 15.3 | 初稿、同伴意見、修訂稿和仍然未知的部分。 · First draft, peer feedback, revision and remaining uncertainty. |

每門新課的「研究專題」有三個選題。逐項核對問題、基準、對照和證據。模擬須標明設定，實測須附資料來源。負結果可用於界定方法的適用範圍。

Each new track has three projects. Check the question, baseline, comparison and evidence. Label simulations and identify sources for measurements. Negative results can establish limits of applicability.

## 課室操作與重開預覽 · Classroom controls and preview

- 投影可用左右鍵逐步顯示。實驗可改參數和程式，下載 Python、Notebook、Markdown 報告及 JSON 備份。Notebook 不含執行結果，重要數值請另記。
  Use the arrow keys to advance slides. Export the current Python or notebook, Markdown report and JSON backup. Record results separately because notebook outputs are empty.
- 每節獨立保存草稿。換裝置、瀏覽器、主機或連接埠前先匯出 JSON，在同一課匯入。使用共用電腦時勿輸入個人資料。
  Drafts are scoped to the lesson and browser origin. Export before changing devices, browsers, hosts or ports. Import into the same lesson. Avoid personal data on shared computers.
- 上方連結通往正式網站。若要在本機試教，可在專案根目錄執行下列指令，再開啟本機的 4392 連接埠及 /modeling-class/ 路徑。已有最新的 `dist` 可略過建置。用 Ctrl+C 關閉前景預覽。
  The links above open the published course. For a local preview, run the following commands in the repository root and open http://127.0.0.1:4392/modeling-class/. Skip the build if `dist` is current. Stop the foreground server with Ctrl+C.

~~~powershell
npm run build
npm run preview -- --host 127.0.0.1 --port 4392 --ignore-lock
~~~

伺服器只供本機試教。網站發布與學生資料收集均不屬於此操作。
The preview is local. It does not publish the course or collect submissions.
