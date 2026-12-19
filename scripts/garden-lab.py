"""Build the output-free bilingual decision notebook. No network or teacher materials are needed."""
from argparse import ArgumentParser
import json
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT.parent / 'modeling-class-ops' / 'foundation' / 'garden-lab'
EXERCISE = 'G5-2.1-P-03'
TARGET = ROOT / 'public' / 'foundation' / 'practice' / (EXERCISE + '.ipynb')
SKILLS = Path(os.environ.get('CODEX_HOME', Path.home() / '.codex')) / 'skills'


def build():
    WORK.mkdir(exist_ok=True, parents=True)
    for name in ('IPYTHONDIR', 'MPLCONFIGDIR', 'JUPYTER_RUNTIME_DIR', 'JUPYTER_CONFIG_DIR'):
        cache = WORK / name.lower()
        cache.mkdir(exist_ok=True)
        os.environ[name] = str(cache)

    import nbformat as nb
    spec = json.loads((ROOT / 'src/data/colors.json').read_text(encoding='utf-8-sig'))[0]
    swatches = spec[2].split()
    palette = 'burgundy_gray'
    assert spec[1] == '勃艮第灰'
    # These defaults preserve the course palette on machines without the local style library.
    styles = [dict(color='#713E50', marker='o', linestyle='-'),
              dict(color='#526879', marker='s', linestyle='--')]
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
                        '收成與收益 / Harvest and proceeds', '--out', str(seed)], check=True)
    doc = nb.v4.new_notebook()
    if seed.is_file():
        doc.metadata.update(json.loads(seed.read_text(encoding='utf-8-sig'))['metadata'])
    doc.metadata.kernelspec = dict(name='python3', display_name='Python 3', language='python')
    doc.metadata.language_info = dict(name='python')
    doc.metadata.modeling = dict(unit='1.2', exercise=EXERCISE, kind='tutorial',
                                 palettes=[palette], swatches=swatches)

    def md(key, zh, en, heading=None):
        text = '\n\n'.join(item.strip() for item in (heading, zh, en) if item)
        doc.cells.append(nb.v4.new_markdown_cell(text, id=key))

    def code(key, source):
        compile(source.strip(), key, 'exec')
        doc.cells.append(nb.v4.new_code_cell(source.strip(), id=key))

    md('intro',
       '同一塊菜園，園丁和義賣組挑選的方案會一樣嗎？先用兩款貼紙試算，再獨立比較菜園的三個方案。只需加減乘除和讀直線圖。毋須編程經驗。',
       'Would a gardener and a fundraising team choose the same plan? Try two sticker packs first, then compare three garden plans independently. You will use arithmetic and straight-line graphs. No coding experience is needed.',
       f"""<div style="border-left:6px solid #{swatches[0]};background:#{swatches[-1]};color:#28252c;padding:10px 16px"><strong>數學建模　/　MATHEMATICAL MODELING　 ·　1.2　 ·　{EXERCISE}</strong></div>

# 收成最多就最好嗎？
### Does the biggest harvest win?""")
    md('how',
       '先另存副本。點選一格，再按 Shift + Enter 執行，由上往下依次進行。雙擊文字格可寫筆記。綠色或灰色的井號註解不影響計算。遇到 NameError 時先重啟核心，再依序執行。沒有網絡也可用已安裝的套件完成。',
       'Save a copy first. Select a cell and press Shift + Enter, working from the top. Double-click a text cell to take notes. Comments after a hash sign do not affect calculations. For a NameError restart the kernel and run the cells in order. Once the packages are installed this activity needs no network.',
       '**Jupyter / Colab　·　Python 3 + Matplotlib**')
    md('predict',
       '校慶有兩個貼紙方案。M 印 18 張，其中 4 張有瑕疵，整批成本 16 點。N 印 13 張，其中 2 張有瑕疵，整批成本 4 點。每張完好貼紙賣 3 點，全部售清。若要籌得最多淨點數，你先選誰？把理由寫在引號內。',
       'For a school fair, M prints 18 stickers, including 4 defective ones, at a total cost of 16 credits. N prints 13, including 2 defective ones, at a total cost of 4. All good stickers sell for 3 credits each. To raise the most net credits, which would you choose? Record your reason between the quotes.',
       '## 1　先投一票 · Make a prediction')
    code('prediction','''my_first_choice = ""
my_reason = ""
print(my_first_choice, my_reason)''')
    md('experiment',
       '等號把右方的值交給左方的名稱。先算 M 的可售張數，再乘單價，最後扣整批成本。星號代表乘法。執行前先在紙上寫下三個數字和各自的單位。',
       'An equals sign stores the value on the right under the name on the left. For M, subtract defects, multiply by price, then deduct the full cost. The star means multiplication. Predict all three numbers and their units on paper before running.',
       '## 2　從一張訂單開始 · Explore one order')
    code('inputs','''price = 3
made = 18
bad = 4
cost = 16
good = made - bad
sales = price * good
net = sales - cost
print("可售張數 / Good stickers", good)
print("收入點數 / Sales credits", sales)
print("淨點數 / Net credits", net)''')
    md('paired',
       '若 M 的數字不合預期，檢查有沒有先扣瑕疵。現在在下面空白行為 N 另寫三行算式，名稱用 good_n、sales_n、net_n。把結果和你的首選放在同一行比較。',
       'If M differs from your prediction, check when you removed defects. In the blank cell below write three new calculations for N using good_n, sales_n and net_n. Compare your result with your first choice.')
    code('paired-work','''# 補上三行，最後用 print 顯示結果。
# Add your three calculations and display the result with print.
''')
    md('rule',
       r'令 $H$ 為總數、$L$ 為損耗、$C$ 為整批成本、$p$ 為單價。可售量 $U=H-L$，淨收益 $R=pU-C$。一張也沒有售出時，淨收益為負的成本。這條規則假設 $0\leq L\leq H$、損耗不再增加且所有可售品都賣出。',
       r'Let $H$ be the total, $L$ the loss, $C$ the batch cost and $p$ the price per item. Saleable quantity is $U=H-L$ and net proceeds are $R=pU-C$. Selling nothing leaves a loss equal to the cost. The model assumes $0\leq L\leq H$, no further losses and a buyer for every good item.',
       '## 3　把規則寫成函式 · Formalise the rule')
    md('function',
       'def 為一段可重複使用的算式取名。括號列出要填的四個數，縮排表示哪些行屬於函式。return 把結果交還給外面。assert 核對條件，若不成立便停下來。兩個等號代表比較。',
       'The word def names a reusable calculation. The parentheses list four inputs. Indentation groups the lines inside the function. A return sends a value back. An assert stops the run if a check fails. A double equals sign tests equality.')
    code('model','''def proceeds(total, loss, batch_cost, p):
    assert 0 <= loss <= total
    assert batch_cost >= 0 and p >= 0
    return (total - loss) * p - batch_cost

assert proceeds(8, 8, 5, 3) == -5
assert proceeds(8, 0, 0, 3) == 24
print("邊界核對通過 / Boundary checks passed")''')
    md('why',
       r'把售價提高 1 點，哪一批的收益升得較快？先把 $(p+1)U-C$ 減去 $pU-C$，餘下 $U$。所以每多一點單價，就多收與可售張數相同的點數。這一點在售量固定時才能保證。',
       r'Which batch gains more from a one-credit price rise? Subtract $pU-C$ from $(p+1)U-C$. The difference is $U$. An extra credit per unit adds one credit for each saleable sticker, provided sales volume stays fixed.',
       '## 4　用相減找出轉折 · Justify a switch')
    md('gap',
       r'M 與 N 的淨收益相差 $p(U_M-U_N)-(C_M-C_N)$。要找平手價，先想差額等於零時兩邊的單位。若兩個可售量相同，先比較成本，不可除以零。若平手價是負數，檢查它是否在容許的售價內。',
       r'The signed gap M minus N is $p(U_M-U_N)-(C_M-C_N)$. Check units when setting the gap to zero. If the usable quantities are equal, compare costs without dividing by zero. If a crossing is negative, check whether that price is allowed.')
    code('equal-quantity','''# 兩方案各可售 7 張 / Both offer seven good stickers
print(proceeds(9, 2, 8, price) - proceeds(8, 1, 6, price))
# 改變 price，差額會變嗎？ / Will changing price change this gap?''')
    md('worked',
       '回到貼紙。M 可售 14 張，N 可售 11 張，成本相差 12 點。M 每多售一張都按相同單價計。三張的收入剛好填補成本差時，兩案打和。請先用手算估計打和單價和兩案的淨收益，再執行下一格。',
       'Back to the stickers. M can sell 14 and N can sell 11. Their costs differ by 12 credits. The three extra sales use the same price. When they cover the cost difference the plans tie. Predict the crossing price and both net proceeds by hand first.',
       '## 5　貼紙義賣示範 · Worked sticker comparison')
    code('compare','''def m(p):
    return proceeds(18, 4, 16, p)

def n(p):
    return proceeds(13, 2, 4, p)

crossing = (16 - 4) / (14 - 11)
assert m(crossing) == n(crossing)
print("平手單價 / Tie price", crossing)
print("平手淨收益 / Net at tie", m(crossing))
print("目前單價及兩案淨收益 / Price, M, N", price, m(price), n(price))''')
    md('table',
       '中括號把幾個試驗值放進清單。for 讓 p 逐一取出這些值。每行最後一欄是 M 減 N，正數代表 M 較好，負數代表 N 較好。先在紙上預測符號在哪裏改變。',
       'Square brackets hold a list. A for loop gives p each listed value in turn. The last column is M minus N. Positive favors M and negative favors N. Predict where the sign changes.')
    code('table-work','''print("p    M    N    M-N")
for p in [0, 2, 3, 4, 5, 6, 8]:
    print(p, " ", m(p), " ", n(p), " ", m(p) - n(p))''')
    md('plot',
       '下圖橫軸為單價，縱軸為整批淨點數。實線圓點代表 M，虛線方點代表 N。直虛線標示你選的單價。先估這條線與兩條收益線交於甚麼高度。繪圖程式已備妥，先集中解讀斜率、交點和單位。',
       'The horizontal axis is unit price, the vertical axis batch proceeds in credits. Solid circles mark M, dashed squares N. A vertical dotted line marks your price. Predict both heights there. The plotting code is supplied so you can focus on slope, crossing and units.')
    code('plot-work',f'''import matplotlib.pyplot as plt

# 勃艮第灰 / Burgundy gray
prices = list(range(9))
with plt.rc_context({{"font.size": 10, "axes.spines.top": False, "axes.spines.right": False, "figure.dpi": 130}}):
    fig, ax = plt.subplots(figsize=(7.3, 4.1), layout="constrained")
    ax.axhline(0, color="#65717b", lw=0.8)
    ax.axvline(price, color="#606060", linestyle=":", label="p = " + str(price))
    ax.plot(prices, [m(p) for p in prices], color={styles[0]['color']!r}, marker="o", label="M")
    ax.plot(prices, [n(p) for p in prices], color={styles[1]['color']!r}, marker="s",
            markerfacecolor="white", linestyle="--", label="N")
    ax.set(xlabel="p  (credits / sticker)", ylabel="R  (credits)", xticks=prices)
    ax.grid(axis="y", alpha=0.18)
    ax.legend(loc="upper left", ncols=3, frameon=False)
    plt.show()
    plt.close(fig)''')
    md('revision',
       '回到最前面的 price，先保留第一次結果，改成 6 後由該格向下重跑。在 0 至 8 間再選一個整數。哪一個數值保持不變？如果加價令部分貼紙賣不出，兩條線還是直線嗎？寫一個會改變原判斷的例子。',
       'Save the first results. Set price near the top to 6 and rerun from that cell downward. Try another integer from 0 to 8. Which value stays fixed? If higher prices leave some stickers unsold, must the graphs stay linear? Give one example changing your judgment.')
    code('revision-work','''my_two_runs = ""
my_counterexample = ""''')
    md('challenge',
       '一季菜園有三個同面積方案。每列依次是方案名、採收公斤、損耗公斤、整季成本點數。全部可用部分都售出。園丁重視收成，義賣組重視籌款。先為兩方各寫一個目標，排列需要先量度的資料。現在的單位由張改為公斤。',
       'Three equal-area garden plans cover one season. Each row gives name, harvest kg, loss kg and seasonal cost in credits. All usable produce sells. A gardener values the harvest and the fundraising team values proceeds. Define a goal for each and prioritize measurements. Units have changed from stickers to kilograms.',
       '## 6　到你選菜園方案 · Investigate the garden')
    code('garden-data','''plans = [("A", 36, 6, 70), ("B", 32, 1, 85), ("C", 28, 0, 52)]
garden_prices = [6, 10]
gardener_goal = ""
fundraiser_goal = ""
important_data = ""''')
    md('trial',
       '先逐行手算採收量、可用量、兩個單價下的收益，再寫程式核對。下方 for 每次會把一列拆成四個名稱。pass 代表暫時留空。把它換成你的算式並保持縮排。要重用函式時，先對好參數次序。',
       'Calculate harvest, usable mass and proceeds at both prices on paper, then check with code. The loop below unpacks each row into four names. Replace pass with your own calculations, keeping indentation. Check the argument order before reusing the function.')
    code('trial-work','''for name, harvested, lost, seasonal_cost in plans:
    # 寫出一列的計算 / Complete the calculations for one plan
    pass''')
    md('transfer',
       '找一個令首選改變的單價。兩案平手時須檢查第三案。在候選單價的左、右各測一次，保留一幅自己標註的圖或一張數表。若只試整數，解釋可能錯過甚麼。再提出一條自訂的平手規則。',
       'Find a price where the preferred plan changes. Check the third plan when two tie. Test one price on either side and save your own labeled chart or table. Explain what integer prices alone might miss. Propose your own tie-breaker.')
    code('test-work','''# 在這裏檢查平手及兩側 / Test the tie and its two sides here
my_switch = ""
my_tie_rule = ""
my_check = ""''')
    md('submit',
       '提交時保留首選、手算、程式、兩次結果和一次修訂。圈出你用來說服園丁的量，寫清單位，再指出一項目前沒有量度、可能令建議改變的資料。最後重新啟動核心，由頭執行一次。',
       'Keep your first choice, hand calculations, code, both results and one revision. Circle the quantity you would show the gardener, state its units and name one unmeasured input that could change your advice. Restart the kernel and run once from the top.',
       '### 自我核對 · Self-check')
    code('report','''my_recommendation = ""
my_units = ""
my_next_measurement = ""''')
    md('source',
       '改編自 Giordano、Fox、Horton《A First Course in Mathematical Modeling》第五版第 2.1 節印刷第 68 頁第 3 題。貼紙和菜園數據均為課堂自製，並非實際收成或報價。',
       'Adapted from Giordano, Fox and Horton, A First Course in Mathematical Modeling, fifth edition, section 2.1, printed page 68, problem 3. All sticker and garden figures are constructed classroom data. They are not measured yields or quotations.',
       '### 來源 · Source')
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
