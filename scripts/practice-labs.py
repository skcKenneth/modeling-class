"""Build and check bilingual practice notebooks from the course palettes."""
from argparse import ArgumentParser
from pathlib import Path
import json
import os
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT.parent / 'modeling-class-ops' / 'foundation' / 'practice-labs'
SKILLS = Path(os.environ.get('CODEX_HOME', Path.home() / '.codex')) / 'skills'
OUT = ROOT / 'public' / 'foundation' / 'practice'
PALETTES = {
    '4': ('孔雀霧金 × 勃艮第灰', ['peacock_gold', 'burgundy_gray'], ['#AD9152', '#526879']),
    '5': ('海鹽珊瑚', ['salt_coral'], ['#5878A6', '#C2848A']),
    '8': ('靛紫冰橙 × 勃艮第灰', ['indigo_orange', 'burgundy_gray'], ['#C0895D', '#713E50']),
    '11': ('霧藍青瓷 × 紫煙薄荷', ['mist_porcelain', 'violet_mint'], ['#6B9B8F', '#8F80AE'])
}


def build(uid, unit, heading, title, write_lesson):
    import nbformat as nb

    ch = unit.split('.')[0]
    spec = json.loads((ROOT/'src/data/colors.json').read_text(encoding='utf-8-sig'))[int(ch)-1]
    swatches = spec[2].split()
    name, palettes, colours = PALETTES[ch]
    assert name == spec[1]
    library = SKILLS/'academic-plotting'/'scripts'
    if (library/'publication_style.py').is_file():
        sys.path.insert(0, str(library))
        import publication_style as style
        assert [style._stroke_color('#'+swatches[i]) for i in (0, 2)] == colours
        for i, palette in enumerate(palettes):
            style.series_style(i, palette=palette)
    source = CACHE/(uid+'-tutorial.ipynb')
    scaffold = SKILLS/'jupyter-notebook'/'scripts'/'new_notebook.py'
    if scaffold.is_file() and not source.exists():
        subprocess.run([sys.executable, str(scaffold), '--kind', 'tutorial', '--title',
                        heading+' / '+title, '--out', str(source)], check=True)
    doc = nb.v4.new_notebook()
    if source.is_file():
        doc.metadata.update(json.loads(source.read_text(encoding='utf-8-sig'))['metadata'])
    doc.metadata.kernelspec = dict(name='python3', language='python', display_name='Python 3')
    doc.metadata.language_info = dict(name='python')
    doc.metadata.modeling = dict(kind='tutorial', exercise=uid, unit=unit, palettes=palettes, swatches=swatches)

    def md(key, zh, en, section=None):
        assert re.search('[一-鿿]', zh) and re.search('[a-zA-Z]', en)
        if key == 'intro':
            section = f"""<div style="border-left:6px solid #{swatches[0]};background:#{swatches[-1]};color:#22384f;padding:10px 16px"><strong>數學建模　/　MATHEMATICAL MODELING　 ·　{unit}　 ·　{uid}</strong></div>

# {heading}
### {title}"""
        if key == 'observed-rows':
            text = ('<details>\n<summary>記下預測後才展開 · Open after predicting</summary>\n'
                    + '<p>'+zh+'</p>\n<p>'+en+'</p>\n</details>')
        else:
            text = '\n\n'.join(z.strip() for z in (section, zh, en) if z)
        doc.cells.append(nb.v4.new_markdown_cell(text, id=key))
        if key == 'intro':
            md('how',
               '另存一份副本，用 Python 3 核心和 Matplotlib。按 Shift + Enter 逐格執行。等號把數值記在一個名稱下，print 顯示結果。改動一格後，由該格向下重新執行。可先在雙引號之間寫下預測。',
               'Save a copy and use a Python 3 kernel with Matplotlib. Run each cell with Shift + Enter. An equals sign stores a value under a name and print displays it. Rerun from the first edited cell downward. Write your prediction inside the quotes.')

    def code(key, text):
        if key == 'plot-work':
            text = ('import matplotlib.pyplot as plt\n\n# 章色 · Chapter palette\n'
                    + f'ink, accent = {colours!r}\n'+text)
        compile(text.strip(), key, 'exec')
        doc.cells.append(nb.v4.new_code_cell(text.strip(), id=key))

    write_lesson(md, code)
    ids = {c.id for c in doc.cells}
    assert len(ids) == len(doc.cells)
    assert {'intro', 'inputs', 'plot-work', 'trial-work', 'report', 'source'} <= ids
    assert len([c for c in doc.cells if c.source.startswith('## ')]) == 6
    assert all(not c.outputs and c.execution_count is None for c in doc.cells if c.cell_type=='code')
    nb.validate(doc)
    return nb.writes(doc).encode('utf-8')+b'\n'


