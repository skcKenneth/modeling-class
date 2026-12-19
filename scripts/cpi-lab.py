"""Build the output-free bilingual CPI notebook. No network or teacher materials are needed."""
from argparse import ArgumentParser
import json
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT.parent / 'modeling-class-ops' / 'foundation' / 'cpi-lab'
EXERCISE = 'J-02.07-Q02'
TARGET = ROOT / 'public' / 'foundation' / 'practice' / (EXERCISE + '.ipynb')
SKILLS = Path(os.environ.get('CODEX_HOME', Path.home() / '.codex')) / 'skills'
DSEC_2024 = 'https://www.dsec.gov.mo/getAttachment/509ccf43-58ac-4695-bd5b-ac122c397d82/C_IPC_FR_2024_M12.aspx#page=2'
DSEC_2020 = 'https://www.dsec.gov.mo/getAttachment/94c8bc31-4c5b-4460-8a94-b25cbef269a1/C_IPC_FR_2020_M12.aspx#page=4'

# DSEC Composite CPI, 2024 report p. 2. Last field is the source column for a folded comparison.
MONTHLY = [
    (1, 100.56, 1.01, -0.17), (2, 101.10, 1.46, 0.54), (3, 100.81, 1.09, -0.29),
    (4, 100.79, 0.92, -0.02), (5, 100.77, 0.77, -0.02), (6, 100.76, 0.64, -0.01),
    (7, 101.00, 0.82, 0.24), (8, 100.96, 0.74, -0.04), (9, 100.87, 0.59, -0.09),
    (10, 100.77, 0.33, -0.10), (11, 100.76, 0.30, -0.01), (12, 100.96, 0.23, 0.20),
]
# Annual inflation in percent, 2015–2018 from the 2020 report, 2019–2024 from the 2024 report.
ANNUAL = [4.56, 2.37, 1.23, 3.01, 2.75, 0.81, 0.03, 1.04, 0.94, 0.74]
WEIGHTS = [
    ('食物及非酒精飲品', 'Food and non-alcoholic beverages', 29.47),
    ('煙酒', 'Alcohol and tobacco', 0.77),
    ('衣履', 'Clothing and footwear', 1.91),
    ('住屋及燃料', 'Housing and fuels', 34.47),
    ('家居設備及服務', 'Household equipment and services', 3.43),
    ('醫療', 'Health', 4.39),
    ('運輸', 'Transport', 8.33),
    ('資訊及通訊', 'Information and communication', 3.54),
    ('康樂、體育及文化', 'Recreation, sport and culture', 3.04),
    ('教育', 'Education', 3.30),
    ('雜項商品及服務', 'Miscellaneous goods and services', 7.35),
]


