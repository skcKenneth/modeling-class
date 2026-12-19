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
    '7': ('霧藍青瓷', ['mist_porcelain'], ['#4F6D8A', '#6B9B8F']),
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


def bike(md, code):
    md('intro',
       '單車比賽要讓不同質量的參賽者做相同的機械功。短程衝刺與勻速騎行能用同一條距離規則嗎？先替一部模型車讀儀表，再用一位車手四天的紀錄檢查你的規則。',
       'A cycling event asks riders of different masses to do equal mechanical work. Should a sprint and a steady ride use the same distance rule? Learn to read a model cart’s meters before testing a rule on four dates for one cyclist.')
    md('hook',
       '模型車直線行駛，每秒記一次速率和功率。速率由 2 m/s 開始，最後也回到 2 m/s。中間跑快一點會改變路程、儀表記錄的功或終點動能嗎？先寫預測。把 peak 依次改成 3、4、5，其他讀數先保持不變。',
       'A cart travels straight ahead. Its speed and power are recorded once per second. It starts and ends at 2 m/s. Will a higher middle speed change the distance, metered work or final kinetic energy? Predict first. Try peak values of 3, 4 and 5, holding the other readings fixed.',
       '## 1　引入 · What can endpoints tell us?')
    code('inputs','''prediction = ""
peak = 4
speed = [2, 3, peak, 3, 2]  # 米每秒 · m/s
power = [8, 12, 18, 10, 4]  # 瓦 · W
mass = 2                    # 公斤 · kg
dt = 1                      # 秒 · s
assert len(speed) == len(power) and peak >= 3''')
    md('explore',
       '五個讀數之間只有四段。用首尾平均估算每秒的貢獻，這等於假設兩次讀數之間由直線相連。第一秒的路程是 2.5 m，儀表記錄的功是 10 J。方括號從 0 起數，range 會在上限前停下。跟著迴圈把第二秒算一次。',
       'Five readings span four intervals. Averaging adjacent readings assumes a straight line between them. The first second contributes 2.5 m and 10 J of metered work. Indexing starts at zero and range stops before its upper bound. Trace the second interval yourself.',
       '## 2　探索 · Count intervals, then add')
    code('meter','''distance = [0]
work = [0]
for i in range(1, len(speed)):
    step = (speed[i-1] + speed[i]) * dt / 2
    energy = (power[i-1] + power[i]) * dt / 2
    distance.append(distance[-1] + step)
    work.append(work[-1] + energy)
    print(i, distance[-1], work[-1])  # 秒、累計米、累計焦耳 · s, cumulative m, cumulative J''')
    md('theory',
       r'質量 $M$ 以 kg 計，速率 $v$ 以 m/s 計，動能 $K=Mv^2/2$ 以 J 計。若水平路面上有效阻力 $F$ 恆定，傳動無損，驅動功可寫成 $Fd+(K_f-K_i)$。每秒功率讀數與速率讀數是兩個獨立的輸入欄位。這組假設讀數未必滿足恆定阻力模型。',
       r'For mass $M$ in kg and speed $v$ in m/s, kinetic energy $K=Mv^2/2$ is in J. On level ground with constant effective resistance $F$ and lossless transmission, input work is $Fd+(K_f-K_i)$. Power and speed are separate input columns. Our invented readings need not satisfy the constant-resistance model.',
       '## 3　理論 · Separate work and stored energy')
    code('changes','''kinetic = [mass * v**2 / 2 for v in speed]
changes = [b - a for a, b in zip(kinetic, kinetic[1:])]
gains = sum(max(0, change) for change in changes)
print(sum(changes), gains)  # 淨變化、只累加正值 · net change, gains only''')
    md('proof',
       r'展開 $(K_1-K_0)+(K_2-K_1)$，中間的 $K_1$ 消去。繼續相加只餘首尾。若每次負值都改成零，哪一項失去了配對？找一段減速，在圖中指出動能下跌但儀表累計功上升的時刻。',
       r'Expand $(K_1-K_0)+(K_2-K_1)$. The two copies of $K_1$ cancel. Continuing leaves only the endpoints. Which cancellation fails if every negative change is replaced by zero? Find a slowdown where kinetic energy falls while cumulative meter work rises.',
       '## 4　簡證 · What cancels?')
    code('plot-work','''seconds = [i * dt for i in range(len(speed))]
fig, ax = plt.subplots(figsize=(8.0, 3.8), dpi=132, layout="constrained")
ax.plot(seconds, work, "o-", color=ink, lw=2, label="Meter work since start")
ax.plot(seconds, [k - kinetic[0] for k in kinetic], "s--", color=accent,
        lw=2, label="Change in kinetic energy")
ax.set(xlabel="Time (s)", ylabel="Energy (J)", xticks=seconds)
ax.legend(frameon=False, loc="upper left")
ax.grid(axis="y", alpha=0.2)
plt.show()
plt.close(fig)''')
    md('legend',
       '讀圖時，橫軸是時間（秒），縱軸是能量（焦耳）。圓點實線代表從開始到當刻的儀表累計功，方點虛線代表相對於起點的動能變化。兩條線同由零開始，右端是否也要重合？',
       'Read time in seconds across and energy in joules up. Solid circles trace cumulative meter work and dashed squares trace the change in kinetic energy since the start. Both start at zero. Must they meet again at the end?')
    md('example',
       r'另一次小車試驗有兩段路。想用 $Fd$ 預測已扣去動能變化的功 $z$。每一段都計一次，符號 $\sum$ 表示把各段的結果加起來。誤差平方和為 $\sum(z-Fd)^2=AF^2-2BF+C$，其中 $A=\sum d^2>0$、$B=\sum dz$、$C=\sum z^2$。配方得到 $A(F-B/A)^2+C-B^2/A$，故非負範圍內取最接近 $B/A$ 的值。試把第二個 z 改為負數，檢查下限。',
       r'In a separate cart test, use $Fd$ to predict the work $z$ remaining after subtracting the kinetic change. Evaluate each term once per interval and add the results, as indicated by $\sum$. The sum of squared errors is $\sum(z-Fd)^2=AF^2-2BF+C$, where $A=\sum d^2>0$, $B=\sum dz$ and $C=\sum z^2$. Completing the square gives $A(F-B/A)^2+C-B^2/A$. Choose the nonnegative value nearest $B/A$. Try a negative second z to test the lower bound.',
       '## 5　例題 · Fit a force without calculus')
    code('estimate','''cart = [(2, 5), (4, 9)]  # 距離與修正後的功 · m and adjusted J
A = sum(d**2 for d, z in cart)
B = sum(d*z for d, z in cart)
force = max(0, B/A)
print(force, "N")
print([z - force*d for d, z in cart], "J")''')
    md('practice',
       '獨立設計賽制。每公斤受阻力 0.30 N，起速 0，終速 6 m/s，目標功 36 kJ。列出人車總質量 60、80、100 kg 下的等功距離，先忽略動能變化再加入。把所得距離代回，檢查每列都回到目標功。說明哪項假設最值得在實地檢查。',
       'Design an event with resistance 0.30 N per kg, starting speed zero, final speed 6 m/s and target work 36 kJ. Tabulate equal-work distances at total masses 60, 80 and 100 kg, first omitting and then including kinetic change. Substitute back to check each target. Which assumption most needs a field check?',
       '## 6　練習 · Predict before revealing')
    md('field',
       r'道路紀錄取四天各自第一組連續 181 個每秒讀數。每組覆蓋 180 秒，按上面方法計算路程 d 和功 Y。另給 $q=(v_f^2-v_i^2)/2$，單位 J/kg。實際質量未知。先假設 80 kg，僅用首兩天分別為 $Fd$ 和 $Fd+Mq$ 估計 F。此處阻力由資料決定。先記下兩個模型各自對末兩天的預測。',
       r'Each day contributes its first run of 181 consecutive one-second readings, covering 180 seconds. Distance d and work Y use adjacent averages as above. Also given is $q=(v_f^2-v_i^2)/2$ in J/kg. Actual mass is unknown. Assume 80 kg and fit F separately for $Fd$ and $Fd+Mq$ using only the first two days. Estimate resistance from the data here. Record both predictions for each remaining day.')
    code('trial-work','''training = [(1055.206, 18.831556, 29139), (1085.455, 29.103888, 38444.5)]
held_inputs = [(944.962, 16.46571), (1134.2875, 13.1512995)]
my_predictions = []
def fit_and_predict(data, inputs, assumed_mass, include_change):
    # 在此填入你的校準與預測 · Add your fit and predictions here
    pass''')
    md('observed-rows',
       '距離 944.962、1134.2875 m 對應的儀表記錄為 24804、44745.5 J。',
       'For 944.962 and 1134.2875 m the meter readings are 24804 and 44745.5 J, respectively.')
    md('check',
       r'以兩次預測的平均絕對誤差 $\sum|Y-\widehat Y|/2$ 比較。改用 60 和 100 kg，各自重擬合。若交換校準日與檢驗日，排序是否穩定？提交附程式、圖、表的短論文，分開討論預測準確度及跨車手公平性的證據。',
       r'Compare mean absolute errors $\sum|Y-\widehat Y|/2$ for the two predictions. Refit at 60 and 100 kg. Does swapping training and test days preserve the ranking? Submit a short paper with code, a figure and a table. Discuss predictive accuracy and evidence for fairness across riders separately.',
       '### 核對與提交 · Check and submit')
    code('report','''my_distances = []
my_errors = []
my_conclusion = ""
my_missing_evidence = ""''')
    md('source',
       '改編自 Giordano 等第五版第 2.5 節專題 1，印頁 104。小車為模擬。道路摘要來自 [Inria 單車資料](https://inria.github.io/scikit-learn-mooc/python_scripts/datasets_bike_rides.html)，同一車手於 2020 年 8 月 18、20、26 日及 9 月 13 日的紀錄。',
       'Adapted from Giordano et al., fifth edition, section 2.5, project 1, printed page 104. The cart is simulated. Road summaries use [Inria ride data](https://inria.github.io/scikit-learn-mooc/python_scripts/datasets_bike_rides.html) for one rider on 18, 20 and 26 August and 13 September 2020.',
       '### 來源 · Source')