def dial(md, code):
    md('intro',
       '展覽桌上沒有電源。兩個紙圈只會轉動，怎樣把它們變成計算器？先做一個小型乘法盤，然後自己設計估計道具質量的刻度。這一課會用到對數，先從「加倍幾次」開始。',
       'An exhibit table has no power supply. Can two turning paper circles become a calculator? Build a simple product dial before designing your own mass scale. We will meet logarithms by counting doublings.')
    md('hook',
       '一包有 a 枚貼紙，共有 b 包。a 和 b 都只能是 1、2 或 3。先用口算預測 a=2、b=3 的總數。若圓盤把兩個普通數字的刻度直接相加，會得到甚麼？',
       'There are a stickers per pack and b packs. Each count can be 1, 2 or 3. Predict the total for a=2 and b=3 mentally. What happens if a dial simply adds two ordinary scales?',
       '## 1　兩次轉動 · Two turns')
    code('prediction','''my_product = ""
my_sum = ""''')
    md('explore',
       'Python 用 * 表示乘法、** 表示次方。下面用翻倍次數標記 1、2、4、8。math.log2 反過來問，2 的多少次方等於這個數？先在紙上從 1 走到 2，再從 2 走到 8。',
       'Python uses * for multiplication and ** for powers. Mark 1, 2, 4 and 8 by their doubling counts. The function math.log2 asks which power of two produces a given number. Trace a move from 1 to 2 and then from 2 to 8.',
       '## 2　數一數翻了幾倍 · Count doublings')
    code('inputs','''import math

a = 2
b = 3
for power in [0, 1, 2, 3]:
    value = 2**power
    print(value, math.log2(value))
print("相加 / Sum", a + b)
print("相乘 / Product", a * b)''')
    md('theory',
       r"""寫成 $a=2^p$、$b=2^q$。即使沒有整整翻一倍，也能用小數表示次數，例如 $\log_2 3$ 介乎 1 和 2。用 90° 代表一次翻倍，刻度位置就是 $90\log_2 a$。圓盤由正上方起順時針量角。""",
       r"""Write $a=2^p$ and $b=2^q$. The doubling count may be fractional. For instance $\log_2 3$ lies between 1 and 2. Allocate 90° to one doubling, so a mark sits at $90\log_2 a$. Measure clockwise from the top.""",
       '## 3　給倍數一個角度 · Give each factor an angle')
    code('marks','''def angle(value):
    if value <= 0:
        raise ValueError("輸入要為正 / Use a positive input")
    return 90 * math.log2(value)

for value in range(1, 10):
    print(value, round(angle(value), 2))''')
    md('proof',
       r"""同底數的冪相乘會把指數相加，所以 $ab=2^p 2^q=2^{p+q}$。取以 2 為底的對數，得到 $\log_2(ab)=p+q$。刻度依次轉兩次便到乘積的位置。若 1 和 16 都在同一圈，兩者相差多少度？為何示範只做到 9？""",
       r"""Products of powers with a common base add exponents, so $ab=2^p 2^q=2^{p+q}$. Taking base-two logs gives $\log_2(ab)=p+q$. Two successive turns reach the product mark. How many degrees separate 1 and 16? Why stop at 9 for this example?""",
       '## 4　用指數律解釋 · Prove it with powers')
    code('check','''for first in [1, 2, 3]:
    for second in [1, 2, 3]:
        turns = angle(first) + angle(second)
        assert turns < 360
        assert abs(turns - angle(first*second)) < 1e-10
print("九組位置吻合 / Nine positions agree")''')
    md('example',
       '先在底盤找到 a，讓活動盤的 1 指向它。沿活動盤找到 b，向外讀取乘積。下面用 2 的次方把角度還原成數值。round 只用來顯示，後面仍以原來的數值計算。',
       'Locate a on the base. Set the rotating 1 mark to point at a. Find b on the rotor and read the product outward. The next cell converts the final angle back with powers of two. The round function only shortens the display.',
       '## 5　貼紙乘法盤 · Worked sticker dial')
    code('readout','''turn_a = angle(a)
turn_b = angle(b)
total_turn = turn_a + turn_b
reading = 2**(total_turn/90)
print(turn_a, turn_b, total_turn)
print("讀數 / Reading", round(reading, 3))''')
    md('chart',
       '左圖外圈標總數，內圈標 b 的選擇。虛線是起始對準位置，實線是最後讀數。右圖把同一次轉動拉直，先走深色段再走淺色段。程式用弧度畫圓，math.radians 把度轉成弧度。',
       'The outer ring at left marks totals. The inner ring shows choices for b. The dashed ray aligns the start and the solid ray reads the result. The right panel unwraps the turns, dark segment first. Python draws circles in radians, so math.radians converts degrees.')
    code('plot-work','''def xy(radius, degrees):
    t = math.radians(degrees)
    return radius*math.sin(t), radius*math.cos(t)

with plt.rc_context({"figure.dpi": 132, "font.size": 10}):
    fig, (face, track) = plt.subplots(1, 2, figsize=(8.3, 3.9), layout="constrained")
    face.set(aspect="equal", xlim=(-1.25, 1.25), ylim=(-1.25, 1.25))
    face.axis("off")
    for radius, color in [(1, ink), (0.66, accent)]:
        face.add_patch(plt.Circle((0, 0), radius, fill=False, color=color))
    for value in range(1, 10):
        face.text(*xy(1.13, angle(value)), str(value), ha="center", va="center")
    for value in [1, 2, 3]:
        face.text(*xy(0.53, turn_a+angle(value)), str(value), ha="center", va="center",
                  bbox={"facecolor": "white", "edgecolor": "none", "pad": 1})
    for deg, color, line in [(turn_a, accent, "--"), (total_turn, ink, "-")]:
        x, y = xy(1, deg)
        face.plot([0, x], [0, y], color=color, linestyle=line, lw=2)
    face.plot(0, 0, "o", color=ink)
    face.set_title("a = " + str(a) + "     b = " + str(b))
    track.plot([0, turn_a], [0, 0], "o-", lw=4, color=ink, label="a")
    track.plot([turn_a, total_turn], [0, 0], "s--", lw=3, color=accent, label="b")
    track.axvline(total_turn, color="#35404b", linestyle=":")
    track.set(xlim=(-10, 370), ylim=(-1, 1), yticks=[], xticks=[0, 90, 180, 270, 360],
              xlabel="Angle (degrees)", title="Product = " + str(round(reading)))
    track.spines[["top", "right", "left"]].set_visible(False)
    track.legend(frameon=False, loc="upper left")
    plt.show()
    plt.close(fig)''')
    md('revise',
       '把 a 改成 3，b 仍為 3，再把兩者都改成 1。試讀最大和最小值。假設總角度多讀 2°，相對誤差會因原來的乘積而不同嗎？把結果與第一次比較。',
       'Set a to 3 with b still 3, then set both to 1. Read the largest and smallest products. If you read 2° too high, does relative error depend on the original product? Compare with your first run.')
    code('error','''shifted = 2**((total_turn+2)/90)
print("百分比 / Percent", 100*(shifted/reading-1))
my_comparison = ""''')
    md('challenge',
       r"""改為設計道具質量圓盤。長度 $10\le L\le25$ cm，最大周長 $5\le G\le10$ cm，質量 $M=LG^2/10$ g，輸入用厘米數值。找最小和最大質量。自訂每次翻倍要轉多少度，使兩端不會重疊。把各量除以自己的最小值後，周長的翻倍需貢獻多少次轉角？""",
       r"""Design a prop mass dial. Length $10\le L\le25$ cm, maximum girth $5\le G\le10$ cm and mass $M=LG^2/10$ g with inputs in cm. Find the output limits. Choose degrees per doubling so the endpoints stay distinct. Normalize each quantity by its minimum. How many turns does one doubling of girth contribute?""",
       '## 6　設計自己的圓盤 · Design your dial')
    code('prop-data','''length_range = (10, 25)
girth_range = (5, 10)
trials = [(18, 7.5), (17.3, 8.2)]
my_angle_budget = ""
my_scale_rule = ""''')
    md('transfer',
       '用兩個輸入的角度相加讀數，自訂一組有限刻度做查表盤。畫出底盤和活動盤，寫下哪一格與哪一格對準。把 pass 換成你的試讀程式。用公式直算值作比較，不能只比較兩個近似值。',
       'Add the two input angles to read the result. Make a second wheel with a finite lookup grid. Draw the base and rotor and label the alignment marks. Replace pass with the test code. Compare each reading to direct calculation, since two approximations might agree and both be wrong.')
    code('trial-work','''for length, girth in trials:
    # 比較直算、連續盤、查表盤 / Compare direct, rotating and grid readings
    pass''')
    md('submit',
       '提交四個範圍角落、兩組試讀及正負角度偏差。每組記下百分比誤差，判斷可否守住 3%。說明紙上刻度太密或超過量程時應如何處理。請同伴按你的說明試讀，若尚未試印便註明只做了模擬。重啟核心再執行。',
       'Report the four range corners, two trials and positive and negative angle errors. Record percentage errors against 3%. Explain crowded marks and out-of-range readings. Invite a peer to try your instructions. Label simulation-only work if no paper trial has occurred. Restart the kernel and rerun.',
       '### 自我核對 · Self-check')
    code('report','''my_bound = ""
my_grid_tradeoff = ""
my_evidence = ""
my_revision = ""''')
    md('source',
       '改編自 Giordano、Fox、Horton《A First Course in Mathematical Modeling》第五版第 2.3 節第 6 題，印刷第 92 頁。貼紙、道具和公制係數均為校本示例。',
       'Adapted from Giordano, Fox and Horton, A First Course in Mathematical Modeling, fifth edition, section 2.3, problem 6, printed page 92. Stickers, props and the metric coefficient were chosen for this class.',
       '### 來源 · Source')


