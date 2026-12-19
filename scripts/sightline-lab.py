"""Build the output-free bilingual sightline notebook. No network or teacher materials are needed."""
from argparse import ArgumentParser
import json
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT.parent / 'modeling-class-ops' / 'foundation' / 'sightline-lab'
EXERCISE = 'J-03.08-Q01'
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
                        '放映廳的視線 / Theatre sightlines', '--out', str(seed)], check=True)
    doc = nb.v4.new_notebook()
    if seed.is_file():
        doc.metadata.update(json.loads(seed.read_text(encoding='utf-8-sig'))['metadata'])
    doc.metadata.kernelspec = dict(name='python3', display_name='Python 3', language='python')
    doc.metadata.language_info = dict(name='python')
    doc.metadata.modeling = dict(unit='5.3', exercise=EXERCISE, kind='tutorial',
                                 palettes=[palette], swatches=swatches)

    def md(key, zh, en, heading=None):
        text = '\n\n'.join(item.strip() for item in (heading, zh, en) if item)
        doc.cells.append(nb.v4.new_markdown_cell(text, id=key))

    def code(key, source):
        compile(source.strip(), key, 'exec')
        doc.cells.append(nb.v4.new_code_cell(source.strip(), id=key))

    md('intro',
       '同一塊銀幕，前排看得比較大，後排就一定看得比較清楚嗎？先用六排小劇場追蹤兩條視線，最後獨立替十六排的放映廳選擇設定。你會檢查仰角、視角和前排遮擋，並說明自己的選擇。',
       'Does sitting farther back always make a screen easier to see? Trace two rays in a six-row theatre, then choose settings for a separate sixteen-row hall. You will check elevation, viewing angle and obstruction before defending your choice.',
       f"""<div style="border-left:6px solid #{swatches[0]};background:#{swatches[-1]};color:#22384f;padding:10px 16px"><strong>數學建模　/　MATHEMATICAL MODELING　 ·　5.3　 ·　{EXERCISE}</strong></div>

# 最後一排看得到銀幕下緣嗎？
### Can the back row see the bottom of the screen?""")
    md('how',
       '先另存副本。用 Shift + Enter 由上到下執行。雙擊程式格可編輯。改一個數值後，由該格向下重跑。下文會解釋反正切，無需微積分。若畫面出現 NameError，重新啟動核心並執行全部程式格。',
       'Save a copy. Press Shift + Enter from the top. Double-click a code cell to edit. After changing an input, rerun from that cell down. We introduce inverse tangent here. No calculus is needed. For a NameError, restart the kernel and run all cells.',
       '**Jupyter / Colab　·　Python 3 + Matplotlib**')
    md('predict',
       '想像地台完全水平。觀眾高度相同，銀幕下緣高於他們的眼睛。前排和最後一排，誰看銀幕上緣的仰角較大？誰較容易被前面的人遮住？在引號中記下猜想。',
       'Imagine a flat floor with equally tall spectators. The screen starts above eye level. Which row looks up farther to see the top? Which is more likely to be blocked? Record your predictions inside the quotes.',
       '## 1　先作判斷 · Predict')
    code('prediction','''my_prediction = ""
my_reason = ""''')
    md('explore',
       '小劇場的銀幕下緣在 1.9 米，上緣在 4 米。第一排離幕 4.5 米，後面每隔 0.9 米有一排。眼睛高於地台 1.2 米，頭頂比眼睛高 0.10 米。先比較水平地面和 8 度斜台。這些都是示範值。',
       'In our demonstration the screen runs from 1.9 to 4 metres high. The front row is 4.5 metres away. Rows are spaced by 0.9 metres horizontally. Eyes are 1.2 metres above the platform and heads extend 0.10 metres higher. Compare a flat floor with an 8-degree slope.',
       '## 2　由座位畫出視線 · Explore the geometry')
    code('inputs','''import math
import statistics
import matplotlib.pyplot as plt

# 等號右方是儲存的數值 / Names store values
slope_deg = 8
rows = 6
pitch = 0.9
front = 4.5
eye_level = 1.2
head = 0.10
bottom = 1.9
height = 2.1

assert 0 <= slope_deg <= 16
assert rows >= 2 and front > 0 and pitch > 0 and height > 0''')
    md('row-guide',
       'Python 由 0 開始編號。第六排的編號是 5。每向後走一排，水平距離增加一個排距，眼睛高度上升「排距 × 坡角的正切」。正切是直角三角形的升幅除以水平長度。math.tan 要輸入弧度，所以先用 math.radians 轉換。',
       'Python counts from zero. The sixth row has index five. Moving back one row adds one pitch to horizontal distance. Eye height rises by pitch times the tangent of the slope. Tangent means rise divided by horizontal run. Convert degrees to radians before using math.tan.')
    code('position','''def seat(i, slope):
    distance = front + i * pitch
    eye = eye_level + i * pitch * math.tan(math.radians(slope))
    return distance, eye

# range(rows) 由 0 起，最後是 rows-1 / Count from 0 through rows-1
print("排 / Row    距離 / D (m)    眼高 / E (m)")
for i in range(rows):
    D, E = seat(i, slope_deg)
    print(i+1, "          ", round(D, 2), "          ", round(E, 3))''')
    md('plot-note',
       '下圖是側面圖，橫軸是離幕距離，縱軸是高度，單位均為米。直條是銀幕，點是眼睛，短線延伸至頭頂。實線和虛線分別通往銀幕上緣和下緣。先用眼睛估計虛線有沒有穿過前排頭部，下一節再計數。',
       'In this side view, horizontal distance from the screen and height are in metres. The vertical bar marks the screen, dots mark eyes and short strokes extend to head tops. Solid and dashed rays reach the upper and lower edges. Predict whether the dashed ray intersects a head before calculating.')
    code('diagram',f'''# 海鹽珊瑚 / Salt and coral
ink = {styles[0]['color']!r}
accent = {styles[1]['color']!r}
with plt.rc_context({{"font.size": 10, "axes.spines.top": False, "axes.spines.right": False, "figure.dpi": 130}}):
    fig, ax = plt.subplots(figsize=(7.2, 3.7), layout="constrained")
    ax.vlines(0, bottom, bottom + height, color="#23374e", linewidth=6)
    for i in range(rows):
        D, E = seat(i, slope_deg)
        ax.vlines(D, E, E + head, color="#243546", lw=3)
        ax.plot(D, E, "o", color="#243546", markersize=4)
        ax.text(D, E-0.22, str(i+1), ha="center", va="top")
    back_D, back_E = seat(rows-1, slope_deg)
    ax.plot([0, back_D], [bottom + height, back_E], color=ink, lw=2)
    ax.plot([0, back_D], [bottom, back_E], color=accent, lw=2, ls="--")
    ax.set(xlabel="D (m)", ylabel="z (m)", xlim=(-0.35, back_D+0.45), ylim=(0.4, max(bottom+height,back_E)+0.4))
    ax.set_aspect("equal", adjustable="box")
    ax.grid(axis="y", alpha=0.18)
    plt.show()
    plt.close(fig)''')
    md('angles',
       r'某一排眼高 $E$，距離 $D>0$，望向高度 $z$ 的斜率是 $(z-E)/D$。反正切把斜率轉回角度。水平是零，向下看是負角。上緣角 $\beta$ 和下緣角 $\gamma$ 要用同一條水平線量度。兩者之差 $\alpha=\beta-\gamma$ 才是整塊銀幕佔去的視角。',
       r'At eye height $E$ and distance $D>0$, the slope toward height $z$ is $(z-E)/D$. Inverse tangent converts the slope into an angle. Looking straight ahead gives zero. Looking down gives a negative angle. Measure both upper angle $\beta$ and lower angle $\gamma$ from the same horizontal. Their difference $\alpha=\beta-\gamma$ is the angle occupied by the screen.',
       '## 3　把視線變成角度 · Formalise')
    code('angle-rule','''def angle(z, distance, eye):
    return math.degrees(math.atan((z - eye) / distance))

# 手算兩個特例 / Check a horizontal ray and a 45-degree ray
assert angle(2, 3, 2) == 0
assert math.isclose(angle(5, 3, 2), 45)
print("向下望 / Looking down", angle(1, 1, 2))''')
    md('proof',
       r'由觀眾向銀幕前移一個排距 $q$，只走了整段水平距離的 $q/D$。兩個直角三角形有同一斜率，所以視線高度也只改變總高差的同一比例。到達前一排時，望下緣的直線高度為 $E+(b-E)q/D$，其中 $b$ 是銀幕下緣。減去前一排頭頂高度，餘下的就是淨空。若淨空為零，視線剛碰頭頂。',
       r'Move one pitch $q$ toward the screen. That covers the fraction $q/D$ of the horizontal distance. The two right triangles share a slope, so height also changes by that fraction of the total difference. The lower ray reaches the preceding row at $E+(b-E)q/D$ where $b$ is the screen bottom. Subtract the preceding head height for clearance. Zero means the ray touches the head.',
       '## 4　為何只用相似三角形就夠？ · Justify with similar triangles')
    code('gap','''def gap(i, slope):
    if i == 0:
        return None  # 前面沒有人 / No preceding head
    D, E = seat(i, slope)
    previous_D, previous_E = seat(i-1, slope)
    ray = E + (bottom-E) * pitch / D
    # 從銀幕方向重算 / Check by starting at the screen
    assert math.isclose(ray, bottom + (E-bottom) * previous_D / D)
    return ray - (previous_E + head)

print("末排淨空 / Last clearance (mm)", round(1000*gap(rows-1, slope_deg), 2))''')
    md('example',
       r'水平地台最後一排離幕 9 米，眼高 1.2 米。前移 0.9 米後視線高度是 $1.2+(1.9-1.2)\times0.9/9=1.27$ 米，前一排頭頂在 1.30 米，因此淨空為負 30 毫米。請比較另一個坡角。程式中的 None 表示首排沒有前排可比較。',
       r'On a flat floor the back row is 9 m from the screen with eyes at 1.2 m. Moving 0.9 m forward gives ray height $1.2+(1.9-1.2)\times0.9/9=1.27$ m, below the preceding head at 1.30 m by 30 mm. Compare another slope. None means that the first row has no head in front.',
       '## 5　用手算檢查程式 · Worked comparison')
    code('check-gap','''assert gap(0, 0) is None
assert math.isclose(gap(5, 0), -0.03, abs_tol=1e-10)
print("水平 / Flat (mm)", round(1000*gap(5, 0), 2))''')
    md('lists',
       '建立一張逐排表。中括號表示清單，append 把一筆新數字加到清單尾。用兩個清單保存角度，另一個只存有前排的淨空數值。',
       'Build a row table. Square brackets start a list and append adds a value. Store angles in two lists. A third list keeps clearances only for rows with a predecessor.')
    code('evaluate','''def evaluate(slope):
    upper, views, gaps = [], [], []
    for i in range(rows):
        D, E = seat(i, slope)
        beta = angle(bottom + height, D, E)
        gamma = angle(bottom, D, E)
        upper.append(beta)
        views.append(beta - gamma)
        if i > 0:
            gaps.append(gap(i, slope))
    return upper, views, gaps

upper, views, gaps = evaluate(slope_deg)
assert len(views) == rows and len(gaps) == rows-1
for i in range(rows):
    print(i+1, "上緣 / top", round(upper[i], 2), "視角 / view", round(views[i], 2))''')
    md('metrics',
       r'我們希望視角夠大，也希望各排差距小。示範評分為平均視角除以樣本標準差。把每個角度減平均，平方後相加，再除以排數減一並開平方，就得到樣本標準差。若所有角度相同，分母為零，應另列。小劇場暫用 35° 作為上緣仰角限制，另要求每個淨空都大於零。先核對可行性，才比較評分。',
       'We want generous views with little variation. Divide the mean view by the sample standard deviation. Subtract the mean from each angle, square and sum the differences, divide by one less than the number of rows and take the square root. Treat a zero denominator separately. This example limits upper elevation to 35° and requires positive clearance. Compare scores only after checking feasibility.')
    code('metrics-test','''for slope in (0, slope_deg):
    top, view, clearance = evaluate(slope)
    passed = max(top) <= 35 and min(clearance) > 0
    sd = statistics.stdev(view)
    score = statistics.mean(view) / sd if sd > 0 else None
    print("坡角 / Slope", slope, "淨空 / Min mm", round(min(clearance)*1000, 2))
    print("通過 / Feasible", passed, "比值 / Ratio", score)''')
    md('second-plot',
       '左圖逐排比較視角，右圖看視線離頭頂多少毫米。虛線橫軸表示剛好接觸。把坡角由 8 改為 4，從輸入格重跑，寫下一個保持不變及一個改變的量。',
       'Compare viewing angles by row on the left and clearance in millimetres on the right. The horizontal dashed line means contact. Change the slope from 8 to 4 in the inputs and rerun. Identify one quantity that stays constant and one that changes.')
    code('profiles',f'''styles = {styles!r}
with plt.rc_context({{"font.size": 10, "axes.spines.top": False, "axes.spines.right": False, "figure.dpi": 130}}):
    fig, axes = plt.subplots(1, 2, figsize=(7.6, 3.45), layout="constrained")
    for j, slope in enumerate((0, slope_deg)):
        top, view, clearance = evaluate(slope)
        axes[0].plot(range(1, rows+1), view, label=str(slope)+"°", **styles[j])
        axes[1].plot(range(2, rows+1), [1000*g for g in clearance], **styles[j])
    axes[1].axhline(0, color="#303f4b", ls="--", lw=1)
    axes[0].set(ylabel="View (°)", xlabel="Row", xticks=range(1, rows+1))
    axes[1].set(ylabel="Clearance (mm)", xlabel="Row", xticks=range(2, rows+1))
    axes[0].legend(frameon=False)
    for ax in axes:
        ax.grid(axis="y", alpha=0.18)
    plt.show()
    plt.close(fig)''')
    code('reasoning','''unchanged = ""
changed = ""
why = ""''')
    md('practice',
       '另開一個十六排放映廳模型。把眼高、排距、幕高等改成函式的輸入，避免沿用六排示範的全域變數。為每個選擇列出最大仰角、最小淨空、平均視角和標準差。先用一組手算，然後用兩個迴圈試齊全部組合。',
       'Start a separate sixteen-row model. Pass eye level, pitch, screen height and other dimensions into a new function to avoid reusing the six-row globals. Record maximum elevation, least clearance, mean viewing angle and standard deviation. Check one setting by hand, then use two loops to try all combinations.',
       '## 6　獨立設計 · Independent investigation')
    code('trial-input','''# 獨立題條件 / Independent problem inputs
trial_rows = 16
trial_height = 2.5
trial_pitch = 0.8
trial_eye = 1.1
trial_head = 0.10
trial_distance = 6.0
bottom_options = [n / 10 for n in range(20, 31)]
slope_options = list(range(10, 21))
limits = [30.0, 30.5]''')
    md('trial-brief',
       '對全部排同時施加仰角上限。任何前排遮擋都要剔除，沒有前排的座位除外。分別報告兩種上限下的可行組數及最高比值設計。附一組失敗例，保留未取整的淨空供檢查。',
       'Apply each upper limit to every row. Reject any obstruction, excluding the row without a predecessor from clearance tests. For each cap report the number of feasible settings and the highest ratio among them. Include a failed example and retain unrounded clearances.')
    code('trial-formulate','''# 在此建立新函式並驗證一排 / Define your new function and check one row
my_hand_check = ""''')
    code('trial-grid','''# 在此儲存每個候選的檢查紀錄 / Record the checks for each candidate here
my_trials = []
my_rejected_example = ""''')
    code('trial-plot','''# 在此畫出你選的方案，標示限制及單位 / Plot your choices with limits and units
my_figure_caption = ""''')
    md('submit',
       '重啟核心並執行全部。檢查 16 排是否只有 15 個淨空值，毫米和米有沒有混用，評分是否只在可行方案之間比較。若實際眼高有差異，哪一個結論最脆弱？在最後一格作答，保留初稿。',
       'Restart the kernel and run all cells. Check for exactly 15 clearance values across 16 rows, consistent metres and millimetres, and ranking only among feasible candidates. Which conclusion would be most sensitive to unequal spectator heights? Keep your first attempt and respond below.')
    code('trial-decision','''my_recommendation = ""
my_evidence = ""
my_limitation = ""
my_revision = ""''')
    md('source',
       '改編自姜啟源、謝金星、葉俊《數學模型》第五版第 3.8 節，印刷第 86 至 90 頁。六排小劇場是自製示範，十六排是課堂幾何模型，並無實地測量。',
       'Adapted from Jiang, Xie and Ye, Mathematical Models, fifth edition, section 3.8, printed pages 86–90. The six-row example is original. The sixteen-row exercise uses classroom geometry without field measurements.',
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