def pooling(md, code):
    md('intro',
       '明明還有空位，為甚麼一封信也要退回？先在兩個小信箱做實驗，再研究展卡收集站。你會用枚舉核對平均數，並嘗試證明一個對任何班數都成立的結論。',
       'Why might a letter come back when there is still space? Experiment with two mailboxes, then design a class exhibit desk. Use enumeration to check an average and seek a proof that works for any number of classes.')
    md('hook',
       '左、右兩個信箱各收一封信。每位同學寄一封，各自獨立擲公平硬幣選箱，滿箱就退回。兩位同學是否一定能寄出兩封？三人時又如何？先寫下預測。以下試驗只用 2 至 6 人，方便逐行追蹤。',
       'Left and right mailboxes hold one letter each. Each pupil independently flips a fair coin to choose a box. A full box returns the letter. Will two pupils always send both letters successfully? What about three? Predict before running. Use 2 to 6 pupils in this experiment to keep the list small.',
       '## 1　引入 · A full box beside an empty one')
    code('inputs','''prediction = ""
letters = 3
assert 2 <= letters <= 6''')
    md('explore',
       'product 會列出所有按寄件人次序排列的選擇。例子 LLR、LRL、RLL 都有兩封投左，卻是三個不同結果。用第一、最後及中間任一行檢查箱內實收量。把 letters 改成 2 和 4 再比較。',
       'The product function lists all choices in sender order. LLR, LRL and RLL have two letters on the left but are three distinct outcomes. Inspect the first, last and one middle row. Try 2 and 4 letters as well.',
       '## 2　探索 · Count ordered choices')
    code('choices','''from itertools import product
routes = list(product("LR", repeat=letters))
rows = []
for route in routes:
    left = route.count("L")
    right = letters - left
    kept = min(left, 1) + min(right, 1)
    rows.append((left, kept))
    if len(rows) <= 4 or len(rows) == len(routes):
        print("".join(route), left, right, kept)
print(len(rows))''')
    md('theory',
       r'令 $X$ 為左箱收到的投遞數。實收量是 $g(X)=\min(X,1)$。把數值按出現次數加權平均得到期望。先取平均再套上容量限制，會保留「空箱」的機會嗎？圖中左面畫投遞數，右面畫兩箱合共的實收數。',
       r'Let $X$ count arrivals at the left box. The number kept there is $g(X)=\min(X,1)$. The expectation weights each value by its frequency. Would applying the capacity limit to the average preserve the chance of an empty box? The left plot shows arrivals and the right plot shows total letters kept.',
       '## 3　理論 · Average after applying the limit')
    code('average','''size = len(rows)
mean_left = sum(x for x, kept in rows) / size
mean_kept_left = sum(min(x, 1) for x, kept in rows) / size
mean_total = sum(kept for x, kept in rows) / size
print(mean_left, min(mean_left, 1), mean_kept_left, mean_total)''')
    code('plot-work','''from collections import Counter
arrivals = Counter(x for x, kept in rows)
totals = Counter(kept for x, kept in rows)
fig, axes = plt.subplots(1, 2, figsize=(8, 3.8), dpi=132, layout="constrained")
for axis, counts, values, title, color, hatch in [
    (axes[0], arrivals, range(letters+1), "Arrivals at left box", ink, ""),
    (axes[1], totals, range(3), "Letters kept in both boxes", accent, "//")]:
    axis.bar(values, [counts[x]/size for x in values], color=color,
             edgecolor="white", hatch=hatch, width=0.72)
    axis.set(xticks=list(values), ylim=(0, 1), xlabel=title, ylabel="Probability")
    axis.set_axisbelow(True)
    axis.grid(axis="y", alpha=0.2)
plt.show()
plt.close(fig)''')
    md('legend',
       '兩圖的橫軸都是信件數，縱軸是概率。左圖實色柱數投往左箱的信，右圖斜紋柱數兩箱合共收下的信。先指着左圖的零，再找右圖的零。為甚麼兩處柱高不同？',
       'Both panels show letter counts across and probability up. Solid bars count arrivals on the left. Hatched bars count letters kept by both boxes together. Find zero in each panel. Why do the bars differ in height?')
    md('proof',
       r'把第 i 行的兩箱實收量記為 $a_i,b_i$。先逐行相加再求平均，等於先分兩欄各自求平均再相加，因為 $\sum(a_i+b_i)=\sum a_i+\sum b_i$。這個等式有用到兩箱的實收量獨立嗎？用「左箱空」時右箱的情況回答。',
       r'Write the accepted counts in row i as $a_i,b_i$. Averaging row totals equals adding the two column means because $\sum(a_i+b_i)=\sum a_i+\sum b_i$. Did this require independence of the two accepted counts? Consider what happens on the right if the left box is empty.',
       '## 4　簡證 · Two columns, one average')
    md('example',
       r'左箱只能收 0 或 1。它空著恰好是每封都投右箱，概率為 $(1/2)^n$。所以左箱的期望實收量為 $1-(1/2)^n$。用左右對稱核對兩箱平均數。想一想，如果每箱可收兩封，為甚麼只算空箱就不夠？',
       r'The left box keeps zero or one. It stays empty exactly when all n letters go right, with probability $(1/2)^n$. Thus the expected count kept on the left is $1-(1/2)^n$. Use symmetry to check the total. If each box could keep two, why would its empty probability alone be insufficient?',
       '## 5　例題 · Count the empty cases')
    code('compare','''from fractions import Fraction
one_box = 1 - Fraction(1, 2)**letters
both = 2 * one_box
print(one_box, both, both / letters)
assert float(both) == mean_total''')
    md('practice',
       r'展卡收集站有兩種方案，每班交一張，每班獨立等可能選一格，滿格不能轉投。甲有 $2m$ 個單格，乙有 $m$ 個雙格，每雙格收至多兩張。先令班數 $n=5$、$m=4$，為每種方案枚舉實收張數分布，檢查各自總概率為 1，再以期望實收張數除以 n 比較效率。',
       r'Each class submits one exhibit card, independently choosing a slot uniformly with no retries. A has $2m$ single slots. B has $m$ double slots holding up to two each. Use $n=5$ classes and $m=4$. Enumerate the accepted-count distribution for each design, check each sums to one and compare expected counts divided by n.',
       '## 6　練習 · Does pooling help?')
    code('trial-work','''def card_counts(classes, slots, capacity):
    # 用 product(range(slots), repeat=classes) 逐行累計
    # Accumulate one row at a time with product(range(slots), repeat=classes)
    pass''')
    md('submit',
       r'對所有正整數 n、m 推導兩個效率公式。嘗試把甲相鄰的單格圈成一組，說明這樣的分組選擇是否符合乙的抽法。逐種來卡情形比較，找出所有等號情況。特別檢查 $m=1$ 和 $n=1$。提交分布表、程式、證明和一項現實限制。',
       r'Derive both efficiencies for all positive integers n and m. Pair adjacent single slots in A. Does the resulting choice of group follow the rule for B? Compare outcomes for each arrival pattern and find all equality cases. Check $m=1$ and $n=1$ explicitly. Submit distributions, code, a proof and one practical limitation.',
       '### 提交 · Submission')
    code('report','''my_efficiencies = []
my_equality_cases = ""
my_limitation = ""''')
    md('source',
       '改編自姜啟源、謝金星、葉俊《數學模型》第五版第 8.1 節復習題 1，印頁 281。信箱和展卡均為假設情境。',
       'Adapted from Jiang, Xie and Ye, Mathematical Models, fifth edition, section 8.1, review problem 1, printed page 281. The mailboxes and exhibit cards are hypothetical.',
       '### 來源 · Source')