def gallery(md, code):
    md('intro',
       '一張只畫到第 25 週的圖，足以證明額度永遠用不完嗎？先替影像工作室比較兩種記帳次序。再為虛擬畫廊寫第一個找「首次用盡」的程式。',
       'Can a plot ending at week 25 prove that credits last forever? Compare two update orders for a video studio. Then write a first depletion test for a virtual gallery.')
    md('hook',
       '工作室起初有 50 點剪輯額度。每週折減一成，另扣 4 點。甲先折減才扣點，乙先扣點才折減。兩者的額度都不低於零。你想採用哪種次序？先寫下第一週結餘。',
       'A studio starts with 50 editing credits. Each week credits shrink by 10% and a further 4 credits are charged. A shrinks first and B charges first. Neither balance may fall below zero. Which order do you prefer? Predict both week-one balances.',
       '## 1　順序有影響嗎？ · Does order matter?')
    code('guess','''my_first_A = ""
my_first_B = ""
my_reason = ""''')
    md('explore',
       '折減一成即保留九成。max 取較大的數。先試兩個原始值，再看截為零會怎樣。負的原始值代表這一步不夠扣。',
       'Losing 10% leaves 90%. The function max takes the larger number. Try the two raw values before applying the floor. A negative raw result means a shortfall in that step.',
       '## 2　先做一步 · Work one update')
    code('inputs','''balance = 50
factor = 0.9
fee = 4
raw_A = factor * balance - fee
raw_B = factor * (balance - fee)
print("A", raw_A, max(0, raw_A))
print("B", raw_B, max(0, raw_B))''')
    md('theory',
       r"""以 $x_n$ 表示第 n 週結餘，$r$ 是保留比例，$f$ 是扣點。把這週結餘代入右邊就可求下週的值。這種規則稱為遞推。甲與乙分別是

$$A(x)=\max(0,rx-f)$$

$$B(x)=\max(0,r(x-f))$$

留意週 0 是初始值。下方用函數將規則與週數分開，return 表示交回結果。""",
       r"""Let $x_n$ be the balance at week n, r the retained fraction and f the fee. Substituting this week's balance gives the next. This is a recurrence. The two formulas describe A and B. Week zero is the initial value. The functions below keep the rules separate from the clock. The word return sends back a result.""",
       '## 3　把規則寫成函數 · Turn a rule into a function')
    code('rules','''def shrink_first(x):
    return max(0, factor*x - fee)

def charge_first(x):
    return max(0, factor*(x - fee))

for x in [balance, 4, 0]:
    print(x, shrink_first(x), charge_first(x))''')
    md('proof',
       r"""未截零之前，用乙減甲得到 $r(x-f)-(rx-f)=f(1-r)$。對 $0<r<1$ 及 $f>0$，乙較高。截零會保留大小次序，但可能令兩者相等。想證明每週都是乙不少於甲，還需要一個理由，有沒有一條規則會把較大的輸入排到較小的輸入之下？""",
       r"""Before flooring, B minus A equals $r(x-f)-(rx-f)=f(1-r)$. For $0<r<1$ and $f>0$, B is higher. Flooring preserves order but may turn a strict advantage into a tie. To extend this to every week we also need to know whether larger inputs can give smaller outputs.""",
       '## 4　證明不能只看第一週 · Beyond week one')
    md('induction',
       '兩條規則都不會把較大的輸入排到較小輸入之下。如果本週乙不少於甲，先對兩個結餘用乙的規則，再利用同一輸入下乙不少於甲，就知道下週也如此。初始相等，便可逐週推下去。以下只作有限檢查。',
       'Both rules preserve input order. If B has at least A’s balance now, apply B’s rule to both values and use the same-input comparison. B will again have at least A’s balance next week. They start equal, so repeat the argument. The code only checks a finite sample.')
    code('order-check','''for x in range(51):
    assert charge_first(x) >= shrink_first(x)
print("已檢查 / Inputs checked", 51)''')
    md('example',
       '用列表依序保存每週結餘。values[-1] 是最近一次結餘，append 增加一筆。enumerate 同時讀出週數和數值。函數在遇到第一個零時交回週數，找不到便回傳 None。None 只表示目前觀察期內未找到。',
       'Store weekly balances in a list. The last entry is values[-1] and append adds a reading. The function enumerate provides both the week and its value. Return the first zero week if found. None means the observed window had no zero.',
       '## 5　找出第一個零 · Locate the first zero')
    code('trace','''def path(rule, weeks):
    values = [balance]
    for week in range(weeks):
        values.append(rule(values[-1]))
    return values

def first_zero(values):
    for week, value in enumerate(values):
        if value == 0:
            return week
    return None''')
    code('compare','''for weeks in [5, 25]:
    for name, rule in [("A", shrink_first), ("B", charge_first)]:
        series = path(rule, weeks)
        print(name, weeks, series[-1], first_zero(series))''')
    md('chart',
       '左圖只顯示五週，右圖畫到 25 週。兩圖使用同一縱軸範圍。實線圓點為甲，虛線方點為乙。比較兩幅圖的印象。若結餘在兩週之間看似已到零，可以提前報告嗎？',
       'The left panel stops at week 5 and the right reaches week 25. Both use the same vertical limits. Solid circles represent A and dashed squares B. Compare impressions. Can a connecting line justify declaring depletion between weekly updates?')
    code('plot-work','''with plt.rc_context({"figure.dpi": 132, "font.size": 10, "axes.spines.top": False, "axes.spines.right": False}):
    fig, axes = plt.subplots(1, 2, figsize=(8.2, 3.7), layout="constrained", sharey=True)
    for ax, weeks in zip(axes, [5, 25]):
        ax.plot(path(shrink_first, weeks), "o-", ms=4, color=ink, label="A")
        ax.plot(path(charge_first, weeks), "s--", ms=4, color=accent, markerfacecolor="white", label="B")
        ax.set(xlabel="Week", title="0 – " + str(weeks))
        ax.grid(axis="y", alpha=0.18)
    axes[0].set_ylabel("Balance (credits)")
    axes[1].legend(frameon=False)
    plt.show()
    plt.close(fig)''')
    md('revise',
       '把 fee 改成 1，再改成 0。記錄首次用盡的週，或說明為何不能從 25 週內的結果下結論。當 fee 為零時，可用起始值乘保留因子的整數次方查驗。它在數學上能否剛好等於零？',
       'Set fee to 1 and then 0. Record the first empty week or explain why week 25 is inconclusive. With zero charge, check by multiplying the start by a power of the retention factor. Can the mathematical result ever equal zero?')
    code('revision','''my_short_window = ""
my_long_window = ""
my_zero_fee_argument = ""''')
    md('challenge',
       '虛擬畫廊初始有可分割的 80 點。每週先乘 1.02、1.01 或 0.95，再扣 h 點，最低為零。先取 h=0，把三條 0 至 25 週曲線畫在同一圖，報告末值和長期方向。每種情況都由週 0 重新開始。',
       'A virtual gallery starts with 80 divisible credits. Multiply weekly by 1.02, 1.01 or 0.95, then deduct h credits and floor at zero. Start with h=0. Plot all paths over weeks 0 to 25 together. Report final values and long-run directions. Restart every case at week zero.',
       '## 6　獨立分析畫廊 · Investigate the gallery')
    code('gallery-data','''starting_credits = 80
multipliers = [1.02, 1.01, 0.95]
charges = [0, 3, 1]
my_week_zero_check = ""''')
    md('transfer',
       '使用 h=3 和 h=1，逐種因子找首次用盡週。避免無限迴圈，先寫有上限的試算，再用未截零的直線與「下週等於本週」的交點判斷長期情況。若只找不到零，必須另外解釋。示範的 path 用工作室初值，請為畫廊另寫新函數。',
       'For h=3 and h=1 find the first empty week for each factor. Set a finite search limit to avoid infinite loops. Compare the unfloored line with the line of unchanged balance for a long-run argument. An unsuccessful search needs interpretation. Write a new gallery function because path uses the studio start.')
    code('trial-work','''for multiplier in multipliers:
    for h in charges:
        # 每次重新設定初值 / Restart from the gallery balance
        pass''')
    md('transfer-two',
       '只取 0.95，取消扣點，改為每週乘完後加 b 點。若目標長期結餘是 60，應選哪個 b？比較三個相近初值，再證明兩個結餘的差會怎樣變化。',
       'Keep only 0.95 and replace the fee with b credits added after multiplication. Which b gives a long-run balance of 60? Compare three nearby starting values and prove what happens to the gap between two balances.')
    code('stability','''test_starts = [79, 80, 81]
my_fixed_point = ""
my_gap_proof = ""''')
    md('submit',
       '提交三條曲線、九個情況的結果和初值擾動測試。若有用盡週，同時交前一週的正結餘。將「趨近零」與「某週剛好為零」寫成兩個可以檢查的判斷。重啟核心，由頭再跑一次。',
       'Submit three curves, results for nine cases and a starting-value perturbation check. For depletion include the preceding positive balance. Separate approaching zero from reaching zero at a particular week. Restart the kernel and rerun.',
       '### 自我核對 · Self-check')
    code('report','''my_evidence = ""
my_limit_statement = ""
my_revision = ""''')
    md('source',
       '改編自姜啟源、謝金星、葉俊《數學模型》第五版第 6 章訓練題 7，印刷第 231 頁。剪輯和畫廊均採校本模擬點數。',
       'Adapted from Jiang, Xie and Ye, Mathematical Models, fifth edition, chapter 6, training problem 7, printed page 231. The studio and gallery use synthetic credits.',
       '### 來源 · Source')


