"""Build the output-free bilingual pool notebook. No network or teacher materials are needed."""
from argparse import ArgumentParser
import json
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT.parent / 'modeling-class-ops' / 'foundation' / 'pool-lab'
EXERCISE = 'J-05.T-Q01'
TARGET = ROOT / 'public' / 'foundation' / 'practice' / (EXERCISE + '.ipynb')
SKILLS = Path(os.environ.get('CODEX_HOME', Path.home() / '.codex')) / 'skills'


def build():
    WORK.mkdir(exist_ok=True, parents=True)
    for name in ('IPYTHONDIR', 'MPLCONFIGDIR', 'JUPYTER_RUNTIME_DIR', 'JUPYTER_CONFIG_DIR'):
        cache = WORK / name.lower()
        cache.mkdir(exist_ok=True)
        os.environ[name] = str(cache)

    import nbformat as nb
    spec = json.loads((ROOT / 'src/data/colors.json').read_text(encoding='utf-8-sig'))[9]
    swatches = spec[2].split()
    palette = 'moonberry_mist'
    assert spec[1] == '月白莓霧'
    # These defaults preserve the course palette on machines without the local style library.
    styles = [dict(color='#9C7188', marker='o', linestyle='-'),
              dict(color='#7B9AA3', marker='s', linestyle='--')]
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
                        '移走一格，帶走多少？ / What leaves with one cell?', '--out', str(seed)], check=True)
    doc = nb.v4.new_notebook()
    if seed.is_file():
        doc.metadata.update(json.loads(seed.read_text(encoding='utf-8-sig'))['metadata'])
    doc.metadata.kernelspec = dict(name='python3', display_name='Python 3', language='python')
    doc.metadata.language_info = dict(name='python')
    doc.metadata.modeling = dict(unit='10.1', exercise=EXERCISE, kind='tutorial',
                                 palettes=[palette], swatches=swatches)

    def md(key, zh, en, heading=None):
        text = '\n\n'.join(item.strip() for item in (heading, zh, en) if item)
        doc.cells.append(nb.v4.new_markdown_cell(text, id=key))

    def code(key, source):
        compile(source.strip(), key, 'exec')
        doc.cells.append(nb.v4.new_code_cell(source.strip(), id=key))

    md('intro',
       '一個動畫面板每秒換走一些發光格子。換出多少格，亮度就會減少多少嗎？先用一張收支表驗證一步，再試不同步長，最後獨立分析會縮小的色池。',
       'An animated panel replaces some glowing cells each second. Does brightness fall by the number of cells removed? Check one balance by hand, experiment with time steps and then investigate a shrinking colour pool independently.',
       f"""<div style="border-left:6px solid #{swatches[0]};background:#{swatches[-1]};color:#22384f;padding:10px 16px"><strong>數學建模　/　MATHEMATICAL MODELING　 ·　10.1　 ·　{EXERCISE}</strong></div>

# 移走一格，帶走多少？
### What leaves with one cell?""")
    md('how',
       '先另存副本，選 Python 3 和 Matplotlib。用 Shift + Enter 逐格執行。等號把右邊的值記在左邊的名稱，星號是乘法，print 顯示結果。想改數值時由該格開始向下重跑。先掌握加減乘除便可跟做，後半會用到自然指數與對數。',
       'Save a copy and select Python 3 with Matplotlib. Run cells with Shift + Enter. The equals sign stores the right side under a name, a star multiplies and print shows a result. After any change rerun from that cell downward. Start with arithmetic. The later steps use natural exponentials and logarithms.')
    md('hook',
       '示範面板有 60 格，每格平均 6 光點。每秒加入 6 格，每個新格有 2 點，同時按面板的平均亮度移走 6 格。你猜 10 秒後每格還有多少點？寫下猜測和單位。',
       'A panel starts with 60 cells averaging 6 light points each. Each second 6 cells enter carrying 2 points per cell and 6 cells leave at the panel average. Predict the points per cell after 10 seconds. Include units.',
       '## 1　格數固定，亮度呢？ · Same size, same brightness?')
    code('guess','''my_prediction = ""
my_units = ""''')
    md('explore',
       '先用整整一秒的起始平均值估計流出。第一欄記格數，第二欄記光點。先算光點總量，再除以格數。哪個量在這一步沒有改變？',
       'Estimate departures over the first second using its starting average. Track cells and points in separate columns. Update total points before dividing by cells. Which quantity stays fixed?',
       '## 2　用兩欄做收支 · Two balance columns')
    code('inputs','''size = 60
start = 6
incoming = 2
flow = 6
duration = 10
print("格數 / Cells", size + flow - flow)
print("總點數 / Total", size*start + flow*incoming - flow*start)
print("每格 / Per cell", (size*start + flow*incoming - flow*start) / size)''')
    md('theory',
       r"""把一小段時間稱為步長 $h$ 秒。設面板有 $N$ 格，每秒更換 $q$ 格，輸入亮度 $a$，現在平均亮度 $B$。這一步約有 $hq$ 格換走。用開始時的平均值代替整段流出亮度。

$$NB_{\rm next}=NB+hqa-hqB$$

$$B_{\rm next}=B+(hq/N)(a-B)$$

這是歐拉法的一步。檢查單位，$hq/N$ 是一個比例。若超過 1，用一次起始讀數處理整步容易出錯。""",
       r"""Call the time step $h$ seconds. For $N$ cells, turnover $q$ cells per second, input brightness $a$ and current average $B$, roughly $hq$ cells are replaced. Approximate outgoing brightness throughout the step by its starting value. The displayed update is one Euler step. The fraction $hq/N$ is dimensionless. Above 1, a single starting value may give a poor update.""",
       '## 3　從收支到一步公式 · From balance to one update')
    md('function',
       'def 建立一個可重用的函數。縮排代表其中的步驟，return 把計算結果交回。這個版本只接受每步最多換掉一整個面板的設定。',
       'Define a reusable function with def. Indented lines form its steps and return sends back a result. Here we restrict each step to at most one panel of turnover.')
    code('step','''def advance(level, h):
    fraction = h * flow / size
    if not 0 < fraction <= 1:
        raise ValueError("縮小步長或檢查流量 / Reduce the step or check the flow")
    return level + fraction * (incoming - level)

print(advance(start, 1))''')
    md('proof',
       r"""把兩邊都減去輸入亮度，得到 $B_{\rm next}-a=(1-hq/N)(B-a)$。因子介乎 0 和 1，故正的差距不會變成負數，重複 n 次就乘上 $(1-hq/N)^n$。若 $B=a$，任何容許步長都應回傳同一亮度。試用 assert 檢查，成功時不會顯示文字。""",
       r"""Subtract input brightness on both sides to obtain $B_{\rm next}-a=(1-hq/N)(B-a)$. The factor lies between 0 and 1. A positive gap cannot turn negative and n updates multiply it by $(1-hq/N)^n$. If $B=a$, every allowed step should return the same level. An assert checks this silently when it succeeds.""",
       '## 4　為何不會跌穿輸入值？ · Why no undershoot?')
    code('identity','''assert advance(incoming, 1) == incoming
gap = advance(start, 1) - incoming
assert abs(gap - (1 - flow/size)*(start - incoming)) < 1e-12''')
    md('example',
       '比較每秒算 1 次、2 次和 4 次。range(n) 令迴圈重複 n 次，append 把每個結果加入列表。開頭也要記一次，所以做 n 步會有 n+1 筆讀數。用負一索引讀取最後一個數。',
       'Compare 1, 2 and 4 updates per second. The range(n) loop repeats n times and append saves each reading. Include the starting value, so n steps give n+1 readings. Index −1 retrieves the last entry.',
       '## 5　把時間格切細 · Refine the time steps')
    code('path','''def simulate(per_second):
    h = 1 / per_second
    values = [start]
    for j in range(duration * per_second):
        values.append(advance(values[-1], h))
    return values

print(simulate(1))''')
    md('reference',
       r"""給一條連續時間的參考曲線 $B(t)=a+(B_0-a)e^{-qt/N}$。它在 0 秒回到 $B_0$。如已學微分，可驗證斜率是 $(q/N)(a-B)$。未學微分可先把它當作比較尺。math.exp(u) 就是 $e^u$。每行顯示步長、末值和末值減參考值。""",
       r"""Take $B(t)=a+(B_0-a)e^{-qt/N}$ as a continuous reference. At time zero it gives $B_0$. If you know differentiation, verify its slope is $(q/N)(a-B)$. Otherwise use it as a benchmark for now. Python's math.exp(u) evaluates $e^u$. Each row shows the step size, final level and its signed difference from the reference.""")
    code('compare','''import math

def reference(t):
    return incoming + (start-incoming) * math.exp(-flow*t/size)

for n in [1, 2, 4]:
    end = simulate(n)[-1]
    print(1/n, end, end-reference(duration))''')
    md('chart',
       '左圖顯示每格光點，右圖放大近似值減參考值。圓點是 1 秒步長，方塊是四分之一秒步長，灰點線是基準。比較同一秒的結果，避免把同一個步號當成同一時刻。',
       'At left read points per cell. At right inspect approximation minus reference. Circles show one-second steps, squares quarter-second steps and grey dots the reference. Compare the same time. A shared step number can mean different times.')
    code('plot-work',f'''import matplotlib.pyplot as plt

# 月白莓霧 / Moonberry mist
berry, blue = {styles[0]['color']!r}, {styles[1]['color']!r}
with plt.rc_context({{"font.size": 10, "figure.dpi": 130, "axes.spines.top": False, "axes.spines.right": False}}):
    fig, (left, right) = plt.subplots(1, 2, figsize=(8.4, 3.7), layout="constrained")
    grid = [i / 20 for i in range(20*duration + 1)]
    left.plot(grid, [reference(t) for t in grid], ":", color="#344452", label="Reference")
    right.axhline(0, color="#344452", linestyle=":")
    for n, color, line, marker in [(1, berry, "-", "o"), (4, blue, "--", "s")]:
        y = simulate(n)
        times = [i/n for i in range(len(y))]
        diff = [v - reference(t) for v, t in zip(y, times)]
        for ax, data in [(left, y), (right, diff)]:
            ax.plot(times, data, color=color, linestyle=line, marker=marker, markersize=4,
                    markerfacecolor="white", markevery=n, label="h = " + str(1/n) + " s")
    left.set(xlabel="t  (s)", ylabel="B  (points / cell)")
    right.set(xlabel="t  (s)", ylabel="Error  (points / cell)")
    left.legend(loc="upper right", frameon=False)
    plt.show()
    plt.close(fig)''')
    md('revise',
       '把最前面的 flow 從 6 改成 12，重跑並記錄兩組末值。是流量還是步長改變了連續參考值？先觀察差值的正負，再論斷哪一個步長較準。不要用兩次試驗推斷所有模型。',
       'Change flow near the top from 6 to 12 and rerun. Record both sets of final values. Does flow or step size change the continuous reference? Inspect the error sign and compare accuracy. Two runs cannot establish a rule for every model.')
    code('revision','''my_first_run = ""
my_second_run = ""
my_revision = ""''')
    md('challenge',
       r"""美術社的虛擬池有 120 格，每秒有 $Q>0$ 格流入，每格帶 1 色分。同量格子按當時平均密度流出，並即時混勻。初始每格 $c_0>1$ 色分。先寫出固定格數的變化率、$C(t)$ 和長期極限。已知 $C(4)=9$、$C(12)=5$。反推流量和初值，再求首次降至每格 2 色分的時間。""",
       r"""An art club's virtual pool has 120 cells. Each second $Q>0$ enter carrying one colour point each and Q leave at the mean density, with instant mixing. Initially there are $c_0>1$ points per cell. Derive the fixed-size rate, $C(t)$ and its limit. Given $C(4)=9$ and $C(12)=5$, infer flow and initial density, then find the first time density drops to 2.""",
       '## 6　你的虛擬色池 · Investigate the colour pool')
    code('pool-data','''pool_size = 120
pool_in = 1
observations = [(4, 9), (12, 5)]
target = 2
my_balance = ""
my_limit = ""''')
    md('transfer',
       '先計算各筆密度與輸入密度的差，再想哪個比值可消去初值。math.log 是自然對數，只能輸入正數。將自己的結果代回兩筆讀數，另選一個中間時刻預測。切勿沿用示範面板的 60 格。',
       'Compute the gap from incoming density at each time. Which ratio eliminates the initial gap? Use math.log for the natural logarithm of a positive number. Substitute your result into both readings and predict at one intermediate time. Remember to change the panel size.')
    code('trial-work','''for time, level in observations:
    # 把 pass 換成你要檢查的量 / Replace pass with your check
    pass''')
    code('fit-work','''# 在這裏寫出反推和回代 / Add your estimates and substitutions here
my_flow_units = ""
my_threshold_check = ""''')
    md('shrink',
       '沿用推得的流量和初值，從頭開始每秒再減 Q/3 格。甲保留這些格子的全部色分，乙同時移走相應平均色分。寫出兩個總量收支式，再找出兩條密度曲線、有效時間和臨近空池的行為。先設停止條件，禁止除以零。',
       'Restart with your inferred flow and initial density. Remove an extra Q/3 cells each second. In A their points stay. In B they leave at the mean density. Write both total balances and derive the two density curves, valid times and behaviour near emptying. Set a stopping condition before any division by zero.')
    code('test-work','''# 兩種規則共用同一時間軸 / Use a shared time axis
my_size_rule = ""
my_extra_loss_A = ""
my_extra_loss_B = ""
my_stop = ""''')
    md('submit',
       '提交手算、兩次步長比較、一幅含單位的圖、色池的兩次回代和兩套收支。用一句話說清為何只記錄平均密度可能漏掉資料。重新啟動核心再完整執行一次。',
       'Submit the hand calculation, both resolution comparisons, a labelled plot, two pool substitutions and two balances. Explain what could be missed by tracking only mean density. Restart the kernel and rerun from the top.',
       '### 自我核對 · Self-check')
    code('report','''my_total_check = ""
my_conclusion = ""''')
    md('source',
       '改編自姜啟源、謝金星、葉俊《數學模型》第五版第 5 章訓練題 1，印刷第 188 頁。面板和色池均為課堂自製的模擬情境。',
       'Adapted from Jiang, Xie and Ye, Mathematical Models, fifth edition, chapter 5, training problem 1, printed page 188. The panel and colour pool are classroom simulations.',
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