def build():
    WORK.mkdir(exist_ok=True, parents=True)
    for name in ('IPYTHONDIR', 'MPLCONFIGDIR', 'JUPYTER_RUNTIME_DIR', 'JUPYTER_CONFIG_DIR'):
        cache = WORK / name.lower()
        cache.mkdir(exist_ok=True)
        os.environ[name] = str(cache)

    import nbformat as nb
    spec = json.loads((ROOT / 'src/data/colors.json').read_text(encoding='utf-8-sig'))[2]
    swatches = spec[2].split()
    palette = 'indigo_orange'
    assert spec[1] == '靛紫冰橙'
    # These defaults preserve the course palette on machines without the local style library.
    styles = [dict(color='#65588B', marker='o', linestyle='-'),
              dict(color='#C0895D', marker='s', linestyle='--')]
    helper = SKILLS / 'academic-plotting' / 'scripts'
    if (helper / 'publication_style.py').is_file():
        sys.path.insert(0, str(helper))
        import publication_style as style
        styles = [{**style.series_style(i, palette=palette),
                   'color': style._stroke_color('#'+swatches[2*i])} for i in range(2)]
    assert styles[0]['color'] == '#'+swatches[0]
    seed = WORK / 'tutorial.ipynb'
    scaffold = SKILLS / 'jupyter-notebook' / 'scripts' / 'new_notebook.py'
    if scaffold.is_file() and not seed.exists():
        subprocess.run([sys.executable, str(scaffold), '--kind', 'tutorial', '--title',
                        '物價比較 / Comparing prices', '--out', str(seed)], check=True)
    doc = nb.v4.new_notebook()
    if seed.is_file():
        doc.metadata.update(json.loads(seed.read_text(encoding='utf-8-sig'))['metadata'])
    doc.metadata.kernelspec = dict(name='python3', display_name='Python 3', language='python')
    doc.metadata.language_info = dict(name='python')
    doc.metadata.modeling = dict(unit='3.2', exercise=EXERCISE, kind='tutorial',
                                 palettes=[palette], swatches=swatches)

    def md(key, zh, en, heading=None):
        text = '\n\n'.join(item.strip() for item in (heading, zh, en) if item)
        doc.cells.append(nb.v4.new_markdown_cell(text, id=key))

    def code(key, source):
        compile(source.strip(), key, 'exec')
        doc.cells.append(nb.v4.new_code_cell(source.strip(), id=key))

    md('intro',
       '假如這個月的物價比上月低，又比去年同月高，兩句話能同時成立嗎？今次先用虛構的校園數據試算，再獨立分析澳門綜合消費物價指數（CPI）。只需懂百分數，毋須 Python 經驗。',
       'Can prices fall from last month and still be higher than a year ago? Practise with a fictional school example, then investigate Macao’s Composite Consumer Price Index (CPI). You only need percentages. No prior Python is required.',
       f"""<div style="border-left:6px solid #{swatches[0]};background:#{swatches[-1]};color:#24343d;padding:10px 16px"><strong>數學建模　/　MATHEMATICAL MODELING　 ·　3.2　 ·　{EXERCISE}</strong></div>

# 澳門物價變動，跟哪一期比？
### Macao prices · Which period are we comparing with?""")
    md('start',
       '先儲存自己的副本。用 Shift + Enter 從上到下執行。第 1–3 節是示範。第 4–6 節由你完成月度圖、年度重建和權重比較。雙擊程式格可編輯。改動輸入後，從該格向下重跑。遇到 NameError，請重新啟動核心並全部執行。',
       'Save your own copy first. Press Shift + Enter from the top. Sections 1–3 demonstrate the method. In sections 4–6 you make the monthly plots, reconstruct an annual series and compare weights. Double-click a cell to edit it. Rerun from any changed input downward. For a NameError, restart the kernel and run all cells.',
       '**Jupyter / Colab · Python 3 + Matplotlib · 資料已內置 / All data included**')
    md('predict',
       '假設學校小賣部每月追蹤同一籃子文具。去年 3 月的指數是 100，今年 2 月是 104，今年 3 月是 102。先猜今年 3 月相對上月和去年同月，各會升還是跌？在雙引號內寫預測。',
       'A school shop tracks the same stationery basket each month. Its index was 100 last March, 104 this February and 102 this March. Predict both March changes before calculating. Write inside the quotation marks.',
       '## 1　先選比較期 · Choose the reference period')
    code('prediction', '''# 每行等號左邊是名稱，右邊是你儲存的內容。 / Each name on the left stores the value on the right.
my_prediction = ""''')
    md('demo-inputs',
       '以下四個月都是自製數據。方括號把多個讀數排成清單。Python 由 0 開始編號，所以清單的第 3 個值寫成 `[2]`。今年 1 月的上一個月是去年 12 月，須另存一個數。',
       'These four months are synthetic. Square brackets collect readings into a list. Python counts from zero, so `[2]` selects the third reading. The month before January is last December, so keep one extra reading.')
    code('demo-data', '''# 虛構文具指數，按 1 至 4 月排列 / Fictional stationery indices, January to April
demo_months = [1, 2, 3, 4]
last_year = [98, 99, 100, 104]
last_december = 100
march = 102
this_year = [101, 104, march, 103]
print("3 月 / March", this_year[2])''')
    md('rate-rule',
       r'由舊值 $B$ 到新值 $A$，改變了 $A-B$ 點。每 100 個舊單位的變化是 $100(A-B)/B$，前提是 $B>0$。按月率（MoM）的 $B$ 是上一個月的指數，按年率（YoY）的 $B$ 是去年同月的指數。兩個百分率都以舊值做分母。',
       r'From old level $B$ to new level $A$ the change is $A-B$ points. The change per 100 old units is $100(A-B)/B$ for $B>0$. For month-on-month change (MoM), $B$ is the previous month. For year-on-year change (YoY), $B$ is the same month one year earlier. Both percentages divide by the earlier level.',
       '## 2　手算，再用程式驗算 · Calculate and check')
    md('function-guide',
       '先在紙上用 102、104、100 算兩次。`def` 把步驟命名，`return` 交回計算結果，`assert` 在條件不成立時停下來。除法寫成 `/`。保留縮排，讓 Python 知道哪幾行屬於函式。',
       'Try both calculations on paper using 102, 104 and 100. `def` names the procedure, `return` gives back the result and `assert` stops on a failed condition. Use `/` for division. Indentation groups the lines belonging to a function.')
    code('rate-function', '''def change_pct(new, old):
    assert old > 0
    return 100 * (new - old) / old

print("3 月按月 / March MoM (%)", round(change_pct(march, this_year[1]), 2))
print("3 月按年 / March YoY (%)", round(change_pct(march, last_year[2]), 2))''')
    md('hand-check',
       r'原設定下，3 月相對 2 月是 $100(102-104)/104\approx-1.92\%$，相對去年 3 月是 $100(102-100)/100=2\%$。跌了 2 個指數點，按月跌幅卻稍小於 2%。只在顯示時四捨五入。',
       r'With the defaults, March versus February is $100(102-104)/104\approx-1.92\%$. Compared with last March it is $100(102-100)/100=2\%$. A fall of two index points gives a monthly decrease slightly smaller than 2%. Round only for display.')
    md('loop-guide',
       '`range(4)` 依次給出 0、1、2、3。每次用 `i` 選同一月份。`append` 把結果加到清單末端。先算百分率，再用「舊值 × 變動倍數」還原新值。`isclose` 容許電腦小數運算的微小誤差。',
       '`range(4)` produces 0, 1, 2, 3. Use `i` to select the same month each time. `append` adds a result to a list. Check each rate by recovering the new reading from the old one times its growth factor. `isclose` allows tiny floating-point differences.')
    code('demo-loop', '''from math import isclose

demo_mom = []
demo_yoy = []
for i in range(4):
    new = this_year[i]
    if i == 0:  # 1 月要回到去年 12 月 / January looks back to December
        previous = last_december
    else:
        previous = this_year[i - 1]
    m = change_pct(new, previous)
    y = change_pct(new, last_year[i])
    demo_mom.append(m)
    demo_yoy.append(y)
    assert isclose(previous * (1 + m / 100), new)
    assert isclose(last_year[i] * (1 + y / 100), new)

print("月份 / Month | 指數 / Index | 按月 / MoM (%) | 按年 / YoY (%)")
for i in range(4):
    print(demo_months[i], this_year[i], round(demo_mom[i], 2), round(demo_yoy[i], 2))''')
    md('chart-guide',
       '`plt.subplots(2, 1)` 建立上下兩格。`plot` 的前兩項依次是橫軸和縱軸。上圖讀指數點，下圖讀百分率。虛線方點和實線圓點可在黑白列印時分辨。水平零線用來判斷升跌。',
       '`plt.subplots(2, 1)` creates two stacked panels. The first two inputs of `plot` are horizontal and vertical values. The upper panel shows index points and the lower one shows percentages. Dashed squares and solid circles distinguish the series in grayscale. Use the horizontal zero line to judge direction.',
       '## 3　把指數與變動率分開畫 · Plot levels and rates separately')
    code('chart-style', f'''# 第 3 章配色及線型 / Chapter 3 palette and line styles
import matplotlib.pyplot as plt
styles = {styles!r}

def series(i):
    return styles[i].copy()''')
    code('demo-plot', '''# 只畫虛構例題 / Plot only the fictional example
with plt.rc_context({"font.size": 10, "figure.dpi": 125, "lines.linewidth": 1.9,
                     "axes.spines.top": False, "axes.spines.right": False}):
    fig, (top, bottom) = plt.subplots(2, 1, figsize=(7.1, 5.0), layout="constrained")
    top.plot(demo_months, this_year, **series(0))
    top.set(title="School stationery basket  /  Fictional example", ylabel="Index (points)")
    bottom.axhline(0, color="#45545C", linewidth=0.9)
    bottom.plot(demo_months, demo_mom, label="Month on month", **series(1))
    bottom.plot(demo_months, demo_yoy, label="Year on year", **series(0))
    bottom.set(xlabel="Month", ylabel="Change (%)")
    bottom.legend(frameon=False, ncol=2, loc="lower center", bbox_to_anchor=(0.5, 1.01))
    for axis in (top, bottom):
        axis.set_xticks(demo_months, ["Jan", "Feb", "Mar", "Apr"])
        axis.grid(axis="y", alpha=0.22)
        axis.set_axisbelow(True)
    plt.show()
    plt.close(fig)''')
    md('challenge',
       '按原設定，3 月兩種變動率的符號相反。把輸入格的 `march` 改成 105 再重跑。先預測 3 月和 4 月各有哪些比較會改變，再用下圖核對。完成後將數值改回 102。',
       'With the defaults the two March rates have opposite signs. Change `march` in the input cell to 105 and rerun. Predict which comparisons for March and April will change, then check the lower panel. Restore 102 afterwards.')
    code('challenge-work', '''# 哪一個分母改變了？ / Which denominator changed?
my_observation = ""''')

    md('monthly-task',
       '由這裏開始使用澳門統計暨普查局（DSEC）資料。月度綜合 CPI 的基期是 2023 年 7 月至 2024 年 6 月，該段的平均指數定為 100。下格每列依次為月份、指數點、官方按年率（%）。`for m, level, yoy in monthly` 可依次取出三欄。`len` 數列數。',
       'From here on, use Macao Statistics and Census Service (DSEC) data. The monthly Composite CPI uses July 2023 through June 2024 as its base period, with an average index of 100. Each row below contains month, index points and official YoY change (%). `for m, level, yoy in monthly` unpacks the three fields. `len` counts rows.',
       '## 4　澳門 2024 年逐月比較 · Macao by month　P01')
    rows = '\n'.join(f'    ({m:2d}, {index:.2f}, {yoy:.2f}),' for m,index,yoy,_ in MONTHLY)
    code('monthly-data', f'''# DSEC 2024 第 2 頁 / DSEC 2024, p. 2
# 月、綜合指數、按年率 (%) / Month, Composite CPI, YoY (%)
monthly = [
{rows}
]
january_mom_pct = {MONTHLY[0][-1]:.2f}
assert len(monthly) == 12
months = []
levels = []
yoy_pct = []
for m, level, yoy in monthly:
    months.append(m)
    levels.append(level)
    yoy_pct.append(yoy)
assert months == list(range(1, 13))''')
    md('monthly-action',
       '① 先在紙上計算 2 月的按月率。用上一節的函式及迴圈，再算 2 月至 12 月。表內欠去年 12 月，故 1 月已給官方按月率。你的清單已有第一項，後面請逐個加。找出哪些按年率可以單靠本表的指數重算，解釋需要哪些基準月份。',
       '① Calculate February MoM on paper. Adapt the function and loop above for February through December. Last December is absent, so January’s published MoM is provided. Your list already contains that first entry. Append your other rates. Determine which YoY rates you can recompute from the index column alone and explain which comparison months are required.')
    code('monthly-work', '''my_mom_pct = [january_mom_pct]
# 由清單第 2 個值開始寫迴圈 / Start your loop at the second entry
# 在此計算及自行核對 / Calculate and check here

my_reference_months = ""''')
    md('monthly-chart-task',
       '② 用兩個圖格展示指數、按月率和按年率，註明資料來源、月份、基期及單位。你可複製文具例題的繪圖格，再自行更改清單、刻度、圖題和圖例。選兩個月份，分別說明指數水平與變動率能告訴讀者甚麼。',
       '② Draw two panels showing the index, MoM and YoY. Identify the source, months, base period and units. You may copy the stationery plotting cell, then edit the lists, ticks, title and legend. Choose two months and explain what the level and the rates tell a reader.')
    code('monthly-chart-work', '''# 畫你自己的圖，記得顯示及關閉 / Make your own plot, then show and close it

my_month_comparison = ""''')
    md('audit-instructions',
       '③ 先保留自己的結果，再展開原表。把手算和程式結果逐月與公佈數字比較。用百分點說明一處差異，想想指數只顯示至小數點後兩位會造成甚麼影響。若閱讀器不支援摺疊，請完成計算後才閱讀下一格。',
       '③ Keep your first results before opening the source table. Compare hand and program values with the published rates by month. Discuss one discrepancy in percentage points and the effect of index levels printed to two decimals. If the viewer cannot collapse the table, read the next cell only after your own calculations.')
    table = '\n'.join(f'<tr><td>{m}</td><td>{level:.2f}</td><td>{yy:.2f}</td><td>{mm:.2f}</td></tr>'
                      for m,level,yy,mm in MONTHLY)
    source_table = f"""<details>
<summary>完成 P01 計算後才展開 · DSEC 原表覆核 / Open after computing P01 · DSEC source data</summary>
<p>統計暨普查局，2024 年全年及 12 月，第 2 頁綜合指數表節錄 · DSEC, 2024 annual and December report, p. 2, selected Composite CPI columns</p>
<table>
<thead><tr><th>月 / Month</th><th>指數 / CPI</th><th>按年 / YoY (%)</th><th>按月 / MoM (%)</th></tr></thead>
<tbody>
{table}
</tbody>
</table>
</details>"""
    doc.cells.append(nb.v4.new_markdown_cell(source_table, id='monthly-source-table'))
    code('monthly-check-work', '''# 記錄一個比較月份、誤差單位與可能原因 / State a month, discrepancy unit and possible reason
my_rounding_check = ""''')
    md('annual-task',
       '全年通脹率比較相鄰兩年的全年平均指數。按年率則可以只比較某月與去年同月。下列十個百分率來自兩份 DSEC 報告。2014 年是重建起點，沒有把它當作第十一個通脹率。',
       'Annual inflation compares the annual average index with the previous annual average. A monthly YoY rate compares a single month with its counterpart one year earlier. The ten percentages below come from two DSEC reports. The year 2014 is the starting point for reconstruction and supplies no extra inflation rate.',
       '## 5　從十個年度變動重建指數 · Reconstruct an annual series　P02')
    annual_rows = '\n'.join(f'    ({year}, {pct:.2f}),' for year,pct in enumerate(ANNUAL, 2015))
    code('annual-data', f'''# 年、全年通脹率 (%) / Year, annual inflation (%)
annual = [
{annual_rows}
]
assert len(annual) == 10''')
    md('annual-bridge',
       '小試算。若一條虛構年度序列由 80 點開始，先升 3%，再跌 2%，每年都要在上一年的水平上變動。用百分數除以 100 得到小數，然後加 1 得到乘數。請用最後一行驗回第二年的變動率。',
       'Try a fictional annual series starting at 80 points. It rises 3% and then falls 2%. Each change applies to the previous level. Divide the percentage by 100 and add one to get a multiplier. Check the second rate using the last line.')
    code('annual-demo', '''# 自製數據 / Synthetic data
trial_start = 80
trial_next = trial_start * (1 + 3 / 100)
trial_end = trial_next * (1 - 2 / 100)
print("示範指數 / Example levels", trial_start, trial_next, trial_end)
assert isclose(change_pct(trial_end, trial_next), -2)''')
    md('annual-action',
       '① 以 2014 年平均水平為 100 點。先手算第一步，再寫 `for year, pct in annual` 的迴圈。`my_index[-1]` 表示最新儲存的一項。每步保留未取整結果。自選一年，由相鄰兩點回算通脹率作驗證。',
       '① Start the 2014 annual average at 100 points. Calculate the first step by hand and then write a `for year, pct in annual` loop. `my_index[-1]` reads the latest stored value. Keep full precision during the calculation. Choose one year and recover inflation from two consecutive levels.')
    code('annual-work', '''my_years = [2014]
my_index = [100.0]
# 在此逐年推算及回算核對 / Reconstruct year by year and check in reverse

my_annual_check = ""''')
    md('annual-chart-task',
       '② 並排畫年度重建指數與全年通脹率，可試用 `plt.subplots(1, 2)`。留意兩條時間軸的起始年，標註「課堂重建，2014 = 100」。選相鄰兩年，用圖判斷升幅大小與水平高低是否必然相同。2024 年報告第 4 頁說明 2024 年 10 月起採用新基期。解釋為何不把兩份報告不同基期的原始指數直接相接。',
       '② Plot the reconstructed levels and annual inflation rates side by side. Try `plt.subplots(1, 2)`. Check their different starting years and label the reconstruction “Classroom reconstruction, 2014 = 100”. Use adjacent years to discuss whether a larger increase necessarily means a higher level. Page 4 of the 2024 report records a new base from October 2024. Explain why the raw index levels from the two releases should not be spliced directly.')
    code('annual-chart-work', '''# 自行畫年度圖並加上資料來源 / Draw your annual charts and credit the sources

my_annual_comparison = ""
my_base_note = ""''')

    md('weights-task',
       '權重是某類開支佔總開支的比重。虛構小例子中，文具籃子 30% 花在紙張，70% 花在筆。假設數量固定，兩類價格分別升 4% 和跌 1%。以原來 100 元開支驗算，每類對總變動的影響有多大？',
       'A weight is a share of total spending. In a fictional stationery basket, 30% goes to paper and 70% to pens. Keep quantities fixed. Paper prices rise 4% and pen prices fall 1%. Check the effect on total spending by starting from 100 currency units.',
       '## 6　比較分類及家庭開支 · Compare categories and households　P03')
    code('weight-demo', '''# 虛構的固定籃子 / Fictional fixed basket
paper_after = 30 * (1 + 4 / 100)
pens_after = 70 * (1 - 1 / 100)
demo_change = change_pct(paper_after + pens_after, 100)
assert isclose(demo_change, 0.30 * 4 + 0.70 * (-1))
print("文具籃子變動 / Stationery basket change (%)", round(demo_change, 2))''')
    md('weight-guide',
       '同一個算式可用兩種方式理解。用金額算，先重估每類開支再求整籃變動。用權重算，將支出份額（小數）乘各類升跌率（%），再把各項的百分點貢獻相加。固定籃子是一項假設，請在結論講清楚。',
       'Check the calculation in two ways. Reprice each category in currency units and find the basket change. Alternatively, multiply each spending fraction by its price change (%) and add the contributions in percentage points. State the fixed-basket assumption in your conclusion.')
    weight_rows = '\n'.join(f'    ("{zh}", "{en}", {weight:.2f}),' for zh,en,weight in WEIGHTS)
    code('weight-data', f'''# DSEC 2024 第 1–2 頁 / DSEC 2024, pp. 1–2
# 類別中英文名稱、權重 (%) / Chinese and English labels, weight (%)
macao_weights = [
{weight_rows}
]
assert len(macao_weights) == 11

# 姜書表 4（2011 年）八類中的兩項 / Two of eight groups from Jiang et al., Table 4 (2011)
reference_groups = [
    ("交通和通信", "Transport and communication", 9.95),
    ("娛樂教育文化用品及服務", "Recreation, education and culture", 13.75),
]''')
    md('classification-action',
       '① 用 `for zh, en, weight in macao_weights` 逐項查看十一類，先核對加總。姜書 2011 年表 4 的八類為食品、煙酒及用品、衣着、家庭設備及維修服務、醫療保健個人用品、交通和通信、娛樂教育文化用品及服務、居住。這裏只比較上格列出的兩個參考比重。',
       '① Use `for zh, en, weight in macao_weights` to examine the eleven groups and check the total. Jiang’s 2011 Table 4 covers food, tobacco and alcohol products, clothing, household equipment and repairs, healthcare and personal goods, transport and communication, recreation and educational and cultural goods and services, and housing. Compare only the two supplied reference weights.')
    md('matching',
       '先寫下你會怎樣配對。試合併澳門表中可比較的項目，不要重複計數。用百分點比較兩組權重。指出至少一項無法直接配對的開支，說明不同年份、地區及分類會如何限制結論。若你改變一項配對規則，判斷會不會改變？',
       'Write down your matching rules first. Combine plausible Macao groups without double counting. Compare weights in percentage points. Identify at least one imperfect match and explain how period, place and category definitions limit the comparison. Would a different matching rule change your judgement?')
    code('weights-work', '''# 在此核對、配對及計算差距 / Check the total, match groups and calculate differences

my_matching_rule = ""
my_unmatched_items = ""
my_sensitivity_note = ""''')
    md('household',
       '② 情境假設。用月報的「住屋及燃料」代表本題住屋一類。只有此類價格上升 2%，其餘價格不變。另一家庭剛好把一半開支用在這一類。用相同物價變動分別估算兩個固定籃子的升幅，比較相差多少個百分點。再用起初 100 元的開支核對一次。',
       '② Scenario. Use the report’s housing and fuels category as the housing group. Only this category rises by 2%. A second household spends exactly half its budget on this group. Apply the same price shock to both fixed baskets. Estimate both increases and their difference in percentage points. Check again from a starting budget of 100.')
    code('household-work', '''# 本題假設，並非實際升幅 / Hypothetical inputs for this question
housing_shock_pct = 2
household_housing_pct = 50
# 在此估算並核對兩個籃子 / Compute and check both baskets here

my_household_comparison = ""''')
    md('submission',
       '儲存一幅含月度及年度圖的圖組。核對圖題、基期、來源、資料年份、圖例及單位。用一段話描述證據和限制，區分官方資料、課堂重建及假設情境。重新啟動核心，執行全部格並檢查圖表可否重現。',
       'Save a figure containing the monthly and annual panels. Check the title, base periods, source, years, legend and units. Write a paragraph about the evidence and its limits. Distinguish official data, your classroom reconstruction and the hypothetical scenario. Restart the kernel and run all cells to check reproducibility.',
       '## 提交前核對 · Before submitting')
    code('conclusion', '''# 每個結論都要連到圖、數字或假設 / Link each claim to a figure, number or assumption
my_evidence = ""
my_limitations = ""
my_source_credit = ""''')
    md('dsec-2024',
       f'澳門統計暨普查局《[消費物價指數，2024 年全年及 12 月]({DSEC_2024})》。第 1 頁列基期及 2024 年全年通脹，第 1–2 頁列十一類權重，第 2 頁列月度綜合指數及變動率，第 4 頁列 2019–2023 年通脹及換基說明。',
       f'Macao Statistics and Census Service (DSEC), [Consumer Price Index, annual 2024 and December 2024]({DSEC_2024}). Page 1 gives the base period and 2024 inflation. Pages 1–2 supply the eleven weights, page 2 the monthly composite data and page 4 the 2019–2023 annual rates and rebasing note.',
       '## 資料來源 · Sources')
    md('dsec-2020',
       f'澳門統計暨普查局《[消費物價指數，2020 年全年及 12 月]({DSEC_2020})》第 4 頁，取 2015–2018 年全年通脹。資料已放在本檔，開啟原報告才需要網絡。',
       f'DSEC, [Consumer Price Index, annual 2020 and December 2020]({DSEC_2020}), page 4 for 2015–2018 inflation. All inputs are stored in this file. Only the links to the original reports require internet access.')
    md('book-credit',
       '姜啟源、謝金星、葉俊《數學模型》第五版，第 2.7 節表 4（第 43 頁）及複習題 2（第 47 頁）。本題改用澳門統計資料。文具示範、年度小例子和家庭情境均為課堂設計。',
       'Jiang, Xie and Ye, Mathematical Models, fifth edition, §2.7, Table 4 (p. 43) and review question 2 (p. 47). The adaptation uses Macao data. The stationery illustration, miniature annual example and household scenario are teaching examples.')
    nb.validate(doc)
    assert len({cell.id for cell in doc.cells}) == len(doc.cells)
    assert all(not c.outputs and c.execution_count is None for c in doc.cells if c.cell_type=='code')
    return nb.writes(doc).encode('utf-8') + b'\n'


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Check the existing download without changing it.')
    args = parser.parse_args()
    raw = build()
    if args.check:
        if not TARGET.exists() or TARGET.read_bytes()!=raw:
            raise SystemExit('Download is missing or differs from the generated notebook.')
    else:
        TARGET.parent.mkdir(parents=True, exist_ok=True)
        TARGET.write_bytes(raw)
    print(TARGET.name, len(raw), 'bytes')


if __name__=='__main__':
    main()