def club(md, code):
    md('intro',
       '展覽有兩個房間。每輪都有訪客換房、離開或補入，總人數保持不變。兩間房會否一直保持同一比例？由一張人數表走到轉移矩陣，再獨立處理三個級別的社團。',
       'Two exhibition rooms exchange visitors. People also leave and join, keeping attendance fixed. Will the shares in each room stay fixed? Move from a headcount table to a transition matrix, then investigate a club with three levels.')
    md('hook',
       '甲房有 60 人，乙房有 40 人。下一輪，原在甲房的人有 70% 留在甲，20% 去乙。原在乙房的人有 10% 去甲，70% 留在乙。其他人離開。新訪客補到 100 人，先假定兩房平分新訪客。你預期甲會多於 60 人嗎？',
       'Room A has 60 visitors and B has 40. Of A’s visitors, 70% stay and 20% go to B. Of B’s visitors, 10% move to A and 70% stay. Others leave. New arrivals restore the total to 100. First split them equally between rooms. Will A end up with more than 60?',
       '## 1　總數固定就夠嗎？ · Is a fixed total enough?')
    code('prediction','''my_guess_A = ""
my_guess_vacancies = ""''')
    md('explore',
       '表中每一橫行代表出發房間，每一直欄代表到達房間。第一列數據 0.70 和 0.20 並未加到 1，餘下部分表示離開。Python 從 0 開始編號。P[0][1] 指第一行第二欄。',
       'Each row is an origin and each column a destination. The first row, 0.70 and 0.20, sums to less than one. The missing fraction leaves. Python starts counting at zero. P[0][1] is the entry in the first row and second column.',
       '## 2　追蹤訪客 · Trace the visitors')
    code('inputs','''visitors = [60, 40]
P = [[0.70, 0.20],
     [0.10, 0.70]]
to_A = 0.5
arrivals = [to_A, 1-to_A]
left_A = visitors[0] * (1-sum(P[0]))
left_B = visitors[1] * (1-sum(P[1]))
print("離開 / Leaving", round(left_A, 2), round(left_B, 2))''')
    md('theory',
       r"""用橫行向量 x 記兩個房間的人數。先把所有到甲的舊訪客相加，再計算乙。得到的 $s=xP$ 只計留下來的人。空缺 $v$ 是原總數減留下的人數。把新訪客分配比例寫成 r，下一輪就是

$$x_{\rm next}=s+vr.$$

補入者在下一輪才移動。以下用小數保留模型的平均人數，沒有把每一格四捨五入。""",
       r"""Store counts in a row vector x. Sum existing visitors who reach A and then B. The vector $s=xP$ counts only those remaining. Vacancies v equal the previous total minus those remaining. With arrival shares r, the displayed equation gives the next state. Entrants first move the following round. Keep fractional model averages without rounding individual flows.""",
       '## 3　分成移動和補入兩步 · Transfer before refilling')
    code('manual','''a, b = visitors
old_A = a*P[0][0] + b*P[1][0]
old_B = a*P[0][1] + b*P[1][1]
spaces = a + b - old_A - old_B
print("移動後 / After moves", old_A, old_B)
print("空缺 / Vacancies", spaces)
print("補入後 / After refill", old_A + spaces*arrivals[0], old_B + spaces*arrivals[1])''')
    md('proof',
       r"""若 $r_A+r_B=1$，新一輪總數便等於 $s_A+s_B+v$，由空缺的定義可知等於原總數。這只保證兩房的和。若要甲的人數也相同，必須有 $v r_A=x_A-s_A$。當 $v>0$，若右邊是負數，能否只靠招收新人達到目標？""",
       r"""If $r_A+r_B=1$, the new total is $s_A+s_B+v$, which equals the old total by definition of vacancies. This only fixes the sum. Holding A fixed also requires $v r_A=x_A-s_A$. With $v>0$, can recruitment alone meet a negative right side?""",
       '## 4　總量與各組比例 · Total versus composition')
    md('function',
       '下面的函數只處理兩房。assert 會在條件不成立時停下，便於找錯。數值計算有細微誤差，用 1e-9 比較總量。函數交回新一輪狀態和空缺，讓我們分開檢查。',
       'The following function handles only two rooms. An assert stops on a failed check. Allow 1e-9 for small arithmetic differences in totals. Return both the next state and the vacancies for separate checks.')
    code('step','''def update(state, split):
    assert len(state) == len(split) == 2
    assert min(split) >= 0 and abs(sum(split)-1) < 1e-9
    a, b = state
    kept = [a*P[0][0]+b*P[1][0], a*P[0][1]+b*P[1][1]]
    empty = sum(state)-sum(kept)
    after = [kept[i] + empty*split[i] for i in range(2)]
    assert empty >= 0 and min(after) >= 0
    assert abs(sum(after)-sum(state)) < 1e-9
    return after, empty

print(update(visitors, arrivals))''')
    md('example',
       '第 0 輪先用初值。每次記錄輪數、當輪空缺、兩個房間的補入後人數及總數。range(1,9) 從 1 到 8。不要把前一輪已補入的人再加一次。',
       'Begin at round zero. Record round, vacancies, two post-refill counts and total. The loop range(1,9) visits rounds 1 to 8. Avoid adding last round’s entrants twice.',
       '## 5　八輪人流 · Eight rounds')
    code('compare','''history = [visitors]
for t in range(1, 9):
    new, empty = update(history[-1], arrivals)
    history.append(new)
    print(t, empty, new[0], new[1], sum(new))''')
    md('chart',
       '左圖是甲、乙人數，右圖是甲房相鄰兩輪之差。判斷接近固定前，先看差值的單位與刻度。兩條幾乎平坦的線未必代表已經不變。',
       'The left panel shows both counts. At right read the change in A across successive rounds. Check units and scale before claiming stability. A nearly horizontal trace may still be changing.')
    code('plot-work','''room_A = [row[0] for row in history]
room_B = [row[1] for row in history]
gaps = [room_A[i]-room_A[i-1] for i in range(1, len(history))]
with plt.rc_context({"figure.dpi": 132, "font.size": 10, "axes.spines.top": False, "axes.spines.right": False}):
    fig, (left, right) = plt.subplots(1, 2, figsize=(8.2, 3.7), layout="constrained")
    left.plot(room_A, "o-", color=ink, label="A")
    left.plot(room_B, "s--", markerfacecolor="white", color=accent, label="B")
    left.set(xlabel="Round", ylabel="Visitors", ylim=(0, 100))
    left.legend(frameon=False, ncols=2)
    right.axhline(0, lw=0.8, color="#445263")
    right.bar(range(1, 9), gaps, color=ink, width=0.68)
    right.set(xlabel="Round", ylabel="Change in A (visitors)")
    plt.show()
    plt.close(fig)''')
    md('revise',
       '把最上方的 to_A 改成 1，讓新人全進甲房，再試 0。各自重跑，承接第八輪多算一步。若右圖所有柱高都為零，請用第一輪手算解釋。把「固定」寫成原狀態與下一狀態逐項相同。第八輪到第九輪的差有多大？',
       'Set to_A to 1 so all arrivals enter A, then try 0. Rerun each case and continue from round eight for one more update. If every bar is zero, explain why using round one. A fixed state must match its update component by component. How large is the round-eight to round-nine change?')
    code('revision','''ninth, empty = update(history[-1], arrivals)
print("A", ninth[0] - history[-1][0])
my_revision = ""''')
    md('challenge',
       '社團改用初、中、高階三組，初始比例為 0.5、0.3、0.2。每年舊人先按下表移動，每行缺少的比例離開。然後補滿名額，新人翌年才移動。甲只收初階，乙按 0.5、0.2、0.3 收人。分別由同一初值計算五年。',
       'A club has beginner, intermediate and advanced shares 0.5, 0.3 and 0.2. Existing members move annually according to the matrix below. Missing row shares leave. Recruit to capacity and let entrants move only from the following year. A recruits beginners only. B recruits in shares 0.5, 0.2 and 0.3. Start each five-year run from the same initial state.',
       '## 6　設計三組社團模型 · Design the three-level club model')
    code('club-data','''initial = [0.50, 0.30, 0.20]
transfer = [[0.60, 0.25, 0.00],
            [0.00, 0.65, 0.15],
            [0.00, 0.00, 0.90]]
rules = {"A": [1, 0, 0], "B": [0.5, 0.2, 0.3]}
target = 0.45''')
    md('transfer',
       '原例用了兩間房及總數 100。這裏三組比例的總和應為 1。用新函數逐欄相加，記錄每年空缺和補入後比例。先手算第一年再用程式比對。畫圖判斷第五年高階有否達到 45%。',
       'The example used two rooms and a total of 100. Here three proportions should sum to 1. Write a new function that sums each column. Record annual vacancies and shares after recruitment. Compare a manual first year with code. Plot and judge whether advanced membership reaches 45% in year five.')
    code('trial-work','''def club_step(state, matrix, mix):
    # 先舊人，後補缺 / Transfer existing members, then recruit
    pass''')
    md('adaptive',
       '第六年沿用原規則時，哪個第五年狀態已固定？若改用新比例，能否一直維持各自的第五年狀態？檢查新比例每項都非負且總和為 1。最後求兩個原規則的長期極限並解釋收斂。把數值證據與證明分開。',
       'Under the original rules, is either year-five state already fixed? Could new recruitment proportions maintain each year-five structure indefinitely? Check every proposed share for nonnegativity and the sum for unity. Find both long-run limits under the original rules and explain convergence. Separate numerical evidence from proof.')
    code('checks','''my_year_five_comparison = ""
my_year_six_test = ""
my_adaptive_rule = ""
my_limit_argument = ""''')
    md('submit',
       '提交一份有假設、首年手算、五年表、兩方案圖、可行性反查和極限論證的短報告。檢查比例及百分數的單位，重啟核心再跑。若假設名額可分割，說明實際整數收人要另訂甚麼規則。',
       'Submit a short report with assumptions, first-year arithmetic, a five-year table, both plots, a feasibility check and a limit argument. Check fractions and percentages, restart the kernel and rerun. If places are divisible in the model, explain what extra rule integer recruitment needs.',
       '### 自我核對 · Self-check')
    code('report','''my_units = ""
my_table_check = ""
my_recommendation = ""
my_limitation = ""''')
    md('source',
       '改編自姜啟源、謝金星、葉俊《數學模型》第五版第 6.8 節復習題，印刷第 225 頁。展覽和社團數據均為合成。',
       'Adapted from Jiang, Xie and Ye, Mathematical Models, fifth edition, section 6.8, review exercise, printed page 225. Exhibition and club data are synthetic.',
       '### 來源 · Source')