def spinner(md, code):
    md('intro',
       '一個活動會重複多少次，跟它最終得到哪個結果，是兩個不同問題。先用工作坊的抽色卡示範，然後分析數學社兩個轉盤的計分規則。',
       'How often an activity repeats and which result it eventually gives are different questions. Study a workshop colour draw before analysing the maths club’s two spinners.')
    md('hook',
       '袋中有六張卡。抽到綠色就選海報，紅色就選模型，其餘顏色要放回、混勻再抽。每次抽取獨立且等可能。若抽了十次還沒決定，下一次選中海報的機會會變嗎？試把綠卡由兩張改成一張或五張，紅卡保持一張。',
       'A bag holds six cards. Green selects a poster, red selects a model and any other colour means replace, mix and draw again. Each draw is independent and uniform. If ten draws have failed to decide, does the chance of a poster on the next draw change? Vary the green count from two to one or five and keep one red.',
       '## 1　引入 · Can a decision take forever?')
    code('inputs','''prediction = ""
green = 2
red = 1
total = 6
assert 0 < green <= total - red
again = total - green - red''')
    md('explore',
       '開始時尚未決定的概率是 1。只有這部分會進入下一輪。先手算第二輪才抽到綠卡的概率，跟下面第 2 行的新增值核對。Fraction 保留分數，打印時四欄依次為輪數、新增海報、新增模型及餘下未決概率。',
       'Initially all probability is undecided. Only that part reaches the next round. Compute the chance of first drawing green on round two and check the increment in row two. Fraction keeps exact ratios. Read each line as round, new poster, new model and remaining probability.',
       '## 2　探索 · Follow the undecided share')
    code('paths','''from fractions import Fraction
pending = Fraction(1)
poster = model = Fraction(0)
history = [(poster, model, pending)]
for step in range(1, 9):
    new_poster = pending * green / total
    new_model = pending * red / total
    pending = pending * again / total
    poster += new_poster
    model += new_model
    history.append((poster, model, pending))
    print(step, new_poster, new_model, pending)
    assert poster + model + pending == 1''')
    md('theory',
       r'令單次抽到綠、紅、重抽的概率依次為 $p,q,r$。每輪由上輪的未決部分分出三份。第 k 輪後未決概率為 $r^k$，當輪新增海報概率為 $r^{k-1}p$。找出未決概率首次低於百分之一的輪數。如果圖中八輪仍未達標，試增加迴圈上限。',
       r'Write $p,q,r$ for the probabilities of green, red and retry on one draw. Each round splits the previous undecided share three ways. After round k the unresolved probability is $r^k$, while new posters contribute $r^{k-1}p$. Find the first round with less than one percent unresolved. Extend the loop if eight rounds are insufficient.',
       '## 3　理論 · New outcomes and cumulative outcomes')
    code('plot-work','''rounds = range(len(history))
fig, ax = plt.subplots(figsize=(8.2, 3.9), dpi=132, layout="constrained")
for column, label, line, colour in [
    (0, "Poster by now", "o-", ink), (1, "Model by now", "s--", accent),
    (2, "Undecided", "^:", "#3B4854")]:
    ax.plot(rounds, [float(row[column]) for row in history],
            line, lw=2, color=colour, label=label, markerfacecolor="white")
ax.set(xticks=list(rounds), xlabel="Draws completed", ylabel="Probability", ylim=(-0.04, 1.06))
ax.legend(frameon=False, ncol=3, loc="lower center", bbox_to_anchor=(0.5, 1.0))
ax.grid(axis="y", alpha=0.2)
plt.show()
plt.close(fig)''')
    md('legend',
       '橫軸是已抽次數，縱軸是概率。圓點和方點分別表示截至該輪已選海報和已選模型的累積概率，三角表示仍未決定的概率。用相鄰兩個圓點的高度差，對照表中該輪新增海報的概率。',
       'The horizontal axis counts completed draws. Height gives probability. Circles and squares show cumulative chances of having chosen a poster and a model respectively. Triangles show the undecided share. Compare the rise between successive circles with the new poster probability for that round in the table.')
    md('proof',
       r'記 $S_k=p+rp+\cdots+r^{k-1}p$。用原式減去乘了 r 的一行，中間項消去，得到 $(1-r)S_k=p(1-r^k)$。只要 $0\le r<1$，重複乘 r 可讓未決比例任意小，最終海報概率為 $p/(1-r)$。若所有卡都是重抽卡，推導在哪一步失效？',
       r'Write $S_k=p+rp+\cdots+r^{k-1}p$. Subtract r times this line from itself. The middle terms cancel, leaving $(1-r)S_k=p(1-r^k)$. For $0\le r<1$ repeated multiplication makes the unresolved share arbitrarily small. The eventual poster probability is $p/(1-r)$. Which step fails if every card demands a retry?',
       '## 4　簡證 · Subtract two rows')
    md('example',
       r'若海報記 2 分，模型記負 1 分，期望分是每個終局分數乘以該終局概率後相加。先用八輪的累積結果，再把尚未決定的部分按原規則繼續分配，檢查會否得到相同的最終概率。八輪後仍未決定和得到零分有何分別？',
       r'Give a poster 2 points and a model minus 1. The expected score adds each terminal score times its probability. Use the eight-round totals and send the unresolved part through the original rule again. Check that you recover the eventual probability. How does an undecided case differ from a score of zero?',
       '## 5　例題 · Score only at the end')
    code('score','''final_poster = Fraction(green, green + red)
assert poster + pending * final_poster == final_poster
expected = 2 * final_poster - (1 - final_poster)
print(poster, pending, final_poster, expected)''')
    md('practice',
       '數學社每輪同時轉兩個互相獨立的公平轉盤，各標 1 至 4，各輪獨立。甲首輪和為 5 或 7 加 1 分，2、3 或 8 減 1 分，隨即結束。首輪和為 4 或 6 就定該和為目標，繼續轉至目標或 5 首次出現。目標先出加 1 分，5 先出減 1 分。',
       'Spin two independent fair spinners numbered 1 to 4 each round. Rounds are independent. Under A, opening sums 5 and 7 gain 1 point, while 2, 3 and 8 lose 1 point, ending play. An opening 4 or 6 sets that sum as the target. Continue until the target or 5 first appears. Gain 1 for the target first and lose 1 for 5 first.',
       '## 6　練習 · From a colour draw to two spinners')
    md('task',
       '用有序數對統計各和的頻數。按首輪和逐行記錄首輪概率、最終加減分的條件概率及聯合概率。先確認每行條件概率之和，再確認全表聯合概率之和。證明甲以概率 1 結束，求加、減分概率及期望分。',
       'Count sums from ordered pairs. For each opening sum, tabulate its probability, conditional probabilities of eventual gain and loss and the joint probabilities. Check the conditional row totals and the grand joint total. Prove A ends with probability one and find gain and loss probabilities and expected points.')
    code('trial-work','''from itertools import product
pairs = list(product(range(1, 5), repeat=2))
def outcome_row(opening_sum, pairs):
    # 回傳首輪概率、條件概率和聯合概率 · Return opening, conditional and joint probabilities
    pass''')
    md('submit',
       '乙沿用停止規則，每個終局分數反號，只有首輪 8 仍減 1 分。比較甲、乙的期望分。若乙把首輪 8 改為 0 分，期望分是否為零？提交概率表、程式及你的判斷，解釋為何同一個和在不同輪可以有不同作用。',
       'B keeps the stopping rule and reverses each terminal score except that an opening 8 still loses 1 point. Compare expectations. If an opening 8 instead scores zero under B, is the expectation zero? Submit the table, code and reasoning. Explain how the same sum can play different roles in different rounds.',
       '### 提交 · Submission')
    code('report','''my_table = []
my_expectations = []
my_stopping_argument = ""''')
    md('source',
       '改編自姜啟源、謝金星、葉俊《數學模型》第五版第 8 章訓練題 6，印頁 310。工作坊和轉盤均為課堂假設情境。',
       'Adapted from Jiang, Xie and Ye, Mathematical Models, fifth edition, chapter 8, training problem 6, printed page 310. The workshop and spinners are hypothetical classroom activities.',
       '### 來源 · Source')


