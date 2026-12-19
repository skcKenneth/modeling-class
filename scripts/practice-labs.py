"""Build and check bilingual practice notebooks for lessons 4.1, 4.3 and 5.1."""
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
    '5': ('海鹽珊瑚', ['salt_coral'], ['#5878A6', '#C2848A'])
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


LABS = {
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