def speed(md, code):
    md('intro',
       '同一台印卡機，兩個方案都能解釋昨天的耗點紀錄。今天只可再試一種速度。應該選哪一種？先以模擬印卡機學選測試點，再獨立分析展車。',
       'Two cost rules explain yesterday’s print run. You may try just one more speed today. Which would you choose? Learn to choose a test point with a simulated printer, then investigate an exhibit cart independently.')
    md('hook',
       '昨天每分鐘印 4 張卡，耗 1 點。今天速度加倍。每分鐘印更多張，是否保證每點也能印更多張？先寫理由。符號 v 是每分鐘張數，C 是每分鐘耗點。',
       'Yesterday the printer made four cards per minute at one credit per minute. Today you double the speed. Does a higher rate guarantee more cards per credit? Explain your guess. Use v for cards per minute and C for credits per minute.',
       '## 1　分母改變了 · Watch the denominator')
    code('guess','''my_guess = ""
my_test_speed = ""''')
    md('shift',
       '先看另一張報價單。速度由 4 增至 8 之間，每快 1 單位，每點可印的張數就少 0.25。表中第一、二欄是速度和每點張數，第三、四欄是相對 4 的加速量和減幅。哪兩欄成正比？',
       'First inspect a separate price sheet. From speeds 4 to 8, each unit increase costs 0.25 card per credit. Compare speed and yield in the first two columns with speed gain and yield loss relative to 4 in the last two. Which pair is proportional?',
       '## 2　換一個原點 · Shift the origin')
    code('inputs','''test_speed = 6
tolerance = 0.5
for v in [4, 5, 6, 7, 8]:
    gain = v - 4
    loss = 0.25 * gain
    print(v, 4 - loss, gain, loss)''')
    md('address',
       '減幅除以非零的加速量總是 0.25。原始數值在速度 4 和 8 的比值卻分別為 4/4 和 3/8。圖像是直線，仍要問原點代表甚麼。下面回到沒有報價單的印卡機。',
       'Loss divided by a nonzero speed gain is always 0.25. The raw ratios at speeds 4 and 8 are 4/4 and 3/8. Even for a straight line, ask what zero means. Return now to the printer with no price sheet.')
    md('theory',
       r'把速度倍率寫成 $r=v/4$。模型 A 的每分鐘耗點是 $r$，B 則是 $r^2$。兩者都符合昨天的讀數。穩定印 t 分鐘，共得 vt 張、付 Ct 點，所以每點張數為 $Y=vt/(Ct)=v/C$。只考慮正速度、正耗點和正時間。',
       r'Write the speed ratio as $r=v/4$. Model A uses $r$ credits per minute and B uses $r^2$. Both fit yesterday. Printing steadily for t minutes produces vt cards for Ct credits, so yield is $Y=vt/(Ct)=v/C$. Speed, cost rate and elapsed time must be positive.',
       '## 3　從速率到產量 · From rates to yield')
    md('syntax',
       'def 建立可重用的算式。括號內的 v 是輸入。return 送回兩個答案，用兩個名稱接收。兩顆星表示次方。先手算 v=8 時兩個 C，再找兩個 Y，最後才執行。',
       'The word def defines a reusable calculation. The v in brackets is its input. The return line sends two answers to two names. Two stars mean a power. At v=8, compute both C values, then both yields, before running.')
    code('rule','''def yields(v):
    ratio = v / 4
    return v / ratio, v / (ratio**2)

print(yields(4))
print(yields(8))''')
    md('proof',
       r'若儀表最多相差 h，每個預測各向兩邊延伸 h。設較大預測為 a，較小為 b。當 $a-h>b+h$，兩段不相交，即 $a-b>2h$。等號時仍共用一個端點。這個條件保證兩者的容許讀數不會重疊，儀表也可能否定兩者。',
       r'Allow an instrument error of at most h either way. Write a for the larger forecast and b for the smaller. The intervals are disjoint when $a-h>b+h$, or $a-b>2h$. At equality they still share an endpoint. Disjoint intervals separate the permitted readings, but a reading might rule out both.',
       '## 4　讀數能否分辨？ · Can a reading distinguish them?')
    md('precision',
       '電腦記錄循環小數時會捨入。這個示範在比較兩個數時，用 math.isclose 檢查絕對差或相對差是否在 1e-12 之內，接近到這個程度便標為近似接觸。這個數值容差與儀表誤差 h 是兩回事。',
       'Computers round repeating decimals. The demonstration uses math.isclose to label gaps within an absolute or relative tolerance of 1e-12 as touching to numerical precision. This calculation tolerance is separate from the instrument error h.')
    code('gap','''import math

assert 4 <= test_speed <= 8 and tolerance >= 0
a, b = yields(test_speed)
gap = abs(a - b)
touch = math.isclose(gap, 2 * tolerance, rel_tol=1e-12, abs_tol=1e-12)
apart = gap > 2 * tolerance and not touch
print(a, b, gap, apart)
if touch:
    print("近似接觸 · Touching to numerical precision")''')
    md('demo',
       '左圖比較每點張數，右圖把所選速度下的讀數範圍畫成線段。圓形和方形分別標記兩個預測。append 把每次算出的數值放到清單尾端。先估計兩段會否相交。',
       'The left panel shows cards per credit. The right panel draws possible readings at your chosen speed. A circle and a square mark the two predictions. The append method puts a value at the end of a list. Predict whether the segments will overlap.',
       '## 5　選一次測試 · Choose one run')
    code('series','''speeds = [4, 5, 6, 7, 8]
curve_a, curve_b = [], []
for v in speeds:
    first, second = yields(v)
    curve_a.append(first)
    curve_b.append(second)
    print(v, round(first, 3), round(second, 3))''')
    code('plot-work','''with plt.rc_context({"figure.dpi": 132, "font.size": 10}):
    fig, (left, right) = plt.subplots(1, 2, figsize=(8.2, 3.7), layout="constrained")
    left.plot(speeds, curve_a, "o-", color=ink, label="A")
    left.plot(speeds, curve_b, "s--", color=accent, label="B")
    left.axvline(test_speed, color="#425660", ls=":", lw=1)
    left.set(xlabel="Cards per minute", ylabel="Cards per credit", ylim=(1.6, 4.6), xticks=speeds)
    left.legend(frameon=False, ncols=2, loc="lower left")
    right.errorbar(a, 1, xerr=tolerance, color=ink, fmt="o", capsize=7)
    right.errorbar(b, 0, xerr=tolerance, color=accent, fmt="s", capsize=7)
    right.set(yticks=[0, 1], yticklabels=["B", "A"], ylim=(-0.6, 1.6),
              xlim=(min(1, b - tolerance - 0.2), max(5, a + tolerance + 0.2)),
              xlabel="Cards per credit", title="Speed = " + str(test_speed))
    right.grid(axis="x", alpha=0.25)
    plt.show()
    plt.close(fig)''')
    md('vary',
       '把 test_speed 由 6 改成 5、8，各重跑一次。用相同的 0.5 誤差，選一次有用的測試。再找一個誤差上限，令兩個區間剛好接觸。若誤差翻倍，你的選擇是否仍有用？',
       'Change test_speed from 6 to 5 and then 8. Rerun each case. With the same 0.5 tolerance, choose an informative test. Find a tolerance making the intervals just touch. Would your choice still work with twice the original tolerance?')
    code('compare','''my_reason = ""
my_touching_bound = ""''')
    md('trial',
       r'展車在平路等速行駛，牽引力等於阻力，每點能量可做相同的功。每分鐘做功是力乘速度。把阻力正比於 $Sv$ 和 $Sv^2$ 兩種假設分別轉成每分鐘耗點和每點里程。S 為迎風面積。各模型的阻力係數不隨速度或面積改變，忽略其他耗能。只用第一行校準，先留下其餘三行的兩組預測。',
       r'The cart moves steadily on level ground with traction balancing drag and equal work per credit. Work per minute equals force times speed. Convert drag proportional to $Sv$ or $Sv^2$ to a rate and a distance per credit. S denotes frontal area. Keep each drag coefficient fixed across runs and ignore other energy uses. Calibrate on the first row alone. Save two sets of predictions for the remaining three rows.',
       '## 6　獨立實驗 · The exhibit cart')
    code('trial-work','''# 速度、面積、每點里程 · Speed, area, distance per credit
# m/min, dm², m/credit
anchor = (12, 2, 36)
new_inputs = [(14, 2), (16, 2), (18, 3)]
prediction_1 = []
prediction_2 = []
for speed, area in new_inputs:
    # 把兩個預測分別放入清單 · Append each prediction to its list
    pass''')
    md('test',
       '先儲存，再展開下格。把三筆觀測依序填入清單。每筆的預測減觀測就是有號誤差。先取絕對值才平均，並交代讀數每筆最多偏差 1 時是否仍作同一選擇。',
       'Save first, then open the next cell. Copy the observations into the list in order. A signed error is prediction minus observation. Take absolute values before averaging. Explain whether errors of up to one per test reading could change your decision.')
    md('observed-rows',
       '在速度 14、16、18 m/min 時，觀測依次為每點 27、20、11 米。最後一次換了迎風板。',
       'At speeds of 14, 16 and 18 m/min the observations are 27, 20 and 11 metres per credit respectively. The panel changed for the last run.')
    code('audit','''observed = []
my_error_table = []
my_follow_up = ""''')
    md('finish',
       '用短論文交代兩個推導、同一基準、誤差表、圖、模型適用條件和下一次受控測試。說明為何最後一行不能單獨識別速度的影響。',
       'Write a short paper with both derivations, shared calibration, an error table, a plot, conditions of use and a controlled follow-up. Explain why the last row alone cannot isolate the speed effect.',
       '### 提交 · Submission')
    code('report','''my_comparison = ""
my_uncertainty = ""
my_controlled_test = ""
my_limitation = ""''')
    md('source',
       '改編自 Giordano、Fox、Horton 第五版第 2.4 節，印頁 96–99。印卡機及展車數據均為合成，兩者的耗率假設不同。',
       'Adapted from Giordano, Fox and Horton, fifth edition, section 2.4, printed pages 96–99. The printer and cart are synthetic and have different cost assumptions.',
       '### 來源 · Source')