def relay(md, code):
    md('intro',
       '一件作品由多個工作站接力處理。只看最後一站的成功率，會怎樣誤判整條路線？先用三站修復工作坊學會追蹤去向，再分析展覽審批。',
       'Several workstations take turns handling an object. How could looking only at the last station’s success rate mislead us? Trace a three-station repair workshop before studying an exhibition review process.')
    md('hook',
       '每件作品從清潔站開始，之後可能到修補站和上色站。每站可完工、轉送或退回。試想第三站保證完工，整體完工率會是百分之百嗎？寫下預測。把第一站轉送率改成 0 或 0.75，第一站完工率保持不變，多出的轉送機會來自哪裡？',
       'Every object starts at cleaning. It may proceed to repair and then painting. Each station can finish the job, pass it on or return it unfinished. If painting always succeeds, must every job succeed? Predict first. Change the first transfer rate to 0 or 0.75 while holding its finish rate fixed. Where do extra transfers come from?',
       '## 1　引入 · Who reaches the final station?')
    code('inputs','''prediction = ""
transfer = 0.5
assert 0 <= transfer <= 0.75
# 完工、轉送、退回 · finish, pass on, return
process = [(0.25, transfer, 0.75 - transfer),
           (0.50, 0.25, 0.25),
           (1.00, 0.00, 0.00)]
assert all(min(row) >= 0 and abs(sum(row) - 1) < 1e-12 for row in process)
assert process[-1][1] == 0''')
    md('explore',
       '三個欄位都是已到該站時的條件概率。每一行都用到達概率乘這三欄。只有轉送的部分可以進入下一站。讀下列輸出，逐行核對「到達量等於完工量、退回量及轉往下站的量之和」。',
       'All three entries are conditional on reaching that station. Multiply each by the probability of reaching it. Only the transferred part enters the next station. Check that arrivals equal the sum of completions, returns and transfers in each line.',
       '## 2　探索 · Follow the branches')
    code('forward','''reach = 1.0
track = []
for i, (finish, send, back) in enumerate(process, start=1):
    done_here = reach * finish
    back_here = reach * back
    track.append((reach, done_here, back_here))
    print(i, reach, done_here, back_here, reach * send)
    reach = reach * send
assert reach == 0''')
    md('theory',
       r'狀態是作品目前所在的地方。如果下一步的概率只取決於目前狀態，這就是馬爾可夫鏈。完工和退回後可想像作品永遠留在該狀態，稱為吸收狀態。畫轉移矩陣時，行代表現在，列代表下一步，每行之和是 1。吸收狀態的自環不算到訪工作站。',
       r'A state records where the object is. When the probabilities of the next step depend only on the present state, we have a Markov chain. Imagine staying forever in the finished or returned state after stopping. These are absorbing states. In a transition matrix, rows represent the present and columns the next step. Each row sums to one. Self-loops after absorption do not count as workshop visits.',
       '## 3　理論 · States and transitions')
    code('plot-work','''sites = [1, 2, 3]
fig, ax = plt.subplots(figsize=(8, 3.8), dpi=132, layout="constrained")
ax.bar([x - 0.18 for x in sites], [r for r, d, b in track], width=0.36,
       color=ink, label="Reaches station")
ax.bar([x + 0.18 for x in sites], [d for r, d, b in track], width=0.36,
       color=accent, edgecolor="white", hatch="//", label="Finishes here")
ax.set(xticks=sites, xticklabels=["Cleaning", "Repair", "Painting"],
       ylim=(0, 1.08), ylabel="Probability from start")
ax.legend(frameon=False)
ax.set_axisbelow(True)
ax.grid(axis="y", alpha=0.2)
plt.show()
plt.close(fig)''')
    md('legend',
       '由左至右是清潔、修補、上色。縱軸以全部起始作品為基準。實色柱表示到達該站的概率，斜紋柱表示在該站完工的概率。用預設設定看上色站，兩柱同高代表甚麼？',
       'Read cleaning, repair and painting from left to right. Heights use all starting jobs as the denominator. Solid bars show arrival probabilities and hatched bars show probabilities of finishing there. With the default settings, what does equal height at painting mean?')
    md('proof',
       r'每件作品用三個 0 或 1 記下是否到過各站。這三個指標的和就是到訪站數，例如 $(1,1,0)$ 代表兩站。把很多作品逐行先加後平均，與先逐欄平均再相加結果相同。按各路徑概率加權也一樣，因此平均站數等於各站到達概率之和。為甚麼本題每站至多到一次很重要？',
       r'For each object, record three indicators of whether it visited each station. Their sum counts visits. For example, $(1,1,0)$ means two. Averaging row sums gives the same result as adding column averages. This also holds with probability weights, so expected visits equal the sum of reach probabilities. Why is it important here that no station can be visited twice?',
       '## 4　簡證 · Count visits by columns')
    md('example',
       '從第一站向前累計完工、退回與到訪數。再倒過來想，已在某一站時，最終完工有兩條互斥路線，即本站完工，或轉送後再完工。reversed 讓最後一站先計算。比較兩個方向的答案，留意浮點數的微小誤差。',
       'Accumulate completions, returns and visits from the start. Then reason backwards. At any station the job can finish here or be sent on and finish later. These events are disjoint. The reversed function processes the last station first. Compare the two answers allowing tiny floating-point errors.',
       '## 5　例題 · Compare forward and backward calculations')
    code('compare','''finished = sum(d for r, d, b in track)
returned = sum(b for r, d, b in track)
visits = sum(r for r, d, b in track)
print(finished, returned, visits)
later = 0
for finish, send, back in reversed(process):
    later = finish + send * later
    print(later)
assert abs(later - finished) < 1e-12
assert abs(finished + returned - 1) < 1e-12''')
    md('practice',
       '校內展覽申請依次經過 A、B、C、D。下列每行是到達該站時的接納、轉送、拒絕概率，只取決於該站。一經接納或拒絕就停止。畫出狀態圖，寫出包括兩個終局的轉移矩陣。從每站出發分別求平均到訪站數及最終接納和拒絕概率。計入起始站。',
       'Exhibition applications move through A, B, C and D in order. Each row below gives acceptance, forwarding and rejection probabilities conditional only on the current station. Stop on acceptance or rejection. Draw the chain and write its transition matrix including both terminal states. For each start, compute the expected number of stations visited including the start and the eventual acceptance and rejection probabilities.',
       '## 6　練習 · Four starting points')
    code('trial-work','''applications = [(0.30, 0.60, 0.10), (0.40, 0.40, 0.20),
                (0.50, 0.20, 0.30), (0.75, 0.00, 0.25)]
def review_from(rows, start):
    # 用 0 代表 A，依此類推 · Use 0 for A and continue in order
    pass''')
    md('submit',
       '推導一般 k 站公式，假設末站不能再轉送。把 A 換成 (0.30, 0, 0.70) 重算。先預測哪些起點的結果會變，再對照程式。提交矩陣、推導、兩張起點比較表及一項容許返回前站時要修改的地方。',
       'Derive formulas for k stations with no forwarding at the last one. Replace A by (0.30, 0, 0.70). Predict which starting points are affected and check by rerunning. Submit the matrix, derivation, both tables by start and one change needed if returning to an earlier station were allowed.',
       '### 提交 · Submission')
    code('report','''my_matrix = []
my_start_tables = []
my_boundary_check = ""''')
    md('source',
       '改編自姜啟源、謝金星、葉俊《數學模型》第五版第 8 章訓練題 10，印頁 311。兩組概率均為教學假設。',
       'Adapted from Jiang, Xie and Ye, Mathematical Models, fifth edition, chapter 8, training problem 10, printed page 311. Both probability tables are teaching assumptions.',
       '### 來源 · Source')


LABS = {
    "J-08.T-Q10": ("7.4", "最後一站保證成功，足夠嗎？", "Is success at the last station enough?", relay),
    "J-08.T-Q06": ("7.1", "還沒有決定，要再轉幾次？", "How many more spins until a decision?", spinner),
    "J-08.01-Q01": ("7.3", "還有空位，為何要退件？", "Why return a letter when space remains?", pooling),
    "G5-2.5-J-01": ("5.1", "相同距離需要相同的功嗎？", "Does equal distance require equal work?", bike),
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
