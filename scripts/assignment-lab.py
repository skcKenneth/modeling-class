"""Build the output-free bilingual assignment notebook. No network or teacher materials are needed."""
from argparse import ArgumentParser
import json
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT.parent / 'modeling-class-ops' / 'foundation' / 'assignment-lab'
EXERCISE = 'J-04.04-Q01'
TARGET = ROOT / 'public' / 'foundation' / 'practice' / (EXERCISE + '.ipynb')
SKILLS = Path(os.environ.get('CODEX_HOME', Path.home() / '.codex')) / 'skills'


def build():
    WORK.mkdir(exist_ok=True, parents=True)
    for name in ('IPYTHONDIR', 'MPLCONFIGDIR', 'JUPYTER_RUNTIME_DIR', 'JUPYTER_CONFIG_DIR'):
        cache = WORK / name.lower()
        cache.mkdir(exist_ok=True)
        os.environ[name] = str(cache)

    import nbformat as nb
    spec = json.loads((ROOT / 'src/data/colors.json').read_text(encoding='utf-8-sig'))[8]
    swatches = spec[2].split()
    palette = 'mint_sea'
    assert spec[1] == '薄荷淺海藍'
    # These defaults preserve the course palette on machines without the local style library.
    styles = [dict(color='#7C9B8F', marker='o', linestyle='-'),
              dict(color='#7E98AB', marker='s', linestyle='--')]
    helper = SKILLS / 'academic-plotting' / 'scripts'
    if (helper / 'publication_style.py').is_file():
        sys.path.insert(0, str(helper))
        import publication_style as style
        styles = [{**style.series_style(i, palette=palette),
                   'color': style._stroke_color('#'+swatches[2*i])} for i in range(2)]
    assert [s['color'] for s in styles] == ['#7C9B8F','#7E98AB']
    seed = WORK / 'tutorial.ipynb'
    scaffold = SKILLS / 'jupyter-notebook' / 'scripts' / 'new_notebook.py'
    if scaffold.is_file() and not seed.exists():
        subprocess.run([sys.executable, str(scaffold), '--kind', 'tutorial', '--title',
                        '教室分配 / Room assignment', '--out', str(seed)], check=True)
    doc = nb.v4.new_notebook()
    if seed.is_file():
        doc.metadata.update(json.loads(seed.read_text(encoding='utf-8-sig'))['metadata'])
    doc.metadata.kernelspec = dict(name='python3', display_name='Python 3', language='python')
    doc.metadata.language_info = dict(name='python')
    doc.metadata.modeling = dict(unit='9.3', exercise=EXERCISE, kind='tutorial',
                                 palettes=[palette], swatches=swatches)

    def md(key, zh, en, heading=None):
        text = '\n\n'.join(item.strip() for item in (heading, zh, en) if item)
        doc.cells.append(nb.v4.new_markdown_cell(text, id=key))

    def code(key, source):
        compile(source.strip(), key, 'exec')
        doc.cells.append(nb.v4.new_code_cell(source.strip(), id=key))

    md('intro',
       '作品來回送，哪兩隊最值得安排在近一點的房間？先用三隊和三間房算一次，檢查所有可行分配，再到五隊的設計題。只需乘法、加法及列表。',
       'When teams exchange artwork, which teams would benefit most from nearby rooms? Start with three teams and three rooms. Check every feasible assignment before trying five teams. You need multiplication, addition and tables.',
       f"""<div style="border-left:6px solid #{swatches[0]};background:#{swatches[-1]};color:#213e40;padding:10px 16px"><strong>數學建模　/　MATHEMATICAL MODELING　 ·　9.3　 ·　{EXERCISE}</strong></div>

# 哪兩隊應坐得近？
### Which teams should be neighbors?""")
    md('how',
       '另存自己的副本。點選一格後按 Shift + Enter，由上往下執行。改動輸入後由該格向下重跑。遇到 NameError 可重啟核心再全部執行。程式和數據都在檔內，獨立題留給你完成。',
       'Save your own copy. Select a cell and press Shift + Enter, working from the top. After editing an input, rerun from that cell down. For a NameError restart the kernel and run all cells. Code and data are included. Complete the independent task yourself.',
       '**Jupyter / Colab　·　Python 3 + Matplotlib**')
    md('predict',
       '三隊各用一間房。每週第 1、2 隊之間共傳送 6 次，第 1、3 隊 3 次，第 2、3 隊 1 次。房間 A 與 B 每次傳送要 5 分鐘，A 與 C 要 2 分鐘，B 與 C 要 4 分鐘。來回次數已合併，每次的時間不分方向。你會把三隊放在哪裏？',
       'Assign three teams to distinct rooms. Weekly transfers total 6 between teams 1 and 2, 3 between 1 and 3, and 1 between 2 and 3. A transfer takes 5 minutes between rooms A and B, 2 between A and C and 4 between B and C. Counts already include both directions and times are symmetric. Where would you place the teams?',
       '## 1　用紙片排一次 · Predict with paper labels')
    code('predict-work','''# 依第 1、2、3 隊寫房間字母 / Enter rooms in order of teams 1, 2 and 3
first_plan = ""
first_reason = ""''')
    md('encode',
       '把 ABC 讀成第 1 隊在 A、第 2 隊在 B、第 3 隊在 C。ACB 是另一種安排。AAC 則不合要求。每次調動一隊，先檢查有沒有兩隊佔同一間房。下一格用清單記錄數據。每個小括號內最後一項是數值。',
       'ABC assigns team 1 to A, team 2 to B and team 3 to C. ACB is different. AAC is invalid. After moving a team, check for duplicate rooms. In the next cell each parenthesized record ends with a value.',
       '## 2　把名單變成數據 · Explore the data')
    code('inputs','''weekly_12 = 6
links = [(1, 2, weekly_12), (1, 3, 3), (2, 3, 1)]
times = {("A", "B"): 5, ("A", "C"): 2, ("B", "C"): 4}
# 查表 / Look up a pair
print("A ↔ C", times[("A", "C")], "min")''')
    md('index',
       'Python 的位置從 0 開始，所以第 1 隊查第 0 項。要查 C 和 A，先用 sorted 按字母排序，再用 tuple 把兩個字母變成字典的鍵。先手算 ACB 安排下第 1 和第 2 隊每週花多少分鐘。',
       'Python positions start at 0, so team 1 uses position 0. To look up C and A, sorted puts the letters in order and tuple creates the dictionary key. First calculate the weekly minutes for teams 1 and 2 in ACB by hand.')
    code('single','''plan = "ACB"
i, j, count = links[0]
pair = tuple(sorted([plan[i-1], plan[j-1]]))
print(i, j, pair, count, "×", times[pair], "=", count * times[pair], "min/week")''')
    md('formal',
       r'以 $r_i$ 表示第 $i$ 隊的房間，$f_{ij}$ 表示一週兩隊之間的總次數，$d_{ab}$ 表示兩房之間每次所需分鐘。每對的每週分鐘等於次數乘時間。總目標是把 $T=\sum_{i<j}f_{ij}d_{r_i r_j}$ 降至最低。這量度累計工作時間，即使傳送同時進行也逐次計。',
       r'Write $r_i$ for the room of team $i$, $f_{ij}$ for total weekly transfers between two teams and $d_{ab}$ for minutes per transfer between rooms. Multiply count by time for each pair and minimize the sum $T=\sum_{i<j}f_{ij}d_{r_i r_j}$. This measures total work minutes, even when some transfers occur simultaneously.',
       '## 3　逐對加總 · Formalise the total')
    code('score','''def score(plan, links, times):
    assert len(plan) == len(set(plan))  # 每房只用一次 / No repeats
    total = 0
    for i, j, count in links:
        assert 1 <= i < j <= len(plan) and count >= 0
        key = tuple(sorted([plan[i-1], plan[j-1]]))
        total = total + count * times[key]
    return total

print("ABC", score("ABC", links, times))
print("ACB", score("ACB", links, times))''')
    md('why',
       '一對隊伍恰有一個由小至大的編號次序，故列出所有 i 小於 j 的配對，恰好每對出現一次。若原始紀錄是單向次數，則先按方向核對，時間相同時才可把次數合併。請寫下若時間有方向差異，會怎樣修改。',
       'Every pair has exactly one ordering with the smaller team number first. Listing those orderings represents each pair once. If records are directional, check each direction and combine counts only for equal times. Explain how to modify the calculation for unequal times.',
       '## 4　怎知沒有漏算？ · Justify coverage')
    md('proof',
       '第 1 隊有三個位置可選，第 2 隊剩兩個，第 3 隊只剩一個，所以共有 3 × 2 × 1 種。permutations 依次列出所有不重複安排。join 把房間字母連成一行。先不用電腦列一次，再對照。',
       'The first team has three choices, the second two and the last one. This gives 3 × 2 × 1 assignments. The permutations tool lists every ordering without repeats. The join operation joins room letters into a string. List them by hand before checking.')
    code('enumerate','''from itertools import permutations, combinations

arrangements = ["".join(row) for row in permutations("ABC")]
assert len(arrangements) == len(set(arrangements)) == 6
assert [(i, j) for i, j, count in links] == list(combinations([1, 2, 3], 2))
print(arrangements)''')
    md('worked',
       '以預設的 ABC 為例，三對分別花 6 × 5、3 × 2、1 × 4 分鐘，合計 40。換 ACB 後，請先手算三對的總時間。即使勝過 ABC，仍須與餘下四項比較。下面的字典用方案名查分數。',
       'With the original inputs ABC takes 6 × 5, 3 × 2 and 1 × 4 minutes, totaling 40. Calculate the three contributions for ACB before running. Beating ABC still leaves four other comparisons. The dictionary below looks up totals by assignment.',
       '## 5　誰並列第一？ · Worked comparison and ties')
    code('totals','''totals = {}
for order in arrangements:
    totals[order] = score(order, links, times)
    print(order, totals[order])''')
    md('gap',
       '最小值可能屬於幾個方案。先保存所有達到它的方案，再用 set 只保留互不相同的時間。排序後的第二個不同值才用來算差距。若全部同分，次佳差距未定義。',
       'Several assignments can attain the minimum. Keep all of them. Use set to retain distinct times and sort them. The second distinct time defines the gap. If all tie, the gap is undefined.')
    code('leaders','''levels = sorted(set(totals.values()))
best = levels[0]
leaders = [key for key in totals if totals[key] == best]
gap = levels[1] - best if len(levels) > 1 else None
print("最少分鐘 / Minimum", best)
print("全部首選 / All winners", leaders)
print("次佳差距 / Gap", gap)''')
    md('read-chart',
       '橫軸是安排，縱軸是每週累計分鐘。帶斜線的淺綠柱為首選，淺藍為其餘。改動前先記下結果，再將 weekly_12 由 6 改成 3，從輸入格向下重跑。首選數量和次佳差距有何變化？',
       'The horizontal axis gives assignments, the vertical axis weekly work minutes. Hatched mint bars show winners, blue bars the others. Record the original result, change weekly_12 from 6 to 3 and rerun from the inputs. What happens to the number of winners and the gap?')
    code('comparison-plot',f'''import matplotlib.pyplot as plt

# 薄荷淺海藍 / Mint and sea blue
with plt.rc_context({{"font.size": 10, "figure.dpi": 130, "axes.spines.top": False, "axes.spines.right": False}}):
    fig, ax = plt.subplots(figsize=(7.1, 3.8), layout="constrained")
    for k, order in enumerate(arrangements):
        win = order in leaders
        ax.bar(k, totals[order], width=0.64, edgecolor="#354754",
               color={('#'+swatches[0])!r} if win else {('#'+swatches[2])!r},
               hatch="///" if win else None)
        ax.text(k, totals[order] + 0.7, str(totals[order]), ha="center")
    ax.axhline(best, color="#354754", lw=1, ls="--")
    ax.set_xticks(range(6), arrangements)
    ax.set_ylim(0, max(totals.values()) * 1.18)
    ax.set_ylabel("T  (min / week)")
    ax.set_xlabel("Rooms for teams 1, 2, 3")
    plt.show()
    plt.close(fig)''')
    code('change','''my_two_results = ""
why_keeping_all_matters = ""
directional_extension = ""''')
    md('task',
       '到你安排五隊。第 1 至 5 隊各佔一間房，五間房用 A 至 E 表示，依次對應題目的 1 至 5 號房。按下列次序把隊伍和房間分別配對。每週次數已合併雙向，每次時間不分方向。先估計共有幾對、幾種分配，再手算 ABCDE。',
       'Now place five teams in distinct rooms. A through E correspond to rooms 1 through 5 in the problem. Use the pair order below for teams and rooms separately. Weekly counts already cover both directions and minutes are symmetric. Predict the pair count and number of assignments, then check ABCDE by hand.',
       '## 6　五隊教室設計 · Independent five-team design')
    code('task-inputs','''order5 = [(1,2),(1,3),(1,4),(1,5),(2,3),(2,4),(2,5),(3,4),(3,5),(4,5)]
weekly5 = [7, 1, 5, 4, 2, 3, 8, 5, 6, 2]
minutes5 = [2, 6, 3, 7, 4, 8, 1, 4, 5, 3]
rooms5 = "ABCDE"
# 驗證一列的對應關係 / Check one row of the input mapping
print(order5[0], weekly5[0], "transfers / week", minutes5[0], "min / transfer")''')
    md('task-guide',
       '先把 order5 與 weekly5 逐項合併，再把分鐘數填到以房間字母作鍵的字典。可試 zip 將兩個等長清單逐項配對。檢查資料長度及所有鍵。提交一個人手核對例、所有並列首選及與下一個不同時間的差距。',
       'Match order5 with weekly5 and build a time dictionary keyed by room letters. Try zip to pair two equal-length lists. Check lengths and keys. Submit a hand check, every tied winner and the gap to the next distinct time.')
    code('task-work','''# 自行建立 links5 和 times5，再核對手算值。
# Build links5 and times5, then check your hand calculation.
''')
    code('search-work','''# 列出所有合規分配，再檢查有否重複。
# List the feasible assignments and check for duplicates.
''')
    md('audit',
       '試把所有次數同時加倍。先用公式說明總時間和排名應怎樣變，再用程式核對。若每次傳送可在不同距離的路線中自行轉道，題目還需要甚麼資料？寫清目前各對分鐘是指定的直接傳送時間。',
       'Double all weekly counts. Use the formula to predict the effect on times and ranks, then verify in code. If indirect routes were allowed, what other information would you need? State that the current times are stipulated direct transfer times.',
       '### 核對和限制 · Checks and limits')
    code('submission','''my_plan = ""
my_check = ""
my_limit = ""''')
    md('source',
       '改編自姜啟源、謝金星、葉俊《數學模型》第五版第 4.4 節，印刷第 117 頁。三隊及五隊均使用自製數據，未量度校園實際路程。',
       'Adapted from Jiang, Xie and Ye, Mathematical Models, fifth edition, section 4.4, printed page 117. Both the three-team and five-team data are constructed. No campus routes were measured.',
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