def ranks(md, code):
    md('intro',
       '圖書館要選一個讀書會時段。兩個時段的資料完全沒改，第三個時段一出現，原來兩者的先後卻可能改變。先找到改變的那一步，再決定評分規則應否跟着候選名單更新。',
       'The library is choosing a reading session. Two sessions keep exactly the same data, yet a third option may reverse their order. Find the step where the change happens before deciding whether to update the scoring rule.')
    md('hook',
       'P 能容納 8 人，安排 3 次討論。Q 能容納 2 人，有 6 次討論。兩項指標愈大愈好，權重各一半。若 R 能容納 12 人但只有 1 次討論，原來 P 和 Q 誰應在前？請先替評審寫一句理由。',
       'Session P has eight places and three discussions. Q has two places and six discussions. More is better in either column, and both weights are one half. If R has twelve places but only one discussion, which of P and Q should rank higher? Write one reason for the judges.',
       '## 1　新選項改變了甚麼？ · What changed?')
    code('guess','''my_prediction = ""
my_reason = ""''')
    md('explore',
       '先把每項數字除以該欄最大值。每欄的最大值會變為 1，原來的單位亦消去。括號把同一時段的兩個數值放在一起。下標 0 取第一個值，1 取第二個。max 會揀較大的數。',
       'First divide each entry by the largest in its column. The column maximum becomes one and the units cancel. Parentheses group the two values for a session. Index 0 picks the first value, index 1 the second. The max function selects the larger value.',
       '## 2　誰定下分母？ · Who sets the denominator?')
    code('inputs','''places = 12
P = (8, 3)
Q = (2, 6)
R = (places, 1)
start = (max(P[0], Q[0]), max(P[1], Q[1]))
updated = (max(start[0], R[0]), max(start[1], R[1]))
print(start, updated)''')
    md('scratch',
       '用原來的分母先計 P。座位一項是 8/8，討論是 3/6。兩項相加再除以 2。Q 的計算只換分子。新增 R 後，先圈出會變的分母。以下 def 把同一計分步驟包成可重用的函數。',
       'For P with the original references, the terms are 8/8 for places and 3/6 for discussions. Add and divide by two. Only the numerators change for Q. Circle any reference that changes when R appears. The def statement defines a reusable scoring function.')
    code('rule','''def score(row, ref):
    return (row[0] / ref[0] + row[1] / ref[1]) / 2

print(score(P, start), score(Q, start))''')
    md('theory',
       r'設有兩欄，分母是正數 u、v，第一欄權重 w 介乎 0 和 1，另一欄是 $1-w$。若一列為 $(a,b)$，總分為 $wa/u+(1-w)b/v$。同一欄的差距乘上相同正數時，該欄內的順序會保留。但兩欄各自乘不同倍數，總分的順序可改變。',
       r'Let the positive references be u and v. Give the first column weight w between zero and one and the second weight $1-w$. A row $(a,b)$ scores $wa/u+(1-w)b/v$. Multiplying differences by a positive factor preserves the order within a column. Different factors across columns can change the order of total scores.',
       '## 3　把不同單位放在一起 · Combining different units')
    md('prove',
       r'讓 R 的座位 x 至少是 8，討論仍只有 1 次。P 減 Q 的分數差為 $(8-2)/(2x)+(3-6)/12=3/x-1/4$。乘以正數 $4x$，正負號和 $12-x$ 一樣。先預測在 10、12、16 哪些情況會同分。若沿用舊分母，差距會變嗎？',
       r'Let R have x places with x at least 8 and keep one discussion. The score of P minus Q is $(8-2)/(2x)+(3-6)/12=3/x-1/4$. Multiplication by positive $4x$ gives the sign of $12-x$. Predict ties at 10, 12 or 16. What happens to the gap if the original denominators are fixed?',
       '## 4　由差值判斷先後 · Prove the order from a difference')
    code('check','''def difference(ref):
    return score(P, ref) - score(Q, ref)

assert 8 <= places <= 18
print(difference(start), difference(updated))
if abs(difference(updated)) < 1e-10:
    print("按數值精度視為同分 · Tie to numerical precision")
assert abs(difference(updated) - (3 / places - 1 / 4)) < 1e-10''')
    md('example',
       '下面依次輸出兩個分母、P 分、Q 分、R 分。固定原基準時容許新時段的單項值超過 1。先別四捨五入，否則接近同分時可能讀錯。',
       'Each line gives two references, followed by scores for P, Q and R. A new entry may exceed one on a criterion with a fixed reference. Keep full precision until the end so that rounding cannot conceal a small gap.',
       '## 5　兩套規則用同一份資料 · Two rules, one table')
    code('compare','''for ref in [start, updated]:
    print(ref[0], ref[1], score(P, ref), score(Q, ref), score(R, ref))''')
    md('readplot',
       '左圖顯示重算基準後的 P 和 Q。右圖比較兩種基準的分差。虛直線標示本次的 places 值。range 的右端不包括在內。要檢查到 18，便寫到 19。逐一改成 10 和 16，從輸入格重跑。',
       'On the left, inspect P and Q with updated references. On the right, compare the score gaps with fixed and updated references. The vertical dotted line marks places. The end of a Python range is excluded, so use 19 to include 18. Try 10 and 16 in turn, rerunning from the inputs.')
    code('plot-work','''xs = list(range(8, 19))
p_scores, q_scores, gaps = [], [], []
for x in xs:
    p_scores.append(score(P, (x, 6)))
    q_scores.append(score(Q, (x, 6)))
    gaps.append(difference((x, 6)))
with plt.rc_context({"figure.dpi": 132, "font.size": 10}):
    fig, (a, b) = plt.subplots(1, 2, figsize=(8.2, 3.8), layout="constrained")
    a.plot(xs, p_scores, "o-", color=ink, label="P")
    a.plot(xs, q_scores, "s--", color=accent, label="Q", markerfacecolor="white")
    a.set(ylabel="Score", ylim=(0.4, 0.84))
    b.axhline(0, color="#35465a", lw=0.8)
    b.plot(xs, gaps, "o-", color=ink, label="Updated")
    b.plot(xs, [difference(start)] * len(xs), "s--", color=accent, label="Fixed", markerfacecolor="white")
    b.set(ylabel="P minus Q", ylim=(-0.13, 0.24))
    for ax in (a, b):
        ax.axvline(places, ymax=0.83, ls=":", color="#35465a", lw=1, zorder=0)
        ax.set_xlabel("Places in R")
        ax.legend(frameon=False, loc="upper center", ncols=2)
    plt.show()
    plt.close(fig)''')
    md('debug',
       '如果把兩個最大值都換成同一舊時點的最大值，P 和 Q 的哪一欄還會變？舊名次保持是否代表整張表的首名也不變？請分開回答。',
       'If both maxima stay at their original values, which input for P or Q still changes? Does preserving their order keep the same overall winner? Answer these separately.')
    code('think','''my_pair_order = ""
my_winner = ""''')
    md('trial',
       '科展的兩欄為學習機會和動手互動，權重依次為 0.6 和 0.4。先只用 A、B、C。以各欄最大值和各欄總和分別作分母，列出總分和名次。再加入與 A 完全相同的 D，重算兩法，保留並列。sum 會把清單中的值相加。',
       'Science fair exhibits are rated for learning opportunities and interaction, weighted 0.6 and 0.4. Start with A, B and C. Score and rank them using column maxima, then column sums. Add D, a copy of A, and repeat both rankings, keeping ties. The sum function adds entries in a list.',
       '## 6　獨立實驗 · The science fair')
    code('trial-work','''A, B, C = (9, 2), (3, 10), (4, 4)
D, E = (9, 2), (15, 2)
weight = 0.6
original = [A, B, C]
with_copy = [A, B, C, D]
with_new = [A, B, C, E]
for rows in [original, with_copy, with_new]:
    # 逐欄求分母，另寫計分函數 · Obtain each reference and write a new score function
    pass''')
    md('follow',
       r'用 E 取代 D。比較重算最大值和固定最初的 (9,10)，固定時不要截去大於 1 的部分。再令 $E=(x,2)$，$x\ge9$。用分差求重算後 A 和 B 同分的門檻，並驗算兩側。以欄總和作分母時，全部方案的總分加起來應是多少？',
       r'Replace D by E. Compare refreshed maxima with fixed (9,10) without clipping values above one. Let $E=(x,2)$ with $x\ge9$. Derive the A versus B tie threshold with refreshed maxima and test both sides. With column sums as denominators, what should all option scores sum to?')
    code('audit','''my_baseline_table = []
my_copy_table = []
my_replacement_table = []
my_boundary_check = ""''')
    md('submit',
       '用短論文交代評分對象、分母來源、名次表、圖、同分證明及何時應固定基準。另存原始分數和程式，重啟核心後再跑。資料均為模擬。',
       'Submit a short paper describing the options, references, rankings, figure, tie proof and when to keep fixed references. Save the raw scores and code, then restart and rerun. All data are simulated.',
       '### 提交 · Submission')
    code('report','''my_choice = ""
my_evidence = ""
my_limitation = ""''')
    md('source',
       '改編自姜啟源、謝金星、葉俊《數學模型》第五版第 7 章訓練題 14，印頁 277。',
       'Adapted from Jiang, Xie and Ye, Mathematical Models, fifth edition, chapter 7, training problem 14, printed page 277.',
       '### 來源 · Source')


