"""Build the output-free bilingual ratio notebook. No network or teacher materials are needed."""
from argparse import ArgumentParser
import json
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT.parent / 'modeling-class-ops' / 'foundation' / 'ratio-lab'
EXERCISE = 'G5-2.2-P-06'
TARGET = ROOT / 'public' / 'foundation' / 'practice' / (EXERCISE + '.ipynb')
SKILLS = Path(os.environ.get('CODEX_HOME', Path.home() / '.codex')) / 'skills'


def build():
    WORK.mkdir(exist_ok=True, parents=True)
    for name in ('IPYTHONDIR', 'MPLCONFIGDIR', 'JUPYTER_RUNTIME_DIR', 'JUPYTER_CONFIG_DIR'):
        cache = WORK / name.lower()
        cache.mkdir(exist_ok=True)
        os.environ[name] = str(cache)

    import nbformat as nb
    spec = json.loads((ROOT / 'src/data/colors.json').read_text(encoding='utf-8-sig'))[4]
    swatches = spec[2].split()
    palette = 'salt_coral'
    assert spec[1] == '海鹽珊瑚'
    # These defaults preserve the course palette on machines without the local style library.
    styles = [dict(color='#5878A6', marker='o', linestyle='-'),
              dict(color='#C2848A', marker='s', linestyle='--')]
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
                        '這條直線合格嗎？ / Does this line pass?', '--out', str(seed)], check=True)
    doc = nb.v4.new_notebook()
    if seed.is_file():
        doc.metadata.update(json.loads(seed.read_text(encoding='utf-8-sig'))['metadata'])
    doc.metadata.kernelspec = dict(name='python3', display_name='Python 3', language='python')
    doc.metadata.language_info = dict(name='python')
    doc.metadata.modeling = dict(unit='5.1', exercise=EXERCISE, kind='tutorial',
                                 palettes=[palette], swatches=swatches)

    def md(key, zh, en, heading=None):
        text = '\n\n'.join(item.strip() for item in (heading, zh, en) if item)
        doc.cells.append(nb.v4.new_markdown_cell(text, id=key))

    def code(key, source):
        compile(source.strip(), key, 'exec')
        doc.cells.append(nb.v4.new_code_cell(source.strip(), id=key))

    md('intro',
       '兩條線看起來一樣貼近資料，會否只有一條合格？我們會用紙帶讀數搭起第一個模型，畫出逐點誤差，然後由你獨立處理貼紙掃描問題。只需懂得乘法與平方。',
       'Two lines may look equally close to the data. Could just one pass? Build a model for strips of paper, plot individual errors and then investigate a sticker scanner independently. Multiplication and squares are enough to begin.',
       f"""<div style="border-left:6px solid #{swatches[0]};background:#{swatches[-1]};color:#22384f;padding:10px 16px"><strong>數學建模　/　MATHEMATICAL MODELING　 ·　5.1　 ·　{EXERCISE}</strong></div>

# 這條直線合格嗎？
### Does this line pass?""")
    md('how',
       '先另存副本，選 Python 3 核心，需 Matplotlib。逐格按 Shift + Enter。等號會保存數值，方括號把數值排成一列，print 會顯示結果。雙引號之間可輸入自己的文字。只讀預覽保留第一次示範。',
       'Save a copy. Select Python 3 with Matplotlib. Run each cell with Shift + Enter. An equals sign stores a value, brackets make a list and print shows a result. Type your own text inside the quotes. The read-only preview keeps the first demonstration.')
    md('hook',
       '機器把相同長度的紙帶接起來。接 1、2、3 段，讀數分別是 2、4、7 cm。每段約多長？若每個讀數只許相差 0.5 cm，你會接納這部機器嗎？先記下直覺。',
       'A machine joins equal strips. With 1, 2 and 3 strips, the readings are 2, 4 and 7 cm. How long is each strip approximately? Would you accept the machine with a tolerance of 0.5 cm per reading? Record a first guess.',
       '## 1　有一段過長嗎？ · Is one strip too long?')
    code('guess','''my_guess = ""
my_reason = ""''')
    md('explore',
       '最後一筆放在名為 last 的變量中，方便稍後只改它。zip 令每個段數配上同一位置的讀數。for 會逐對執行縮排的一行。試在執行前先手算第三個比率。',
       'Store the last reading in a variable called last so you can change it later. The zip function pairs each count with the corresponding reading. A for loop repeats its indented line for each pair. Calculate the third ratio by hand before running.',
       '## 2　逐對比較 · Explore the pairs')
    code('inputs','''last = 7
counts = [1, 2, 3]
lengths = [2, 4, last]
limit = 0.5
for z, y in zip(counts, lengths):
    print(z, y, y / z)''')
    md('theory',
       '令 z 是段數，y 是讀數。每段長 k，預測就是 kz。零段必須預測零。殘差是讀數減預測，正數表示低估。先試 k=2。Python 的 **2 表示平方，abs 取絕對值。',
       'Let z count strips and y denote the reading. Length k per strip predicts kz. Zero strips must predict zero. A residual is the reading minus prediction. Positive means an underestimate. Try k=2. Python uses **2 for squaring and abs for magnitude.',
       '## 3　兩種誤差 · Two kinds of error')
    code('try-line','''def errors(k, inputs, readings):
    if len(inputs) != len(readings) or not inputs:
        raise ValueError("輸入和讀數要逐對出現 / Supply matching nonempty lists")
    return [y - k*z for z, y in zip(inputs, readings)]

trial = errors(2, counts, lengths)
print(trial)
print("平方和 / Sum of squares", sum(e**2 for e in trial))
print("最大值 / Worst magnitude", max(abs(e) for e in trial))''')
    md('proof',
       r"""每筆誤差平方展開成 $y^2-2kyz+k^2z^2$。把各筆相加，記 $S=\sum z^2$、$T=\sum zy$、$U=\sum y^2$。當 $S>0$，用完全平方公式可得

$$Sk^2-2Tk+U=S(k-T/S)^2+U-T^2/S.$$

右邊只有平方項隨 k 改變。取 $k=T/S$ 就把這項降至零。想一想，若每次都用零段，能決定每段長度嗎？""",
       r"""Expand one squared residual as $y^2-2kyz+k^2z^2$. Add the terms and write $S=\sum z^2$, $T=\sum zy$ and $U=\sum y^2$. When $S>0$, completing the square gives the displayed identity. Only the squared term on the right depends on k. It reaches zero at $k=T/S$. Could repeated zero-strip trials identify a strip length?""",
       '## 4　不用微積分選斜率 · Choosing a slope without calculus')
    md('function',
       'def 定義函數，return 把結果交回。sum 把括號內逐項相加。先在紙上寫出 S 和 T，再檢查輸出。這條式子只保證平方和最小。',
       'The def keyword defines a function and return sends back a result. The sum function adds its terms. Write down S and T before checking the output. This choice guarantees minimum squared loss.')
    code('slope','''def fit(inputs, readings):
    if len(inputs) != len(readings):
        raise ValueError("兩列要一樣長 / Both lists must have the same length")
    S = sum(z**2 for z in inputs)
    if S == 0:
        raise ValueError("至少一個非零輸入 / Include a nonzero input")
    T = sum(z*y for z, y in zip(inputs, readings))
    return T / S

k = fit(counts, lengths)
print("k (cm / strip)", k)''')
    md('example',
       '比較固定斜率 2 和剛算出的斜率。每行依次是斜率、平方和、最大絕對誤差、是否通過。保留所有小數作判斷，最末才顯示結果。',
       'Compare slope 2 with the fitted value. Each row gives slope, sum of squares, worst absolute error and whether the line passes. Keep full precision for the decision.',
       '## 5　紙帶例題 · Worked strip example')
    code('compare','''fitted = errors(k, counts, lengths)
for rate, residuals in [(2, trial), (k, fitted)]:
    loss = sum(e**2 for e in residuals)
    worst = max(abs(e) for e in residuals)
    print(rate, loss, worst, worst <= limit + 1e-12)''')
    md('chart',
       '左圖的點是讀數，實線是每段 2 cm，虛線是擬合。右圖放大兩者的殘差，水平點線內是容許範圍。注意右圖的單位和正負。判斷時加的 1e-12 只用於處理電腦小數表示的細微差異。',
       'Dots at left are readings. The solid line uses 2 cm per strip and the dashed line uses the fit. The right panel magnifies residuals, with dotted limits on accepted error. Check the sign and units. The 1e-12 allowance handles tiny floating-point differences.')
    code('plot-work',f'''import matplotlib.pyplot as plt

# 海鹽珊瑚 / Salt coral
blue, rose = {styles[0]['color']!r}, {styles[1]['color']!r}
with plt.rc_context({{"font.size": 10, "figure.dpi": 130, "axes.spines.top": False, "axes.spines.right": False}}):
    fig, (left, right) = plt.subplots(1, 2, figsize=(8.3, 3.6), layout="constrained")
    left.scatter(counts, lengths, s=38, c="#253b47", zorder=4)
    for rate, color, line, marker, title, residuals in [
        (2, blue, "-", "o", "k = 2", trial), (k, rose, "--", "s", "Fit", fitted)]:
        left.plot([0, 3], [0, 3*rate], color=color, linestyle=line, label=title)
        right.plot(counts, residuals, color=color, marker=marker, markerfacecolor="white",
                   linestyle=line, label=title)
    right.axhline(0, lw=0.8, color="#596879", zorder=0)
    for sign in (-1, 1):
        right.axhline(sign*limit, color="#596879", linestyle=":", lw=1.2)
    bottom = min(-limit, min(trial), min(fitted))
    top = max(limit, max(trial), max(fitted))
    pad = (top-bottom)*0.10
    right.set_ylim(bottom-pad, top+pad)
    left.set(xlabel="z  (strips)", ylabel="y  (cm)", xticks=[0]+counts)
    right.set(xlabel="z  (strips)", ylabel="y − kz  (cm)", xticks=counts)
    left.legend(frameon=False, loc="upper left")
    plt.show()
    plt.close(fig)''')
    md('revise',
       '預設第三個讀數是 7。用 2 預測時最後一筆超標。擬合斜率令最大誤差低於 0.5。把 last 依次改成 6、8，由該格起重跑。何時兩條線重疊？何時連平方和最小的線也不合格？各寫一句理由。',
       'With the default final reading 7, slope 2 fails at the last point. The fitted slope brings the worst error below 0.5. Change last to 6 and then 8. Rerun from that cell. When do the lines coincide? When does even the least-squares line fail? Justify both answers.')
    code('revise-work','''my_two_runs = ""
my_explanation = ""''')
    md('challenge',
       '現在掃描五張正方形貼紙的兩條相鄰邊。面積 A 用 cm²，讀數 y 用 cm。畫 y 對 √A，估計過原點的最小二乘斜率。先用 0.15 cm 為每張的容差，再試 0.10 cm。清楚寫出斜率單位。',
       'A scanner reads two adjacent edges of five square stickers. Area A is in cm² and reading y in cm. Plot y against √A and estimate a least-squares slope through zero. Apply tolerances of 0.15 cm and 0.10 cm to every sticker. State the slope units.',
       '## 6　輪到你檢驗貼紙 · Test the stickers yourself')
    code('sticker-data','''from math import sqrt
areas = [1, 4, 9, 16, 25]
scans = [2.1, 3.9, 6.0, 8.1, 9.9]
tolerances = [0.15, 0.10]
my_axes = ""
my_units = ""''')
    md('transfer',
       'sqrt 可算平方根。把 pass 換成逐項計算，保持縮排。用 append 把結果加入 sides。再重用 fit 和 errors，自行作圖並標出最偏離的點。比較時只把小數誤差在 1e-12 內的值當作相等。',
       'Use sqrt for square roots. Replace pass with an indented calculation and use append to add each value to sides. Reuse fit and errors, plot your data and mark the worst point. Treat only differences within 1e-12 as numerical ties.')
    code('trial-work','''sides = []
for area in areas:
    # 每次處理一張 / Process one sticker at a time
    pass''')
    code('test-work','''# 寫下你的擬合、逐點誤差和圖 / Add your fit, point errors and plot
my_plot_caption = ""
my_two_decisions = ""''')
    md('submit',
       '留一份手算、一張圖和每一點的殘差。若指定的線超標，能否據此排除所有過零直線？用正方形的兩條邊自訂另一條線檢查。寫下修訂，重新啟動核心，由頭跑一次。',
       'Save a hand calculation, a plot and all residuals. If the specified line fails, does that exclude every line through zero? Construct another line from the two edges and check it. Record a revision, restart the kernel and rerun from the top.',
       '### 自我核對 · Self-check')
    code('report','''my_other_line = ""
my_evidence = ""
my_revision = ""''')
    md('source',
       '改編自 Giordano、Fox、Horton《A First Course in Mathematical Modeling》第五版第 2.2 節第 6 題，印刷第 79 頁。紙帶、貼紙及容差均為自製課堂設定。',
       'Adapted from Giordano, Fox and Horton, A First Course in Mathematical Modeling, fifth edition, section 2.2, problem 6, printed page 79. The strips, stickers and tolerances are original classroom examples.',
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