def draws(md, code):
    md('intro',
       '兩次都抽中紅棋，是否證明袋裏至少有兩粒紅棋？先用五粒棋列舉，再將同一個問題放到圖卡抽檢。這是第一次用觀測更新機會，不必先學排列組合。',
       'You drew red twice. Must the bag contain at least two red counters? Start by listing outcomes with five counters. Then examine a card inspection. Learn to update probabilities from evidence before using any counting formula.')
    md('hook',
       '有兩個袋，每袋五粒棋。甲有 1 粒紅棋，乙有 3 粒，其餘是白棋。擲一枚公平硬幣選袋，之後兩次都從同一袋抽，每次袋內各粒機會相同。記錄只有兩次命中紅色。兩次之間有沒有放回，會改變你對甲袋的判斷嗎？',
       'Two bags each contain five counters. Bag A has one red, bag B three. All others are white. A fair coin chooses one bag. Make two uniform draws from that same bag. Both are red. Would replacing the first counter change your belief that the bag is A?',
       '## 1　同一粒能出現兩次嗎？ · Can a counter appear twice?')
    code('guess','''my_first_guess = ""
my_reason = ""''')
    md('explore',
       '把棋編號為 0 至 4，先編紅棋。range(5) 產生 0 至 4。兩層 for 分別代表第一次和第二次抽取。甲袋只有 0 號是紅色。先列出 (0,0)、(0,1)、(1,0)。哪些能在沒有放回時出現？',
       'Number counters from 0 through 4 with red ones first. The expression range(5) produces these labels. Nested loops correspond to the first and second draws. Only counter 0 is red in bag A. Examine (0,0), (0,1) and (1,0). Which can occur without replacement?',
       '## 2　逐對列舉 · List ordered pairs')
    code('inputs','''hits = 2
pairs = []
for first in range(5):
    for second in range(5):
        pairs.append((first, second))
print(len(pairs), pairs[:6])''')
    md('syntax',
       'len 數出項目數，[:6] 只顯示前六項。False 代表不放回，相同編號要跳過。int 會把「符合」變成 1，把「不符合」變成 0。若 red 是紅棋數，編號小於 red 的就是紅色。wanted 指指定的命中次數。',
       'The len function counts items and [:6] displays only the first six. False means no replacement, so skip identical labels. The int function converts a true test to 1 and a false one to 0. A label below red denotes a red counter. The variable wanted sets the required hit count.')
    code('pairs','''def count_pairs(red, replace, wanted):
    matches = 0
    total = 0
    for i, j in pairs:
        if not replace and i == j:
            continue
        total += 1
        found = int(i < red) + int(j < red)
        if found == wanted:
            matches += 1
    return matches, total

print(count_pairs(1, True, hits))
print(count_pairs(1, False, hits))''')
    md('theory',
       r'選袋前，兩袋的概率各為一半，稱為先驗。已知袋子後，符合觀測的有序對佔全部可行對的比例，稱為該袋對這次觀測的似然 L。有放回時總共有 $5\times5$ 對，沒有放回則只有 $5\times4$ 對。每次固定抽法後，各可行對等可能。',
       r'Before the observation each bag has prior probability one half. For a given bag, the fraction of permitted pairs matching the observation gives its likelihood L. There are $5\times5$ pairs with replacement and $5\times4$ without. Each permitted pair is equally likely under its own protocol.',
       '## 3　由資料更新機會 · Update beliefs')
    md('proof',
       r'想像先分出所有來自甲的實驗，再在甲裏只留符合記錄的實驗。其佔全部實驗的比例為 $w_A=0.5L_A$。同理有 $w_B$。兩袋互斥，留下來的總比例是 $w_A+w_B$。因此在留下的實驗中來自甲的比例是 $w_A/(w_A+w_B)$，稱為後驗概率。若分母是零，哪一步應停下來？',
       r'Imagine selecting all experiments from A, then keeping only those matching the record. Their share of all experiments is $w_A=0.5L_A$. Define $w_B$ similarly. As the bags are mutually exclusive, the total retained share is $w_A+w_B$. Among the retained cases, the share from A is $w_A/(w_A+w_B)$, its posterior probability. Where should you stop if the denominator is zero?',
       '## 4　為甚麼要除以總和？ · Why normalize?')
    code('rule','''def posterior(replace, wanted):
    weights = []
    for red in [1, 3]:
        matched, total = count_pairs(red, replace, wanted)
        weights.append(0.5 * matched / total)
    kept = sum(weights)
    if kept == 0:
        raise ValueError("觀測在兩袋都不可能 · Impossible in both bags")
    return weights[0] / kept, weights[1] / kept''')
    md('example',
       '預設兩次都紅。甲袋有放回時只有 (0,0) 符合，乙有 9 對。兩袋的先驗相同，故甲的後驗是 1/10。若不放回，甲不可能連中兩次。驗算所有可能記錄的機會總和。Python 的 assert 在條件不成立時會停止。',
       'By default both draws are red. With replacement A contributes only (0,0) and B contributes nine pairs. Equal priors give a posterior of 1/10 for A. Without replacement two hits from A are impossible. Verify that all possible records exhaust the outcomes. A Python assert stops when its condition fails.',
       '## 5　同一記錄的兩個判斷 · Two readings of one record')
    code('checks','''for replace in [True, False]:
    for red in [1, 3]:
        counts = []
        for wanted in [0, 1, 2]:
            matched, total = count_pairs(red, replace, wanted)
            counts.append(matched)
        print(replace, red, counts, total)
        assert sum(counts) == total''')
    md('expectation',
       '若要估計袋內紅棋數，把兩個可能的數目 1 和 3 分別乘後驗概率再相加。這個加權平均叫條件期望。它可以有小數，沒有把棋切開。下面每行顯示抽法、甲乙的後驗和期望紅棋數。',
       'Estimate the number of red counters by multiplying 1 and 3 by their posterior probabilities and adding. This conditional expectation can be fractional because it averages possibilities. Each row shows the protocol, both posteriors and the expected number of reds.')
    code('compare','''post_a, post_b = [], []
for replace in [True, False]:
    a, b = posterior(replace, hits)
    assert abs(a + b - 1) < 1e-10
    print(replace, a, b, a + 3 * b)
    post_a.append(a)
    post_b.append(b)''')
    code('plot-work','''with plt.rc_context({"figure.dpi": 132, "font.size": 10}):
    fig, ax = plt.subplots(figsize=(7.4, 3.65), layout="constrained")
    for y in [0, 1]:
        ax.plot([post_a[y], post_b[y]], [y, y], color="#b3bec1", lw=1.5)
    ax.plot(post_a, [0, 1], "o", markersize=9, color=ink, label="A (1 red)")
    ax.plot(post_b, [0, 1], "s", markersize=9, color=accent, markerfacecolor="white",
            markeredgewidth=2, label="B (3 red)")
    ax.axvline(0.5, ymax=0.8, ls=":", color="#405964")
    ax.set(xlim=(-0.04, 1.04), ylim=(-0.6, 1.9), yticks=[0, 1],
           yticklabels=["Return", "Set aside"], xlabel="Posterior probability",
           title="Red draws = " + str(hits))
    ax.legend(loc="upper center", ncols=2, frameon=False)
    plt.show()
    plt.close(fig)''')
    md('vary',
       '把 hits 改成 1 和 0，各重跑一次。虛線代表兩袋原來各半的機會。哪種觀測會使甲較可信？若忘記放回規則，哪些推斷仍可信？用有序對解釋，保留原來的預測。',
       'Rerun with hits set to 1 and then 0. The dotted line is the prior of one half. Which record favours A? What conclusions survive if the protocol is missing? Explain using ordered pairs and keep your initial guess.')
    code('revision','''my_evidence = ""
my_revision = ""''')
    md('bridge',
       r'抽十次時不必列舉所有順序。從 n 件選 j 件且不計次序的數目寫作 $\binom{n}{j}$。先選三個位置中的兩個，可列成 (1,2)、(1,3)、(2,3)。Python 的 comb 會代你數。有放回時，固定次序的機會可以逐次相乘。沒有放回時，可直接數合條件的樣本集合。',
       r'For ten draws you can avoid enumerating all sequences. The number of unordered choices of j from n is $\binom{n}{j}$. Picking two of three positions gives (1,2), (1,3) and (2,3). Python’s comb function counts for you. With replacement, multiply probabilities for a given sequence. Without replacement, count eligible sample sets directly.',
       '### 銜接大樣本 · Larger samples')
    code('choose','''from math import comb

print(comb(3, 2))
print(comb(1, 2))''')
    md('trial',
       '一批 40 張圖卡的錯卡數 K 可能為 1、3、7、11。下格列出先驗。均勻隨機抽 10 次，兩次抽到錯卡，只記錄不修正。決策針對原來整批。全批重製花 24.5 點，直接展示每張錯卡損失 4 點。比較抽查前、有放回及無放回三種情況的最低期望損失。',
       'A set of 40 cards may contain 1, 3, 7 or 11 misprints. Priors appear below. Ten uniform draws reveal two hits. The inspection records errors without correcting any. Decide for the same entire set. Remaking costs 24.5 credits. Showing the set costs four per misprinted card. Minimize expected loss before sampling and under each replacement rule.',
       '## 6　獨立實驗 · The inspection record')
    code('trial-work','''size, sampled, mistakes = 40, 10, 2
possible = [1, 3, 7, 11]
prior = [0.3, 0.4, 0.2, 0.1]
remake, per_card = 24.5, 4
with_return = []
without_return = []
for k in possible:
    # 分別建立兩種抽法的似然 · Build the two likelihoods separately
    pass''')
    md('submit',
       '交短論文、概率表、圖與重跑程式。對兩個模型各查後驗非負且合計為 1。測試不可能的抽樣結果、重製費變動及打和。寫明要追查哪一欄抽樣紀錄，以及它為何影響建議。',
       'Submit a short paper, probability table, plot and rerunnable code. Check each posterior for nonnegativity and total mass one. Test impossible samples, changes in the remake fee and ties. Identify the missing field in the log and explain why it matters.',
       '### 提交 · Submission')
    code('report','''my_decision_table = []
my_thresholds = []
my_protocol_check = ""
my_limitation = ""''')
    md('source',
       '改編自姜啟源、謝金星、葉俊《數學模型》第五版第 7 章訓練題 6，印頁 276。棋袋和圖卡均用校本模擬數據。',
       'Adapted from Jiang, Xie and Ye, Mathematical Models, fifth edition, chapter 7, training problem 6, printed page 276. Both activities use simulated data.',
       '### 來源 · Source')


def votes(md, code):
    md('intro',
       '同一疊選票，一位同學宣佈 P 勝，另一位說 Q 勝。兩人可以都沒有數錯嗎？先逐張核對小型投票，再替展覽主題選舉設計一份可檢查的計票紀錄。',
       'Two students count the same ballots. One announces P and the other Q. Could both have counted correctly? Audit a small election ballot by ballot before preparing a reproducible count for an exhibition.')
    md('hook',
       '社團選下一次活動，4 人選 PQR，3 人選 QRP，2 人選 RQP。由左到右表示最喜歡至最不喜歡。假如只數第一位，誰勝？如果只給 P 和 Q 二選一呢？在紙上寫出兩個票數。',
       'Four members rank activities PQR, three rank QRP and two rank RQP, from most to least preferred. Who wins on first choices alone? Who wins if only P and Q remain? Write both counts on paper.',
       '## 1　第一選擇 · First choices')
    code('guess','''my_first_count = ""
my_pair_count = ""''')
    md('explore',
       '相同選票放成一組。每組用一個括號寫下票數及次序。字串的第一個字母編號為 0。sorted 將字母按字母序排列，方便檢查每項都出現一次。assert 令錯誤選票停止計算。',
       'Group identical ballots. Each pair in parentheses records a count and an order. The first letter in a string is at position zero. Sorting the letters checks that each option occurs once. An assertion stops the count if a ballot is invalid.',
       '## 2　票數守恆 · Account for every ballot')
    code('inputs','''first_group = 4
groups = [(first_group, "PQR"), (3, "QRP"), (2, "RQP")]
total = 0
for number, order in groups:
    assert sorted(order) == sorted("PQR")
    assert isinstance(number, int) and number > 0
    total += number
    print(order[0], number)
print(total)''')
    md('principle',
       '首名票最多稱相對多數。嚴格超過全部一半才叫過半。若一人排名是 RQP，即使不選 Q 做第一，對決 P 時仍會選 Q。index 找出字母所在位置，越小表示越喜歡。每一票只能支持其中一方。',
       'A plurality means the most first choices. A strict majority requires more than half. A voter ranking RQP supports Q over P even though Q is second. The index method gives the letter position. Smaller positions mean stronger preference. Each ballot supports exactly one side.',
       '## 3　逐一對決 · Pairwise contests')
    code('duel','''def prefer(x, y):
    count = 0
    for number, order in groups:
        if order.index(x) < order.index(y):
            count += number
    return count

for x, y in [("P", "Q"), ("P", "R"), ("Q", "R")]:
    print(x, y, prefer(x, y), prefer(y, x))
    assert prefer(x, y) + prefer(y, x) == total''')
    md('proof',
       'Borda 計分依次給 3、2、1 分。每票總分不變，所以三項總分應為票數的六倍。對任一選項而言，它若在一張票上排第 k 位，後面有 3−k 個對手，得分剛好等於 1 加上排在它後面的項數。把所有票相加，便能用對決表反查總分。',
       'Borda awards 3, 2 and 1 points. Every ballot contributes six points, so all scores sum to six times the ballot count. An option in position k, counted from one, has 3−k opponents below it. Its points equal one plus that count. Summing over ballots gives a second check using the pairwise table.',
       '## 4　用另一種算法驗算 · A second way to count')
    code('tally','''labels = ["P", "Q", "R"]
first_votes, borda = [], []
for option in labels:
    top = 0
    points = 0
    for number, order in groups:
        position = order.index(option)
        if position == 0:
            top += number
        points += number * (3 - position)
    first_votes.append(top)
    borda.append(points)
    print(option, top, points)
assert sum(first_votes) == total
assert sum(borda) == 6 * total''')
    md('second-count',
       '以 P 為例，從總票數開始，加上偏好 P 多於 Q 及偏好 P 多於 R 的人數。若前三步正確，兩個方法應完全吻合。為甚麼單看所有分數的和仍未足以保證每一項正確？',
       'For P, start with the total number of ballots, then add the counts preferring P over Q and P over R. The results should agree exactly. Why is checking the grand total alone insufficient?')
    code('verify','''for index, x in enumerate(labels):
    check = total
    for y in labels:
        if x != y:
            check += prefer(x, y)
    assert check == borda[index]
    print(x, check)''')
    md('example',
       '預設九票時，P 有四票首選，未過半。Q 的三張首選票加上 RQP 兩票，在對決中以五比四勝 P。下圖把票數和分數放在不同縱軸，只在各圖內比較高低。左圖虛線是票數的一半。',
       'With the default nine ballots, P has four first choices and falls short of a majority. Three Q-first ballots and two RQP ballots let Q beat P by five to four. The plots have different units. Compare heights within each panel. The dashed line at left marks half the votes.',
       '## 5　同一疊票的兩幅圖 · Two views of the same ballots')
    code('plot-work','''with plt.rc_context({"figure.dpi": 132, "font.size": 10}):
    fig, (left, right) = plt.subplots(1, 2, figsize=(7.5, 3.7), layout="constrained")
    xbars = left.bar(labels, first_votes, color=ink, width=0.58)
    ybars = right.bar(labels, borda, color=accent, width=0.58, edgecolor="white", hatch="//")
    left.axhline(total / 2, ls="--", color="#24364a", lw=1)
    left.set(ylabel="First choices", ylim=(0, max(first_votes) + 2))
    right.set(ylabel="Borda points", ylim=(0, max(borda) + 4))
    left.bar_label(xbars, label_type="center", color="#102836", fontweight="bold")
    right.bar_label(ybars, padding=2)
    plt.show()
    plt.close(fig)''')
    md('change',
       '另加一張 PQR，再加一張。每次由 first_group 那格重跑。逐次記下 P 對 Q 的票數、誰有過半首選、誰的 Borda 分數最高。對決剛好打和時要標明。把增票和改掉原有選票分開。',
       'Add one PQR ballot, then another. Rerun from first_group each time. Record the P versus Q vote, any outright majority and the highest Borda score. Mark a tied contest explicitly. Distinguish adding ballots from editing old ballots.')
    code('revision','''my_tie_case = ""
my_majority_case = ""
my_rule_comparison = ""''')
    md('trial',
       '改選四個展覽主題。23 張票由最喜歡排到最不喜歡。先檢查票型。依次列相對多數、首兩名決選、淘汰首名最少者、Coombs 淘汰末名最多者及 4、3、2、1 分 Borda 的結果。兩種淘汰法均到只剩兩項才由多數決定。每刪除一項，其餘相對次序保持不變。',
       'Now consider four exhibition themes on 23 ballots, best to worst. Check the ballots. Apply plurality, a top-two runoff, elimination by fewest first choices, Coombs elimination by most last choices and Borda with 4, 3, 2, 1. In both eliminations continue to two before using a majority. After removing one option, preserve the relative order of all others.',
       '## 6　獨立實驗 · Exhibition themes')
    code('trial-work','''election = [(2, "CDBA"), (8, "BADC"), (7, "ADCB"), (6, "DCAB")]
active = "ABCD"
rounds = []
for number, order in election:
    # 請用四個字母重新驗票 · Validate the four-option ballots
    pass''')
    md('check',
       '先前的 prefer 固定使用舊的 groups。請把新票組作為額外輸入，另寫一個函數。逐對核票，找出有否首名過半、對決全勝或全敗的選項。逐一檢查前四種規則是否符合相應條件。若前提沒有出現，就標為本例無法檢驗。',
       'The earlier prefer function reads the old groups. Write a new function that takes the new ballot list as an input. Check every pair. Look for a first-choice majority, a winner over every opponent or a loser to every opponent. Check the relevant conditions for each of the first four rules. Mark any condition whose premise is absent as untested in this example.')
    code('audit','''my_vote_totals = []
my_pair_matrix = []
my_checks = ""''')
    md('submit',
       '最後移除 C，以 3、2、1 重算 Borda，檢查留下各項的相對名次。這與只把某一項向上移是否同一種改動？提交核票表、每輪紀錄、程式及解釋。保留打和，勿按字母順序偷偷決定勝者。',
       'Remove C and recompute Borda with 3, 2, 1. Compare the surviving ranks. Is withdrawal the same change as moving one option higher? Submit your vote audit, round records, code and explanation. Keep ties visible and avoid accidental alphabetic tie-breaking.',
       '### 提交 · Submission')
    code('report','''my_rank_change = ""
my_rule_choice = ""
my_limitation = ""''')
    md('source',
       '改編自姜啟源、謝金星、葉俊《數學模型》第五版第 7.6 節復習題 1，印頁 267。全部選票為模擬。',
       'Adapted from Jiang, Xie and Ye, Mathematical Models, fifth edition, section 7.6, review problem 1, printed page 267. All ballots are simulated.',
       '### 來源 · Source')


LABS = {
    "J-07.06-Q01": ("11.3", "同一疊選票，誰勝出？", "Who wins on the same ballots?", votes),
    "J-07.T-Q06": ("11.2", "抽中兩次，是兩粒紅棋嗎？", "Do two hits mean two red counters?", draws),
    "J-07.T-Q14": ("8.4", "新增一個選項會改變舊排名嗎？", "Can a new option reverse an old ranking?", ranks),
    "G5-2.4-P-02": ("5.1", "兩條線相差幾遠才算有用？", "How far apart must predictions be?", speed),
    'G5-2.3-P-06': ('5.1', '紙盤怎樣做乘法？', 'Can a paper dial multiply?', dial),
    'J-06.T-Q07': ('4.1', '第 25 週後還剩多少？', 'What happens after week 25?', gallery),
    'J-06.08-Q01': ('4.3', '補滿名額，比例就不變嗎？', 'Does a full club have stable shares?', club),
}


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    parser.add_argument('ids', nargs='*')
    args = parser.parse_args()
    CACHE.mkdir(exist_ok=True, parents=True)
    for name in ('IPYTHONDIR', 'MPLCONFIGDIR', 'JUPYTER_RUNTIME_DIR', 'JUPYTER_CONFIG_DIR'):
        folder = CACHE/name.lower()
        folder.mkdir(exist_ok=True)
        os.environ[name] = str(folder)
    if not args.check:
        OUT.mkdir(exist_ok=True, parents=True)
    for uid in args.ids or LABS:
        data = build(uid, *LABS[uid])
        target = OUT/(uid+'.ipynb')
        if args.check:
            if not target.is_file() or target.read_bytes()!=data:
                raise SystemExit('Check download for '+uid)
        else:
            target.write_bytes(data)
        print(uid, len(data), 'bytes')


if __name__ == '__main__':
    main()
