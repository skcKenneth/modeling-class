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
    '2': ('孔雀霧金', ['peacock_gold'], ['#327985', '#AD9152']),
    '4': ('孔雀霧金 × 勃艮第灰', ['peacock_gold', 'burgundy_gray'], ['#AD9152', '#526879']),
    '5': ('海鹽珊瑚', ['salt_coral'], ['#5878A6', '#C2848A']),
    '6': ('桑葚煙粉', ['mulberry_smoke'], ['#794B68', '#687B87']),
    '7': ('霧藍青瓷', ['mist_porcelain'], ['#4F6D8A', '#6B9B8F']),
    '8': ('靛紫冰橙 × 勃艮第灰', ['indigo_orange', 'burgundy_gray'], ['#C0895D', '#713E50']),
    '9': ('薄荷淺海藍', ['mint_sea'], ['#7C9B8F', '#7E98AB']),
    '10': ('月白莓霧', ['moonberry_mist'], ['#9C7188', '#7B9AA3']),
    '11': ('霧藍青瓷 × 紫煙薄荷', ['mist_porcelain', 'violet_mint'], ['#6B9B8F', '#8F80AE']),
    '12': ('紫煙薄荷', ['violet_mint'], ['#8F80AE', '#729D94']),
    '14': ('霧海玫瑰', ['mist_rose'], ['#527F94', '#BD859C']),
    '15': ('靛紫冰橙 × 孔雀霧金', ['indigo_orange', 'peacock_gold'], ['#9B8FB6', '#327985'])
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

    def extended_task(minimum_chapter):
        if not uid.startswith('G5-'):
            return False
        chapter = uid.split('-')[1].split('.')[0]
        return chapter in ('A', 'B') or (chapter.isdecimal() and int(chapter) >= minimum_chapter)

    def md(key, zh, en, section=None):
        if key == 'exercise' and extended_task(7):
            zh += ' 下方的 def 用來定義函數。pass 只是留空，請換成自己的步驟，保留行首縮排。寫完後另開一格呼叫函數驗算。'
            en += ' Below, def defines a function. Replace each pass placeholder with your steps, keeping the indentation. Call the function in a new cell to test it.'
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
    # Keep the independent task usable after extracting the notebook by itself.
    if extended_task(5):
        section = uid.split('-')[1]
        bank = ROOT / 'src/data/practice' / f'G-{section}.json'
        rows = json.loads(bank.read_text(encoding='utf-8'))
        task = [row for row in rows if row['id'] == uid or row['id'].startswith(uid+'-')]
        assert task and task[0]['id'] == uid and task[0]['unit'] == unit
        index = next(i for i, c in enumerate(doc.cells) if c.id == 'trial-work')
        content = ['### 獨立練習 · Independent task　'+uid]
        for row in task:
            if row['id'] != uid:
                content.append('**'+row['id']+'**')
            content.extend(row['prompt'])
        if uid == 'G5-10.1-P-02':
            content.append('### 前題資料 · Matrices from the preceding problem')
            content.extend([
                '機械人社選路線（行），要使得分或過關概率最高。對手選障礙（欄），要使該值最低。雙方同時選擇。',
                'The robotics club selects a route (row) to maximise its score or pass probability. The rival selects an obstacle (column) to minimise it. They act simultaneously.',
            ])
            for ref in rows:
                if ref['parent'] == 'G5-10.1-P-01':
                    content.append('**'+ref['id']+'**')
                    content.extend(ref['prompt'])
        doc.cells.insert(index, nb.v4.new_markdown_cell('\n\n'.join(content), id='full-task'))
        if uid == 'G5-11.1-P-04':
            md('observed-rows', *task[0]['hint'])
            doc.cells.insert(index + 1, doc.cells.pop())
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


def signup(md, code):
    md('intro',
       '一條幾乎穿過所有點的線，會不會令你預留太多位置？先從打印機的試印紀錄學習按時間試驗預測，再替相展籌委會寫建議。你會用到乘方、平方根和一個新工具，叫自然對數。',
       'Could a line that passes close to every point make you reserve too many places? Test forecasts in time order using a printer run before advising the exhibition team. We will use powers, square roots and a new tool called the natural logarithm.')
    md('hook',
       '一部逐漸加速的打印機在第 1、2、3 分鐘末合共送出 3、7、12 張。有人預計總張數跟時間成正比，另一人預計每分鐘都乘同一個倍數。第 4 分鐘你較相信哪個模型？在看結果之前記下理由。',
       'A printer warming up has delivered a total of 3, 7 and 12 sheets by minutes 1, 2 and 3. One proposal makes the total proportional to time. Another applies a constant multiplier each minute. Which do you trust for minute 4? Record a reason before seeing the outcome.',
       '## 1　引入 · One more minute')
    code('inputs','''prediction = ""
minutes = [1, 2, 3]
sheets = [3, 7, 12]
reading = 18  # 第四分鐘的模擬檢驗值 · Simulated test reading at minute four''')
    md('explore',
       '要是每分鐘增加同一數量，相鄰讀數的差應相等。若總量按固定倍數增加，比值應相等。先口算兩組，再執行。zip 把原序列與從第二個數開始的序列配對，最後單獨剩下的一個數會略去。',
       'Equal additions give equal differences. Constant multipliers give equal ratios. Calculate both by hand and run the check. The zip function pairs the series with its tail starting at the second item. It stops when the shorter sequence ends.',
       '## 2　探索 · Differences or ratios?')
    code('steps','''for earlier, later in zip(sheets, sheets[1:]):
    print(later - earlier, later / earlier)''')
    md('theory',
       r'以首三點畫兩條候選曲線。正比例 $L(t)=ct$ 要通過原點，這裏用最後一個已知點定斜率。指數 $E(t)=Aq^{t-1}$ 從第 1 分鐘的 A 張開始，q 是每分鐘倍數。由第 1 至 3 分鐘只有兩個間隔，因此 $q^2=12/3$。Python 的雙星號表示乘方。',
       r'Use the first three points. Proportional $L(t)=ct$ must pass through zero. Here the last training point fixes its slope. Exponential $E(t)=Aq^{t-1}$ starts with A sheets at minute 1 and multiplies by q each minute. There are two intervals from minute 1 to 3, so $q^2=12/3$. Python uses two asterisks for powers.',
       '## 3　理論 · Count the gaps')
    code('fit','''from math import sqrt, log
rate = sheets[-1] / minutes[-1]
multiplier = sqrt(sheets[-1] / sheets[0])
def forecasts(t):
    return rate*t, sheets[0]*multiplier**(t-1)
print(rate, multiplier)
print(*forecasts(4))''')
    md('proof',
       r'自然對數 $\ln u$ 是把數 e 提升至甚麼次方才得到正數 u。因為 $e^xe^y=e^{x+y}$，乘法取對數後變加法。所以 $\ln E(t)=\ln A+(t-1)\ln q$ 是一條直線。這條線的斜率是 $\ln q$。先算出斜率才用指數函數還原 q。零張無法直接取對數。',
       r'The natural log $\ln u$ is the power of e giving positive u. Since $e^xe^y=e^{x+y}$, logs turn multiplication into addition. Then $\ln E(t)=\ln A+(t-1)\ln q$ is a line with slope $\ln q$. Exponentiating the slope recovers q. A count of zero has no real logarithm.',
       '## 4　簡證 · Why a log plot straightens growth')
    code('recover','''from math import exp, isclose
slope = (log(sheets[-1]) - log(sheets[0])) / 2
print(slope, exp(slope))
assert isclose(exp(slope), multiplier)''')
    md('example',
       r'回到張數比較。若觀察為 y，預測為 $\hat y$，殘差是 $y-\hat y$。平均絕對誤差把各殘差的絕對值相加再除以點數。每行依次列出模型編號、首三分鐘的平均絕對誤差、末次的有號殘差及其絕對值。只改 reading 為 20 或 24，重跑。先預測哪個讀數會令兩個模型的絕對檢驗誤差相等。這時兩者的殘差符號相同嗎？',
       r'Compare in sheets. The residual is observation minus prediction, $y-\hat y$. Mean absolute error averages the absolute values. Each line gives a model index, training MAE, the signed test residual and its absolute value. Change only reading to 20 or 24 and rerun. First predict which reading makes the absolute test errors equal. Do the residuals then have the same sign?',
       '## 5　例題 · Score a future reading')
    code('compare','''for model in [0, 1]:  # 0 正比例，1 指數 · 0 proportional, 1 exponential
    gaps = [y-forecasts(t)[model] for t, y in zip(minutes, sheets)]
    mae = sum(abs(v) for v in gaps) / len(gaps)
    residual = reading - forecasts(4)[model]
    print(model, mae, residual, abs(residual))''')
    code('plot-work','''fig, ax = plt.subplots(figsize=(8, 3.8), dpi=132, layout="constrained")
grid = [1 + i/40 for i in range(121)]
ax.plot(grid, [forecasts(t)[0] for t in grid], "-", color=ink, lw=2, label="Proportional")
ax.plot(grid, [forecasts(t)[1] for t in grid], "--", color=accent, lw=2, label="Exponential")
ax.scatter(minutes, sheets, color="#263444", s=35, zorder=4, label="Fit data")
ax.scatter([4], [reading], marker="D", facecolors="white", edgecolors=ink,
           linewidths=2, s=65, zorder=5, label="Later reading")
ax.axvline(3.5, lw=1, color=accent, ls=":")
ax.set(xticks=[1,2,3,4], xlabel="Time (min)", ylabel="Total sheets", ylim=(0, max(27, reading+3)))
ax.legend(ncol=2, frameon=False, loc="upper left")
ax.grid(axis="y", alpha=0.2)
plt.show()
plt.close(fig)''')
    md('legend',
       '橫軸是分鐘，縱軸是累計張數。實線為正比例，虛線為指數。圓點參與建模，直點線右方的空心菱形只用作檢驗。改動菱形高度時，兩條曲線有移動嗎？如果有，檢查有否提早讀取檢驗值。',
       'Read minutes across and cumulative sheets up. The solid curve is proportional and the dashed curve exponential. Circles belong to the fitting period. The open diamond to the right of the divider is for testing. Do the curves move as the diamond changes? If so, check for accidental use of the test outcome.')
    md('practice',
       r'相展共有 64 個名額。先用首四個週末的累計報名數，按原點和第 4 週畫 $P=ct$，再按第 1 和第 4 週在半對數圖連線估計 $P=ae^{bt}$。寫出 c 的單位、a、b 和每週倍數。分別求兩個未設上限的模型首次預測超過容量的整數週次。另定一個尊重名額的版本。在展開資料前保存各模型對第 5、6 週的預測。',
       r'A photo exhibition has 64 places. Use the first four weekend totals. Draw $P=ct$ through the origin and week 4. Estimate $P=ae^{bt}$ by joining weeks 1 and 4 on semilog axes. Give c with units, a, b, the weekly multiplier and the first integer week above capacity for each increasing rule. Also specify a version respecting capacity. Save all forecasts for weeks 5 and 6 before revealing their counts.',
       '## 6　練習 · Will an exhibition need another session?')
    code('trial-work','''registration = [(1,6), (2,13), (3,25), (4,48)]
test_weeks = [5,6]
places = 64
my_forecasts = []
def plan_event(training, future, limit):
    # 從活動資料重新估計參數 · Estimate fresh parameters from event data
    pass''')
    md('observed-rows','第 5、6 週的累計報名數分別為 55、61 人。',
       'At weeks 5 and 6 the cumulative registration counts were 55 and 61 respectively.')
    md('submit',
       '用首四週和末兩週分別評分，檢查首四週殘差的符號。交原圖、殘差圖和程式，寫一篇短論文向籌委會交代選擇。說明名額、成功登記及潛在需求之間的分別，提出下一項要量度的資料。',
       'Score the first four and last two weeks separately. Check the early residual signs. Submit an original-scale plot, residual plot, code and a short paper for the organisers. Distinguish places, confirmed registrations and latent demand. Identify a useful next measurement.',
       '### 提交 · Submission')
    code('report','''my_errors = []
my_decision = ""
my_next_measurement = ""''')
    md('source','改編自 Giordano 等第五版第 3.1 節第 5 題，印頁 114。打印機和相展均為模擬。',
       'Adapted from Giordano et al., fifth edition, section 3.1, problem 5, printed page 114. Both printer and exhibition records are simulated.',
       '### 來源 · Source')


def orbit(md, code):
    md('intro',
       '教室牆上有一列大小不同的正方形，球場邊有一排模擬行星。怎樣從圖中分辨「每多一單位」和「每放大一倍」？先探索面積，再獨立分析軌道週期。',
       'Squares of different sizes line a classroom wall, and a model solar system sits beside the court. How can a plot distinguish one more unit from a doubling? Explore areas, then analyse orbital periods independently.')
    md('hook',
       '正方形邊長從 1 cm 變到 2 cm，面積增加多少？由 2 變到 4 呢？寫下面積的差及倍數。觀察員只改動邊長為 3 cm 的一次讀數，試將 middle 依次設成 9、8、11。',
       'A square grows from side 1 cm to 2 cm, then from 2 to 4. Predict both differences and ratios of areas. Change just the reading at side 3 cm by setting middle to 9, 8 and 11.',
       '## 1　引入 · Adding or scaling?')
    code('inputs','''prediction = ""
middle = 9
side = [1, 2, 3, 4]
area = [1, 4, middle, 16]
assert min(side) > 0 and min(area) > 0''')
    md('explore',
       r'兩點割線的斜率為 $(y_2-y_1)/(x_2-x_1)$。先在原圖計算相鄰割線，再在兩個軸都取自然對數的座標重算。log 是自然對數函數。每行顯示左端邊長、原圖斜率和變換後斜率。哪些列受到 middle 影響？',
       r'A secant slope is $(y_2-y_1)/(x_2-x_1)$. Compute successive slopes on raw axes and again after taking natural logs of both coordinates. The log function gives natural logs. Each row shows left side length, raw slope and transformed slope. Which rows depend on middle?',
       '## 2　探索 · Compare consecutive slopes')
    code('slopes','''from math import log, exp
def secant(x0, y0, x1, y1):
    return (y1-y0) / (x1-x0)
for i in range(len(side)-1):
    x, u = side[i], side[i+1]
    y, v = area[i], area[i+1]
    print(x, secant(x,y,u,v), secant(log(x),log(y),log(u),log(v)))''')
    md('theory',
       r'把 $y=Cx^a$ 的 x、y 都用指定單位的正數表示，並假定 $C>0$。根據乘積及乘方的對數規則，$\ln y=\ln C+a\ln x$。橫軸為 $\ln x$、縱軸為 $\ln y$ 時，直線的斜率等於 a，截距等於 $\ln C$。exp 可將截距還原成 C。為何不能把 x 等於零的點直接放上這張圖？',
       r'Use positive numerical values in fixed units in $y=Cx^a$, with $C>0$. Product and power rules give $\ln y=\ln C+a\ln x$. With $\ln x$ across and $\ln y$ up, the slope is a and the intercept is $\ln C$. The exp function recovers C from the intercept. Why can a point with x equal to zero not be entered directly?',
       '## 3　理論 · Read a power law as a line')
    code('endpoints','''a = secant(log(side[0]), log(area[0]), log(side[-1]), log(area[-1]))
constant = exp(log(area[0]) - a*log(side[0]))
print(a, constant)
fitted = [constant*x**a for x in side]
print([y-f for y, f in zip(area, fitted)])''')
    md('proof',
       r'對任意 $k>0$，把 x 換成 kx，得到 $C(kx)^a/(Cx^a)=k^a$。相同比例放大 x，y 的倍數與起點無關。反過來只試一組倍數就足夠嗎？還原 middle 後，試想另一條曲線也通過首末點的可能性。',
       r'For $k>0$ replacing x by kx gives $C(kx)^a/(Cx^a)=k^a$. The response multiplier for a given scaling of x is independent of the start. Is one observed doubling enough to verify a power law? Restore middle and think of a different curve through the endpoints.',
       '## 4　簡證 · A scaling prediction')
    code('plot-work','''grid = [1+i/50 for i in range(151)]
fig, (raw, logs) = plt.subplots(1, 2, figsize=(8.4, 3.8), dpi=132, layout="constrained")
raw.plot(grid, [constant*x**a for x in grid], color=ink, lw=2)
raw.scatter(side, area, color=accent, edgecolor="white", s=65, zorder=3)
raw.set(xlabel="Side (cm)", ylabel="Area (sq cm)", xticks=side)
logs.plot([log(x) for x in grid], [log(constant)+a*log(x) for x in grid],
          color=ink, ls="--", lw=2)
logs.scatter([log(x) for x in side], [log(y) for y in area],
             marker="s", color=accent, edgecolor="white", s=55, zorder=3)
logs.set(xlabel="ln(side in cm)", ylabel="ln(area in sq cm)")
for ax in (raw, logs):
    ax.grid(alpha=0.2)
plt.show()
plt.close(fig)''')
    md('legend',
       '左圖的橫、縱軸分別為邊長和面積，右圖兩軸都取了對數。圓點與方點代表相同的觀測，實線和虛線是同一估計在兩套座標下的樣子。找出你改動的點，兩圖垂直距離的單位相同嗎？',
       'The left panel shows side and area. Both axes on the right take logs. Circles and squares show the same observations, while solid and dashed lines show the same estimate in different coordinates. Locate the edited point. Do vertical gaps have the same units?')
    md('example',
       r'面積定律預測 $y/x^2$ 應為定值。逐點除一次，同時檢查原面積誤差。把邊長改用 mm 而保留面積單位，係數會改變。用冪律預測同一件物品的面積，前後必須相同。',
       r'The area law predicts a constant $y/x^2$. Check that ratio at each point along with the original area errors. Change side lengths to mm but keep area units fixed. The coefficient changes. Predictions for the very same objects must agree.',
       '## 5　例題 · Test an invariant and change units')
    code('check','''from math import isclose
coefficient_mm = constant / 10**a
for x, y, estimate in zip(side, area, fitted):
    print(x, y/x**2, y-estimate)
    assert isclose(coefficient_mm * (10*x)**a, estimate)''')
    md('practice',
       r'天文社用八個模擬軌道做展品。下表每列是半長軸 r（模型長度單位）與週期 T（模型天）。先畫原圖，列出相鄰割線斜率，再連首末點作普通直線。獨立在雙對數圖試 $T=Cr^a$，估計 C、a。回到原單位比較兩式的最大絕對誤差。',
       r'An astronomy club has eight simulated orbits. Each row gives semimajor axis r in model length units and period T in model days. Start with a raw plot and successive secant slopes. Draw an ordinary chord between the endpoints. Independently test $T=Cr^a$ on log–log axes and estimate C and a. Compare the maximum absolute errors on the original scale.',
       '## 6　練習 · Infer an orbital relationship')
    code('trial-work','''orbits = [(1,10), (2,28.4), (3,52), (4,79),
          (6,146), (8,227), (12,415), (16,640)]
def analyse_orbits(observations):
    # 從軌道資料重新估計 · Refit from the orbital data
    pass''')
    md('submit',
       '把分數冪改寫成整數冪比值並畫第三張圖，與開普勒第三定律比較。若更換中央天體令週期全部乘 2，哪些數值或比值需要更新？交三幅圖、程式、推導及一項進一步驗證。分清模擬圖形和物理證據。',
       'Rearrange the fractional power into a ratio of integer powers for a third plot. Compare with Kepler’s third law. If changing the central body doubles all periods, which numbers or ratios must change? Submit three plots, code, derivation and a further test. Distinguish a simulated pattern from physical evidence.',
       '### 提交 · Submission')
    code('report','''my_exponent = None
my_max_errors = []
my_ratio = []
my_physical_check = ""''')
    md('source','改編自 Giordano 等第五版第 3.1 節第 7 題，印頁 114–115。行星展品的數據全為模擬。',
       'Adapted from Giordano et al., fifth edition, section 3.1, problem 7, printed pages 114–115. The orbital display uses simulated data.',
       '### 來源 · Source')


def means(md, code):
    md('intro',
       '有人把同一設定下的多次量度先平均，再交給你一張很短的表。能否從這張表重建原來的直線？先研究一個感應器的讀數，再處理紙車實驗。',
       'Someone averages repeated measurements at each setting and hands you a short table. Can that table recover the original fitted line? Investigate a sensor before tackling a paper cart experiment.')
    md('hook',
       '把感應器放在標記 1、2、4，讀數單位為格。中間一組一直讀到 9，若它量度多幾次，你認為哪一條線會移動？先寫理由。把 repeats 從 2 改成 4 或 8。這是用來研究權重的模擬。',
       'Place a sensor at marks 1, 2 and 4 and read its scale in divisions. The middle setting always reads 9. Which fitted line might move when that setting has more readings? Give a reason. Change repeats from 2 to 4 or 8. These are simulated weights.',
       '## 1　引入 · How many votes does a mean get?')
    code('inputs','''prediction = ""
repeats = 2
assert repeats in (2, 4, 8)
groups = [(1,[2,4]), (2,[9]*repeats), (4,[10,12])]''')
    md('explore',
       '每個設定保留三項資料，分別為位置、平均讀數及次數。程式中的 [9]*repeats 會重複建立含 9 的一串數。把表中每組的平均乘次數再相加，與原表總和核對。',
       'Keep position, mean and count for each setting. In Python [9]*repeats creates a list of repeated nines. Multiply each mean by its count, sum the products and compare with the original total.',
       '## 2　探索 · What does a short table keep?')
    code('compress','''short = []
raw = []
for x, values in groups:
    short.append((x, sum(values)/len(values), len(values)))
    for y in values:
        raw.append((x,y,1))
print(short)
print(sum(y*w for x,y,w in short), sum(y for x,y,w in raw))''')
    md('theory',
       r'選直線 $\hat y=a+bx$ 讓加權殘差平方和 $\sum w(y-a-bx)^2$ 最小。先算加權平均 $\bar x=\sum wx/\sum w$，對 y 也照做。固定 b 時，把每個 $y-bx$ 跟常數 a 比較。平方和在平均處最小，故 $a=\bar y-b\bar x$。代回後對 b 配方，得到下面的斜率。至少兩個不同位置要有正權重。',
       r'Choose $\hat y=a+bx$ to minimise $\sum w(y-a-bx)^2$. Compute the weighted mean $\bar x=\sum wx/\sum w$ and likewise for y. At fixed b, compare each $y-bx$ with the constant a. Squared deviations are minimised at their mean, so $a=\bar y-b\bar x$. Substitute and complete the square in b to obtain the slope below. At least two different positions need positive weight.',
       '## 3　理論 · A line with weights')
    code('fit','''def fit(rows):
    assert all(w > 0 for x,y,w in rows)
    total = sum(w for x,y,w in rows)
    mx = sum(w*x for x,y,w in rows) / total
    my = sum(w*y for x,y,w in rows) / total
    spread = sum(w*(x-mx)**2 for x,y,w in rows)
    assert spread > 0
    b = sum(w*(x-mx)*(y-my) for x,y,w in rows) / spread
    return my-b*mx, b''')
    md('proof',
       r'先從一對讀數 2、4 入手。對任意猜測 h，展開可得 $(2-h)^2+(4-h)^2=2(3-h)^2+2$。右方最後的 2 記錄組內散布。它會影響選哪個 h 嗎？試三個 h，把左方與右方第一項的差印出來。獨立題要把此步推廣到任意組。',
       r'Begin with readings 2 and 4. For any prediction h, expansion gives $(2-h)^2+(4-h)^2=2(3-h)^2+2$. The final 2 captures variation within the group. Does it affect the choice of h? Try three predictions and print the difference between the left side and the first term on the right. You will generalise this step independently.',
       '## 4　簡證 · A constant difference')
    code('pair','''for h in [1,3,5]:
    print(h, (2-h)**2 + (4-h)**2 - 2*(3-h)**2)''')
    md('example',
       '依次用原讀數、每組一票和每次讀數一票擬合。每行顯示截距、斜率和該表內的加權平方和。最後一欄還能直接跨表比較嗎？檢查直線時可用 isclose 容許小量浮點誤差。',
       'Fit the full table, one vote per setting and one vote per reading. Each line reports intercept, slope and the weighted sum of squares on that table. Can the last column be compared directly across tables? Use isclose to allow tiny floating-point differences in coefficients.',
       '## 5　例題 · Rebuild the line')
    code('compare','''from math import isclose
equal = [(x,y,1) for x,y,w in short]
lines = []
for data in [raw, equal, short]:
    a, b = fit(data)
    lines.append((a,b))
    print(a, b, sum(w*(y-a-b*x)**2 for x,y,w in data))
print(all(isclose(u,v) for u,v in zip(lines[0], lines[2])))''')
    code('plot-work','''fig, (ax, counts) = plt.subplots(1, 2, figsize=(8.4, 3.9), dpi=132, layout="constrained")
ax.scatter([x for x,y,w in raw], [y for x,y,w in raw], edgecolor=ink,
           facecolor="white", s=50, zorder=4)
for (a,b),style,col,name in [(lines[0], "-", ink, "All readings"),
                             (lines[1], "--", accent, "Equal means")]:
    ax.plot([1,4], [a+b, a+4*b], ls=style, lw=2, color=col, label=name)
ax.set(xticks=[1,2,4], xlabel="Setting", ylabel="Reading (divisions)", ylim=(0,17))
ax.legend(frameon=False, loc="upper left")
counts.bar([x for x,y,w in short], [w for x,y,w in short], width=0.6, color=accent)
counts.set(xticks=[1,2,4], xlabel="Setting", ylabel="Readings per group", yticks=[0,2,4,6,8], ylim=(0,9))
plt.show()
plt.close(fig)''')
    md('legend',
       '兩幅橫軸都是設定位置。左圖空心圓是原讀數，實線用全部讀數，虛線用等權平均。右圖是每個位置的次數。相同的圓會重疊，重合的線也可能像一條線。改動 repeats 並對照截距和斜率。',
       'Both horizontal axes show settings. Open circles are observations. The solid line uses all readings and the dashed line gives equal weight to means. Bars show counts at each setting. Identical readings overlap and coincident lines can appear as one. Change repeats and compare the printed coefficients.')
    md('practice',
       r'紙車試驗有至少兩個斜度設定 t，第 i 組有 $n_i$ 個滑行距離 y（cm）。用含截距最小二乘直線。先證明各組等量時把每組換成平均不改直線。若次數不同，是否一定改變？以下先比較三組原數據，再只替最後一組加兩次量度。',
       r'A paper cart has at least two slope settings t, with $n_i$ travel distances y in cm in group i. Fit a least squares line with intercept. Prove that equal group sizes allow replacement by group means without changing the line. Must unequal counts change it? Compare the original data, then add two readings only at the last setting.',
       '## 6　練習 · Does averaging change a cart experiment?')
    code('trial-work','''cart = [(0,[3,5]), (1,[5,7]), (2,[11,13])]
extra = [10,14]
def compare_cart(data, more):
    # 另建一份新資料保留原表 · Build a second version and preserve the first
    pass''')
    md('submit',
       '兩個版本都要以全部讀數、等權平均和按次數加權平均分別擬合。列出每種平方和按哪一張表計算。交推導、數值核對、程式和一個次數不同的反例或特例，說明要額外保存甚麼才能重建完整平方和。',
       'Fit all readings, equally weighted means and count-weighted means to both versions. Identify the table used in each sum of squares. Submit a derivation, numerical check, code and an unequal-size counterexample or special case. State what else to save to recover the full sum of squares.',
       '### 提交 · Submission')
    code('report','''my_coefficients = []
my_sums = []
my_general_claim = ""
my_special_case = ""''')
    md('source','改編自姜啟源、謝金星、葉俊《數學模型》第五版第 9.8 節復習題 1，印頁 363。感應器和紙車均為模擬。',
       'Adapted from Jiang, Xie and Ye, Mathematical Models, fifth edition, section 9.8, review problem 1, printed page 363. Both experiments are simulated.',
       '### 來源 · Source')


def slopes(md, code):
    md('intro',
       '兩條線越走越開，能否說兩個裝置的變化速率有差異？先量度兩款升降架，再從斜率差、散布和有效資料量判斷。最後獨立分析模型車的位置。',
       'When two lines drift apart, is there evidence of different rates? Study two lift designs using the slope difference, scatter and amount of information. Then analyse model cars independently.')
    md('hook',
       '同一個時間拍攝兩款升降架。每次換一部新樣機，位置單位為 cm，時間單位為秒。模擬器內第二款的斜率可改成 1、2、4。先猜哪次最容易看出兩款速度有別。固定誤差用來示範計算。',
       'Photograph two lift designs at the same set of times using a fresh prototype each time. Positions are in cm and time in seconds. Try 1, 2 and 4 for the second simulated slope. Which difference will be easiest to see? The deviations are fixed to illustrate the arithmetic.',
       '## 1　引入 · Compare rates, not starting heights')
    code('inputs','''prediction = ""
second_rate = 2
times = [0,1,2,3]
first = [6+4*t+e for t,e in zip(times,[1,-1,-1,1])]
second = [8+second_rate*t+e for t,e in zip(times,[-1,1,1,-1])]
print(first, second)''')
    md('explore',
       r'先對每組分開畫最小平方直線。平均時間記作 $\bar t$，時間散布 $S_{tt}=\sum(t_i-\bar t)^2$。函數依次回傳截距 a、斜率 b、殘差平方和 SSE 及時間散布。程式中的 n 是讀數總數。若所有時間相同，斜率是否仍有定義？',
       r'Fit each least squares line separately. Write $\bar t$ for mean time and $S_{tt}=\sum(t_i-\bar t)^2$ for time spread. The function returns intercept a, slope b, residual sum of squares SSE and time spread. Here n counts readings. Would the slope exist if all times were identical?',
       '## 2　探索 · Fit each design')
    code('fit','''def line(t, y):
    n = len(t)
    assert len(y) == n and n >= 3
    mt, my = sum(t)/n, sum(y)/n
    spread = sum((s-mt)**2 for s in t)
    assert spread > 0
    b = sum((s-mt)*(v-my) for s,v in zip(t,y)) / spread
    a = my-b*mt
    sse = sum((v-a-b*s)**2 for s,v in zip(t,y))
    return a,b,sse,spread
fit_a = line(times, first)
fit_b = line(times, second)
print(*fit_a)
print(*fit_b)''')
    md('theory',
       r'要做推斷，假設每組平均位置與時間線性，時間已指定，量度誤差互相獨立、服從均值零且方差相同的常態分布。每組用兩個參數，合併的剩餘自由度為 $n_A+n_B-4$。把兩組 SSE 相加再除以自由度，估計共同誤差方差 $s^2$。這個教學數列由人手設定，不能以它驗證常態假設。',
       r'For inference assume a linear mean position in each group at fixed times with independent, zero-mean normal errors of equal variance. Each fit uses two parameters. The remaining degrees of freedom are $n_A+n_B-4$. Divide the combined SSE by these degrees of freedom to estimate common error variance $s^2$. The illustrative deviations were chosen by hand and cannot validate normality.',
       '## 3　理論 · Pool uncertainty')
    md('proof',
       r'由於時間偏差的和為零，斜率可以寫成 $b=\sum w_i y_i$，其中 $w_i=(t_i-\bar t)/S_{tt}$。權重平方和是 $1/S_{tt}$。獨立誤差相加時，方差按權重的平方相加，即使第二組權重帶負號亦然。代入估計方差後，斜率差的標準誤為 $SE=\sqrt{s^2(1/S_A+1/S_B)}$，其中兩個 S 是各組的時間散布。',
       r'Time deviations sum to zero, so $b=\sum w_i y_i$ with weights $w_i=(t_i-\bar t)/S_{tt}$. Their squares sum to $1/S_{tt}$. Independent errors contribute variance in proportion to squared weights, even when the second group is subtracted. Substitution gives the estimated standard error of the slope difference, $SE=\sqrt{s^2(1/S_A+1/S_B)}$, with separate time spreads S.',
       '## 4　簡證 · Why the uncertainties add')
    code('weights','''mt = sum(times)/len(times)
weights = [(t-mt)/fit_a[3] for t in times]
print(sum(weights), sum(w*w for w in weights), 1/fit_a[3])''')
    md('example',
       r'令 $D=b_A-b_B$。在兩組真實斜率相同的假設下，以上條件給出 t 統計量 $D/SE$。示例用 4 個自由度，雙側 5% 臨界值約 2.776。區間 $D\pm 2.776\,SE$ 包含零時，資料未能在這個水平排除零差異。這仍容許一系列非零差異。',
       r'Set $D=b_A-b_B$. Under equal population slopes and the stated assumptions, $D/SE$ follows a t distribution. For 4 degrees of freedom the two-sided 5% critical value is about 2.776. If $D\pm 2.776\,SE$ contains zero, the data fail to rule out zero difference at this level. A range of nonzero differences can also remain plausible.',
       '## 5　例題 · From a gap to an interval')
    code('interval','''from math import sqrt
df = len(first) + len(second) - 4
assert df == 4
pooled = (fit_a[2]+fit_b[2])/df
se = sqrt(pooled*(1/fit_a[3] + 1/fit_b[3]))
gap = fit_a[1] - fit_b[1]
radius = 2.776 * se
print(df, pooled, se)
print(gap, gap/se, gap-radius, gap+radius)''')
    code('plot-work','''fig, (left, right) = plt.subplots(1, 2, figsize=(8.4, 3.8), dpi=132, layout="constrained")
for name, data, fit, col, mark, style in [
    ("Lift A", first, fit_a, ink, "o", "-"),
    ("Lift B", second, fit_b, accent, "s", "--")]:
    left.scatter(times, data, marker=mark, color=col, label=name)
    left.plot(times, [fit[0]+fit[1]*t for t in times], color=col, ls=style, lw=2)
left.set(xlabel="Time (s)", ylabel="Height (cm)", xticks=times)
left.legend(frameon=False, loc="upper left")
right.axvline(0, ls=":", color=accent, lw=2)
right.errorbar(gap, 0, xerr=radius, fmt="o", color=ink, capsize=7, lw=2)
right.set(yticks=[], xlim=(-3.5, 6.5), xlabel="Slope A minus B (cm/s)", title="95% interval")
right.grid(axis="x", alpha=0.2)
plt.show()
plt.close(fig)''')
    md('legend',
       '左圖是高度對時間，圓點實線為甲，方點虛線為乙。右圖的橫軸是每秒高度增量之差。點為估計，橫線為區間，垂直點線為零。兩條斜率看來不同時，右面的區間是否必定避開零？',
       'The left panel shows height against time, with circles and a solid line for A and squares and a dashed line for B. On the right, the point estimates the rate difference and the horizontal interval shows uncertainty. The dotted vertical line marks zero. Must visually different slopes give an interval excluding zero?')
    md('interaction',
       r'用組別指標 I 把兩條線寫成 $y=a+bt+cI+d\,tI+\epsilon$。若甲用 0、乙用 1，代入便得到甲的斜率 b 和乙的斜率 $b+d$。所以 d 的方向跟上面 D 相反。若改用乙作基準，哪些係數會變？',
       r'Use a group indicator I to write $y=a+bt+cI+d\,tI+\epsilon$. Assigning 0 to A and 1 to B gives slopes b and $b+d$. Hence d has the opposite sign to D above. Which coefficients change if B becomes the reference group?',
       '### 交互作用 · Interaction')
    md('practice',
       '兩組模型車每組在 0 至 5 秒的各整秒分別用兩輛新車量度離標線的距離（cm）。每車只量一次。假設組內平均距離隨時間線性，各誤差獨立、均值零、常態且同方差。先分開擬合，解釋斜率、截距及交點。再以組別及組別與時間的乘積比較斜率。',
       'At each integer time from 0 to 5 seconds, each group measures the distances in cm from a reference line for two fresh model cars. Measure each car once. Assume linear mean distance in each group with independent zero-mean normal errors of common variance. Fit separate lines. Interpret the intercepts, slopes and intersection. Then compare slopes using group and group-by-time terms.',
       '## 6　練習 · Two model car designs')
    code('trial-work','''car_times = [0,0,1,1,2,2,3,3,4,4,5,5]
cars_a = [10,12,15,17,20,22,25,27,30,32,35,37]
cars_b = [12,14,15,17,18,20,21,23,24,26,27,29]
def compare_cars(t, group_a, group_b):
    # 重新計算自由度及臨界值 · Recompute degrees of freedom and use the matching critical value
    pass''')
    md('submit',
       '採用雙側 5% 檢驗。20 個自由度的臨界值為 2.086。交代斜率差方向、95% 信賴區間及與交互作用係數的關係。解釋為何統計判斷不能單獨支持因果結論。若同一輛車被重複量度，哪一個假設要先重查？',
       'Use a two-sided 5% test with critical value 2.086 for 20 degrees of freedom. State your contrast direction, 95% confidence interval and the connection to the interaction coefficient. Explain why the statistical test alone cannot establish causation. Which assumption should you revisit first if the same cars are measured repeatedly?',
       '### 提交 · Submission')
    code('report','''my_lines = []
my_intersection = None
my_interval = []
my_conclusion = ""''')
    md('source','改編自姜啟源、謝金星、葉俊《數學模型》第五版第 9 章訓練題 2，印頁 363–364。全部為教學模擬。',
       'Adapted from Jiang, Xie and Ye, Mathematical Models, fifth edition, chapter 9, training problem 2, printed pages 363–364. All readings are simulated.',
       '### 來源 · Source')


def threshold(md, code):
    md('intro',
       '多處理一件作品，時間忽然增加，是因為每件都更費時，還是要換一台設備？先認識兩段直線，再替印刷社比較三個成本模型。此實驗沿用第 6 章的最小平方直線。',
       'One more item suddenly makes a job take longer. Does each additional item take longer, or did the equipment change? Explore two lines before comparing three cost models for a print club. This lab builds on the least squares line in chapter 6.')
    md('hook',
       '工作坊處理最多三件作品時用第一台機，超過三件換第二台。每批送入 1 至 6 件，記錄整批時間。jump 控制換機後直線在門檻的高度差，依次試 3、0、−2。先估多放一件的時間差會否等於 jump。',
       'The workshop uses its first machine for up to three items and a second machine above three. Record batch times for one to six items. The parameter jump controls the height difference between the lines at the boundary. Try 3, 0 and −2. Predict whether adding one item changes time by exactly jump.',
       '## 1　引入 · One more item')
    code('inputs','''prediction = ""
jump = 3
limit = 3
jobs = [1,2,3,4,5,6]
def seconds(x):
    u = x - limit
    right = int(x > limit)
    return 8 + 2*u + jump*right + u*right
timing = [(x, seconds(x)) for x in jobs]
print(timing)''')
    md('explore',
       'int 把判斷結果轉成零或一。分別代入 3、4，印出件數、相對門檻的件數、指示量和秒數。哪台機負責剛好三件？如果把大於改成大於或等於，哪一行會改分組？',
       'The int function turns a condition into zero or one. At 3 and 4 print size, offset from the boundary, indicator and seconds. Which machine handles exactly three items? Which row switches group if the inequality includes equality?',
       '## 2　探索 · The boundary belongs to one side')
    code('sides','''for x in [limit, limit+1]:
    print(x, x-limit, int(x>limit), seconds(x))
print(seconds(4)-seconds(3))''')
    md('theory',
       r'設 $u=x-h$，門檻為 h。當 $x>h$ 時 I 為 1，其餘為 0。方程 $a+bu+cI+duI$ 在左邊是 $a+bu$，在右邊是 $(a+c)+(b+d)u$。把右邊直線延長至 $u=0$ 就得到 $a+c$。c 表示這個外推值和左邊端點的差。取 $c=0$ 時兩線相接，再取 $d=0$ 就只剩一條線。',
       r'Set $u=x-h$ for a boundary h. Let I equal 1 for $x>h$ and 0 otherwise. The equation $a+bu+cI+duI$ becomes $a+bu$ on the left and $(a+c)+(b+d)u$ on the right. Extending the right line to $u=0$ gives $a+c$. The difference from the left endpoint is c. Setting $c=0$ joins the lines. Also setting $d=0$ leaves a single line.',
       '## 3　理論 · One indicator, three candidates')
    code('plot-work','''fig, ax = plt.subplots(figsize=(8.1, 3.8), dpi=132, layout="constrained")
ax.plot([1,3], [4,8], "-", color=ink, lw=2, label="First machine")
ax.plot([3,6], [8+jump,17+jump], "--", color=accent, lw=2, label="Second line")
ax.scatter([3], [8+jump], s=125, facecolors="white", edgecolors=accent,
           linewidths=2, zorder=3, label="Right limit")
ax.scatter(jobs, [v for x,v in timing], s=35, color=ink, zorder=4, label="Observed")
ax.axvline(limit, color=accent, alpha=0.6, ls=":")
ax.set(xticks=jobs, xlabel="Items per batch", ylabel="Time (s)", ylim=(0,23))
ax.legend(loc="upper left", frameon=False, ncol=2)
ax.grid(axis="y", alpha=0.2)
plt.show()
plt.close(fig)''')
    md('legend',
       '橫軸是件數，縱軸是秒數。實線代表第一台機。虛線把第二台機的趨勢延伸到門檻，空心圈標出外推到門檻的值。小實點是模擬讀數。當 jump 為零，兩個記號位於同一高度，斜率仍可以不同。',
       'Read batch size across and seconds up. The solid line represents the first machine. The dashed line extends the second trend back to the boundary. Its open circle is an extrapolation. Small filled points are simulated observations. With zero jump both symbols share a height even when the slopes differ.')
    md('proof',
       r'比較 h 和 $h+1$，下一件帶來的差為 $(a+c+b+d)-a=c+b+d$，包含門檻差和右邊的一步。以兩台機的例子代入檢查。若只能生產整數件，為甚麼圖中的空心圈不能當成實測？',
       r'Comparing h with $h+1$ gives $(a+c+b+d)-a=c+b+d$, combining the jump and one step on the right. Check the workshop example. With integer batch sizes only, why is the open circle not an observation?',
       '## 4　簡證 · A jump and a one-step change')
    code('check','''assert seconds(4)-seconds(3) == jump+3
print(jump, seconds(4)-seconds(3))''')
    md('example',
       '先用單一直線示範逐點留一。每回拿走一列，餘下各列重擬合，再預測被拿走的讀數。若先用全表求參數再逐點計算殘差，拿走的資料已經影響了直線。下方 rows[:i] 和 rows[i+1:] 分別取出該列之前和之後的資料。',
       'Demonstrate leave-one-out prediction with one line. Remove one row, refit on all remaining rows and predict the missing reading. Fitting once on the full table lets each test row affect the model. The two slices rows[:i] and rows[i+1:] select the rows before and after the omitted one.',
       '## 5　例題 · Refit each time')
    code('line','''def one_line(rows, target):
    mx = sum(x for x,y in rows)/len(rows)
    my = sum(y for x,y in rows)/len(rows)
    den = sum((x-mx)**2 for x,y in rows)
    assert den > 0
    slope = sum((x-mx)*(y-my) for x,y in rows)/den
    return my + slope*(target-mx)''')
    code('leave','''def leave_one_out(rows, model):
    errors = []
    for i,(x,y) in enumerate(rows):
        rest = rows[:i] + rows[i+1:]
        guess = model(rest,x)
        errors.append(y-guess)
        print(x, guess, y-guess)
    return sum(abs(e) for e in errors)/len(errors)
score = leave_one_out(timing, one_line)
print(score)''')
    md('bridge',
       r'要強制兩邊相接，可以先固定共同高度 a。每邊斜率為 $\sum u(y-a)/\sum u^2$，分母需為正。把兩個斜率代回，用全部殘差之和等於零求 a。這來自把整條折線一起向上或向下移，觀察何時平方和最小。每次拿走一點後都要重求 a。',
       r'To force continuity, first fix a shared height a. Each side has slope $\sum u(y-a)/\sum u^2$ if the denominator is positive. Substitute both slopes and solve for a by setting the sum of all residuals to zero. This follows by moving the entire joined line vertically and minimising the sum of squares. Recompute a on every deletion.',
       '### 延伸工具 · A continuous join')
    md('practice',
       r'印刷社每批印 x 張貼紙，超過 100 張便換機。每列是張數和每張成本（元）。作散點圖，比較單一直線、容許跳躍的兩段直線和強制相接的兩段直線。用 $x-100$ 及指示量寫方程。解釋兩邊斜率、截距和門檻跳幅。',
       r'A print club switches machines for batches above 100 stickers. Each pair gives quantity and cost per sticker in currency units. Plot the data and fit a single line, two lines allowing a jump and two lines forced to meet. Use $x-100$ and an indicator in the equations. Interpret slopes, intercepts and jump.',
       '## 6　練習 · Price a batch near the switch')
    code('trial-work','''stickers = [(60,5.8), (70,5.5), (80,5.5), (90,5.1), (100,5.0),
            (110,3.9), (120,3.7), (130,3.3), (140,2.8), (150,2.7)]
def fit_stickers(rows, target, joined):
    # 用這次傳入的 rows 擬合 · Fit only the supplied rows
    pass''')
    md('submit',
       '每個模型都交全表殘差平方和、逐點留一的平均絕對誤差及程式。分別解釋印 100 和 101 張時怎樣推算單價與總成本。指出門檻附近有甚麼資料空缺和一項推斷限制。',
       'Submit the full-data residual sum of squares, leave-one-out mean absolute error and code for each model. Explain unit and total cost estimates at 100 and 101 stickers. Identify a data gap near the boundary and one limit on inference.',
       '### 提交 · Submission')
    code('report','''my_three_rules = []
my_scorecard = []
my_prices = []
my_limit = ""''')
    md('source','改編自姜啟源、謝金星、葉俊《數學模型》第五版第 9 章訓練題 9，印頁 366。所有工時及成本均為教學模擬。',
       'Adapted from Jiang, Xie and Ye, Mathematical Models, fifth edition, chapter 9, training problem 9, printed page 366. All times and costs are simulated.',
       '### 來源 · Source')


def rails(md, code):
    md('intro',
       '校慶有一條會移動的字幕帶。標記只要有一次偏得太遠，字就會被框切去一半。你會選平均偏差小的直線，還是選最大偏差小的直線？先用三格模擬資料比較，再挑戰三條不同的滑軌。',
       'One poorly aligned caption on a moving strip can cut a word in half. Would you choose a line for typical accuracy or for its worst miss? Start with three simulated settings and then calibrate three different rails.')
    md('hook',
       '三格的刻度是 0、1、2。兩端的位置分別為 2 和 10 毫米。若直線穿過兩端，中間預測是多少？中間實測 middle 先用 9，再試 6 和 3。先預測哪一次三點會共線。',
       'The three settings are 0, 1 and 2. The outer positions are 2 and 10 mm. What middle position does a line through those endpoints predict? Start with middle at 9, then try 6 and 3. Predict when all three points will lie on a line.',
       '## 1　引入 · Will the caption fit?')
    code('prediction','''my_midpoint = ""
my_collinear_case = ""''')
    md('explore',
       'zip 把同一位置的兩個數配成一對。固定斜率 a 後，把直線上下平移即改變截距 b。先看穿過兩端的直線，每行列出刻度、實測位置、預測位置、殘差。正殘差代表預測偏低。',
       'The function zip pairs corresponding entries. With slope a fixed, changing the intercept b slides a line vertically. For the line through the endpoints, each row gives setting, reading, prediction and residual. A positive residual indicates a low prediction.',
       '## 2　探索 · Move a line vertically')
    code('inputs','''middle = 9
marks = [0, 1, 2]
positions = [2, middle, 10]
a = (positions[-1] - positions[0]) / (marks[-1] - marks[0])
for x, y in zip(marks, positions):
    guess = a*x + positions[0]
    print(x, y, guess, y - guess)''')
    md('theory',
       r'把 $z_i=y_i-ax_i$ 想成各點想要的截距。要令最壞偏差 D 最小，就找最短區間罩住所有 z。兩端的平均是中心 b，半長是 D。改用平方和時，中心是全部 z 的平均。先算出這兩個中心再看輸出。',
       r'Each point asks for an intercept $z_i=y_i-ax_i$. To minimise the worst miss D, find the shortest interval covering all z. Its midpoint is b and half its length is D. For squared loss the centre is the mean of all z. Calculate both centres before running.',
       '## 3　理論 · Two definitions of centre')
    code('centres','''z = [y - a*x for x,y in zip(marks,positions)]
band = (min(z) + max(z))/2
average = sum(z)/len(z)
print(z)
print(band, average)''')
    md('proof',
       r'若每點距離 b 不超過 D，最大的 z 和最小的 z 之間最多相差 $2D$。用兩端中點便可達到。對這三個等距刻度，任一條直線的中間高度是兩端平均，所以中間讀數與兩端讀數平均的差，絕對值也最多是 $2D$。我們剛才的斜率是否達到這個下界？',
       r'If every z is within D of b, the two extremes can differ by at most $2D$. The midpoint attains the bound. On these equally spaced settings any line predicts the mean of the endpoint predictions at the middle. Thus the middle reading and the mean of the endpoint readings differ by at most $2D$ in absolute value. Does our chosen slope attain this lower bound?',
       '## 4　簡證 · Can another slope do better?')
    code('bound','''from math import isclose
lower = abs(middle - (positions[0]+positions[-1])/2) / 2
worst = max(abs(v-band) for v in z)
print(lower, worst)
assert isclose(lower, worst)''')
    md('example',
       r'每行列出方法、最大絕對誤差 D 和均方根誤差 $\sqrt{\sum e_i^2/n}$，兩項都用毫米。平方和解的殘差總和與刻度乘殘差的總和都應為零。試改 middle，只重跑輸入與以下各格。何時兩項準則給出同一條線？',
       r'Each row gives the method, largest absolute error D and root mean square error $\sqrt{\sum e_i^2/n}$, both in mm. Least squares residuals should sum to zero and so should settings times residuals. Change middle and rerun from the input cell. When do both criteria select the same line?',
       '## 5　例題 · Compare two scorecards')
    code('score','''def errors(b):
    return [y-(a*x+b) for x,y in zip(marks,positions)]
for name, b in [("Band", band), ("Squares", average)]:
    e = errors(b)
    print(name, max(abs(r) for r in e), (sum(r*r for r in e)/len(e))**0.5)
assert abs(sum(errors(average))) < 1e-9
assert abs(sum(x*r for x,r in zip(marks,errors(average)))) < 1e-9''')
    code('plot-work','''fig, (line, err) = plt.subplots(1, 2, figsize=(8.6, 3.8), dpi=132, layout="constrained")
for name, b, c, style, shift, shape in [
        ("Band",band,ink,"-",-.04,"o"), ("Squares",average,accent,"--",.04,"s")]:
    line.plot(marks,[a*x+b for x in marks],style,color=c,lw=2.3,label=name)
    err.scatter([x+shift for x in marks],errors(b),marker=shape,color=c,s=55)
line.scatter(marks,positions,color="#263444",s=45,zorder=4)
line.set(ylabel="Position (mm)",ylim=(-1,13))
line.legend(frameon=False,loc="upper left")
err.axhline(0,color="#475563",lw=1)
err.set(ylabel="Residual (mm)",ylim=(-3.1,3.1))
for ax in (line,err):
    ax.set(xlabel="Setting",xticks=marks,xlim=(-.24,2.24))
    ax.grid(axis="y",alpha=.2)
plt.show()
plt.close(fig)''')
    md('legend',
       '左圖黑點為讀數，實線取最小的最大誤差，虛線取最小平方和。右圖圓點和方點分別為兩法的殘差，稍向左右移方便閱讀。兩圖橫軸同為刻度。當兩線疊合，檢查數表。',
       'Black marks on the left are readings. The solid line minimises worst error and the dashed line minimises squared loss. Circles and squares on the right give the respective residuals, nudged apart for visibility. Both panels use the same settings. Check the table if the lines coincide.')
    md('bridge',
       r'獨立題可試每一對刻度讀數的割線斜率。固定斜率時半帶寬是最大 z 減最小 z 後除二。當最大和最小 z 的身份沒變，它隨斜率作線性變化。故只要刻度不全相同，就可在兩條 z 直線交會處找到最小值。平方和法則用 $a=\sum (x_i-\bar x)(y_i-\bar y)/\sum(x_i-\bar x)^2$ 和 $b=\bar y-a\bar x$。',
       r'For the independent task try secant slopes through every pair of distinct settings. Half the range of z is linear in the slope until an extreme changes identity. With at least two different settings, the range grows at both extremes of slope, so a minimum occurs at a crossing of two z lines. For squared loss use $a=\sum (x_i-\bar x)(y_i-\bar y)/\sum(x_i-\bar x)^2$ and $b=\bar y-a\bar x$.',
       '### 工具 · From three readings to many')
    md('practice',
       r'各自擬合三條滑軌的模擬刻度和位置（毫米）。每軌要比較 $y=ax+b$ 的最小最大絕對誤差解與最小二乘解。各點容許值和新檢查刻度列在下面。試用須所有校準點及新檢查點都合格。先寫下各軌兩個預測，再揭開檢查結果。不得用新讀數擬合。',
       r'Fit the three simulated rails separately, with positions in mm. For $y=ax+b$ compare minimax absolute error with least squares. Limits and new test settings appear below. Trial use requires every calibration row and the new check to pass. Record two predictions per rail before revealing the checks. Keep the test readings out of fitting.',
       '## 6　練習 · A trial decision for each rail')
    code('trial-work','''rails = {
    "A": [(0,5),(1,8),(3,12),(4,12),(6,19),(7,19)],
    "B": [(0,0.24),(10,1.54),(20,2.59),(30,3.73),(45,5.53),(56,6.90),(66,8.17),(75,9.23)],
    "C": [(1,5.1),(1.5,6.4),(2,7.2),(2.5,7.9),(3,9.4),(3.5,10.4),(4,11.5)]
}
limits = {"A": 1.40, "B": 0.10, "C": 0.25}
test_at = {"A": 5, "B": 40, "C": 2.25}
my_frozen_forecasts = {}
def calibrate(data, setting):
    # 用這條軌的資料重估兩線 · Estimate both lines from this rail only
    pass''')
    md('observed-rows','A、B、C 的檢查刻度依次是 5、40、2.25，觀察位置依次為 16.8、5.105、7.84 毫米。',
       'At settings 5, 40 and 2.25 for A, B and C respectively, the positions were 16.8, 5.105 and 7.84 mm.')
    md('submit',
       '列出所有限制、兩線、每筆殘差、最大絕對誤差及均方根誤差。用三點給出最優下界。解釋 A 的重複位置，試算 B 的係數先取兩位小數，判斷 C 是否有任何合格直線。另作敏感度分析，交決策、圖、數據、程式及中英短論文。',
       'Report constraints, both lines, residuals, maximum absolute error and RMSE. Use three points to prove a lower bound. Discuss repeated positions on A, round the B coefficients to two decimals as a separate test, and assess whether any line qualifies on C. Include a sensitivity check, decisions, plots, data, code and a paper in both languages.',
       '### 提交 · Submission')
    code('report','''my_decisions = {}
my_bound = ""
my_sensitivity = ""
my_revision = ""''')
    md('source','改編自 Giordano、Fox、Horton 第五版第 3.2 節第 2 題，印頁 120–121。字幕帶及滑軌均為模擬。',
       'Adapted from Giordano, Fox and Horton, fifth edition, section 3.2, problem 2, printed pages 120–121. The strip and rails are simulated.',
       '### 來源 · Source')


def lamp(md, code):
    md('intro',
       '同一架模型車在兩次試跑的距離都估少 2 厘米。若一次只跑 4 厘米，另一次跑 40 厘米，你認為兩次一樣準嗎？先比較固定差距和固定倍數，再為一盞調光燈選模型。',
       'A toy car travels 2 cm farther than predicted on two runs, one of 4 cm and one of 40 cm. Are the predictions equally accurate? Compare gaps and ratios before modelling a dimmer.')
    md('hook',
       '模型車的兩個預測是 2 和 38 厘米。算出各次的實測值除以預測值。若改為判斷是否撞到固定位置的擋板，你會先看哪種誤差？',
       'The predictions are 2 and 38 cm. Divide each reading by its prediction. Which error would you consider first when asking if the car reaches a fixed barrier?',
       '## 1　引入 · The same gap twice')
    code('prediction','''my_ratios = []
my_criterion = ""''')
    md('explore',
       '想用同一個數預測兩次正讀數。low 固定為 4，high 先取 40，再試 16 和 64。試算 8 和 12 兩個預測。每行顯示預測、最壞厘米誤差和最大偏差倍數。倍數比較把較大的數除以較小的數。',
       'Use a single number for two positive readings. Keep low at 4 and try high at 40, 16 and 64. Test guesses 8 and 12. Each line gives a guess, worst error in cm and worst multiplicative factor. Divide the larger value by the smaller for the factor.',
       '## 2　探索 · Set one prediction')
    code('inputs','''low = 4
high = 40
def scores(p):
    gap = max(abs(p-low), abs(high-p))
    factor = max(high/p, p/low)
    return gap, factor
for guess in [8,12]:
    print(guess, *scores(guess))''')
    md('theory',
       r'若要保護最大厘米誤差，讓兩端距離相同，即取算術平均。若要保護最大倍數，令 $p/L=H/p$，得到幾何平均。對正數，最大倍數的自然對數等於最大絕對對數誤差。log 是自然對數，sqrt 是非負平方根。',
       r'To minimise the worst gap, equalise the two distances using the arithmetic mean. To minimise the worst factor set $p/L=H/p$, giving the geometric mean. For positive values the log of the worst factor is the largest absolute log error. Use log for the natural log and sqrt for the nonnegative square root.',
       '## 3　理論 · Two different midpoints')
    code('centres','''from math import sqrt, log, exp, isclose
linear = (low+high)/2
geometric = sqrt(low*high)
for guess in [linear, geometric]:
    gap, factor = scores(guess)
    print(guess, gap, factor, log(factor))''')
    md('proof',
       r'若兩個差距均不超過 D，就有 $H-L\le2D$。若兩個倍數都不超過 F，就有 $H/L=(H/p)(p/L)\le F^2$。哪一個中心把哪一個不等式變成等號？比較兩種損失的單位。',
       r'If both gaps are at most D then $H-L\le2D$. If both factors are at most F then $H/L=(H/p)(p/L)\le F^2$. Which centre makes which inequality an equality? Compare the units of the two losses.',
       '## 4　簡證 · Two lower bounds')
    code('bounds','''assert isclose(2*scores(linear)[0], high-low)
assert isclose(scores(geometric)[1]**2, high/low)
print(high-low, high/low)''')
    md('example',
       '沿橫軸試不同的正預測。左邊量厘米差距，右邊量對數誤差。程式先算連續問題的最佳值，再畫有限取樣的折線。圖上的最低取樣點一定是精確解嗎？',
       'Try positive predictions along the horizontal axis. The left panel uses gaps in cm and the right uses log errors. The programme computes continuous optima before plotting finite samples. Must the lowest sampled point be the exact answer?',
       '## 5　例題 · What a plotted minimum tells us')
    code('plot-work','''fig, axes = plt.subplots(1, 2, figsize=(8.8, 3.8), dpi=132, layout="constrained")
grid = [low+(high-low)*i/120 for i in range(121)]
for ax, centre, loss, colour, label in [
        (axes[0], linear, lambda p:scores(p)[0], ink, "Worst gap (cm)"),
        (axes[1], geometric, lambda p:log(scores(p)[1]), accent, "Worst log error")]:
    ax.plot(grid,[loss(p) for p in grid],color=colour,lw=2.4)
    ax.axvline(centre,color="#364958",ls=":",lw=1.2)
    ax.scatter([centre],[loss(centre)],s=52,color="#263444",zorder=4)
    ax.set(xlabel="Prediction (cm)",ylabel=label)
    ax.grid(axis="y",alpha=.25)
plt.show()
plt.close(fig)''')
    md('legend',
       '兩圖橫軸都是預測厘米數，左圖縱軸是最壞絕對誤差，右圖是最壞絕對對數誤差。黑點是公式算出的最小值，直點線可讀取相應的預測。比較兩個黑點的橫座標。',
       'Both horizontal axes give the prediction in cm. The vertical axes show worst absolute error on the left and worst absolute log error on the right. A dark point marks each exact minimum. Read the predictions from the dotted lines and compare their horizontal positions.')
    md('bridge',
       r'延伸至 $p_t=A e^{bt}$。若容許原尺度誤差 D，則 $\ln A+bt\le\ln(y_t+D)$。只有 $y_t>D$ 才加對數下界。不要對零或負數取對數。逐一比較各下界減 bt 與每個上界減 bt，可找到斜率 b 的可行區間。增大 D 能否令可行的選擇變成不可行？',
       r'Extend to $p_t=A e^{bt}$. Allowing raw error D requires $\ln A+bt\le\ln(y_t+D)$. Add a log lower bound only when $y_t>D$. Avoid logs of zero or negative numbers. Compare each lower bound minus its bt with each upper bound minus its own bt to find the feasible interval of b. Can increasing D remove a feasible choice?',
       '### 延伸 · Test a band before fitting')
    code('interval','''def bounds_for_reading(y, D):
    bottom = log(y-D) if y>D else None
    return bottom, log(y+D)
for D in [0, low, 2*low]:
    print(D, bounds_for_reading(low, D))''')
    md('practice',
       r'調光展示有六筆模擬數據，每對是分鐘和勒克斯。用 $A e^{bt}$，A 為正，b 為任意實數。分別最小化原單位最大絕對誤差和最大絕對對數誤差。把兩條曲線都還原為勒克斯。每個記錄時刻只容許 22 勒克斯偏差。',
       r'Each simulated dimmer pair gives minutes and lux. Use $A e^{bt}$ for positive A and any real b. Minimise the maximum absolute error in lux and the maximum absolute log error separately. Report both curves in lux. Each recorded minute allows a miss of 22 lux.',
       '## 6　練習 · A curator needs a decision')
    code('trial-work','''light = [(0,12),(1,32),(2,76),(3,128),(4,170),(5,223)]
def test_band(data, D):
    # 先找可行斜率，再求截距 · Find feasible slopes before choosing an intercept
    pass''')
    md('submit',
       r'交兩種算法、每筆預測和殘差、圖及建議。選三個時刻證明原尺度最優性。可利用 $\ln p_t$ 是直線的性質。說明是否足以保證兩個時刻之間也合格。',
       r'Submit both algorithms, point predictions and residuals, a plot and a recommendation. Use three times to prove optimality in lux. You may exploit linearity of $\ln p_t$. Discuss whether the evidence covers times between readings.',
       '### 提交 · Submission')
    code('report','''my_raw_parameters = []
my_log_parameters = []
my_bound = ""
my_limit = ""''')
    md('source','改編自 Giordano、Fox、Horton 第五版第 3.2 節第 4 題，印頁 121。模型車與照度資料均為模擬。',
       'Adapted from Giordano, Fox and Horton, fifth edition, section 3.2, problem 4, printed page 121. Car and lighting data are simulated.',
       '### 來源 · Source')


def races(md, code):
    md('intro',
       '兩個人同時選一扇門。一人藏積分卡，另一人找。讓對手知道你一向偏愛哪扇門，會損失多少？用兩扇門學懂「保證得到幾多」，再決定三部機械車如何排陣。',
       'Two people each choose a door at the same time. One hides a point card and the other looks for it. How much could a predictable habit cost? Learn how to guarantee a score with two doors before ordering three racing robots.')
    md('hook',
       '尋卡者猜中左門得 3 分，猜中右門得 2 分，猜錯得零。藏卡者想令這個分數最低。假如每天都猜左門，對手知道後會怎樣做？若對手先公開藏在哪裏，結果如何？',
       'The seeker scores 3 for finding the card on the left, 2 for finding it on the right and zero for a miss. The hider wants the lowest possible score. How could a hider exploit a seeker who always goes left? What changes if the hiding place is announced first?',
       '## 1　引入 · Who moves first?')
    code('prediction','''my_known_habit = ""
my_announced_case = ""''')
    md('explore',
       '橫行代表尋卡者，直欄代表藏卡者，兩邊都按左、右排列。p 是尋卡者隨機猜左的概率。藏卡者只知道 p，猜測前看不到這一次的抽選。試 p 為 0.2、0.4 及 0.8。預測對手會選哪一欄。',
       'Rows are seeker choices and columns are hiding places, both ordered left then right. The seeker chooses left with probability p. The hider knows p but cannot observe this draw before choosing. Try p at 0.2, 0.4 and 0.8. Predict the column the hider will choose.',
       '## 2　探索 · Read the payoff table')
    code('inputs','''points = [[3,0],[0,2]]
p = 0.2
for row in points:
    print(row, min(row))
columns = list(zip(*points))
print([max(col) for col in columns])''')
    md('theory',
       r'純策略只選一行。該行最小值是保證分數，選最大者。藏卡者逐欄看最大值，再選最小者。兩者相等才有純策略鞍點。混合策略用概率選行。若卡在左門，期望分數為 $3p$，若在右門，則為 $2(1-p)$。最壞的期望分數取兩者較小值。',
       r'A pure strategy selects one row. Its minimum gives a guaranteed score. Pick the largest such minimum. The hider aims for the smallest column maximum. A pure saddle point exists exactly when these bounds agree. A mixed strategy draws a row. Its expected score is $3p$ if the card is left and $2(1-p)$ if right. The lower one is the worst expected score.',
       '## 3　理論 · Guarantees for a mixture')
    code('floor','''def against_columns(p):
    return [p*column[0]+(1-p)*column[1] for column in columns]
def floor_score(p):
    return min(against_columns(p))
print(*against_columns(p))
print(floor_score(p))''')
    md('proof',
       r'兩條線一升一降，較低的一條在交點前上升，之後下降。解 $3p=2(1-p)$。再由藏卡者角度，設藏左概率為 $q$。若兩個純猜法的期望分數相同，任何猜法的加權平均也等於該分數。下界與上界一樣，就排除了單方面改動的好處。兩個期望值都等於 $6/5$。電腦用二進制近似儲存小數，可能印出 `1.2000000000000002` 和 `1.2`。下面用 `isclose` 檢查差距有沒有超出容許誤差。',
       r'One line rises and the other falls. The lower line rises up to the intersection and falls afterwards. Solve $3p=2(1-p)$. Now let $q$ be the chance of hiding left. If both pure guesses have the same expected score, every weighted average of them has that value. Matching lower and upper bounds rule out a profitable one-sided change. Both expectations equal $6/5$. Computers approximate some decimals in binary, so you may see `1.2000000000000002` and `1.2`. The `isclose` check below tests whether the difference is within tolerance.',
       '## 4　簡證 · Match a lower and an upper bound')
    code('certificate','''from math import isclose
p_star = 2/(3+2)
q_star = 2/(3+2)
row_values = [q_star*row[0]+(1-q_star)*row[1] for row in points]
print(p_star, q_star, *row_values)
assert isclose(floor_score(p_star), max(row_values))''')
    md('example',
       '每行列出猜左概率、對方藏左及藏右時的期望分數、最低保證。比較純策略、你選的概率和交點。這是長期平均的保證，單局仍然可以是零分。',
       'Each line gives the probability of guessing left, expected scores against left and right, then the guarantee. Compare pure guesses, your probability and the intersection. This is an expected payoff. A single play can still score zero.',
       '## 5　例題 · A score you can defend')
    code('scores','''for chance in [0,p,p_star,1]:
    print(chance, *against_columns(chance), floor_score(chance))''')
    code('plot-work','''fig, ax = plt.subplots(figsize=(8, 3.7),dpi=132,layout="constrained")
grid = [j/100 for j in range(101)]
ax.plot(grid,[3*x for x in grid],ls="--",lw=2.2,color=ink,label="Card left")
ax.plot(grid,[2*(1-x) for x in grid],ls=":",lw=2.4,color=accent,label="Card right")
ax.plot(grid,[floor_score(x) for x in grid],lw=3.4,color="#233749",label="Guarantee")
ax.vlines(p,0,floor_score(p),lw=1.2,ls="--",color="#34495E")
ax.scatter([p],[floor_score(p)],marker="D",s=65,color="white",edgecolors="#152F44",
           linewidths=2,zorder=5,label="Your choice")
ax.set(xlim=(0,1),ylim=(-.08,3.15),xlabel="Probability of guessing left",ylabel="Expected score")
ax.legend(frameon=False,loc="upper left",ncol=2)
ax.grid(axis="y",alpha=.2)
plt.show()
plt.close(fig)''')
    md('legend',
       '橫軸是猜左概率，縱軸是尋卡者的期望分數。上升虛線與下降點線代表兩個藏卡位置。深色實線沿較低的一條走，菱形標出你選的保證分數。向左或向右移一格能否改善它？',
       'The horizontal axis is the probability of guessing left. The vertical axis is the expected seeker score. The rising dashed line and falling dotted line represent the hiding places. The solid line follows the lower one. The diamond marks your guarantee. Would moving one step improve it?')
    md('bridge',
       'permutations 列出每個標籤只用一次的排列。join 把字母接起來。若兩隊各有兩張卡，下列四組配對是同時密封交次序時的所有可能。先手排再核對。',
       'The function permutations lists orders using each label once. The join method combines letters. With two cards per team, these four pairs exhaust the possible sealed orders. List them by hand before checking.',
       '### 工具 · Enumerate complete orders')
    code('orders','''from itertools import permutations
two = ["".join(t) for t in permutations("UV")]
for left in two:
    for right in two:
        print(left, right)''')
    md('practice',
       '校際機械車賽分三回合，每隊每車只上場一次，同時起跑，較快一方得一分。數據是 H、M、L 三車速度（厘米／秒）。先以最大化期望總分為目標。補充兩個重要假設。若乙先公開固定 HML，甲能贏幾局？若乙逐局先選一部剩下的車讓甲看見呢？辨別哪種安排只有一人需要決策。',
       'A school robot race has three simultaneous-start heats. Each team uses each robot once. The faster robot scores one point. Speeds of H, M and L are in cm/s. Start by maximising expected total points. State two additional assumptions. How many heats can A win against a fixed public HML order from B? What if B picks an unused robot first in each heat and A sees it? Which case has only one decision maker?',
       '## 6　練習 · Binding sealed orders')
    code('trial-work','''speed_A = {"H":9, "M":6, "L":3}
speed_B = {"H":10, "M":7, "L":4}
orders = ["".join(t) for t in permutations("HML")]
def race(order_A, order_B, speeds_A, speeds_B):
    # 每車只跑一次 · Each robot runs once
    pass''')
    md('submit',
       '兩隊同時密封排序，不可改動。甲行乙欄，均依 HML、HLM、MHL、MLH、LHM、LMH 排。列甲勝局矩陣，查純均衡，再找混合均衡，逐一核對雙方對所有純排序的保證。雙方能否各用少於六種排序？改為至少兩勝才得盃，目標改為最大化得盃概率。再單獨把甲 H 提至 11，重做兩種密封計分分析。交含假設、數據、程式、反例與規則建議的短論文。',
       'Both teams submit sealed orders simultaneously. Use A rows and B columns, each in order HML, HLM, MHL, MLH, LHM, LMH. Tabulate wins for A, check pure equilibria and certify a mixed equilibrium against every pure order on both sides. Can each use fewer than six orders? Change to maximising the probability of a trophy requiring at least two wins. Separately raise A’s H speed to 11 and repeat both sealed scoring rules. Submit a short paper with assumptions, data, code, a counterexample and a rule recommendation.',
       '### 提交 · Submission')
    code('report','''my_matrices = {}
my_guarantees = []
my_counterexample = ""
my_rule = ""''')
    md('source','改編自姜啟源、謝金星、葉俊《數學模型》第五版第 10.1 節第 1 題，印頁 372–373。尋卡與機械車數據均為模擬。',
       'Adapted from Jiang, Xie and Ye, Mathematical Models, fifth edition, section 10.1, problem 1, printed pages 372–373. Both games use simulated data.',
       '### 來源 · Source')


def stalls(md, code):
    md('intro',
       '校園走廊有兩個派發地圖的櫃位。每個櫃位想多派幾張，老師想全班少走幾步。兩個目標一定相同嗎？先在九個位置放棋子，然後將人群改為沿路連續分布。',
       'Two school map counters each want to hand out more maps. The teacher wants less walking for the class. Must these goals agree? Start with nine counters on a number line, then let people be continuously distributed along a path.')
    md('hook',
       '九名學生各站在 0 至 8 米的一個整數位置。乙櫃固定在 5 米，甲櫃先在 2 米。學生選較近者，平手時公平抽籤。試把甲移到 5 或 7 米。哪個位置會令甲派得最多？',
       'Nine students stand one per integer position from 0 to 8 metres. Counter B is at 5 m. Start A at 2 m. Each student chooses the nearer counter, breaking ties by a fair draw. Try moving A to 5 or 7 m. Which position helps A the most?',
       '## 1　引入 · Where should A stand?')
    code('prediction','''my_site = ""
my_reason = ""''')
    md('explore',
       'abs 得到距離。若平手，甲的期望派發量增加半張。每行依次列出學生位置、到甲的距離、到乙的距離、選甲的概率。先驗算站在 4 米的學生。',
       'Use abs for distance. A tie adds half a map to the expected count for A. The columns give location, distance to A, distance to B and probability of choosing A. Check the student at 4 m first.',
       '## 2　探索 · Count ties once')
    code('inputs','''students = list(range(9))
site = 2
fixed = 5
def visit(x,a,b):
    da, db = abs(x-a), abs(x-b)
    if da == db:
        return 0.5
    if da < db:
        return 1
    return 0
for x in students:
    print(x,abs(x-site),abs(x-fixed),visit(x,site,fixed))''')
    md('theory',
       r'甲的得益是期望派發量，班級的成本是平均單程步行距離。若甲乙位置固定為 a 和 b，每人的距離為 $\min(|x-a|,|x-b|)$。找甲的最佳回應時，只能移甲。搜尋共同最小步程時，兩者都可以移。',
       r'A values its expected map count. The class cares about mean one-way walking distance. With counters at a and b, each student walks $\min(|x-a|,|x-b|)$. For a best response by A, only A moves. For a joint distance minimum both counters may move.',
       '## 3　理論 · A private goal and a shared cost')
    code('scores','''def evaluate(a,b):
    maps = sum(visit(x,a,b) for x in students)
    walk = sum(min(abs(x-a),abs(x-b)) for x in students)/len(students)
    return maps, walk
a_count, distance = evaluate(site,fixed)
b_count, _ = evaluate(fixed,site)
print(a_count,b_count,distance)
assert a_count + b_count == len(students)''')
    md('proof',
       r'若 $a<b$，兩邊距離相同的分界是 $(a+b)/2$。在兩櫃之間可直接解 $x-a=b-x$，兩櫃外面則靠哪一邊就選哪一櫃。若 a 與 b 相同，全部人平手，不能把中點當成分界。試把 site 改成 5 驗證。',
       r'If $a<b$, the boundary of equal distance is $(a+b)/2$. Between the counters solve $x-a=b-x$. Outside them the nearer end wins. When a and b coincide everyone ties and the midpoint cannot partition demand. Set site to 5 and check.',
       '## 4　簡證 · When is a midpoint a boundary?')
    code('split','''for x in students:
    if site == fixed or 2*x == site+fixed:
        expected = 0.5
    else:
        expected = int((site<fixed) == (2*x<site+fixed))
    assert visit(x,site,fixed) == expected
print(evaluate(fixed,fixed))''')
    md('example',
       '下列各行是甲的位置、甲的期望派發量及全班平均步程。先找出所有令甲派發量最大的整數位置，再圈出所有令步程最短的位置。乙一直留在原位。這個比較足以證明兩人都不想動嗎？',
       'Each row gives the position of A, its expected count and the mean walk. Find all integer sites maximising the first score and all sites minimising the walk. B has stayed fixed throughout. Does this establish that neither person wants to move?',
       '## 5　例題 · Scan every move by one player')
    code('scan','''sites = list(range(9))
table = [evaluate(a,fixed) for a in sites]
for a, (count,walk) in zip(sites,table):
    print(a,count,walk)
best = max(count for count,walk in table)
print([a for a in sites if table[a][0] == best])''')
    code('plot-work','''fig, (ax, cost) = plt.subplots(1,2,figsize=(8.6,3.7),dpi=132,layout="constrained")
ax.bar(sites,[s[0] for s in table],color=ink,width=.68)
cost.scatter(sites,[s[1] for s in table],s=48,color=accent)
for panel, chosen, label in [(ax,a_count,"Expected maps for A"),(cost,distance,"Mean walk (m)")]:
    panel.axvline(fixed,ls=":",color="#304860",lw=1.2)
    panel.scatter([site],[chosen],facecolors="white",edgecolors="#192F44",
                  marker="D",s=62,lw=1.8,zorder=5)
    panel.set(xticks=sites,xlabel="Position of A (m)",ylabel=label,xlim=(-.6,8.6))
    panel.grid(axis="y",alpha=.2)
ax.set_ylim(0,best+1)
cost.set_ylim(0,max(s[1] for s in table)+.45)
plt.show()
plt.close(fig)''')
    md('legend',
       '兩幅圖的橫軸都是甲的位置。左圖的柱高是甲的預期派發量，右圖的點高是平均步程。點線標示固定的乙櫃，菱形標示你的選擇。右圖只畫可行整數位置。',
       'Both horizontal axes show the location of A. The bars on the left give expected maps for A and the dots on the right give mean walking distances. The dotted line locates B and the diamond marks your choice. Only feasible integer sites are plotted.')
    md('bridge',
       r'改用連續均勻人群時，從位置 a 到右方長度 h 的區間，若全部由 a 服務，步程圖下的面積是 $h^2/2$。用三角形面積即可求得。把各段面積相加再除以全長，便是平均步程。連續均勻分布在單一分界點上的人數比例是零。',
       r'For a continuous uniform population, take an interval of length h to the right of a, served entirely from a. The area under the distance graph is the triangle $h^2/2$. Sum all such areas and divide by the full length to obtain mean distance. Under a continuous uniform distribution a single boundary has zero population share.',
       '### 工具 · From nine people to a continuous path')
    md('practice',
       '校慶兩檔賣同一款貼紙，120 米直路每小時有 120 名顧客，沿路連續均勻分布。每人向較近一檔買一張，平手均分。存貨充足，每張正利潤相同。兩檔同時選址，可同址，各想最大化銷量。先在整條閉區間求所有純策略納殊均衡，再替主辦方求平均單程步程最短的安排。',
       'Two identical sticker kiosks serve 120 customers per hour, uniformly and continuously distributed on a 120 m path. Each buys one at the nearer kiosk. Split ties equally. Stock is ample and positive unit margins are equal. Owners choose locations simultaneously to maximise own sales, allowing co-location. On the full closed interval find all pure Nash equilibria and then minimise mean one-way walking for the organiser.',
       '## 6　練習 · Design a location rule')
    code('trial-work','''path_length = 120
customers_per_hour = 120
allowed = list(range(0,121,20))
def compare_locations(a,b,allow_same):
    # 顧客仍然連續分布 · Customers remain continuously distributed
    pass''')
    md('submit',
       '改為每 20 米一個候選位置，含兩端。分別容許及禁止同址，枚舉全部有序位置對，逐一檢查雙方每個可行的單方偏離。比較兩檔每小時銷量及平均步程，交程式、圖、表和雙語短論文。推薦可執行的規則並說明限制。',
       'Next restrict locations to multiples of 20 m including the endpoints. Enumerate ordered pairs with and without co-location, checking every feasible one-sided move by each owner. Compare hourly sales and mean walk, submitting code, plots, a table and a bilingual short paper. Recommend an enforceable rule and explain its limits.',
       '### 提交 · Submission')
    code('report','''my_equilibria = {}
my_joint_minima = {}
my_rule = ""
my_limit = ""''')
    md('source','改編自姜啟源、謝金星、葉俊《數學模型》第五版第 10 章訓練題 4，印頁 398–399。走廊和校慶情境為模擬。',
       'Adapted from Jiang, Xie and Ye, Mathematical Models, fifth edition, chapter 10, training problem 4, printed pages 398–399. Both settings are simulated.',
       '### 來源 · Source')


def pivotal(md, code):
    md('intro',
       '一張票幾時足以扭轉結果？先用四個社團的模擬會議數「決定性的一票」，再替校園廣播台比較席位和實際影響力。兩個指數都需要講清楚如何計算機會。',
       'When can a vote change an outcome? Count decisive votes in a fictional four-club meeting, then compare seat shares and influence at a school radio station. Each index needs a clear definition of an opportunity.')
    md('hook',
       '紅、藍、綠、白四個社團分別記 R、B、G、W，擁有 6、4、2、1 席。每團整體投票。先猜白團會否有決定權，再按 B、G、W、R 次序加入贊成陣營。門檻先用 7 席，再試 9 和 10。',
       'Red, blue, green and white clubs R, B, G, W hold 6, 4, 2 and 1 seats. Each votes as a bloc. Predict whether W can ever decide the vote. Then join the yes coalition in order B, G, W, R. Start with quota 7, then try 9 and 10.',
       '## 1　引入 · A one-seat club')
    code('prediction','''my_pivot = ""
my_power_order = ""''')
    md('explore',
       '字典將每個字母配上席數。每行印出社團、加入前後總數和是否首次達到門檻。注意剛好等於門檻也通過。',
       'A dictionary maps letters to seats. Each line gives the club, the totals before and after entry and whether this entry first reaches the quota. Exactly reaching the quota is sufficient.',
       '## 2　探索 · Find the turning point')
    code('inputs','''seats = {"R":6,"B":4,"G":2,"W":1}
quota = 7
total = 0
for club in "BGWR":
    before = total
    total += seats[club]
    print(club,before,total,before < quota <= total)''')
    md('theory',
       '若所有加入次序同樣可能，某團令累計席數首次達標的比例就是夏普利–舒比克指數。permutations 列出排列。return 立即交回答案，故每個次序只計一次。預測四個不同字母共有幾多個排列。',
       'With equally likely joining orders, the fraction in which a club first reaches the quota is its Shapley–Shubik index. The function permutations enumerates orders. A return statement ends a call immediately, so each order contributes once. Predict the number of orders of four distinct letters.',
       '## 3　理論 · Count pivotal entries')
    code('orders','''from itertools import permutations, combinations
def pivot(order, weights, q):
    count = 0
    for member in order:
        count += weights[member]
        if count >= q:
            return member

orders = list(permutations(seats))
pivots = [pivot(order,seats,quota) for order in orders]
turns = [pivots.count(c) for c in seats]
print(len(orders), turns)''')
    md('proof',
       r'另一種數法固定某團，逐一檢查其餘團體的所有子集。原本落敗，加它才贏，就是一次搖擺。若 n 團中的某團前面恰好有指定的 k 團，這組前置者可按 $k!$ 種方法排，其餘團有 $(n-k-1)!$ 種排法。這解釋次序和子集為何給同一次搖擺不同權重。',
       r'Alternatively, fix a club and examine every subset of the other clubs. A loss that becomes a win upon entry is a swing. Among n clubs, a specified set of k predecessors can be ordered in $k!$ ways. The remaining clubs can be ordered in $(n-k-1)!$ ways. Thus order counting and subset counting may weight the same swing differently.',
       '## 4　簡證 · Why the counts can differ')
    code('swings','''from math import factorial
def count_swings(c,weights,q):
    others = [t for t in weights if t != c]
    count = 0
    weighted = 0
    for k in range(len(others)+1):
        for group in combinations(others,k):
            old = sum(weights[t] for t in group)
            if old < q <= old + weights[c]:
                count += 1
                weighted += factorial(k)*factorial(len(others)-k)
    return count, weighted

checks = [count_swings(c,seats,quota) for c in seats]
swings = [row[0] for row in checks]
print(swings)
assert [row[1] for row in checks] == turns
assert sum(turns) == len(orders)''')
    md('example',
       '把各團搖擺次數除以所有團的搖擺次數總和，得到正規化班扎夫指數。下面逐行顯示席位比例、夏普利–舒比克指數、正規化班扎夫指數。各欄都應合計為 1。兩種權力指數都沒有用過往的實際投票頻率。',
       'Divide swing counts by the sum of swing counts across clubs to get the normalised Banzhaf index. The next columns are seat share, Shapley–Shubik and normalised Banzhaf. Each column should sum to 1. Neither index uses historical voting frequencies.',
       '## 5　例題 · Compare three shares')
    code('shares','''def normalise(values):
    return [v/sum(values) for v in values]
share = normalise(list(seats.values()))
ss = normalise(turns)
bz = normalise(swings)
for row in zip(seats,share,ss,bz):
    print(*row)''')
    code('plot-work','''fig, ax = plt.subplots(figsize=(8.1,3.7),dpi=132,layout="constrained")
x = list(range(len(seats)))
ax.bar([i-.25 for i in x],share,.23,color="#405667",label="Seats")
ax.bar(x,ss,.23,color=ink,edgecolor="#345865",hatch="//",label="Shapley–Shubik")
ax.bar([i+.25 for i in x],bz,.23,color=accent,edgecolor="#493969",hatch="..",label="Banzhaf")
ax.set_xticks(x,list(seats))
ax.set(xlabel=f"Club    (quota {quota})",ylabel="Share",ylim=(0,.84))
ax.legend(ncol=3,frameon=False,loc="upper center")
ax.grid(axis="y",alpha=.2)
plt.show()
plt.close(fig)''')
    md('legend',
       '每組由左至右是席位比例、按次序計的權力和按子集計的權力。橫軸下列出門檻，縱軸是比例。若有席位卻看不見某條權力柱，先核對表中的零值，再找出不能改變結果的原因。',
       'Each cluster shows seats, order-based power and subset-based power from left to right. The quota appears below the horizontal axis and the vertical scale gives shares. If a club has seats but a power bar is missing, check the table for zero and explain why it cannot change the result.')
    md('practice',
       '校園廣播台三組整體投票，席數為 7、5、3，至少 8 席贊成才通過。先作預測。列出所有一減員就落敗的獲勝聯盟、六個等可能的次序及關鍵組、各組所有搖擺子集。比較席位比例及兩種正規化權力指數。',
       'Three radio station blocs vote together within each bloc. Their weights are 7, 5 and 3 with quota 8. Predict first. List all winning coalitions that fail when any member leaves, all six equally likely orders with their pivots and all swing subsets for each bloc. Compare seat shares with both normalised power indices.',
       '## 6　練習 · Can a new quota change power?')
    code('trial-work','''radio = {"A":7, "B":5, "C":3}
quotas = [8,9]
def audit_vote(weights, required):
    # 為三組重新列舉 · Enumerate afresh for three blocs
    pass''')
    md('submit',
       '用正整數席數證明或推翻推論。若三組總席數為奇數，每組都佔不到一半，以過半規則投票，是否必有相同結論？最後把原例門檻提高到 9，重算並解釋。交表、證明及 Python。',
       'Prove or disprove the generalisation. For three positive integer weights, an odd total and each below half, must strict majority give the same conclusion? Raise the original quota to 9, recompute and explain. Submit tables, proof and Python.',
       '### 提交 · Submission')
    code('report','''my_coalitions = {}
my_indices = {}
my_argument = ""
my_change = ""''')
    md('source','改編自姜啟源、謝金星、葉俊《數學模型》第五版第 10 章訓練題 8，印頁 399。席位均屬虛構。',
       'Adapted from Jiang, Xie and Ye, Mathematical Models, fifth edition, chapter 10, training problem 8, printed page 399. Seat counts are fictional.',
       '### 來源 · Source')


def volunteer(md, code):
    md('intro',
       '放學後只要有一人歸還桌遊，整組都可取回積分。如果你相信其他人一定會做，自己還會去嗎？這個問題要分清兩件事，別人採取行動的機會，以及自己有沒有理由改變決定。',
       'After school a single return of a board game restores points for the whole group. If you think someone else will do it, would you still go? Distinguish the chance that others act from your incentive to change your decision.')
    md('hook',
       '三名同學同時決定是否到辦公室，途中不能互相通知。至少一人去，每人取回 6 點。每個出發的人都要付 3 點，即使有人重複。若你肯定其餘兩人都不去，怎樣做較好？若其中一人必去呢？',
       'Three students simultaneously decide whether to visit the office. They cannot communicate on the way. If anyone goes, everyone recovers 6 points. Each visitor pays 3, even on duplicate trips. What should you do if neither other student will go? What if one is sure to go?',
       '## 1　引入 · One trip is enough')
    code('prediction','''my_response_to_none = ""
my_response_to_one = ""''')
    md('explore',
       '假設另外兩人各自獨立，以概率 p 出發。先試 0.25，再試 0.5 和 0.75。product 列出兩人所有去或不去的組合，0 表示不去，1 表示去。每行顯示兩個行動和它們同時發生的概率。',
       'Suppose the two others independently visit with probability p each. Try 0.25, 0.5 and 0.75. The function product lists the pairs of actions, with 0 for staying and 1 for going. Each row gives two actions and their joint probability.',
       '## 2　探索 · Enumerate the other two choices')
    code('inputs','''from itertools import product
p = 0.25
value = 6
cost = 3
cases = []
for a,b in product([0,1],repeat=2):
    prob_a = p if a else 1-p
    prob_b = p if b else 1-p
    cases.append((a,b,prob_a*prob_b))
    print(a,b,prob_a*prob_b)''')
    md('theory',
       r'自己去，一定取得 $6-3$ 點。不去時只要至少一人去就取得 6 點。用每種情況的得分乘概率再相加，便是期望得分。比較兩個選擇時要保持別人的概率不變。',
       r'Going guarantees $6-3$ points. Staying earns 6 if at least one other student goes. Multiply each possible score by its probability and add to obtain expected points. Keep the probabilities of the others fixed when comparing your actions.',
       '## 3　理論 · Compare your own payoffs')
    code('payoffs','''from math import isclose
assert isclose(sum(w for a,b,w in cases),1)
go = value-cost
stay = sum(value*w for a,b,w in cases if a+b>0)
print(go, stay, go-stay)''')
    md('proof',
       r'把兩人都不出發的概率從 1 減去，得到 $1-(1-p)^2$。這與枚舉結果相同。若自己確實在兩個行動之間隨機選擇，但其中一個嚴格較好，改為每次都選較好者便可增加期望得分。因此兩個行動同時以正概率出現於均衡時，兩者期望得分必須一樣。',
       r'Subtract the probability that neither goes from 1 to obtain $1-(1-p)^2$. Verify this against enumeration. If you mix two actions when one is strictly better, switching entirely to the better one raises expected points. Thus if both actions have positive probability in equilibrium, they must have equal expected payoffs.',
       '## 4　簡證 · When is mixing a best response?')
    code('proof-check','''def waiting_payoff(q):
    return value*(1-(1-q)**2)
assert isclose(waiting_payoff(p),stay)
print(1-(1-p)**2, 1-(1-p)**3)''')
    md('example',
       '上一行第一個結果只計其餘兩人，第二個計全組三人都用同一概率時至少一人出發的機會。用下列三個候選值找出使自己無差異的概率。再問若同伴約好一起行動，獨立乘法是否仍可用。',
       'The first result considers the two others. The second is the chance that someone goes when all three use the same probability. Find an indifference point among the three candidates below. Could you still multiply independent probabilities if the two others had agreed to act together?',
       '## 5　例題 · Two probabilities with different meanings')
    code('compare','''for chance in [0.25,0.5,0.75]:
    print(chance,go,waiting_payoff(chance),1-(1-chance)**3)''')
    code('plot-work','''fig,ax = plt.subplots(figsize=(8,3.7),dpi=132,layout="constrained")
grid = [k/100 for k in range(101)]
ax.plot(grid,[waiting_payoff(q) for q in grid],color=ink,lw=2.5,label="Stay")
ax.axhline(go,color=accent,lw=2.5,ls="--",label="Go")
ax.vlines(p,0,stay,color="#304860",lw=1.2,ls=":")
ax.scatter([p],[stay],s=64,color="#21374B",marker="D",zorder=4)
ax.set(xlim=(0,1),ylim=(-.14,6.34),xlabel="Each other student's probability of going",
       ylabel="Expected personal points")
ax.legend(frameon=False,loc="upper left")
ax.grid(axis="y",alpha=.2)
plt.show()
plt.close(fig)''')
    md('legend',
       '橫軸是每位同伴獨立出發的概率，縱軸是自己的期望得分。虛線表示自己出發，實線表示自己不去。菱形標出目前設定下不去的得分。先讀交點兩側哪個行動較好，再解釋交點。',
       'The horizontal axis gives the independent chance that each other student goes. The vertical axis gives your expected points. The dashed line is for going and the solid curve for staying. The diamond marks the current payoff for staying. Compare actions on either side of the crossing and interpret the crossing itself.')
    md('practice',
       '一份活動紀錄漏了時間戳記。n 人（至少兩人）同時決定是否補寫。只要有人補寫，所有人各得 10 點，否則得零。每個補寫者都付 2 點，重複也付。各人最大化自己的期望淨得益。找出全部純策略均衡，再求每人獨立並採用相同概率的對稱混合均衡。',
       'An activity log lacks a timestamp. In a group of n students, at least two, all simultaneously decide whether to write it. Everyone earns 10 points if anyone writes, otherwise zero. Every writer pays 2, even for duplicates. Each maximises personal expected net payoff. Find all pure equilibria and the symmetric mixed equilibrium with independent identical probabilities.',
       '## 6　練習 · Who will update the log?')
    code('trial-work','''group_sizes = [2,3,6,12]
benefit = 10
effort = 2
baseline = 0.3
def review_group(n,benefit,effort):
    # 分開計自己以外和全組 · Separate the others from the entire group
    pass''')
    md('submit',
       '用 Python 比較四種人數下，個人出手及全組至少一人出手的概率。另用每人固定獨立概率 0.3 作基準。交推導、表格、程式、人數效應的解釋、一項分工建議與一條可檢驗的限制。',
       'Use Python to compare individual participation and the chance of any action at all four group sizes. Include a fixed independent probability of 0.3 per person as a baseline. Submit derivations, a table, code, a group-size interpretation, an assignment proposal and one testable limitation.',
       '### 提交 · Submission')
    code('report','''my_pure_cases = []
my_symmetric_cases = []
my_proposal = ""
my_test = ""''')
    md('source','改編自姜啟源、謝金星、葉俊《數學模型》第五版第 10 章訓練題 3，印頁 398。兩項活動的得分和行動均為假設。',
       'Adapted from Jiang, Xie and Ye, Mathematical Models, fifth edition, chapter 10, training problem 3, printed page 398. Payoffs and actions in both activities are hypothetical.',
       '### 來源 · Source')


def fit_report(md, code, uid, section, zh, en):
    if uid.startswith('G5-') and section != uid.split('-')[1]:
        raise ValueError(f"Mismatched source section {section} for {uid}")
    md('deliver', zh, en, '### 交給同學核對 · Share for checking')
    code('report','''my_predictions = []
my_evidence_with_units = ""
my_decision = ""
what_could_change_it = ""''')
    if section == 'A':
        year = uid.split('-')[3]
        md('source',
           '對照 Giordano、Fox、Horton 第五版附錄 A（'+year+'）及課程題號 '+uid+'。本課使用自編情境及模擬數據。先寫下預測，再重啟核心，由同學覆算決策。',
           'See Appendix A ('+year+') in Giordano, Fox and Horton, fifth edition, and course task '+uid+'. We use original scenarios with simulated data. Write a prediction, restart the kernel and ask a partner to reproduce the decision.',
           '### 來源與覆查 · Source and replay')
        return
    md('source',
       '對照 Giordano、Fox、Horton 第五版第 '+section+' 節及課程題號 '+uid+'。這裏使用自編模擬資料。保留第一個預測，重啟核心後從頭執行，讓同學按結果重做一次。',
       'See Giordano, Fox and Horton, fifth edition, Section '+section+' and course exercise '+uid+'. These are original simulations. Keep your first prediction. Restart, run all cells and let a partner reproduce your decision.',
       '### 來源與覆查 · Source and replay')


def springfit(md, code):
    md('intro',
       '玩具車每行一段，輪上刻度就增加。若起點讀數多了兩格，你會改變每段的距離，還是改變起點？先在紙上畫兩條候選直線，再校準一條展覽彈簧。',
       'A toy car has a wheel counter. If it starts two marks too high, should we change the distance per segment or the starting value? Draw two candidate lines before calibrating a display spring.')
    md('hook','每段恰好三格。行一段後讀到五格。若強制直線穿過原點，它會在第四段高估還是低估？',
       'Each segment adds exactly three marks. The display reads five after one segment. Would a line forced through zero read high or low at segment four?',
       '## 1　先猜方向 · Predict a direction')
    code('prediction','my_direction = ""')
    md('explore','先保留 offset 為 2，再改成 0 和 −1。列表按次序儲存數值。zip 讓程式逐對讀出段數和讀數。每組相鄰讀數之差應該是多少？',
       'Start with offset at 2, then try 0 and −1. Lists store values in order. The zip function pairs each segment count with its reading. What should consecutive differences be?',
       '## 2　移動零點 · Shift the zero')
    code('inputs','''offset = 2
steps = [1, 2, 3, 4]
readings = [3*x + offset for x in steps]
pairs = list(zip(steps, readings))
for x, y in pairs:
    print(x, y, y-3*x)''')
    md('theory',
       r'過原點時只能選斜率。把每個殘差平方再相加，得 $S(a)=\sum(y-ax)^2$。展開成關於 a 的二次式。記 $A=\sum x^2$、$B=\sum xy$，配方後最低點在 $a=B/A$，條件是 $A>0$。Python 用 **2 表示平方。',
       r'With the origin fixed, only the slope can change. The sum of squared residuals is $S(a)=\sum(y-ax)^2$. Expand in a. Set $A=\sum x^2$ and $B=\sum xy$. Completing the square gives the minimum at $a=B/A$ when $A>0$. Python writes a square with **2.',
       '## 3　找斜率 · Fit the slope')
    code('origin','''A = sum(x**2 for x in steps)
B = sum(x*y for x,y in pairs)
a = B/A
print(A, B, a)''')
    md('proof',
       r'容許截距 b。固定斜率時，$y-ax$ 的平均最能減少平方和，因為偏離平均值 h 會多出 $nh^2$。因此 $b=\bar y-a\bar x$。代回去，便可把每個 x、y 都減去自己的平均，再套用上一格。若所有 x 相同，哪個分母會是零？',
       r'Allow an intercept b. For a given slope, the mean of $y-ax$ minimises the sum of squares since moving h away adds $nh^2$. Thus $b=\bar y-a\bar x$. Substitute and apply the previous fit after subtracting the respective means. Which denominator vanishes if all inputs coincide?',
       '## 4　把中心移到原點 · Move the centre to zero')
    code('free','''xm = sum(steps)/len(steps)
ym = sum(readings)/len(readings)
slope = sum((x-xm)*(y-ym) for x,y in pairs)/sum((x-xm)**2 for x in steps)
start = ym - slope*xm
print(slope, start)''')
    md('example','殘差用讀數減預測。先看哪一個模型的平方和較小，再問兩條線能否同時描述正確的每段增量。即使沒有零點誤差，也要保留兩次計算作對照。',
       'Subtract the prediction from the reading. Compare squared losses, then ask whether both lines recover the true increment per segment. Keep both fits as a control even when the offset vanishes.',
       '## 5　用殘差找問題 · Inspect residuals')
    code('summary','''forced = [y-a*x for x,y in pairs]
free = [y-(slope*x+start) for x,y in pairs]
for errors in [forced,free]:
    print(sum(e**2 for e in errors), errors[-1])''')
    code('plot-work','''fig, (left, right) = plt.subplots(1, 2, figsize=(9,3.7),dpi=128,layout="constrained")
grid = [0]+steps
left.plot(grid,[a*x for x in grid],color=ink,lw=2.4,label="Through zero")
left.plot(grid,[slope*x+start for x in grid],color=accent,ls="--",lw=2.3,label="Free start")
left.scatter(steps,readings,facecolor="white",edgecolor="black",zorder=3)
left.set(xlabel="Segments",ylabel="Reading (marks)",xticks=grid)
left.legend(frameon=False)
right.axhline(0,color="0.7",lw=1)
right.plot(steps,forced,"o-",color=ink,label="Through zero")
right.plot(steps,free,"s--",color=accent,label="Free start")
right.set(xlabel="Segments",ylabel="Residual (marks)",xticks=steps,ylim=(-2,2))
fig.suptitle(f"Zero shift = {offset} marks")
plt.show()
plt.close(fig)''')
    md('exercise',r'彈簧測力每格 x 為 0.01 N，伸長每格 y 為 0.1 mm。獨立擬合 $y=ax$、$y=b+ax$ 和 $y=ax^2$。第三式可選甚麼新橫軸？先用原來的伸長格數評分，再把每式換成 N 和 mm。',
       r'Each spring force division x is 0.01 N. Each extension division y is 0.1 mm. Fit $y=ax$, $y=b+ax$ and $y=ax^2$ independently. What new input could you use for the third model? Score in extension divisions before converting all equations to N and mm.',
       '## 6　展品彈簧 · Calibrate a spring')
    code('trial-work','''spring = [(1,0),(2,3),(4,9),(6,15),(8,21),(10,28),
          (12,35),(14,42),(16,49),(18,57),(20,66)]
def compare_spring(rows):
    pass''')
    fit_report(md,code,'G5-3.3-P-08','3.3',
       '逐題列出過原點擬合的 x 乘殘差總和、含截距式在最低載重的預測，以及純平方模型的曲率。交殘差、平方和、最壞誤差圖表，說明負伸長的風險。',
       'Report the sum of x times residuals for the origin fit, the affine prediction at minimum load and the curvature of the square model. Show residuals, squared losses and worst errors. Explain the risk of negative extension.')


def camerafit(md, code):
    md('intro','校刊的閱讀計數器每小時大約翻倍。一個同學想少估錯幾次閱讀，另一個關心估錯多少倍。他們用同一批數據，會選同一條曲線嗎？',
       'A school magazine roughly doubles its views each hour. One editor cares about missed views, another about error factors. Will they fit the same curve to the same counts?')
    md('hook','讀數 2 被估作 4，讀數 20 被估作 22。比一比差距，再比一比倍數。先預測哪個讀數在對數尺度上會受較重懲罰。',
       'Suppose 2 views are predicted as 4 and 20 as 22. Compare both gaps and both ratios. Which prediction would a log scale penalise more?',
       '## 1　錯兩次閱讀 · Two views off')
    code('prediction','my_guess = ""')
    md('explore','把時間起點定為零。示範先固定每小時翻倍，只有起始值 a 可選。最後一筆依次試 14、16 和 22。斜線做除法。把每個讀數除以當時的倍數，它希望的起始值是多少？',
       'Start time at zero. Fix hourly doubling in the demo and vary only the initial value a. Try final counts of 14, 16 and 22. The slash means division. Divide each count by its growth factor to see the implied starting value.',
       '## 2　倒推起點 · Work backwards')
    code('inputs','''last = 14
hours = [0, 1, 2, 3]
views = [2, 4, 8, last]
factors = [2**t for t in hours]
starts = [v/f for v,f in zip(views,factors)]
print(*starts)''')
    md('theory',r'原尺度最小化 $\sum(v-af)^2$。展開配方，得到 $a=\sum fv/\sum f^2$。把每項寫成 $f^2(v/f-a)^2$ 就知道較大的倍數 f 為何會有較大影響。',
       r'On the original scale minimise $\sum(v-af)^2$. Completing the square gives $a=\sum fv/\sum f^2$. Rewrite each term as $f^2(v/f-a)^2$ to see why large factors have more influence.',
       '## 3　哪一筆最有影響力？ · Which reading has leverage?')
    code('ordinary','''raw = sum(f*v for f,v in zip(factors,views))/sum(f*f for f in factors)
print(raw)''')
    md('proof',r'只對正數取自然對數。由 $\ln v-\ln(af)=\ln(v/f)-\ln a$，令 $\ln a$ 等於所有 $\ln(v/f)$ 的平均便可令平方和最小。因為偏離平均 h 時交叉項相消，總損失增加 $nh^2$。用 exp 把答案換回閱讀次數。',
       r'Take natural logs of positive values only. Since $\ln v-\ln(af)=\ln(v/f)-\ln a$, choose the mean of $\ln(v/f)$ for $\ln a$. Moving h from the mean cancels the cross term and adds $nh^2$ to loss. The exp function converts back to counts.',
       '## 4　對數裡的平均 · The mean in log space')
    code('logs','''from math import log, exp
log_fit = exp(sum(log(s) for s in starts)/len(starts))
print(log_fit)''')
    md('example','把同一個起點分別放進兩個評分函數。每幅圖只比較同一縱軸內的高度。若兩個最低點重合，回到原表查原因。',
       'Evaluate the same starting value under both scoring rules. Compare heights within one panel at a time. If the minima agree, go back to the readings to explain why.',
       '## 5　兩張成績表 · Two score sheets')
    code('score','''def count_error(a):
    return sum((v-a*f)**2 for f,v in zip(factors,views))
def log_error(a):
    return sum(log(v/(a*f))**2 for f,v in zip(factors,views))
for a in [raw,log_fit]:
    print(count_error(a), log_error(a), a*16)''')
    code('plot-work','''fig, axes = plt.subplots(1,2,figsize=(8.8,3.65),dpi=130,layout="constrained")
grid = [1.4+i*0.01 for i in range(161)]
for ax, fn, a, colour, label in [(axes[0],count_error,raw,ink,"Squared count loss"),
                                 (axes[1],log_error,log_fit,accent,"Squared log loss")]:
    ax.plot(grid,[fn(x) for x in grid],color=colour,lw=2.5)
    ax.scatter([a],[fn(a)],s=50,c="#243951",zorder=3)
    ax.axvline(a,color=colour,ls=":")
    ax.set(xlabel="Initial views", ylabel=label)
    ax.grid(axis="y",alpha=0.2)
fig.suptitle(f"Last count = {last} views")
plt.show()
plt.close(fig)''')
    md('exercise',r'自助相機最多儲存 32 張相片。表中是分鐘和累計相片數。這次讓增長率也可變。對 $P=ae^{bt}$ 分別在對數和原尺度擬合，限制 $a>0,b\ge0$。先為候選 b 算出最佳 a，再比較不同 b。若用網格搜尋，要報告步長和邊界檢查。',
       r'A camera stores at most 32 photographs. The table gives minutes and cumulative counts. Now vary the growth rate too. Fit $P=ae^{bt}$ on both scales with $a>0,b\ge0$. Find the best a at each candidate b and compare across b. If using a grid, state its spacing and check its edges.',
       '## 6　相機會滿嗎？ · Will the camera fill up?')
    code('trial-work','''camera = [(1,3),(2,6),(3,13),(4,22),(5,28),(6,30)]
def estimate_camera(rows):
    pass''')
    fit_report(md,code,'G5-3.3-P-04','3.3',
        '列出兩種尺度的擬合和誤差。保留第七分鐘的原始預測，檢查容量並另列修正。說明固定倍數示範和這次未知增長率的差別。',
        'Report both fits and both losses. Save the unmodified minute-seven predictions, check capacity and propose a separate correction. Explain how an unknown growth rate changes the fixed-factor demonstration.')


def solidfit(md, code):
    md('intro','展板貼紙按面積收費。有人只記長度，另一人會多量寬度。先用六張小標籤檢驗自己的量度習慣，再決定立體展品要量幾個方向。',
       'A printer charges by label area. One student records only length while a partner measures width too. Test the two routines on six labels, then decide what to measure for a solid exhibit.')
    md('hook','同一種長度有兩張不同闊度的標籤。若想知道模型遇上全新長度會怎樣，應抽起一張還是兩張？',
       'Each length occurs with two widths. To test a completely new length, would you remove one label or both?',
       '## 1　誰能看見考題？ · What can the fit see?')
    code('prediction','my_split = ""')
    md('explore','每行按長、寬（厘米）、價格（角）排列。held 依次試 4、2 和 6。程式中 == 比較兩個數是否相同，!= 表示不同。先指出餘下哪兩種長度可以用來決定價格率。',
       'Each row gives length and width in cm, then price in tenths of a dollar. Try held at 4, 2 and 6. The symbols == and != test equality and inequality. Name the two remaining lengths available for estimating a rate.',
       '## 2　抽起整組 · Hold out a group')
    code('inputs','''held = 4
labels = [(2,1,4),(2,2,9),(4,2,15),(4,3,25),(6,2,23),(6,4,48)]
train = [r for r in labels if r[0]!=held]
test = [r for r in labels if r[0]==held]
print(len(train), len(test))
print([r[0] for r in train])''')
    md('theory',r'若闊度與長度成正比，面積可寫成長度平方的倍數。改用實測闊度，面積直接是長乘寬。把兩個面積代理量分別記為 z，每次以 $c=kz$ 預測價格 c。函數可以像數字一樣傳給另一個函數。',
       r'If width is proportional to length, area is proportional to length squared. With measured width we can use length times width. Call either area proxy z and predict cost c by $c=kz$. We can pass a function to another function just as we pass a number.',
       '## 3　比較面積代理量 · Compare area proxies')
    code('models','''def length_only(length,width):
    return length**2

def both(length,width):
    return length*width

def fit(rows, proxy):
    top = sum(proxy(l,w)*c for l,w,c in rows)
    bottom = sum(proxy(l,w)**2 for l,w,c in rows)
    return top/bottom

for proxy in [length_only,both]:
    print(fit(train,proxy))''')
    md('proof',r'由 $k=\sum zc/\sum z^2$ 可得 $\sum z(c-kz)=0$。把 k 改成 k+h，展開平方和時交叉項消失，只增加 $h^2\sum z^2$。這個結論用到哪些列？先檢查沒有測試列混入。',
       r'With $k=\sum zc/\sum z^2$ we have $\sum z(c-kz)=0$. Replace k by k+h. The cross term vanishes on expansion and the sum of squares increases by $h^2\sum z^2$. Which rows enter this argument? Check that no test row entered the fit.',
       '## 4　重擬才算數 · Prove it on the training rows')
    code('check','''assert all(l!=held for l,w,c in train)
for proxy in [length_only,both]:
    k = fit(train,proxy)
    balance = sum(proxy(l,w)*(c-k*proxy(l,w)) for l,w,c in train)
    assert abs(balance)<1e-8''')
    md('example','每行先印觀察價，再印兩個預測。比較同長不同寬的兩張標籤。把 held 換成最短或最長，思考何時會變成外推。',
       'Each line shows the observed cost and two predictions. Compare both widths at the same length. Change held to the shortest or longest length and identify when this becomes extrapolation.',
       '## 5　估算整組 · Price the omitted group')
    code('predictions','''pred = []
for l,w,c in test:
    row = [fit(train,f)*f(l,w) for f in [length_only,both]]
    pred.append(row)
    print(c, *row)''')
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.8,3.65),dpi=134,layout="constrained")
for j,(label,colour) in enumerate([("Length only",ink),("Both dimensions",accent)]):
    ax.bar([i+0.32*j-0.16 for i in range(2)],[r[j] for r in pred],0.3,
           color=colour,hatch=("//" if j else ""),label=label)
ax.scatter([0,1],[c for l,w,c in test],color="black",s=55,marker="D",label="Observed")
ax.set(xticks=[0,1],xticklabels=[f"Width {w} cm" for l,w,c in test],
       ylabel="Cost (tenths of a dollar)",title=f"New length = {held} cm")
ax.set_ylim(0,max([max(row) for row in pred]+[r[2] for r in test])*1.38)
ax.legend(frameon=False,ncol=3,loc="upper center")
plt.show()
plt.close(fig)''')
    md('exercise',r'以下是實心展品的長 L、寬 B（厘米）和質量 m（克）。分別擬合 $m=kL^3$ 和 $m=kLB^2$。寫出 k 的單位。先用全表，再輪流抽起一個長度的所有展品，重新估計係數。合併八件展品的留出誤差。哪兩個長度需要特別小心？',
       r'The solid exhibits have length L and width B in cm with mass m in grams. Fit $m=kL^3$ and $m=kLB^2$ separately. State the units of k. Fit the full table first. Then omit every object at one length, refit and repeat for all lengths. Pool the eight held-out errors. Which two lengths need special care?',
       '## 6　由貼紙到展品 · From labels to solids')
    code('trial-work','''objects = [(8,4,13),(9,5,22),(10,5,24),(10,5,26),
           (11,6,41),(12,5,29),(12,7,58),(14,7,69)]
def evaluate_objects(rows):
    pass''')
    fit_report(md,code,'G5-3.4-P-07','3.4',
       '交兩個係數推導、逐件預測、殘差圖、全表平方和、兩輪最大絕對誤差及留出均方根。兩輪每件容許 ±3 克。改動一次讀數，解釋多量闊度的成本和效益。',
       'Submit both derivations, item predictions, residual plots, full squared loss, both worst errors and pooled holdout RMSE. Require ±3 g per item in both checks. Change one reading and discuss the cost and benefit of measuring width.')


def reportfit(md, code):
    md('intro','兩個小巴收費方案，一個按站數收費，另一個另計起步價。先把兩條公式交給同一位「核數員」，再為轉盤校準實驗寫一份可重用的 Python 報表。',
       'Two shuttle fares use either a per-stop rate or a starting charge plus a rate. Evaluate both with one checker before writing a reusable Python report for a dial calibration.')
    md('hook','四程車中只有一程相差兩元。若只報四程的平均有號誤差，乘客能否知道自己最多被多收了多少？',
       'Suppose one of four trips differs by two dollars. Can the mean signed error tell passengers how much extra they might have paid?',
       '## 1　最壞的一程 · The worst trip')
    code('prediction','my_concern = ""')
    md('explore','函數名稱像標籤。傳入 rate 時，程式收到一條規則。寫 rate(3) 時，程式會代入三站並交回金額。把最後一程收費由 9 改為 8 和 12。',
       'A function name acts like a label. Passing rate hands over a rule. Calling rate(3) supplies a distance of three stops and returns a price. Change the last fare from 9 to 8 and 12.',
       '## 2　公式也可以傳入 · Pass a rule')
    code('inputs','''tail = 9
trips = [(1,3),(2,5),(3,7),(4,tail)]
def rate(x):
    return 2*x

def flag(x):
    return 1 + 2*x

print(rate(3), flag(3))
print(callable(rate), callable(rate(3)))''')
    md('theory',r'用已收金額減公式預測，正數代表收多。設四個誤差為 e，均方根 $D=\sqrt{\sum e^2/4}$ 和最大絕對值 $d=\max |e|$ 都以元為單位。abs 取絕對值。先把資料和公式分開，兩條規則共用同一套運算。',
       r'Subtract each quoted prediction from the amount collected. A positive error means an extra charge. For four errors e, the root mean square $D=\sqrt{\sum e^2/4}$ and maximum absolute error $d=\max |e|$ both use dollars. The abs function gives magnitude. Separate the inputs and prediction rule so each rule uses identical arithmetic.',
       '## 3　同一把尺 · Common diagnostics')
    code('diagnose','''from math import sqrt
def fare_check(rule):
    errors = [price-rule(x) for x,price in trips]
    D = sqrt(sum(e*e for e in errors)/4)
    d = max(abs(e) for e in errors)
    return errors, D, d

for model in [rate,flag]:
    e,D,d = fare_check(model)
    print(*e)
    print(D,d)''')
    md('proof',r'每個 $e^2\le d^2$，四個平均後仍然成立，再取平方根便有 $D\le d$。反過來至少一項有 $d^2$，所以四程車必有 $d\le2D$。若所有誤差都等於零，兩邊還成立嗎？',
       r'Each $e^2\le d^2$. Averaging preserves this bound. Taking square roots gives $D\le d$. At least one term equals $d^2$, so for four trips $d\le2D$. What happens when every error vanishes?',
       '## 4　平均和極端 · Average and extreme')
    code('bounds','''for rule in [rate,flag]:
    e,D,d = fare_check(rule)
    assert D<=d<=2*D''')
    md('example','以一元為包含邊界的容許值。找出每條公式超出容許值的旅程編號，再把最後一個金額改大。兩條公式都不通過時，仍可比較哪一程需要查證。',
       'Allow one dollar including equality. Find trips outside the band for each formula and then raise the final fare. Even if both formulas fail, we can still identify trips to investigate.',
       '## 5　邊界也計入 · Include the boundary')
    code('flags','''for rule in [rate,flag]:
    e,D,d = fare_check(rule)
    print([i+1 for i in range(4) if abs(e[i])>1])''')
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.7,3.7),dpi=132,layout="constrained")
ax.axhspan(-1,1,color=accent,alpha=0.14,label="Within tolerance")
ax.axhline(0,color="0.6",lw=1)
for j,(rule,colour,label) in enumerate([(rate,ink,"Per stop"),(flag,accent,"With start")]):
    errors,D,d = fare_check(rule)
    ax.scatter([i+0.12*j-0.06 for i in range(1,5)],errors,
               s=70,color=colour,marker="s" if j else "o",label=label)
ax.set(xticks=[1,2,3,4],xlabel="Stops",ylabel="Fare residual ($)",ylim=(-1.6,5.5))
ax.legend(ncol=3,frameon=False,loc="upper left")
ax.set_title(f"Last fare = {tail} dollars")
plt.show()
plt.close(fig)''')
    md('exercise',r'轉盤級別和位移（毫米）見下表。自行編寫能接收任意非空有限數據對及可呼叫模型的函數。列出輸入、觀察、預測、殘差、平方和、D、d。比較過原點及含截距的最小二乘直線，另加入固定的 $y=3x$。',
       r'The table gives dial level and displacement in mm. Write a function accepting any nonempty finite set of pairs and a callable model. Return inputs, readings, predictions, residuals, squared loss, D and d. Compare least-squares lines with and without an intercept and the fixed rule $y=3x$.',
       '## 6　轉盤校準 · Calibrate the dial')
    code('trial-work','''dial_readings = [(1,3),(2,7),(3,10),(4,15),(5,17)]
def model_report(rows, predict):
    pass''')
    fit_report(md,code,'G5-3.4-J-02','3.4',
       '列明何時可用擬合的 D 和 d 夾住同族最小最大誤差。逐一留出並重擬兩條線，固定手選線。全表及留出各筆都須通過 ±1.5 毫米，按留出均方根選模，再改容許值。交程式、資料、測試、圖及雙語短論文。',
       'State when fitted D and d bound the best worst error in the same family. Omit one point at a time and refit the two lines while leaving the hand rule fixed. Require ±1.5 mm for each training and held-out reading. Select by held-out RMSE, vary tolerance and submit code, data, tests, plots and a bilingual short paper.')


def flashfit(md, code):
    md('intro','一台傳送帶有三個速度設定。最常用的高速做了較多次測試。若只是把同一筆測量複製，和真的再做一次實驗有甚麼分別？',
       'A conveyor has three speeds. Its most popular high speed is tested more often. How does copying a reading differ from running another experiment?')
    md('hook','速度 1、2、3 分別送出 2、4、9 件貨物。若把第三列重複八次，能否把原點和三個位置連成同一直線？斜率會否改變？',
       'At speeds 1, 2 and 3 the conveyor delivers 2, 4 and 9 items. Could repeating the third row eight times put the origin and all three points on one straight line? Would the slope change?',
       '## 1　預測重測的影響 · Predict the effect of repeats')
    code('prediction','my_prediction = ""')
    md('explore','先把相同的第三列列出三次，再試一次和八次。這是刻意複製，用來追蹤權重。列表乘以整數會重複列表內的項目。檢查總行數和不同速度的數量。',
       'List the third row three times, then try one and eight. These deliberate copies let us trace the weights. Multiplying a list by an integer repeats its entries. Compare the total number of rows with the number of distinct speeds.',
       '## 2　逐列計票 · Count rows')
    code('inputs','''copies = 3
runs = [(1,2),(2,4)] + [(3,9)]*copies
levels = sorted(set(x for x,y in runs))
print(len(runs), len(levels))
print(runs)''')
    md('theory',r'逐次等權時，每次測量各投一票。逐速度等權時，先計每個速度的平均，再各投一票。用過原點的平方和擬合 $y=ax$，把各自的表代入 $a=\sum xy/\sum x^2$。兩個斜率的單位都是每單位速度增加的件數。',
       r'Give each run equal weight, or average within each speed and give each speed equal weight. For a through-origin least-squares fit $y=ax$, use $a=\sum xy/\sum x^2$ on each table. Both slopes measure extra items per speed unit.',
       '## 3　兩種公平 · Two definitions of equal weight')
    code('groups','''means = []
for level in levels:
    group = [y for x,y in runs if x==level]
    means.append((level,sum(group)/len(group)))

def slope(rows):
    return sum(x*y for x,y in rows)/sum(x*x for x,y in rows)

by_run = slope(runs)
by_speed = slope(means)
print(by_run,by_speed)''')
    md('proof',r'一個速度做了 n 次，預測同為 p。每個誤差拆成 $y-\bar y$ 和 $\bar y-p$。第一部分加起來為零，所以 $\sum(y-p)^2=\sum(y-\bar y)^2+n(\bar y-p)^2$。要從平均表重現逐次擬合，應該乘回哪一個數？',
       r'For n runs at a common speed with prediction p, split each error into $y-\bar y$ and $\bar y-p$. The first terms sum to zero. Hence $\sum(y-p)^2=\sum(y-\bar y)^2+n(\bar y-p)^2$. Which multiplier on a group mean reproduces the run-level fit?',
       '## 4　重建平方和 · Rebuild squared loss')
    code('balance','''for a in [by_run,by_speed]:
    loss = sum((y-a*x)**2 for x,y in runs)
    from_means = (2-a)**2 + (4-2*a)**2 + copies*(9-3*a)**2
    print(loss,from_means)
    assert abs(loss-from_means)<1e-8''')
    md('example','先遮住圖，猜哪一條線會靠近第三個點。若兩條線重合，找出原因。若真的要預測明天的平均出貨量，還需要知道各速度的使用比例。',
       'Predict which line gets closer to the third point before viewing the plot. If the lines coincide, explain why. To predict average output tomorrow, we also need to know how frequently each speed will be used.',
       '## 5　哪條線會移動？ · Which line moves?')
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4,3.8),dpi=134,layout="constrained")
grid = [0,1,2,3]
ax.plot(grid,[by_run*x for x in grid],lw=2.6,color=ink,label="Equal runs")
ax.plot(grid,[by_speed*x for x in grid],lw=2.3,ls="--",color=accent,label="Equal speeds")
ax.scatter(levels,[2,4,9],s=[50,50,50*copies],facecolor="white",edgecolor="#21354b",zorder=3)
ax.set(xlabel="Speed setting",ylabel="Items",xticks=grid,title=f"Rows at speed 3 = {copies}")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md('exercise','改看圓盤測試，資料是每分鐘轉數和一分鐘閃光數。這次最後一筆是獨立重測。分別逐次等權和逐轉速等權，對每份表擬合含截距直線及過原點比例式。',
       'Switch to disk trials with rpm and flashes counted in one minute. The last reading here is an independent repeat. Fit a line with an intercept and a through-origin model under equal-run and equal-speed weighting.',
       '## 6　光電計數器 · Flash counter')
    code('trial-work','''disk = [(20,42),(23,49),(26,59),(27,57),(29,64),(31,70),(32,76),
        (33,74),(34,81),(35,79),(36,87),(37,89),(38,94),(39,97),
        (41,100),(43,108),(45,111),(47,120),(50,121),(47,120)]
def compare_runs(rows):
    pass''')
    fit_report(md,code,'G5-4.1-P-07','4.1',
       '交四組預測、殘差圖、平均絕對誤差及均方根誤差。說明誤差按哪一張表計算。指出重測如何改變預測，分別討論操作範圍和停轉時的選擇。',
       'Submit all four prediction series, residual plots, mean absolute errors and root mean square errors. Identify each scoring table, explain the effect of the repeat and discuss operation in range and at rest separately.')


def scrollfit(md, code):
    md('intro','校園遊行每次經過地面標記便記下累計時間。把三個讀數連成一條光滑曲線，看起來很自然。它會否說隊伍先到終點，然後才經過前一個位置？',
       'A school parade records elapsed time at ground markers. A smooth curve through three readings looks natural. Could it claim the parade reached the finish before passing an earlier position?')
    md('hook','起點是 0 秒，終點是 10 秒，中間位置在第 8 秒才到。估計走到四分之三路程時已過了多少秒。物理上有哪些數值不合理？',
       'The parade starts at zero and finishes in ten seconds but reaches halfway only at eight seconds. Estimate the time at three quarters of the route. What values would be physically impossible?',
       '## 1　能否倒退？ · Can time run backwards?')
    code('prediction','my_time_range = ""')
    md('explore','位置刻度為 0、1、2。若勻速，中點在 5 秒。delay 表示相差多少秒。先用 3，再試 0 和 −2。沿著每一段各畫直線，第二段走了一半就是全程四分之三。',
       'Position marks are 0, 1 and 2. Constant speed gives five seconds at the middle. The delay is the departure in seconds. Try 3, 0 and −2. Join neighbouring marks with lines. Halfway through the second segment is three quarters of the full route.',
       '## 2　先畫折線 · Start with segments')
    code('inputs','''delay = 3
middle = 5 + delay
def local(x):
    if x<=1:
        return middle*x
    return middle+(10-middle)*(x-1)

print(local(0),local(1),local(1.5),local(2))''')
    md('theory',r'先畫勻速直線 $5x$，再加一個只改中間讀數的項。$x(2-x)$ 在兩端為零，在中點為一。乘上 delay，剛好補足缺少的秒數。這樣便有一條至多二次的插值曲線。',
       r'Start with the constant-speed line $5x$ and adjust only the middle observation. The product $x(2-x)$ is zero at both ends and one in the middle. Multiplying by delay adds exactly the missing seconds. The resulting interpolant has degree at most two.',
       '## 3　只改中點 · Correct a single node')
    code('quadratic','''def smooth(x):
    return 5*x + delay*x*(2-x)

for mark in [0,1,2]:
    print(mark,smooth(mark),local(mark))
    assert smooth(mark)==local(mark)''')
    md('proof',r'兩條至多二次的曲線若都通過這三點，相減後在 0、1、2 都為零。非零多項式每有一個不同的根就要有一個不同的一次因子，所以差式必為零。唯一性成立，單調性仍要檢查。把 1.9 和 2 代進去試試。',
       r'If two polynomials of degree at most two agree at all three points, their difference vanishes at 0, 1 and 2. Each distinct root of a nonzero polynomial requires a distinct linear factor. The difference must vanish identically. This proves uniqueness. Monotonicity needs its own test. Try 1.9 and 2.',
       '## 4　唯一還夠嗎？ · Is uniqueness enough?')
    code('near','''print(smooth(1.9),smooth(2),smooth(1.9)>smooth(2))''')
    md('example','看終點附近的放大圖。程式逐格尋找時間減少的位置。找到一次倒退便足以推翻「一直增加」。若沒有找到，還需要甚麼才能證明整段單調？',
       'Inspect the enlarged plot near the end. The code looks for a decrease on a grid. One reversal refutes an always-increasing claim. If none appears, what further argument would establish monotonicity throughout?',
       '## 5　把終點放大 · Zoom in near the finish')
    code('grid','''grid = [j/100 for j in range(201)]
backward = [x for x,y in zip(grid,grid[1:]) if smooth(y)<smooth(x)]
print(len(backward))''')
    code('plot-work','''fig,axes = plt.subplots(1,2,figsize=(9.2,3.65),dpi=127,layout="constrained")
for ax,points in zip(axes,[grid,grid[170:]]):
    ax.plot(points,[local(x) for x in points],"--",color=accent,lw=2.2,label="Segments")
    ax.plot(points,[smooth(x) for x in points],color=ink,lw=2.4,label="Quadratic")
    ax.axhline(10,color="#243951",ls=":",lw=1.2)
    ax.set(xlabel="Position mark", ylabel="Elapsed time (s)")
axes[0].scatter([0,1,2],[0,middle,10],s=42,color="#243951",zorder=3)
axes[0].legend(frameon=False)
axes[1].set_title("Last 15% of the route")
plt.show()
plt.close(fig)''')
    md('exercise',r'偶戲捲軸給出（計數 c，累計秒數）。設 $x=c/10$，寫出八條方程求至多七次的多項式。想像每個節點 i 都有一個開關，自己的位置等於一，其餘七處都為零。怎樣用七個因子構造這個開關？',
       r'The scroll gives counter c and elapsed seconds. Write eight equations for a polynomial of degree at most seven in $x=c/10$. Imagine a switch for each node i that is one at itself and zero at all seven other nodes. How could seven factors make such a switch?',
       '## 6　偶戲捲軸 · Puppet-show scroll')
    code('trial-work','''scroll = [(10,12),(20,26),(30,42),(40,60),(50,84),(60,102),(70,126),(80,152)]
probes = [45,75,78.75,80,90]
def interpolate_scroll(rows, count):
    pass''')
    fit_report(md,code,'G5-4.2-P-01','4.2',
       '交係數或乘積式、八點回代、兩條曲線和指定讀數的結果。比較時間的先後次序，另標記外推。若折線未定義，寫出原因。',
       'Submit coefficients or products, all eight substitutions, both curves and the requested probe values. Compare time order and label extrapolation separately. Explain any undefined local estimate.')


def boardfit(md, code):
    md('intro','老師想在印刷前估計方形名牌的用紙質量。兩個方法都能貼近眼前資料。先把一張已量過的名牌藏起來，請同學在不知道重量的情況下估一次。',
       'A teacher wants to estimate paper mass before printing square badges. Two methods look close to the available readings. Hide one weighed badge and ask a partner to estimate it without seeing the mass.')
    md('hook','同一種紙剪成邊長 2 和 4 厘米的正方形。大正方形的質量是小的幾倍？若量過一批，哪個量測可用來檢驗這個想法？',
       'Cut two squares of side 2 and 4 cm from the same stock. How many times as heavy is the larger one? Which measurements would help test that thought?',
       '## 1　面積與質量 · Area and mass')
    code('prediction','my_factor = ""')
    md('explore','模擬紙片質量用毫克。第三片可能黏上標籤。把 bump 設為 2，再試 0 及 −3，由輸入格向下重跑。先抽起邊長 3 的紙片。索引由零開始，rows[:i] 取 i 之前所有列。',
       'The simulated masses are in milligrams. The third badge might have a sticker. Set bump to 2, then 0 and −3, rerunning from the input cell. Omit side 3 first. Indexing starts at zero. The slice rows[:i] takes everything before i.',
       '## 2　取走一張 · Hide one badge')
    code('inputs','''bump = 2
rows = [(1,2),(2,8),(3,18+bump),(4,32),(5,50)]
i = 2
remaining = rows[:i]+rows[i+1:]
print(remaining)''')
    md('theory',r'折線用目標左右的質量按距離加權。面積法先讓每件保留紙片各給一個每平方厘米的毫克數，再取簡單平均。這個示範重視每個比值。把每張紙的面積乘平均密度就得到質量預測。',
       r'Local interpolation weights the neighbouring masses by distance. For the area rule each retained badge gives a mass in mg per square centimetre. Take the ordinary mean of those ratios. This demonstration weights ratios equally. Multiply a target area by the mean density to predict mass.',
       '## 3　兩種估法 · Two estimates')
    code('estimate','''def predict_without(i):
    x,y = rows[i]
    keep = rows[:i]+rows[i+1:]
    density = sum(m/(s*s) for s,m in keep)/len(keep)
    a,ma = rows[i-1]
    b,mb = rows[i+1]
    line = ma+(mb-ma)*(x-a)/(b-a)
    return line,density*x*x

print(*predict_without(2))''')
    md('proof',r'即使所有紙片每平方厘米質量都等於 k，折線仍可能有系統地偏重。中點兩側的邊長為 $x-1$ 和 $x+1$。展開 $k[(x-1)^2+(x+1)^2]/2$，可見它比 $kx^2$ 多 k。那一格的讀數碰巧多出 k，哪條曲線會看起來較好？',
       r'Even if mass per square centimetre is always k, segments can overpredict. The two neighbours have sides $x-1$ and $x+1$. Expand $k[(x-1)^2+(x+1)^2]/2$. It exceeds $kx^2$ by k. If the middle reading is high by exactly k, which method would appear better?',
       '## 4　偏差從哪裏來？ · Explain a bias')
    code('identity','''for x in [2,3,4]:
    assert ((x-1)**2+(x+1)**2)/2 == x*x+1''')
    md('example','每輪只抽走一張，下一輪先把上一張放回。端點少一個鄰居，暫不抽起。每行列出邊長及兩個留出殘差。改變一個中間讀數時，它除了影響自己的分數，還會影響哪些預測？',
       'Remove just one badge per round, replacing it before the next. Skip ends because a neighbour is missing. Each line gives side and two held-out residuals. If one middle reading changes, which other predictions move?',
       '## 5　輪流留出 · Rotate the omission')
    code('scores','''local_errors = []
area_errors = []
for i in [1,2,3]:
    x,y = rows[i]
    line,area = predict_without(i)
    local_errors.append(y-line)
    area_errors.append(y-area)
    print(x,y-line,y-area)''')
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.9,3.7),dpi=131,layout="constrained")
for j,(errors,label,colour) in enumerate([(local_errors,"Segments",ink),(area_errors,"Mean density",accent)]):
    ax.bar([x-0.17+0.34*j for x in [2,3,4]],errors,0.32,
           label=label,color=colour,hatch="//" if j else "")
ax.axhline(0,c="#273843",lw=1)
ax.set(xticks=[2,3,4],xlabel="Omitted side (cm)",ylabel="Residual (mg)",ylim=(-6,4))
ax.legend(frameon=False,ncol=2)
ax.set_title(f"Change at side 3 = {bump} mg")
plt.show()
plt.close(fig)''')
    md('exercise',r'改用同厚同料的圓形展示板，單位改為直徑厘米及質量克。用十四點比較全局十三次插值、局部連線及 $m=kd^2$。這次面積係數按質量平方誤差和最小來選。逐一抽走十二個內點重擬。先比最大絕對誤差，同分再比均方根。選定後重擬全表，先保存對 12、19、29 厘米的三組預測。',
       r'Switch to circular signs of fixed thickness and material, with diameter in cm and mass in grams. Use fourteen points to compare global degree-thirteen interpolation, segments and $m=kd^2$. This time choose k by minimising squared mass errors. Refit as each of the twelve interior points is omitted. Rank by worst error, then RMSE for ties. Freeze your choice, refit on all data and save forecasts from each model at 12, 19 and 29 cm.',
       '## 6　包裝前估重 · Estimate before packing')
    code('trial-work','''boards = [(10,41),(11,48),(13,67),(14,79),(16,104),(17,114),(18,130),
          (20,159),(21,177),(23,212),(24,229),(25,251),(27,291),(30,361)]
later_diameters = [12,19,29]
def compare_sign_models(rows, targets):
    pass''')
    md('observed-rows','檢驗板的（直徑厘米，實測克數）是 (12,58)、(19,145)、(29,335)。',
       'Check signs (diameter in cm, measured grams) are (12,58), (19,145) and (29,335).')
    fit_report(md,code,'G5-4.2-P-04','4.2',
       '交散點與曲線、逐輪計算、鎖定的預測、末輪檢驗表及雙語短論文。逐件容差是 3 克。說明哪些尺寸可以試用，哪些結論仍需更多量測。',
       'Submit the scatter and curves, fold calculations, frozen predictions, final checks and a bilingual short paper. The tolerance is 3 g per sign. Discuss the sizes suitable for a trial and the claims needing more observations.')


def tilegap(md, code):
    md('intro','舞台組按邊長訂造方形踏板。有人說面積的第二次差一定相同。若工場跳過一種尺寸，這句話還成立嗎？',
       'The stage crew orders square platforms. Someone claims the second differences of area must be equal. What if the workshop skips a size?')
    md('hook','先計邊長為 1、2、5、6 米的面積。把相鄰兩次增加量再相減，預測兩個結果會否相等。',
       'Find the areas for sides of 1, 2, 5 and 6 m. Subtract consecutive increases. Predict whether the two results agree.',
       '## 1　跳過了甚麼？ · What was skipped?')
    code('prediction','my_guess = ""')
    md('explore','gap 是第二段的寬度。先試 3，再試 1 和 2。方括號包住一列數，zip 把相鄰兩列對起來。先只看面積差。',
       'The second gap is adjustable. Try 3, then 1 and 2. Brackets hold a list. zip pairs each reading with the next. Start with area differences alone.',
       '## 2　先相減 · Subtract first')
    code('inputs','''gap = 3
x = [1,2,2+gap,3+gap]
area = [t**2 for t in x]
change = [b-a for a,b in zip(area,area[1:])]
print(x,area)
print([b-a for a,b in zip(change,change[1:])])''')
    md('theory','先用面積差除以相隔多少米。再把相鄰斜率相減，除以三點首尾的距離。i 從 0 開始，i+2 是同一組的第三個點。',
       'Divide an area change by the side length change. Then divide the difference of two slopes by the entire three-point span. Index i starts at zero and i+2 selects the third point.',
       '## 3　除以跨度 · Divide by the span')
    code('divided','''slopes = [change[i]/(x[i+1]-x[i]) for i in range(3)]
second = [(slopes[i+1]-slopes[i])/(x[i+2]-x[i]) for i in range(2)]
print(slopes)
print(second)''')
    md('proof',r'邊長由 $a$ 至 $b$，平均斜率為 $(b^2-a^2)/(b-a)=a+b$。下一段為 $b+c$。兩者相減剩 $c-a$，正是第二階的除數。',
       r'From $a$ to $b$ the slope is $(b^2-a^2)/(b-a)=a+b$. The next slope is $b+c$. Their difference is $c-a$, precisely the denominator of the second divided difference.',
       '## 4　消去中間點 · Cancel the middle point')
    code('identity','''for i in range(2):
    assert slopes[i+1]-slopes[i] == x[i+2]-x[i]''')
    md('example','每段割線比較的是不同寬度。指着圖說出哪兩個斜率用來算第一個二階差商。',
       'Each secant uses its own width. Point out the two slopes forming the first second-order divided difference.',
       '## 5　讀割線 · Read the secants')
    code('plot-work','''fig,ax = plt.subplots(figsize=(7,3.5),dpi=125,layout="constrained")
grid = [1+(x[-1]-1)*i/100 for i in range(101)]
ax.plot(grid,[t*t for t in grid],color=accent,lw=2,label="Square area")
ax.plot(x,area,"o--",color=ink,lw=2.3,label="Secants")
ax.set(xlabel="Side (m)",ylabel="Area (square metres)",xticks=x)
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md('exercise','裝飾隊還有邊飾。把下列每一階的差商都保留下來，從表找出最低可用次數，再求係數。把普通二次差分另列一行。',
       'The decorations include a border. Save every order of divided differences. Use the table to choose the lowest degree, find its coefficients and list ordinary second differences separately.',
       '## 6　有邊飾的紙片 · Include the border')
    code('trial-work','''tiles = [(0,8),(2,22),(4,52),(6,98),(8,160),(10,238),(12,332),(14,442)]
def all_orders(rows):
    pass''')
    fit_report(md,code,'G5-4.3-P-03','4.3','交完整表、公式及兩個端點的回代。為何更改間距會影響其中一種差？',
       'Submit the full table, rule and both endpoint checks. Why does spacing matter for one kind of difference?')


def rackend(md, code):
    md('intro','借用部有十二把摺椅。前三次盤點都增加，最後一小時卻有人歸還。畫出最後一點之前，你會信哪種預測？',
       'The lending desk has twelve folding chairs. The first three checks show a rise, then people return chairs. Which forecast would you trust before plotting the last point?')
    md('hook','第 0、1、2 小時分別借出 2、5、10 把。下一次有可能多出七把嗎？寫下你認為合理的範圍。',
       'At hours 0, 1 and 2 the counts out are 2, 5 and 10. Could the next increase be seven? Write down a feasible range.',
       '## 1　還有多少把？ · How many remain?')
    code('prediction','my_range = ""')
    md('explore','returns 表示有多少把歸還。最後一小時另有兩把借出，先試 5，再試 0 和 9。先把最後一筆留在測試列。',
       'Two more chairs go out during the last hour. Set the number returned to 5, then 0 and 9. Keep the last observation in a separate test row.',
       '## 2　保留最後一筆 · Reserve the last reading')
    code('inputs','''returns = 5
early = [2,5,10]
capacity = 12
test = early[-1]+2-returns
print(early,capacity)''')
    md('theory',r'先試兩條規則。甲沿用最後一次數量。乙用 $p(t)=2+2t+t^2$。把 0、1、2 代入乙，檢查是否每次吻合。用觀察減預測計殘差。',
       r'Try two rules. A carries the latest count forward. B uses $p(t)=2+2t+t^2$. Check 0, 1 and 2 under B. Define a residual as observed minus predicted.',
       '## 3　先記錄兩個預測 · Record two forecasts')
    code('forecast','''def curve(t):
    return 2+2*t+t*t
assert [curve(t) for t in range(3)] == early
predictions = [early[-1],curve(3)]
print(predictions)''')
    md('proof','同一時間外借的椅子來自十二把，每把最多借給一人，所以外借數不可超過十二。即使尚未揭曉實測，這個限制已經能淘汰某些預測。',
       'Each of twelve chairs can be with at most one borrower. The count cannot exceed twelve. Use this constraint before seeing the test result.',
       '## 4　先驗可行性 · Check feasibility first')
    code('limit','''print([0<=p<=capacity for p in predictions])''')
    md('example','現在揭曉盤點，圈出實測與過去趨勢分開的地方。若最後一筆可信，應先查資料抄錯，還是借用流程改變？如何分辨？',
       'Now reveal the count. Circle where observations depart from the trend. How could you distinguish a recording error from a change in borrowing behaviour?',
       '## 5　歸還發生後 · After returns')
    code('reveal','''print(test, [test-p for p in predictions])''')
    code('plot-work','''fig,ax = plt.subplots(figsize=(7,3.6),dpi=125,layout="constrained")
grid = [i/30 for i in range(91)]
ax.plot(grid,[curve(t) for t in grid],color=ink,lw=2.3,label="Quadratic")
ax.plot([2,3],predictions[:1]*2,"--",color=accent,lw=2.4,label="Carry forward")
ax.axhline(capacity,color="#21363F",ls=":",label="Capacity")
ax.scatter(range(4),early+[test],color="#21363F",zorder=3,s=46,label="Observed")
ax.set(xlabel="Hour",ylabel="Chairs out",xticks=range(4),ylim=(0,19))
ax.legend(frameon=False,ncol=2,loc="upper left",fontsize=9)
plt.show()
plt.close(fig)''')
    md('exercise','校園租車站有 100 架單車。先用首五筆分別以二次及三次式最小化平方誤差和，寫下第 10 小時的兩個預測並檢查容量。',
       'A campus station has 100 bikes. Fit quadratic and cubic models to the first five points by minimising the sum of squared residuals. Write both hour-ten forecasts and check the capacity.',
       '## 6　單車站 · Bike station')
    code('trial-work','''loans = [(0,6),(2,15),(4,35),(6,62),(8,99)]
def forecast_loans(rows, degree):
    pass''')
    md('observed-rows','第 10 小時盤點為 79 架仍然外借。','At hour 10 there were 79 bikes still out.')
    fit_report(md,code,'G5-4.3-P-09','4.3','揭曉後重算，交差商、曲線、殘差、均方根與最大絕對誤差，另查第 8 至 10 小時。交代是否保留末筆及理由。',
       'Refit after the reveal. Submit divided differences, curves, residuals, root mean square and worst absolute errors. Check hours 8 through 10. Defend keeping or dropping the last row.')



def lightjoin(md, code):
    md('intro','佈景燈每隔一秒讀一次亮度。軟件把點平滑地連起，會不會畫出一盞比全黑更暗的燈？',
       'A stage lamp is measured once per second. Could a smooth drawing suggest a light darker than total darkness?')
    md('hook','三次讀數為 1、2、20。先畫兩段直線。再試畫一條不帶尖角的線，猜半秒時的亮度。',
       'The readings are 1, 2 and 20. Join them with two lines. Try a smooth sketch and guess the value at half a second.',
       '## 1　先畫草圖 · Sketch first')
    code('prediction','my_half_second = ""')
    md('explore','把末次讀數 last 設為 20、4、16。每段長一秒，兩個斜率就是兩次增加量。先算出折線半秒時的高度。',
       'Try last readings of 20, 4 and 16. Each interval lasts a second, so each slope equals its increase. Find the halfway height on the line.',
       '## 2　兩段斜率 · Two slopes')
    code('inputs','''last = 20
left, right = 1, last-2
print(left,right,(1+2)/2)''')
    md('theory',r'先學一個等距三點的特例。每段都用自己的秒數 $u$，由 0 至 1。直線加上 $k(u^3-u)$ 仍通過原來兩端。右段把修正反轉，用 $1-u$ 代替 $u$。這樣兩端外側的二階導數（斜率的變化率）都是零，接點兩側的二階導數同為 $6k$。',
       r'Start with three equally spaced points. Local time $u$ runs from 0 to 1 on each piece. Adding $k(u^3-u)$ to a line preserves both ends. Reflect the correction on the right by using $1-u$. Both outside second derivatives (rates of slope change) are zero and the two inner ones are $6k$.',
       '## 3　用一個彎曲量 · Use one bend parameter')
    code('pieces','''def bend(u):
    return u**3-u

def line(t):
    return 1+t if t<=1 else 2+right*(t-1)

def lamp(t,k):
    return line(t)+k*bend(t if t<=1 else 2-t)''')
    md('proof',r'展開 $[(1+h)^3-(1+h)]/h=2+3h+h^2$。當步長接近零，修正項在接點左邊加 $2k$ 的斜率，右邊則減 $2k$。令 $left+2k=right-2k$，解出 k。',
       r'Expand $[(1+h)^3-(1+h)]/h=2+3h+h^2$. For a vanishing step the correction adds $2k$ to the left slope at the join and subtracts $2k$ on the right. Solve $left+2k=right-2k$.',
       '## 4　接合兩條切線 · Match the slopes')
    code('join','''k = (right-left)/4
assert left+2*k == right-2*k
print(k,lamp(0.5,k))''')
    md('example','左圖看全程，右圖只看第一秒。粗略抽幾點可能漏看谷底。找出至少一個反例，或者說明還要檢查甚麼。',
       'Compare the full trace with the first second. Sparse sampling might miss a dip. Give a counterexample or explain what remains to check.',
       '## 5　放大第一秒 · Zoom into the first second')
    code('plot-work','''fig,axes = plt.subplots(1,2,figsize=(9,3.7),dpi=125,layout="constrained")
for ax,end in zip(axes,[2,1]):
    grid = [end*i/200 for i in range(201)]
    ax.axhline(0,color="#21363F",ls=":")
    ax.plot(grid,[line(t) for t in grid],"--",color=accent,lw=2.4,label="Segments")
    ax.plot(grid,[lamp(t,k) for t in grid],color=ink,lw=2.4,label="Spline")
    ax.set(xlabel="Time (s)",ylabel="Brightness")
axes[0].legend(frameon=False,loc="upper left")
axes[1].set_title("First second")
plt.show()
plt.close(fig)''')
    md('exercise','題庫有四組亮度測試，首兩組間距不同。先將每段換成本地時間，重新列出接合條件。不要把上面的等距公式直接搬過去。',
       'Try the four tests in the exercise. The first two have unequal spacing. Use local time and rebuild the join conditions before deciding how to adapt the equal-spacing formula.',
       '## 6　間距也會變 · Change the spacing')
    code('trial-work','''tests = [[(0,1),(1,3),(3,5)], [(0,2),(2,3),(5,9)],
         [(0,0),(1,1),(2,4)], [(0,1),(2,2),(4,23)]]
def join_two_segments(rows):
    pass''')
    fit_report(md,code,'G5-4.4-P-01','4.4','交四套方程和係數、接點檢查、兩類圖和第一段中點。哪些條件保證亮度非負？',
       'Give four systems and coefficient lists, join checks, both graphs and the first midpoint. Which conditions guarantee nonnegative brightness?')


def lamparea(md, code):
    md('intro','一盞小燈的功率在一秒內由 2 瓦增至 5 瓦。要估計能量，可以直接把兩個讀數平均嗎？',
       'A lamp rises from 2 W to 5 W in one second. Can averaging those readings tell us the energy used?')
    md('hook','用常數 2、常數 5 及兩者的平均分別估算。瓦乘秒等於焦耳。先給出合理範圍。',
       'Estimate with a constant 2, a constant 5 and their average. A watt times a second gives a joule. Predict a range first.',
       '## 1　估個範圍 · Bound the total')
    code('prediction','my_energy_range = ""')
    md('explore',r'試用 $P(t)=2+3t^2$。把一秒切成 strips 小段。每段取左端高度乘闊度。試 4、1、12 段。range 從 0 開始，在終點之前停止。',
       r'Try $P(t)=2+3t^2$. Split the second into strips. Multiply the left height by each width. Try 4, 1 and 12 strips. range starts at zero and stops before its upper bound.',
       '## 2　把面積切小 · Slice the area')
    code('inputs','''strips = 4
width = 1/strips
def power(t):
    return 2+3*t*t

times = [j*width for j in range(strips)]
low = sum(power(t)*width for t in times)
high = sum(power(t+width)*width for t in times)
print(low,high)''')
    md('theory',r'功率是能量增加的快慢。若到 t 秒累積 $E(t)=2t+t^3$，由 t 到 $t+h$ 的平均功率就是能量差除以 h。步長變小時，觀察這個值怎樣靠近瞬時功率。',
       r'Power measures how quickly energy accumulates. If energy at time t is $E(t)=2t+t^3$, the average power from t to $t+h$ is the energy difference divided by h. Reduce h to see how it approaches instantaneous power.',
       '## 3　由累積量找速率 · From totals to rates')
    code('rates','''def energy(t):
    return 2*t+t**3

for h in [0.1,0.01,0.001]:
    print((energy(0.5+h)-energy(0.5))/h)
print(power(0.5))''')
    md('proof',r'展開能量差再除以 h，得到 $2+3t^2+3th+h^2$。最後兩項趨向零，剛好回到 $P(t)$。因為起始能量是零，$E(1)$ 給出一秒的總量。右端和左端面積相減，中間高度逐項抵消。',
       r'Expand the energy difference and divide by h to obtain $2+3t^2+3th+h^2$. The last two terms tend to zero, leaving $P(t)$. With zero starting energy, $E(1)$ gives the total. Subtracting the two area estimates cancels every interior height.',
       '## 4　相減會剩甚麼？ · What survives cancellation?')
    code('gap','''import math
assert math.isclose(high-low,(power(1)-power(0))*width)
print(energy(1),high-low)''')
    md('example','左圖和右圖共用同一條功率曲線。比較兩邊多出或缺少的面積。增加段數後，哪一個數值應該保持不變？',
       'The panels use the same power curve. Compare the extra or missing area. Which quantity should remain unchanged as the count increases?',
       '## 5　左右端比較 · Compare endpoints')
    code('plot-work','''fig,axes = plt.subplots(1,2,figsize=(9,3.5),dpi=125,layout="constrained")
grid = [j/100 for j in range(101)]
for ax,shift,tag in zip(axes,[0,width],["Left","Right"]):
    heights = [power(t+shift) for t in times]
    ax.bar(times,heights,width=width,align="edge",color=accent,alpha=0.35,edgecolor=ink)
    ax.plot(grid,[power(t) for t in grid],color=ink,lw=2.5)
    ax.set(xlabel="Time (s)",ylabel="Power (W)",ylim=(0,5.5),title=tag+" endpoints")
plt.show()
plt.close(fig)''')
    md('exercise',r'改用十筆燈光讀數。先求分段樣條係數。每段由左起計，若功率為 $a+bu+cu^2+du^3$，累積量是 $au+bu^2/2+cu^3/3+du^4/4$。每到新的節點要重設 u。',
       r'Use the ten lamp readings to find the spline pieces. On each piece, power $a+bu+cu^2+du^3$ accumulates $au+bu^2/2+cu^3/3+du^4/4$. Reset u at every new knot.',
       '## 6　由讀數重建 · Rebuild from readings')
    code('trial-work','''watts = [2.00,2.44,2.98,3.64,4.45,5.44,6.64,8.11,9.91,12.10]
sample_times = [i/5 for i in range(10)]
def rate_and_energy(times, readings):
    pass''')
    fit_report(md,code,'G5-4.4-P-02','4.4','估計第 0.9 秒的功率變化率和第 0.6 至 1.2 秒的能量。與割線、梯形及題目所給參考式比較，註明單位。',
       'Estimate the instantaneous rate of change of power at 0.9 s and energy from 0.6 to 1.2 s. Compare with the secant, trapezoids and the exercise references. State units.')



def nextquote(md, code):
    md('intro','影印部每月更新單張費用。有人建議用最後一個月的漲幅來推算下月，另一人想沿用現價。你會怎樣公平比較？',
       'The copy desk updates the price per sheet monthly. One student wants to repeat the latest increase. Another wants to carry the price forward. How could you compare them fairly?')
    md('hook','最近三次為 6、7、8 點。先記下兩個規則給下一次的預測。預測時看得到第幾個月？',
       'The first observations are 6, 7 and 8 credits. Predict the next quote under both rules. Which months are visible at prediction time?',
       '## 1　遮住後面的報價 · Cover future quotes')
    code('prediction','my_two_quotes = ""')
    md('explore','jump 是臨時調整，先試 4，再試 0 和 −3。quotes[:3] 只給前三筆。索引 −1 是所見的最後一筆，−2 是前一筆。',
       'The temporary change is jump. Try 4, 0 and −3. The slice quotes[:3] keeps only the first three observations. Index −1 means the last visible value and −2 the previous one.',
       '## 2　只用已知部分 · Use a prefix')
    code('inputs','''jump = 4
quotes = [6,7,8,9+jump,10,11,12]
def forecast(past):
    last = past[-1]
    return last, last+(last-past[-2])

print(forecast(quotes[:3]))''')
    md('theory','看完前 i 筆後停下。用 i 筆已知數據預測下一筆才揭開它。Python 從 0 編號，所以 quotes[i] 就是那筆新報價。',
       'Stop after i visible observations. Predict the next one and then reveal it. Python counts from zero, so quotes[i] is that new observation.',
       '## 3　逐筆前推 · Walk forward')
    code('forward','''tests = []
for i in range(3,len(quotes)):
    carry, repeat = forecast(quotes[:i])
    actual = quotes[i]
    tests.append((actual,carry,repeat))

print(tests)''')
    md('proof',r'若每月增加相同的 $d$，則最新兩個月相減剛好給出 $d$。延續增量會預測正確。若只有一期多收 $j$，該期及它之後兩次的誤差如何改變？',
       r'If the monthly increase is always $d$, subtracting the latest two prices recovers $d$ and repeating it predicts correctly. If one month alone adds $j$, which errors change in that month and the following two?',
       '## 4　短期調整的影響 · Track a temporary change')
    code('errors','''for row in tests:
    print([row[0]-v for v in row[1:]])''')
    md('example','一條預測線每個點用到的資料都不同。比較兩種方法的平均絕對誤差及最差一次，解釋為何一次調整會影響其後的預測。',
       'Each plotted forecast uses a different history. Compare mean and maximum absolute error. Explain how a single adjustment affects later forecasts.',
       '## 5　哪條線跟得上？ · Which rule keeps up?')
    code('scores','''for col in [1,2]:
    loss = [abs(row[0]-row[col]) for row in tests]
    print(sum(loss)/len(loss),max(loss))''')
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.5,3.7),dpi=125,layout="constrained")
ax.plot(range(1,8),quotes,"o-",color="#21363F",label="Recorded")
for col,style,tone,name in [(1,"s--",accent,"Carry"),(2,"^:",ink,"Repeat change")]:
    ax.plot(range(4,8),[row[col] for row in tests],style,color=tone,lw=2.3,label=name)
ax.set(xlabel="Month",ylabel="Credits per sheet")
ax.legend(frameon=False,loc="upper left",ncol=3,fontsize=9)
ax.margins(y=.23)
plt.show()
plt.close(fig)''')
    md('exercise','校刊報價的時間間隔不固定。改用實際年份擬合直線、二次式，再與沿用法比較。每輪重建，先按六次平均絕對誤差選擇，再記下第 20 年預測。',
       'Magazine quotes are irregularly spaced. Use actual years to fit a line and a quadratic and compare with the carry rule. Refit each time. Select by mean absolute error over the six tests and record year 20 forecasts.',
       '## 6　按實際年份預測 · Use the actual dates')
    code('trial-work','''years = [0,2,3,4,6,8,9,11,12,14,16,18]
prices = [20,24,20,22,23,28,28,33,31,36,38,42]
def compare_quotes(years, prices, initial=6):
    pass''')
    md('observed-rows','第 20 年的報價為每份 43 點。','The year 20 quote is 43 credits per copy.')
    fit_report(md,code,'G5-4.4-P-05','4.4','交時間表、預測誤差、歷史圖及首次達到 50 點的整數年。比較保留及省略第 2 年。另交短論文說明預算可以承諾到甚麼程度。',
       'Report the time splits, errors, historical curves and first integer year reaching 50 credits. Compare keeping and omitting year 2. Explain the limits of a price promise in a short paper.')


def pennant(md, code):
    md('intro','校慶拱門的草圖只畫了幾個定位點。多量幾點能否令描圖更準？哪一個折角反而應該保留？',
       'An arch for the school fair has only a few marked points. Could more samples improve the tracing? Which sharp corner should stay?')
    md('hook','拱頂由左至右闊四格，高兩格。估計只用兩條直線拼成的拱頂，哪裏與真實輪廓相差最多。',
       'The arch is four squares wide and two high. Guess where a trace with only two straight pieces misses it most.',
       '## 1　先圈出空隙 · Circle the gaps')
    code('prediction','my_largest_gap = ""')
    md('explore',r'拱頂高度為 $x(4-x)/2$。steps 是把四格均分的段數，試 4、2 和 8。列出取樣位置和高度。',
       r'The arch has height $x(4-x)/2$. Divide the four squares into equal pieces. Try 4, 2 and 8 for steps. Print the sample coordinates.',
       '## 2　沿輪廓取樣 · Sample the outline')
    code('inputs','''steps = 4
def arch(x):
    return x*(4-x)/2

nodes = [4*j/steps for j in range(steps+1)]
print([(x,arch(x)) for x in nodes])''')
    md('theory','每段的中點高度若用直線估計，就是兩端高度的平均。zip 把每個位置和它右邊的位置配成一段。',
       'A straight segment estimates its midpoint by averaging the endpoint heights. zip pairs each position with the next to form an interval.',
       '## 3　檢查中點 · Check each midpoint')
    code('gaps','''gaps = []
for a,b in zip(nodes,nodes[1:]):
    estimate = (arch(a)+arch(b))/2
    gaps.append(arch((a+b)/2)-estimate)
print(gaps)''')
    md('proof',r'把 $x=a+u$ 代入拱頂公式，減去從 a 至 $a+h$ 的直線，餘下 $u(h-u)/2$。配方得到 $h^2/8-(u-h/2)^2/2$。所以中點最差，段長減半時最大誤差只餘四分之一。',
       r'Insert $x=a+u$ in the arch formula and subtract the chord from a to $a+h$. This leaves $u(h-u)/2$, or $h^2/8-(u-h/2)^2/2$ after completing the square. The midpoint has the largest error. Halving the gap quarters that error.',
       '## 4　為何中點最差？ · Why the midpoint?')
    code('bound','''h = 4/steps
assert max(gaps) == h*h/8
print(h,max(gaps))''')
    md('example','拱腳接垂直柱。橫軸和縱軸每格同樣長。比較真實拱頂和折線，指出哪些地方要分段另畫。',
       'The arch meets vertical posts. Each square has equal width and height. Compare the curve and its trace. Which parts should be drawn separately?',
       '## 5　保留折角 · Preserve the corners')
    code('plot-work','''fig,(ax,err) = plt.subplots(1,2,figsize=(9.2,4.1),dpi=125,layout="constrained")
grid = [j/50 for j in range(201)]
ax.plot(grid,[arch(x) for x in grid],lw=2.6,color=ink,label="Arch")
ax.plot(nodes,[arch(x) for x in nodes],"o--",lw=2.1,color=accent,label="Trace")
for x in [0,4]:
    ax.plot([x,x],[0,-1],color="#21363F",lw=2.6)
ax.set_aspect("equal")
ax.set(xlabel="Grid x",ylabel="Grid y",xticks=range(5),yticks=range(-1,3))
ax.grid(alpha=.25)
ax.legend(frameon=False,loc="lower center",ncol=2)
mid = [(a+b)/2 for a,b in zip(nodes,nodes[1:])]
err.bar(mid,gaps,width=0.75*h,color=ink)
err.set(xlabel="Midpoint x",ylabel="Vertical gap (squares)",xlim=(0,4),ylim=(0,.56))
plt.show()
plt.close(fig)''')
    md('exercise',r'題庫的雙浪旗上沿 $U(x)=8+3/(1+(x-6)^2)$，下沿 $12-U(x)$，左端封口，右端各用直線連到 (10,6)。先分開每一條平滑邊，試兩種取點密度。拱門的誤差公式可否直接用在這裏？',
       r'The pennant has upper edge $U(x)=8+3/(1+(x-6)^2)$ and lower edge $12-U(x)$. Close the left end and draw lines to (10,6) on the right. Trace each smooth edge separately at two sampling densities. Does the arch error formula still apply?',
       '## 6　重描雙浪旗 · Trace the pennant')
    code('trial-work','''sparse = [0,2,4,6,8]
extra = [5,5.5,6.5,7]
checks = [1,3,4.5,5.25,5.75,6.25,6.75,7.5]
def trace_edge(samples, checks):
    pass''')
    fit_report(md,code,'G5-4.4-J-09','4.4','按原題交係數、接合檢查、等比例圖與兩方法的最大誤差。試連到尖端，討論折角，附上自創圖案與雙語短論文。',
       'Follow the exercise for coefficients, join checks, equal-scale plots and worst errors for both methods. Test a trace joined to the tip, discuss the corner and include your own design and bilingual paper.')



def lastbadge(md, code):
    md("intro", "書籤盒有六張卡。你已有藍款，想再抽到橙款。只剩四次機會，你會把每次抽出的藍卡放回嗎？",
       "A box holds six bookmarks. You have blue and need orange. With four chances left, would you put back each blue card?")
    md("hook", "先用紙片試一輪。兩種規則各寫一個最倒霉的抽取次序。最後一抽也要算。",
       "Try a paper round. Write a worst-case sequence under each rule and count the final draw.",
       "## 1　手上只有四張券 · Four vouchers")
    code('prediction','''my_guess = ""''')
    md("explore", "rare 是橙卡數，可填 1 至 6 的整數。先試 1，再試 3、5。列表中的 1 代表橙，0 代表藍。下列抽法每輪重設盒子，pop 會移走抽中的一張。",
       "Use an integer from 1 to 6 for rare, the orange count. Try 1, then 3 and 5. The list uses 1 for orange and 0 for blue. Reset the box each round. pop removes the selected card.",
       "## 2　保留還是移走？ · Keep or remove?")
    code('inputs','''rare = 1
if type(rare) is not int or not 1 <= rare <= 6:
    raise ValueError("橙卡數須為 1 至 6 的整數。Use an integer from 1 to 6.")
from random import Random
cards = [1]*rare + [0]*(6-rare)
def play(rng, replace):
    bag = cards.copy()
    n = 0
    while True:
        n += 1
        j = rng.randrange(len(bag))
        result = bag[j] if replace else bag.pop(j)
        if result == 1:
            return n
print(cards)''')
    md("theory", "第 k 抽後仍然要等，表示頭 k 張全藍。用 2000 輪中超過 k 抽的比例估算。k 為零時人人仍要等。",
       "Still waiting after k draws means all first k cards were blue. Estimate the fraction needing more than k draws from 2000 rounds. Everyone is waiting at zero.",
       "## 3　尚未抽到的比例 · Fraction still waiting")
    code('model','''def simulate(replace):
    rng = Random(81)
    counts = [play(rng,replace) for _ in range(2000)]
    return [sum(n>k for n in counts)/len(counts) for k in range(7)]
kept = simulate(True)
removed = simulate(False)
print(kept)
print(removed)''')
    md("proof", "每次放回，抽到藍色的機會維持在 $(6-r)/6$，其中 $r$ 是橙卡數。移走藍卡後，分子與分母各少一，最多只能連抽 $6-r$ 張藍卡。用這個界限檢查模擬。",
       "With replacement the blue probability stays at $(6-r)/6$, where $r$ counts orange cards. Removing a blue card reduces numerator and denominator by one. At most $6-r$ blue cards can be drawn consecutively. Check this bound.",
       "## 4　何時必定結束？ · A certain end")
    code('check','''exact = [((6-rare)/6)**k for k in range(7)]
assert removed[7-rare] == 0
print(7-rare, round(exact[4],6))''')
    md("example", "先看第 4 抽的豎線，再把橙卡改成 5 張。從輸出核對第 4 和第 6 抽的比例。哪種抽法的零可用卡數證明？哪種只是這次沒有觀察到？",
       "Read the vertical at draw 4, then set rare to 5. Check the printed fractions at draws 4 and 6. Which zero follows from card counts and which reflects a limited sample?",
       "## 5　預留幾張券？ · Plan the supply")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.plot(kept,'o-',color=ink,label='Replace')
ax.plot(removed,'s--',color=accent,label='Remove')
ax.axvline(4,color='0.45',ls=':')
ax.set(xlabel='Draws used',ylabel='Fraction still waiting',ylim=(-.04,1.05),xticks=range(7))
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "回到三款印章。現在開始時一款也沒有。用 set 保存見過的圖案，重複圖案只佔一格。改寫停止條件，實測兩種規則。",
       "Return to the three stamps, starting with no designs. A set records each design once. Change the stopping rule and test both policies.",
       "## 6　從一款到三款 · Collect all three")
    code('trial-work','''stamps = list("AAAAABBBCC")
def collect_all(rng, replace):
    seen = set()
    pass''')
    fit_report(md, code, "G5-5.1-P-01", "5.1", "交實物試驗步驟、種子、兩個平均數和離散程度。用卡數或反例解釋九張券的判斷。",
               "Submit the physical protocol, seeds, both means and measures of spread. Justify the nine-voucher decision with counts or a counterexample.")


def cutheight(md, code):
    md("intro", "把三角形紙片放在單位正方形內。你可以檢查一點是否在紙上，也可以只量一條直線覆蓋了多少。",
       "Put a triangular sheet inside a unit square. You can check whether a point lands on it or measure how much of a vertical line it covers.")
    md("hook", "紙片在 $0\\le y\\le 1-x$，底和高各為 1。先寫出真實面積，猜哪種方法每批的波動較小。",
       "The sheet covers $0\\le y\\le1-x$ inside the square. Its base and height are both one. Write the true area and predict which method varies less.",
       "## 1　落點還是長度？ · Points or lengths?")
    code('prediction','''my_guess = ""''')
    md("explore", "size 是每批的點數。試 60、15、600。每一對數先取橫座標，再取縱座標。第二種算法沿用同一個橫座標。",
       "Set size to 60, 15 and 600 points per batch. Draw x before y in each pair. Give both methods the same x.",
       "## 2　同一個橫座標 · Match horizontal draws")
    code('inputs','''size = 60
if type(size) is not int or size < 1:
    raise ValueError("每批最少一點。Use a positive integer batch size.")
from random import Random
def batch(seed):
    rng = Random(seed)
    hits = 0
    total = 0
    for _ in range(size):
        x,y = rng.random(),rng.random()
        hits += y <= 1-x
        total += 1-x
    return hits/size,total/size
print(batch(11))''')
    md("theory", "True 在加法中算 1。逐批把命中比例與平均長度減去真值。平均誤差可能正負抵消，先取絕對值就可比較典型偏離。",
       "True adds one. Subtract the target from each hit fraction and mean length. Signed errors may cancel. Take absolute values before averaging to compare typical misses.",
       "## 3　把誤差排成對 · Pair the errors")
    code('model','''results = [batch(seed) for seed in range(11,35)]
err_a = [a-0.5 for a,b in results]
err_b = [b-0.5 for a,b in results]
def mae(errors):
    return sum(abs(e) for e in errors)/len(errors)
print(mae(err_a),mae(err_b))''')
    md("proof", "固定 $x$，縱座標均勻時的命中機會恰為 $1-x$。例如 $x=0.7$，十個等距小格的中心有三個符合。直接量長度便省去縱向抽樣的波動。",
       "For fixed $x$, a uniform vertical draw hits with probability $1-x$. At $x=0.7$ three of ten equally spaced bin centres qualify. Measuring length removes the extra variability from drawing y.",
       "## 4　固定一條直線 · Hold x fixed")
    code('check','''centres = [(j+0.5)/10 for j in range(10)]
assert sum(y<=1-0.7 for y in centres) == 3
print(len(results),sum(abs(b)<abs(a) for a,b in zip(err_a,err_b)))''')
    md("example", "線段把同一批的兩個誤差連起來。挑一批兩者一正一負的例子，再找一批命中法較接近零的例子。若找不到，記下樣本限制。",
       "Segments connect errors within a batch. Look for opposite signs and for a batch where hits are closer to zero. Record the sample limitation if either is absent.",
       "## 5　哪批較接近零？ · Closer to zero")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
for k,(a,b) in enumerate(zip(err_a,err_b),1):
    ax.plot([k,k],[a,b],color='0.75',lw=1.2)
ax.axhline(0,color='0.45',ls=':')
ax.scatter(range(1,25),err_a,color=ink,label='Hit',s=28)
ax.scatter(range(1,25),err_b,color=accent,marker='s',label='Length',s=20)
ax.set(xlabel='Batch',ylabel='Estimate minus area')
ax.margins(y=0.28)
ax.legend(frameon=False,ncol=2,loc='upper right')
plt.show()
plt.close(fig)''')
    md("exercise", "換成兩曲面夾住的立體。先畫中心截線，定出底面範圍。按原題次序抽三個數，兩法仍共用橫向座標。",
       "Move to the solid between surfaces. Draw a central section, find the base bounds and use three draws in the specified order with shared base coordinates.",
       "## 6　推廣到內腔 · Extend to a cavity")
    code('trial-work','''seeds = range(5200,5240)
def cavity_trial(seed, n=3000):
    pass''')
    fit_report(md, code, "G5-5.1-P-07", "5.1", "交截面圖、手算基準、逐批表與選法。說明合格次數能否保證下一批合格。",
               "Supply a section, exact reference, batch table and decision. Can pass counts guarantee the next batch?")


def lampcycle(md, code):
    md("intro", "操場八盞燈圍成一圈。由第 0 盞開始，每拍跳過固定距離。要讓每盞都亮過才回到起點，是否一定要逐盞走？",
       "Eight lamps form a circle. Start at zero and advance by the same step each beat. Must we move one at a time to visit every lamp before returning?")
    md("hook", "先在紙上寫出每次前進兩格的頭五個位置。把起點寫在第 0 拍。",
       "Predict the first five positions for a step of two. Include the starting position at beat zero.",
       "## 1　在紙上走一圈 · Walk on paper")
    code('prediction','''my_guess = ""''')
    md("explore", "jump 先取 2，再改為 1、4。百分號在 Python 取除法的餘數，位置 8 就返回 0。",
       "Try jumps of 2, 1 and 4. The Python percent sign gives the remainder after division. Position 8 wraps to 0.",
       "## 2　跨過第七盞 · Wrap around")
    code('inputs','''jump = 2
route = [0]
for beat in range(8):
    route.append((route[-1]+jump)%8)
print(route)''')
    md("theory", "list.index 找出值首次出現的位置。把起點暫時拿走，才不會在第 0 拍就宣布回到起點。",
       "list.index locates the first occurrence. Temporarily skip the start to avoid reporting a return on beat zero.",
       "## 3　找到回程 · Locate a return")
    code('model','''period = 1 + route[1:].index(0)
print(period,len(set(route)))''')
    md("proof", "每拍前進 j 格，走 k 拍後共走 kj 格。首次回到原位的條件是 kj 首次為 8 的正倍數。",
       "Each step covers j positions, giving kj after k beats. A first return occurs at the first positive multiple of 8 reached by kj.",
       "## 4　走了多少格？ · Total distance")
    code('check','''assert period*jump%8 == 0
assert all(k*jump%8 != 0 for k in range(1,period))
print(period*jump)''')
    md("example", "圈出首次回來的一拍。說出圖上從未亮起的燈號。",
       "Mark the first return and name any lamps that never light.",
       "## 5　讀出週期 · Read the period")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.scatter(range(9),route,s=60,color=ink)
ax.axvline(period,ls='--',color=accent,label='First return')
ax.set(xlabel='Beat',ylabel='Lamp number',xticks=range(9),yticks=range(8),xlim=(-.4,8.4))
ax.legend(frameon=False,loc='upper left',bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "換成三排舞台燈。每一步先乘再加，重複位置未必是起點。記錄每個位置第一次出現的拍數。",
       "Move to the three stage rows. Multiply before adding. The first repeated position need not be the start. Record the first beat for every position.",
       "## 6　換一種移動規則 · Change the rule")
    code('trial-work','''rows = [(5,3,8,2),(1,9,10,4),(13,7,16,5)]
def trace_row(a,b,c,s,beats):
    pass''')
    fit_report(md, code, "G5-5.2-P-02", "5.2", "交三張表及首兩次除法，標明首次重複的兩個拍數。",
               "Submit three tables and the first two divisions. Mark both beats for the first repeat.")


def pickcue(md, code):
    md("intro", "排練時，鼓聲和鈴聲出現的目標比例為三比二。節目單交稿時，導演會逐個數。",
       "Drums and bells should occur in a three-to-two ratio. The director will count every cue in the final programme.")
    md("hook", "每次抽五張卡中的一張再放回，五次一定有三次鼓聲嗎？寫一個可能的次序。",
       "Draw with replacement from five cards. Must five draws include three drums? Write one possible order.",
       "## 1　預期與承諾 · Expectation and promise")
    code('prediction','''my_guess = ""''')
    md("explore", "shows 是提示次數。試 20、10、50。randrange(5) 抽出 0 至 4，首三個號碼代表鼓。",
       "Try 20, 10 and 50 cues. randrange(5) gives 0 through 4. The first three tickets indicate drums.",
       "## 2　獨立抽取 · Draw independently")
    code('inputs','''shows = 20
if type(shows) is not int or shows < 5 or shows % 5:
    raise ValueError("總數須為 5 的正倍數。Use a positive multiple of five.")
from random import Random
rng = Random(31)
free = [int(rng.randrange(5)<3) for _ in range(shows)]
print(free)''')
    md("theory", "另一做法先定額再洗牌。shuffle 改動原列表。為了比較中段能否停演，逐步計算累積的鼓聲數。",
       "Alternatively fill a quota before shuffling. shuffle changes the list in place. Compute cumulative drum counts to study early stopping.",
       "## 3　先定數量 · Fix the counts")
    code('model','''quota = [1,1,1,0,0]*(shows//5)
Random(31).shuffle(quota)
def running(row):
    return [sum(row[:k]) for k in range(len(row)+1)]
print(sum(free),sum(quota))''')
    md("proof", "洗牌只改次序，每個 1 仍在表中。若之前的鼓聲比預期多，剩下的配額會較少，所以下一抽會受之前結果影響。",
       "Shuffling only changes order. Each 1 remains in the list. Extra early drums leave fewer drum tickets, so future draws depend on the past.",
       "## 4　數量守恆 · Preserve the count")
    code('check','''assert 5*sum(quota) == 3*shows
print(shows-sum(quota))''')
    md("example", "比較半場和全場兩條線到斜虛線的距離。抽籤版剛巧達標能否作為保證？",
       "Compare the distances from the dashed target halfway and at the end. Does one exact independent run guarantee a quota?",
       "## 5　若提早停演 · An early stop")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.plot(running(free),color=ink,lw=2,label='Independent')
ax.plot(running(quota),color=accent,lw=2,marker='.',label='Quota')
ax.plot([0,shows],[0,3*shows/5],ls='--',color='0.4',label='Target')
ax.set(xlabel='Cues played',ylabel='Drum count')
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "換成五個音效，畫出每個類別獲分配的抽籤範圍。測試每個分界兩側，再比較兩種抽法和連續重複。",
       "Assign ticket intervals to five sounds. Test both sides of every boundary and compare quotas, independent draws and adjacent repetitions.",
       "## 6　五個音效 · Five sounds")
    code('trial-work','''weights = [18,24,27,20,11]
def cue_list(seed, fixed):
    pass''')
    fit_report(md, code, "G5-5.2-J-04", "5.2", "按題目交十個種子的表、圖和短論文。說明驗收規則改變時的選擇。",
               "Report ten seeds, a plot and a short paper. Explain how the acceptance rule changes your choice.")


def skytrace(md, code):
    md("intro", "三節直播中，每節畫面失去訊號的機會都是一半。若中斷後常常連着再斷一次，後備頻道要多開多久？",
       "Each of three broadcasts has a one-half outage chance. If outages tend to persist, how long might a backup channel be needed?")
    md("hook", "用 1 表示中斷，0 表示正常。寫出三節中至少有兩節相連中斷的所有序列。",
       "Write 1 for down and 0 for up. List all three-slot paths with at least two consecutive outages.",
       "## 1　先列路徑 · List paths")
    code('prediction','''my_guess = ""''')
    md("explore", "stay 是四張票中代表「保持」的張數。試 3、1、2。product 列出每個位置放 0 或 1 的全部做法。",
       "The variable stay counts how many of four tickets keep the previous state. Try 3, 1 and 2. product lists every way to place 0 or 1 in the slots.",
       "## 2　改變延續機會 · Vary persistence")
    code('inputs','''stay = 3
if type(stay) is not int or not 0 <= stay <= 4:
    raise ValueError("保持票數須為 0 至 4 的整數。Use an integer from 0 to 4.")
from itertools import product
paths = list(product([0,1], repeat=3))
def chance(path):
    p = 0.5
    for a,b in zip(path,path[1:]):
        p *= stay/4 if a==b else (4-stay)/4
    return p
weights = [chance(path) for path in paths]
print(weights)''')
    md("theory", "每條路徑乘上沿途的條件概率。若一條路有兩對相連中斷，也只計它一次。any 在至少一次符合時傳回 True。",
       "Multiply conditional probabilities along the path. A path with two adjacent outage pairs still counts once. any returns True if at least one pair qualifies.",
       "## 3　由路徑到事件 · Combine paths")
    code('model','''def has_pair(path):
    return any(a==b==1 for a,b in zip(path,path[1:]))
risk = sum(chance(path) for path in paths if has_pair(path))
print(risk)''')
    md("proof", "把每個 0 和 1 對調，保持與轉換的次數不變。每條路和反轉狀態的那一條等可能，所以每節失訊的總機會仍為一半。",
       "Exchange every 0 and 1. Counts of stays and switches are unchanged. Each path and its complement have equal weight, leaving a one-half outage probability in each slot.",
       "## 4　互補配對 · Complementary paths")
    code('check','''assert sum(weights)==1
margins = [sum(chance(p) for p in paths if p[k]) for k in range(3)]
print(margins)''')
    md("example", "深色柱代表有相鄰失訊。先指出有哪些柱要加起來，再比較三個設定。",
       "Dark bars contain consecutive outages. Identify the bars to sum before comparing settings.",
       "## 5　讀加權圖 · Read weighted paths")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
labels = [''.join(map(str,p)) for p in paths]
ax.bar(labels,weights,color=[ink if has_pair(p) else accent for p in paths])
ax.set(xlabel='Path (1 = down)',ylabel='Probability',ylim=(0,max(.32,max(weights)*1.1)))
ax.set_title(f'Consecutive outage risk = {risk:.3f}',fontsize=12)
plt.show()
plt.close(fig)''')
    md("exercise", "改成天文營的六晚，事件也改成至少連續三晚失訊。分開寫事件判斷和路徑生成，再做模擬與列舉。",
       "Extend to six nights at camp and require at least three consecutive outages. Separate event detection from path generation. Simulate and enumerate.",
       "## 6　天文營的六晚 · Six nights at camp")
    code('trial-work','''def has_three(nights):
    pass
def camp(seed, repeats=4800):
    pass''')
    fit_report(md, code, "G5-5.3-P-01", "5.3", "交兩種模式的估值和列舉核對。記下亂數種子，解釋何時需要後備設備。",
               "Submit estimates and enumeration checks for both models, the seed and a backup recommendation.")


def pressclock(md, code):
    md("intro", "學生先取號，再領書。每個步驟獨立花一至幾分鐘，每種整數時間等可能。兩步合計仍然等可能嗎？",
       "A pupil takes a ticket and collects a book. Each independent step takes a uniform integer number of minutes. Are all totals equally likely?")
    md("hook", "若每步最多三分鐘，兩分鐘和四分鐘各有多少種走法？先列出有次序的數對。",
       "With a three-minute maximum per step, how many routes take two and four minutes? List ordered pairs first.",
       "## 1　分拆總時間 · Split a total")
    code('prediction','''my_guess = ""''')
    md("explore", "choices 是每段可用的時間數，試 3、2、5。外層先選取號時間，內層列出同一取號時間下所有領書時間。",
       "Try 3, 2 and 5 choices per step. The outer loop fixes ticket time. The inner loop lists all collection times for that ticket time.",
       "## 2　排時間表 · Make the grid")
    code('inputs','''choices = 3
if type(choices) is not int or choices < 1:
    raise ValueError("時間選項須為正整數。Use a positive integer.")
times = range(1,choices+1)
pairs = [(a,b) for a in times for b in times]
totals = [a+b for a,b in pairs]
print(pairs)''')
    md("theory", "每個數對機會相同，某總時間的機會就是符合的格數除以總格數。另模擬 120 人，逐人抽兩次，再看比例。",
       "Pairs are equally likely. Divide matching cells by all cells for each total. Simulate 120 visitors with two draws each and compare proportions.",
       "## 3　理論和樣本 · Theory and sample")
    code('model','''from random import Random
rng = Random(91)
observed = [rng.choice(times)+rng.choice(times) for _ in range(120)]
values = list(range(2,2*choices+1))
counts = [totals.count(t) for t in values]
freq = [observed.count(t) for t in values]
print(counts)
print(freq)''')
    md("proof", "每個時間 a 配上 $m+1-a$，前後翻轉令總和 t 變成 $2(m+1)-t$。每對都有唯一的鏡像，所以理論圖左右對稱。",
       "Replace each time a by $m+1-a$. The sum t becomes $2(m+1)-t$. Each pair has one mirror partner, so theoretical counts are symmetric.",
       "## 4　翻轉數對 · Mirror the grid")
    code('check','''assert counts==counts[::-1]
assert sum(freq)==120
print(sum(totals)/len(totals))''')
    md("example", "圓點是所有可能數對的比例，柱是這次模擬的比例。哪一個總時間偏離最多？",
       "Dots use all possible pairs. Bars use this simulation. Which total shows the largest difference?",
       "## 5　次數如何比較？ · Compare frequencies")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.bar(values,[v/120 for v in freq],color=accent,label='120 visits')
ax.plot(values,[n/len(pairs) for n in counts],'o-',color=ink,label='All pairs')
ax.set(xlabel='Total time (min)',ylabel='Proportion',xticks=values)
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "校刊有製版及印刷兩步。每份保存兩次抽取，才可以從紀錄重算總工時。",
       "For the school paper, keep setup and printing times separately for each job so a partner can reconstruct the total.",
       "## 6　校刊排程 · Schedule jobs")
    code('trial-work','''durations = [1,2,3,4]
def press_jobs(seed,n=80):
    pass''')
    fit_report(md, code, "G5-5.3-P-03", "5.3", "交每份時間、分布、總工時及平均數。說明怎樣核對期望值。",
               "Report times by job, distribution, total and mean. Explain how to check the expectation.")


def emptyshelf(md, code):
    md("intro", "書展攤位每天中午發售限量明信片。收市時剛好賣完，是否等於有人空手而回？",
       "A book fair sells limited postcards at noon. Does a zero closing stock mean someone went away empty-handed?")
    md("hook", "開門時有四張，若今天剛好四人各買一張，明天又有一人來，你會把流失記在哪一天？",
       "Open with four cards. Four people buy one each today. One more comes tomorrow. Which day might record a missed sale?",
       "## 1　哪天有人落空？ · Which day loses a sale?")
    code('prediction','''my_guess = ""''')
    md("explore", "batch 是第 1 和 3 日早上的收貨量。試 4、2、7。中午先按需求售賣，剩餘需求即時流失。",
       "Set each delivery on mornings 1 and 3 to 4, 2 or 7. Sell at noon. Unmet demand is lost immediately.",
       "## 2　先收貨再賣 · Receive before selling")
    code('inputs','''batch = 4
if type(batch) is not int or batch < 0:
    raise ValueError("收貨量須為非負整數。Use a nonnegative integer.")
delivery = [batch,0,batch,0]
demand = [4,1,2,2]
stock = 0
ledger = []
for incoming,need in zip(delivery,demand):
    stock += incoming
    sold = min(stock,need)
    stock -= sold
    ledger.append((sold,need-sold,stock))
print(ledger)''')
    md("theory", "每列依次是銷量、流失、結餘。逐日分開數兩種情況。條件成立算 1，否則算 0。",
       "Each row lists sales, misses and closing stock. Count two events separately across days. A true condition counts as one.",
       "## 3　兩個指標 · Two indicators")
    code('model','''empty = sum(left==0 for sold,lost,left in ledger)
miss = sum(lost>0 for sold,lost,left in ledger)
print(empty,miss)''')
    md("proof", "從零起步，每一張收回來的明信片最後都已售出或仍在架上。每一張需求也必定已滿足或已流失。兩個守恆式可以一齊查。",
       "Starting from zero, every delivery is either sold or still on the shelf. Every request is either filled or lost. Check both balances.",
       "## 4　庫存和需求守恆 · Two balances")
    code('check','''sales = sum(row[0] for row in ledger)
losses = sum(row[1] for row in ledger)
assert sales+stock == sum(delivery)
assert sales+losses == sum(demand)
print(sales,losses,stock)''')
    md("example", "上方圓點記結餘，柱記流失。找出圓點貼着零線而沒有柱的一天。若沒有，說明是哪個設定。",
       "Dots show remaining cards and bars show missed sales. Look for a zero dot without a bar and note which settings have no such day.",
       "## 5　找一個反例 · Find a counterexample")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
days = range(1,5)
ax.bar(days,[r[1] for r in ledger],width=.46,color=accent,label='Lost sales')
ax.plot(days,[r[2] for r in ledger],'o--',color=ink,label='Closing stock')
ax.set(xlabel='Day',ylabel='Postcards',xticks=days,ylim=(-.35,1.3*max(4,max(max(r[1:]) for r in ledger))))
ax.legend(frameon=False,ncol=2,loc='upper right')
plt.show()
plt.close(fig)''')
    md("exercise", "改用襟章材料包，加入每次收貨和每晚存貨的費用。把每日需求獨立存成輸入，方便換表。",
       "Switch to badge kits. Charge for each delivery and each night of storage. Keep demand as an input that can be replaced.",
       "## 6　八日印務室 · Eight days in print")
    code('trial-work','''requests = [3,5,2,1,2,1,6,4]
def print_room(requests):
    pass''')
    fit_report(md, code, "G5-5.4-P-01", "5.4", "交逐日明細、兩種日數、流失總量和日均費用。指出抽取需求的步驟。",
               "Report daily rows, both day counts, total losses and daily mean cost. Identify where demand would be drawn.")


def deliverydays(md, code):
    md("intro", "校刊外送有快、中、慢三種時間。從十張舊單做一盒籤，抽出的號碼怎樣代表天數？",
       "The school journal has fast, medium and slow deliveries. With ten simulated old orders as tickets, how should a number become a delivery time?")
    md("hook", "把十張籤由 0 編到 9。若頭三張代表一天，3 號籤算哪一組？",
       "Number ten tickets from 0 to 9. If the first three mean one day, which group contains ticket 3?",
       "## 1　邊界歸誰？ · Who owns the boundary?")
    code('prediction','''my_guess = ""''')
    md("explore", "fast 是一天送到的單數，試 3、1、5。三天送到固定有兩單，餘下是兩天。累計張數是下一組的起點。",
       "Try 3, 1 and 5 fast one-day orders. Two orders always take three days. The rest take two. Cumulative counts mark the next group’s start.",
       "## 2　累計張數 · Cumulative counts")
    code('inputs','''fast = 3
if type(fast) is not int or not 1 <= fast <= 7:
    raise ValueError("三組都要有籤。Use an integer from 1 to 7 so each group has tickets.")
def days(ticket):
    if ticket < fast:
        return 1
    if ticket < 8:
        return 2
    return 3
lookup = [days(t) for t in range(10)]
print(lookup)''')
    md("theory", "每抽後放回，下一張仍有十個等可能號碼。每個天數佔的格數除以十就是機會。",
       "After replacement, each draw still has ten equally likely ticket numbers. Count a duration’s slots and divide by ten for its probability.",
       "## 3　放回再抽 · Replace and repeat")
    code('model','''from random import Random
rng = Random(114)
sample = [days(rng.randrange(10)) for _ in range(100)]
actual = [sample.count(k) for k in [1,2,3]]
expected = [10*lookup.count(k) for k in [1,2,3]]
print(actual,expected)''')
    md("proof", "每張籤只佔一格，把所有格的天數相加再除以十，等於以各組張數加權的平均。特別核對每個分界兩側。",
       "Every ticket occupies one slot. The mean across slots equals the mean weighted by group counts. Check both sides of every cut.",
       "## 4　逐格檢查 · Audit every slot")
    code('check','''assert [days(t) for t in (fast-1,fast,7,8,9)] == [1,2,2,3,3]
assert sum(lookup)==fast+2*(8-fast)+3*2
print(sum(lookup)/10,sum(sample)/100)''')
    md("example", "比較深色圓點與柱頂。改動一天到貨的張數時，哪個理論次數維持不變？",
       "Compare dark dots with the bar tops. Which expected count stays fixed as the number of fast tickets changes?",
       "## 5　送達分布 · Delivery distribution")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.bar([1,2,3],actual,width=.55,color=accent,label='100 draws')
ax.scatter([1,2,3],expected,color=ink,label='Expected',s=75,zorder=3)
ax.set(xlabel='Lead time (days)',ylabel='Orders',xticks=[1,2,3],ylim=(0,95))
ax.legend(frameon=False,ncol=2)
plt.show()
plt.close(fig)''')
    md("exercise", "改用 120 張單的六種天數。先造完整對照表，再寫抽籤程式。留意 0 和 1 起算的差異。",
       "Use six durations for the 120 orders. Make a complete lookup table before coding the draws. Distinguish zero-based and one-based numbering.",
       "## 6　換一批訂單 · A new set of orders")
    code('trial-work','''orders = [24,36,30,18,9,3]
def receipt_time(ticket):
    pass''')
    fit_report(md, code, "G5-5.4-P-03", "5.4", "交分界測試、模擬與期望次數及平均天數。解釋抽樣誤差。",
               "Submit boundary checks, simulated and expected counts and mean days. Explain sampling variation.")


def repairline(md, code):
    md("intro", "科展只有一個充電座，每次只能為一部收音機充電。三位同學先後到場。只記隊伍有多長，能否重算總等候？",
       "A fair has one charging dock for radios. Three pupils arrive at different times. Can a record of the queue length recover the total waiting time?")
    md("hook", "三位同學在第 0、1、3 分鐘到場。第一部充電四分鐘。到第三分鐘，有多少人站在隊中？正在充電的不算。",
       "The arrivals are at minutes 0, 1 and 3. The first radio needs four minutes. How many wait at minute 3? Exclude the radio in service.",
       "## 1　誰還在等？ · Who is waiting?")
    code('prediction','''my_guess = ""''')
    md("explore", "duration 只改第一部的充電時間，試 4、2、6。free 是充電座下次可用時刻。先按到場次序排好，先完成再接待同時到場者。",
       "Try 4, 2 and 6 minutes for the first radio only. free is the next time the dock becomes available. Use arrival order and complete service before accepting simultaneous arrivals.",
       "## 2　記下開始時刻 · Record start times")
    code('inputs','''duration = 4
if type(duration) is not int or duration <= 0:
    raise ValueError("請用正整數分鐘。Use positive whole minutes.")
arrivals = [0,1,3]
work = [duration,2,1]
free = 0
starts = []
for a,d in zip(arrivals,work):
    start = max(a,free)
    starts.append(start)
    free = start + d
print(starts)''')
    md("theory", "從到達 a 至開始 s 之前都算等候。第 t 分鐘開始時，逐人檢查是否已有 $a\\le t<s$。整數時刻之間沒有新事件。",
       "A pupil waits from arrival a up to start s. At the beginning of minute t, check who satisfies $a\\le t<s$. Nothing changes between integer event times.",
       "## 3　改按分鐘數人 · Count by minute")
    code('model','''waits = [s-a for a,s in zip(arrivals,starts)]
line = [sum(a<=t<s for a,s in zip(arrivals,starts)) for t in range(free)]
print(waits)
print(line)''')
    md("proof", "畫表時一人一行，一分鐘一列。每個等候格代表一人等了一分鐘。按行加是個別等候，按列加是每分鐘的隊長，兩者總和必定相同。",
       "Make a grid with a row per person and a column per minute. Each marked cell is one person-minute. Row sums are individual waits, column sums are queue lengths. Both count the same cells.",
       "## 4　兩次數同一批格 · Count twice")
    code('check','''assert sum(waits) == sum(line)
print(sum(waits),max(line))''')
    md("example", "橫軸是時間，縱軸是等候人數。每條長方形柱剛好一分鐘寬。若第二位同學要等到開始充電，哪段時間是他的貢獻？",
       "Read time horizontally and people vertically. Each rectangle is one minute wide. Trace the interval contributed by the second pupil.",
       "## 5　讀隊長圖 · Read the queue")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.bar(range(free),line,width=1,align='edge',color=accent,edgecolor=ink)
ax.set(xlabel='Minute',ylabel='People waiting',ylim=(0,2.4),xlim=(0,free),yticks=[0,1,2])
ax.set_title(f'Total waiting = {sum(line)} person-min',fontsize=12)
plt.show()
plt.close(fig)''')
    md("exercise", "換成七艘模型船。除了每艘的等候，還要記好每次到達處理完畢後隊中有幾艘船。",
       "Move to seven model boats. Record both individual waits and the number in line immediately after processing each arrival.",
       "## 6　維修台的紀錄 · Repair desk log")
    code('trial-work','''times = [0,1,2,3,6,8,9]
repair = [5,4,3,2,5,2,3]
def repair_log(times,repair):
    pass''')
    fit_report(md, code, "G5-5.5-P-03", "5.5", "交逐船紀錄及隊長圖。依次解釋最高點、圖下面積和平均等候的單位。",
               "Submit the log and queue graph. Explain the units of its peak, area and mean wait.")


def booking(md, code):
    md("intro", "音樂會預租耳機，每部付固定費，當晚不夠再以每部十點補租。四張等機會需求卡分別寫着 1、2、2、4。",
       "A concert reserves headphones for a fixed fee per unit. Each extra needed that night costs ten credits. Four equally likely demand cards read 1, 2, 2 and 4.")
    md("hook", "若預租兩部，哪些卡仍要補租？若多租一部，在哪些情況可以少補一部？",
       "If we reserve two units, which cards still need extras? When would reserving one more prevent an extra rental?",
       "## 1　哪一張會受益？ · Which card benefits?")
    code('prediction','''my_guess = ""''')
    md("explore", "price 是預租一部的費用，試 5、2、8。若需求較少，補租數為零。先固定預租兩部，逐張卡算一次。",
       "Try 5, 2 and 8 credits per reservation. If demand is lower, no extras are needed. Start with two reservations and compute each card’s cost.",
       "## 2　拆開兩筆費用 · Split the bill")
    code('inputs','''price = 5
if not 0 < price < 10:
    raise ValueError("請試 0 與 10 之間的費用。Use a price strictly between 0 and 10.")
cards = [1,2,2,4]
def bill(s,x):
    return price*s + 10*max(0,x-s)
print([bill(2,x) for x in cards])''')
    md("theory", "四張卡各佔四分之一，需求 2 在平均中要計兩次。逐一列出預租 0 至 4 部的平均費用，保留全部同價首選。",
       "Each card has weight one quarter. Demand 2 counts twice. List mean costs for 0 to 4 units and retain every tied minimum.",
       "## 3　不漏同價選擇 · Keep ties")
    code('model','''amounts = range(5)
means = [sum(bill(s,x) for x in cards)/4 for s in amounts]
winners = [s for s in amounts if means[s]==min(means)]
print(means)
print(winners)''')
    md("proof", "多租一部一定多付預租費。只有 $x>s$ 才省下十點補租費。用這條規則獨立預測相鄰兩個平均費用的差。",
       "Reserving one more always adds the reservation price. It saves ten credits only when $x>s$. Predict successive mean differences from that rule.",
       "## 4　多一部的代價 · One extra unit")
    code('check','''change = [price-10*sum(x>s for x in cards)/4 for s in range(4)]
assert all(abs(means[s+1]-means[s]-change[s])<1e-9 for s in range(4))
print(change)''')
    md("example", "圈出最低點。依次改動預租單價，解釋為甚麼最低點可能留在原位，最低費用卻上升。",
       "Circle the minimum. Change the reservation price and explain why the location can stay fixed while the minimum cost rises.",
       "## 5　價錢變了 · Change the price")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.plot(amounts,means,'o-',color=ink,lw=2,label='Mean cost')
ax.scatter(winners,[means[s] for s in winners],facecolors='none',edgecolors=accent,s=210,lw=2,label='Minimum')
ax.set(xlabel='Reserved units',ylabel='Credits per concert',xticks=list(amounts))
ax.margins(y=.25)
ax.legend(frameon=False,loc='upper left',bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "轉到繪圖平板。先為每個整數需求分配權重，另寫抽樣方法，最後比較每輪搜尋和完整列舉。",
       "Move to drawing tablets. Assign weights to every integer demand, write a separate sampler and compare each search with full enumeration.",
       "## 6　四個活動情境 · Four scenarios")
    code('trial-work','''art = [2,2,3,5,12,15,30,18,10,3]
tech = [1,3,4,7,13,24,28,11,7,2]
def compare_plans(weights,fee,seed):
    pass''')
    fit_report(md, code, "G5-5.5-J-04", "5.5", "交三次搜尋範圍、全數比較、並列選擇與分組假設的影響。保留程式、圖與論文。",
               "Submit three search ranges, the full comparison, ties and the effect of grouping assumptions. Include code, plots and a paper.")


def twozones(md, code):
    md("intro", "午膳時，兩個活動室的人可以互相轉房。甲有 60 人，乙有 20 人。兩位老師同時按自己房內的人數安排轉房，結果和先後計算一樣嗎？",
       "At lunch, pupils can switch between two rooms. A begins with 60 and B with 20. Both teachers decide on transfers at the same instant. Is that the same as updating one room first?")
    md("hook", "每輪甲有一半人轉到乙，乙有四分之一轉到甲。先在紙上寫出兩條箭嘴的人數，再預測下一輪各房人數。",
       "Half of A and a quarter of B switch each round. Write a number beside each arrow and predict both next counts.",
       "## 1　在箭嘴填數 · Label each flow")
    code('prediction','''my_guess = ""''')
    md("explore", "back 是由乙轉到甲的百分比，試 25、0、50。把比例看作每人轉房的概率，所以下面追蹤平均人數，結果可以有小數。",
       "Try 25, 0 and 50 for back, the percentage returning from B to A. Interpret each rate as an individual switching probability. We track expected counts, so fractional values are possible.",
       "## 2　用舊數計算 · Use the old counts")
    code('inputs','''back = 25
if not 0 <= back <= 100:
    raise ValueError("百分比須在 0 至 100 之間。Use a percentage from 0 to 100.")
a,b = 60,20
p,q = 0.5,back/100
ab,ba = p*a,q*b
print(ab,ba)
print(a-ab+ba,b-ba+ab)''')
    md("theory", "先從舊狀態計算兩條流量，再同時更新。每輪結束後，append 把新數對加在紀錄最後。",
       "Compute both flows from the old state, then update together. At the end of each round append adds the new pair to the log.",
       "## 3　追蹤八輪 · Trace eight rounds")
    code('model','''pairs = [(a,b)]
for k in range(8):
    ab,ba = p*a,q*b
    a,b = a-ab+ba,b-ba+ab
    pairs.append((a,b))
print(pairs[:3])''')
    md("proof", "甲流走的人剛好是乙收到的人，兩式相加就會抵消。若兩條箭嘴同樣粗，便有 $pa=qb$。代入 $b=80-a$ 可求平衡位置。",
       "Every departure from one room is an arrival at the other. Adding the updates cancels both flows. At balance $pa=qb$. Substitute $b=80-a$ to find the equilibrium.",
       "## 4　轉房與守恆 · Balance and conservation")
    code('check','''assert all(abs(x+y-80)<1e-9 for x,y in pairs)
balance = 80*q/(p+q)
print(balance,pairs[-1][0])''')
    md("example", "橫虛線表示甲的平衡人數。比較「兩房人數相同」和「兩條流量相同」。哪些設定讓兩句同時成立？",
       "The dotted line marks equilibrium for A. Compare equal room counts with equal flows. Which settings make both true at equilibrium?",
       "## 5　人數和流量 · Counts and flows")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.plot([x for x,y in pairs],"o-",color=ink,label="Room A")
ax.plot([y for x,y in pairs],"s--",color=accent,label="Room B")
ax.axhline(balance,color="0.4",ls=":",label="A at balance")
ax.set(xlabel="Round",ylabel="Expected pupils",xticks=range(9),ylim=(-4,84))
ax.legend(frameon=False,loc="upper left",bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "換成兩個水箱。標記每種顏色的來源，分開更新，再把各色加起來。檢查只改一條回流比例的情況。",
       "Move to two tanks. Track each original colour separately before combining totals. Examine the effect of changing only the return rate.",
       "## 6　兩色示蹤 · Trace two colours")
    code('trial-work','''def next_pair(amounts,forward,reverse):
    pass
def track_colours(initial,minutes):
    pass''')
    fit_report(md, code, "G5-6.1-J-01", "6.1", "交兩個更新式、分鐘表和圖。逐色核對守恆，解釋長時間後顏色與總量的關係。",
               "Supply both updates, a time table and a plot. Check conservation by colour and explain the long-run totals.")


def twopaths(md, code):
    md("intro", "校慶的字句燈箱有兩條獨立訊號線，但兩條線都要由同一個開關啟動。若把同一個開關畫兩遍，會改變成功機會嗎？",
       "A sign has two independent signal lines. Both need the same switch. What goes wrong if we draw that switch twice?")
    md("hook", "開關有八成機會正常。即使兩線永遠正常，整個系統有沒有可能九成時間成功？先寫上限。",
       "The switch works with probability 0.8 per show. Even with perfect lines, can nine shows in ten succeed in expectation? Write an upper bound.",
       "## 1　共同條件 · A shared component")
    code('prediction','''my_guess = ""''')
    md("explore", "shared 是十張開關票中代表正常的張數，試 8、6、10。兩條線各有七張正常票。各部分獨立抽取，product 列出所有有序三元組。",
       "For the switch, try 8, 6 and 10 working tickets among ten. Each line has seven working tickets in ten. Draw independently for the three parts. product lists all ordered triples.",
       "## 2　列出等可能結果 · Enumerate outcomes")
    code('inputs','''shared = 8
if type(shared) is not int or not 0 <= shared <= 10:
    raise ValueError("正常票數須為 0 至 10 的整數。Use an integer between 0 and 10.")
from itertools import product
trials = list(product(range(10),repeat=3))
single = sum(c<shared and a<7 for c,a,b in trials)
double = sum(c<shared and (a<7 or b<7) for c,a,b in trials)
print(single,double,len(trials))''')
    md("theory", "兩線至少一條可用，反面就是兩條都失效。開關只抽一次。將這個模型和兩套各有獨立開關的完整裝置比較。",
       "At least one line works unless both fail. Draw the shared switch only once. Compare this with two complete signs that have separate independent switches.",
       "## 3　對照兩張接線圖 · Compare two wirings")
    code('model','''p = shared/10
one = p*0.7
same = p*(1-0.3**2)
separate = 1-(1-p*0.7)**2
print(round(one,4),round(same,4),round(separate,4))''')
    md("proof", "同一開關故障時，兩線都不能亮。因此成功概率最多為 p。兩套獨立裝置都失敗時才會全暗，這次可以把兩套的失敗概率相乘。展開兩式相減，獨立兩套的優勢為 $0.7^2p(1-p)$。用這個乘積計算，開關一定正常時差距正好為零。",
       "With a shared switch, its failure stops both lines. Success is bounded by p. For separate independent signs darkness requires two complete failures, so their failure probabilities multiply. Expanding the difference gives an advantage of $0.7^2p(1-p)$ for separate signs. This product gives exactly zero for a perfect switch.",
       "## 4　上限與乘法 · Bound and product")
    code('check','''assert abs(one-single/1000)<1e-10
assert abs(same-double/1000)<1e-10
assert same <= p
gap = 0.7**2*p*(1-p)
assert abs((separate-same)-gap)<1e-10
print(round(gap,4))''')
    md("example", "橫虛線是共用開關的上限。改變票數，說明最後一柱何時能超過虛線。",
       "The dashed line is the shared-switch bound. Vary the ticket counts and explain when the last bar can exceed it.",
       "## 5　哪個上限適用？ · Which bound applies?")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.bar(['One line','Shared switch','Two signs'],[one,same,separate],color=[ink,accent,ink],width=.6)
ax.axhline(p,ls='--',color='0.25')
ax.set(ylabel='Probability of success',ylim=(0,1.06))
plt.show()
plt.close(fig)''')
    md("exercise", "換成兩個來源、兩塊屏幕和控制器。先畫線，指出哪些組內至少一件正常便夠，哪些組都不能缺。",
       "For a controller, two sources and two screens, draw the connections. Identify the groups requiring at least one working member, and the groups needed together.",
       "## 6　雙屏詩句 · Two poetry screens")
    code('trial-work','''def show_ok(controller,sources,screens):
    pass''')
    fit_report(md, code, "G5-6.2-P-01", "6.2", "交接線圖、成功與失敗概率及獨立假設。檢查同時失效的說法能否和給定數據並存。",
               "Submit wiring, success and failure probabilities and assumptions. Check whether simultaneous failures agree with the stated data.")


def bendfit(md, code):
    md("intro", "紙帶每多印一格，所需墨量可能增加。工房想用直線估計每批所需的墨，即使中間幾格的預測總是偏高。",
       "Each extra printed square may need more ink. A workshop wants a straight line for ink use even if the middle sizes are always overestimated.")
    md("hook", "把橫座標畫成 1 至 5。若兩端的真值都在直線上面，兩端的殘差應該是正還是負？",
       "Mark 1 to 5 on a horizontal axis. If both end readings lie above the fitted line, what signs should their residuals have?",
       "## 1　先定正負 · Predict the sign")
    code('prediction','''my_guess = ""''')
    md("explore", "bend 是離開中間格後的彎曲程度。試 2、0、`-1`。雙星號表示次方。先保留完整數值。",
       "Try 2, 0 and `-1` for bend, which controls curvature away from the middle. A double asterisk denotes a power. Keep full precision.",
       "## 2　建立模擬表 · Construct a table")
    code('inputs','''bend = 2
x = [1,2,3,4,5]
y = [10+3*t+bend*(t-3)**2 for t in x]
print(y)''')
    md("theory", "先扣除各自平均，斜率是兩列離均差乘積的和除以橫座標離均差平方和。截距讓直線穿過平均點。逐點用觀測值減預測值。",
       "Centre both lists. The slope divides the sum of products of centred values by the sum of squared centred inputs. The intercept puts the line through the means. Subtract each prediction from its reading.",
       "## 3　估計直線 · Fit the line")
    code('model','''mx,my = sum(x)/len(x),sum(y)/len(y)
b = sum((t-mx)*(v-my) for t,v in zip(x,y))/sum((t-mx)**2 for t in x)
a = my-b*mx
fit = [a+b*t for t in x]
errors = [v-w for v,w in zip(y,fit)]
print(a,b)
print(errors)''')
    md("proof", "把 $y-\\bar y$ 寫成殘差和 $\\hat y-\\bar y$ 的和。平方會有交叉項。因為帶截距的最小二乘直線令殘差和與殘差乘 x 的和都為零，交叉項加起來也為零。",
       "Split $y-\\bar y$ into the residual and $\\hat y-\\bar y$. Squaring produces a cross term. With an intercept, least squares makes both the residual sum and the sum of residuals times x vanish. The cross terms therefore sum to zero.",
       "## 4　平方和如何拆開？ · Split the sums of squares")
    code('check','''SSE = sum(e**2 for e in errors)
SSR = sum((v-my)**2 for v in fit)
SST = sum((v-my)**2 for v in y)
assert abs(sum(errors))<1e-8
assert abs(sum(t*e for t,e in zip(x,errors)))<1e-8
assert abs(SST-SSE-SSR)<1e-8
print(SSE,SSR,SST,SSR/SST)''')
    md("example", "觀察兩端和中間。改動彎曲方向後，斜率有沒有變化？哪一張圖能揭露只看斜率看不到的規律？",
       "Compare the middle and endpoints. Does reversing the bend change the slope? Which plot reveals a pattern the slope misses?",
       "## 5　對照殘差 · Read the residuals")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
fig.set_size_inches(8,3.7)
fig.clear()
left,right = fig.subplots(1,2)
left.scatter(x,y,color=ink,label='Ink')
left.plot(x,fit,color=accent,label='Fitted')
left.set(xlabel='Squares',ylabel='Ink (mL)',xticks=x)
left.legend(frameon=False)
right.axhline(0,ls=':',color='0.4')
right.scatter(x,errors,color=ink)
right.set(xlabel='Squares',ylabel='Residual (mL)',xticks=x)
plt.show()
plt.close(fig)''')
    md("exercise", "改以塔高和塔高的立方作兩個候選橫座標。只更換輸入，不改質量。計算時保留截距，畫圖時標出新單位。",
       "Fit using height, then cubed height. Keep the same masses and retain an intercept. Label the changed horizontal units.",
       "## 6　塔高與質量 · Towers and mass")
    code('trial-work','''height = [2,3,4,5,6,7,8,9]
mass = [7,9,12,17,27,40,55,79]
def fit_table(inputs,measurements):
    pass''')
    fit_report(md, code, "G5-6.3-P-02", "6.3", "交兩個模型的係數、平方和、決定係數和殘差圖。討論外推至 15 cm 的限制。",
               "Submit coefficients, sums of squares, coefficients of determination and residual plots. Discuss the limits of extrapolation to 15 cm.")


def plotgrid(md, code):
    md("intro", "活動室有甲、乙兩種桌子。甲桌佔兩格地板，乙桌佔一格。最多借出六張，甲桌坐五人，乙桌坐三人。先用紙格表示可用位置。",
       "A room lends at most six tables. Type A takes two floor tiles and seats five. Type B takes one tile and seats three. Sketch the available space on squared paper.")
    md("hook", "先設地板有九格。試借三張甲及四張乙。哪幾項限制會超出？畫出你預計能坐最多人的組合。",
       "Start with nine floor tiles. Try three A and four B tables. Which limits are exceeded? Sketch a plan you expect to seat the most people.",
       "## 1　座位夠嗎？ · Enough seats?")
    code('prediction','''my_guess = ""''')
    md("explore", "把 space 依次改為 9、8、12。range(7) 給出 0 至 6。兩層 for 令每一種甲桌數目配上每一種乙桌數目。",
       "Try space at 9, 8 and 12. The values in range(7) run from 0 to 6. Nested for loops pair each count of A with every count of B.",
       "## 2　逐點點算 · Count the dots")
    code('inputs','''space = 9
if type(space) is not int or space < 0:
    raise ValueError("請用非負整數。Use a nonnegative integer.")
plans = []
for a in range(7):
    for b in range(7):
        if a+b <= 6 and 2*a+b <= space:
            plans.append((a,b))
print(len(plans), (3,4) in plans)''')
    md("theory", "每個點代表一種借用方案。先算所有座位數，再留下達到最大值的全部點。列表中的 if 決定保留哪些項。",
       "Each dot is a lending plan. Compute every seating capacity, then keep every plan that reaches the largest. The if inside the list filters entries.",
       "## 3　由可行到最優 · From feasible to best")
    code('model','''seats = [5*a+3*b for a,b in plans]
best = max(seats)
winners = [(a,b) for a,b in plans if 5*a+3*b == best]
print(best, winners)''')
    md("proof", "因為兩種桌子都是非負整數，借用上限令兩個數都不超過六。再把地板限制乘二，加上張數限制，便得到座位上界。試判斷哪個設定剛好達到它。",
       "Nonnegative whole counts and the lending cap bound each count by six. Twice the space inequality plus the table limit gives an upper bound on seats. Which settings attain it?",
       "## 4　有漏掉方案嗎？ · Could a plan be missed?")
    code('check','''upper = 2*space+6
assert best <= upper
print(upper, upper-best)''')
    md("example", "在虛線上，地板剛好用盡。在實線上，借出的桌子剛好六張。看星號和兩條線的位置，再改動一格地板。",
       "The dashed line uses every tile and the solid line lends exactly six tables. Locate the star against both lines, then change the floor area by one tile.",
       "## 5　看兩條邊界 · Read two boundaries")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
xs = [k/100 for k in range(601)]
ax.plot(xs,[6-a for a in xs],color=ink,label="Table limit")
ax.plot(xs,[space-2*a for a in xs],"--",color=accent,label="Space limit")
ax.scatter(*zip(*plans),s=24,color=ink,label="Whole plans")
ax.scatter(*zip(*winners),s=155,marker="*",color="0.12",label="Best",zorder=5)
ax.set(xlim=(-.3,6.3),ylim=(-.3,6.5),xlabel="Tables A",ylabel="Tables B")
ax.legend(frameon=False,loc="upper left",bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "農場可把一畦切成兩半嗎？在下題先寫可分割模型，另作整畦表。把兩個結論分別交給農場。",
       "Can the farm split a plot? Build a divisible model first, then a whole-plot table. Give the farm both recommendations.",
       "## 6　重新決定單位 · Revisit the unit")
    code('trial-work','''def feasible_plots(wheat, maize):
    pass
def compare_plans():
    pass''')
    fit_report(md, code, "G5-7.2-P-03", "7.2", "交可行域、整數點、候選收益表和兩項建議，指出哪項資源阻止種滿。",
               "Submit a feasible region, integer dots, candidate profits and two recommendations. Explain what could prevent full planting.")


def bandfit(md, code):
    md("intro", "一台機器每分鐘剪出同樣長的紙帶。第一次讀數是 1 分鐘 3 米，第二次是 2 分鐘。要用同一個速度預測兩次長度。",
       "A cutter feeds paper at constant speed. The first reading is 3 metres after one minute. The second is taken after two minutes. Predict both lengths with one speed.")
    md("hook", "第二次若讀到 9 米，直接取兩次速度的平均值，能讓最嚴重的長度誤差最小嗎？",
       "If the second length is 9 metres, will averaging the two speeds minimise the worst length error?",
       "## 1　先猜速度 · Guess a speed")
    code('prediction','''my_guess = ""''')
    md("explore", "reading 是第二次讀到的米數，試 9、6、3。先寫出「預測減觀測」。abs 只看偏差的大小。",
       "Set the second length reading to 9, 6 or 3 metres. Start with prediction minus observation. The abs function measures magnitude.",
       "## 2　同一個速度 · One speed")
    code('inputs','''reading = 9
if reading not in (9,6,3):
    raise ValueError("本例可試 9、6、3。Use 9, 6 or 3 in this example.")
average = (3+reading/2)/2
def loss(c):
    return max(abs(c-3),abs(2*c-reading))
print(average,loss(average))''')
    md("theory", "試算 0 至 6 米每分鐘，每次相隔 0.01。min 的 key 指定比較的量。網格只能挑出試過的最佳數值。",
       "Test speeds from 0 to 6 m per minute in steps of 0.01. The key in min specifies what to compare. This grid can only pick the best value tested.",
       "## 3　搜尋一條帶 · Search a band")
    code('model','''grid = [k/100 for k in range(601)]
pick = min(grid,key=loss)
print(pick,loss(pick))''')
    md("proof", "令兩個誤差為 $e_1=c-3$ 和 $e_2=2c-r$。由 $2e_1-e_2=r-6$，若兩者大小不超過 $t$，就有 $|r-6|≤3t$。在圖上檢查試算值能否達界。",
       "With $e_1=c-3$ and $e_2=2c-r$, we have $2e_1-e_2=r-6$. If both errors have magnitude at most $t$, then $|r-6|≤3t$. Check whether the grid reaches this bound.",
       "## 4　為何不能更窄？ · Why no narrower?")
    code('check','''lower = abs(reading-6)/3
print(lower,pick-3,2*pick-reading)
assert abs(loss(pick)-lower) < 1e-9''')
    md("example", "兩條細線分別量度兩次的誤差大小。黑點位於兩線較高者的最低處。說明為何兩次量測相隔的時間值得留意。",
       "The thin lines show individual error magnitudes. The black dot marks the minimum of their upper envelope. Explain why the observation times matter.",
       "## 5　讀上邊界 · Read the envelope")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.plot(grid,[abs(c-3) for c in grid],color=ink,label="1 minute")
ax.plot(grid,[abs(2*c-reading) for c in grid],"--",color=accent,label="2 minutes")
ax.scatter([pick],[loss(pick)],color="0.12",zorder=4,label="Best worst error")
ax.set(xlabel="Speed (m/min)",ylabel="Absolute error (m)")
ax.legend(frameon=False,loc="upper left",bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "換到四筆觀測，先檢查自變量在哪一列，再找控制帶寬的兩筆。分清量度長度與面積的情況。",
       "With four observations, identify the input row before finding the pair that controls the width. Distinguish length from area.",
       "## 6　兩張美術表 · Two art tables")
    code('trial-work','''def signed_errors(c, inputs, observations):
    pass
def check_band(errors, width):
    pass''')
    fit_report(md, code, "G5-7.2-P-13", "7.2", "交兩張誤差圖、逐筆有符號殘差和一段能排除更小誤差的論證。",
               "Submit two error plots, signed residuals for every row and an argument ruling out smaller errors.")


def paircount(md, code):
    md("intro", "兩間展室各有一個人數上限，另有限制總人數的規則。把人數先放寬成非負實數，黑板上每兩條線相交都算一個可行角點嗎？",
       "Two rooms have individual occupancy caps and one combined cap. Relax the counts to nonnegative real values. Does every pair of boundary lines give a feasible corner?")
    md("hook", "甲最多 3 人，乙最多 2 人。試把合計上限從 6 變成 5，再變成 4。先畫出右上角會怎樣變。",
       "A holds at most 3 and B at most 2. Change the combined cap from 6 to 5 to 4. Sketch the upper right corner before running.",
       "## 1　第五條線 · The fifth line")
    code('prediction','''my_guess = ""''')
    md("explore", "用三個數代表一條直線 $ax+by=d$。combinations(lines,2) 每次選兩條不同的線，交換次序只算一次。",
       "Three numbers describe a line $ax+by=d$. Each choice in combinations(lines,2) selects two distinct lines. Swapping their order counts only once.",
       "## 2　先數配對 · Count pairs first")
    code('inputs','''cap = 6
from itertools import combinations
lines = [(1,0,0),(0,1,0),(1,0,3),(0,1,2),(1,1,cap)]
pairs = list(combinations(lines,2))
print(len(lines),len(pairs))''')
    md("theory", "把第一式乘第二式的 y 係數，再減去第二式乘第一式的 y 係數，便消去了 y。若 x 的新係數是零，就不能除。set 會自動合併重複的坐標。",
       "Multiply each equation by the other y coefficient and subtract to eliminate y. A zero coefficient of x prevents division. A set merges repeated coordinates.",
       "## 3　把交點分類 · Classify intersections")
    code('model','''hits = []
parallel = 0
for (a,b,d),(u,v,w) in pairs:
    det = a*v-b*u
    if det == 0:
        parallel += 1
        continue
    x,y = (d*v-b*w)/det,(a*w-d*u)/det
    if 0 <= x <= 3 and 0 <= y <= 2 and x+y <= cap:
        hits.append((x,y))
corners = sorted(set(hits))
print(parallel,len(hits),len(corners))''')
    md("proof", "五條線有五個首選、四個次選。每對都數了兩次。把配對總數和相異可行點數並排，記錄兩者差距。",
       "Five lines give five first choices and four second choices. Each pair occurs twice. Compare the pair count with distinct feasible corners and record the gap.",
       "## 4　兩種計數 · Two counts")
    code('check','''assert len(pairs) == len(lines)*(len(lines)-1)//2
print(len(pairs)-len(corners),len(hits)-len(corners))''')
    md("example", "點旁的數字是該點在可行配對中出現的次數。試找出哪個上限令三條邊界通過同一點。",
       "Each label counts how often a corner occurs among feasible pairs. Find the cap that sends three boundaries through one point.",
       "## 5　一點多名 · Several pairs, one point")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.plot([0,3,3,0,0],[0,0,2,2,0],color=ink,label="Individual caps")
ax.plot([0,6],[cap,cap-6],"--",color=accent,label="Combined cap")
for x,y in corners:
    ax.plot(x,y,"o",color="0.2")
    ax.annotate(str(hits.count((x,y))),(x,y),xytext=(6,5),textcoords="offset points")
ax.set(xlabel="Room A",ylabel="Room B",xlim=(-.3,4.6),ylim=(-.25,3.1))
ax.legend(frameon=False,loc="upper left",bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "改為更多決策變量後，試用選擇組合計數。大規模時先估位數，避免逐組產生清單。",
       "For more decisions, count by choosing sets. Estimate the number of digits before attempting to list any large collection.",
       "## 6　跨越二維 · Beyond the plane")
    code('trial-work','''def candidate_count(m,n):
    pass
def decimal_length(count):
    pass''')
    fit_report(md, code, "G5-7.3-P-08", "7.3", "交五列計數表和推導，附一個候選數與相異頂點數不同的反例。",
               "Give five rows of counts and a derivation. Include a counterexample where candidates and distinct vertices differ.")


def batchmix(md, code):
    md("intro", "美術室兩款紙袋每個分別賺 5 和 4 點。甲用紙兩張、製作一分鐘。乙用紙一張、製作兩分鐘。每天有九張紙。",
       "Two kinds of art bags earn 5 and 4 credits each. A needs two sheets and one minute. B needs one sheet and two minutes. Nine sheets are available each day.")
    md("hook", "如果只做甲，九張紙會剩多少？用剩下的紙還可以再做一個乙嗎？先寫出你會怎樣安排時間。",
       "If you make only A, how many sheets are left? Could you use the remainder for a B? Write a time plan first.",
       "## 1　找限制 · Find the limits")
    code('prediction','''my_guess = ""''')
    md("explore", "minutes 是當日工時，以分鐘計，試 9、6、12。用一對數表示甲乙數量。函數傳回兩種資源用量和收益，次序固定。",
       "Try 9, 6 and 12 available minutes. Use a pair of counts for A and B. The function returns both resource totals and the profit in that order.",
       "## 2　建立資源表 · Make a resource table")
    code('inputs','''minutes = 9
if minutes not in (9,6,12):
    raise ValueError("請試 9、6 或 12。Try 9, 6 or 12.")
def ledger(a,b):
    return 2*a+b, a+2*b, 5*a+4*b
print(ledger(4,1))''')
    md("theory", "每款至少用一張紙，所以各自從 0 試到 9 已足夠。字典以方案為索引，查到的數就是收益。",
       "Each bag uses at least one sheet. Trying 0 through 9 for each type is sufficient. The dictionary looks up profit by plan.",
       "## 3　列出整數方案 · List whole plans")
    code('model','''plans = {}
for a in range(10):
    for b in range(10):
        paper,time,profit = ledger(a,b)
        if paper <= 9 and time <= minutes:
            plans[a,b] = profit
top = max(plans.values())
winners = [k for k in plans if plans[k] == top]
print(top,winners)''')
    md("proof", "兩倍紙張用量加上時間數值，剛好等於收益點數。這相當於每張紙折算兩點、每分鐘折算一點。上界是否達到，還要看有沒有可行方案。",
       "Valuing each sheet at two credits and each minute at one makes the resource value equal to profit. Test whether a feasible plan attains the resulting upper bound.",
       "## 4　給資源定值 · Value the resources")
    code('check','''bound = 2*9+minutes
print(bound,bound-top)
assert all(value <= bound for value in plans.values())''')
    md("example", "一點代表一種方案，星號標出最佳點。比較不同工時下星號如何移動，說明為甚麼多一分鐘可能改變較便宜款式的產量。",
       "Each dot represents one plan. The star marks a best plan. Compare its position across time budgets. Why might another minute affect production of the lower-earning item?",
       "## 5　畫出取捨 · Plot the trade-off")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.scatter(*zip(*plans),s=32,color=ink,label="Feasible plans")
ax.scatter(*zip(*winners),marker="*",s=180,color="0.15",label="Highest profit")
ax.plot([0,4.5],[9,0],color=ink,label="Paper cap")
ax.plot([0,minutes],[minutes/2,0],"--",color=accent,label="Time cap")
ax.set(xlabel="A bags",ylabel="B bags",xlim=(-.25,5),ylim=(-.35,7))
ax.legend(frameon=False,bbox_to_anchor=(1,1),loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "展覽組有三款產品。先在紙上寫一個產品的四個用量，再逐欄累加。思考平均日產和整套出售有何差別。",
       "The exhibition team has three products. Write the four resource needs of one item first, then add by resource. Distinguish average daily output from whole sets.",
       "## 6　多一種產品 · Add one product")
    code('trial-work','''def usage(posters, bookmarks, cards):
    pass
def meets_all_limits(totals, limits):
    pass''')
    fit_report(md, code, "G5-7.1-P-01", "7.1", "交一份有單位的資源表，列出兩種模型的決策、上界與可行證據。",
               "Submit a resource table with units. Specify the decisions, upper bounds and evidence of feasibility for both models.")


def framecost(md, code):
    md("intro", "印章的印面至少 36 平方厘米。寬每加一厘米多花一點，高每加一厘米多花 rate 點。先讓寬和高自由取正實數。",
       "A stamp face needs at least 36 square centimetres. A centimetre of width costs one credit, while a centimetre of height costs rate credits. Allow any positive dimensions.")
    md("hook", "若高度變貴，應該做得更高還是更寬？寫下你最先想到的一對尺寸和理由。",
       "If height becomes more expensive, should the stamp be taller or wider? Give your first pair of dimensions and a reason.",
       "## 1　方形永遠最省嗎？ · Is square always cheapest?")
    code('prediction','''my_guess = ""''')
    md("explore", "試 rate 為 1、2、4。固定寬 w 時，高愈大愈貴，故先用剛好符合面積的高。斜線 / 表示除法。",
       "Try rates of 1, 2 and 4. With width w fixed, extra height costs more. Start with height that exactly meets the area. A slash / denotes division.",
       "## 2　消去高度 · Eliminate height")
    code('inputs','''rate = 1
if rate <= 0:
    raise ValueError("費率必須為正。The rate must be positive.")
def cost(w):
    return w+rate*36/w
print(cost(6),cost(9))''')
    md("theory", "把寬度從 2 到 20 厘米每隔 0.1 試一次。min 的 key 參數指定用費用來排序。網格以外還可能有更便宜的寬度。",
       "Try widths from 2 to 20 cm by 0.1. The key in min compares costs. Another width outside this grid might cost less.",
       "## 3　用表格估計 · Estimate with a table")
    code('model','''widths = [i/10 for i in range(20,201)]
trial = min(widths,key=cost)
print(trial,cost(trial))''')
    md("proof", "設 $q=\\sqrt{36r}$。當 $w>0$，費用減 $2q$ 等於 $(w-q)^2/w$，永遠非負。這同時說明最便宜的寬度和最小費用。",
       "Let $q=\\sqrt{36r}$. For $w>0$ the cost minus $2q$ equals $(w-q)^2/w$, always nonnegative. This gives both the optimal width and the minimum cost.",
       "## 4　配方找下界 · Complete the square")
    code('check','''from math import sqrt
q = sqrt(36*rate)
assert all(abs(cost(w)-2*q-(w-q)**2/w)<1e-9 for w in widths)
print(q,36/q,2*q)''')
    md("example", "實線是費用曲線，橫虛線是證明所得下界。切換費率後，比較網格讀數和精確根式。",
       "The solid curve shows cost. The dashed line gives the lower bound. Switch rates and compare the grid result to the exact radical.",
       "## 5　比較兩個答案 · Compare two answers")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.plot(widths,[cost(w) for w in widths],color=ink,label="Cost")
ax.axhline(2*q,ls="--",color=accent,label="Lower bound")
ax.scatter([q],[2*q],color="0.15",label="Exact minimum",zorder=3)
ax.set(xlabel="Width (cm)",ylabel="Cost (credits)")
ax.legend(frameon=False,bbox_to_anchor=(1,1),loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "換成展板後，要求兩個長度都是整數。想一想怎樣計算每個寬度所需的最小整數高度，以及為甚麼不必試無限多個寬度。",
       "For the panel, both dimensions must be integers in the second model. Find the smallest allowed integer height for each width and explain where enumeration may stop.",
       "## 6　整厘米製作 · Whole centimetres")
    code('trial-work','''def required_height(width,area):
    pass
def compare_ties(plans):
    pass''')
    fit_report(md, code, "G5-7.1-J-04", "7.1", "提交連續與整數模型、全體同價方案和按面積再篩選的理由，另交可重跑的比較圖。",
               "Submit continuous and integer models, every cost tie and your area tie-break, along with a reproducible comparison plot.")


def absfit(md, code):
    md("intro", "一個計數器假設每分鐘增加相同分數。三個讀數是第 1 分鐘 2 分、第 2 分鐘 6 分，以及稍後的 16 分。要讓三次預測的絕對誤差總和最小。",
       "A counter is assumed to gain points at a constant rate. It reads 2 at minute 1, 6 at minute 2 and 16 later. Minimise the sum of absolute prediction errors.")
    md("hook", "當最後一次在第 4 分鐘讀取，三次各自推算的速度是甚麼？若三個速度不一致，你會信哪一個？",
       "With the final reading at minute 4, what rate does each measurement suggest? Which one would you trust if the three disagree?",
       "## 1　不同的斜率 · Different slopes")
    code('prediction','''my_guess = ""''')
    md("explore", "把 last 設為 4、3、2，改變最後一次測量的時間。第 2 分鐘可以有兩次重複試驗。zip 按相同位置把時間與讀數配對。",
       "Try last at 4, 3 and 2 to change the final observation time. Minute 2 can have two separate trials. The zip function pairs corresponding times and readings.",
       "## 2　變動時間 · Vary the time")
    code('inputs','''last = 4
if last not in (4,3,2):
    raise ValueError("請用 4、3 或 2。Use 4, 3 or 2.")
times = [1,2,last]
scores = [2,6,16]
slopes = [y/x for x,y in zip(times,scores)]
print(slopes)''')
    md("theory", "逐個斜率計算三次偏差大小的總和，保留所有同分的折點。若有兩個折點同樣好，還要查中間的斜率。",
       "At each slope, sum the three error magnitudes and keep all tied breakpoints. If two breakpoints tie, investigate the slopes between them.",
       "## 3　比較總誤差 · Compare total error")
    code('model','''def loss(a):
    return sum(abs(a*x-y) for x,y in zip(times,scores))
values = [loss(a) for a in slopes]
best = min(values)
ties = [a for a in slopes if abs(loss(a)-best)<1e-9]
print([round(v,6) for v in values])
print(ties)''')
    md("proof", "對正時間 $x$，有 $|ax-y|=x|a-y/x|$。兩個相鄰折點之間，每項都沿直線變化，總和也如此。若直線兩端同低，中間就全都同低。 輸出取六位小數，計算保留原精度。",
       "For positive $x$, $|ax-y|=x|a-y/x|$. Between successive breakpoints each term is linear, so the sum is linear too. If both ends share the minimum, the entire segment does. Round the display to six decimal places, keeping the unrounded values in the calculation.",
       "## 4　為何檢查折點？ · Why test breakpoints?")
    code('check','''middle = (min(ties)+max(ties))/2
print(round(best,6),round(loss(middle),6))
assert abs(loss(middle)-best)<1e-9''')
    md("example", "看最低點是否變成一段水平線。最後一筆時間愈長，斜率改變一單位時，預測分數改變多少？",
       "Look for a flat minimum. As the final time increases, how much does that prediction change when the rate increases by one?",
       "## 5　找水平的一段 · Find a flat stretch")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
grid = sorted([i/40 for i in range(401)]+slopes)
ax.plot(grid,[loss(a) for a in grid],color=ink,label="Total error")
ax.scatter(slopes,values,color=accent,s=55,label="Breakpoints",zorder=4)
ax.set(xlabel="Rate (points/min)",ylabel="Absolute error sum (points)")
ax.legend(frameon=False,bbox_to_anchor=(1,1),loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "在 LED 題中，依次把時間、時間平方、時間立方看成新的輸入。每換模型一次便重建整張權重表。",
       "For the LED task use time, its square and its cube as successive inputs. Rebuild the entire weight table each time.",
       "## 6　換一個輸入 · Change the input")
    code('trial-work','''def evaluate_model(times, scores, power):
    pass
def compare_last_reading(data):
    pass''')
    fit_report(md, code, "G5-7.6-P-03", "7.6", "交三份折點表、各筆預測和誤差，以及改動最後一次觀測前後的模型比較。",
               "Give three breakpoint tables, predictions and errors for each row and a model comparison before and after the last observation changes.")


def reuseprobe(md, code):
    md("intro", "為舞台燈調焦，旋鈕從 0 到 80 格。量一次模糊度要花時間。先只用兩個讀數決定捨去哪段，再考慮能否重用一個讀數。",
       "A stage light has a focus dial from 0 to 80. Measuring blur takes time. Decide what to discard from two readings, then try to reuse one of them.")
    md("hook", "先試 30 和 50 格。如果左邊較清楚，而模糊度先嚴格下降再嚴格上升，應保留哪段？",
       "Probe 30 and 50 first. If the left is clearer and blur first strictly decreases then strictly increases, which interval should stay?",
       "## 1　先畫一個谷 · Sketch one valley")
    code('prediction','''my_guess = ""''')
    md("explore", "把 focus 設為 26、65、50。這個值只用來模擬讀數及事後核對。measure 首次量度時把結果存在字典。",
       "Try focus at 26, 65 and 50. This number only simulates a reading and checks the result later. The measure function saves a new reading in a dictionary.",
       "## 2　給讀數編號 · Keep a reading log")
    code('inputs','''focus = 26
if not 0 <= focus <= 80:
    raise ValueError("請在刻度內設定。Stay on the dial.")
seen = {}
def measure(x):
    if x not in seen:
        seen[x] = (x-focus)**2
    return seen[x]
left,right = measure(30),measure(50)
print(left,right)''')
    md("theory", "若左值較小或相等，保留 0 至 50，以 20 和 30 作第二輪。否則保留 30 至 80，試 50 和 60。第二輪只需新增一次量度。",
       "If the left reading is no larger, keep 0 to 50 and use 20 and 30 next. Otherwise keep 30 to 80 and probe 50 and 60. Round two needs just one new measurement.",
       "## 3　保留舊點 · Keep one probe")
    code('model','''if left <= right:
    lo,hi = 0,50
else:
    lo,hi = 30,80
u,v = lo+20,lo+30
if measure(u) <= measure(v):
    hi = v
else:
    lo = u
print(sorted(seen))
print(lo,hi,len(seen))''')
    md("proof", "若最低點在兩個試點右方，函數在兩點之間必嚴格下降，左值不可能較小。對稱情形也成立。八段中留五段，再從五段留三段。",
       "If the minimum lay beyond both probes to the right, strict decrease between them would rule out a smaller left value. The other direction is symmetric. Retain five of eight equal steps, then three of five.",
       "## 4　刪掉哪一段？ · Which segment can go?")
    code('check','''assert lo <= focus <= hi and len(seen) == 3
print(hi-lo,(hi-lo)/2)''')
    md("example", "只畫量過的點，底部陰影表示剩餘區間。若用中點作答案，最多相差幾格？比較「最清楚的試點」和「誤差有保證的代表點」。",
       "Plot measured points only. The shading marks the retained range. How far off could the midpoint be? Compare the best probe with a representative that carries an error bound.",
       "## 5　從讀數到區間 · From readings to a bracket")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.axvspan(lo,hi,alpha=.25,color=ink,label="Retained interval")
ax.scatter(list(seen),list(seen.values()),s=55,color=accent,label="Measured blur")
ax.axvline((lo+hi)/2,color="0.3",ls="--",label="Midpoint")
ax.set(xlabel="Dial position",ylabel="Blur score",xlim=(0,80))
ax.legend(frameon=False,bbox_to_anchor=(1,1),loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "換成六次試拍時，先做一張表，免得把重用讀數算成新試拍。遇到最後兩個試點重合，要清楚寫出處理規則。",
       "For six photographs, make a table so that reused readings do not count as new shots. State your rule if the last probes coincide.",
       "## 6　六次試拍 · Six photographs")
    code('trial-work','''def allocate_trials(budget):
    pass
def bracket(probe, budget):
    pass''')
    fit_report(md, code, "G5-7.6-J-01", "7.6", "交每一步的區間、試點、新增讀數和最後誤差。分開記錄單谷假設與實際測試。",
               "Report intervals, probes, new readings and final error. Distinguish the one-valley assumption from your tests.")


def pivotstep(md, code):
    md("intro", "印刷組每份甲賺 4 點，用一個印刷時段和兩張紙。乙賺 3 點，用一個時段和一張紙。紙有八張，讓產量表示可分割的平均數。",
       "A print shop earns 4 credits for A and 3 for B. Each uses a printing slot. A takes two sheets and B takes one. Eight sheets are available. Allow divisible average output.")
    md("hook", "從零開始只增加甲，會先用盡時段還是紙？如果兩項資源同時用盡，怎樣記錄？",
       "Starting at zero, increase A alone. Will slots or paper run out first? How would you record a tie?",
       "## 1　先試一個方向 · Start in one direction")
    code('prediction','''my_guess = ""''')
    md("explore", "試 slots 等於 6、4、2。先把兩項剩餘量寫成等式。每個時段對應一份甲，兩張紙才夠一份甲。",
       "Try 6, 4 and 2 for slots. First express both remaining resources as equations. Each A uses one slot but two sheets.",
       "## 2　按每份用量換算 · Convert to output units")
    code('inputs','''slots = 6
if slots not in (6,4,2):
    raise ValueError("請用 6、4 或 2。Try 6, 4 or 2.")
ratios = {"slots":slots/1,"paper":8/2}
step = min(ratios.values())
binding = [name for name in ratios if ratios[name] == step]
print(step,binding)''')
    md("theory", "令甲入基，即由零開始增加甲的數量。最小比值決定步長。若同分，這裏選紙張餘量離基，另一個餘量仍在基中但取零。",
       "Let A enter the basis by increasing its output from zero. The smallest ratio sets the step. On a tie we let paper slack leave the basis. The other slack stays basic at zero.",
       "## 3　由原點到下一個角 · Move to the next corner")
    code('model','''a,b = step,0
s = slots-a-b
p = 8-2*a-b
leaving = "paper" if p==0 else "slots"
print(a,b,s,p,4*a+3*b)
print(leaving)''')
    md("proof", "紙先用盡時，從 $2a+b+p=8$ 得 $a=4-b/2-p/2$，代入收益得 $16+b-2p$。時段先用盡時改用 $a=K-b-s$，收益是 $4K-b-4s$。K 是時段總數。",
       "When paper runs out first, $2a+b+p=8$ gives $a=4-b/2-p/2$, yielding profit $16+b-2p$. If slots run out first use $a=K-b-s$ for profit $4K-b-4s$. Here K is total slots.",
       "## 4　換一次基 · Pivot once")
    code('check','''rewritten = 16+b-2*p if leaving=="paper" else 4*slots-b-4*s
assert min(a,b,s,p) >= 0 and rewritten==4*a+3*b
print(rewritten)''')
    md("example", "圓點是起點，方點是這一步到達的角。繼續增加乙之前，先檢查兩項餘量。同分時，代入後乙的係數是正數，是否保證真的能前進？",
       "The circle is the start and the square marks this step. Check both slacks before increasing B. In a tie, does a positive coefficient of B guarantee a positive feasible move?",
       "## 5　讀一次移動 · Read one move")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.plot([0,slots],[slots,0],color=ink,label="Slot cap")
ax.plot([0,4],[8,0],"--",color=accent,label="Paper cap")
ax.plot([0,a],[0,b],lw=2.3,color="0.2")
ax.scatter([0],[0],marker="o",color="0.2",zorder=4,label="Start")
ax.scatter([a],[b],marker="s",color="0.2",zorder=4,label="After one pivot")
ax.set(xlabel="Output A",ylabel="Output B",xlim=(-.25,6.5),ylim=(-.65,8.5))
ax.legend(frameon=False,bbox_to_anchor=(1,1),loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "換成木工室的三項資源。每次換基前後都保留一行數值。先用比值檢查可行步長，再檢查是否需要下一次換基。",
       "For the workshop with three resources keep a row before and after each pivot. Test the allowable step by ratios before deciding whether to pivot again.",
       "## 6　三項資源 · Three resources")
    code('trial-work','''def ratio_test(remaining, column):
    pass
def update_rows(tableau, row, column):
    pass''')
    fit_report(md, code, "G5-7.4-P-01", "7.4", "交換基紀錄、終表和原式驗算，說明如何處理同分或分母不為正的行。",
               "Submit a pivot log, final tableau and substitution check. Explain ties and how you treat nonpositive denominators.")


def pricebreak(md, code):
    md("intro", "設計室每小時可完成一張海報或一張卡。每張海報賺 5 點，最多賣 2 張。卡每張賺 3 點，最多賣 4 張。原來有 5 個工時。",
       "A studio can make one poster or card per hour. A poster earns 5 credits with demand capped at two. A card earns 3 with demand capped at four. Initially five hours are available.")
    md("hook", "若多買一小時要兩點，你會買幾小時？每多一小時的價值都一樣嗎？",
       "At two credits per extra hour, how many hours would you buy? Is each additional hour worth the same?",
       "## 1　先報價 · Name a price")
    code('prediction','''my_guess = ""''')
    md("explore", "把 limit 設為 5、6、8，分別計算現有時間和再多一小時的最佳收益。這裏先按整小時計算。",
       "Try limit at 5, 6 and 8. Find the best return at that budget and with one more hour. Start with whole hours.",
       "## 2　算兩次 · Solve twice")
    code('inputs','''limit = 5
if type(limit) is not int or limit < 0:
    raise ValueError("請輸入非負整數。Use a nonnegative integer.")
def value(hours):
    return max(5*a+3*b for a in range(3) for b in range(5) if a+b<=hours)
print(value(limit),value(limit+1))''')
    md("theory", "把時數由零開始逐一增加。相鄰兩格的差就是多買一小時可增加的收益，未扣購買費。",
       "Increase hours one by one from zero. The difference between neighbours gives extra return before the purchase cost.",
       "## 3　逐格差分 · First differences")
    code('model','''hours = list(range(10))
values = [value(k) for k in hours]
gains = [values[i+1]-values[i] for i in range(9)]
print(gains)''')
    md("proof", "如有一小時用來做卡，海報訂單又未滿，把該小時調去做海報可多賺兩點。先做海報，然後做卡，便能直接寫出分段收益。",
       "Moving one hour from cards to an unfilled poster order earns two more credits. Fill poster demand first and then card demand to obtain a piecewise rule.",
       "## 4　為何次序固定？ · Why this order?")
    code('check','''def rule(h):
    return 5*min(h,2)+3*min(max(h-2,0),4)
assert all(rule(h)==value(h) for h in hours)
print(value(limit+1)-value(limit)-2)''')
    md("example", "虛線標出訂單轉折，深色線段由所選時數走到下一小時。注意轉折左邊及右邊的斜率。",
       "Dashed lines mark demand thresholds. The dark segment shows the next hour at the selected budget. Compare slopes on either side of each threshold.",
       "## 5　讀出邊際價值 · Read marginal value")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.plot(hours,values,"o-",color=ink,label="Best return")
for boundary in [2,6]:
    ax.axvline(boundary,color=accent,ls="--")
ax.plot([limit,limit+1],[value(limit),value(limit+1)],"s-",color="0.2",label="Next hour")
ax.set(xlabel="Available hours",ylabel="Credits before purchase",xticks=hours)
ax.legend(frameon=False,bbox_to_anchor=(1,1),loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "回到木工室。連續產量可以有分數。每次只改一個參數，寫明其餘參數恢復到哪個值。",
       "Return to the trim workshop. Continuous outputs may be fractional. Vary only one parameter at a time, recording the baseline for all others.",
       "## 6　一次改一項 · One change at a time")
    code('trial-work','''def optimise_at(baseline, parameter, value):
    pass
def describe_breakpoints(results):
    pass''')
    fit_report(md, code, "G5-7.5-P-02", "7.5", "交各段最優解及價值、轉折兩側的驗算、資源單價及其有效範圍。",
               "Give optimal plans and values by segment, checks on both sides of each transition and resource prices with their ranges.")


def staffing(md, code):
    md("intro", "音樂會要安排門口 D、燈光 L 和音響 S 各一人。安可做 D 或 L，彬只會 D，晴可做 S。每人只可做一項。",
       "One concert needs a person each for door D, lights L and sound S. Ann can do D or L, Bo only D, and Ching S. Give each person at most one job.")
    md("hook", "若安先選門口，彬還有甚麼選擇？如果全隊要上崗，第一個決定應怎樣改？",
       "If Ann takes the door first, what can Bo do? Reconsider the first decision to get everyone working.",
       "## 1　留意選擇較少的人 · Find the least flexible person")
    code('prediction','''my_guess = ""''')
    md("explore", "用 access 改燈光資格。0 表示無人會做，1 表示只有安會，2 表示安和彬都會。字串的第一個字母是首選，減號表示休息。",
       "Change lighting access. At 0 nobody qualifies, at 1 only Ann and at 2 both Ann and Bo. Each string begins with the preferred job. A dash means a break.",
       "## 2　只改一種資格 · Change one qualification")
    code('inputs','''access = 1
if access not in (0,1,2):
    raise ValueError("請用 0、1 或 2。Use 0, 1 or 2.")
choices = ["DL" if access >= 1 else "D", "DL" if access == 2 else "D", "S"]
print(choices)''')
    md("theory", "product 逐人各選一項，列出所有組合。去掉休息者後，若清單長度等於集合大小，便沒有重複崗位。",
       "The product chooses one option per person. Exclude breaks. If the list and its set have equal size, no job is repeated.",
       "## 3　排除撞位 · Exclude conflicts")
    code('model','''from itertools import product
groups = [[],[],[],[]]
for plan in product(*(jobs+"-" for jobs in choices)):
    taken = [x for x in plan if x != "-"]
    if len(taken) == len(set(taken)):
        groups[len(taken)].append("".join(plan))
counts = [len(g) for g in groups]
best = max(i for i in range(4) if groups[i])
print(counts)
print(groups[best])''')
    md("proof", "每個可行分配恰好對應一個三字串，枚舉不會漏掉任何分配。可上崗人數亦不會超過全隊能做的崗位總數。在這三個小例子，能否達到這個上界？",
       "Each feasible assignment has exactly one three-character code, so enumeration is exhaustive. The number working cannot exceed the number of distinct jobs anyone can do. Is that bound attained here?",
       "## 4　把結果與上界對照 · Compare with an upper bound")
    code('check','''bound = len(set("".join(choices)))
print(best,bound)
assert best == bound''')
    md("example", "柱高是安排的種數。頂端人數相同時，為甚麼排班仍可不同？逐人說明安改選燈光的影響。",
       "Bars count assignments. Why can schedules differ at the same maximum headcount? Trace the effect of moving Ann to lights.",
       "## 5　讀出可選安排 · Count alternatives")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.bar(range(4),counts,color=[accent if i==best else ink for i in range(4)])
ax.set(xlabel="People working",ylabel="Feasible assignments",xticks=range(4))
ax.set_ylim(0,max(counts)+1)
plt.show()
plt.close(fig)''')
    md("exercise", "換回開放日資格表。先比較上崗人數，再比較首選數。可逐人處理並保留已用崗位集合，避免直接展開巨大乘積。",
       "Return to the open day. Compare staffed positions before first choices. Process one person at a time and track occupied jobs to avoid a huge product.",
       "## 6　擴展到開放日 · Scale up to the open day")
    code('trial-work','''def update_options(states, person, eligible):
    pass''')
    fit_report(md, code, "G5-8.1-P-01", "8.1", "交兩份資格表的最佳方案、是否唯一的證據和沒有重複上崗的核查。",
               "Submit best plans for both tables, evidence on uniqueness and a check that nobody works twice.")


def postwalk(md, code):
    md("intro", "倉庫 A 通往 B 和 C，兩段分別長 1 及 2。另有 B–C 短廊和 B–C 外廊，長度分別是 link 及 6。巡查員要走遍四條走廊，回到 A。",
       "A depot A connects to B and C by corridors of lengths 1 and 2. Two more corridors run from B to C, of lengths link and 6. Inspect all four and return to A.")
    md("hook", "去到一個站就要再離開。哪兩個站的出入口數量配不成對？",
       "Each arrival needs a departure. Which two stops have an unpaired corridor?",
       "## 1　出入配對 · Pair arrivals and departures")
    code('prediction','''my_guess = ""''')
    md("explore", "把四條走廊當四個不同的編號。改動 link，記下只走一次的總長。",
       "Give the four corridors distinct IDs. Vary link and record their total length for one traversal each.",
       "## 2　先計必走距離 · Find the unavoidable distance")
    code('inputs','''link = 5
if link not in (2,3,5):
    raise ValueError("選 2、3 或 5。Choose 2, 3 or 5.")
length = {"AB":1,"AC":2,"BC1":link,"BC2":6}
base = sum(length.values())
print(base)''')
    md("theory", "B 和 C 的度數都是 3。重走 B 到 C 的一條路，兩個端點各多一次，中途的站各多兩次。比較直走兩廊和經 A 的路。",
       "B and C each have degree 3. Repeating a path between them adds one incidence at each end and two at internal stops. Compare both direct corridors with the detour via A.",
       "## 3　修補奇度點 · Pair the odd vertices")
    code('model','''extra = [length["BC1"],length["BC2"],length["AB"]+length["AC"]]
closed = base + min(extra)
print(extra)
print(closed)''')
    md("proof", "閉合巡查的重走部分只有 B、C 為奇度。每個連通部分的奇度點數必為偶數，所以兩者必在同一部分。重走至少包含一條 B 到 C 的路。加最短的一條已使所有度數為偶數，且圖連通。",
       "Only B and C have odd degree among the repeated edges. Every component has an even number of odd vertices, so they lie together. Repeats must contain a B–C path. Adding a shortest such path gives a connected graph with even degrees.",
       "## 4　證明下界可達 · Attain the lower bound")
    code('check','''# A-B-C-B-C-A or A-B-C-B-A-C-A
steps = ["AB","BC1","BC2"] + (["BC1"] if link<=3 else ["AB","AC"]) + ["AC"]
assert set(steps) == set(length)
stop = "A"
for key in steps:
    u,v = key[:2]
    assert stop in (u,v)
    stop = v if stop == u else u
assert stop=="A"
print(sum(length[k] for k in steps))
assert sum(length[k] for k in steps) == closed''')
    md("example", "比較三種補法。link 等於 3 時有幾條同樣短的補路？路線方向相反應否分開計？",
       "Compare the three repairs. At link equal to 3 how many shortest repairs tie? Should reversing a route count separately?",
       "## 5　相同成本的不同走法 · Equal costs, different routes")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.barh(["BC1","BC2","Via A"],[base]*3,color=ink,label="Required")
ax.barh(["BC1","BC2","Via A"],extra,left=base,color=accent,label="Repeated")
ax.set(xlabel="Closed walk length",xlim=(0,base+8))
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "校園步道有更多奇度點。把經過的邊逐條核對，開放路線另記兩端。說明接送距離何時改變選擇。",
       "On the larger campus, check the edge sequence and record the two endpoints for an open route. Explain how transfers affect the choice.",
       "## 6　巡查計劃 · Inspection plan")
    code('trial-work','''def audit_walk(required_edges, itinerary):
    pass''')
    fit_report(md, code, "G5-8.1-J-01", "8.1", "交可核算的路線、重走距離下界及接送成本的敏感度比較。",
               "Provide auditable routes, a lower bound for repeats and sensitivity to transfer costs.")


def crossstop(md, code):
    md("intro", "兩條行人道連接 P–Q 和 R–S，在紙上交叉。另一條小徑連 Q–R。每走完一段計一步，其中各段長度不必相等。",
       "Paths P–Q and R–S cross on a map. A side path joins Q–R. Count one step per segment, regardless of length.")
    md("hook", "若 P 跟 S 在圖上很接近，能否抄近路？一條架空橋會改變答案嗎？",
       "If P and S look close on paper, can we take a shortcut? Would an overpass change the answer?",
       "## 1　先畫交叉位置 · Sketch the crossing")
    code('prediction','''my_guess = ""''')
    md("explore", "bridge 取 0 或 2 時兩條路分層，取 1 時交叉處有出口 X。取 2 時還要封閉 Q–R。先猜 P 到 S 最少走幾段。",
       "With bridge 0 or 2 the paths are on separate levels. With 1 a junction X connects them. At 2 also close Q–R. Predict the least number of segments from P to S.",
       "## 2　改變可達性 · Change connectivity")
    code('inputs','''bridge = 0
if bridge not in (0,1,2):
    raise ValueError("請用 0、1 或 2。Use 0, 1 or 2.")
edges = [["PQ","RS","QR"],["PX","XQ","RX","XS","QR"],["PQ","RS"]][bridge]
print(edges)''')
    md("theory", "把一步能到的站放在第一層，兩步才新到的放在第二層。集合 seen 儲存已到過的站，每次只擴展最新的一層。",
       "Put neighbours in layer one and new stops reached in two steps in layer two. Keep visited stops in the set seen. Expand only the latest layer.",
       "## 3　逐層搜尋 · Search by layers")
    code('model','''seen = {"P"}
layers = [seen.copy()]
while True:
    new = set()
    for edge in edges:
        if set(edge) & layers[-1]:
            new.update(edge)
    new -= seen
    if not new:
        break
    layers.append(new)
    seen.update(new)
distance = {k:i for i,group in enumerate(layers) for k in group}
print([sorted(x) for x in layers])
print(distance.get("S","unreachable"))''')
    md("proof", "從第 k 層多走一段最多抵達第 k+1 層。反過來，每個新站都跟上一層相鄰，所以真的有這麼短的路。若停止時 S 從未出現，它跟 P 分屬不同的連通部分。",
       "One step from layer k reaches at most layer k+1. Conversely each new stop has a neighbour in the preceding layer, giving a path of that length. If S never appears it is in a different component from P.",
       "## 4　驗證各層 · Verify the layers")
    code('check','''for u,v in edges:
    assert (u in seen)==(v in seen)
    if u in seen:
        assert abs(distance[u]-distance[v])<=1
print(len(seen))''')
    md("example", "站旁的數字是從 P 出發要走的最少段數，問號表示走不到。比較過街口與分層通道在圖上的差別。",
       "Labels give the fewest segments from P. A question mark means unreachable. Compare the junction and the overpass on this drawing.",
       "## 5　看站點標記 · Read the marked stops")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
xy = {"P":(0,2),"Q":(4,0),"R":(0,0),"S":(4,2),"X":(2,1)}
for u,v in edges:
    ax.plot(*zip(xy[u],xy[v]),color=ink,zorder=1)
for k in sorted(set("".join(edges))):
    x,y=xy[k]
    ax.scatter(x,y,s=125,color=accent,edgecolor=ink,zorder=2)
    ax.annotate(k+" "+str(distance.get(k,"?")),(x,y),xytext=(10,-15 if k in "RQ" else 6),textcoords="offset points",bbox=dict(facecolor="white",edgecolor="none",pad=.6))
ax.set(xlim=(-.4,4.8),ylim=(-.35,2.45),xlabel="East",ylabel="North")
plt.show()
plt.close(fig)''')
    md("exercise", "換成校車服務。列出每條線相鄰兩站，再對照網頁的線路開關。逐項區分相鄰、可達和轉線。",
       "Switch to the shuttle services. List consecutive stops and check them against the route toggles. Distinguish adjacency, reachability and a change of service.",
       "## 6　三條校車線 · Three shuttles")
    code('trial-work','''def neighbours(stops, services):
    pass''')
    fit_report(md, code, "G5-8.2-P-01", "8.2", "交一張可核查的圖和各小題記錄。寫明交叉點在現實中代表甚麼。",
               "Submit a checkable graph and records for each part. State what each crossing represents in practice.")


def handpairs(md, code):
    md("intro", "三間小店 X、Y、Z 的每次交易各由兩店記帳。X 和 Y 有若干筆交易，Y 和 Z 只有一筆。",
       "Shops X, Y and Z each log their side of a trade. X and Y trade several times or once. Y and Z trade once.")
    md("hook", "Y 認識的交易夥伴增加了嗎？帳簿的行數會怎樣變？",
       "Does Y gain new partners? How does the number of log entries change?",
       "## 1　認人還是數次數？ · Partners or trades?")
    code('prediction','''my_guess = ""''')
    md("explore", "repeat 控制 X 和 Y 交易的次數。先保留所有記錄，再把完全相同的一對店合併。",
       "Set repeat to the number of X–Y trades. Keep every record first, then collapse repeated pairs.",
       "## 2　由逐筆紀錄開始 · Start with individual trades")
    code('inputs','''repeat = 1
if repeat not in (1,2,3):
    raise ValueError("試 1、2 或 3。Try 1, 2 or 3.")
trades = ["XY"]*repeat+["YZ"]
print(trades)''')
    md("theory", "把每對伙伴排成字母次序，確保 XY 和 YX 算同一對。分別數每間店參與的交易和不同的交易夥伴。",
       "Sort each pair so XY and YX count as the same pair. For each shop count all trades and then distinct partners.",
       "## 3　選擇計數單位 · Choose the counting unit")
    code('model','''pairs = set("".join(sorted(t)) for t in trades)
def counts(rows):
    return [sum(shop in t for t in rows) for shop in "XYZ"]
transactions = counts(trades)
partners = counts(pairs)
print(transactions)
print(partners)''')
    md("proof", "每一筆交易都牽涉兩間不同的店，總記帳數等於交易筆數的兩倍。合併後同樣成立，但乘二前要改用不同配對的數目。",
       "Each trade involves two distinct shops, so total entries equal twice the number of trades. After collapsing repeats the same argument counts distinct pairs twice.",
       "## 4　每條邊的兩端 · Count both ends")
    code('check','''assert all(len(set(t))==2 for t in trades)
assert sum(transactions)==2*len(trades)
assert sum(partners)==2*len(pairs)
print(sum(transactions),sum(partners))''')
    md("example", "試加一筆重複交易。圖上哪些柱會改變？能否從總數判斷是哪兩間店增加了交易？",
       "Add a repeated trade. Which bars change? Can the total alone identify which two shops traded again?",
       "## 5　讀兩種度數 · Compare two degree counts")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.bar([i-.18 for i in range(3)],transactions,width=.36,color=ink,label="Trades")
ax.bar([i+.18 for i in range(3)],partners,width=.36,color=accent,edgecolor=ink,label="Partners")
ax.set_xticks(range(3),list("XYZ"))
ax.set(xlabel="Shop",ylabel="Count",yticks=range(6),ylim=(0,5))
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "回到交流會。先說明是否容許重複，再檢查每人的數目。用極端的數字測試偶數條件是否足夠。",
       "Return to the exchange event. Specify the repetition rule and check each person. Test whether an even total is enough with an extreme sequence.",
       "## 6　由記錄反推配對 · Recover pairs from counts")
    code('trial-work','''def check_pairs(records, proposed_pairs, allowed_repeats):
    pass''')
    fit_report(md, code, "G5-8.2-P-03", "8.2", "交兩種規則的配對表、逐人驗算和推翻錯誤判準的反例。",
               "Give pair lists under both rules, checks by person and a counterexample to an incorrect criterion.")


def bendcost(md, code):
    md("intro", "感應器在第 0、1、2 分鐘讀出 1、4、3 格。圖必須通過首尾，可選擇是否在中間讀數轉折。每畫一段付 fee 點，每一格誤差的平方另付一點。",
       "A sensor reads 1, 4 and 3 at minutes 0, 1 and 2. Pass through both endpoints. You may bend at the middle reading. Pay fee points per segment plus one point per unit of squared error.")
    md("hook", "把折線畫得完全貼合讀數，需要多付多少？先畫出兩種候選線。",
       "What extra fee would an exact fit cost? Sketch both options first.",
       "## 1　先猜轉折價值 · Predict the value of a bend")
    code('prediction','''my_guess = ""''')
    md("explore", "直線從 1 到 3，用兩分鐘。中途預測為兩端平均。試三種收費，看中途誤差有沒有隨之改變。",
       "The straight line rises from 1 to 3 over two minutes. Its midpoint is the mean. Try three fees. Does the middle error change?",
       "## 2　分開量度與定價 · Separate measurement and price")
    code('inputs','''fee = 3
if fee not in (3,4,8):
    raise ValueError("試 3、4 或 8。Try 3, 4 or 8.")
values = [1,4,3]
half = (values[0]+values[-1])/2
loss = (values[1]-half)**2
print(half,loss)''')
    md("theory", "直線付一次固定費和一個殘差平方。折線付兩次固定費，殘差為零。找出最低成本時保留所有平手情況。",
       "The straight fit pays one fee plus a squared residual. Two segments cost two fees and leave zero residual. Keep every tied minimum.",
       "## 3　比較總費用 · Compare total cost")
    code('model','''cost = {"straight":fee+loss,"bend":2*fee}
winners = [k for k in cost if cost[k]==min(cost.values())]
print(list(cost.values()))
print(winners)''')
    md("proof", "折線費用減去直線費用等於固定費減去省下的誤差費。兩者相等時就有兩個最省方案。把 fee 另改成 4 驗證平手。",
       "Subtracting straight cost from bent cost leaves the fee less the saved error charge. Equal charges give a tie. Check fee 4 separately here.",
       "## 4　找出臨界值 · Find the break-even point")
    code('check','''assert cost["bend"]-cost["straight"] == fee-loss
assert 4+loss == 2*4
print(fee-loss)''')
    md("example", "中間虛線的長度是殘差。計費時要取平方，收費愈高，愈要留意每次新增一段能省多少。",
       "The dashed vertical shows the residual. Square it to get the penalty. As fees rise, compare that saving with each extra segment.",
       "## 5　圖上量出代價 · Read the penalty from the graph")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.plot([0,2],[1,3],color=ink,label=f"Straight cost {fee+loss:g}")
ax.plot([0,1,2],values,"o-",color=accent,markeredgecolor=ink,label=f"Split cost {2*fee:g}")
ax.plot([1,1],[half,4],"--",color="0.3",label="Residual")
ax.set(xlabel="Time (min)",ylabel="Reading",xticks=[0,1,2],ylim=(0,5))
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "換回模型車。用紀錄編號表示轉折，逐段只算兩端之間的點。若時間間距不相等，預測仍是兩端平均嗎？",
       "Return to the model car. Index the bends and count interior observations once per segment. For unequal time gaps, is prediction still the mean of the two ends?",
       "## 6　選擇轉折 · Select bends")
    code('trial-work','''def segment_cost(records, left, right, fee):
    pass''')
    fit_report(md, code, "G5-8.3-P-06", "8.3", "交所有候選費用表、最省分段函數及兩個基準。",
               "Submit the full cost table, the cheapest piecewise function and both baselines.")


def gridmargins(md, code):
    md("intro", "兩組同學分擔早、午、晚三次當值。第一組負責兩次，第二組一次。每組每節最多一席，一節可以有兩組同場。",
       "Two groups cover morning, noon and evening. Group A takes two slots and B one. Each group takes at most one place per slot. Both may serve together.")
    md("hook", "若早上要兩組人，另外兩節還能各有一組嗎？先比較需要的總席數。",
       "If the morning takes two groups, can each other slot still have one? First compare totals.",
       "## 1　檢查總額 · Check totals")
    code('prediction','''my_guess = ""''')
    md("explore", "早上、午間、晚間分別需要 quota、1、2 減 quota 組。保留 quota 等於 3 這個故意放入的錯誤，觀察總數檢查會否發現它。",
       "Require quota, 1 and 2 minus quota groups. Keep the deliberate error at quota 3. Will a totals check catch it?",
       "## 2　建立欄限制 · Set column requirements")
    code('inputs','''quota = 1
if quota not in (1,2,3):
    raise ValueError("選 1、2 或 3。Choose 1, 2 or 3.")
rows = [2,1]
cols = [quota,1,2-quota]
print(sum(rows),sum(cols),all(0<=c<=2 for c in cols))''')
    md("theory", "每行用三個 0 或 1 表示。先留下行和正確的安排，再把兩行逐欄相加。試用 print 查看第一行有哪些候選。",
       "Encode a row with three bits. Keep candidates with correct row sums. Add two rows column by column. Print the first row candidates if needed.",
       "## 3　先行後列 · Rows then columns")
    code('model','''from itertools import product
bits = list(product([0,1],repeat=3))
options = [[b for b in bits if sum(b)==r] for r in rows]
tables = []
for a,b in product(*options):
    if [x+y for x,y in zip(a,b)]==cols:
        tables.append((a,b))
print(len(tables))''')
    md("proof", "每格都在一行和一列各計一次，所以兩邊總數相等。但每欄只得兩格，欄和必在 0 到 2。用另一種方法核查所有六格。",
       "Every cell is counted once by row and once by column, so totals agree. A column has only two cells, forcing a sum between 0 and 2. Check all six cells independently.",
       "## 4　由格數得上限 · Bound the sums by size")
    code('check','''direct = 0
for z in product([0,1],repeat=6):
    if [sum(z[:3]),sum(z[3:])]==rows and [sum(z[j::3]) for j in range(3)]==cols:
        direct += 1
assert direct==len(tables)
print(direct)''')
    md("example", "陰影帶顯示各欄的容許範圍。即使每欄都在帶內，仍要填出實際安排才有可行證據。",
       "The band shows the allowed column range. Even inside the band, produce an actual schedule to establish feasibility.",
       "## 5　指出錯在哪裏 · Identify the obstruction")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.axhspan(0,2,color=accent,alpha=.45,label="Allowed range")
ax.scatter(["Morning","Noon","Evening"],cols,s=85,color=ink,label="Required")
ax.set(ylabel="Groups",yticks=range(-1,4),ylim=(-1.5,3.5))
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "換回班刊投稿。保留作者組別標籤，調換兩行後重算行和、列和，判斷是否得到另一張表。",
       "Return to the magazine. Preserve team labels. Swap two rows, compute both margins again and decide whether the table changed.",
       "## 6　保留標籤 · Keep the labels")
    code('trial-work','''def inspect_margins(table, rows, cols):
    pass''')
    fit_report(md, code, "G5-8.3-P-12", "8.3", "交可行表或不可行證明，另交核查程式和換行的結論。",
               "Submit a feasible table or obstruction, a checker and your conclusion on swapping rows.")


def walktime(md, code):
    md("intro", "快遞員從 P 出發。雙向路 PQ、PR、QR、QS、RS 分別需 2、6、detour、7、2 分鐘。所有車程固定且非負。",
       "A courier starts at P. Two-way roads PQ, PR, QR, QS and RS take 2, 6, detour, 7 and 2 minutes. Travel times are fixed and nonnegative.")
    md("hook", "剛從 P 出發，直達 R 要 6 分鐘。先去 Q 再去 R 有沒有可能更快？",
       "The direct time from P to R is 6 minutes. Could a route through Q beat that?",
       "## 1　直達或繞路 · Direct or via Q")
    code('prediction','''my_guess = ""''')
    md("explore", "改動 QR 的時間。先只看通往 R 的兩個候選，再用完整圖求解。",
       "Change the time on QR. Compare two ways to R before solving the full network.",
       "## 2　試三種時間 · Try three travel times")
    code('inputs','''detour = 1
if detour not in (1,4,7):
    raise ValueError("試 1、4 或 7。Try 1, 4 or 7.")
roads = {"PQ":2,"PR":6,"QR":detour,"QS":7,"RS":2}
print(roads["PR"],roads["PQ"]+roads["QR"])''')
    md("theory", "Dijkstra 法每輪選暫定時間最小的未定站，平手按字母排序。只在路程嚴格縮短時更改前一站。字典 best 記錄由起點到各站的最短已知時間。",
       "Dijkstra’s algorithm settles the unvisited stop with the smallest tentative time, using alphabetical ties. Change its predecessor only for a strict improvement. The dictionary best stores the shortest known times from the start.",
       "## 3　逐站定案 · Settle one stop at a time")
    code('model','''best = dict.fromkeys("PQRS",float("inf"))
best["P"] = 0
previous = {}
order = []
while len(order)<4:
    u = min((k for k in best if k not in order),key=lambda k:(best[k],k))
    order.append(u)
    for pair,t in roads.items():
        if u not in pair:
            continue
        v = pair.replace(u,"")
        if best[u]+t < best[v]:
            best[v] = best[u]+t
            previous[v] = u
print(order)
print(list(best.values()))
print(previous["R"])''')
    md("proof", "每條路兩端的時間差都不超過該段車程。沿任何 P 到 S 的路把這些不等式相加，得到到達 S 的時間下界。由前一站倒推的路若剛好達到下界，便證明最短。",
       "Across each road the difference in labels cannot exceed its travel time. Summing along any route from P to S bounds the journey below. A path traced through predecessors that attains the bound certifies optimality.",
       "## 4　核對下界和路線 · Check a bound and a route")
    code('check','''assert all(abs(best[u]-best[v])<=t for (u,v),t in roads.items())
route = "S"
while route[0]!="P":
    route = previous[route[0]]+route
total = sum(roads["".join(sorted([u,v]))] for u,v in zip(route,route[1:]))
assert total == best["S"]
print(route,total)''')
    md("example", "依確認次序畫出時間。QR 用 4 分鐘時，R 的時間有兩個來源，為何保留 P？",
       "Plot settled times in order. With a four-minute QR, two routes to R tie. Why retain P?",
       "## 5　處理平手 · Resolve a tie")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.plot(order,[best[u] for u in order],"-o",color=ink,markerfacecolor=accent,markersize=9,label="Settled time")
ax.scatter(["R"],[roads["PQ"]+detour],s=160,facecolors="none",edgecolors="0.25",marker="s",label="R via Q",zorder=5)
ax.set(xlabel="Settled stop in order",ylabel="Time from P (min)",ylim=(-.5,10))
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "換到校門送證圖。記錄每次確認的站和當時的時間。封路時兩方向都要刪去，再由頭求解。",
       "Use the library network. Record each settled stop with its time. Remove a closed road in both directions and solve again.",
       "## 6　封路後重算 · Recompute after closure")
    code('trial-work','''def shortest_times(edges, start):
    pass''')
    fit_report(md, code, "G5-8.4-P-01", "8.4", "交兩份定案表、由終點倒推的路線和路程下界驗算。",
               "Submit two settlement logs, routes traced from the end and independent lower-bound checks.")


def coverweight(md, code):
    md("intro", "公園有三條步道，分別連接中心 H 和三個出口 X、Y、Z。每條步道最少有一端放方向牌。中心一塊收 price 點，每個出口一塊收 1 點。",
       "Three park paths connect hub H to exits X, Y and Z. Cover each path with a sign at one or both ends. A sign costs price credits at H and one at each exit.")
    md("hook", "用一塊牌就可以覆蓋所有路。這個方案會否比用三塊牌更貴？",
       "One sign can cover every path. Could that cost more than three signs?",
       "## 1　分清目標 · Identify the objective")
    code('prediction','''my_guess = ""''')
    md("explore", "試不同的中心價格，先預測哪個位置最合算。把每一條路寫成兩個端點。",
       "Try different hub prices. Predict the best locations. Represent each path by its endpoints.",
       "## 2　給每點定價 · Set vertex costs")
    code('inputs','''price = 6
if price not in (2,4,6):
    raise ValueError("試 2、4 或 6。Try 2, 4 or 6.")
cost = {"H":price,"X":1,"Y":1,"Z":1}
edges = ["HX","HY","HZ"]
print(price,sum(cost[k] for k in "XYZ"))''')
    md("theory", "用四個 0 或 1 控制放牌位置。集合與每條路的端點至少共有一點，才算覆蓋。先檢查可行性，然後用總收費比較。",
       "Four bits control sign placement. The chosen set must intersect the endpoints of every path. Check feasibility before comparing total costs.",
       "## 3　逐一檢查覆蓋 · Check every path")
    code('model','''from itertools import product
plans = {}
for bits in product([0,1],repeat=4):
    selected = "".join(k for k,b in zip(cost,bits) if b)
    if all(set(selected)&set(edge) for edge in edges):
        plans[selected] = sum(cost[k] for k in selected)
best = min(plans.values())
print(len(plans))
print([k for k in plans if plans[k]==best])''')
    md("proof", "若選中心，花費最少是中心價。若不選，三個出口全都要放牌。兩種下界都可單獨達到，所以兩者之小就是最優值。",
       "If H is selected, pay at least its price. Without H all exits need signs. Each bound is attainable in its case, so their minimum is optimal.",
       "## 4　分兩類證明 · Prove by cases")
    code('check','''assert best==min(price,3)
print(best)''')
    md("example", "相同牌數的方案可能有不同開支。試找出成本相同但位置不同的方案。",
       "Layouts with the same count can cost different amounts. Find layouts that tie in cost despite different locations.",
       "## 5　比較可行方案 · Compare feasible layouts")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.bar(range(len(plans)),list(plans.values()),color=[ink if v==best else accent for v in plans.values()])
ax.set_xticks(range(len(plans)),list(plans),rotation=30)
ax.set(xlabel="Selected vertices",ylabel="Cost (credits)")
ax.set_ylim(0,max(plans.values())+1)
plt.show()
plt.close(fig)''')
    md("exercise", "換到展覽場地。先照原編號計分，保留零價格的櫃台。若加一塊牌不增加費用，應怎樣報告平手？",
       "Switch to the exhibition. Keep the original numbering and include zero-price counters. If another sign costs nothing, how will you report ties?",
       "## 6　檢查零價格 · Check zero prices")
    code('trial-work','''def feasible_covers(edges, weights):
    pass''')
    fit_report(md, code, "G5-8.5-P-02", "8.5", "分開交代最低成本、達到它的放牌位置和所有限制式。",
               "Report the minimum cost, placement choices attaining it and all constraints separately.")


def dispatchflow(md, code):
    md("intro", "沿用 9.4 投影的模擬速遞網絡。A 出發，F 收貨。每天 AB、AC 分別最多 4、5 箱，BD、BE、CD、CE 分別 4、1、3、4 箱，DF、EF 分別 5、4 箱。只有沿箭頭走的四條路，中途不能存貨。",
       "Use the simulated delivery network from projection 9.4. Ship from A to F. Daily quotas in crates are 4 and 5 on AB and AC, 4, 1, 3 and 4 on BD, BE, CD and CE, and 5 and 4 on DF and EF. Use the four forward routes with no storage.")
    md("hook", "先在投影試走 ACDF、ACEF、ABEF、ABDF，每次按「盡量運」。記錄送達量。還有哪一段閒置卻用不上？",
       "In the projection, try ACDF, ACEF, ABEF and ABDF in that order, using Fill each time. Record deliveries. Which unused capacity cannot be exploited?",
       "## 1　先做投影實驗 · Run the projection first")
    code('prediction','''my_guess = ""''')
    md("explore", "只調低通往 F 的 DF 額度，其他路不變。入 F 與出 A 分別給出上界。先預測容量損失能否由另一路彌補。",
       "Reduce only DF. The edges entering F and leaving A give upper bounds. Predict whether another route could absorb the loss.",
       "## 2　找兩道切割 · Find two cuts")
    code('inputs','''trunk = 5
if trunk not in (5,4,3):
    raise ValueError("試 5、4 或 3。Try 5, 4 or 3.")
limits = dict(AB=4,AC=5,BD=4,BE=1,CD=3,CE=4,DF=trunk,EF=4)
bound = min(limits["AB"]+limits["AC"],limits["DF"]+limits["EF"])
print(bound)''')
    md("theory", "四個整數依次表示 ABDF、ABEF、ACDF、ACEF 的箱數。每條路都經過一段中層通道，因此可用該段額度限制枚舉範圍。再淘汰共用出入口時超額的計劃。",
       "Four integers give crates on ABDF, ABEF, ACDF and ACEF in order. Each uses one middle lane. Its quota bounds the search. Exclude combinations exceeding a shared entry or exit quota.",
       "## 3　枚舉整箱方案 · Enumerate whole-crate plans")
    code('model','''from itertools import product
ranges = [range(limits[k]+1) for k in ("BD","BE","CD","CE")]
plans = []
for a,b,c,d in product(*ranges):
    if a+b<=4 and c+d<=5 and a+c<=trunk and b+d<=4:
        plans.append((a,b,c,d))
best = max(map(sum,plans))
winners = [p for p in plans if sum(p)==best]
print(len(plans),best,len(winners))
print(winners[0])''')
    md("proof", "每箱必經 A 的出口和 F 的入口。若整箱方案已達較小的上界，即使容許分箱也不能做得更好。沿每條路重新加總用量，獨立核對。",
       "Every crate crosses the exits of A and the entrances of F. If a whole-crate plan attains the smaller bound, even fractional flow cannot improve it. Sum usage along each route as an independent check.",
       "## 4　由可行到最優 · Certify optimality")
    code('check','''routes = ["ABDF","ABEF","ACDF","ACEF"]
usage = {k:sum(n for n,r in zip(winners[0],routes) if k in r) for k in limits}
assert all(usage[k]<=limits[k] for k in limits)
assert best==bound==usage["DF"]+usage["EF"]
print(best)''')
    md("example", "深色代表一個最優方案的使用量。找出仍有餘額的路，再解釋為何多一箱也送不到。留意投影顯示餘額，這張圖顯示用量。",
       "Dark bars show one optimal allocation. Find roads with spare capacity and explain why another crate is impossible. The projection shows remaining quota and the chart shows usage.",
       "## 5　核對容量及用量 · Check quotas and use")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.bar(list(limits),list(limits.values()),width=.8,color=accent,label="Quota")
ax.bar(list(usage),list(usage.values()),width=.45,color=ink,label="Used")
ax.set(xlabel="Directed lane",ylabel="Crates per day",ylim=(0,6))
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "轉到展板網絡。按每條箭頭設流率變量，不能假定只有四條路或只限整數。反轉一條邊時重寫兩端的守恆式。",
       "Move to the exhibit network. Assign a flow rate to each arrow. Do not assume four routes or integer rates. Reversing one edge changes the balance equations at its two ends.",
       "## 6　改用邊變量 · Use edge variables")
    code('trial-work','''def check_flow(edges, flow, source, sink):
    pass''')
    fit_report(md, code, "G5-8.5-P-04", "8.5", "交兩個方向設定的線性規劃、逐站驗算及達到同一數值的流與切割。",
               "For each orientation give a linear programme, node checks and matching flow and cut values.")


def queueweights(md, code):
    md("intro", "圖書館試行自助借書。三人等 1 分鐘，一人等 4 分鐘，另有幾人等 7 分鐘。閉館後從當天借書的人當中等機會抽一人。",
       "A library is testing self-service checkout. Three people wait one minute, one waits four minutes and a few wait seven minutes. Select one borrower uniformly from the day’s list.")
    md("hook", "如果每種等候時間只寫一次，抽到長時間等候者的機會會否改變？",
       "If each distinct time is recorded only once, does the chance of selecting a long wait change?",
       "## 1　先揀抽樣單位 · Choose the sampling unit")
    code('prediction','''my_guess = ""''')
    md("explore", "slow 是等七分鐘的人數。以 2、1、5 分別試一次。zip 讓每個時間和對應的人數成對出現。",
       "Set slow, the number waiting seven minutes, to 2, 1 and 5. The zip function pairs each wait with its count.",
       "## 2　把點算表展開 · Expand a frequency table")
    code('inputs','''slow = 2
if slow not in (2,1,5):
    raise ValueError("請用 2、1 或 5。Use 2, 1 or 5.")
times = [1,4,7]
counts = [3,1,slow]
records = []
for minute, count in zip(times,counts):
    records.extend([minute]*count)
print(records)''')
    md("theory", "一人一票時，時間 t 的權重是該組人數除以總人數。先用整數加出總等候分鐘，再除以人數，可減少中途四捨五入。",
       "With one vote per person, the weight of time t is its count divided by the total. Add person-minutes as integers before dividing to avoid early rounding.",
       "## 3　由總時間到平均 · From total time to mean")
    code('model','''minutes = sum(t*n for t,n in zip(times,counts))
size = sum(counts)
weighted = minutes/size
unweighted = sum(times)/len(times)
print(minutes,size)
print(weighted,unweighted)''')
    md("proof", "每個時間在完整名單中出現 n 次，逐人相加就是把該時間乘以 n。兩種算法的分母也都是人數。",
       "Each wait occurs n times in the expanded list, contributing n times that wait. Both methods divide by the number of borrowers.",
       "## 4　以完整名單核對 · Check with individual records")
    code('check','''assert len(records)==size and sum(records)==minutes
assert sum(records)/len(records)==weighted
print(sum(records),len(records))''')
    md("example", "柱高表示抽中該時間的機會。虛線是把三種時間當作等可能的分布。比較左右兩柱，預測正確平均數比 4 大還是小。",
       "Bars show the probability of each wait. The dashed line treats the three waits as equally likely. Compare the outer bars to predict whether the true mean is above or below 4.",
       "## 5　由圖估方向 · Predict the direction from the chart")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.bar(times,[n/size for n in counts],width=1.7,color=ink,label="Sample people")
ax.axhline(1/3,color=accent,ls="--",lw=2,label="Sample times")
ax.set(xlabel="Waiting time (min)",ylabel="Probability",xticks=times,ylim=(0,.7))
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "回到工具借用處。先檢查點算表人數，再比較按人和按不同時間抽樣。重複一個時間會令哪個估計改變？",
       "Return to the tool counter. Check the counts before comparing sampling people with sampling distinct times. Which estimate responds to another copy of a wait?",
       "## 6　獨立處理四組資料 · Four groups on your own")
    code('trial-work','''def compare_waits(times, counts):
    pass''')
    fit_report(md, code, "G5-9.1-P-02", "9.1", "提交兩個有單位的平均數、逐人核對及抽樣單位的解釋。",
               "Submit both means with units, a borrower-level check and an explanation of the sampling unit.")


def copyload(md, code):
    md("intro", "四十位同學每天借用影印機 0、1、2 次的機會分別為 25%、50%、25%。每部機每天能處理 25 次，其中早會前最多 10 次。所有數值是模擬設定。",
       "Each of 40 students uses a copier 0, 1 or 2 times per day with probabilities 25%, 50% and 25%. One machine handles 25 jobs a day, of which at most 10 are before assembly. Inputs are simulated.")
    md("hook", "只看全日需求安排機器，會遺漏哪一個時段的限制？",
       "Which constraint might a plan based on daily use miss?",
       "## 1　一日兩個時段 · Two time windows")
    code('prediction','''my_guess = ""''')
    md("explore", "share 是早會前的預期份額，以百分數記。只改這個份額，保持全日預期總量不變。",
       "Use share for the expected percentage before assembly. Vary it while keeping the expected daily load fixed.",
       "## 2　由每人到全校 · From one student to the school")
    code('inputs','''share = 50
if share not in (50,20,80):
    raise ValueError("試 50、20 或 80。Try 50, 20 or 80.")
per_person = 0*.25+1*.5+2*.25
daily = 40*per_person
early = daily*share/100
print(per_person,daily,early)''')
    md("theory", "容量是一個上限。把預期次數除以每部容量再向上取整，得出各時段需要的最少整數部數。同一批機器在兩個限制下都要夠用。",
       "Capacity is an upper bound. Divide expected jobs by per-machine capacity and round up for each constraint. The same machines must meet both limits.",
       "## 3　從負荷推算部數 · Convert loads to machine counts")
    code('model','''from math import ceil
all_day = ceil(daily/25)
before = ceil(early/10)
machines = max(all_day,before)
print(all_day,before,machines)''')
    md("proof", "用少一部測試。如果兩個上限仍然都滿足，就未找到最小值。這個模型只按期望規劃，不能保證任何一天都沒有排隊。",
       "Test one fewer machine. If both constraints still hold, the proposed number is not minimal. Planning for expected demand cannot guarantee a queue-free day.",
       "## 4　少一部會怎樣？ · Test one fewer")
    code('check','''def enough(n):
    return 25*n>=daily and 10*n>=early
assert enough(machines) and not enough(machines-1)
print([n for n in range(6) if enough(n)])''')
    md("example", "圖中每條柱以部為單位，虛線是共同採用的整數部數。哪個限制會隨 share 改變？",
       "Bars measure required capacity in machine units. The dashed line is the integer fleet. Which constraint changes with share?",
       "## 5　比較同一單位 · Compare in common units")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.bar(["Whole day","Early"],[daily/25,early/10],color=[ink,accent])
ax.axhline(machines,ls="--",color="0.22",label="Fleet")
ax.set(ylabel="Machine equivalents",ylim=(0,4.5))
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "為取票機設計兩層容量檢查。另造一個日均次數相同、實際高峰不同的到達模式。說明何時需要額外數據。",
       "Build both capacity checks for ticket machines. Design another arrival pattern with the same daily mean but a different peak. Explain when more data are needed.",
       "## 6　轉到取票機 · Apply to ticket machines")
    code('trial-work','''def size_fleet(probabilities, daily_limit, early_limit, students, share):
    pass''')
    fit_report(md, code, "G5-9.1-P-03", "9.1", "提交期望、兩項容量比較、整數部數和高峰風險說明。",
               "Report expected loads, two capacity comparisons, an integer fleet and peak-load risk.")


def twospins(md, code):
    md("intro", "兩個獨立公平轉盤各有 1、2、3 三格。總和等於指定目標得 4 點，其餘情況失 1 點。",
       "Two independent fair spinners each show 1, 2 or 3. A specified total earns 4 points. Any other total loses one.")
    md("hook", "總和 2 和 4 都只佔一個數字。它們出現的機會一樣嗎？",
       "Both 2 and 4 are single totals. Are they equally likely?",
       "## 1　同一總和有多少來路？ · Count paths to a total")
    code('prediction','''my_guess = ""''')
    md("explore", "用兩層 for 語句逐對列出結果。交換兩個不同數字，會得到另一個有序結果。",
       "Use nested loops for ordered outcomes. Swapping two distinct numbers gives another outcome.",
       "## 2　保留轉盤次序 · Keep the order")
    code('inputs','''target = 4
if target not in (4,3,2):
    raise ValueError("試 4、3 或 2。Try 4, 3 or 2.")
outcomes = [(a,b) for a in (1,2,3) for b in (1,2,3)]
wins = [pair for pair in outcomes if sum(pair)==target]
print(wins)''')
    md("theory", "九個等可能的有序對中有 w 個達標，平均得分為 $[4w-(9-w)]/9$。若目標是公平，贏一局要補回多少局的損失？",
       "Among nine equally likely pairs, w win. The mean is $[4w-(9-w)]/9$. For fairness, how many losses must each win cover?",
       "## 3　由頻數到期望 · From counts to expectation")
    code('model','''from fractions import Fraction
w = len(wins)
p = Fraction(w,9)
score = 4*p-(1-p)
fair = (1-p)/p
print(p,score,fair)''')
    md("proof", "把每個有序對的得分換成公平獎金或負一，總和應剛好是零。分數運算可避免用小數猜是否平手。",
       "Substitute the fair prize or minus one for each pair. The total must be zero. Fractions avoid rounding at a tie.",
       "## 4　逐格核對公平 · Check each outcome")
    code('check','''net = [fair if a+b==target else -1 for a,b in outcomes]
assert sum(net)==0
print(sum(net))''')
    md("example", "每個格子的數字是總和。方格表示達標，圓點表示未達標。觀察不同斜線包含的格數。",
       "Each cell shows its total. Square markers hit the target and circles miss. Compare the lengths of the diagonals.",
       "## 5　數斜線上的格子 · Count along a diagonal")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
for a,b in outcomes:
    hit = a+b==target
    ax.scatter(a,b,marker="s" if hit else "o",s=850,color=ink if hit else accent)
    ax.text(a,b,str(a+b),ha="center",va="center",color="white",weight="bold")
ax.set(xlabel="First spinner",ylabel="Second spinner",xticks=[1,2,3],yticks=[1,2,3],xlim=(.55,3.45),ylim=(.55,3.45))
ax.set_aspect("auto")
ax.set_title(f"Target {target}    |    {w} of 9 ordered pairs",loc="left")
plt.show()
plt.close(fig)''')
    md("exercise", "改回紅藍骰，保留顏色次序。兩個不同目標的達標集合會否重疊？改變獎金後另用逐局得分驗算。",
       "Return to the red and blue dice. Keep colour order. Can the two distinct target totals overlap? Recheck the revised prize outcome by outcome.",
       "## 6　由三格到六面 · From three sectors to six faces")
    code('trial-work','''def game_score(targets, prize, loss):
    pass''')
    fit_report(md, code, "G5-9.1-P-08", "9.1", "交有序對、概率、原期望與公平獎金的算式。",
               "Submit ordered pairs, probability, original expectation and the fair-prize calculation.")


def fairvenue(md, code):
    md("intro", "重做課堂義賣示範。露天在晴天賺 100 元，雨天蝕 50 元。室內必賺 40 元。先假設能承擔虧損，決定在看見天氣之前作出。",
       "Revisit the classroom fair. Outside earns 100 dollars if dry and loses 50 in rain. Indoors always earns 40 dollars. Assume losses are affordable and book before seeing the weather.")
    md("hook", "如果有一個永遠準確的天氣預報，哪些日子會改變原來的場地決定？",
       "If a perfectly accurate forecast were available, on which days would you switch venues?",
       "## 1　先訂場或先看天氣 · Book first or observe first")
    code('prediction','''my_guess = ""''')
    md("explore", "把 100 天當作模擬參照。wet 是雨天日數，代入 30、40、70。先在網頁「場地」頁預測哪個場地會勝出。",
       "Use 100 simulated days. Set wet to 30, 40 or 70 rainy days. First predict the choice on the Venue tab.",
       "## 2　把概率換成日數 · Convert probabilities to counts")
    code('inputs','''wet = 30
if wet not in (30,40,70):
    raise ValueError("試 30、40 或 70。Try 30, 40 or 70.")
dry = 100-wet
outside = (dry*100-wet*50)/100
inside = 40
print(outside,inside)''')
    md("theory", "先訂場就比較兩個平均收益。預先知道天氣，就每種天氣各自選較佳的場地，再取平均。兩者之差是完美資訊的價值。",
       "If booking first, compare averages. With advance knowledge choose a venue in each weather state before averaging. The difference is the value of perfect information.",
       "## 3　沿決策樹倒推 · Work backward through the tree")
    code('model','''early = max(outside,inside)
informed = (dry*max(100,40)+wet*max(-50,40))/100
print(early,informed,informed-early)''')
    md("proof", "若總是揀露天，每個雨天相對最佳場地少 90 元。若總是揀室內，每個晴天少 60 元。完美資訊可消除的期望後悔，等於兩者中較小的一個。",
       "Always choosing outside loses 90 dollars relative to the best rainy-day venue. Always choosing indoors gives up 60 dollars on each dry day. Perfect information removes the smaller of these two expected regrets.",
       "## 4　用後悔值驗算 · Check with regret")
    code('check','''loss = min(wet*90,dry*60)/100
assert loss==informed-early
print(loss)''')
    md("example", "圓點是先訂場的每日平均，方點是事前知道天氣時的平均。比較圖中的垂直距離與預報費。課堂的「預報」頁提供不完美訊號，價值不應超過這段距離。",
       "The circle shows booking early. The square shows perfect information. Compare their vertical gap with the forecast fee. The imperfect signal on the Forecast tab cannot be worth more than this gap.",
       "## 5　估算資訊的上限 · Bound the value of information")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
xs = list(range(101))
ax.plot(xs,[max(100-1.5*x,40) for x in xs],color=ink,label="Book first")
ax.plot(xs,[100-.6*x for x in xs],ls="--",color=accent,label="Perfect forecast")
ax.plot([wet,wet],[early,informed],color="0.3")
ax.scatter(wet,early,color=ink,s=65,zorder=4)
ax.scatter(wet,informed,color=accent,marker="s",s=65,zorder=4)
ax.set(xlabel="Rain probability (%)",ylabel="Expected daily gain ($)",ylim=(30,105))
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "換回拍照攤位。室內收入也可能受天氣影響。分開畫出決策在天氣之前及之後的兩棵樹。",
       "Return to the photo booth. Indoor earnings may also depend on weather. Draw separate trees for choosing before and after seeing it.",
       "## 6　改變先後次序 · Change the order")
    code('trial-work','''def compare_order(payoffs, probabilities):
    pass''')
    fit_report(md, code, "G5-9.2-P-01", "9.2", "交兩棵標明先後的樹、每條路的概率與淨收益，另報最高可接受預報費。",
               "Give both trees with their order, path probabilities, net returns and the highest acceptable forecast fee.")


def freshstock(md, code):
    md("intro", "義賣可預備 0、1 或 2 套貼紙。每天需求是 0、1、2 套的概率依次為 1/5、2/5、2/5。每套成本 4 點，售價 7 點。未售的當日回收，沒有缺貨罰款。",
       "Prepare zero, one or two sticker packs. Demand probabilities are 1/5, 2/5 and 2/5 respectively. A pack costs 4 and sells for 7 points. Salvage leftovers on the day. There is no shortage penalty.")
    md("hook", "第二套若賣不出，能回收多少會影響你是否預備它嗎？",
       "Would the amount recovered on an unsold second pack affect preparing it?",
       "## 1　先問最後一套 · Focus on the last pack")
    code('prediction','''my_guess = ""''')
    md("explore", "用五個等權重的情境代表需求。改 salvage 為 1、2 和 3。sold 是成交量，left 是剩餘量。",
       "Use five equally weighted demand scenarios. Try 1, 2 and 3 for salvage. The variables sold and left record sales and leftovers.",
       "## 2　列出情境 · List scenarios")
    code('inputs','''salvage = 1
if salvage not in (1,2,3):
    raise ValueError("試 1、2 或 3。Try 1, 2 or 3.")
demand = [0,1,1,2,2]
def gain(q,d):
    sold = min(q,d)
    left = q-sold
    return 7*sold+salvage*left-4*q
print([gain(2,d) for d in demand])''')
    md("theory", "先決定備貨量，才看到需求。把每個備貨量的五個分支加起來。五個情境權重相同，選總和最大者等同選平均值最大者。保留所有並列最佳的數量。",
       "Stock is chosen before observing demand. Sum the five branches per quantity. Their common weight means total and average rank plans identically. Retain all ties.",
       "## 3　由末端倒推 · Roll up the branches")
    code('model','''totals = [sum(gain(q,d) for d in demand) for q in range(3)]
best = [q for q in range(3) if totals[q]==max(totals)]
print(totals)
print(best)''')
    md("proof", "第二套在五個情境中兩次售出、三次回收，五次都要付成本。這筆增量應等於兩個相鄰總收益之差。",
       "The second pack sells twice and is salvaged three times. Pay its cost in all five scenarios. The increment must match the difference of adjacent totals.",
       "## 4　逐套計增益 · Check the increment")
    code('check','''increment = 2*7+3*salvage-5*4
assert increment == totals[2]-totals[1]
print(increment)''')
    md("example", "深色柱表示最佳備貨量。若有兩條同高的最高柱，如何用儲物空間作第二個準則？",
       "Dark bars show optimal stock. When two bars tie for the highest mean, how could storage space break the tie?",
       "## 5　比較平均淨收益 · Compare mean net gains")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.bar(range(3),[t/5 for t in totals],color=[ink if q in best else accent for q in range(3)])
ax.set(xlabel="Packs prepared",ylabel="Mean net gain (points)",xticks=[0,1,2],ylim=(0,3.2))
plt.show()
plt.close(fig)''')
    md("exercise", "改為每日點心，為每一種需求和備貨量建立對照表。概率不同時，用原有概率逐格加權。",
       "Switch to daily snacks. Tabulate every demand and stock combination. Weight each cell by the stated probability when scenarios differ in likelihood.",
       "## 6　四種需求 · Four demand levels")
    code('trial-work','''def expected_gain(stock, demand_probabilities, price, cost, salvage):
    pass''')
    fit_report(md, code, "G5-9.2-P-06", "9.2", "交完整分支表、所有最佳備貨量及最後一盒的增量檢查。",
               "Submit the branch table, every optimal quantity and an incremental check on the last box.")


def coherence(md, code):
    md("intro", "社團估計每 100 場活動有 50 場滿座。問卷有正面及負面兩類。正面之中 80% 滿座，負面之中 20% 滿座。問卷只量度意向，不會改變參與。",
       "A club expects 50 full houses per 100 events. Surveys yield favourable or unfavourable signals. The full-house rates in these groups are 80% and 20%. Asking does not change attendance.")
    md("hook", "如果七成問卷都正面，還可以維持原來一半滿座的估計嗎？",
       "If seven out of ten surveys are favourable, can half the events still sell out?",
       "## 1　先檢查分支 · Audit the branches")
    code('prediction','''my_guess = ""''')
    md("explore", "把 signal 改為 30、50、70，代表一百場之中有多少次正面。先把兩個組別的滿座場數逐項算出。",
       "Set signal to 30, 50 or 70 favourable reports out of 100. Calculate full houses separately within the two groups.",
       "## 2　在每組之內計算 · Count within groups")
    code('inputs','''signal = 30
if signal not in (30,50,70):
    raise ValueError("試 30、50 或 70。Try 30, 50 or 70.")
yes_full = signal*80/100
no_full = (100-signal)*20/100
assert yes_full.is_integer() and no_full.is_integer()
yes_full,no_full = int(yes_full),int(no_full)
print(yes_full,no_full)''')
    md("theory", "每一場只會落入其中一組。要令無問卷時的滿座率與兩個分支相容，兩組滿座場數相加應等於 50。",
       "Every event belongs to one group. Consistency with the original rate requires the full-house counts in both groups to add to 50.",
       "## 3　全概率公式 · Total probability")
    code('model','''total = yes_full+no_full
print(total,total-50,total==50)''')
    md("proof", "若堅持滿座率 50% 且保留正面組的滿座數，負面組要提供餘下的場數。負數或超過該組總數的結果都不可行。",
       "To keep 50% overall and preserve the favourable group, the other group must supply the remaining full houses. A negative count or a count above the group size is impossible.",
       "## 4　檢查能否修補 · Check a proposed repair")
    code('check','''required = 50-yes_full
possible = 0<=required<=100-signal
print(required,possible)
assert total == 20+3*signal//5''')
    md("example", "兩色柱合起來是推算的滿座場數。虛線是原先估計。兩者不同時，先追查抽樣對象、時段及問卷是否同時有宣傳作用。",
       "The two colours combine to give the implied number of full houses. The dashed line is the prior estimate. If they disagree, check populations, timing and whether the survey also promoted the event.",
       "## 5　看出矛盾 · Visualise a discrepancy")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.barh(["Implied"],[yes_full],color=ink,label="Favourable and full")
ax.barh(["Implied"],[no_full],left=[yes_full],color=accent,label="Other and full")
ax.axvline(50,color="0.2",ls="--",label="Prior")
ax.set(xlabel="Full houses per 100 events",xlim=(0,100),ylim=(-1,1))
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "回到社團簡報。先分開說明兩份修正版各自保留了甚麼，再比較問卷前後的最優政策。不要混用兩個版本的分支。",
       "Return to the club brief. State which quantities each repair preserves before comparing policies with and without the survey. Keep the two versions separate.",
       "## 6　兩份修正版 · Two coherent revisions")
    code('trial-work','''def audit_tree(signal, prior, given_good, given_bad):
    pass''')
    fit_report(md, code, "G5-9.2-P-08", "9.2", "交兩棵樹、概率核對、購買前後的最佳政策及問卷費上限。",
               "Submit two trees, probability checks, optimal policies before and after purchase, and fee limits.")


def stopcard(md, code):
    md("intro", "先試網頁的三張卡。每抽一次獨立地得到 0、4 或最高分 top，機會相同。只保留停下時的卡。最多三次，最後一次必須收下。",
       "Try the three-card web demonstration. Independent draws yield 0, 4 or a top score with equal chance. Keep only the card on which you stop. The third draw is compulsory.")
    md("hook", "抽到 4 分，手上還有兩次機會或只剩一次，選擇應否一樣？",
       "You see 4. Should you act the same with two more draws as with only one?",
       "## 1　選擇的時點 · Timing the choice")
    code('prediction','''my_guess = ""''')
    md("explore", "top 先用 8，與網頁相同。改為 6 或 12。Fraction 儲存分數，避免把打和當成嚴格較好。",
       "Start with top equal to 8 as on the website. Try 6 or 12. Fraction stores exact values so a tie stays a tie.",
       "## 2　從最後一次開始 · Begin at the last draw")
    code('inputs','''from fractions import Fraction
top = 8
if top not in (8,6,12):
    raise ValueError("用 8、6 或 12。Use 8, 6 or 12.")
cards = [0,4,top]
one = Fraction(sum(cards),3)
print(one)''')
    md("theory", "還有一次機會時，換卡的價值是 one。每個已揭開的分數和換卡價值取較大者，平均後就是尚有兩抽時的價值。再向前推一次。",
       "With one more draw, continuing is worth one, the variable defined above. Compare each revealed score with that value and average the better options to value two draws. Repeat for three.",
       "## 3　倒推一次再一次 · Roll back twice")
    code('model','''def before_draw(next_value):
    return sum(max(Fraction(x),next_value) for x in cards)/3
two = before_draw(one)
three = before_draw(two)
print(one,two,three)''')
    md("proof", "三次完整抽卡共有 27 條等可能路徑。即使提早停下，後面所有未看的可能都要保留相應權重。按打和就停的規則逐條驗算。",
       "There are 27 equally likely three-draw paths. Even when stopping early, retain the weights of unseen continuations. Check every path, stopping on ties.",
       "## 4　列舉未看的卡 · Include unseen continuations")
    code('check','''from itertools import product
scores = []
for a,b,c in product(cards,repeat=3):
    scores.append(a if a>=two else b if b>=one else c)
verified = Fraction(sum(scores),len(scores))
assert verified == three
print(len(scores),verified)''')
    md("example", "橫軸是還可抽取的總次數。每多一次機會，期望值增加多少？若換卡有成本，該從哪個值扣除？",
       "The horizontal axis gives the number of draws available. What does one more opportunity add? If a redraw has a cost, where should that cost enter?",
       "## 5　量度一次機會 · Value an opportunity")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.plot([1,2,3],list(map(float,[one,two,three])),"o-",color=ink,markerfacecolor=accent,markersize=9)
ax.set(xlabel="Draws available",ylabel="Expected score",xticks=[1,2,3],ylim=(0,13))
plt.show()
plt.close(fig)''')
    md("exercise", "回到機械人。每個分數的機會不相等，不能把所有列出的分數當成同樣常見。先交決定規則，再檢查長期總分。",
       "Return to the robot. Scores do not have equal probabilities. State the stopping policy before checking long-run totals.",
       "## 6　改用不同權重 · Change the weights")
    code('trial-work','''def stopping_policy(points, probabilities, limit):
    pass''')
    fit_report(md, code, "G5-9.3-P-01", "9.3", "交每一步的停止條件、一次期望、重複遊戲總分期望及入場分的界線。",
               "Submit stopping rules, one-round expectation, expected total over repeated play and the entry-fee threshold.")


def lampfilter(md, code):
    md("intro", "模擬檢查 100 部借出的平板電腦。10 部儲存空間不足，其中 8 部亮紅燈。其餘 90 部空間充足，但也可能亮紅燈。",
       "Check a simulated set of 100 tablets. Ten lack storage and eight of those show a red light. The other 90 have enough storage but may also show red.")
    md("hook", "如果只收到一盞紅燈，可否直接說空間不足的機會是八成？",
       "You only see red. Does that mean an 80% chance of insufficient storage?",
       "## 1　把條件調轉 · Reverse the condition")
    code('prediction','''my_guess = ""''')
    md("explore", "改動空間充足但亮紅燈的數目。先按實際狀態分組，再按燈號分組。",
       "Vary the number of well-provisioned tablets showing red. Group by actual state and then by light.",
       "## 2　同一張表兩個方向 · One table, two directions")
    code('inputs','''normal_red = 12
if normal_red not in (12,4,36):
    raise ValueError("用 12、4 或 36。Use 12, 4 or 36.")
table = [[8,2],[normal_red,90-normal_red]]
print(table)''')
    md("theory", "每行分別是空間不足和充足，每行內先紅後綠。已知紅燈就只在第一欄中選，已知空間不足則在第一行中選。",
       "Rows represent low and adequate storage. Columns are red then green. Given red, use only the first column. Given low storage, use the first row.",
       "## 3　找出分母 · Identify the denominator")
    code('model','''from fractions import Fraction
red,green = [sum(col) for col in zip(*table)]
p_low_red = Fraction(table[0][0],red)
p_low_green = Fraction(table[0][1],green)
print(red,green)
print(p_low_red,p_low_green)''')
    md("proof", "兩種燈號互斥且覆蓋全部電腦。把各組空間不足比例乘回組別大小，應能找回原有十部。",
       "The two colours are disjoint and cover all tablets. Weight each conditional proportion by its group size to recover the original ten.",
       "## 4　把兩組拼回去 · Recombine the groups")
    code('check','''assert red+green == 100
total_low = red*p_low_red + green*p_low_green
assert total_low == sum(table[0])
print(total_low)''')
    md("example", "每柱高度都是 1，表示已經選定該種燈號。哪種顏色最能幫你找出空間不足的電腦？",
       "Each column has height one, conditional on its light. Which signal helps identify tablets low on space?",
       "## 5　辨認條件比例 · Read conditional proportions")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
low = [float(p_low_red),float(p_low_green)]
labels = ["Red","Green"]
ax.bar(labels,low,color=ink,label="Low storage")
ax.bar(labels,[1-x for x in low],bottom=low,color=accent,label="Adequate")
ax.set(ylabel="Share within light colour",ylim=(0,1.04))
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "轉到機械人計時器。為每個燈號同時寫出兩個真實狀態的概率。若整欄為零，程式應怎樣報告？",
       "Switch to robot timers. Give both state probabilities for each light. What should your program report for a zero column?",
       "## 6　從表到條件樹 · Turn the table into a conditional tree")
    code('trial-work','''def reverse_condition(counts, light):
    pass''')
    fit_report(md, code, "G5-9.3-P-07", "9.3", "交列聯表、兩層概率樹、各組核查和誤判代價說明。",
               "Give the contingency table, probability tree, checks within groups and the consequences of misclassification.")


def signalworth(md, code):
    md("intro", "用回 11.2 的百日義賣。30 天落雨，雨天有 80% 發警告。晴天也有誤報。室內每日 40 元，露天遇雨蝕 50 元，晴天賺 100 元。",
       "Reuse the 100-day fair in 11.2. Of 30 rainy days, 80% trigger an alert. Dry days can trigger false alarms. Indoors earns 40 dollars a day. Outside loses 50 in rain and earns 100 when dry.")
    md("hook", "如果晴天和雨天一樣常收到警告，這個預報還值多少？",
       "If alerts are equally likely in wet and dry weather, what is the forecast worth?",
       "## 1　訊息改變決定嗎？ · Does the signal change the action?")
    code('prediction','''my_guess = ""''')
    md("explore", "把晴天發警告的百分率設為 20、80、0。先記錄投影的兩個組別的日數。每行先寫雨天，再寫晴天。",
       "Set the false alarm percentage to 20, 80 or 0. Record the two group sizes in the projection first. Each row gives rainy then dry days.",
       "## 2　把預報拆成兩組 · Split by forecast")
    code('inputs','''false_rate = 20
if false_rate not in (20,80,0):
    raise ValueError("試 20、80 或 0。Try 20, 80 or 0.")
dry_alert = 70*false_rate//100
groups = [(24,dry_alert),(6,70-dry_alert)]
print(groups)''')
    md("theory", "先對每組選場地，才把總收益相加。若不看預報，只可用同一個場地應付全部日子。差額除以 100 就是每日最多願付的費用。",
       "Choose a venue within each group before summing returns. Without a forecast the same venue must cover all days. Divide the gain by 100 for the maximum daily fee.",
       "## 3　先取大值還是先求和？ · Maximise before or after summing?")
    code('model','''def earns(w,d):
    return (100*d-50*w,40*(w+d))
branches = [earns(w,d) for w,d in groups]
with_info = sum(max(row) for row in branches)
without = max(earns(30,70))
print([max(row) for row in branches])
print((with_info-without)/100)''')
    md("proof", "每種訊號下有兩個選擇，只得四個完整政策。分開加總交叉核對。免費訊號至少可以忽略，亦不會好過預先知道天氣。",
       "Two options per signal give four complete policies. Total them independently. A free signal can be ignored and cannot outperform perfect information.",
       "## 4　列齊政策 · Enumerate policies")
    code('check','''values = [a+b for a in branches[0] for b in branches[1]]
assert max(values)==with_info
assert without<=with_info<=30*40+70*100
print(max(values))''')
    md("example", "橫軸兩個字母分別代表有警告、無警告的場地。O 是露天，I 是室內。比較兩個字母相同及不同的政策。",
       "The first letter is the venue on alert, the second on no alert. O means outside and I inside. Compare fixed and contingent choices.",
       "## 5　讀完整策略 · Read a complete policy")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.bar(["OO","OI","IO","II"],[v/100 for v in values],color=[ink if v==with_info else accent for v in values])
ax.axhline(without/100,color="0.25",ls="--",label="No forecast")
ax.set(xlabel="Venue on alert and no alert",ylabel="Daily gain before fee",ylim=(0,90))
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "小冊子題有三個印量。先用高低需求和問卷好壞列聯表，再比較各分支的印量。問卷費只扣一次。",
       "The booklet problem has three print runs. Cross demand states with survey results before comparing print volumes on each branch. Charge the fee once.",
       "## 6　增加一個行動 · Add a third action")
    code('trial-work','''def best_print_policy(payoffs, joint_table, fee):
    pass''')
    fit_report(md, code, "G5-9.3-P-11", "9.3", "交完整政策、兩種時序的期望、調查費上限及獨立核對。",
               "Submit complete policies, expectations for both orders of choice, the fee ceiling and a separate check.")


def rulechoice(md, code):
    md("intro", "試用題頁的三個攤位。人流少、中、多時，淨分依次為 A(0,9,18)、B(8,8,8)、C(5,12,10)。三種人流沒有已知概率。",
       "Use the three stands on the practice page. For low, middle and high traffic their scores are A(0,9,18), B(8,8,8) and C(5,12,10). State probabilities are unknown.")
    md("hook", "最高分和最低分由同一個攤位取得，應怎樣權衡？先估最保守時會選哪個。",
       "The same stand has the highest and lowest entries. How could we weigh them? Predict the most cautious choice.",
       "## 1　先看兩端 · Inspect the extremes")
    code('prediction','''my_guess = ""''')
    md("explore", "alpha 表示給各行最大值的權重百分比。它描述態度。每一行的最佳狀態可以不同。",
       "Alpha is the percentage weight on each row maximum. It expresses an attitude. The best state can differ between rows.",
       "## 2　給最高分的權重 · Weight each maximum")
    code('inputs','''alpha = 50
if alpha not in (50,30,80):
    raise ValueError("試 50、30 或 80。Try 50, 30 or 80.")
matrix = {"A":[0,9,18],"B":[8,8,8],"C":[5,12,10]}
ends = {k:(min(row),max(row)) for k,row in matrix.items()}
print(ends)''')
    md("theory", "Hurwicz 準則把最高分乘樂觀權重，再加最低分乘剩餘權重。用整數保留百分之一分，最後才除以 100。",
       "The Hurwicz rule weights the best score by optimism and the worst by the remaining weight. Work in hundredths of a point until the final division.",
       "## 3　算出每行分數 · Score every row")
    code('model','''def rule(weight):
    return {k:(100-weight)*lo+weight*hi for k,(lo,hi) in ends.items()}
scores = rule(alpha)
print(list(scores.values()))
print([k for k in scores if scores[k]==max(scores.values())])''')
    md("proof", "權重為零時只看保底，權重為百分百時只看最佳。每個中間得分都夾在該行最差與最好之間。",
       "Zero weight uses only the worst score and full weight only the best. Every intermediate score lies between its row extremes.",
       "## 4　用兩端驗算 · Test both extremes")
    code('check','''assert all(rule(0)[k]==100*min(row) and rule(100)[k]==100*max(row) for k,row in matrix.items())
assert all(rule(0)[k]<=scores[k]<=rule(100)[k] for k in matrix)
print(max(scores.values())/100)''')
    md("example", "三條直線同時畫出權重效應。哪兩條線的交點並不改變最優選擇？試回網頁核對。",
       "The three lines show the effect of the weight. Which intersection leaves the optimal choice unchanged? Check on the web page.",
       "## 5　讀上方的線 · Read the upper envelope")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
for k,tone,style in zip(matrix,[ink,accent,"0.2"],["-","--",":"]):
    ax.plot([0,100],[rule(x)[k]/100 for x in (0,100)],style,color=tone,label=k,lw=2)
    ax.scatter(alpha,scores[k]/100,color=tone,s=48,zorder=4)
ax.set(xlabel="Optimism (%)",ylabel="Score",ylim=(-1,19))
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "回到工作坊，逐行計算四種收益準則，再逐欄建立後悔表。先講明該指標取大還是取小。",
       "Return to the workshops. Compute four payoff criteria by row and build regret by column. State whether each criterion is maximised or minimised.",
       "## 6　五種準則 · Five criteria")
    code('trial-work','''def compare_workshops(matrix, alpha):
    pass''')
    fit_report(md, code, "G5-9.4-P-04", "9.4", "提交各項分值、所有平手及不同準則可能代表的取向。",
               "Submit all scores, ties and interpretations of the preferences behind the criteria.")


def stockregret(md, code):
    md("intro", "模擬攤位訂一至四盒小食，需求可能是一、二或四盒。售出每盒得 6 點，每訂一盒成本 3 點，餘貨每盒回收 1 點，缺貨每盒另扣分。",
       "A simulated stall orders one to four boxes of snacks. Demand is one, two or four. A sale earns 6 points, each order costs 3 per box, salvage earns 1 per leftover box and each unmet request incurs a penalty.")
    md("hook", "假如事後知道需求，你會改訂幾盒？先想像缺貨不扣分和扣很多分的情況。",
       "How many boxes would you order with hindsight? Predict the effect of a zero penalty and a steep one.",
       "## 1　先估哪個決定會後悔 · Predict which order you might regret")
    code('prediction','''my_guess = ""''')
    md("explore", "逐個訂量造一行。先試需求為一而訂四盒，三盒餘貨只可回收，不能再計作銷售。",
       "Build a row per order. Start with four ordered and one requested. The three leftovers earn only salvage.",
       "## 2　逐格入帳 · Make a ledger for each cell")
    code('inputs','''shortage = 2
if shortage not in (2,0,5):
    raise ValueError("試 2、0 或 5。Try 2, 0 or 5.")
orders = [1,2,3,4]
needs = [1,2,4]
def gain(q,d):
    return 6*min(q,d)-3*q+max(q-d,0)-shortage*max(d-q,0)
profits = [[gain(q,d) for d in needs] for q in orders]
print(profits)''')
    md("theory", "每欄取最高淨分，減去該格淨分就是後悔值。每個訂量只留最大的後悔值，最後挑其中最小的，保留所有平手。",
       "Subtract each score from the best in its demand column. Take the worst regret for each order and minimise that number, keeping all ties.",
       "## 3　逐欄找基準 · Benchmark by column")
    code('model','''bench = [max(col) for col in zip(*profits)]
regret = [[b-v for b,v in zip(bench,row)] for row in profits]
worst = [max(row) for row in regret]
print(worst)
print([q for q,w in zip(orders,worst) if w==min(worst)])''')
    md("proof", "少訂一盒即少賺 3 點並受罰，多訂一盒則花 3 點收回 1 點。逐格用這兩個單位損失重算，檢查每欄都有零。",
       "One box short loses a margin of 3 plus the penalty. An extra box costs 3 and recovers 1. Check with these unit losses and find a zero in every column.",
       "## 4　利用差額驗算 · Verify with marginal losses")
    code('check','''assert all(min(col)==0 for col in zip(*regret))
for q,row in zip(orders,regret):
    assert row == [(3+shortage)*max(d-q,0)+2*max(q-d,0) for d in needs]
print(min(worst))''')
    md("example", "沿每一行找最大的數字。最深色那格代表哪個需求？缺貨罰分能改變餘貨區的顏色數值嗎？",
       "Find the largest number across each row. What demand gives the darkest cell? Can a shortage penalty change the values in surplus cells?",
       "## 5　讀後悔值表 · Read the regret table")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
heat = ax.imshow(regret,cmap="Purples",vmin=0,vmax=24,aspect="auto")
for i,row in enumerate(regret):
    for j,v in enumerate(row):
        ax.text(j,i,str(v),color="white" if v>=15 else "#201632",ha="center",va="center")
ax.set(xticks=range(3),xticklabels=needs,yticks=range(4),yticklabels=orders,xlabel="Demand (boxes)",ylabel="Order (boxes)")
fig.colorbar(heat,ax=ax,label="Regret (points)")
plt.show()
plt.close(fig)''')
    md("exercise", "轉到襟章題。整張訂單的單價隨訂量改變。指出上面的單位損失驗算法為何需要改寫，再比較五個準則。",
       "Move to the pin problem. The price for the whole order now depends on quantity. Explain why the unit-loss check needs revision and compare five rules.",
       "## 6　重建訂單成本 · Rebuild the order cost")
    code('trial-work','''def pin_orders(prices, demands, probabilities):
    pass''')
    fit_report(md, code, "G5-9.4-P-07", "9.4", "交淨分表、後悔值表、各準則全部平手和兩格手算。",
               "Submit the payoff and regret tables, all tied winners by rule and two hand calculations.")


def previewfee(md, code):
    md("intro", "模擬演出成功賺 30 點，失敗蝕 20 點，不演得零。試演在成功時有八成好評，失敗時有兩成好評。費用不退，試演不會改變公演表現。",
       "A simulated show earns 30 points on success and loses 20 on failure. Skipping earns zero. A preview draws praise in 80% of successes and 20% of failures. Fees are nonrefundable and the preview only provides information.")
    md("hook", "好評一定值得公演嗎？試想初始成功機會極低時的情況。",
       "Is praise enough to justify staging? Consider a very low prior chance of success.",
       "## 1　先判斷再試演 · Predict before previewing")
    code('prediction','''my_guess = ""''')
    md("explore", "在一百次同類機會中，先分成功與失敗，再把兩邊按評語分組。每對數字先寫成功次數。",
       "Split 100 comparable opportunities by outcome, then by review. Each pair lists successes first.",
       "## 2　用一百場代替概率 · Count 100 opportunities")
    code('inputs','''chance = 30
if chance not in (30,10,70):
    raise ValueError("試 30、10 或 70。Try 30, 10 or 70.")
def split(p):
    return [(p*0.8,(100-p)*0.2),(p*0.2,(100-p)*0.8)]
print(split(chance))''')
    md("theory", "不試演只能選一次。試演後可在每一組分開選擇。先不扣費，兩種最佳總分之差除以一百，就是每場可接受的最高費用。",
       "Decide once without a preview, or separately for each review after a preview. Before fees, divide the difference in optimal totals by 100 for the fee ceiling per opportunity.",
       "## 3　分清收費時點 · Account for the fee once")
    code('model','''def totals(p):
    direct = max(0,30*p-20*(100-p))
    free = sum(max(0,30*w-20*f) for w,f in split(p))
    return direct,free,free-direct
now,free,extra = totals(chance)
print(now,free,extra)
print(extra/100)''')
    md("proof", "把所有評語都當作同一種便回到原有選擇。即使先知道結果，也只能在成功場次賺分。列出四個試演後政策核查上下界。",
       "Ignoring reviews recovers the original choice. Even knowing outcomes in advance only earns points for successes. Enumerate four contingent policies to check the bounds.",
       "## 4　核對兩條界 · Check two bounds")
    code('check','''good,bad = [30*w-20*f for w,f in split(chance)]
assert max(0,good,bad,good+bad)==free
assert now<=free<=30*chance
print(free)''')
    md("example", "沿線移動，找出兩段最高可付費用為零的區間。比較那裏收到兩種評語時各自會做的決定。",
       "Follow the curve and locate both intervals where the fee ceiling vanishes. Compare the actions after the two reviews there.",
       "## 5　哪裏值得取得資訊？ · Where is information valuable?")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
x = list(range(101))
ax.plot(x,[totals(p)[2]/100 for p in x],color=ink,lw=2)
ax.vlines(chance,0,extra/100,color=accent,ls="--")
ax.scatter([chance],[extra/100],s=90,color=accent,zorder=3)
ax.set(xlabel="Prior chance of success (%)",ylabel="Maximum fee (points)",ylim=(-0.5,8))
plt.show()
plt.close(fig)''')
    md("exercise", "藝術節合約的分數、評語可靠度和費用都不同。重建四個政策，找出哪些成功率會改變是否試演的決定。",
       "The arts festival contract changes returns, review reliability and the fee. Rebuild all four policies and find where the preview decision changes.",
       "## 6　改寫合約 · Change the contract")
    code('trial-work','''def festival_policy(prior, contract, reviews, fee):
    pass''')
    fit_report(md, code, "G5-9.4-J-04", "9.4", "交雙語報告、兩種時序的樹、費用臨界點及可重跑核查。",
               "Submit a bilingual report, trees for both decision orders, fee thresholds and reproducible checks.")


def saddlemap(md, code):
    md("intro", "尋寶隊選上或下，守方同時選左或右。四格只寫尋寶隊得分。尋寶隊希望越高越好，守方則希望越低越好。",
       "The searcher chooses upper or lower while the guard chooses left or right. Cells show the score the searcher wants to increase and the guard wants to decrease.")
    md("hook", "預測哪張表沒有人願意停留，哪張表有不止一個鞍點。先在博弈教室點選四格，試走一次。",
       "Predict which table has no stable cell and which has several. Try the four cells in the strategy classroom.",
       "## 1　輪流試一格 · Try one change")
    code('prediction','''my_guess = ""''')
    md("explore", "最外層的清單有三個關卡。Python 從 0 開始數，所以關卡 1 用索引 0。每個內層清單代表一橫行。",
       "The outer list holds three checkpoints. Python starts at zero, so checkpoint 1 has index 0. Each inner list is a row.",
       "## 2　輸入格子 · Enter the cells")
    code('inputs','''checkpoint = 1
tables = [[[3,-1],[-2,2]], [[3,1],[0,-2]], [[4,4],[4,1]]]
if checkpoint not in (1,2,3):
    raise ValueError("只用 1、2 或 3。Use 1, 2 or 3.")
table = tables[checkpoint-1]
print(table)''')
    md("theory", "固定守方時選該欄最大值。固定尋寶隊時選該行最小值。兩個條件同時成立，任何一方單獨改變都不會更好。",
       "With the guard fixed, take a column maximum. With the searcher fixed, take a row minimum. At a cell satisfying both conditions no one can improve alone.",
       "## 3　最佳回應的交集 · Match best replies")
    code('model','''floors = [min(row) for row in table]
caps = [max(col) for col in zip(*table)]
stable = []
for i,row in enumerate(table):
    for j,value in enumerate(row):
        if floors[i] == value == caps[j]:
            stable.append((i+1,j+1))
print(max(floors),min(caps))
print(stable)''')
    md("proof", "若某格是鞍點，它在行內沒有更低分，在欄內沒有更高分。直接查看另外兩格核對。只有兩行兩欄時，1 減索引正是另一個位置。",
       "A saddle has no lower entry in its row and no higher entry in its column. Check both neighbours directly. For two indices, one minus an index gives the other.",
       "## 4　逐格挑戰 · Challenge each cell")
    code('check','''independent = []
for i in range(2):
    for j in range(2):
        if table[1-i][j] <= table[i][j] <= table[i][1-j]:
            independent.append((i+1,j+1))
assert independent == stable
assert bool(stable) == (max(floors) == min(caps))
print(len(independent))''')
    md("example", "圖內的框只標示同時通過兩個測試的格。沒有框時，為每格指出一位能改善的玩家。",
       "Boxes mark cells passing both tests. With no box, name a player who can improve at each cell.",
       "## 5　讀圖 · Read the matrix")
    code('plot-work','''fig,ax = plt.subplots(figsize=(4.7,4.7),dpi=235,layout="constrained")
from matplotlib.patches import Rectangle
ax.imshow(table,cmap="BuGn",vmin=-4,vmax=10)
for i,row in enumerate(table):
    for j,v in enumerate(row):
        ax.text(j,i,str(v),ha="center",va="center",fontsize=15)
        if (i+1,j+1) in stable:
            ax.add_patch(Rectangle((j-.44,i-.44),.88,.88,fill=False,ec="#593c76",lw=3))
ax.set(xticks=[0,1],xticklabels=["Left","Right"],yticks=[0,1],yticklabels=["Upper","Lower"])
plt.show()
plt.close(fig)''')
    md("exercise", "機械人關卡可能有多於兩個選擇。改用迴圈列出所有可改進的最佳回應。分數與通過概率要分開標示。",
       "Robot checkpoints can have more than two choices. Loop over all improving best replies. Keep scores and completion probabilities distinct.",
       "## 6　畫移動圖 · Draw the moves")
    code('trial-work','''def robot_replies(payoff):
    pass''')
    fit_report(md, code, "G5-10.1-P-01", "10.1", "交九張移動圖、每一組平手和逐格驗算。",
               "Submit nine movement diagrams, all ties and the cell checks.")


def weakmove(md, code):
    md("intro", "重看博弈教室的平手表。上路兩格都得 4，下路左格得 4。只改下路右格。",
       "Use the tie table in the strategy room. Both upper cells and lower left pay 4. Change only lower right.")
    md("hook", "若右欄有時較好、有時相同，守方只保留右欄會失去甚麼？",
       "If the right column is sometimes better for the guard and otherwise tied, what could be lost by keeping only it?",
       "## 1　一樣好也算嗎？ · When ties matter")
    code('prediction','''my_guess = ""''')
    md("explore", "用 zip 配對同一橫行的左右分數。守方想壓低分數。右欄比左欄高的話，這次比較就不利。",
       "Use zip to pair left and right scores on each row. Higher scores hurt the guard, who wants to keep them down.",
       "## 2　逐行比較 · Compare row by row")
    code('inputs','''corner = 1
if corner not in (1,4,6):
    raise ValueError("試 1、4 或 6。Try 1, 4 or 6.")
table = [[4,4],[4,corner]]
left,right = zip(*table)
print(left,right)''')
    md("theory", "此處弱支配要每格不差且至少一格嚴格較好。兩欄完全相同時，這項規則不能刪掉任一欄。",
       "Weak dominance here requires no worse outcomes everywhere and a strict improvement somewhere. Identical columns cannot be deleted by that rule.",
       "## 3　同時用 all 與 any · Combine all and any")
    code('model','''def better(a,b):
    return all(x<=y for x,y in zip(a,b)) and any(x<y for x,y in zip(a,b))
removed = 1 if better(right,left) else 2 if better(left,right) else 0
columns = [j for j in range(2) if j+1!=removed]
def saddles(js):
    return {(i+1,j+1) for i in range(2) for j in js
            if min(table[i][k] for k in js)==table[i][j]==max(r[j] for r in table)}
full = saddles([0,1])
reduced = saddles(columns)
print(removed)
print(sorted(full-reduced))''')
    md("proof", "用原表重查留下的策略。比對兩張表的行保底，可以發現這些例子中博弈值不變，均衡集合卻可能改變。",
       "Recheck retained strategies in the full table. Compare row guarantees. In these examples the value is unchanged even when the equilibrium set changes.",
       "## 4　還原原表 · Restore the table")
    code('check','''def floor(js):
    return max(min(row[j] for j in js) for row in table)
assert floor(columns)==floor([0,1])
assert reduced.issubset(full)
print(floor(columns),len(full),len(reduced))''')
    md("example", "橫軸是尋寶隊的路線。兩條線各代表一種防守。先看它們有沒有重合，再問哪一條從未較高。",
       "The horizontal axis gives the route. Each line is a guard choice. Check for overlap, then look for a line that never rises above the other.",
       "## 5　找平手 · See the ties")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.plot([0,1],left,"o-",color=ink,lw=3,ms=10,label="Left")
ax.plot([0,1],right,"s--",color=accent,lw=2,ms=6,label="Right")
ax.set(xticks=[0,1],xticklabels=["Upper","Lower"],ylabel="Searcher score",ylim=(0,7))
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "改回九個機械人關卡。刪去一項之後用剩下的行欄重新比較。保留原有編號，最後找回所有遺漏的均衡。",
       "Return to all nine robot checkpoints. Compare again after every deletion. Preserve original IDs and recover all omitted equilibria at the end.",
       "## 6　改成多行多欄 · Extend the comparison")
    code('trial-work','''def reduce_one_at_a_time(table):
    pass''')
    fit_report(md, code, "G5-10.1-P-02", "10.1", "交每一步的比較證據、剩下的策略及原表重查。",
               "Submit evidence for each deletion, the remaining strategies and the full-table check.")


def pairtotal(md, code):
    md("intro", "兩個社團各選一個時段。每格記兩隊的淨分。主辦單位可以只在第二隊和第一隊都選晚場時改變第二隊的分數。",
       "Two clubs each choose a time slot. Every cell records both scores. Only the second club’s payoff changes when both choose late.")
    md("hook", "四個點看來大致向右下走，足以說兩隊得分的總和固定嗎？",
       "If four points trend downwards, does that prove their total is fixed?",
       "## 1　先畫再算 · Sketch first")
    code('prediction','''my_guess = ""''')
    md("explore", "鍵 11 代表雙方都選早場，22 代表都選晚場。括號先放第一隊得分，再放第二隊得分。",
       "Key 11 means both choose early and 22 means both choose late. Each pair gives the first score before the second.",
       "## 2　讀取配對 · Read payoff pairs")
    code('inputs','''bonus = 0
if bonus not in (0,2,-1):
    raise ValueError("試 0、2 或 −1。Try 0, 2 or −1.")
cells = {"11":(1,7),"12":(6,2),"21":(3,5),"22":(8,bonus)}
print(cells)''')
    md("theory", "若總和都是 K，便有 y = K − x。每多一點 x 就少一點 y。用 set 只保留不同的總和，再檢查有多少種。",
       "A constant sum K gives y = K − x. Every extra point in x costs a point in y. A set retains distinct totals, so count its size.",
       "## 3　斜率為負一 · Slope minus one")
    code('model','''totals = [x+y for x,y in cells.values()]
constant = len(set(totals))==1
print(totals)
print(constant)''')
    md("proof", "以第一格為原點比較變化量。如果每一對變化互相抵銷，加回原點就得到相同總和。",
       "Measure both changes relative to cell 11. If they cancel at every cell, adding the reference scores back yields the same total.",
       "## 4　另一種核對 · Verify by differences")
    code('check','''a,b = cells["11"]
gaps = [(x-a)+(y-b) for x,y in cells.values()]
assert constant == all(g==0 for g in gaps)
print(max(map(abs,gaps)))''')
    md("example", "每個點旁是原表格號。虛線給出通過第一點的固定總和直線。哪一格偏離？",
       "Point labels are cell IDs. The dashed constant-sum line passes through the first point. Which cell, if any, departs from it?",
       "## 5　讀取散點 · Read a payoff plot")
    code('plot-work','''fig,ax = plt.subplots(figsize=(4.9,4.9),dpi=235,layout="constrained")
ax.plot([0,9],[8,-1],"--",color=accent,label="x + y = 8")
for k,(x,y) in cells.items():
    ax.scatter(x,y,color=ink,s=55)
    ax.annotate(k,(x,y),xytext=(6,4),textcoords="offset points")
ax.set(xlabel="First club",ylabel="Second club",xlim=(0,10),ylim=(-2,9),aspect="equal")
plt.show()
plt.close(fig)''')
    md("exercise", "科技節題的五套規則逐套畫圖、核對。遇上重合的點也要保留原本的兩個格號。",
       "Plot and check the five festival rule sets separately. Preserve both cell IDs if two points overlap.",
       "## 6　換用五套規則 · Check five sets")
    code('trial-work','''def classify_rules(payoff_pairs):
    pass''')
    fit_report(md, code, "G5-10.1-P-03", "10.1", "提交圖、總和表、分類依據和重合點的處理。",
               "Submit plots, totals, classification reasons and a policy for coincident points.")


def guarantees(md, code):
    md("intro", "尋寶矩陣上路在左、右防守下得 3、−1，下路得 −2、2。每輪獨立抽籤，守方只知道上路概率。",
       "Upper pays 3 or −1 against left or right. Lower pays −2 or 2. Each draw is independent. The guard knows only the upper probability.")
    md("hook", "試在博弈教室把上路概率調到一半。兩個防守選擇還有甚麼分別？",
       "Set the upper probability to one half in the strategy room. What difference does the guard choice make?",
       "## 1　先猜保底 · Predict the floor")
    code('prediction','''my_guess = ""''')
    md("explore", "滑桿每格是十六分之一。用 Fraction 儲存準確分數，減少判斷平手時的誤差。",
       "Each slider tick is one sixteenth. Fraction stores exact fractions so a tie is not lost to rounding.",
       "## 2　輸入概率 · Set a probability")
    code('inputs','''from fractions import Fraction as F
tick = 8
if tick not in (8,4,14):
    raise ValueError("試 8、4 或 14。Try 8, 4 or 14.")
p = F(tick,16)
print(p)''')
    md("theory", "對守左和守右各算一次平均。若對手會選對你較差的一方，較小值是你能保證的期望。",
       "Compute one mean for each guard side. If the guard chooses the worse one for you, the smaller mean is what you can guarantee.",
       "## 3　找較低者 · Find the lower line")
    code('model','''def replies(p):
    return 3*p-2*(1-p), -p+2*(1-p)
def floor(p):
    return min(replies(p))
print(*replies(p))
print(floor(p))''')
    md("proof", "左線 5p − 2 上升，右線 2 − 3p 下降。兩線在 8p = 4 相交。交點左邊的較低線在上升，右邊則下降，所以只須比較交點和端點。",
       "The left line 5p − 2 rises while the right line 2 − 3p falls. They meet at 8p = 4. The lower line increases before the crossing and decreases after it. Check that crossing and the endpoints.",
       "## 4　為何找到最大值 · Why this is optimal")
    code('check','''candidates = [F(0),F(4,8),F(1)]
best = max(candidates,key=floor)
assert floor(p)<=floor(best)
assert replies(best)[0]==replies(best)[1]
print(best,floor(best),floor(best)-floor(p))''')
    md("example", "粗線是較低的那一段。當 p 從左移至右，哪一個防守選擇限制了得分？",
       "The heavy curve follows the lower line. Which guard choice limits the score as p moves across the plot?",
       "## 5　追蹤有效邊界 · Follow the active bound")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
x = [i/64 for i in range(65)]
for j,label in enumerate(["Left","Right"]):
    ax.plot(x,[replies(t)[j] for t in x],ls=["-","--"][j],color=[ink,accent][j],label=label)
ax.plot(x,[floor(t) for t in x],color="#253547",lw=3,label="Floor")
ax.scatter([float(p)],[float(floor(p))],s=70,zorder=3,color=accent,edgecolor="white")
ax.set(xlabel="Upper probability",ylabel="Mean score")
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "返回七關。若兩線平行或某線水平，不可預設只有一個交點解。檢查兩端、交點及可能出現的整段平手。",
       "Return to seven checkpoints. Parallel or horizontal lines need special care. Inspect endpoints, intersections and whole intervals of ties.",
       "## 6　由一點到一段 · From a point to an interval")
    code('trial-work','''def certify_all_optima(table):
    pass''')
    fit_report(md, code, "G5-10.2-P-02", "10.2", "提交兩方的限制式、完整最優集合及純策略比較。",
               "Submit both sets of constraints, all optimal choices and a pure-strategy comparison.")


def guardmix(md, code):
    md("intro", "改動尋寶題上左格的得分，其餘三格仍為上右 −1、下左 −2、下右 2。令 p 為走上路概率，q 為守左概率。",
       "Change the upper-left reward. Keep upper right at −1, lower left at −2 and lower right at 2. Use p for upper and q for left.")
    md("hook", "若最好的保證仍是負數，是否表示模型出錯？",
       "If even the best guarantee is negative, must the model be wrong?",
       "## 1　負值也能最優嗎？ · Can a negative value be optimal?")
    code('prediction','''my_guess = ""''')
    md("explore", "在格內輸入上左得分。兩個概率未知，先把對手固定在每一個可選行動。",
       "Enter the upper-left score. Both probabilities are unknown. First fix the opponent at each possible action.",
       "## 2　改寫一格 · Edit a cell")
    code('inputs','''from fractions import Fraction as F
reward = 3
if reward not in (3,5,0):
    raise ValueError("試 3、5 或 0。Try 3, 5 or 0.")
matrix = [[reward,-1],[-2,2]]
print(matrix)''')
    md("theory", "尋寶隊要最大化 L，且 L 不高於任一欄平均。守方要最小化 U，且 U 不低於任一行平均。各自令兩個界相等，得到 (reward + 5)p = 4 和 (reward + 5)q = 3。",
       "Maximise L below both column means. Minimise U above both row means. Equating each pair gives (reward + 5)p = 4 and (reward + 5)q = 3.",
       "## 3　寫出雙方約束 · State both sets of constraints")
    code('model','''p,q = F(4,reward+5),F(3,reward+5)
def columns(p):
    return [reward*p-2*(1-p), -p+2*(1-p)]
def rows(q):
    return [reward*q-(1-q), -2*q+2*(1-q)]
L,U = min(columns(p)),max(rows(q))
print(p,q)
print(L,U)''')
    md("proof", "先核對 0 至 1 的範圍，再直接以四格概率算出期望。若上下界相等，任何混合回應都是兩個純回應的加權平均，沒有一方可越過該界。",
       "Check the probability range and compute the expectation from four joint probabilities. With equal bounds, no mixture of the two pure replies can improve on the common value.",
       "## 4　兩邊夾出博弈值 · Match lower and upper certificates")
    code('check','''assert 0<=p<=1 and 0<=q<=1
joint = sum(matrix[i][j]*a*b for i,a in enumerate([p,1-p])
            for j,b in enumerate([q,1-q]))
assert joint==L==U
assert all(t>=L for t in columns(p))
assert all(t<=U for t in rows(q))
print(joint)''')
    md("example", "圖上兩點的縱坐標相同，橫坐標不必相同。每條線的橫坐標是不同玩家自己的概率。",
       "The two marked scores match. Their horizontal positions need not. Each curve uses its own player’s probability.",
       "## 5　同分不同策略 · Equal scores, different strategies")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
x = sorted([i/40 for i in range(41)]+[float(p),float(q)])
ax.plot(x,[min(columns(t)) for t in x],color=ink,label="Floor at p")
ax.plot(x,[max(rows(t)) for t in x],"--",color=accent,label="Ceiling at q")
ax.scatter([float(p),float(q)],[float(L),float(U)],color=[ink,accent],s=60,zorder=3)
ax.set(xlabel="Player probability (p or q)",ylabel="Expected score")
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "用擂台的七張表建立雙方線性規劃。這道示範的分母只適用於本題得分結構。任意矩陣要從原始線性式開始。",
       "Build both linear programs for seven arena tables. This denominator belongs to the worked example. Rebuild the original linear expressions for each matrix.",
       "## 6　改動所有得分 · Change the whole table")
    code('trial-work','''def bounds_and_winners(game):
    pass''')
    fit_report(md, code, "G5-10.2-P-03", "10.2", "交逐式可行性檢查、相合的上下界及固定行動比較。",
               "Submit constraint checks, matching bounds and fixed-action comparisons.")


def showers(md, code):
    md("intro", "有八個攤位。晴天每個露天攤得 12，室內得 4，雨天則分別得 0 和 8。先選位置，之後全場一起遇到同一種天氣。",
       "There are eight stands. Outside and inside score 12 and 4 in dry weather, 0 and 8 in rain. Place the stands first. All face the same weather.")
    md("hook", "全放室內會不會太保守？在博弈教室的「自然」選雨具，試移動兩個攤位。",
       "Is an all-inside allocation too cautious? Open Nature, select Rain gear and move two stands.",
       "## 1　試改配置 · Try a different allocation")
    code('prediction','''my_guess = ""''')
    md("explore", "outside 是放到露天的數目。總分除以八，才能用每攤平均分來比較。",
       "The variable outside counts outdoor stands. Divide total scores by eight to compare per-stand outcomes.",
       "## 2　同一把尺 · Use common units")
    code('inputs','''outside = 2
if outside not in (2,0,8):
    raise ValueError("試 2、0 或 8。Try 2, 0 or 8.")
inside = 8-outside
print(outside,inside)''')
    md("theory", "保底是兩種情況中較小的分數。對天氣沒有概率資料時，這是一個可清楚說明的決策準則。",
       "The floor is the smaller score across the two scenarios. It gives one explicit criterion when weather probabilities are unavailable.",
       "## 3　算出下界 · Compute the floor")
    code('model','''def outcomes(k):
    return ((12*k+4*(8-k))/8,8*(8-k)/8)
def worst(k):
    return min(outcomes(k))
print(*outcomes(outside))
print(worst(outside))''')
    md("proof", "兩種分數相加恆為 12，較小者不可能超過兩者平均 6。若某個配置兩邊都達到 6，就已經證明它最優。",
       "The scores always sum to 12. Their minimum cannot exceed their average of 6. An allocation reaching 6 in both states certifies optimality.",
       "## 4　用平均數封頂 · Bound by the mean")
    code('check','''counts = range(9)
assert all(sum(outcomes(k))==12 for k in counts)
best = max(map(worst,counts))
assert best==6
print([k for k in counts if worst(k)==best])''')
    md("example", "圖中每個圓點代表可實行的整數配置。對照你改動的方點與最高圓點。",
       "Each dot is a feasible integer allocation. Compare your square with the highest dot.",
       "## 5　看清可行點 · See discrete choices")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.plot(counts,[worst(k) for k in counts],"o",color=ink,label="Feasible floor")
ax.scatter(outside,worst(outside),s=130,marker="s",facecolors="none",edgecolors=accent,lw=2,label="Chosen")
ax.set(xticks=list(counts),xlabel="Outdoor stands",ylabel="Worst points per stand",ylim=(-0.5,7))
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "回到印刷訂單。可連續分配時改用比例，驗證兩種狀態。再找一組狀態權重，證明任何比例都不能超過你的保底。",
       "Return to the print order. Use shares for a continuous allocation, verify both states and find state weights proving that no allocation can beat your floor.",
       "## 6　由整數轉比例 · From counts to shares")
    code('trial-work','''def print_order_bounds(table):
    pass''')
    fit_report(md, code, "G5-10.3-P-01", "10.3", "交可行比例、相反方向的界、等號條件及權重的解釋。",
               "Submit a feasible share, matching opposite bound, equality conditions and an interpretation of the weights.")


def rainreserve(md, code):
    md("intro", "每個露天攤在晴、雨得 12、0，室內攤得 4、8。這次先容許把人手按任何比例分配，再恢復攤位不能分割的限制。",
       "Outside scores 12 or 0, inside 4 or 8 in dry or wet weather. First allow any staffing fraction. Then restore indivisible stands.")
    md("hook", "四分之一在露天能平衡天氣風險。若只有六個攤位，最接近的配置有幾個？",
       "One quarter outside balances weather risk. With six stands, how many allocations are nearest?",
       "## 1　能否實行？ · Can we implement it?")
    code('prediction','''my_guess = ""''')
    md("explore", "把每個可行的整數 k 除以總數。分數會保留不能整除的情況。",
       "Divide each feasible count k by the total. Fractions keep remainders exact.",
       "## 2　列出選項 · Enumerate options")
    code('inputs','''from fractions import Fraction as F
stands = 4
if stands not in (4,6,10):
    raise ValueError("試 4、6 或 10。Try 4, 6 or 10.")
counts = list(range(stands+1))
shares = [F(k,stands) for k in counts]
print(*shares)''')
    md("theory", "設露天比例為 x，晴天每攤得 4 + 8x，雨天得 8 − 8x。兩者的較小值先升後降。在允許的配置中找最大值，保留所有平手。",
       "With outside share x, a dry day yields 4 + 8x and rain yields 8 − 8x per stand. Their minimum rises then falls. Keep every feasible maximiser.",
       "## 3　連續和離散 · Continuous and discrete choices")
    code('model','''def floor(x):
    return min(4+8*x,8-8*x)
values = [floor(x) for x in shares]
best = max(values)
print([k for k,v in zip(counts,values) if v==best])
print(best)''')
    md("proof", "兩線交於 1/4。走遠一個單位比例，保底便按斜率大小 8 下跌。所以整數限制的代價正好是最近距離的八倍。",
       "The lines meet at one quarter. On either side the absolute slope is eight. The cost of integrality equals eight times the distance to the nearest feasible share.",
       "## 4　解釋差距 · Explain the loss")
    code('check','''loss = 8*min(abs(x-F(1,4)) for x in shares)
assert best+loss == floor(F(1,4)) == 6
print(loss)''')
    md("example", "細線容許連續切分，圓點只能選整個攤位。不要把兩個圓點的中間位置報成可行解。",
       "The line allows continuous splitting. Dots require whole stands. A point between dots may not be implementable.",
       "## 5　比較可行集 · Compare feasible sets")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.plot([0,.25,1],[4,6,0],"--",color=accent,label="Divisible")
ax.scatter(list(map(float,shares)),list(map(float,values)),s=45,color=ink,zorder=3,label="Whole stands")
ax.set(xlabel="Fraction outside",ylabel="Floor per stand",ylim=(-.5,6.8))
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "科學展有三種活動、三種觀眾。先確認時間是否可切分，再嘗試找出限制最優值的觀眾組合。不宜假定三組都一樣緊。",
       "The science fair has three activities and three audiences. Check divisibility and identify which audiences constrain the value. They need not all be binding.",
       "## 6　轉用三個狀態 · Move to three states")
    code('trial-work','''def fair_allocation(scores):
    pass''')
    fit_report(md, code, "G5-10.3-P-03", "10.3", "交時間比例、三個狀態的得分、上界證明及可行性檢查。",
               "Submit time shares, three state scores, an upper bound and a feasibility check.")


def weatherrisk(md, code):
    md("intro", "一個義賣點只能固定在一個位置。露天晴天賺 100 元，雨天蝕 50 元。室內無論天氣都賺 40 元。這次沒有硬性虧損上限。",
       "One stall must occupy one location. Outdoors earns 100 dollars if dry and loses 50 if wet. Inside earns 40 either way. No hard loss limit applies here.")
    md("hook", "若預報雨率升高，兩個準則的選擇都會改變嗎？",
       "If forecast rain increases, will the two rules both switch?",
       "## 1　分清問題 · Separate the questions")
    code('prediction','''my_guess = ""''')
    md("explore", "用百分比整數作權重，先保留百倍總數。保底的防備範圍一直是晴、雨兩種狀態。",
       "Use whole percentages as weights and keep totals scaled by 100. The floor always protects against both weather states.",
       "## 2　預報與防備 · Forecast and protection")
    code('inputs','''rain = 40
if rain not in (40,30,70):
    raise ValueError("試 40、30 或 70。Try 40, 30 or 70.")
venues = {"O":(100,-50),"I":(40,40)}
print(venues)''')
    md("theory", "第一個準則採用給定概率的平均，第二個只看每個地點的最差結果。最佳值有可能由多個行動同時達到。",
       "First use the forecast-weighted mean. Then use each location’s worst outcome. More than one action may attain the best value.",
       "## 3　兩種判準 · Two criteria")
    code('model','''def scores(p):
    return {k:dry*(100-p)+wet*p for k,(dry,wet) in venues.items()}
def winners(table):
    return [k for k,v in table.items() if v==max(table.values())]
floor = {k:min(pair) for k,pair in venues.items()}
print(winners(scores(rain)))
print(winners(floor))''')
    md("proof", "露天相對室內的平均優勢等於 60 減去 150 乘雨率。優勢為零就是界線。逐個整數百分點檢查兩側符號。",
       "The mean advantage outside is 60 minus 150 times the rain fraction. Zero marks the threshold. Check the sign at each whole percentage.",
       "## 4　由差額找界 · Locate the switch")
    code('check','''for p in range(101):
    row = scores(p)
    assert row["O"]-row["I"]==6000-150*p
print((scores(rain)["O"]-scores(rain)["I"])/100)''')
    md("example", "橫軸為預報雨率，縱軸為露天相對室內的優勢。水平線代表保底差額。",
       "The horizontal axis is forecast rain and the vertical axis the outdoor advantage. A horizontal line marks the difference in floors.",
       "## 5　以零為界 · Compare with zero")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.plot([0,100],[60,-90],color=ink,label="Mean gap")
ax.axhline(floor["O"]-floor["I"],ls="--",color=accent,label="Floor gap")
ax.axhline(0,lw=.7,color="0.45")
ax.scatter(rain,60-1.5*rain,s=60,color=accent,zorder=3)
ax.set(xlabel="Rain (%)",ylabel="Outside minus inside (dollars)",ylim=(-103,70))
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "科學展只能預選一項時，列出三條平均分直線。逐一檢查交點有否被第三條線超越，再提出需要哪種觀眾資料。",
       "With one fixed activity at the science fair, write three mean-score lines. Check whether the third line overtakes each crossing and specify what audience evidence is needed.",
       "## 6　比較三條直線 · Compare three lines")
    code('trial-work','''def choose_one(scores, second_share):
    pass''')
    fit_report(md, code, "G5-10.3-P-06", "10.3", "交所有選擇區間、平手、資料需要和給老師的建議。",
               "Submit decision intervals, ties, data needs and a recommendation for the teacher.")


def orderlottery(md, code):
    md("intro", "假設訂貨前不知道需求。訂少在低、高需求分別得 6、−3，訂多則得 −2、9。店主先公布抽籤比例，需求不能看到抽籤結果後才改變。",
       "Demand is unknown at order time. Small earns 6 or −3 under low or high demand. Large earns −2 or 9. The shop announces a lottery. Demand cannot respond to the realised draw.")
    md("hook", "如果每種需求下平均都賺，是否每張訂單都賺？列出你最擔心的一格。",
       "If the mean is positive under each demand, does every order profit? Name the cell you fear most.",
       "## 1　風險屬於哪一層？ · Which risk remains?")
    code('prediction','''my_guess = ""''')
    md("explore", "large 是訂多的百分比。只抽一次。演算一百張等可能的籤只是為了算期望。",
       "Large is the percentage chance of a large order. Draw once. A hundred equally likely tickets provide a way to compute expectations.",
       "## 2　機會與訂量 · Chance versus quantity")
    code('inputs','''from fractions import Fraction as F
large = 45
if large not in (45,0,100):
    raise ValueError("試 45、0 或 100。Try 45, 0 or 100.")
p = F(large,100)
orders = [(6,-3),(-2,9)]
print(p)''')
    md("theory", "每種需求的期望先按抽籤概率加權，然後取兩個期望的較小值。另在所有可能抽中的實際訂單內找最低一格。",
       "Average over the lottery in each demand state and take the lower expectation. Separately find the lowest cell among orders the lottery can actually select.",
       "## 3　先平均還是先取小？ · Mean or minimum first?")
    code('model','''means = [(1-p)*s+p*l for s,l in zip(*orders)]
possible = [v for row,w in zip(orders,[1-p,p]) if w>0 for v in row]
print(*means)
print(min(means),min(possible))''')
    md("proof", "試用低、高需求權重 3/5、2/5。兩種訂量的加權分相同，所以任意抽籤下較小的狀態期望不會超過這個值。這些是用來證明界限的權重。",
       "Weight low and high demand by 3/5 and 2/5. Both orders have the same weighted score, so the smaller state mean under any lottery cannot exceed it. These weights certify a bound.",
       "## 4　核對順序 · Check the timing")
    code('check','''bounds = [F(3,5)*s+F(2,5)*l for s,l in orders]
assert bounds[0]==bounds[1]
assert min(possible)<=min(means)<=bounds[0]
print(bounds[0]-min(means))''')
    md("example", "圓點顯示抽籤前各需求下的平均。虛線標出最壞的實際單格。換成固定訂量時，兩種保底有何關係？",
       "Dots give means before the draw. Dashes show the worst possible realised cell. What happens to the two floors with one fixed order?",
       "## 5　比較兩種保底 · Compare the floors")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
ax.scatter(["Low","High"],list(map(float,means)),color=ink,s=70,label="State mean")
ax.axhline(min(possible),ls="--",color=accent,label="Worst cell")
ax.axhline(0,lw=.7,color="0.5")
ax.set(xlabel="Demand",ylabel="Score",ylim=(-4,10))
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "回到襟章訂單。先核對折扣對整張訂單的影響。比較固定訂量與秘密抽籤，再說明對手若看到結果，哪一個保證會失效。",
       "Return to the pins. Check how discounts apply to a whole order. Compare a fixed order and a private lottery. Explain which guarantee can fail if the realised draw is visible.",
       "## 6　改變觀測時點 · Change what is observed")
    code('trial-work','''def stock_certificates(payoffs):
    pass''')
    fit_report(md, code, "G5-10.3-P-08", "10.3", "交淨分表、兩種時序的保底、可驗算上界及風險說明。",
               "Submit payoffs, floors under both timings, a checkable upper bound and remaining risks.")


def checkpointbonus(md, code):
    md("intro", "校園尋郵票比賽中，尋寶隊選一個站（行），守方同時選一個查驗點（欄）。表內為尋寶隊淨分，尋寶隊要高分，守方要低分。先試一個三站的模擬。",
       "A campus stamp hunt has three stations. The hunters choose one station (row) while the guards simultaneously choose one checkpoint (column). The hunters maximise the net points shown. The guards minimise them.")
    md("hook", "站一遇到查驗點二時會獲加分。這一格的分數一直升，能保住的分數也會一直升嗎？先猜哪個查驗點會接替它成為站一最差的情況。",
       "Only station one at checkpoint two earns a bonus. Will the guaranteed score keep rising as the bonus grows? Guess which checkpoint might become the worst one for station one.",
       "## 1　加分有沒有限度？ · Does a bonus always help?")
    code('prediction','''my_limit = ""''')
    md("explore", "先看沒有加分的表，再把 bonus 改為 1 或 4。Python 首項編號是 0。table[0][1] 表示第一行第二欄。每次只改一項。",
       "Start with no bonus, then change bonus to 1 or 4. Python starts counting at 0, so table[0][1] is the first row and second column. Change one input at a time.",
       "## 2　只改一格 · Edit one score")
    code('inputs','''bonus = 0
if bonus not in (0,1,4):
    raise ValueError("試 0、1 或 4。Try 0, 1 or 4.")
table = [[6,2+bonus,5],[4,2,7],[8,-1,0]]
for row in table:
    print(row)''')
    md("theory", "先找每站最低分，取其中最大值 L。再找每欄最高分，取其中最小值 U。若守方不知道尋寶隊選哪站，這條欄把得分限制在 U 或以下。先手計 L 和 U。",
       "Find each station’s lowest score. Their maximum L is the best pure guarantee. Find each column’s highest score. Their minimum U caps the score even if the guards do not know the station. Compute L and U by hand.",
       "## 3　保底與上限 · Floors and caps")
    code('model','''floors = [min(row) for row in table]
caps = [max(row[j] for row in table) for j in range(3)]
L,U = max(floors),min(caps)
print(floors,caps)
print(L,U)''')
    md("proof", "選出保底最高的行與上限最低的欄，交格分數夾在 L 與 U 之間。兩界相等時，每個這樣的交格都是鞍點。反過來，鞍點必同時為本行最低和本欄最高。用程式逐格重查。",
       "A best floor row and a best cap column meet at a score between L and U. If the bounds coincide, each such intersection is a saddle. Conversely a saddle must be a row minimum and column maximum. Check every cell.",
       "## 4　上下界何時相遇？ · When do the bounds meet?")
    code('check','''saddles = []
for i in range(3):
    for j in range(3):
        if floors[i]==table[i][j]==caps[j]:
            saddles.append((i+1,j+1))
assert L<=U and bool(saddles)==(L==U)
print(saddles)''')
    md("example", "圓圈標出本行最低，方框標出本欄最高。重疊表示雙方單獨改選都不會改善。若找不到重疊，能否斷言隨機選擇也沒用？",
       "Circles show row minima and squares mark column maxima. Overlap means neither side can gain by switching alone. If no marks overlap, does that rule out randomised strategies?",
       "## 5　雙重記號 · Look for both marks")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
for i,row in enumerate(table):
    for j,score in enumerate(row):
        ax.text(j,i,str(score),ha="center",va="center",fontsize=13)
        if score==floors[i]:
            ax.scatter(j,i,s=720,facecolors="none",edgecolors=ink,linewidths=2)
        if score==caps[j]:
            ax.scatter(j,i,s=1350,marker="s",facecolors="none",edgecolors=accent,linewidths=2)
ax.plot([],[],"o",color=ink,mfc="none",label="Row minimum")
ax.plot([],[],"s",color=accent,mfc="none",label="Column maximum")
ax.set(xticks=range(3),xticklabels=["C1","C2","C3"],xlim=(-0.5,2.5),
       yticks=range(3),yticklabels=["R1","R2","R3"],ylim=(2.5,-0.5),
       xlabel="Checkpoint",ylabel="Station",title="Net points")
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "轉到四條配送路線。改分前後各找一次上下界，逐格畫出可改善的走法。先把行和欄的數量改成由輸入表決定。",
       "Move to four delivery routes. Find both bounds and draw improving moves before and after the change. Let the input table determine the numbers of rows and columns.",
       "## 6　從三站到四路 · From three stations to four routes")
    code('trial-work','''def inspect_routes(table):
    pass''')
    fit_report(md, code, "G5-10.4-P-08", "10.4", "交兩張移動圖、上下界及保留下來的原有配對，註明改分位置。",
               "Submit both movement diagrams, bounds and surviving pairs. Mark the changed cell.")


def allreplies(md, code):
    md("intro", "兩班玩配對遊戲，各自秘密選一張牌，再同時亮牌。甲班選行求高分，乙班選欄求低分。格內數字是甲班得分。",
       "Two classes secretly choose cards and reveal them together. Class A picks a row to maximise its score. Class B picks a column to minimise that score. Entries give A’s points.")
    md("hook", "若甲班可以換成兩張同樣好的牌，從一張較差的牌出發，應畫幾支箭頭？如果原有的牌已經同樣好呢？",
       "Suppose A can switch to either of two equally good best cards. How many arrows should leave an inferior card? What if the original card is just as good?",
       "## 1　平手怎樣畫？ · How do we show ties?")
    code('prediction','''my_rule = ""''')
    md("explore", "只改中央格。座標用第一個數表示行，第二個表示欄。程式用 0 起算，輸出時再加 1。試由右下角開始畫一次。",
       "Change only the centre. The first coordinate is the row and the second is the column. Code starts at 0 and adds 1 for display. Start drawing from the bottom right.",
       "## 2　中央格的變化 · Change the centre")
    code('inputs','''centre = 3
if centre not in (3,1,5):
    raise ValueError("試 3、1 或 5。Try 3, 1 or 5.")
scores = [[3,3,5],[3,centre,6],[-1,2,8]]
for row in scores:
    print(row)''')
    md("theory", "由每格出發。固定欄，甲班只在有嚴格改善時指向所有最高分。固定行，乙班只在有嚴格改善時指向所有最低分。終點列表為空，表示雙方都不能單獨改善。",
       "Start at each cell. In the same column, A points to all maxima only if they strictly improve the score. In the same row, B points to all minima only if they lower it. An empty list means neither side can improve alone.",
       "## 3　找齊最佳回應 · List every best reply")
    code('model','''arrows = {}
for i,row in enumerate(scores):
    for j,value in enumerate(row):
        col = [r[j] for r in scores]
        vertical = [(k+1,j+1) for k,v in enumerate(col) if v==max(col)>value]
        horizontal = [(i+1,k+1) for k,v in enumerate(row) if v==min(row)<value]
        arrows[i+1,j+1] = vertical+horizontal
stable = [cell for cell in arrows if not arrows[cell]]
print(arrows[3,3])
print(stable)
print(arrows)''')
    md("proof", "若有更好選擇，最佳回應必比原來好，至少有一支箭頭。沒有箭頭就等於同時達到行最低、欄最高。另用最佳保底行與最佳上限欄的所有交格覆查。",
       "If any switch helps, a best reply improves strictly, so at least one arrow exists. No outgoing arrow means a row minimum and a column maximum. Cross every best floor row with every best cap column as a second check.",
       "## 4　沒有箭頭代表甚麼？ · What does no exit mean?")
    code('check','''low = [min(r) for r in scores]
high = [max(c) for c in zip(*scores)]
pairs = [(i+1,j+1) for i in range(3) for j in range(3)
         if low[i]==max(low)==min(high)==high[j]]
assert pairs==stable
print(len(stable),sum(len(v) for v in arrows.values()))''')
    md("example", "橫軸依次列出九格。每支柱表示由該格出發的箭頭數。圈出柱高為零的格，再從終點列表重畫箭頭。相同高度一定有相同終點嗎？",
       "The nine positions follow row order. Each bar counts arrows leaving one cell. Circle cells with zero height and use the destination lists to redraw the moves. Do equal heights imply equal destinations?",
       "## 5　比較出口數目 · Count outgoing arrows")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
labels = [f"{i},{j}" for i,j in arrows]
counts = [len(v) for v in arrows.values()]
bars = ax.bar(labels,counts,color=ink)
for k,total in enumerate(counts):
    if total==0:
        ax.plot(k,0,"s",color=accent,ms=9)
ax.bar_label(bars,labels=[str(n) if n else "" for n in counts],padding=3)
ax.plot([],[],"s",color=accent,label="No improving move")
ax.set(xlabel="Cell (row, column)",ylabel="Outgoing arrows",ylim=(-0.3,4.8),yticks=range(5),
       title=f"Centre score = {centre}")
ax.legend(frameon=False,loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "三套配送規則要分開處理。保留全部並列的最佳回應。先在紙上畫箭頭，再用輸出覆查每一格。",
       "Treat the three delivery systems separately. Keep all tied best replies. Draw arrows on paper first and check each cell against the output.",
       "## 6　三套新規則 · Three new systems")
    code('trial-work','''def all_best_moves(scores):
    pass''')
    fit_report(md, code, "G5-10.4-P-09", "10.4", "交三張圖、各自的界與全部穩定配對，解釋若只取第一個會漏掉甚麼。",
               "Submit three diagrams, the bounds and all stable pairs. Explain what taking only the first match could miss.")


def entryfee(md, code):
    md("intro", "操場上兩隊玩搶旗。攻方選上路或下路，守方同時守左或右。四格記攻方毛分，攻方求高，守方求低。每局攻方另扣同一筆入場費。這個模擬先用毛分求策略，再考慮淨分。",
       "In a simulated flag game, attackers choose the upper or lower route as defenders choose left or right. The table gives gross attack points. Attackers maximise and defenders minimise. Subtract one fixed entry fee per round. Start with gross points.")
    md("hook", "如果無論雙方怎樣走都扣相同分數，你會改變選路概率嗎？若入場費超過最好的平均保證，你還能否保證正的平均淨分？",
       "Would you change your route probability if every possible outcome lost the same number of points? Could you still guarantee a positive mean net score if the fee exceeded the best mean gross guarantee?",
       "## 1　入場費改變策略嗎？ · Can a fee change strategy?")
    code('prediction','''my_prediction = ""''')
    md("explore", "兩行毛分是 (7,1) 和 (0,4)，次序是守左、守右。試把 fee 設為 2、3、5。每格先扣一次，往後別再扣。F 把兩個整數寫成準確分數。",
       "Gross points are (7,1) and (0,4), ordered by left and right defence. Try a fee of 2, 3 and 5. Deduct it once per cell. F turns two integers into an exact fraction.",
       "## 2　由毛分到淨分 · From gross to net")
    code('inputs','''from fractions import Fraction as F
fee = 2
if fee not in (2,3,5):
    raise ValueError("試 2、3 或 5。Try 2, 3 or 5.")
gross = [[7,1],[0,4]]
net = [[s-fee for s in row] for row in gross]
print(net)''')
    md("theory", "上路概率 p 使兩欄毛分相等時，7p = p + 4(1−p)。守左概率 q 使兩行毛分相等時，7q + (1−q) = 4(1−q)。兩式兩邊各減相同的費用仍然成立。交叉差法看兩行的分差 6 和 4，兩者方向相反。要抵消差距，上、下路權重取 4 比 6。兩欄的分差是 7 和 3，故守左、守右權重取 3 比 7。",
       "At upper probability p, equal gross scores against both columns give 7p = p + 4(1−p). At left probability q, equal scores for both rows give 7q + (1−q) = 4(1−q). Deducting the same fee on both sides preserves equality. Oddments use the opposite gaps. Across columns the two row gaps are 6 and 4 in opposite directions. Weights of 4 to 6 on upper and lower cancel them. The column gaps are 7 and 3, so weight left and right by 3 to 7.",
       "## 3　哪兩式保持相等？ · Which equalities survive?")
    code('model','''p,q = F(4,10),F(3,10)
def against_columns(t):
    return [t*net[0][j]+(1-t)*net[1][j] for j in range(2)]
def against_rows(t):
    return [t*a+(1-t)*b for a,b in net]
floor = min(against_columns(p))
cap = max(against_rows(q))
print(p,q)
print(floor,cap)''')
    md("proof", "固定一方的概率後，另一方的任何混合只會把兩種純回應的得分加權平均。若保底與上限一致便夾出博弈值。再逐格相乘，用獨立抽籤的四個概率核對。每個概率非負，得分卻可以為負。",
       "With one player’s probabilities fixed, a mixture of the other player’s two replies only averages their scores. Matching floor and cap pin down the value. Recompute it from four independent joint outcomes. Probabilities must be nonnegative, but scores can be negative.",
       "## 4　核對正負號 · Check the sign")
    code('check','''mean = sum(a*b*gross[i][j] for i,a in enumerate([p,1-p])
            for j,b in enumerate([q,1-q]))
assert mean-fee==floor==cap
print(mean,mean-fee,max(row[1] for row in net))''')
    md("example", "橫軸為上路概率。兩線各代表一種固定防守。找出交點和零分線。當整條線都在零以下，一個固定防守已能阻止正的期望。若沒有這種線，能否單靠這一點保證正分？",
       "Each line shows one fixed defence as upper-route probability varies. Locate the crossing and the zero line. A whole line below zero rules out a positive mean with just one defence. Does the absence of such a line guarantee a positive score?",
       "## 5　與零分線比較 · Compare with zero")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
for j,style,colour,name in [(0,"o-",ink,"Guard left"),(1,"s--",accent,"Guard right")]:
    ax.plot([0,1],[against_columns(t)[j] for t in (0,1)],style,color=colour,lw=2,label=name)
ax.axhline(0,color="#3d4656",ls=":",label="Zero")
ax.scatter(float(p),float(floor),color="#1f3140",s=55,zorder=4,label="Equal scores")
ax.set(xlabel="Upper route probability",ylabel="Expected net points",ylim=(-5.6,5.6),
       title=f"Fee = {fee} points")
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "回到逆風局。題目給的是淨分，不另扣費。先用一種固定防守嘗試反駁正分聲稱，再用兩種方法計算並交叉核對。",
       "Return to the game played from behind. Its scores are already net. Try to disprove the positive guarantee with one fixed defence, then calculate and compare two methods.",
       "## 6　查核一個聲稱 · Audit a claim")
    code('trial-work','''def test_positive_claim(net_scores):
    pass''')
    fit_report(md, code, "G5-10.5-P-06", "10.5", "提交固定防守的界、兩種方法得出的概率和有號期望，寫清每個數的意思。",
               "Submit a fixed-defence bound, probabilities by both methods and the signed expectation. Identify what each quantity means.")


def coinlabels(md, code):
    md("intro", "校隊模擬攻防，攻方選山路或橋路（行），守方同時選左或右（欄）。攻方想得高分，守方想壓低攻方得分。兩隊各有一袋十二張卡，各自獨立抽一張。標籤掉了，如何認出哪袋屬於哪隊？",
       "A school team simulates an attack. The attacker chooses the hill or bridge route (rows) while the defender picks left or right (columns). The attacker maximises points and the defender minimises them. Each side draws independently from its own bag of twelve cards. The labels fall off. Which bag belongs to whom?")
    md("hook", "若一袋卡是給守方用的，它應令守方兩個選擇同分，還是令攻方兩條路線同分？先寫下你要比較哪兩個平均。",
       "Should a bag designed for the defender equalise the defender’s two choices or the attacker’s two routes? Write down which means you would compare.",
       "## 1　先猜袋主 · Predict the owner")
    code('prediction','''my_two_means = ""''')
    md("explore", "山路遇守左、守右，攻方分別得 0、7 分。橋路相應得 4、−1 分。守方候選袋內有 left 張守左卡，其餘守右。試 5、8、10。每張卡被抽到的機會相同。",
       "Against left and right, the hill route earns 0 and 7, while the bridge route earns 4 and −1. The variable left counts cards marked left. The rest read right. Try 5, 8 and 10. Each card is equally likely.",
       "## 2　袋內有甚麼？ · Count the cards")
    code('inputs','''from fractions import Fraction as F
left = 5
if left not in (5,8,10):
    raise ValueError("試 5、8 或 10。Try 5, 8 or 10.")
q = F(left,12)
print(q,1-q)''')
    md("theory", "保持守方抽卡規則不變。若攻方每次走山路，平均是 7(1−q)。每次走橋路則是 4q−(1−q)。差為零時，攻方換路不會改變期望。先看差的正負。",
       "Fix the defence bag. Always choosing hill gives a mean of 7(1−q). Always choosing bridge gives 4q−(1−q). When the difference vanishes, switching routes cannot change the mean. Inspect its sign first.",
       "## 3　替對方比較兩條路 · Compare the opponent’s routes")
    code('model','''def hill(t):
    return 7*(1-t)
def bridge(t):
    return 4*t-(1-t)
gap = hill(q)-bridge(q)
print(hill(q),bridge(q))
print(gap)''')
    md("proof", "把全部十二張卡逐張計分再取平均。若改看攻方的袋，應固定山路卡張數，比較守左與守右。設 k 張山路卡，守左總分是 4(12−k)，守右總分是 7k−(12−k)。再用交叉差法核對。守左時兩行相差 4，守右時相差 8，要抵消差距，兩欄權重便是 8 比 4。",
       "Score all twelve cards one by one and average them. For an attack bag, fix the hill count and compare defending left with defending right. With k hill cards the two totals are 4(12−k) and 7k−(12−k). Check the defence bag by oddments. The two rows differ by 4 against left and 8 in the opposite direction against right. Give the columns weights 8 to 4 so the differences cancel.",
       "## 4　不靠小數驗算 · Check by enumeration")
    code('check','''hill_cards = [0]*left+[7]*(12-left)
bridge_cards = [4]*left+[-1]*(12-left)
assert F(sum(hill_cards),12)==hill(q)
assert F(sum(bridge_cards),12)==bridge(q)
hill_counts = [k for k in range(13) if 4*(12-k)==7*k-(12-k)]
print(hill_counts)
print(max(hill(q),bridge(q)))''')
    md("example", "每個點代表一個可行袋。直線只協助閱讀，半張卡不可用。垂直點線表示正在檢查的袋。留意在哪一點兩條路線相遇，再比較程式找到的山路卡張數。",
       "Each point is a feasible bag. Lines guide the eye, but half a card is not allowed. The vertical guide marks the bag under test. Compare the crossing with the hill count found by the code.",
       "## 5　兩袋的標籤 · Restore the labels")
    code('plot-work','''fig,ax = plt.subplots(figsize=(7.4,3.7),dpi=125,layout="constrained")
k = range(13)
ax.plot(k,[float(hill(F(j,12))) for j in k],"o-",color=ink,lw=2,ms=7,label="Hill route")
ax.plot(k,[float(bridge(F(j,12))) for j in k],"s--",color=accent,lw=2,ms=5,label="Bridge route")
ax.axvline(left,color="#3d4656",ls=":",label="Bag tested")
ax.set(xticks=k,xlabel="Left cards in defence bag",ylabel="Mean attack points")
ax.legend(frameon=False,bbox_to_anchor=(1,1))
plt.show()
plt.close(fig)''')
    md("exercise", "改用分析員的符號和分數。先寫明每個概率控制哪一方，分別驗算兩個標籤。列出錯配時對手實際會選的回應。",
       "Switch to the analyst’s symbols and scores. Identify the player behind each probability, test both labels and state which reply would exploit a misplaced label.",
       "## 6　從卡片到字母 · From cards to symbols")
    code('trial-work','''def audit_labels(table,first_row,first_column):
    pass''')
    fit_report(md, code, "G5-10.5-P-09", "10.5", "交兩組等值式、交叉差權重、概率範圍證明及數字反查。給每個量標上所屬玩家。",
               "Submit the two equalisation equations, oddment weights, probability bounds and a numerical check. Label every quantity by player.")


def bindingfee(md, code):
    md("intro", "兩社可自用或共享材料。得分表每格先列 A，再列 B。雙方同時選擇時，各自只看自己的分數。",
       "Clubs can keep or share materials. The first entry in each pair is A’s score and the second is B’s. In simultaneous play, each club compares its own scores.")
    md("hook", "若 B 已經共享，A 還有理由跟隨嗎？先寫下沒有協議時兩人會怎樣選擇。",
       "If B already shares, does A want to follow? Predict what each club will do without an agreement.",
       "## 1　改口的誘因 · Temptation")
    code('prediction','''my_prediction = ""''')
    md("explore", "A 可先付費鎖定一個規則，B 共享時 A 就共享，B 自用時 A 就自用。B 看得見規則。費用只從 A 的得分扣除。將 fee 依次改為 1、3、4。",
       "A can pay to commit to matching B. B sees this rule before deciding. Only A pays. Try fee values 1, 3 and 4.",
       "## 2　一筆固定費用 · A flat fee")
    code('inputs','''fee = 1
if fee not in (1, 3, 4):
    raise ValueError("使用建議數值。Try 1, 3, 4.")
table = [[(3, 3), (8, 1)], [(1, 8), (6, 6)]]
print(table)''')
    md("theory", "行與欄依次是自用、共享。索引由 0 開始。固定 B 時，檢查 A 自用是否比共享好。再固定 A 比較 B 的分數。all 要求每一次比較都成立。",
       "Both axes list keep, then share. Indexing starts at zero. Fix B and test whether A prefers keeping. Repeat for B with A fixed. The all function requires every comparison to hold.",
       "## 3　看誰可改選 · Who can switch?")
    code('model','''a_keeps = all(table[0][j][0] > table[1][j][0] for j in range(2))
b_keeps = all(table[i][0][1] > table[i][1][1] for i in range(2))
assert a_keeps and b_keeps
outside = table[0][0][0]
print(a_keeps, b_keeps, outside)''')
    md("proof", "鎖定後 B 只比較對角格第二個分數。若 B 的選擇唯一，A 能預計會落在哪一格。A 願意付費的條件是簽約後淨分至少與原結果一樣高。",
       "Once matching is binding, B compares second entries on the diagonal. With a unique best reply, A can anticipate the cell. Compare A’s net score with its original result.",
       "## 4　倒過來想 · Work backwards")
    code('check','''diagonal = [table[i][i] for i in range(2)]
assert diagonal[1][1] > diagonal[0][1]
net = diagonal[1][0] - fee
print(net, net - outside)''')
    md("plot", "水平虛線是 A 不簽約的分數。沿實線找出兩種安排一樣好的費用。若 A 可以反悔，哪一個比較要重做？",
       "The dashed line is A’s score without commitment. Find the fee where the alternatives tie. Which comparison changes if A can break the promise?",
       "## 5　找出臨界費用 · Locate the threshold")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
fees = list(range(6))
ax.plot(fees, [diagonal[1][0]-f for f in fees], "o-", color=ink, label="Matching")
ax.axhline(outside, color=accent, linestyle="--", label="No agreement")
ax.scatter(fee, net, s=125, facecolor="none", edgecolor="#20364d", linewidth=2, zorder=3)
ax.set(xlabel="Flat fee (points)", ylabel="A net points", xticks=fees)
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "現在以獨立題的新表計算。分開列出同時、先手及承諾分支。用另一個函數保留所有同分選擇。",
       "Start afresh with the task table. Separate simultaneous play, first moves and commitments. Retain all tied responses.",
       "## 6　換回題目 · Return to the task")
    code('trial-work','''def compare_moves(payoffs):
    pass''')
    fit_report(md, code, "G5-10.6-P-03", "10.6", "交代哪個回應有約束力、誰先行，及哪一個比較支持結論。",
               "Report who moves first, which responses bind and which comparison supports your conclusion.")


def visiblelead(md, code):
    md("intro", "校慶有兩個場館。A 決定在哪裏設攤，B 選擇場館提供音響。兩者各有自己的分數，會看見先行者不可更改的選擇。",
       "Two halls host a school festival. A places a booth and B sends sound equipment. They have different scores. The second player sees an irreversible choice.")
    md("hook", "B 偏愛西堂。當東堂得分夠高時，A 偏愛東堂。若兩人都想在同一場館，先公布的一方一定能如願嗎？",
       "B prefers West. A prefers East when the reward is high enough. If both want to meet, can the leader always secure their preferred outcome?",
       "## 1　先手是優勢嗎？ · Lead or follow")
    code('prediction','''my_prediction = ""''')
    md("explore", "先用 3，再用 5 和 7 作為兩人同在東堂時 A 的分數。每一橫行是 A 的一個選擇，每一欄是 B 的一個選擇。",
       "Try 3, 5 and 7 for A when both choose East. A chooses the row, B the column. Order is East then West.",
       "## 2　改變東堂評分 · East hall score")
    code('inputs','''reward = 3
if reward not in (3, 5, 7):
    raise ValueError("使用建議數值。Try 3, 5, 7.")
# 東堂和西堂 · East then West
table = [[(reward, 4), (0, 1)], [(1, 0), (5, 9)]]
print(table)''')
    md("theory", "若 A 先行，B 在同一行比較第二個數。反過來 A 在同一欄比較第一個數。輸出每個開局後跟隨者的所有最佳回應。",
       "If A goes first, B compares second entries along a row. If B leads, A compares first entries down a column. List all best replies after each opening.",
       "## 3　找跟隨者 · Find followers")
    code('model','''after_A = []
after_B = []
for i in range(2):
    b = [table[i][j][1] for j in range(2)]
    a = [table[j][i][0] for j in range(2)]
    after_A.append([j for j in range(2) if b[j] == max(b)])
    after_B.append([j for j in range(2) if a[j] == max(a)])
print(after_A, after_B)''')
    md("proof", "這裏兩名跟隨者都嚴格偏好跟對方去同一地點。A 先行時只需比較兩個對角格的第一個數。B 先行時比較第二個數。平手須保留所有開局。",
       "Both followers strictly prefer joining the leader here. A compares the first diagonal scores when leading and B compares the second scores when leading. Keep ties.",
       "## 4　先行者比較 · Compare openings")
    code('check','''assert after_A == after_B == [[0], [1]]
venues = ["East", "West"]
a_scores = [table[i][i][0] for i in range(2)]
best = [venues[i] for i in range(2) if a_scores[i] == max(a_scores)]
assert table[1][1][1] > table[0][0][1]
print(best)
print(max(a_scores), table[1][1][0])''')
    md("plot", "每組兩條棒是主導者不同時，A 可獲的分數。圖能否分辨誰在平手時選了哪一個場館？",
       "Each pair shows A’s payoff for the two orders of play. Can the graph alone identify the chosen venue at a tie?",
       "## 5　比較兩種次序 · Compare both orders")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
scores = [3, 5, 7]
ax.bar([k-.18 for k in scores], [max(k,5) for k in scores], .36, color=ink, label="A leads")
ax.bar([k+.18 for k in scores], [5]*3, .36, color=accent, label="B leads")
ax.axvline(reward, linestyle=":", color="#23384e")
ax.set(xticks=scores, ylim=(0,9), xlabel="East score for A", ylabel="Points for A")
ax.legend(ncol=2, frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "獨立練習未必是同地點最好。由實際得分重新計算跟隨者回應。不要沿用本例的對角假設。",
       "Meeting may not be best in the task. Recompute follower replies from the actual scores. Check the diagonal assumption again.",
       "## 6　更換博弈 · Change the game")
    code('trial-work','''def follower_replies(payoffs, leader):
    pass''')
    fit_report(md, code, "G5-10.6-P-04", "10.6", "交出兩棵決策樹並另列同時行動的穩定格。列明如何處理同分。",
               "Submit two decision trees and the stable cells in simultaneous play. Explain tie handling.")


def sharedhall(md, code):
    md("intro", "A 和 B 各自有十張票，當中部分寫東堂，其餘寫西堂。比較兩人各抽一張和兩人共用一張票。",
       "A and B each have ten tickets marked East or West. Compare independent draws with a single shared draw.")
    md("hook", "若兩袋票的組成完全一樣，兩人會不會一定相遇？先預測各有五張東堂票的情況。",
       "With identical bags, must the two teams meet? Predict the outcome with five East tickets in each bag.",
       "## 1　相同機會 · Same chances")
    code('prediction','''my_prediction = ""''')
    md("explore", "east 是每袋東堂票數，先試 5，再試 2 和 8。方括號中的項目是字串，乘整數可重複整份清單。",
       "Set east to 5, 2 and 8 in turn. The entries in brackets are strings. Multiplying a list by an integer repeats it.",
       "## 2　建立票袋 · Make the bags")
    code('inputs','''east = 5
if east not in (5, 2, 8):
    raise ValueError("使用建議數值。Try 5, 2, 8.")
tickets = ["E"] * east + ["W"] * (10 - east)
print(tickets)''')
    md("theory", "每人均勻抽取一張，兩次抽取獨立。兩層 for 迴圈列出所有等可能票對。兩地相同時，布林值 True 在 sum 中當作 1。",
       "Each team draws uniformly and independently. Nested loops visit all equally likely ticket pairs. In sum, a True comparison counts as one.",
       "## 3　算盡配對 · Count all pairs")
    code('model','''pairs = [(a,b) for a in tickets for b in tickets]
matches = sum(a == b for a,b in pairs)
print(matches, len(pairs), matches/len(pairs))''')
    md("proof", "若有 k 張東堂票，兩人選東堂有 k² 個票對，同選西堂有 (10 − k)² 個。共用一票時兩人的結果必然相同。",
       "With k East tickets there are k² East matches and (10 − k)² West matches. One common ticket always sends both teams to the same hall.",
       "## 4　重複是否必要？ · A shorter count")
    code('check','''assert matches == east**2 + (10-east)**2
shared = [(t,t) for t in tickets]
assert all(a == b for a,b in shared)
assert sum(a == "E" for a,b in pairs) == 10*east
print(len(shared), east/10)''')
    md("plot", "觀察獨立相遇率的最低點。改用共用票後，相遇率和各自去東堂的概率分別怎樣變？",
       "Find the lowest independent meeting rate. Under shared tickets, what changes about the match rate and each team’s probability of East?",
       "## 5　兩條曲線 · Two traces")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ks = list(range(11))
rate = [(k**2 + (10-k)**2)/100 for k in ks]
ax.plot(ks, rate, "o-", color=ink, label="Independent")
ax.plot(ks, [1]*11, "s--", color=accent, label="Shared")
ax.axvline(east, ls=":", color="#20364d")
ax.set(xticks=ks, ylim=(.4,1.08), xlabel="East tickets per bag", ylabel="Meeting probability")
ax.legend(loc="lower left", frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "獨立題須比較雙方得益。把四種場館組合的概率分別乘上每人的得分，再研究單方改選。",
       "For the task, multiply each of the four scores by the probability of its outcome for each team. Then check unilateral changes.",
       "## 6　從相遇到得分 · From meetings to scores")
    code('trial-work','''def expected_pair(table, first_chance, second_chance):
    pass''')
    fit_report(md, code, "G5-10.6-P-06", "10.6", "交兩個期望得分與相應策略。用一個偏離測試解釋策略是否穩定。",
               "Report the two expected scores and the strategies. Use a deviation test to explain stability.")


def firstbutton(md, code):
    md("intro", "校園機械人按掣比賽。A 在遠處嘗試，若成功就結束。A 失手後 B 才有一次近距離機會。只有一人成功時，A 成功得 1 分，B 成功令 A 得 −1 分，都失敗得 0。",
       "In a school robot contest A tries from far away. A success ends play. Only after an A miss does B try nearby. An A success pays A 1, a B success pays A −1 and two misses pay 0.")
    md("hook", "B 每次出手有八成成功率。若 A 更準，B 每輪成功的機會會改變嗎？",
       "B succeeds on 80% of its attempts. If A improves, does B’s success rate per round change?",
       "## 1　沒有出手 · No attempt")
    code('prediction','''my_prediction = ""''')
    md("explore", "early 是 A 的十個等可能讀數中成功的個數。依次試 4、2、7。除以十得到概率。B 的成功率只適用於已輪到 B 的情況。",
       "Try 4, 2 and 7 for early, the number of successful readings out of ten equally likely readings for A. Divide by ten. B’s rate is conditional on getting a turn.",
       "## 2　分母在哪 · Choose a denominator")
    code('inputs','''early = 4
if early not in (4, 2, 7):
    raise ValueError("使用建議數值。Try 4, 2, 7.")
a = early / 10
b = 8 / 10
print(a, b)''')
    md("theory", "設 A 成功概率為 a。B 有機會出手的概率是 1 − a，所以 B 每輪成功概率是 (1 − a) × 0.8。三個末端互斥。",
       "If A succeeds with probability a, B gets a turn with probability 1 − a. B wins with probability (1 − a) × 0.8 per round. The three leaves are mutually exclusive.",
       "## 3　乘上到達率 · Reach the branch")
    code('model','''leaves = [a, (1-a)*b, (1-a)*(1-b)]
mean = leaves[0] - leaves[1]
print([round(x, 3) for x in leaves])''')
    md("proof", "列出兩個獨立的十格讀數。A 成功時不理會第二個讀數。把每次得分相加再除以 100，應與分支計算吻合。",
       "Pair two independent ten-way readings. Ignore the second one when A succeeds. Divide the sum of scores by 100 and compare it with the branch calculation.",
       "## 4　百格覆核 · Check on a grid")
    code('check','''scores = []
for i in range(10):
    for j in range(10):
        if i < early:
            scores.append(1)
        elif j < 8:
            scores.append(-1)
        else:
            scores.append(0)
assert abs(sum(leaves)-1) < 1e-9
assert abs(sum(scores)/100-mean) < 1e-9
print(sum(scores))''')
    md("plot", "比較 A 成功、B 成功、都失手三條棒。若兩部機械人同時按掣，哪一條分支要拆開？",
       "Compare A successes, B successes and two misses. If both press simultaneously, which branch must split?",
       "## 5　讀懂橫棒 · Read the bars")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
bars = ax.barh(["A wins", "B wins", "Both miss"], leaves, color=[ink, accent, "#647680"])
ax.bar_label(bars, fmt="%.2f", padding=5)
ax.set(xlim=(0,1), xlabel="Probability per round")
ax.invert_yaxis()
plt.show()
plt.close(fig)''')
    md("exercise", "對每一對政策先確定最先出手者。分清實際出手時點和最初選的政策，再處理同時成功。",
       "Determine which robot actually tries first for each policy pair. Distinguish planned actions from realised timing. Handle simultaneous success explicitly.",
       "## 6　回到三個時點 · Three times")
    code('trial-work','''def play(row_policy, column_policy, chances):
    pass''')
    fit_report(md, code, "G5-10.7-P-03", "10.7", "交一棵有條件概率標籤的樹及表格。挑一個非對角格按路徑重算。",
               "Submit a tree with conditional probabilities and a table. Recalculate one off-diagonal entry path by path.")


def sealsets(md, code):
    md("intro", "展覽有五盒，其中兩盒有星章。抽查員在看見結果之前，均勻抽出若干個不同盒。先研究查到至少一個星章的機會。",
       "Two of five exhibition boxes hold stars. Inspectors choose a uniform subset of distinct boxes before seeing results. First study the chance of finding at least one star.")
    md("hook", "抽查盒一和盒二，次序對結果有影響嗎？把次序倒轉，能否當成另一個選擇？",
       "If boxes one and two are inspected, does their order matter? Is the reverse order a different choice?",
       "## 1　重複計數 · Double counting")
    code('prediction','''my_prediction = ""''')
    md("explore", "依次查 2、1、3 個盒。combinations 不會重複盒子，也不會把同一組再排一次。range(1,6) 給出 1 至 5。",
       "Inspect 2, 1 and 3 boxes in turn. combinations uses each box at most once and ignores order. range(1,6) gives 1 through 5.",
       "## 2　列出組合 · List subsets")
    code('inputs','''checks = 2
if checks not in (2, 1, 3):
    raise ValueError("使用建議數值。Try 2, 1, 3.")
from itertools import combinations
boxes = range(1, 6)
plans = list(combinations(boxes, checks))
print(len(plans))''')
    md("theory", "兩組盒子用 set 表示，符號 & 取共同元素。先固定星章在 1、4 號盒。按找到的數目分組，三組次數相加必為抽查方案總數。",
       "Use sets for boxes and & to keep their common members. Place the stars in boxes 1 and 4. Counts for zero, one and two hits must add up to the number of inspection plans.",
       "## 3　計交集 · Count overlaps")
    code('model','''def counts(pair):
    hits = [len(set(plan) & set(pair)) for plan in plans]
    return [hits.count(k) for k in range(3)]

freq = counts((1,4))
print(freq)''')
    md("proof", "抽查方案等可能。把兩個星章搬到任意一對盒，只等於把編號重新排列。用十種藏法核對分布不變。",
       "All inspection subsets are equally likely. Moving the stars to a different pair only relabels the boxes. Compare the distribution for all ten hiding pairs.",
       "## 4　換一個藏法 · Change the hiding pair")
    code('check','''assert all(counts(pair)==freq for pair in combinations(boxes,2))
assert sum(freq) == len(plans)
probabilities = [f/len(plans) for f in freq]
print(round(1-probabilities[0], 3))''')
    md("plot", "柱高是概率。先把各種命中次數除以該設定的方案總數。比較查到至少一個和兩個都查到的機會。",
       "Heights are probabilities. Divide each count by the total for the current setting. Compare at least one hit with finding both.",
       "## 5　數目與概率 · Counts and probability")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
bars = ax.bar([0,1,2], probabilities, color=[accent,ink,ink])
ax.bar_label(bars, fmt="%.2f")
ax.set(xticks=[0,1,2], xlabel="Stars found", ylabel="Probability", ylim=(0,1))
plt.show()
plt.close(fig)''')
    md("exercise", "獨立題的盒數和勝負條件不同。先列清雙方全部選擇，再比較事前決定與看過一次結果才決定。",
       "The task changes both the number of containers and the win condition. List both sets of choices, then distinguish advance decisions from decisions after an observation.",
       "## 6　改寫勝負規則 · A new win condition")
    code('trial-work','''def inspection_game(hidden_pairs, inspection_pairs):
    pass''')
    fit_report(md, code, "G5-10.7-P-06", "10.7", "交雙方矩陣，解釋是否需要知道對方選中的實際組合，並說明最優性如何驗證。",
               "Submit both matrices, explain whether actual opposing choices are visible and justify optimality.")


def detectclubs(md, code):
    md("intro", "兩社在第一輪都合作。第二輪須按規則行動，收到對方上一輪的合作記錄便合作，否則拒絕。兩份記錄能否送達彼此獨立。以下是課堂模擬，沒有量度真實社團。",
       "Both clubs cooperated in round one. Each must cooperate in round two exactly when it receives the other club’s record. Deliveries are independent. This is a classroom simulation.")
    md("hook", "如果只有 A 收到記錄，誰會合作？若單獨合作者失去所有得分，提高送達率是否必然更好？",
       "If only A receives a record, who cooperates? If a lone cooperator earns nothing, does better delivery always improve both scores?",
       "## 1　看清楚有用嗎？ · Clearer records")
    code('prediction','''my_prediction = ""''')
    md("explore", "每封記錄有十種等可能狀態，首 seen 種送達，試 4、8、10。按「皆收、只有 A 收、只有 B 收、皆失」排列得分對。",
       "For each record the first seen of ten equally likely states succeed. Try 4, 8 and 10. List score pairs in the order both, A only, B only, neither.",
       "## 2　四種結果 · Four outcomes")
    code('inputs','''seen = 4
if seen not in (4, 8, 10):
    raise ValueError("使用建議數值。Try 4, 8, 10.")
pay = [(9,9), (0,12), (12,0), (8,8)]
p = seen/10
print(p)''')
    md("theory", "設送達率為 p。四種概率是 p²、p(1 − p)、(1 − p)p、(1 − p)²。zip 將同一結果的概率和得分放在一起。",
       "With delivery probability p the four weights are p², p(1 − p), (1 − p)p and (1 − p)². zip pairs each weight with its score pair.",
       "## 3　只計第二輪 · Round two only")
    code('model','''def means(t):
    weights = [t*t, t*(1-t), (1-t)*t, (1-t)**2]
    return [sum(w*pair[j] for w,pair in zip(weights,pay)) for j in range(2)]

a,b = means(p)
print(round(a, 3), round(b, 3))''')
    md("proof", "只看 A。按四種結果展開可得 9p² + 12(1 − p)p + 8(1 − p)²。收集同類項後，與皆拒絕的 8 分差距為 p(5p − 4)。",
       "For A the mean is 9p² + 12(1 − p)p + 8(1 − p)². Collect terms. The difference from mutual refusal at 8 is p(5p − 4).",
       "## 4　用兩條路覆查 · Cross-check")
    code('check','''assert abs(a-b) < 1e-9
assert abs((a-8) - p*(5*p-4)) < 1e-9
print(round(a-8, 3))''')
    md("plot", "虛線是兩隊都拒絕的 8 分。沿曲線找出等於 8 的兩個概率。把其中一邊改成固定送達率後，兩隊還會同分嗎？",
       "The dashed line represents mutual refusal. Find both probabilities that yield 8. If one delivery rate stays fixed, must the means still agree?",
       "## 5　過了哪條線？ · Which side of the baseline?")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
xs = [k/100 for k in range(101)]
ax.plot(xs, [means(x)[0] for x in xs], color=ink, lw=2)
ax.axhline(8, ls="--", color=accent)
ax.plot([p], [a], "o", color="#193a50", ms=8)
ax.set(xlabel="Delivery probability for both clubs", ylabel="Mean points in round two", xlim=(-.03,1.03))
plt.show()
plt.close(fig)''')
    md("exercise", "獨立題改用新的得分與兩個不同概率。分開畫概率正方形的邊界及可共同抽籤的區域，檢查兩者何時不同。",
       "Use the task’s new scores and distinct probabilities. Plot the image of the probability square boundary and the region for shared lotteries separately. Compare them.",
       "## 6　由一條線到一個面 · From curve to region")
    code('trial-work','''def second_round(p, q, payoffs):
    pass''')
    md("reading", "原讀物可參閱 [UMAP 311 第 4 至 14 頁](https://files.eric.ed.gov/fulltext/ED221382.pdf)。圖形及校園情境為本課自編。",
       "For background see [UMAP 311, printed pages 4–14](https://files.eric.ed.gov/fulltext/ED221382.pdf). The graphs and school setting here are original.")
    fit_report(md, code, "G5-10.7-J-03", "10.7", "交兩個模型、兩幅圖與一項敏感度測試。區分履行規則與個別改選的誘因。",
               "Submit two models, two plots and a sensitivity check. Separate compliance from incentives to deviate.")


def sharingarea(md, code):
    md("intro", "兩隊分配場館，全年可按比例輪替。有效方案的得分是 (x,10 − x)，2 ≤ x ≤ 10。雙方只接受不低於原有分數的安排。每隊的分數差有實際意義。",
       "Teams time-share a venue over a year. Efficient plans pay (x,10 − x), with 2 ≤ x ≤ 10. Each team requires at least its fallback. Differences within each scale are meaningful.")
    md("hook", "如果 A 已保住 4 分，B 已保住 2 分，把總分平分是否等於平分改善量？先猜 A 的得分。",
       "A already secures 4 and B secures 2. Is splitting the total equally the same as splitting improvements equally? Predict A’s final score.",
       "## 1　如何比較？ · Compare proposals")
    code('prediction','''my_prediction = ""''')
    md("explore", "B 原有分數固定為 2。A 的 fallback 依次試 4、2、6。先在每 0.1 分一格的網格列出可接受的 x。",
       "B has a fallback of 2. Try A’s fallback at 4, 2 and 6. List acceptable x on a grid of tenths.",
       "## 2　原有分數 · Fallbacks")
    code('inputs','''fallback = 4
if fallback not in (4, 2, 6):
    raise ValueError("使用建議數值。Try 4, 2, 6.")
a, b = fallback, 2
xs = [k/10 for k in range(20,101) if a*10 <= k <= (10-b)*10]
print(xs[0], xs[-1])''')
    md("theory", "g = x − a 和 h = 10 − x − b 都要非負。先按網格找最大乘積，再問最佳點是否剛好落在網格上。",
       "Both g = x − a and h = 10 − x − b must be nonnegative. Find the largest product on the grid. Does the exact solution lie on that grid?",
       "## 3　增益乘積 · Product of gains")
    code('model','''areas = [(x-a)*(10-x-b) for x in xs]
best_x = xs[areas.index(max(areas))]
print(best_x, 10-best_x, max(areas))''')
    md("proof", "展開平方得 4gh = (g + h)² − (g − h)²。總增益固定，故 g = h 時乘積最大。先確認這點確實可行。",
       "Expanding squares gives 4gh = (g + h)² − (g − h)². With a fixed sum, equal gains maximise the product if the point is feasible.",
       "## 4　不用微積分 · No calculus")
    code('check','''equal_gain = (10-a-b)/2
target = a + equal_gain
assert 2 <= target <= 10 and 10-target >= b
assert abs(best_x-target) < 1e-9
assert abs(max(areas)-equal_gain**2) < 1e-9
print(equal_gain)''')
    md("plot", "實線只畫雙方都接受的部分。比較三次最高點的橫坐標和高度。網格驗算支持推導，不能獨自排除格點之間的解。",
       "The line covers only acceptable plans. Compare the location and height of the three peaks. A grid check supports the argument but cannot exclude optima between grid points.",
       "## 5　找最高處 · Read the peak")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(xs, areas, color=ink, lw=2)
ax.vlines(target, 0, max(areas), color=accent, linestyle="--")
ax.scatter([target], [max(areas)], color=accent, s=60)
ax.set(xlabel="A score", ylabel="Product of gains", xlim=(1.8,8.2), ylim=(-.3,10))
plt.show()
plt.close(fig)''')
    md("exercise", "獨立題的凸包不同。由題目四個方案先找有效邊界，再檢查增益與實現該點的抽籤。",
       "The task uses a different polygon. Find its efficient frontier first. Check the gains and a lottery that implements the chosen point.",
       "## 6　先找邊界 · Derive the frontier")
    code('trial-work','''def feasible_lotteries(points, disagreement):
    pass''')
    md("reading", "另可參閱 Straffin 的[仲裁補充文章](https://maa.org/wp-content/uploads/2025/04/Applications_of_Calculus.pdf#page=26)。與原書指定的書頁分開列出。",
       "See also Straffin’s [supplementary article on arbitration](https://maa.org/wp-content/uploads/2025/04/Applications_of_Calculus.pdf#page=26). This is a separate reading from the assigned book pages.")
    fit_report(md, code, "G5-10.7-J-04", "10.7", "交可行區、精確最大值證明、抽籤權重及原有分數改變後的比較。",
               "Submit the feasible set, an exact optimality proof, lottery weights and a comparison after changing the fallback.")


def reservefit(md, code):
    md("intro", "學校借用平台每隔一週記錄登記量。第 0、1 週有 50、80 人。第 2 週數據可能需要更正。",
       "A school platform records weekly totals. Weeks 0 and 1 have 50 and 80 sign-ups. The week 2 count may need revision.")
    md("hook", "只看三個數字，你覺得還可以用同樣速度增加多久？先寫下一個飽和值。",
       "How long could those gains continue? Write a possible saturation level before fitting.",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 latest 改成 125、110、120。列表 inv 記錄每期人數的倒數。索引 0 表示第一項。",
       "Try latest values of 125, 110 and 120. The list inv holds reciprocal counts. Index 0 means the first entry.",
       "## 2　探索 · Explore")
    code('inputs','''latest = 125
if latest not in (125, 110, 120):
    raise ValueError("使用建議數值。Try 125, 110, 120.")
counts = [50, 80, latest]
inv = [1 / n for n in counts]
print(inv)''')
    md("theory", "假設每週倒數 z 滿足 z 的新值等於 q 倍舊值加常數 b。相鄰兩個改變量相除就能求 q。據此推算下一週。",
       "Suppose each reciprocal z becomes q times the old value plus b. Divide successive changes to get q. Use the fitted rule to predict one more week.",
       "## 3　模型 · Model")
    code('model','''q = (inv[2] - inv[1]) / (inv[1] - inv[0])
b = inv[1] - q * inv[0]
assert 0 < q < 1 and b > 0
ceiling = (1 - q) / b
prediction = 1 / (q * inv[2] + b)
print(ceiling, prediction)''')
    md("proof", "若 0 < q < 1，倒數趨向固定值 b/(1−q)。把它再取倒數才得到人數上限。固定值若不為正，就不能宣稱有有限正容量。",
       "For 0 < q < 1 the reciprocal tends to b/(1−q). Invert that fixed point to obtain the ceiling. A nonpositive fixed point gives no finite positive capacity.",
       "## 4　簡證 · Justify")
    code('check','''assert abs((q * inv[1] + b) * latest - 1) < 1e-9
observed = 170
print(round(prediction - observed, 4))''')
    md("plot", "藍色叉號到第 3 週才觀測到。比較三次預測，哪一種量對資料更正敏感，下一週預測還是長期容量？",
       "The cross is observed only in week 3. Compare forecasts. Which is more sensitive to revisions, the next count or the long-run ceiling?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot([0,1,2], counts, "o-", color=ink, label="Fit data")
ax.plot([2,3], [latest, prediction], "o--", color=ink, label="Forecast")
ax.scatter(3, observed, c=accent, marker="x", s=110, label="Holdout")
ax.set(xlabel="Week", ylabel="Sign-ups", xticks=range(4))
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "回到獨立題，記下校準截止期，再比較五次保留觀測。不要用後期數字更改早期預測。",
       "Return to the task. Record the cutoff, then evaluate the five held-out observations without refitting the earlier forecast.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def forecast(history, horizon):
    pass''')
    fit_report(md, code, "G5-11.1-P-04", "11.1", "說明截止時間、假設、預測誤差和容量估算是否穩定。",
               "Report the cutoff, assumptions, forecast errors and stability of the ceiling.")


def lowerbarrier(md, code):
    md("intro", "讀書會用連續量 x 表示每期活躍程度。低於 12 時，願意留下的人越來越少。模型只描述 x 非負的時段。",
       "A reading group uses a continuous activity index x. Below 12, participation fades. The model is defined only for nonnegative activity.")
    md("hook", "從 6 出發，曲線會慢慢靠近零，還是有限時間便到零？",
       "Starting at 6, does the curve approach zero gradually or reach it in finite time?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "依次把 start 設為 6、12、18。函數 rate(x) 回傳當下每月的改變速度。",
       "Set start to 6, 12 and 18. The function rate(x) returns the instantaneous change per month.",
       "## 2　探索 · Explore")
    code('inputs','''start = 6
if start not in (6, 12, 18):
    raise ValueError("使用建議數值。Try 6, 12, 18.")
import math
def rate(x):
    return (48 - x) * (x - 12) / 72
print(rate(start))''')
    md("theory", "用 x′=(48−x)(x−12)/72。令 z=(x−12)/(48−x)，微分後得 z′=z/2。以 z 的指數曲線還原 x。",
       "Use x′=(48−x)(x−12)/72. Setting z=(x−12)/(48−x) gives z′=z/2 by differentiation. Recover x from its exponential.",
       "## 3　模型 · Model")
    code('model','''z0 = (start - 12) / (48 - start)
stop = 2 * math.log(-0.25 / z0) if start < 12 else math.inf
def activity(t):
    if t >= stop:
        return 0.0
    z = z0 * math.exp(t / 2)
    return (12 + 48*z) / (1 + z)
print(activity(0), activity(2))''')
    md("proof", "在零處，z=−1/4。求第一次達到這個值的時刻，之後按約定停止。這一步先於代入公式，避免跨過分母為零的位置。",
       "At zero, z equals −1/4. Solve for its first arrival and stop there by convention. Check the boundary before evaluating the formula to avoid a later zero denominator.",
       "## 4　簡證 · Justify")
    code('check','''assert abs(activity(0) - start) < 1e-10
assert rate(0) < 0
print(activity(8), rate(0))''')
    md("plot", "曲線若碰到底部後變平，那一段是額外規則。檢查 rate(0)，它與平直段一致嗎？",
       "A flat segment along the bottom is an added rule. Does rate(0) agree with it?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
times = [j / 50 for j in range(401)]
ax.plot(times, [activity(t) for t in times], color=ink, lw=2.8, label="Activity")
ax.axhline(12, color=accent, linestyle="--", label="Threshold")
if math.isfinite(stop):
    ax.axvline(stop, color="#343f50", linestyle=":", label="First zero")
ax.set(xlabel="Month", ylabel="Activity index", ylim=(-2,52))
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "回到題目的容量和門檻，補上初值大於容量的情形，並檢查轉移後有沒有跨過門檻。",
       "Use the task capacity and threshold. Include a start above capacity and check whether a transfer crosses the threshold.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def check_boundary(initial, capacity, threshold):
    pass''')
    fit_report(md, code, "G5-11.1-P-07", "11.1", "區分微分方程適用區間和停止規則，解釋為何要另列平衡初值。",
               "Separate the interval of the equation from the stopping convention. Discuss equilibrium starts.")


def cartfit(md, code):
    md("intro", "在模擬軌道上，速度以格每秒表示，距離以格表示。感應器可能在起點加上一段固定誤差。",
       "A simulated track measures speed in squares per second and distance in squares. Its sensor may add a fixed offset.")
    md("hook", "若儀器多報兩格，估計的減速強度會偏高還是偏低？",
       "If the sensor adds two squares, will the estimated deceleration be too high or too low?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "改動 bias，把誤差加到三次讀數。zip 逐對配合速度和距離。",
       "Change bias to shift all three readings. The zip function pairs each speed with its distance.",
       "## 2　探索 · Explore")
    code('inputs','''bias = 0
if bias not in (0, 2, -1):
    raise ValueError("使用建議數值。Try 0, 2, -1.")
speed = [3, 6, 9]
x = [v*v/2 for v in speed]
distance = [s/3 + bias for s in x]
print(list(zip(speed, distance)))''')
    md("theory", "停止前的速度圖是三角形。面積 d=v²/(2a)。設 x=v²/2，則 d 對 x 的斜率是 1/a，並非 a。",
       "The speed triangle has area d=v²/(2a). With x=v²/2 the slope of distance against x is the reciprocal of a.",
       "## 3　模型 · Model")
    code('model','''slope = sum(s*d for s,d in zip(x,distance)) / sum(s*s for s in x)
estimated = 1/slope
print(slope, estimated)''')
    md("proof", "強制過原點時，令 d−mx 的加權和 Σx(d−mx) 為零。斜率若再變 c，殘差平方和增加 c²Σx²，因為交叉項為零。",
       "Force the line through zero and set the weighted sum Σx(d−mx) to zero. A slope change c adds c²Σx² to squared error because the cross term vanishes.",
       "## 4　簡證 · Justify")
    code('check','''residuals = [d - slope*s for s,d in zip(x,distance)]
balance = sum(s*r for s,r in zip(x,residuals))
assert abs(balance) < 1e-8
print(residuals)''')
    md("plot", "看各點離開擬合線的垂直方向。低速和高速讀數會不會偏向相反方向？",
       "Look vertically from the fit to each dot. Do residuals at low and high speeds point in opposite directions?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot([0,45], [0,45*slope], color=ink, label="Fit through zero")
ax.scatter(x, distance, color=accent, s=60, edgecolor="#2e3945", label="Sensor", zorder=4)
ax.vlines(x, distance, [s*slope for s in x], colors="#354259", linestyles=":")
ax.set(xlabel="Half squared speed (squares²/s²)", ylabel="Glide distance (squares)")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "回到題目，把兩種速度單位統一。逐點檢查殘差，判斷哪一個量受量度原點影響。",
       "Return to the task. Convert both speed scales to the same unit. Inspect individual residuals and explain sensitivity to the measurement origin.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def fit_motion(speed_cm_s, distance_cm):
    pass''')
    fit_report(md, code, "G5-11.3-P-01", "11.3", "交代單位、比例關係、估計量和誤差方向。",
               "Give the units, proportional relationship, estimate and error direction.")


def slicespeed(md, code):
    md("intro", "一部遊戲小車由質量 8 減到 4。每減少一小份，速度的改變量等於該份質量乘 1.5，再除以當刻質量。",
       "A game cart drops from mass 8 to 4. Each tiny loss changes speed by 1.5 times the lost mass divided by the current mass.")
    md("hook", "同一小份質量在開始或結束時，哪次令速度改變較多？",
       "Does the same small loss change speed more near the start or the end?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "pieces 控制分份數目。列表 masses 包含起點與終點，所以比份數多一。",
       "The number of portions is pieces. The list masses includes both endpoints and has one more element than the portion count.",
       "## 2　探索 · Explore")
    code('inputs','''pieces = 4
if pieces not in (4, 8, 32):
    raise ValueError("使用建議數值。Try 4, 8, 32.")
import math
dm = 4 / pieces
masses = [8 - j*dm for j in range(pieces + 1)]
print(masses[:3], masses[-1])''')
    md("theory", "每段開始時車較重，用它當分母得到下估。改用末端較小的質量就得到上估。列表切片 [:-1] 捨去最後一項。",
       "The heavier starting mass gives a lower estimate. Using the lighter end gives an upper estimate. The slice [:-1] omits the final value.",
       "## 3　模型 · Model")
    code('model','''lower = sum(1.5*dm/m for m in masses[:-1])
upper = sum(1.5*dm/m for m in masses[1:])
print(lower, upper)''')
    md("proof", "上下兩個和式的中間項互相消去，差為 1.5 乘每份質量再乘 (1/4−1/8)。份數加倍，差縮小一半。對數值必須落在兩者中間。",
       "The middle terms cancel. The gap is 1.5 times the portion size times (1/4−1/8). Doubling the count halves the gap. The logarithmic value must lie between the sums.",
       "## 4　簡證 · Justify")
    code('check','''exact = 1.5*math.log(8/4)
assert lower < exact < upper
assert abs(upper - lower - 1.5*dm*(1/4 - 1/8)) < 1e-10
print(exact, upper - lower)''')
    md("plot", "兩條階梯夾住倒數曲線。橫軸向右是累計減少的量，與剩餘質量相反。",
       "Two staircases bound the reciprocal curve. The horizontal axis measures cumulative loss and runs opposite to remaining mass.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
loss = [8-m for m in masses]
y = [1.5/m for m in masses]
ax.step(loss, y, where="post", color=ink, label="Lower")
ax.step(loss, y, where="pre", color=accent, label="Upper")
grid = [j/50 for j in range(201)]
ax.plot(grid, [1.5/(8-t) for t in grid], color="#364350", linestyle="--", label="Rate")
ax.set(xlabel="Cumulative loss (game mass)", ylabel="Speed change per unit lost")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "獨立題要求由守恆式開始。先交代每個速度相對於誰，再建立自己的分份核對。",
       "In the independent problem start with conservation. Identify the reference frame of each speed before building a new check.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def bound_change(initial, final, relative_speed, parts):
    pass''')
    fit_report(md, code, "G5-11.3-P-02", "11.3", "列出上下估、精確式與反過來代入的核對。",
               "Give both bounds, the exact expression and a reverse substitution check.")


def positivepath(md, code):
    md("intro", "正指標滿足 y′=y−3√y，只容許 y>0。以 z=√y 代入時，z 也必須為正。",
       "An index obeys y′=y−3√y and is defined only for y>0. The substitution z=√y also requires a positive z.")
    md("hook", "若 z 變為負數，再平方會不會讓圖看起來仍然合理？",
       "When z turns negative, could squaring still make the graph look plausible?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "讓 initial 取 4、9、16。math.sqrt 回傳非負平方根。先比較它與 3。",
       "Try initial values of 4, 9 and 16. Compare the nonnegative root from math.sqrt with 3.",
       "## 2　探索 · Explore")
    code('inputs','''initial = 4
if initial not in (4, 9, 16):
    raise ValueError("使用建議數值。Try 4, 9, 16.")
import math
z0 = math.sqrt(initial)
print(z0)''')
    md("theory", "由 y=z² 得 2zz′=z(z−3)。因 z>0 可約去 z，得到 z′=(z−3)/2。解為 3 加上起始偏差乘 exp(t/2)。",
       "Writing y=z² gives 2zz′=z(z−3). Cancel z since it is positive. For z′=(z−3)/2 the solution is 3 plus the initial gap times exp(t/2).",
       "## 3　模型 · Model")
    code('model','''def root(t):
    return 3 + (z0-3)*math.exp(t/2)
end = 2*math.log(3/(3-z0)) if z0 < 3 else math.inf
def valid(t):
    return root(t)**2 if t < end else None
print(valid(0), valid(3))''')
    md("proof", "起點低於 9 時，解 z=0 找到時間上界。用 None 記錄不合定義的時間點，這和輸出零有甚麼分別？",
       "Below 9, solve z=0 for the endpoint. How does using None to mark invalid times differ from reporting zero?",
       "## 4　簡證 · Justify")
    code('check','''assert valid(0) == initial
if math.isfinite(end):
    assert valid(end) is None
    assert abs(root(end)) < 1e-10
print(end)''')
    md("plot", "實線保留有效解。如果有虛線，它只是平方所得的延伸。取延伸段一點檢查原方程。",
       "The solid line shows valid values. Any dashed continuation is a formal square. Test one point there against the equation.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
times = [j/60 for j in range(181)]
ax.plot(times, [valid(t) for t in times], color=ink, label="Valid path", lw=2.5)
if math.isfinite(end):
    ax.plot(times, [root(t)**2 if t>=end else None for t in times], "--", color=accent, label="Invalid continuation")
    ax.scatter(end, 0, s=65, facecolor="white", edgecolor=ink, zorder=4)
ax.set(xlabel="Time", ylabel="Index", ylim=(0,None))
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "題目換了係數。列出新的變數變換和解的區間，分別在端點前後驗證。",
       "The task changes the coefficients. Derive the transformation and interval again. Test on both sides of the endpoint.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def positive_interval(y0):
    pass''')
    fit_report(md, code, "G5-11.4-P-05", "11.4", "說明何時可以約分，何時必須停止，附一個數值核對。",
               "Explain where cancellation is valid and when to stop. Supply a numerical check.")


def fieldturn(md, code):
    md("intro", "某服務指標的每週變化率為 y′=y(9−y)(y−3)/18。正負號告訴我們移動方向。",
       "A service index follows y′=y(9−y)(y−3)/18. The sign gives the direction of change per week.")
    md("hook", "從 2、3、4 出發，三條曲線是否都靠近同一水平？",
       "Will trajectories starting at 2, 3 and 4 approach the same level?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "改動 seed，先把三個因子各自的正負列成表格，再讀取程式輸出。",
       "Change seed. List the signs of all three factors before checking the output.",
       "## 2　探索 · Explore")
    code('inputs','''seed = 2
if seed not in (2, 3, 4):
    raise ValueError("使用建議數值。Try 2, 3, 4.")
def f(y):
    return y*(9-y)*(y-3)/18
print(f(seed))''')
    md("theory", "同一高度的斜率相同。函數 f 將高度變成斜率。用 0、3、9 把狀態軸切開，每段只取一點測試。",
       "All points at the same height have equal slope. The function f converts height into slope. Split at 0, 3 and 9 and test one point per interval.",
       "## 3　模型 · Model")
    code('model','''tests = [1, 5, 10]
print([1 if f(y) > 0 else -1 for y in tests])
assert all(f(y)==0 for y in (0,3,9))''')
    md("proof", "每段內因子都不變號。這個光滑方程的解具唯一性，不能穿過平衡解。程式用小步畫出近似走勢。",
       "Each factor keeps its sign within an interval. Solution uniqueness for this smooth equation prevents crossing an equilibrium. Small steps give a numerical sketch.",
       "## 4　簡證 · Justify")
    code('check','''ys = [seed]
for j in range(600):
    y = ys[-1]
    ys.append(y + 0.01*f(y))
assert all(0 <= y <= 9 for y in ys)
print(ys[-1])''')
    md("plot", "虛線標出不穩定的平衡。把 seed 改成 3，觀察整條曲線而非只看終點。",
       "The dashed line marks an unstable equilibrium. Set seed to 3 and inspect the entire path, including the starting point.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot([i/100 for i in range(601)], ys, color=ink, linewidth=2.5, label="Step 0.01")
ax.axhline(3, color=accent, linestyle="--", label="Threshold")
ax.scatter([0],[seed], s=60, color="#283c4c", zorder=3)
ax.set(xlabel="Week", ylabel="Service index", ylim=(-0.4,10))
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "改用獨立題的三個因子。畫方向場並標出平衡點，分開交代長期趨勢和有限時間估計。",
       "Use the three factors in the assigned task. Plot a slope field and label equilibria. Distinguish limiting behaviour from finite-time estimates.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def sketch_rates(initial_values, horizon):
    pass''')
    fit_report(md, code, "G5-11.4-P-09", "11.4", "寫出每段斜率符號和步長檢查。另交代剛好在平衡點起步的情形。",
               "Report the signs and a step-size check. Include starts exactly at equilibrium.")


def thresholdmargin(md, code):
    md("intro", "排班系統可借出整數個人手單位。只有剩餘量嚴格超過門檻，系統才會恢復到容量 25。",
       "A roster lends whole staff units. It recovers to capacity 25 only if the remainder strictly exceeds a threshold.")
    md("hook", "剩下剛好等於門檻，算不算保證恢復？",
       "Does equality guarantee recovery?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "available 是原有量。試 17、18、19。門檻在 5 至 8 之間，包括兩端。",
       "Try starting amounts of 17, 18 and 19. The threshold may be anywhere from 5 to 8 inclusive.",
       "## 2　探索 · Explore")
    code('inputs','''available = 17
if available not in (17, 18, 19):
    raise ValueError("使用建議數值。Try 17, 18, 19.")
threshold = 8
loans = list(range(available + 1))
print(loans)''')
    md("theory", "借出後的變化率為 f(x)=x(25−x)(x−m)/100。當 0<x<25，正負只由 x−m 決定。",
       "After lending use f(x)=x(25−x)(x−m)/100. For 0<x<25 the sign depends only on x−m.",
       "## 3　模型 · Model")
    code('model','''def margin(loan):
    return available - loan - threshold
safe = [h for h in loans if margin(h) > 0]
best = max(safe)
print(best, available-best)''')
    md("proof", "剩餘量固定時，最大門檻最難越過。列出所有可行整數，再測試最大值加一，檢查嚴格不等式。",
       "With the remainder fixed the largest threshold is hardest to clear. List feasible integers and test one beyond the maximum.",
       "## 4　簡證 · Justify")
    code('check','''assert margin(best)>0 and margin(best+1)==0
print(margin(best), margin(best+1))''')
    md("plot", "每個圓點是一項方案。空心圈標出剛好碰到門檻的方案。零增長和回到高水平有甚麼分別？",
       "Each marker is a plan. An open circle marks equality. How does zero growth differ from recovery?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.axhline(0, color=accent, linestyle="--")
ax.scatter(loans, [margin(h) for h in loans], color=ink, label="Margin")
ax.scatter(best+1, 0, s=90, facecolor="white", edgecolor="#283c4c", label="Equality", zorder=3)
ax.set(xlabel="Loan (units)", ylabel="Remainder minus threshold")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "把獨立題的初值和門檻組合放入同一張表，另做一個沒有內部門檻的模型。",
       "Tabulate the assigned combinations of starting states and thresholds. Add a model without an interior threshold.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def robust_limit(starts, thresholds):
    pass''')
    fit_report(md, code, "G5-11.4-P-11", "11.4", "交代為何只看某個端點就足夠，並給緊鄰的失敗方案。",
               "Show why one endpoint suffices. Give the adjacent failure.")


def afterpulse(md, code):
    md("intro", "展板每次補光 30 格，四分鐘減半。只在下一次補光之前讀數。",
       "A pulse adds 30 units. The display halves in four minutes. Read it just before the next pulse.")
    md("hook", "谷值達到極限的四分之三，和嚴格超過它，要等同樣久嗎？",
       "Will reaching three quarters of the limiting low take as many cycles as strictly exceeding it?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "gap 是兩次補光相隔的分鐘數。試 2、4、8。列表 lows 從第零輪開始，append 在末端記下一次結果。",
       "Set gap to 2, 4 and 8 minutes. The list lows starts at cycle zero. append adds the next reading.",
       "## 2　探索 · Explore")
    code('inputs','''gap = 2
if gap not in (2, 4, 8):
    raise ValueError("使用建議數值。Try 2, 4, 8.")
r = 2 ** (-gap / 4)
lows = [0.0]
for cycle in range(1, 9):
    lows.append(r * (lows[-1] + 30))
print(lows[:3])''')
    md("theory", "先加 30 再乘保留率 r。若谷值不再改變，它必須滿足 L = r(L + 30)。",
       "Add 30 before multiplying by retention r. An unchanging low satisfies L = r(L + 30).",
       "## 3　模型 · Model")
    code('model','''limit = 30 * r / (1 - r)
fraction = [v / limit for v in lows]
first = next(n for n in range(9) if fraction[n] > 0.75 + 1e-12)
print(limit, first)''')
    md("proof", "以 L 減去更新式，每輪餘差乘 r。用 1−rⁿ 檢查累積比例。接近相等時用小容差避免將捨入當成越界。",
       "Subtract the update from L. Each gap shrinks by r. Check the fraction with 1−rⁿ. Use a small tolerance to protect equality against rounding.",
       "## 4　簡證 · Justify")
    code('check','''for n, f in enumerate(fraction):
    assert abs(f - (1 - r**n)) < 1e-12
print(fraction[first - 1], fraction[first])''')
    md("plot", "橫軸是輪數。哪一個點剛好在虛線上？改用分鐘時，要把橫座標乘甚麼？",
       "The horizontal axis counts cycles. Which point lands on the dashed line? How do you convert cycles to minutes?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(range(9), fraction, "o-", color=ink, label="Pre-pulse fraction")
ax.axhline(0.75, color=accent, ls="--", label="Target")
ax.set(xlabel="Cycle", ylabel="Fraction of limiting low", ylim=(-0.05,1.08))
ax.legend(frameon=False, loc="lower right")
plt.show()
plt.close(fig)''')
    md("exercise", "把設定換成獨立題的條件。列出首次越界與前一輪的比例。",
       "Use the separate exercise settings. Show the first crossing and the preceding fraction.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def crossing(interval, half_life, fraction):
    pass''')
    fit_report(md, code, "G5-11.2-P-03", "11.2", "用嚴格不等式和相鄰兩輪的讀數，說明何時首次越界。",
               "Justify the first crossing with a strict inequality and two neighbouring readings.")


def delaycurve(md, code):
    md("intro", "每次按掣後，展板由暗轉亮，三分鐘後達到 10 格，再慢慢變暗。",
       "After each press the board gradually brightens, peaks at 10 after three minutes and fades.")
    md("hook", "最後一次按掣後，合計亮度一定再等三分鐘才達峰嗎？",
       "Must the combined light peak exactly three minutes after the last press?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "period 是按掣間距，試 2、4、6。函數 pulse 的 s 是按掣以後的時間。s 為負代表尚未按掣。",
       "Try periods of 2, 4 and 6. The argument s of pulse is elapsed time since a press. Negative s means it has not happened yet.",
       "## 2　探索 · Explore")
    code('inputs','''period = 2
if period not in (2, 4, 6):
    raise ValueError("使用建議數值。Try 2, 4, 6.")
import math
def pulse(s):
    return 0.0 if s < 0 else 10 * s/3 * math.exp(1 - s/3)
print(pulse(-1), pulse(0), pulse(3))''')
    md("theory", "假設各束光互不干擾，合計值就是四個平移後的函數相加。用 0.1 分鐘的網格搜尋最後一個峰。",
       "Assume independent contributions. Add four shifted curves and search for the last peak on a grid spaced by 0.1 minute.",
       "## 3　模型 · Model")
    code('model','''def total(s):
    return sum(pulse(s + j * period) for j in range(4))
times = [j / 10 for j in range(81)]
best = max(times, key=total)
print(best, total(best))''')
    md("proof", "在最後按掣以後，總和可寫成 exp(−s/3) 乘一次式，導數的零點決定峰位。用更細的網格核對。",
       "After the last press the sum is exp(−s/3) times a linear function. Its derivative locates the peak. Recheck with a finer grid.",
       "## 4　簡證 · Justify")
    code('check','''fine = max((j / 100 for j in range(801)), key=total)
assert total(fine) + 1e-10 >= total(best)
print(fine, total(fine))''')
    md("plot", "對照最後一束及總和的最高點。曲線橫軸由最後一次按掣起算。",
       "Compare the fourth pulse with the total. Time starts at the last press.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(times, [total(t) for t in times], color=ink, label="Sum")
ax.plot(times, [pulse(t) for t in times], color=accent, ls="--", label="Last pulse")
ax.scatter([best], [total(best)], color=ink)
ax.set(xlabel="Minutes after last press", ylabel="Light units")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "改用題目的脈衝和觀察窗，分開報告採樣最高點和連續峰值。",
       "Use the task pulse and window. Distinguish sampled and continuous peaks.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def delayed_sum(elapsed, period, peak_time):
    pass''')
    fit_report(md, code, "G5-11.2-P-07", "11.2", "說明線性疊加何時合理，並量度網格加密造成的改變。",
               "Explain when superposition applies and quantify the effect of refinement.")


def darkstop(md, code):
    md("intro", "展板從 ln 2 開始，以 k exp(C) 的速率下降。當讀數降到零就熄滅。",
       "A board starts at ln 2 and fades at rate k exp(C). It switches off at zero.")
    md("hook", "如果下降速率隨亮度減小，是否永遠達不到零？",
       "If the fading rate slows down, will the reading ever reach zero?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "試三個 k 值 0.05、0.1、0.2。exp 和 log 分別計算自然指數及自然對數。",
       "Try k values of 0.05, 0.1 and 0.2. exp and log compute the natural exponential and logarithm.",
       "## 2　探索 · Explore")
    code('inputs','''k = 0.05
if k not in (0.05, 0.1, 0.2):
    raise ValueError("使用建議數值。Try 0.05, 0.1, 0.2.")
import math
initial = math.log(2)
z0 = math.exp(-initial)
print(z0)''')
    md("theory", "把讀數 C 換成 z = exp(−C)。由 z′ = −zC′ 得 z′ = k，於是 z 按直線增加。",
       "Set z = exp(−C). Since z′ = −zC′, we have z′ = k and z increases linearly.",
       "## 3　模型 · Model")
    code('model','''def raw(t):
    return -math.log(z0 + k*t)
stop = (1 - z0) / k
print(stop, raw(12))''')
    md("proof", "C = 0 時 z = 1。計算抵達時刻，並驗證還原後的初值與終值。",
       "At C = 0 we have z = 1. Find the arrival time and verify both endpoint readings.",
       "## 4　簡證 · Justify")
    code('check','''assert abs(raw(0) - initial) < 1e-12
assert abs(raw(stop)) < 1e-12
print(raw(stop/2))''')
    md("plot", "在零點後兩條曲線分開。哪一條需要添加停止規則？",
       "Which curve needs an additional stopping rule after the two paths diverge?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
time = [i/10 for i in range(121)]
ax.plot(time, [raw(t) for t in time], color=accent, ls="--", label="Formula")
ax.plot(time, [max(0, raw(t)) for t in time], color=ink, label="Board")
ax.axvline(stop, color="#374559", ls=":")
ax.set(xlabel="Minute", ylabel="Reading")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "在新題中疊加重複補光。先在變換空間描述一次跳升，再寫週期末遞推。",
       "For repeated pulses in the new task first express one jump in the transformed state. Then give the end-of-cycle recurrence.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def pulse_map(z, jump, duration, rate):
    pass''')
    fit_report(md, code, "G5-11.2-P-08", "11.2", "檢查整段過程是否符合非負約束，標明超出範圍的處理。",
               "Check nonnegativity over the whole interval and state your boundary convention.")


def turnsteps(md, code):
    md("intro", "一個舞台動畫的高度滿足 y′ = 2t−1，從 y(0) = 2 出發。只記錄首 1.5 秒。",
       "A stage animation follows y′ = 2t−1 from y(0) = 2. Watch its first 1.5 seconds.")
    md("hook", "起初向下，甚麼時候才改向上？粗網格能準確看見轉折嗎？",
       "When does the descending motion reverse? Can a coarse grid locate the turn?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "試 3、6、12 步。每一格寬度 h 是總時間除以總步數。",
       "Try 3, 6 and 12 steps. Divide the duration by the number of steps to get h.",
       "## 2　探索 · Explore")
    code('inputs','''n = 3
if n not in (3, 6, 12):
    raise ValueError("使用建議數值。Try 3, 6, 12.")
h = 1.5 / n
def slope(t):
    return 2*t - 1
print(h, slope(0))''')
    md("theory", "用每步起點的斜率乘時間，逐次加到高度。不要把斜率本身當成高度。",
       "Multiply the starting slope by the duration of each step and add that change to the height. A slope is not a height.",
       "## 3　模型 · Model")
    code('model','''times = [j*h for j in range(n + 1)]
y = [2.0]
for t in times[:-1]:
    y.append(y[-1] + h*slope(t))
print(y[-1])''')
    md("proof", "微分 t²−t+2 可還原斜率。真實增量每步比 Euler 多 h²，總差為 nh²。",
       "Differentiate t²−t+2 to recover the slope. Each exact increment exceeds Euler by h², giving total error nh².",
       "## 4　簡證 · Justify")
    code('check','''def exact(t):
    return t*t - t + 2
error = exact(1.5) - y[-1]
assert abs(error - n*h*h) < 1e-12
print(error)''')
    md("plot", "比較曲線與折線的最低點。哪些時刻會出現水平線段？",
       "Compare the minima. At which time does a horizontal segment appear?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
fine = [i/100 for i in range(151)]
ax.plot(fine, [exact(t) for t in fine], color=accent, ls="--", label="Exact")
ax.plot(times, y, "o-", color=ink, label="Euler")
ax.set(xlabel="Seconds", ylabel="Height")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "回到題目的非線性斜率，完整列出各步起點、斜率及終點。",
       "Use the nonlinear slope in the task and record each start, slope and endpoint.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def trajectory(t0, y0, step, count):
    pass''')
    fit_report(md, code, "G5-11.5-P-04", "11.5", "報告前幾步，保留內部精度，另在同一終點比較半步長結果。",
               "Report the first steps with unrounded internal values. Halve the step size at the same endpoint.")


def compoundgrid(md, code):
    md("intro", "模擬工具箱起初有 100 點。每年按固定比例連續增長，先研究一年的期末點數。",
       "A simulated toolbox starts with 100 credits. Investigate one year of growth at a constant relative rate.")
    md("hook", "每個小步獲得的增量更少，為何點數反而可能更高？",
       "Why can smaller increments leave more credits at the end?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "試 rate = 0.05、0.1、0.2。n 是每年的更新次數，迴圈中的每個 n 都從 100 點開始。",
       "Try rates of 0.05, 0.1 and 0.2. Each update count n starts again at 100.",
       "## 2　探索 · Explore")
    code('inputs','''rate = 0.05
if rate not in (0.05, 0.1, 0.2):
    raise ValueError("使用建議數值。Try 0.05, 0.1, 0.2.")
import math
counts = [1, 2, 4, 10, 100, 1000, 10000]
def repeated(n):
    v = 100.0
    for j in range(n):
        v *= 1 + rate/n
    return v
print(repeated(2))''')
    md("theory", "每次將點數乘 1 + rate/n。先重複相乘，再用 log1p 計算 ln(1+x)，避免很小的增量被捨去。",
       "Multiply by 1 + rate/n at each update. Use log1p for ln(1+x) to retain small increments.",
       "## 3　模型 · Model")
    code('model','''def stable(n):
    return 100 * math.exp(n * math.log1p(rate/n))
target = 100 * math.exp(rate)
gaps = [target - stable(n) for n in counts]
print(target, stable(10))''')
    md("proof", "ln(1+x) 小於 x，其中 x 為正。因此有限次更新的結果小於連續解。核對重複乘法與對數算法。",
       "For positive x, ln(1+x) is smaller than x. Hence finite updates stay below continuous growth. Cross-check the logarithmic calculation.",
       "## 4　簡證 · Justify")
    code('check','''for n in counts:
    assert abs(repeated(n) - stable(n)) < 1e-8
assert min(gaps) > 0
print(gaps[-1])''')
    md("plot", "兩軸都以倍數顯示。更新次數增加十倍，差距約縮小多少？",
       "Both axes are logarithmic. How does the gap change when the update count grows tenfold?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.loglog(counts, gaps, "o-", color=ink)
ax.set(xlabel="Updates per year", ylabel="Gap to continuous total")
ax.grid(alpha=0.28, which="major")
plt.show()
plt.close(fig)''')
    md("exercise", "回到獨立題，分清年增長率與每步倍率。解釋為甚麼不同算法在同一更新次數應一致。",
       "Distinguish the annual rate from the step multiplier in the task. Explain why two implementations with the same update count should agree.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def credit_total(start, rate, count):
    pass''')
    fit_report(md, code, "G5-11.5-P-07", "11.5", "報告更新次數、差距與計算精度，指出比較時保持不變的量。",
               "Report update counts, gaps and precision. Identify quantities kept fixed.")


def twoslopes(md, code):
    md("intro", "訊號滿足 y′ = −y/2，初值 8。把首六小時分成幾步，比較兩個用到終點斜率的方法。",
       "A signal follows y′ = −y/2 from 8. Compare two methods using an endpoint slope over six hours.")
    md("hook", "用一步預測的終點和真正解出的終點，會給出相同倍率嗎？",
       "Will a predicted endpoint and an implicitly solved endpoint give the same multiplier?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "設總步數 n 為 2、3、6。每步長 h，先存下 z = h/2。",
       "Use 2, 3 or 6 steps. With spacing h, store z = h/2 first.",
       "## 2　探索 · Explore")
    code('inputs','''n = 2
if n not in (2, 3, 6):
    raise ValueError("使用建議數值。Try 2, 3, 6.")
import math
h = 6 / n
z = h / 2
print(h, z)''')
    md("theory", "Heun 用 Euler 預測值計算第二個斜率。隱式梯形直接用未知的下一值，所以先要解方程。",
       "Heun uses the Euler prediction to form the second slope. The implicit trapezoid uses the unknown next value itself.",
       "## 3　模型 · Model")
    code('model','''predictor = [8.0]
trapezoid = [8.0]
for j in range(n):
    old = predictor[-1]
    guess = old - z * old
    predictor.append(old - z*(old + guess)/2)
    trapezoid.append(trapezoid[-1]*(1 - z/2)/(1 + z/2))
print(predictor[-1], trapezoid[-1])''')
    md("proof", "設當前值 v、新值 w。把 w = v−z(v+w)/2 移項，再將計算結果代回等式檢查。",
       "For current v and next w, rearrange w = v−z(v+w)/2. Check the equation by substitution.",
       "## 4　簡證 · Justify")
    code('check','''for v, w in zip(trapezoid, trapezoid[1:]):
    assert abs(w - v + z*(v + w)/2) < 1e-12
print(8 * math.exp(-3))''')
    md("plot", "哪一條曲線在精確解上方？觀察第一步的差異，再看終點。",
       "Which curve is above the exact path? Inspect the first step and the endpoint.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
time = [j*h for j in range(n+1)]
fine = [j/20 for j in range(121)]
ax.plot(fine, [8*math.exp(-t/2) for t in fine], color="#344554", ls=":", label="Exact")
ax.plot(time, predictor, "s--", color=ink, label="Heun")
ax.plot(time, trapezoid, "o-", color=accent, label="Implicit")
ax.set(xlabel="Hours", ylabel="Signal")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "題目改用依賴時間的係數。分別寫出步首和步尾係數，再整理未知量。",
       "The exercise uses a time-dependent coefficient. Write both endpoint coefficients before isolating the unknown.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def time_step(t, y, h):
    pass''')
    fit_report(md, code, "G5-11.5-J-03", "11.5", "並列算法與誤差，說明哪項斜率來自預測，哪項由方程解出。",
               "Compare errors. Identify which slope is predicted and which is solved.")


def offgrid(md, code):
    md("intro", "模擬儲水量滿足 y′ = (10−y)²/10，初值 2。每一分鐘更新一次，但觀察時刻在首分鐘之內。",
       "Storage follows y′ = (10−y)²/10 from 2. Updates occur once per minute. The observation lies inside the first minute.")
    md("hook", "縮短最後一步和沿弦插值，在哪種算法一定相同？",
       "For which method must a shorter step agree with interpolation along the chord?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 target 設成 0.25、0.5、0.75。先看 Euler 的結果。",
       "Choose target 0.25, 0.5 or 0.75. Start with Euler.",
       "## 2　探索 · Explore")
    code('inputs','''target = 0.25
if target not in (0.25, 0.5, 0.75):
    raise ValueError("使用建議數值。Try 0.25, 0.5, 0.75.")
def rate(y):
    return (10 - y)**2 / 10
def euler(h):
    return 2 + h * rate(2)
print(euler(target))''')
    md("theory", "Heun 另算預測終點的斜率。比較直接走到目標與先走一整步再插值。",
       "Heun recomputes the slope at a predicted endpoint. Compare stepping directly to the target and interpolating a full step.",
       "## 3　模型 · Model")
    code('model','''def heun(h):
    return 2 + h * (rate(2) + rate(euler(h))) / 2
def chord(h):
    return 2 + h * (heun(1) - 2)
print(heun(target), chord(target))''')
    md("proof", "Euler 在整步內只用起點斜率，所以同一直線上的兩個算法相等。Heun 用到隨步長改變的預測點。",
       "Euler uses just the starting slope across the step. The two evaluations coincide on that line. Heun changes the predicted state with the step size.",
       "## 4　簡證 · Justify")
    code('check','''assert abs(euler(target) - (2 + target*(euler(1)-2))) < 1e-12
def exact(t):
    return 10 - 1/(1/8 + t/10)
print(exact(target))''')
    md("plot", "比較同一時刻的兩個點。用精確值再判斷誤差，避免憑圖猜測。",
       "Compare both points at one time and use the exact value to measure the error.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
time = [j/100 for j in range(101)]
ax.plot(time, [exact(t) for t in time], color="#384250", ls=":", label="Exact")
for f, label, c in [(heun, "Short step", ink), (chord, "Chord", accent)]:
    ax.plot(time, [f(t) for t in time], color=c, label=label)
    ax.scatter([target], [f(target)], color=c)
ax.set(xlabel="Minute", ylabel="Storage")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "對新題的每種方法明確記下觀察時間和取值法。若結果超過容量，先核對步長。",
       "State the sampling convention for each method in the task. If a value overshoots capacity, check the step size.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def sample(t, step, method):
    pass''')
    fit_report(md, code, "G5-11.5-J-05", "11.5", "列明最後一步長度、插值方式及評估誤差時採用的參考值。",
               "Give the last step, interpolation method and reference used to measure error.")


def lostconstant(md, code):
    md("intro", "把 y′ = (y−1)² 視為偏差指標的變化率。研究同一條規則下三條不同起點的軌跡。",
       "Study three trajectories of a deviation index evolving by y′ = (y−1)².")
    md("hook", "在 1 出發時，變化率為零。它能一直停留在 1 嗎？",
       "The rate is zero at 1. Can the path stay there?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "initial 分別取 0、1、2。Python 的 if 可以在做除法以前識別特殊情況。",
       "Try initial values 0, 1 and 2. Use if to catch the exceptional case before dividing.",
       "## 2　探索 · Explore")
    code('inputs','''initial = 0
if initial not in (0, 1, 2):
    raise ValueError("使用建議數值。Try 0, 1, 2.")
def rate(y):
    return (y - 1)**2
print(rate(initial))''')
    md("theory", "令 u = y−1。當 u 不為零，1/u 的變化率恒為 −1。因此 1/u 從初值沿直線下降。",
       "Let u = y−1. Where u is nonzero, 1/u has constant slope −1. The reciprocal moves on a straight line.",
       "## 3　模型 · Model")
    code('model','''def state(t):
    u = initial - 1
    if u == 0:
        return 1.0
    if 1 - t*u <= 0:
        raise ValueError("越過分支 · Outside this branch")
    return 1 + 1/(1/u - t)
print(state(0), state(0.5))''')
    md("proof", "微分後檢查符號。用左右鄰近的兩個讀數估算斜率，核對方程右端。",
       "Check the sign by differentiation. Estimate the slope from nearby readings on both sides and compare it with the equation.",
       "## 4　簡證 · Justify")
    code('check','''eps = 1e-5
slope = (state(0.5 + eps) - state(0.5 - eps))/(2*eps)
assert abs(slope - rate(state(0.5))) < 1e-7
print(rate(state(0.5)))''')
    md("plot", "圖只畫到 0.8。將起點由 0 改成 2，曲線都上升，長期行為卻有甚麼不同？",
       "The plot stops at 0.8. Starts at 0 and 2 both rise. How do their long-term behaviours differ?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
time = [j/100 for j in range(81)]
ax.axhline(1, color=accent, ls="--", label="Equilibrium")
ax.plot(time, [state(t) for t in time], color=ink, label="State")
ax.scatter([0], [initial], color=ink)
ax.set(xlabel="Time", ylabel="State", ylim=(-0.25, 6.5))
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "在題目中改用另一個平衡值與倍率。寫出被除去的常數解，逐一代回。",
       "Use the new equilibrium and coefficient in the exercise. Recover any constant solution lost to division and check each case.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def separate(initial, centre, factor, time):
    pass''')
    fit_report(md, code, "G5-11.6-P-01", "11.6", "寫明所選的時間區間，說明為何分母不會等於零。",
               "State the time interval and explain why the denominator stays nonzero.")


def partsturn(md, code):
    md("intro", "模擬累計得分 F 的斜率為 ln(a/x)，其中 x 為正。把 F(1) 定為零。",
       "A cumulative score F has slope ln(a/x) for positive x. Set F(1) to zero.")
    md("hook", "斜率在下降，分數一定也在下降嗎？",
       "If the slope decreases, must the score decrease?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 peak 設為 2、3、4。比較 rate(1) 和 rate(6) 的正負。",
       "Set peak to 2, 3 or 4. Compare the signs of rate(1) and rate(6).",
       "## 2　探索 · Explore")
    code('inputs','''peak = 2
if peak not in (2, 3, 4):
    raise ValueError("使用建議數值。Try 2, 3, 4.")
import math
def rate(x):
    return math.log(peak/x)
print(rate(1), rate(6))''')
    md("theory", "分部積分時令 u = ln(a/x)，dv = dx。因此 du = −dx/x，v = x。兩個負號消去，原函數是 x ln(a/x) + x。",
       "Integrate by parts with u = ln(a/x) and dv = dx. Then du = −dx/x and v = x. The two minus signs give x ln(a/x) + x.",
       "## 3　模型 · Model")
    code('model','''def primitive(x):
    return x*rate(x) + x
def score(x):
    return primitive(x) - primitive(1)
print(score(peak), score(6))''')
    md("proof", "以乘法法則微分第一項時多出 −1，恰由第二項抵消。扣除 x = 1 的值來滿足初值。",
       "Differentiating the first term gives an extra −1, cancelled by the second. Subtract the value at x = 1 to match the initial condition.",
       "## 4　簡證 · Justify")
    code('check','''assert score(peak - 0.1) < score(peak) > score(peak + 0.1)
assert score(1) == 0
print(rate(peak))''')
    md("plot", "虛線標出速率過零的位置。核對左右的讀數是否都比峰值小。",
       "The dashed line marks zero slope. Compare both neighbouring scores to the peak.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
x = [j / 20 for j in range(20, 121)]
ax.plot(x, [score(v) for v in x], color=ink)
ax.axvline(peak, color=accent, ls="--")
ax.scatter([peak], [score(peak)], color=accent)
ax.set(xlabel="Input x", ylabel="Cumulative score")
plt.show()
plt.close(fig)''')
    md("exercise", "題目另有因變量的指數因子。先分離，再檢查反求對數時可使用的區間。",
       "The task adds an exponential factor in the dependent variable. Separate variables and check the interval for taking a logarithm.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def positive_interval(parameter, constant):
    pass''')
    fit_report(md, code, "G5-11.6-P-13", "11.6", "說明何時分數增加及下降，區分極值與定義域端點。",
               "Explain where the score rises or falls. Distinguish the extremum from a domain endpoint.")


def doublepole(md, code):
    md("intro", "在 x 大於 1 的區間，拆解 a/[x(x−1)²]。一個因子出現了兩次。",
       "Decompose a/[x(x−1)²] on x greater than 1. A factor occurs twice.")
    md("hook", "只保留兩個不同根各一項，能否還原原式？",
       "Can one term per distinct root reconstruct the expression?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "factor 是分子，依次試 1、2、4。選取幾個不在極點的值比較。",
       "Try numerators 1, 2 and 4. Test several points away from the poles.",
       "## 2　探索 · Explore")
    code('inputs','''factor = 1
if factor not in (1, 2, 4):
    raise ValueError("使用建議數值。Try 1, 2, 4.")
import math
def original(x):
    return factor / (x*(x - 1)**2)
print(original(2))''')
    md("theory", "通分 A/x + B/(x−1) + C/(x−1)²。代入 0 與 1 比較分子可得 A=C=a，二次項抵消需要 B=−a。",
       "Clear the denominators in A/x + B/(x−1) + C/(x−1)². Substitution into the numerator at 0 and 1 gives A=C=a. Cancelling the quadratic term requires B=−a.",
       "## 3　模型 · Model")
    code('model','''def incomplete(x):
    return factor/x - factor/(x - 1)
def complete(x):
    return incomplete(x) + factor/(x - 1)**2
print(complete(1.5), complete(2))''')
    md("proof", "前兩項積分給對數。第三項給 −a/(x−1)，微分後檢查符號。",
       "The first two integrals give logarithms. The third gives −a/(x−1). Differentiate it to verify the sign.",
       "## 4　簡證 · Justify")
    code('check','''def primitive(x):
    return factor * (math.log(x/(x - 1)) - 1/(x - 1))
for t in [1.25, 1.5, 2, 3]:
    assert abs(original(t) - complete(t)) < 1e-10
eps = 1e-5
assert abs((primitive(2+eps)-primitive(2-eps))/(2*eps)-original(2)) < 1e-7
print(primitive(3)-primitive(2))''')
    md("plot", "虛線故意漏掉重根項。靠近 1 時誤差在變大還是縮小？",
       "The dashed curve omits the repeated term on purpose. Does the error grow near 1?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
x = [j/100 for j in range(130, 401)]
ax.plot(x, [original(t) for t in x], color=ink, label="Original")
ax.plot(x, [incomplete(t) for t in x], color=accent, ls="--", label="Missing term")
ax.set(xlabel="Input x", ylabel="Rate")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "把分母改成題內的因式，自行求出三個係數，再積分及回代。",
       "Use the task factors. Find all three coefficients, integrate and substitute back.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def partial_fractions(x, a, b, c):
    pass''')
    fit_report(md, code, "G5-11.6-P-21", "11.6", "列出不可跨越的點。驗證係數時比較分子多項式及數值。",
               "List the excluded points. Check the numerator identity and test numerical values.")


def logwindow(md, code):
    md("intro", "從 exp(y) = c−sin(x²) 反求 y。今天只追蹤由零開始的第一段曲線。",
       "Recover y from exp(y) = c−sin(x²). Follow the first continuous piece starting at zero.")
    md("hook", "右方保持有限，是否已保證 y 存在？",
       "Is a finite right side enough for y to exist?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "試 offset = 0.25、0.5、1。asin 是正弦的反函數，輸出弧度。",
       "Try offsets 0.25, 0.5 and 1. asin gives the inverse sine in radians.",
       "## 2　探索 · Explore")
    code('inputs','''offset = 0.25
if offset not in (0.25, 0.5, 1):
    raise ValueError("使用建議數值。Try 0.25, 0.5, 1.")
import math
def inside(x):
    return offset - math.sin(x*x)
print(inside(0))''')
    md("theory", "先求最小正界點 b = √asin(c)。將 x 限於 0 ≤ x < b。先檢查 x 再計算 log。",
       "Find the first positive boundary b = √asin(c). Restrict x to 0 ≤ x < b and check it before taking log.",
       "## 3　模型 · Model")
    code('model','''edge = math.sqrt(math.asin(offset))
def state(x):
    if not 0 <= x < edge:
        raise ValueError("區間外 · Outside the interval")
    return math.log(inside(x))
print(edge, state(edge/2))''')
    md("proof", "以指數還原右方，並用 y′ = −2x cos(x²)/exp(y) 核對。即使函數只觸及零也要排除該點。",
       "Exponentiate to recover the right side and verify y′ = −2x cos(x²)/exp(y). Even a zero without a sign change is excluded.",
       "## 4　簡證 · Justify")
    code('check','''t = edge/2
eps = 1e-5
slope = (state(t+eps)-state(t-eps))/(2*eps)
assert abs(math.exp(state(t))*slope + 2*t*math.cos(t*t)) < 1e-7
print(math.exp(state(0)))''')
    md("plot", "觀察靠近界點時的下降速度。圖中最後一點只是樣本，界點用虛線表示。",
       "Inspect the drop near the boundary. The last sample lies before the dashed boundary.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
x = [j*edge/200 for j in range(200)]
ax.plot(x, [state(t) for t in x], color=ink)
ax.axvline(edge, ls="--", color=accent, label="Excluded boundary")
ax.set(xlabel="Input x", ylabel="Recovered y", xlim=(0, 1.35))
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "題目另有線性項。分離變數後先找正值區間，才寫出顯式解。",
       "The new task adds a linear term. Determine the positive interval after separation before writing the explicit solution.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def positive_piece(x, constant):
    pass''')
    fit_report(md, code, "G5-11.6-P-31", "11.6", "記錄區間、界點和代回誤差，分清側極限與端點值。",
               "Report the interval, boundary and substitution error. Distinguish the one-sided limit from an endpoint value.")


def blowclock(md, code):
    md("intro", "簡化模型 y′ = y² 從正值出發。比較三個初值的可用時間。",
       "The model y′ = y² starts positive. Compare its lifetime at three starting values.")
    md("hook", "起點加倍，達到無界增長所需的時間會延長嗎？",
       "Does doubling the initial value extend the time before blow-up?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 initial 設為 1、2、4。倒數初值就是 1/initial。",
       "Set initial to 1, 2 or 4. Its reciprocal is 1/initial.",
       "## 2　探索 · Explore")
    code('inputs','''initial = 1
if initial not in (1, 2, 4):
    raise ValueError("使用建議數值。Try 1, 2, 4.")
deadline = 1 / initial
print(deadline)''')
    md("theory", "令 v = 1/y，由鏈式法則得 v′ = −1。直線 v 降至零的時刻不能再除。",
       "Set v = 1/y. The chain rule gives v′ = −1. Division fails when that straight line reaches zero.",
       "## 3　模型 · Model")
    code('model','''def y(t):
    if t >= deadline:
        raise ValueError("到達界點 · Beyond this branch")
    return 1/(deadline - t)
print(y(deadline/2), y(0.9*deadline))''')
    md("proof", "檢查 (1/y) + t 是否固定，分別取可用時間的一半和十分之九。",
       "Check the invariant (1/y) + t halfway and nine tenths through the available time.",
       "## 4　簡證 · Justify")
    code('check','''for f in [0, 0.5, 0.9]:
    t = f * deadline
    assert abs(1/y(t) + t - 1/initial) < 1e-12
print(y(0))''')
    md("plot", "虛線是限制時刻，曲線在虛線以前結束。比較初值改變後橫軸如何壓縮。",
       "The dashed line marks the limiting time. Compare the horizontal compression as the initial value changes.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
time = [j*deadline/100 for j in range(96)]
ax.plot(time, [y(t) for t in time], color=ink, label="Finite branch")
ax.axvline(deadline, color=accent, ls="--", label="Boundary")
ax.set(xlabel="Time", ylabel="State", xlim=(0,1.1))
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "新題右端含時間及兩個狀態因子。列平衡解，代入初值，再找第一次分母為零的時刻。",
       "The new rate involves time and two state factors. List equilibria, impose the initial condition and locate the first zero denominator.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def maximal_interval(t0, state0):
    pass''')
    fit_report(md, code, "G5-11.6-P-38", "11.6", "給出包含初始點的最大有效區間，指出哪些邊界來自原方程。",
               "Find the maximal interval containing the initial point. Identify exclusions from the original equation.")


def curvedweight(md, code):
    md("intro", "展板的模擬讀數滿足 y′ + t y = 2t，從 t = 0 開始。目標讀數是 2。",
       "A simulated display follows y′ + t y = 2t from t = 0. Its target reading is 2.")
    md("hook", "三條曲線剛開始時斜率都是零，它們會一直重合嗎？",
       "Three starting slopes are zero. Must the paths stay together?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 start 改成 0、2、5。weight(t) 回傳一個隨時間改變的倍率。",
       "Try starts of 0, 2 and 5. The function weight(t) returns a time-dependent multiplier.",
       "## 2　探索 · Explore")
    code('inputs','''start = 0
if start not in (0, 2, 5):
    raise ValueError("使用建議數值。Try 0, 2, 5.")
import math
def weight(t):
    return math.exp(t*t/2)
print(weight(0), weight(1))''')
    md("theory", "把 y−2 視為偏差。由於 μ = exp(t²/2) 滿足 μ′ = tμ，乘法法則讓 μ(y−2) 的導數變成零。",
       "The deviation is y−2. With μ = exp(t²/2), we have μ′ = tμ. The product rule makes the derivative of μ(y−2) zero.",
       "## 3　模型 · Model")
    code('model','''def state(t):
    return 2 + (start - 2)/weight(t)
print(state(0), state(1), state(2))''')
    md("proof", "由初值決定常數，逐點乘回倍率檢查。再用鄰近兩點估計斜率。",
       "Fix the constant using the initial condition. Multiply back at several times and check a slope using nearby points.",
       "## 4　簡證 · Justify")
    code('check','''for t in [0, 0.5, 1, 2]:
    assert abs(weight(t)*(state(t)-2) - (start-2)) < 1e-10
eps = 1e-5
slope = (state(1+eps) - state(1-eps))/(2*eps)
assert abs(slope + state(1) - 2) < 1e-8
print(weight(1)*(state(1)-2))''')
    md("plot", "用虛線標出目標。哪條軌跡恆定？另兩條的偏差在哪個時刻縮至原本的一半？",
       "The dashed line is the target. Which path stays constant? When do the other two halve their initial deviations?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
time = [j/50 for j in range(151)]
ax.axhline(2, color=accent, ls="--", label="Target")
ax.plot(time, [state(t) for t in time], color=ink, label="Display")
ax.scatter([0], [start], color=ink)
ax.set(xlabel="Time", ylabel="Reading", ylim=(-0.2,5.3))
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "改用獨立題中的係數，先找常數解再找積分因子。",
       "Use the task coefficients. Find a constant solution, then determine the integrating factor.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def solve_linear(t, coefficient, target, initial):
    pass''')
    fit_report(md, code, "G5-11.7-P-01", "11.7", "解釋初始斜率相同是否足以決定整條曲線。列出回代誤差。",
               "Discuss whether the initial slope identifies the whole path. Include a substitution check.")


def brokenaxis(md, code):
    md("intro", "研究 x² y′ + 2xy = x²。先在零點兩邊各自求解，再看能否把兩段接起來。",
       "Study x² y′ + 2xy = x². Start on each side of zero. Can the two solutions be joined?")
    md("hook", "若把積分常數改為零，就能讓解連續穿過零點嗎？",
       "Will choosing a zero constant let the path pass continuously through zero?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "constant 是積分常數，試 −1、0、1。Python 遇到零分母前先用 if 檢查。",
       "Try constants −1, 0 and 1. Use if before attempting to divide by zero.",
       "## 2　探索 · Explore")
    code('inputs','''constant = -1
if constant not in (-1, 0, 1):
    raise ValueError("使用建議數值。Try -1, 0, 1.")
def state(x):
    if x == 0:
        if constant == 0:
            return 0
        raise ValueError("無有限延拓 · No finite extension")
    return x/3 + constant/x**2
print(state(1))''')
    md("theory", "左側是 x²y 的導數。積分後 x²y = x³/3 + C。兩邊可各選常數，本圖先用同一個。",
       "The left side is the derivative of x²y. Thus x²y = x³/3 + C. Each side permits a separate constant. Here we try the same one on both.",
       "## 3　模型 · Model")
    code('model','''left = [-j/100 for j in range(200, 19, -1)]
right = [j/100 for j in range(20, 201)]
if constant == 0:
    left.append(0)
    right.insert(0, 0)
print(state(-0.25), state(0.25))''')
    md("proof", "若解在零點連續，必有 x²y → 0，兩邊的 C 都要是 0。這時令 y(0)=0，整條直線 y=x/3 代回原式仍成立。",
       "Continuity at zero requires x²y → 0, so both constants must vanish. Set y(0)=0. The line y=x/3 satisfies the original equation everywhere.",
       "## 4　簡證 · Justify")
    code('check','''for t in [-1, -0.25, 0.25, 1]:
    assert abs(t*t*state(t) - t**3/3 - constant) < 1e-10
if constant == 0:
    assert state(0) == 0
    assert abs((state(0.01)-state(-0.01))/0.02 - 1/3) < 1e-10
print(0.01**2 * state(0.01))''')
    md("plot", "只在可延拓時補上原點。其餘情況，若把兩組資料直接串連，會憑空加出哪一段？",
       "Include the origin only for a valid extension. Otherwise, what false segment would a single polyline introduce?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(left, [state(x) for x in left], color=ink, label="Left")
ax.plot(right, [state(x) for x in right], color=accent, label="Right")
ax.axvline(0, color="#384250", ls=":")
if constant == 0:
    ax.scatter([0], [0], color=ink, label="Extension", zorder=4)
ax.set(xlabel="x", ylabel="y")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "回到新題，逐項展開右端，再檢查能否同時消去所有負次方。",
       "Expand the new right side. Check whether any constant removes every negative power.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def split_curve(x, left_constant, right_constant):
    pass''')
    fit_report(md, code, "G5-11.7-P-11", "11.7", "寫出兩段有效區間，以極限和原式分開檢查延拓。",
               "Give both intervals. Use limits and the original equation as separate checks on extension.")


def swapaxes(md, code):
    md("intro", "已知 x 隨負值 y 改變，滿足 y dx/dy + 2x = 3y。指定 x(−1) = a。",
       "Here x depends on a negative y and y dx/dy + 2x = 3y. Set x(−1) = a.")
    md("hook", "同樣一對字母，橫軸和斜率單位應如何改寫？",
       "With the roles reversed, what belongs on the horizontal axis and in the slope?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "anchor 是 a。用 1、2、3 試驗。函數 position 必須接收負值 y。",
       "Try 1, 2 and 3 for anchor. The input to position must be negative y.",
       "## 2　探索 · Explore")
    code('inputs','''anchor = 1
if anchor not in (1, 2, 3):
    raise ValueError("使用建議數值。Try 1, 2, 3.")
def position(y):
    if y >= 0:
        raise ValueError("只取負分支 · Negative branch only")
    return y + (anchor + 1)/y**2
print(position(-1))''')
    md("theory", "全式乘 y，左端成為 y²x 的導數。積分得到 y²x = y³ + C，以 x(−1) 定出 C。",
       "Multiply by y. The left side becomes the derivative of y²x. Integrate to y²x = y³ + C and evaluate C using x(−1).",
       "## 3　模型 · Model")
    code('model','''grid = [-j/100 for j in range(200, 29, -1)]
print(position(-2), position(-0.5))''')
    md("proof", "代回初值，再用兩個相近的 y 計算 dx/dy。把差商代入原式核對。",
       "Check the initial condition and estimate dx/dy with two nearby y values. Substitute the quotient into the original equation.",
       "## 4　簡證 · Justify")
    code('check','''assert position(-1) == anchor
y = -1.5
eps = 1e-5
slope = (position(y+eps)-position(y-eps))/(2*eps)
assert abs(y*slope + 2*position(y)-3*y) < 1e-7
print(slope)''')
    md("plot", "橫軸是 y。看曲線靠近零左側時如何變化，並檢查座標點 (−1,a)。",
       "Read y horizontally. Inspect the curve as y approaches zero from the left. Locate (−1,a).",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(grid, [position(y) for y in grid], color=ink)
ax.scatter([-1], [anchor], color=accent, label="Initial point")
ax.set(xlabel="Independent y", ylabel="Dependent x")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "新題的係數含常數項及 1/y 項。寫出相應積分因子，保留 y 的負值區間。",
       "The task uses a constant and a 1/y term. Derive the multiplier and keep the negative interval for y.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def position_on_branch(y, given_x):
    pass''')
    fit_report(md, code, "G5-11.7-P-20", "11.7", "註明自變量及初值的次序。分開檢查圖形、方程和有效區間。",
               "Identify the independent variable and ordering of the initial data. Verify the diagram, equation and interval.")


def tankturnover(md, code):
    md("intro", "一個染色槽開始時染料佔 10%。流入液含 60%，同量流出。假設即時混合，槽內體積不變。",
       "A dye tank starts at 10%. The feed is 60% and an equal volume leaves. Mixing is instantaneous and volume stays fixed.")
    md("hook", "流入總量等於原有體積時，槽內比例是否已經等於 60%？",
       "After one tank volume enters, must the fraction equal 60%?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "volume 是容量，試 4、6、8 升。v 是累計流入量，兩者不能互換。",
       "Try capacities of 4, 6 and 8 litres. The variable v records cumulative inflow, a different quantity.",
       "## 2　探索 · Explore")
    code('inputs','''volume = 4
if volume not in (4, 6, 8):
    raise ValueError("使用建議數值。Try 4, 6, 8.")
import math
def advance(c, v):
    return 0.6 + (c - 0.6)*math.exp(-v/volume)
print(advance(0.1, 0))''')
    md("theory", "每多流入一升，染料的淨增加率是 0.6−c。除以容量得到 dc/dv = (0.6−c)/V。",
       "Per litre fed, the net dye gain is 0.6−c. Divide by capacity to get dc/dv = (0.6−c)/V.",
       "## 3　模型 · Model")
    code('model','''def fraction(v):
    return advance(0.1, v)
print(fraction(6), fraction(volume))''')
    md("proof", "把 c 與輸入比例相減，差額按 exp(−v/V) 衰減。用連續兩次半缸流量核對整缸。第二次沿用第一次的終值。",
       "The difference from the feed decays as exp(−v/V). Check two consecutive half-volume passages against one full passage. Carry the first final value into the second passage.",
       "## 4　簡證 · Justify")
    code('check','''half = fraction(volume/2)
assert abs(advance(half, volume/2) - fraction(volume)) < 1e-12
print((0.6 - fraction(volume))/0.5)''')
    md("plot", "先比較固定流入 6 升的數值，再比較流入整個槽容量時的數值。",
       "Compare readings after exactly six litres and then after one full tank volume.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
v = [i/10 for i in range(201)]
ax.plot(v, [100*fraction(x) for x in v], color=ink, label="Mixed liquid")
ax.axhline(60, color=accent, ls="--", label="Feed")
ax.scatter([volume], [100*fraction(volume)], color=ink)
ax.set(xlabel="Cumulative inflow (L)", ylabel="Dye (%)", ylim=(0,65))
ax.legend(frameon=False, loc="lower right")
plt.show()
plt.close(fig)''')
    md("exercise", "新題的容量、初值及流入比例不同，請換用題目條件另建函數，檢查界限。",
       "Use the task capacity, initial fraction and feed to build your own function and check its bounds.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def mixed(initial, feed, capacity, passed):
    pass''')
    fit_report(md, code, "G5-11.7-P-21", "11.7", "報告比例及百分數，解釋它們與單次置換的差異。",
               "Report both fractions and percentages and explain the difference from a one-off replacement.")


def twostreams(md, code):
    md("intro", "一個 60 升展缸先有 2% 顏料。每分鐘流入 3 升含 2% 的液體，另有若干小管，每管每分鐘 250 毫升、濃度 20%。流出量等於總流入量。假設即時完全混合，顏料只會隨液體排出。",
       "A 60 L gallery tank starts at 2%. It receives 3 L/min at 2% plus small tubes carrying 250 mL/min each at 20%. Outflow matches total inflow. Assume instant uniform mixing and no dye loss except through the outlet.")
    md("hook", "兩種補充液，穩態比例是否必然等於兩個百分數的平均？",
       "For two feed types, is the limiting percentage necessarily their arithmetic mean?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "ports 表示小管數量，試 2、4、8。把每分鐘毫升轉成每分鐘升，再計算顏料流量。",
       "Set ports to 2, 4 or 8. Convert millilitres to litres per minute before computing the dye flow.",
       "## 2　探索 · Explore")
    code('inputs','''ports = 2
if ports not in (2, 4, 8):
    raise ValueError("使用建議數值。Try 2, 4, 8.")
import math
slow = 250 * ports / 1000
flow = 3 + slow
incoming = 3*0.02 + slow*0.20
print(slow, incoming)''')
    md("theory", "以 c 表示缸內顏料比例。每分鐘顏料淨增量滿足 60 c′ = incoming − flow × c。把兩個顏料輸入率相加，除以總流量得到等效比例。與該比例的差按總流量與容量之比衰減。",
       "Write c for the tank dye fraction. Each minute the dye balance gives 60 c′ = incoming − flow × c. Add the dye inflow rates and divide by total flow to obtain the effective fraction. The gap decays at total flow divided by capacity.",
       "## 3　模型 · Model")
    code('model','''limit = incoming / flow
def mix(t):
    return limit + (0.02-limit)*math.exp(-flow*t/60)
print(limit, mix(10))''')
    md("proof", "到達平衡時流入和流出的顏料一樣多。代入極限比例驗算守恆。",
       "At equilibrium, dye inflow and outflow coincide. Check conservation at the limiting fraction.",
       "## 4　簡證 · Justify")
    code('check','''assert abs(limit*flow - incoming) < 1e-12
assert 0.02 < mix(10) < limit < 0.2
print(60/flow)''')
    md("plot", "兩種設定即使穩態接近，到達穩態的速度也可能不同。看看十分鐘讀數。",
       "Similar equilibrium levels need not imply similar speeds. Compare the ten-minute readings.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
time = list(range(61))
ax.plot(time, [100*mix(t) for t in time], color=ink, label="Dye")
ax.axhline(100*limit, color=accent, ls="--", label="Balance")
ax.set(xlabel="Minutes", ylabel="Fraction (%)", ylim=(0,10))
ax.legend(frameon=False, loc="lower right")
plt.show()
plt.close(fig)''')
    md("exercise", "仔細統一新題的流量單位。自行寫出總流入及流出，再計算指定時刻。",
       "Use consistent units in the independent task. Write both flows and evaluate the specified time.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def combine(feeds, capacity, initial, time):
    pass''')
    fit_report(md, code, "G5-11.7-P-22", "11.7", "分清比例與顏料量，逐項列出單位及平衡檢查。",
               "Distinguish fraction from quantity. List the units and check the balance.")


def lowerlimit(md, code):
    md("intro", "研究 y′ + y = 1+t，並指定起始時刻 a 的讀數為 4。觀察同一個常數要如何貫穿整條曲線。",
       "Study y′ + y = 1+t with value 4 at initial time a. Track one constant through the entire path.")
    md("hook", "如果每換一個 t 都重新決定積分常數，還能保證滿足方程嗎？",
       "If we change the integration constant at each t, will the equation still hold?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "origin 是初始時刻，試 0、1、2。F(s) 是固定選定的原函數，s 只是輸入名稱。",
       "Set origin to 0, 1 or 2. F(s) is a single chosen primitive. The letter s names its argument.",
       "## 2　探索 · Explore")
    code('inputs','''origin = 0
if origin not in (0, 1, 2):
    raise ValueError("使用建議數值。Try 0, 1, 2.")
import math
def F(s):
    return s*math.exp(s)
C = 4*math.exp(origin) - F(origin)
print(C)''')
    md("theory", "乘 exp(t) 後，整體導數等於 (1+t)exp(t)。取 F(t)=t exp(t)。由起點至 t 的累積量為 F(t)−F(a)。若改用 μ(t)=exp(t−a)，令 μ(a)=1，F 及 C 同乘 exp(−a)，所得 y 不變。",
       "After multiplication by exp(t), the product derivative is (1+t)exp(t). Choose F(t)=t exp(t). The accumulation is F(t)−F(a). With μ(t)=exp(t−a), we get μ(a)=1. Scale both F and C by exp(−a) to leave y unchanged.",
       "## 3　模型 · Model")
    code('model','''def state(t):
    return (F(t) + C) / math.exp(t)
print(state(origin), state(origin + 1))''')
    md("proof", "固定 C = 4 exp(a)−F(a)，把數個時刻的 exp(t)y(t)−F(t) 列出。若值在變動，請回查積分的上下限。",
       "Fix C = 4 exp(a)−F(a). List exp(t)y(t)−F(t) at several times. If it varies, check the integration limits.",
       "## 4　簡證 · Justify")
    code('check','''assert abs(state(origin)-4) < 1e-10
eps = 1e-5
for t in [origin, origin+1, origin+2]:
    value = math.exp(t)*state(t)-F(t)
    print(t, value)
    assert abs(value-C) < 1e-10
    slope = (state(t+eps)-state(t-eps))/(2*eps)
    assert abs(slope+state(t)-(1+t)) < 1e-8''')
    md("plot", "圖中直線 y=t 也是解。觀察另一條解與它的距離如何改變。",
       "The straight line y=t is also a solution. Observe how the distance from it changes.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
time = [origin+j/30 for j in range(91)]
ax.plot(time, [state(t) for t in time], color=ink, label="Given state")
ax.plot(time, time, color=accent, ls="--", label="Reference")
ax.set(xlabel="Time", ylabel="Reading")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "在獨立題保留積分變量和端點的不同名稱，檢查宣稱為常數的部分是否仍依賴自變量。",
       "Use distinct names for the integration variable and endpoints. Test whether a proposed constant still depends on the independent variable.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def determine_constant(start, initial, mu, primitive):
    pass''')
    fit_report(md, code, "G5-11.7-P-23", "11.7", "列出固定原函數、初始點和確定常數的代入步驟，再用微分核對。",
               "State a fixed primitive and the initial point. Determine the constant and check by differentiation.")


def gaplaw(md, code):
    md("intro", "兩條曲線都遵從 y′ + k y = k t + 1，起點分別為 3、7。",
       "Two paths follow y′ + k y = k t + 1 and start at 3 and 7.")
    md("hook", "即使兩條軌跡最後都上升，差距也會縮小嗎？",
       "Can the gap shrink even when both paths eventually rise?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "strength 是 k。試 0.5、1、2。把同一個函數呼叫兩次，只改初值。",
       "Try strength 0.5, 1 and 2. Call one function twice, changing only its start.",
       "## 2　探索 · Explore")
    code('inputs','''strength = 0.5
if strength not in (0.5, 1, 2):
    raise ValueError("使用建議數值。Try 0.5, 1, 2.")
import math
def path(t, start):
    return t + start*math.exp(-strength*t)
print(path(0, 3), path(0, 7))''')
    md("theory", "先試 y=t。其餘部分滿足沒有外力的方程，故初始偏差乘 exp(−kt)。",
       "Try y=t first. The remaining term solves the unforced equation. The initial offset is multiplied by exp(−kt).",
       "## 3　模型 · Model")
    code('model','''def gap(t):
    return path(t, 7) - path(t, 3)
print(gap(1), gap(2))''')
    md("proof", "兩式相減後共同的外力消失。用指數倍率乘回差距，檢查是否仍為初始差距。",
       "The common forcing cancels when subtracting. Multiply the gap by the exponential weight and compare with the initial gap.",
       "## 4　簡證 · Justify")
    code('check','''for t in [0, 0.5, 1, 2]:
    assert abs(gap(t)*math.exp(strength*t) - 4) < 1e-10
print(gap(2)/gap(1))''')
    md("plot", "每隔一個時間單位記下差距。差量固定還是比值固定？",
       "Record gaps one time unit apart. Is the difference or ratio constant?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
time = [j/50 for j in range(151)]
ax.plot(time, [path(t, 3) for t in time], color=ink, label="Start 3")
ax.plot(time, [path(t, 7) for t in time], color=accent, ls="--", label="Start 7")
ax.set(xlabel="Time", ylabel="State")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "換成題目的連續係數，再以積分因子檢查解的差及適用區間。本圖只試正的常數 k。若 k 為負，差距會放大。證明同一起點的解唯一時，是否需要差距縮小？",
       "Use the continuous coefficient in the task. Test the difference and interval using an integrating factor. The plot only tests positive constants. A negative k makes the gap grow. Does uniqueness for identical starts require contraction?",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def weighted_gap(t, mu, first, second):
    pass''')
    fit_report(md, code, "G5-11.7-P-24", "11.7", "解釋兩條解能否在同一區間相交，分開考慮初值相同及不同。",
               "Discuss intersections on one interval for matching and distinct initial data.")


def quartictrace(md, code):
    md("intro", "兩個顯示器在 t ≥ 0 每秒報一次數。連續模型為 x′ = 2y⁴，y′ = −y/2，初始讀數是 (3−a⁴, a)。",
       "Two displays report once per second from t = 0. The continuous model is x′ = 2y⁴ and y′ = −y/2 with initial readings (3−a⁴, a).")
    md("hook", "消去時間得到一條曲線，就能從一端走到另一端嗎？",
       "If eliminating time gives a curve, can we travel from one end to the other?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 offset 設為 −1.5、1 或 1.5。這是 a 的值。**4 表示四次方。比較兩個起點的 x 值相同時 y 的符號。",
       "Set offset to −1.5, 1 or 1.5 for a. The notation **4 raises a number to the fourth power. Find starts with the same x but different signs of y.",
       "## 2　探索 · Explore")
    code('inputs','''offset = -1.5
if offset not in (-1.5, 1, 1.5):
    raise ValueError("使用建議數值。Try -1.5, 1, 1.5.")
import math
print(3-offset**4, offset)''')
    md("theory", "由 y′ = −y/2 得 y = a exp(−t/2)。因為 (y⁴)′ = 4y³y′ = −2y⁴，x + y⁴ 便保持初值 3。",
       "We get y = a exp(−t/2). Since the derivative of y⁴ is 4y³y′ = −2y⁴, the sum x + y⁴ keeps its initial value 3.",
       "## 3　模型 · Model")
    code('model','''def point(t):
    y = offset * math.exp(-t/2)
    return 3-y**4, y
for t in [0, 1, 6]:
    print(*point(t))''')
    md("proof", "指數恆正，所以 y 保留起點的符號。用 t = 1 左右的讀數計算兩個斜率，分別代回原式。",
       "The exponential is positive, so y keeps its initial sign. Estimate both slopes either side of t = 1 and test the original equations.",
       "## 4　簡證 · Justify")
    code('check','''h = 0.00001
x1, y1 = point(1-h)
x2, y2 = point(1+h)
x, y = point(1)
assert abs((x2-x1)/(2*h) - 2*y**4) < 1e-8
assert abs((y2-y1)/(2*h) + y/2) < 1e-8
assert y * offset > 0
print(x + y**4)''')
    md("plot", "虛線標示幾何曲線，實線由起點沿時間走到第 6 秒。沿箭頭走，會在有限時間抵達空心圓嗎？",
       "The dashed line shows the geometric curve. The solid trace runs to second 6. Following the arrow, can you reach the open circle in finite time?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
grid = [j/100 for j in range(-155,156)]
ax.plot([3-y**4 for y in grid], grid, "--", color=accent, label="Geometric curve")
path = [point(j/50) for j in range(301)]
ax.plot(*zip(*path), color=ink, label="First 6 s")
ax.scatter(*point(0), color=ink, label="Start", zorder=3)
ax.scatter(3, 0, edgecolors=ink, facecolors="white", zorder=4)
ax.annotate("", xy=point(0.5), xytext=point(0.3), arrowprops=dict(arrowstyle="->", color=ink))
ax.set(xlabel="x", ylabel="y", xlim=(-3,3.4), ylim=(-1.7,1.7))
ax.legend(frameon=False, loc="center left")
plt.show()
plt.close(fig)''')
    md("exercise", "對新題先核對兩個導數。判斷反轉符號會改變哪個等式，再標出真正可走的部分和方向。",
       "Check both derivatives in the new problem. Test the effect of a sign change on each equation. Mark the reachable part and direction.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def check_candidate(t, sign):
    pass''')
    fit_report(md, code, "G5-12.1-P-03", "12.1", "區分圖中畫出的線段、完整可達軌跡和極限點。解釋每個端點是否包含在內。",
               "Distinguish the plotted segment, the whole reachable path and its limiting point. Justify which endpoints belong.")


def turncentre(md, code):
    md("intro", "相圖把兩個讀數畫成一點。光點滿足 x′ = −(y+1)，y′ = x−2，從 (2+r, −1) 出發。",
       "A phase portrait combines two readings into a point. A spot follows x′ = −(y+1), y′ = x−2 from (2+r, −1).")
    md("hook", "如果光點繞了一圈又回來，它會漸漸貼近中心嗎？",
       "If the spot comes back after each turn, will it approach the centre?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 radius 設為 0.5、1 或 2。計算起點的兩個變化率。它們組成初始速度箭頭。",
       "Choose radius 0.5, 1 or 2. Evaluate both rates at the start. Together they give the initial velocity arrow.",
       "## 2　探索 · Explore")
    code('inputs','''radius = 0.5
if radius not in (0.5, 1, 2):
    raise ValueError("使用建議數值。Try 0.5, 1, 2.")
import math
def speed(x, y):
    return -(y+1), x-2
print(*speed(2+radius, -1))''')
    md("theory", "設 u = x−2、v = y+1，則 u′ = −v，v′ = u。代入 u = r cos t、v = r sin t，兩式和初值都成立。角度用弧度。",
       "Set u = x−2 and v = y+1. Then u′ = −v and v′ = u. The pair u = r cos t, v = r sin t satisfies both equations and the start. Use radians.",
       "## 3　模型 · Model")
    code('model','''def spot(t):
    return 2+radius*math.cos(t), -1+radius*math.sin(t)
for t in [0, math.pi/2, 2*math.pi]:
    print(*spot(t))''')
    md("proof", "由 (u²+v²)′ = 2u(−v)+2vu = 0，任何起點到中心的距離保持不變。這比有限次抽樣能解釋更多。",
       "We have (u²+v²)′ = 2u(−v)+2vu = 0. The distance to the centre stays constant for every start. This argument covers more than a finite sample can.",
       "## 4　簡證 · Justify")
    code('check','''path = [spot(2*math.pi*j/120) for j in range(121)]
distances = [math.hypot(x-2, y+1) for x,y in path]
assert max(abs(d-radius) for d in distances) < 1e-12
assert speed(2,-1) == (0,0)
print(min(distances), max(distances))''')
    md("plot", "比較三次執行的半徑。圖中十字是平衡點，實心圓是起點。坐標軸採用相同刻度，有甚麼好處？",
       "Compare the three radii. The cross marks equilibrium and the dot marks the start. Why use the same scale on both axes?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(8, 6.2), dpi=125, layout="constrained")
ax.plot(*zip(*path), color=ink)
ax.scatter(*spot(0), color=ink, label="Start", zorder=3)
ax.scatter(2, -1, color=accent, marker="x", s=60, label="Centre")
ax.annotate("", xy=spot(0.65), xytext=spot(0.24), arrowprops=dict(arrowstyle="->",color=ink))
ax.set(xlabel="x", ylabel="y", xlim=(-0.5,4.5), ylim=(-3.5,1.5), aspect="equal")
ax.legend(frameon=False, loc="center left", bbox_to_anchor=(1,0.5))
plt.show()
plt.close(fig)''')
    md("exercise", "新題的兩個係數大小不同。找出適合它的加權平方和，說明如何由起點的距離控制日後的距離。",
       "The new coefficients differ in magnitude. Find a weighted sum of squares and bound later distances using the initial distance.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def weighted_distance(x, y, weight_x, weight_y):
    pass''')
    fit_report(md, code, "G5-12.1-P-05", "12.1", "分開說明「夠近就一直留近」和「距離最後趨零」，指出實驗能核對哪部分、哪部分須用論證。",
               "Separate staying close from tending to zero. Identify what the experiment checks and what needs a proof.")


def resttrack(md, code):
    md("intro", "兩支筆的讀數滿足 x′ = 1−x，y′ = 2(x−1)。起點為 (a, 1)。這個例子用直線軌跡研究一整列平衡點。",
       "Two pen readings obey x′ = 1−x and y′ = 2(x−1), starting at (a, 1). Straight paths help us study a line of equilibria.")
    md("hook", "兩條軌跡都靠近同一條直線，它們最後一定靠近同一點嗎？",
       "If two paths approach the same line, must they approach the same point?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "startx 是 a。試 −1、1 和 2。先在 x = 1 測兩個不同的 y，觀察速度。",
       "Set startx to −1, 1 and 2. First test the velocity at two different y values on x = 1.",
       "## 2　探索 · Explore")
    code('inputs','''startx = -1
if startx not in (-1, 1, 2):
    raise ValueError("使用建議數值。Try -1, 1, 2.")
import math
def speed(x,y):
    return 1-x, 2*(x-1)
print(speed(1,-2), speed(1,3))''')
    md("theory", "有 (x−1)′ = −(x−1)，故 x = 1 + (a−1) exp(−t)。同時 (2x+y)′ = 0，所以 y = 2a+1−2x。",
       "Since (x−1)′ = −(x−1), x = 1 + (a−1) exp(−t). Also (2x+y)′ = 0, giving y = 2a+1−2x.",
       "## 3　模型 · Model")
    code('model','''def pen(t):
    x = 1+(startx-1)*math.exp(-t)
    return x, 2*startx+1-2*x
print(*pen(0))
print(*pen(5))''')
    md("proof", "到直線的距離是 ∣x−1∣，到指定點 (1, 1) 的距離還要計入 y−1。檢查守恆量與兩種距離。",
       "Distance to the line is ∣x−1∣. Distance to the particular point (1, 1) also involves y−1. Check the conserved value and both distances.",
       "## 4　簡證 · Justify")
    code('check','''path = [pen(j/20) for j in range(101)]
for x,y in path:
    assert abs(2*x+y-(2*startx+1)) < 1e-12
x,y = pen(5)
print(abs(x-1), math.hypot(x-1,y-1))''')
    md("plot", "虛線上每一點都靜止。為甚麼起點在虛線上時，圖中看不到移動的箭頭？",
       "Every point on the dashed line is stationary. Why is there no motion arrow for a start already on that line?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.axvline(1, ls="--", color=accent, label="At rest")
ax.plot(*zip(*path), color=ink)
ax.scatter(*pen(0), color=ink, label="Start", zorder=4)
if startx != 1:
    ax.annotate("", xy=pen(1), xytext=pen(0.5), arrowprops=dict(arrowstyle="->", color=ink))
ax.set(xlabel="x", ylabel="y", xlim=(-1.5,2.5), ylim=(-3.5,3.5))
ax.legend(frameon=False, loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "回到新題，分開找靜止線與其他平衡點。挑線上不同位置，在各處旁邊試小擾動，最後研究相切的情況。",
       "Find the stationary line and any other equilibria in the task. Test small disturbances near different positions along the line. Investigate tangency separately.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def perturbation(x, y, dx, dy):
    pass''')
    fit_report(md, code, "G5-12.1-P-07", "12.1", "說明距離、起點、終點的選擇。若要否定某個點對附近所有起點都有吸引力，可用哪個反例？",
               "Specify the distance and starting and limiting points. Give a counterexample to attraction of every nearby start to one particular point.")


def spiralcheck(md, code):
    md("intro", "以 x′ = gx−y、y′ = x+gy 模擬兩個互相耦合的誤差。每次從三個不同半徑的點開始。",
       "Model two coupled errors with x′ = gx−y and y′ = x+gy. Use three different starting radii on every run.")
    md("hook", "三條路徑的轉向相同，能否由轉向判斷它們會否收斂？",
       "If all three paths turn the same way, does the direction alone tell you whether they converge?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 gain 設為 −0.2、0、0.2。變量 radii 是初始半徑的列表。路徑從正 x 軸開始。",
       "Try gain values −0.2, 0 and 0.2. The list radii holds the starting radii. All paths start on the positive x-axis.",
       "## 2　探索 · Explore")
    code('inputs','''gain = -0.2
if gain not in (-0.2, 0, 0.2):
    raise ValueError("使用建議數值。Try -0.2, 0, 0.2.")
import math
radii = [0.5,1,2]
print(radii)''')
    md("theory", "嘗試 x = r exp(gt) cos t、y = r exp(gt) sin t。乘積法則產生一項改變大小、一項改變角度。逐條打印半圈後的位置。",
       "Try x = r exp(gt) cos t and y = r exp(gt) sin t. The product rule gives one term for size and another for angle. Print each position after half a turn.",
       "## 3　模型 · Model")
    code('model','''def path(t,r):
    length = r*math.exp(gain*t)
    return length*math.cos(t), length*math.sin(t)
for r in radii:
    print(*path(math.pi,r))''')
    md("proof", "若 D = x²+y²，則 D′ = 2gD，所以一圈後半徑乘 exp(2πg)。驗算三條路徑的倍率。",
       "Writing D = x²+y² gives D′ = 2gD. The radius is multiplied by exp(2πg) in one turn. Check the factor for each path.",
       "## 4　簡證 · Justify")
    code('check','''period = 2*math.pi
for r in radii:
    x,y = path(period,r)
    factor = math.hypot(x,y)/r
    assert abs(factor-math.exp(gain*period)) < 1e-12
    assert abs(y) < 1e-12
    print(factor)''')
    md("plot", "每條曲線的箭頭表示前進方向。比較各次軸上數值和半徑倍率。圖的自動縮放可能令兩次運算看來一樣大。",
       "Arrows show forward motion. Compare the axis numbers and radius factors across runs. Automatic scaling can make different runs look equally large.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(8, 6.2), dpi=125, layout="constrained")
time = [period*j/180 for j in range(181)]
for r,style in zip(radii,["-", "--", ":"]):
    pts = [path(t,r) for t in time]
    ax.plot(*zip(*pts), style, color=ink, label=f"Start r = {r}")
    ax.annotate("", xy=pts[66], xytext=pts[52], arrowprops=dict(arrowstyle="->", color=accent))
ax.scatter(0, 0, color=accent, marker="x")
ax.set(xlabel="x", ylabel="y", aspect="equal")
ax.legend(frameon=False, loc="center left", bbox_to_anchor=(1,0.5))
plt.show()
plt.close(fig)''')
    md("exercise", "給每個新系統選三個不同起點。檢查是否遺漏軸上解或特殊方向，分開比較誤差大小與相對變化率。",
       "Choose three starts per new system. Check axes and exceptional directions. Distinguish error magnitude from its relative rate of change.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def draw_three(system, starts, times):
    pass''')
    fit_report(md, code, "G5-12.1-P-09", "12.1", "每個分類要附推導或反例。交代為甚麼三條有限時間的軌跡不能證明所有起點的長期行為。",
               "Support every classification with an argument or counterexample. Explain why three finite runs cannot prove long-term behaviour for every start.")


def stocktarget(md, code):
    md("intro", "展覽館有 10 幅已數碼化圖像，每週增加 20 幅。到期與借出分別以每週 0.4 和 h 的連續比例速率令庫存下降。館方希望留有至少 22 幅。以連續量作近似。",
       "A gallery has 10 digitised images and adds 20 per week. Expiry and loans remove stock at continuous proportional rates of 0.4 and h per week. The target is at least 22 images. Treat stock as continuous.")
    md("hook", "三個計劃中，庫存平衡值達標的是否由第一週結束起就一直達標？",
       "Among three policies that we test, does a feasible equilibrium guarantee meeting the target from the end of week one?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "設 release 為 0.1、0.4、0.6。把兩個移出率相加，列出令每週增加和移出量相等的存量。",
       "Set release to 0.1, 0.4 or 0.6. Add the removal rates and calculate the stock that balances weekly additions and removals.",
       "## 2　探索 · Explore")
    code('inputs','''release = 0.1
if release not in (0.1, 0.4, 0.6):
    raise ValueError("使用建議數值。Try 0.1, 0.4, 0.6.")
import math
rate = 0.4+release
steady = 20/rate
print(steady)''')
    md("theory", "寫 S′ = 20−(0.4+h)S。把平衡存量 S* 減掉後，偏差以速率 0.4+h 衰減。每週借出量為 hS。",
       "Write S′ = 20−(0.4+h)S. Subtracting equilibrium stock S* leaves a gap that decays at rate 0.4+h. Loans per week are hS.",
       "## 3　模型 · Model")
    code('model','''def stock(t):
    return steady + (10-steady)*math.exp(-rate*t)
print(stock(1), release*steady)''')
    md("proof", "把解析式代回初值及平衡流量。用歐拉法從初值推進一週，把步長減半，將兩個近似量和解析值對照。",
       "Check the initial value and balanced flow. Use Euler steps to advance one week. Halve the step size and compare both approximations with the exact value.",
       "## 4　簡證 · Justify")
    code('check','''assert abs(stock(0)-10) < 1e-12
assert abs(20-rate*steady) < 1e-12
for steps in [4,8]:
    value = 10
    for j in range(steps):
        value = value + (20-rate*value)/steps
    print(steps, value, abs(value-stock(1)))''')
    md("plot", "虛線是目標，點線是平衡值。記下第一週庫存及長期借出量。可行計劃中，哪個長期借出較多？",
       "The dashed line is the target. The dotted line marks equilibrium. Record week-one stock and long-run loans. Which equilibrium-feasible policy lends more?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
time = [j/25 for j in range(151)]
ax.plot(time, [stock(t) for t in time], color=ink, label="Stock")
ax.axhline(22, ls="--", color=accent, label="Target")
ax.axhline(steady, ls=":", color=ink, label="Equilibrium")
ax.scatter(1, stock(1), color=accent, zorder=4)
ax.set(xlabel="Time (weeks)", ylabel="Images", ylim=(8,42))
ax.legend(frameon=False, loc="center left", bbox_to_anchor=(1,0.5))
plt.show()
plt.close(fig)''')
    md("exercise", "獨立題增加了會變動的第二個量。標明每個速率的單位，分開處理平衡、過渡和不確定性，保留驗證點作最後核對。",
       "A second quantity can change in the independent task. Label rate units, separate equilibrium, transitions and uncertainty, and reserve the validation points for a final test.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def compare_policies(plan, rates, observations):
    pass''')
    fit_report(md, code, "G5-12.1-J-01", "12.1", "在報告中分列達標限制、最大化目標和驗證資料，指出哪一條證據足以使你改變建議。",
               "Separate constraints, objective and validation data in the report. Identify evidence that could change your recommendation.")


def orbitband(md, code):
    md("intro", "動畫中的光點從 (a, 0) 出發。以逆時針為正，角度每秒增加 1 弧度。半徑 r 滿足 r′ = r(1−r²)。",
       "An animated spot starts at (a, 0). With the anticlockwise direction positive, its angle grows by one radian per second. The radius obeys r′ = r(1−r²).")
    md("hook", "三個起點的轉速都一樣，哪些光點能在一圈後準確返回起點？",
       "With the same angular speed from three starts, which spots return exactly after a turn?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "initial 是 a，試 0.25、1 及 1.5。先比較徑向速度的正負。",
       "Choose 0.25, 1 and 1.5 for initial, the value of a. Compare the signs of the radial rates.",
       "## 2　探索 · Explore")
    code('inputs','''initial = 0.25
if initial not in (0.25, 1, 1.5):
    raise ValueError("使用建議數值。Try 0.25, 1, 1.5.")
import math
def radial_rate(r):
    return r*(1-r**2)
print(radial_rate(initial))''')
    md("theory", "這三個起點都有 r > 0。設 w = 1/r²，則 w′ = 2(1−w)。由此得 w = 1 + (1/a²−1) exp(−2t)。再把半徑和角度變回 x 和 y。",
       "All three starts have r > 0. Set w = 1/r² to get w′ = 2(1−w). Hence w = 1 + (1/a²−1) exp(−2t). Recover x and y from radius and angle.",
       "## 3　模型 · Model")
    code('model','''def radius(t):
    w = 1+(1/initial**2-1)*math.exp(-2*t)
    return 1/math.sqrt(w)
def spot(t):
    return radius(t)*math.cos(t), radius(t)*math.sin(t)
turn = 2*math.pi
print(radius(0), radius(1), radius(turn))''')
    md("proof", "有限時間內 exp(−2t) 仍然大於零。若 a ≠ 1，半徑便一直在 1 的同一邊。核對一圈的首尾距離，再用兩個鄰近時刻檢查徑向速度。",
       "At finite times exp(−2t) remains positive. For a ≠ 1 the radius stays on the same side of 1. Measure the start-to-finish distance and check the radial rate using adjacent times.",
       "## 4　簡證 · Justify")
    code('check','''h = 0.00001
slope = (radius(1+h)-radius(1-h))/(2*h)
assert abs(slope-radial_rate(radius(1))) < 1e-8
assert abs(radius(0)-initial) < 1e-12
print(math.dist(spot(0),spot(turn)))''')
    md("plot", "虛線是單位圓。比較起點和一圈後的標記。兩個點看來重疊，還需要甚麼證據才能斷定它們相同？",
       "The dashed line is the unit circle. Compare the start and finish. What evidence beyond overlapping marks do you need for equality?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(8, 6.2), dpi=125, layout="constrained")
time = [turn*j/240 for j in range(241)]
ax.plot([math.cos(t) for t in time], [math.sin(t) for t in time], "--", color=accent, label="Unit circle")
ax.plot(*zip(*[spot(t) for t in time]), color=ink, label="Path")
ax.scatter(*spot(0), color=ink, label="Start", zorder=4)
ax.scatter(*spot(turn), s=110, facecolors="none", edgecolors=accent, label="One turn", zorder=5)
ax.annotate("", xy=spot(1.2), xytext=spot(0.9), arrowprops=dict(arrowstyle="->",color=ink))
ax.set(xlabel="x", ylabel="y", aspect="equal", xlim=(-1.25,1.7), ylim=(-1.25,1.25))
ax.legend(frameon=False, loc="center left", bbox_to_anchor=(1,0.5))
plt.show()
plt.close(fig)''')
    md("exercise", "新題由直角坐標出發。先註明正角方向，再決定公式中的符號。原點沒有唯一的角度，須分開檢查。",
       "The task starts in Cartesian coordinates. Declare the positive angular direction before choosing signs. Check the origin separately because its angle is not unique.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def angular_and_radial(x, y, dx, dy, clockwise):
    pass''')
    fit_report(md, code, "G5-12.2-P-02", "12.2", "給出半徑、周角和時間各自的條件，區分準確回到起點和只在遠期靠近閉軌道。",
               "State the conditions on radius, total angle and time. Distinguish an exact return from a long-run approach to a closed orbit.")


def linecross(md, code):
    md("intro", "兩個校準偏差 x、y 可以為負。其變化率是 x′ = 4−x−qy、y′ = 5−x−4y。先找出哪裏只有一個讀數暫時不變。",
       "Two calibration errors x and y can be negative. Their rates are x′ = 4−x−qy and y′ = 5−x−4y. Locate points where just one reading is momentarily stationary.")
    md("hook", "在一條零增長線上選一點，箭頭一定會消失嗎？",
       "Pick a point on a nullcline. Must the velocity arrow vanish?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "coupling 是 q，試 1、4 和 6。先在 (4, 0) 計算速度，分開讀取水平與垂直分量。",
       "Set coupling to 1, 4 or 6 for q. At (4, 0) inspect the horizontal and vertical velocity components separately.",
       "## 2　探索 · Explore")
    code('inputs','''coupling = 1
if coupling not in (1, 4, 6):
    raise ValueError("使用建議數值。Try 1, 4, 6.")
def rates(x,y):
    return 4-x-coupling*y, 5-x-4*y
print(*rates(4,0))''')
    md("theory", "零增長線由單一變化率為零定義。兩線都經過的點才是平衡點。相減得 (4−q)y = 1。若 q = 4，先判斷這個等式能否成立。",
       "A nullcline sets one rate to zero. Equilibrium requires both. Subtract the two equations to obtain (4−q)y = 1. For q = 4 check whether this equality is possible.",
       "## 3　模型 · Model")
    code('model','''if coupling == 4:
    meeting = None
    print("Parallel")
else:
    y = 1/(4-coupling)
    meeting = (4-coupling*y,y)
    print(*meeting)''')
    md("proof", "若有交點，代回兩個速率。若沒有，檢查兩式之差在不同位置是否都是同一個非零常數。",
       "For an intersection test both rates by substitution. Otherwise check that their difference stays at the same nonzero constant at several points.",
       "## 4　簡證 · Justify")
    code('check','''if meeting is None:
    for x,y in [(4,0),(0,1),(2,2)]:
        dx,dy = rates(x,y)
        assert dy-dx == 1
    print(dy-dx)
else:
    dx,dy = rates(*meeting)
    assert abs(dx)+abs(dy) < 1e-12
    print(dx,dy)''')
    md("plot", "沿實線 x′ = 0 觀察 (4, 0) 的箭頭。若 x 與 y 改為不可為負的量，有哪個交點需要排除？",
       "Read the arrow at (4, 0) along the solid nullcline x′ = 0. If both measurements had to be nonnegative, which intersection would be excluded?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
xs = [j/20 for j in range(161)]
ax.plot(xs, [(4-x)/coupling for x in xs], color=ink, label="Zero x rate")
ax.plot(xs, [(5-x)/4 for x in xs], "--", color=accent, label="Zero y rate")
ax.axhline(0, lw=0.6, color="0.6")
ax.annotate("", xy=(4,1), xytext=(4,0), arrowprops=dict(arrowstyle="->",color=ink))
if meeting is not None:
    ax.scatter(*meeting, color=ink, label="Both zero", zorder=4)
ax.set(xlabel="x", ylabel="y", xlim=(-0.1,8), ylim=(-1.1,2))
ax.legend(frameon=False, loc="center left", bbox_to_anchor=(1,0.5))
plt.show()
plt.close(fig)''')
    md("exercise", "新題的速率含有整體乘數。先處理乘數為零的情況，再比較其餘直線的截距、交點與重合條件。",
       "The new rates contain prefactors. Examine zero prefactors first, then compare intercepts, intersections and possible coincidence of the remaining lines.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def zero_rate_sets(u, v):
    pass''')
    fit_report(md, code, "G5-12.2-P-05", "12.2", "列出方程、可行域與箭頭方向。檢查兩條平行直線究竟分開還是重合。",
               "Give the equations, feasible region and arrow directions. Check whether parallel lines are distinct or coincident.")


def targetlag(md, code):
    md("intro", "排隊屏的兩個模擬指標按日調整。等候指標 a 朝 8/(1+b) 靠近，服務指標 b 朝 a 靠近。模型為 a′ = 8/(1+b)−a，b′ = a−b，起點是 (0.5, 2.5)。",
       "Two simulated queue indicators adjust daily. Waiting index a tracks 8/(1+b), and service index b tracks a. Use a′ = 8/(1+b)−a and b′ = a−b, starting at (0.5, 2.5).")
    md("hook", "每步都朝自己的目標走，兩個讀數就一定會單調變化嗎？",
       "If each reading moves towards its own target, must both readings change monotonically?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "steps 指每天的步數，試 2、4、8。把 h 取為其倒數，先算初始兩個速率。",
       "Choose 2, 4 or 8 for steps per day. Take h as its reciprocal and compute the two initial rates.",
       "## 2　探索 · Explore")
    code('inputs','''steps = 2
if steps not in (2, 4, 8):
    raise ValueError("使用建議數值。Try 2, 4, 8.")
import math
h = 1/steps
def rates(a,b):
    return 8/(1+b)-a, a-b
print(*rates(0.5,2.5))''')
    md("theory", "用同一個舊狀態計算兩個速率，然後同時更新。函數 advance 回傳兩個新讀數。列表的最後一項用 [-1] 取出。",
       "Compute both rates from one old state and update together. The function advance returns the two new readings. Index [-1] retrieves the last entry in the list.",
       "## 3　模型 · Model")
    code('model','''def advance(a,b):
    da,db = rates(a,b)
    return a+h*da,b+h*db
path = [(0.5,2.5)]
for j in range(4*steps):
    path.append(advance(*path[-1]))
print(*path[steps])
print(*path[-1])''')
    md("proof", "若 h 介乎 0 與 1，每個新值都是舊值和舊目標的加權平均，故正值保持為正。平衡時 a = b 且 a(1+a) = 8。把正根代回。",
       "For h between 0 and 1 each update is a weighted mean of the old value and old target. Positive values stay positive. At equilibrium a = b and a(1+a) = 8. Test the positive root.",
       "## 4　簡證 · Justify")
    code('check','''level = (math.sqrt(33)-1)/2
assert all(a > 0 and b > 0 for a,b in path)
assert all(abs(v)<1e-12 for v in rates(level,level))
print(level)''')
    md("plot", "每個標記是一個步點。比較第一天和第四天的估計。步長減半後，哪些轉向仍然存在？",
       "Each marker shows one step. Compare estimates at days one and four. Which turns persist after halving the step?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
time = [j*h for j in range(len(path))]
ax.plot(time, [p[0] for p in path], "o-", ms=3, color=ink, label="Waiting")
ax.plot(time, [p[1] for p in path], "s--", ms=3, color=accent, label="Service")
ax.axhline(level, color="0.45", ls=":", label="Common target")
ax.set(xlabel="Days", ylabel="Index")
ax.legend(frameon=False, loc="lower right")
plt.show()
plt.close(fig)''')
    md("exercise", "新題的追趕速率還乘以當前狀態。檢查正值限制、兩種反應方向和時間單位。說明模型未涵蓋的因素。",
       "In the independent task, rates also depend multiplicatively on current values. Check positivity, both response directions and time units. Identify omitted effects.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def simultaneous_step(price, quantity, h):
    pass''')
    fit_report(md, code, "G5-12.2-P-06", "12.2", "列出同一時刻的步長比較，把數值趨勢與解析證明分開。另說明現實中反應速度可能受甚麼限制。",
               "Compare step sizes at matching times and distinguish numerical trends from proof. Discuss real constraints on the speed of adjustment.")


def windowmean(md, code):
    md("intro", "燈光裝置的亮度指標 B(t) = exp(sin(t)/2) 永遠為正，時間以秒計。研究相對變化率 g = B′/B 的時間平均。",
       "A lighting display has a positive brightness index B(t) = exp(sin(t)/2), with time in seconds. Study the time average of its relative rate g = B′/B.")
    md("hook", "只看到亮度回到初值，足以斷定裝置已跑完一整個週期嗎？",
       "If brightness returns to its initial reading, must the display have completed a cycle?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "quarters 是由零開始觀察的四分之一週期數。試 1、2、4，把時段終點 T 和首尾亮度列出。",
       "Set quarters to 1, 2 or 4 quarter-turns starting at zero. Print the endpoint T and both endpoint readings.",
       "## 2　探索 · Explore")
    code('inputs','''quarters = 1
if quarters not in (1, 2, 4):
    raise ValueError("使用建議數值。Try 1, 2, 4.")
import math
T = quarters*math.pi/2
def brightness(t):
    return math.exp(math.sin(t)/2)
print(T, brightness(0), brightness(T))''')
    md("theory", "由鏈式法則，g(t) = cos(t)/2，也等於 ln B(t) 的導數。因此 g 的累積量等於末值與初值的自然對數之差，再除以 T 得平均。",
       "By the chain rule g(t) = cos(t)/2 is the derivative of ln B(t). Its accumulation is the difference of the two endpoint logarithms. Divide by T to obtain its average.",
       "## 3　模型 · Model")
    code('model','''def relative(t):
    return math.cos(t)/2
mean = math.log(brightness(T)/brightness(0))/T
print(T, mean, relative(T))''')
    md("proof", "把觀察時段等分，取各段中點的 g 值，再求算術平均。檢查段數加倍後是否更接近端點公式。注意浮點運算可能令零顯示為極小量。",
       "Divide the window evenly. Average the midpoint values of g. Check the endpoint formula again with twice as many pieces. Floating-point arithmetic can display a tiny number for zero.",
       "## 4　簡證 · Justify")
    code('check','''for count in [100,200]:
    values = [relative((j+0.5)*T/count) for j in range(count)]
    estimate = sum(values)/count
    assert abs(estimate-mean) < 0.00001
    print(count, estimate, abs(estimate-mean))''')
    md("plot", "陰影由零延伸到觀測終點。把橫軸上方與下方的面積相減，能否解釋各次平均值的正負？",
       "Shading runs to the end of the observation. Can the areas above and below the axis explain the signs of the averages?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
time = [j*math.pi/100 for j in range(201)]
window = [j*T/100 for j in range(101)]
ax.plot(time, [relative(t) for t in time], color=ink, label="Relative rate")
ax.fill_between(window, [relative(t) for t in window], 0, color=accent, alpha=0.3)
ax.axhline(0, color="0.45", lw=0.7)
ax.axvline(T, ls="--", color=accent, label="Window end")
ax.plot([0,T], [mean,mean], ":", lw=2, color=ink, label="Mean rate")
ax.set(xlabel="Time (s)", ylabel="Relative rate (per s)")
ax.legend(frameon=False, loc="center left", bbox_to_anchor=(1,0.5))
plt.show()
plt.close(fig)''')
    md("exercise", "新題要推導兩個狀態量的時間平均。逐個判斷要用哪條方程、哪一個端點比值，並寫明所需的正值條件。",
       "For the new system derive both state averages. Identify the equation and endpoint ratio for each, and state the required positivity conditions.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def estimate_means(start, finish, elapsed, rates):
    pass''')
    fit_report(md, code, "G5-12.3-P-02", "12.3", "舉例說明同值與同相位的差別。把解析平均、數值估計和取樣窗口一起列出。",
               "Give an example distinguishing equal readings from equal phase. Report the analytic average, numerical estimate and sampling window.")


def stepchange(md, code):
    md("intro", "兩盞燈由 8 格亮度開始，運作 4 分鐘。燈 A 按每分鐘 0.25 的連續比例速率變暗。燈 B 在第 s 分鐘只調暗一次，其餘時間保持不變。",
       "Two lamps start at 8 brightness units and run for 4 minutes. Lamp A dims continuously at proportional rate 0.25 per minute. Lamp B dims once at minute s and stays constant otherwise.")
    md("hook", "若兩燈最後一樣亮，全程的累計亮度也一樣嗎？",
       "If both lamps end equally bright, must they give equal accumulated light?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "switch 是跳變時刻 s，試 1、2、3。先決定燈 B 跳變後要保持的數值，使兩燈終值相同。",
       "Set switch to minute 1, 2 or 3. Choose the level for lamp B after the jump to match the final level of A.",
       "## 2　探索 · Explore")
    code('inputs','''switch = 1
if switch not in (1, 2, 3):
    raise ValueError("使用建議數值。Try 1, 2, 3.")
import math
def smooth(t):
    return 8*math.exp(-t/4)
finish = smooth(4)
print(finish)''')
    md("theory", "燈 A 的亮度為 8 exp(−t/4)。燈 B 在跳變前保持 8，跳變後保持 8 exp(−1)。A 的累計亮度由積分得到，B 的由兩個長方形面積相加。",
       "Lamp A follows 8 exp(−t/4). Lamp B stays at 8 before the jump and at 8 exp(−1) after. Integrate for A and add two rectangular areas for B.",
       "## 3　模型 · Model")
    code('model','''def jump(t):
    if t < switch:
        return 8
    return finish
total_a = 4*(8-finish)
total_b = 8*switch + finish*(4-switch)
print(total_a, total_b)''')
    md("proof", "核對終點和跳變兩側讀數。用中點法近似兩盞燈的累計量。此處跳變恰好在小區間的邊界上。",
       "Check both endpoints and the values just before and after the jump. Approximate both totals using midpoints. Here the jump lies exactly on a grid boundary.",
       "## 4　簡證 · Justify")
    code('check','''assert jump(0)==smooth(0) and jump(4)==smooth(4)
assert jump(switch-0.001)==8 and jump(switch)==finish
times = [(j+0.5)/100 for j in range(400)]
for curve,exact in [(smooth,total_a),(jump,total_b)]:
    estimate = sum(curve(t) for t in times)/100
    assert abs(estimate-exact) < 0.00001
    print(estimate)''')
    md("plot", "空心點表示左側趨近的亮度，實心點表示當刻記錄的亮度。哪個跳變時刻能令兩燈的累計量最接近？",
       "The open point gives the left limit. The filled point gives the recorded value at that instant. Which switch time makes the totals closest?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
time = [j/50 for j in range(201)]
ax.plot(time, [smooth(t) for t in time], color=ink, label="Lamp A")
ax.plot([0,switch], [8,8], "--", color=accent, label="Lamp B")
ax.plot([switch,4], [finish,finish], "--", color=accent)
ax.scatter(switch, 8, edgecolors=accent, facecolors="white", zorder=4)
ax.scatter(switch, finish, color=accent, zorder=4)
ax.set(xlabel="Time (minutes)", ylabel="Brightness units", ylim=(2,9))
ax.legend(frameon=False, loc="center left", bbox_to_anchor=(1,0.5))
plt.show()
plt.close(fig)''')
    md("exercise", "新題有兩個同時改變的狀態。分開寫連續演化規則和事件規則，標明事件前後兩個位置及時間方向。",
       "The new task changes two states together. Write the continuous and event rules separately. Label both event states and the time direction.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def event_update(before_x, before_y, retained_fraction):
    pass''')
    fit_report(md, code, "G5-12.3-P-03", "12.3", "同時交代瞬時值、累計量的單位與取樣規則。檢查圖有沒有畫出從未出現過的中間狀態。",
               "Specify the units of instantaneous and accumulated readings and the sampling convention. Check the plot for invented intermediate states.")


def capresponse(md, code):
    md("intro", "兩間工作室的正服務指標 x、y 互相支援。支援有上限，x′ = 2y/(1+y)−x，y′ = 2x/(1+x)−y。兩者從同一數值開始。",
       "Two studios support each other through positive service indices x and y. The support saturates. Use x′ = 2y/(1+y)−x and y′ = 2x/(1+x)−y. Start both at the same value.")
    md("hook", "兩方互相支援，是否代表指標只會上升？",
       "If two services support each other, must their indices always rise?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 initial 設為 0.25、1 或 4。在 x = y 時，先核對兩個變化率是否一樣，再看符號。",
       "Choose initial 0.25, 1 or 4. On x = y check that the two rates agree, then inspect their signs.",
       "## 2　探索 · Explore")
    code('inputs','''initial = 0.25
if initial not in (0.25, 1, 4):
    raise ValueError("使用建議數值。Try 0.25, 1, 4.")
import math
def rates(x,y):
    return 2*y/(1+y)-x, 2*x/(1+x)-y
print(*rates(initial,initial))''')
    md("theory", "在對角線上取 x = y = u，兩式都化成 u′ = u(1−u)/(1+u)。取 q = (1−u)/√u，求導得 q′ = −q/2。用 q 找回 √u 時只取正根。",
       "On the diagonal x = y = u, both equations become u′ = u(1−u)/(1+u). Set q = (1−u)/√u. Differentiation gives q′ = −q/2. Recover √u from q using the positive root.",
       "## 3　模型 · Model")
    code('model','''q0 = (1-initial)/math.sqrt(initial)
def service(t):
    q = q0*math.exp(-t/2)
    root = (math.sqrt(q*q+4)-q)/2
    return root**2
print(service(0),service(2),service(6))''')
    md("proof", "由 q√u = 1−u 得到關於 √u 的二次方程。核對初值，並用鄰近兩點驗算所得函數是否同時符合原來兩個速率。",
       "The identity q√u = 1−u gives a quadratic in √u. Check the start and use nearby times to test the recovered function against both rates.",
       "## 4　簡證 · Justify")
    code('check','''assert abs(service(0)-initial) < 1e-12
h = 0.00001
for t in [0.5,1,2]:
    u = service(t)
    slope = (service(t+h)-service(t-h))/(2*h)
    for rate in rates(u,u):
        assert abs(slope-rate) < 1e-8
    print(slope)''')
    md("plot", "虛線代表讀數 1。從其上方及下方出發，分別朝甚麼方向走？只有對角線上的試驗，能否代表所有起點？",
       "The dashed line marks level 1. In which direction do readings move from above and below it? Can diagonal tests alone cover all starts?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
time = [j/25 for j in range(201)]
ax.plot(time, [service(t) for t in time], color=ink, label="Equal indices")
ax.axhline(1, ls="--", color=accent, label="Level 1")
ax.scatter(0, initial, color=ink, zorder=4)
ax.set(xlabel="Time", ylabel="Service index", ylim=(0,4.2))
ax.legend(frameon=False, loc="upper right")
plt.show()
plt.close(fig)''')
    md("exercise", "新題有另一種互相作用。先查對角線是否保持，另試非對角起點。說明解存在的時間範圍及何時需要改寫模型。",
       "The new task uses a different interaction. Test whether the diagonal is preserved and try off-diagonal starts too. State the time interval of validity and when the model needs revision.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def diagonal_rate(level, parameters):
    pass''')
    fit_report(md, code, "G5-12.3-P-05", "12.3", "比較兩個模型的支援項在大讀數時的行為，指出哪個假設決定了可否無限增長。",
               "Compare the support terms at large readings. Identify the assumption controlling whether growth can be unbounded.")


def slopetest(md, code):
    md("intro", "轉動指針在兩個坐標上的讀數滿足 x′ = −3y，y′ = x/3，起點是 (6, 0)。有人提出 x = 6 cos t，y = A sin t，時間以秒計。",
       "A rotating pointer has two coordinate readings governed by x′ = −3y and y′ = x/3. It starts at (6, 0). A proposed path is x = 6 cos t and y = A sin t, with time in seconds.")
    md("hook", "三條候選曲線都由同一點出發。只看開始時的移動方向，能分辨三者嗎？",
       "The three candidate paths start together. Can the initial direction of motion alone distinguish them?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 amplitude 設為 1、2 或 3。先記下兩個起始讀數，再把 y 在起點的斜率和規則要求的值並排。",
       "Set amplitude to 1, 2 or 3. Record both initial readings. Compare the starting slope of y with the value required by the rule.",
       "## 2　探索 · Explore")
    code('inputs','''amplitude = 1
if amplitude not in (1, 2, 3):
    raise ValueError("使用建議數值。Try 1, 2, 3.")
import math
def point(t):
    return 6*math.cos(t), amplitude*math.sin(t)
print(*point(0))
print(amplitude, point(0)[0]/3)''')
    md("theory", "殘差等於候選式的導數減去模型要求的速率。逐項求導，再算 x′ + 3y 和 y′ − x/3。兩項在所有時刻都要等於零。",
       "A residual is the proposed derivative minus the rate the model requires. Differentiate each component, then compute x′ + 3y and y′ − x/3. Both must vanish for every time.",
       "## 3　模型 · Model")
    code('model','''def residual(t):
    x, y = point(t)
    dx = -6*math.sin(t)
    dy = amplitude*math.cos(t)
    return dx + 3*y, dy - x/3
for t in [0, math.pi/4]:
    print(*residual(t))''')
    md("proof", "t = 0 時，第一項殘差必為零，第二項為 A−2。在 t = π/4 再查兩項。用三角函數的係數解釋為何適合的 A 會令兩項恆為零。 程式另用 sin² t + cos² t = 1 核對殘差平方和，其中第一項先除以 3。",
       "At t = 0 the first residual vanishes and the second is A−2. Check both again at t = π/4. Use the trigonometric coefficients to justify why the suitable A makes both vanish identically. The check also squares and adds the residuals after scaling the first by 1/3, using sin² t + cos² t = 1.",
       "## 4　簡證 · Justify")
    code('check','''assert point(0) == (6, 0)
h = 0.00001
slope = (point(h)[1]-point(0)[1])/h
assert abs(slope - amplitude) < 1e-8
for t in [0, math.pi/4, math.pi/2]:
    r, s = residual(t)
    assert abs((r/3)**2+s*s-(amplitude-2)**2) < 1e-8
print(slope)''')
    md("plot", "實線是候選的 y，虛線是模型在起點要求的切線。起始斜率的差異在圖的哪一段最容易看見？",
       "The solid line is the proposed y. The dashed line is the tangent required at the start. Where is the slope discrepancy easiest to see?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
times = [j/100 for j in range(151)]
ax.plot(times, [point(t)[1] for t in times], color=ink, label="Candidate y")
ax.plot([0, 0.75], [0, 1.5], "--", color=accent, label="Required tangent")
ax.scatter(0, 0, color=ink, zorder=4)
ax.set(xlabel="Time (s)", ylabel="Vertical reading", ylim=(-0.1,3.2))
ax.legend(frameon=False, loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "回到新題，先驗算初值和兩個初始斜率。若發現不符，找出可疑係數，修訂後再用任意時刻的代入式核對。",
       "For the new problem test both initial values and both starting slopes. Trace any mismatch to a coefficient. Check the revision by substitution at an arbitrary time.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def initial_residual(parameters, start):
    pass''')
    fit_report(md, code, "G5-12.4-P-01", "12.4", "交代初值、兩個殘差和修正理由。指出一次檢查能排除甚麼，以及為何仍要驗算一般時刻。",
               "Report the start, both residuals and the reason for the correction. Explain what one test can rule out and why a general check is still needed.")


def creditstop(md, code):
    md("intro", "工作室要處理 8 單位的工作。剩餘工作量 x 每小時以比例速率 1 減少，每完成 4 單位消耗 1 點額度。餘額 y 一到零就停機。",
       "A studio has 8 units of work. The remaining workload x decreases at proportional rate 1 per hour. Each 4 units completed cost 1 credit. The machine stops when the balance y reaches zero.")
    md("hook", "兩個餘額都顯示為 0.00，能否判斷它們都已用盡？",
       "If two balances both display 0.00, have both run out?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 budget 設為 1、2 或 3 點。先算完成全部工作共需幾點，再估計應否設定停機時間。",
       "Set budget to 1, 2 or 3 credits. Find the cost of completing all the work and predict whether to set a stopping time.",
       "## 2　探索 · Explore")
    code('inputs','''budget = 1
if budget not in (1, 2, 3):
    raise ValueError("使用建議數值。Try 1, 2, 3.")
import math
required = 8/4
print(required, budget-required)''')
    md("theory", "運作時 x′ = −x，y′ = −x/4，所以 y − x/4 不變。解得 x = 8 exp(−t)，y = budget − 2 + 2 exp(−t)。用 y = 0 求首次停機時間。",
       "During operation x′ = −x and y′ = −x/4. Thus y − x/4 stays constant. We get x = 8 exp(−t) and y = budget − 2 + 2 exp(−t). Solve y = 0 for the first stop.",
       "## 3　模型 · Model")
    code('model','''def state(t):
    x = 8*math.exp(-t)
    return x, budget-2+x/4
stop = None
if budget < required:
    stop = -math.log(1-budget/2)
end = 8 if stop is None else stop
print(end, *state(end))''')
    md("proof", "有限時間內 exp(−t) 恆正。當 budget ≥ 2，程式以 None 表示沒有有限停機時間。逐點核對不變量及非負條件，避免用四捨五入判斷何時停機。",
       "The exponential exp(−t) stays positive at finite times. For budget ≥ 2, None means no finite stop. Check the invariant and nonnegativity along the path. Avoid using rounded balances to decide when to stop.",
       "## 4　簡證 · Justify")
    code('check','''times = [end*j/100 for j in range(101)]
for t in times:
    x, y = state(t)
    assert abs(y-x/4-(budget-2)) < 1e-10
    assert x > 0 and y >= -1e-10
balance = state(end)[1]
if stop is not None:
    assert abs(balance) < 1e-10
print(balance, round(balance,2))''')
    md("plot", "圖只畫到停機或第 8 小時。方形代表實際到達零，圓形代表觀察結束。試比較終點的完整讀數和兩位小數的顯示。",
       "The trace ends at the stop or hour 8. A square marks a zero reached. A circle marks the end of observation. Compare the full final reading with its two-decimal display.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
symbol = "o" if stop is None else "s"
ax.plot(times, [state(t)[1] for t in times], color=ink, label="Balance")
ax.axhline(0, ls="--", color="0.5", lw=0.8)
ax.scatter(end, balance, marker=symbol, color=accent, zorder=4)
ax.set(xlabel="Time in operation (hours)", ylabel="Credits left", ylim=(-0.15,3.15))
ax.legend(frameon=False, loc="upper right")
plt.show()
plt.close(fig)''')
    md("exercise", "為新題建立自己的不變量。對每個初值先找可能的邊界位置，再研究沿軌跡所需時間。若不可能到達，說明極限。",
       "Find an invariant for the new system. For each start locate any candidate boundary point, then analyse the travel time. State the limit for an unreachable boundary.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def first_boundary(start, rates):
    pass''')
    fit_report(md, code, "G5-12.4-P-03", "12.4", "交代不變量、終止事件、剩餘工作量和有限時間檢驗。說明計算時如何分辨極小正數和真正的零。",
               "State the invariant, stopping event, remaining work and finite-time test. Explain how to distinguish a small positive number from a genuine zero.")


def echochannels(md, code):
    md("intro", "兩條音訊通道互相回送信號。設非負訊號強度 x、y 的簡化模型為 x′ = −2x + ky，y′ = kx − 2y，初值為 (3, 1)。時間以秒計，k 是每秒的回送係數。",
       "Two audio channels feed signals back to each other. A simplified model for nonnegative intensities is x′ = −2x + ky and y′ = kx − 2y. Start at (3, 1). Time is in seconds and k is the feedback rate per second.")
    md("hook", "兩個讀數愈來愈接近，是否代表它們都會穩定在某個有限值？",
       "If two readings get closer, must both settle at finite values?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 gain 設為 1、2 或 3，代表 k。計算兩個起始速率，先猜測總強度和兩者差距的變化。",
       "Set gain to 1, 2 or 3 for k. Find both initial rates. Predict how total intensity and the gap will change.",
       "## 2　探索 · Explore")
    code('inputs','''gain = 1
if gain not in (1, 2, 3):
    raise ValueError("使用建議數值。Try 1, 2, 3.")
import math
def rates(x,y):
    return -2*x + gain*y, gain*x - 2*y
print(*rates(3,1))''')
    md("theory", "相加得 S′ = (k−2)S，其中 S = x+y。相減得 D′ = −(k+2)D，其中 D = x−y。先用指數式計算兩者，再用 x = (S+D)/2 和 y = (S−D)/2 還原。",
       "Addition gives S′ = (k−2)S for S = x+y. Subtraction gives D′ = −(k+2)D for D = x−y. Use exponentials to compute both, then recover x = (S+D)/2 and y = (S−D)/2.",
       "## 3　模型 · Model")
    code('model','''def channels(t):
    total = 4*math.exp((gain-2)*t)
    gap = 2*math.exp(-(gain+2)*t)
    return (total+gap)/2, (total-gap)/2
for t in [0,1,2]:
    print(*channels(t))''')
    md("proof", "D 的指數係數對三種設定都為負。逐一查 S 的係數。用 t = 0.5 前後的兩點估算兩個斜率，與原方程比較。",
       "The coefficient in the exponential for D is negative in every trial. Inspect the coefficient for S in each case. Estimate both slopes around t = 0.5 and compare with the original equations.",
       "## 4　簡證 · Justify")
    code('check','''assert channels(0) == (3,1)
h = 0.00001
before = channels(0.5-h)
after = channels(0.5+h)
expected = rates(*channels(0.5))
for a,b,r in zip(before,after,expected):
    slope = (b-a)/(2*h)
    assert abs(slope-r) < 1e-8
    print(slope)''')
    md("plot", "兩條線分別表示總強度和差距。若設備只監察差距，會漏報哪一種情況？",
       "The curves track total intensity and the gap. Which case would a monitor miss if it measured only the gap?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
time = [j/100 for j in range(201)]
samples = [channels(t) for t in time]
ax.plot(time, [x+y for x,y in samples], color=ink, label="Total")
ax.plot(time, [x-y for x,y in samples], "--", color=accent, label="Gap")
ax.set(xlabel="Time (s)", ylabel="Intensity units", ylim=(0,None))
ax.legend(frameon=False, loc="center left", bbox_to_anchor=(1,0.5))
plt.show()
plt.close(fig)''')
    md("exercise", "新題有外加項。先將方程相加和相減，保留每個常數，核對所得方程和起點。判斷可接受的數值範圍。",
       "The new problem includes external inputs. Add and subtract the equations, retaining every constant. Check the resulting equations and initial values. Decide which readings are admissible.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def combine_rates(start, feedback, inputs):
    pass''')
    fit_report(md, code, "G5-12.4-P-05", "12.4", "分開解釋差距和總量，再把兩個結論轉回原來的讀數。指出線性模型可能忽略了甚麼設備限制。",
               "Explain the gap and the total separately. Translate both conclusions back to the original readings. Identify a hardware limit the linear model might omit.")


def pairclock(md, code):
    md("intro", "兩個電子鐘互相校時。x、y 是各自快了多少秒，起始讀數為 9 和 3。時間 t 以分鐘計，x′ = (y−x)/2，y′ = (x−y)/2，觀察至 t = 2。",
       "Two digital clocks adjust to each other. Their offsets x and y start at 9 and 3 seconds fast. With time t in minutes, use x′ = (y−x)/2 and y′ = (x−y)/2 until t = 2.")
    md("hook", "每次都先調整 x，再用新 x 調整 y，兩個鐘的平均偏差是否仍然不變？",
       "If x changes first and y uses that new x, is the mean offset still preserved?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 steps 設為 4、8 或 16 步。粗網格的步長 h = 2/steps。比較第一步中 y 使用舊 x 和新 x 的計算結果。",
       "Set steps to 4, 8 or 16. The coarse step is h = 2/steps. Compare the first y update using the old x with the one using the new x.",
       "## 2　探索 · Explore")
    code('inputs','''steps = 4
if steps not in (4, 8, 16):
    raise ValueError("使用建議數值。Try 4, 8, 16.")
import math
h = 2/steps
first_x = 9 - h*(9-3)/2
print(h, 3+h*(9-3)/2, 3+h*(first_x-3)/2)''')
    md("theory", "同步 Euler 法先以舊讀數計算轉移量 d = h(x−y)/2，再把 x 減 d 和 y 加 d。步長減半時要走雙倍步數才會到達相同終點。",
       "For simultaneous Euler updates compute d = h(x−y)/2 from the old readings. Subtract d from x and add d to y. Halving the step requires twice as many steps to reach the same end time.",
       "## 3　模型 · Model")
    code('model','''def simulate(n):
    x, y = 9, 3
    path = [(x,y)]
    for j in range(n):
        d = (2/n)*(x-y)/2
        x, y = x-d, y+d
        path.append((x,y))
    return path
coarse = simulate(steps)
fine = simulate(2*steps)
print(*coarse[-1], *fine[-1])''')
    md("proof", "相加得 x+y = 12，相減得 (x−y)′ = −(x−y)，所以 x = 6 + 3 exp(−t)。核對總和，並在 t = 2 比較兩個網格的 x 誤差。",
       "Adding gives x+y = 12. Subtracting gives (x−y)′ = −(x−y), so x = 6 + 3 exp(−t). Check the sum and compare errors in x at t = 2 on both grids.",
       "## 4　簡證 · Justify")
    code('check','''target = 6 + 3*math.exp(-2)
for x,y in coarse+fine:
    assert abs(x+y-12) < 1e-10
errors = [abs(path[-1][0]-target) for path in [coarse,fine]]
assert errors[1] < errors[0]
print(*errors)''')
    md("plot", "圓點和叉號代表兩種步長的 x。粗網格第 2 步應配對細網格第幾步？比較同時刻的兩個標記和解析曲線。",
       "Circles and crosses mark x for two step sizes. Which fine step matches coarse step 2? Compare both markers with the analytic curve at a shared time.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
times = [j/100 for j in range(201)]
ax.plot(times, [6+3*math.exp(-t) for t in times], color="0.45", label="Exact x")
for path,m,c,label in [(coarse,"o",ink,"Coarse"),(fine,"x",accent,"Fine")]:
    grid = [2*j/(len(path)-1) for j in range(len(path))]
    ax.plot(grid, [x for x,y in path], m, color=c, fillstyle="none", label=label)
ax.set(xlabel="Elapsed time (minutes)", ylabel="Clock x offset (s)")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "新題有不同的方程。先驗候選解的初值和導數，再同步更新兩個分量，製作同一組時刻的誤差表。",
       "The new problem has different equations. Check the candidate’s initial values and derivatives, then update both components together. Tabulate errors at common times.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def simultaneous_step(t, x, y, h):
    pass''')
    fit_report(md, code, "G5-12.5-P-01", "12.5", "列明比較時刻、兩個步長和兩分量的誤差。用第一步算例指出前後更新次序會怎樣改變結果。",
               "Give the comparison times, both step sizes and both component errors. Use the first step to show how update order can change the result.")


def gridflip(md, code):
    md("intro", "兩個相連水箱同時放水。以分鐘和公升計，x′ = −x + 1.5(y−x)，y′ = −y + 1.5(x−y)，初始水量為 5 和 3。模擬 3 分鐘。",
       "Two connected tanks drain together. In minutes and litres, use x′ = −x + 1.5(y−x) and y′ = −y + 1.5(x−y). Start at 5 and 3 litres and simulate 3 minutes.")
    md("hook", "若總水量每一步都在下降，能否保證兩個水箱的數值都合理？",
       "If total water falls at each step, must both tank readings be reasonable?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 steps 設為 12、6 或 4。先算 h = 3/steps，預測水量差乘以 1−4h 後會否反號或放大。",
       "Set steps to 12, 6 or 4. Find h = 3/steps. Predict whether multiplying the difference by 1−4h will reverse its sign or increase its magnitude.",
       "## 2　探索 · Explore")
    code('inputs','''steps = 12
if steps not in (12, 6, 4):
    raise ValueError("使用建議數值。Try 12, 6, 4.")
import math
h = 3/steps
print(h, 1-h, 1-4*h)''')
    md("theory", "用同一對舊讀數計算兩條 Euler 更新式。保留首次負讀數的步號和時間，後面的數值只供分析計算法的誤差。",
       "Use the same pair of old readings for both Euler updates. Record the first negative step and its time. Use subsequent numbers only to diagnose the method.",
       "## 3　模型 · Model")
    code('model','''x, y = 5, 3
path = [(x,y)]
first = None
for j in range(1,steps+1):
    transfer = 1.5*(y-x)
    x, y = x+h*(-x+transfer), y+h*(-y-transfer)
    path.append((x,y))
    if first is None and min(x,y) < 0:
        first = j
print(x,y)
print(first, None if first is None else first*h)''')
    md("proof", "原方程相加和相減可得 x+y = 8 exp(−t)，x−y = 2 exp(−4t)。所以總量恆大於差的絕對值。核對 Euler 每一步的總量和差是否分別乘以 1−h 和 1−4h。",
       "Adding and subtracting the original equations gives x+y = 8 exp(−t) and x−y = 2 exp(−4t). The total always exceeds the absolute gap. Check that Euler multiplies the total by 1−h and the gap by 1−4h at each step.",
       "## 4　簡證 · Justify")
    code('check','''for (a,b),(x,y) in zip(path,path[1:]):
    assert abs(x+y-(1-h)*(a+b)) < 1e-10
    assert abs(x-y-(1-4*h)*(a-b)) < 1e-10
print(min(min(pair) for pair in path))''')
    md("plot", "在相圖上沿圓點由 (5, 3) 出發。哪一個設定最先離開第一象限？為何細網格一開始就落在 x = y 上？",
       "Follow the phase plot markers from (5, 3). Which setting leaves the first quadrant earliest? Why does the fine grid reach x = y after one step?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
time = [j/100 for j in range(301)]
a = [4*math.exp(-t) for t in time]
b = [math.exp(-4*t) for t in time]
ax.axhline(0, lw=0.8, color="0.6")
ax.axvline(0, lw=0.8, color="0.6")
ax.plot(*zip(*path), "o--", color=accent, ms=4, label="Euler")
ax.plot([u+v for u,v in zip(a,b)], [u-v for u,v in zip(a,b)], color=ink, label="Exact")
ax.scatter(5,3, color=ink, marker="s", label="Start", zorder=4)
ax.set(xlabel="Tank x (L)", ylabel="Tank y (L)")
ax.legend(frameon=False, loc="center left", bbox_to_anchor=(1,0.5))
plt.show()
plt.close(fig)''')
    md("exercise", "為新題分別繪出兩個時間圖和一個相圖。找出粗步長的第一個異常點，縮小步長重算，保留異常記錄。",
       "For the new task draw both time plots and a phase plot. Identify the first unusual point on the coarse grid. Keep that record and repeat with a smaller step.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def diagnose_steps(start, duration, h):
    pass''')
    fit_report(md, code, "G5-12.5-P-05", "12.5", "同時報告首次負讀數的時間與步號，並說明數值誤差怎樣影響對模型的解讀。",
               "Report both the time and step of the first negative reading. Explain how numerical error affects interpretation of the model.")


def orbitdrift(md, code):
    md("intro", "畫筆從 (1, 0) 出發，速度為 x′ = −y，y′ = x。時間以秒計。比較 Euler 法與 Heun 法畫一整圈後的半徑平方。",
       "A pen starts at (1, 0) with velocity x′ = −y and y′ = x. Time is in seconds. Compare the squared radii after one turn using Euler and Heun.")
    md("hook", "畫出來看似一個圓，就代表半徑一直不變嗎？",
       "If the drawing looks circular, did its radius remain constant?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 steps 設為 12、24 或 48。每步長 h = 2π/steps。先核對 (x²+y²)′ = 2x(−y)+2yx = 0。",
       "Set steps to 12, 24 or 48. The step is h = 2π/steps. First check that (x²+y²)′ = 2x(−y)+2yx = 0.",
       "## 2　探索 · Explore")
    code('inputs','''steps = 12
if steps not in (12, 24, 48):
    raise ValueError("使用建議數值。Try 12, 24, 48.")
import math
h = 2*math.pi/steps
print(h, 2*math.pi)''')
    md("theory", "Euler 法沿起點速度走一步。Heun 法以此步為預測位置，再取起點和預測位置的平均速度，從該步的起點重新走這一步。",
       "Euler takes one step using the starting velocity. Heun treats that endpoint as a prediction. It retakes the step from the same start using the average of the starting and predicted velocities.",
       "## 3　模型 · Model")
    code('model','''def drift(use_heun):
    x, y = 1, 0
    errors = []
    for j in range(steps):
        u, v = x-h*y, y+h*x
        if use_heun:
            x, y = x-h*(y+v)/2, y+h*(x+u)/2
        else:
            x, y = u, v
        errors.append(x*x+y*y-1)
    return errors
euler = drift(False)
heun = drift(True)
print(euler[-1], heun[-1])''')
    md("proof", "Euler 一步後的坐標是 (x−hy, y+hx)。展開平方和，交叉項互相抵消。Heun 法則把當中的 x 和 y 主項分別乘以 1−h²/2。驗算兩個半徑平方的乘數。",
       "One Euler step gives (x−hy, y+hx). When we square and sum, the cross terms cancel. In Heun the leading x and y each acquire the factor 1−h²/2. Check both squared-radius multipliers.",
       "## 4　簡證 · Justify")
    code('check','''for values, factor in [(euler,1+h*h),(heun,1+h**4/4)]:
    for j,value in enumerate(values,1):
        assert abs(1+value-factor**j) < 1e-9
    print(values[0])''')
    md("plot", "縱軸用對數刻度表示半徑平方減 1，略去起點的零。比較同一時刻兩種方法的漂移。步長減半後終點怎樣變化？",
       "The logarithmic scale shows the squared radius minus 1, omitting zero at the start. Compare drift at a common time. How does the endpoint change when the step halves?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
times = [h*j for j in range(1,steps+1)]
ax.semilogy(times, euler, "o-", color=ink, ms=3, label="Euler")
ax.semilogy(times, heun, "s--", color=accent, ms=3, label="Heun")
ax.set(xlabel="Time (s)", ylabel="Squared radius minus 1", ylim=(0.00004,30))
ax.legend(frameon=False, loc="lower right")
plt.show()
plt.close(fig)''')
    md("exercise", "新題的閉合軌道未必是圓。找出適合該模型的不變量，記錄兩種算法沿途的偏差和最終偏差。",
       "The new closed path need not be circular. Find an invariant for that model and track the deviation along both numerical paths and at the endpoint.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def invariant_drift(path, invariant):
    pass''')
    fit_report(md, code, "G5-12.5-J-01", "12.5", "交代不變量的推導、每種方法的步長和漂移量。另列一項未能僅憑不變量確認的性質。",
               "Derive the invariant. Give each step size and drift. Describe one property that cannot be checked with the invariant alone.")


def batchledger(md, code):
    md("intro", "打印室有 60 單位工作，分成待分流 A、待加工 B、已完成 C。每小時從 A 直接進 C 的速率為 A/2，從 A 進 B 也是 A/2。從 B 進 C 的速率為 B/2。",
       "A print room has 60 work units split among routing A, processing B and completed work C. Work moves from A to C at A/2 units per hour, from A to B at A/2 and from B to C at B/2.")
    md("hook", "若三次試驗的完成量曲線完全重疊，能否斷定加工區需要的容量一樣？",
       "If three trials have identical completion curves, must they require the same processing capacity?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 queued 設為 0、12 或 36，代表起始 B。餘下的工作全在 A。先列三條路線的方向，標出每次轉移從哪一欄扣除。",
       "Set queued to 0, 12 or 36 for the initial B. All other work starts in A. Trace the three routes and mark which column each transfer debits.",
       "## 2　探索 · Explore")
    code('inputs','''queued = 0
if queued not in (0, 12, 36):
    raise ValueError("使用建議數值。Try 0, 12, 36.")
a, b, c = 60-queued, queued, 0
h = 0.5
print(a,b,c)''')
    md("theory", "每半小時用 Euler 法更新一次。先按舊讀數計算三個轉移量。同一個轉移量要在來源扣一次，在目的地加一次。",
       "Use Euler updates every half hour. Compute all three transfers from the old readings. Debit each transfer once at its source and credit it once at its destination.",
       "## 3　模型 · Model")
    code('model','''path = [(a,b,c)]
for j in range(8):
    ab = h*a/2
    ac = h*a/2
    bc = h*b/2
    a, b, c = a-ab-ac, b+ab-bc, c+ac+bc
    path.append((a,b,c))
peak = max(b for a,b,c in path)
print(peak, *path[-1])''')
    md("proof", "三條路線的收支相抵，所以 A+B+C 保持 60。每步 A+B 只減去送往 C 的工作，故更新後剩原來的四分之三。兩項都要核對。",
       "Each debit has a matching credit, so A+B+C stays at 60. Only transfers to C reduce A+B. Each step leaves three quarters of the previous unfinished work. Check both facts.",
       "## 4　簡證 · Justify")
    code('check','''for j,(a,b,c) in enumerate(path):
    assert min(a,b,c) >= 0
    assert abs(a+b+c-60) < 1e-10
    assert abs(a+b-60*0.75**j) < 1e-10
print(*path[1])''')
    md("plot", "比較三次的 B 曲線。每次試驗在觀測點上的最大 B 是多少？完成量相同時，這個最大值會否改變？",
       "Compare the three B curves. What is the largest sampled B in each trial? Can that peak change while completed totals agree?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
times = [h*j for j in range(len(path))]
A, B, C = zip(*path)
ax.plot(times, A, "o--", color="0.45", ms=4, label="Routing A")
ax.plot(times, B, "s-", color=ink, ms=4, label="Processing B")
ax.plot(times, C, "^:", color=accent, ms=5, label="Completed C")
ax.set(xlabel="Time (hours)", ylabel="Work units", ylim=(-2,62))
ax.legend(frameon=False, loc="center left", bbox_to_anchor=(1,0.5))
plt.show()
plt.close(fig)''')
    md("exercise", "新題另有啟動條件。先跟蹤第一步有沒有轉移，再檢查每個狀態非負、總帳守恆和不同起點的峰值。",
       "The new system has a separate activation rule. Trace whether anything moves at the first step. Check nonnegativity, conservation and peaks under different starts.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def check_transfers(start, path, h):
    pass''')
    fit_report(md, code, "G5-12.5-J-03", "12.5", "畫出轉移方向，列出每次試驗的峰值與時刻。區分離散觀測的最大值和連續過程的真正峰值。",
               "Draw the transfer directions and give the peak and its time for each trial. Distinguish a sampled maximum from a continuous peak.")


def entryfloor(md, code):
    md("intro", "校園合唱團用 x 表示參與規模，範圍為 0 至 36。練習室最多支援 30 人。入團與退出的淨變化率由人數和最低開班人數決定。所有數值均為模擬。",
       "A school choir has participation level x between 0 and 36 and rehearsal capacity 30. Net change depends on participation and the minimum needed to run a class. All values are simulated.")
    md("hook", "若只有 10 人出席，擴大排練室一定能避免人數繼續下降嗎？",
       "With 10 present, will a larger room always prevent a decline?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "改 minimum，閱讀 x 等於 10 時兩個模型的讀數，記下正負號。",
       "Change minimum and record the signs of both predictions at x equal to 10.",
       "## 2　探索 · Explore")
    code('inputs','''minimum = 12
if minimum not in (12, 6, 18):
    raise ValueError("使用建議數值。Try 12, 6, 18.")
levels = list(range(37))
def reference(x):
    return x*(30-x)/150
print(reference(10))''')
    md("theory", "基準模型用 x(30−x)/150。門檻模型加入 (x−minimum)/10 這個因子。負值表示退出多於加入。",
       "Use x(30−x)/150 as a baseline. Multiply it by (x−minimum)/10 in the threshold model. Negative change means departures exceed arrivals.",
       "## 3　模型 · Model")
    code('model','''def rate(x):
    return reference(x)*(x-minimum)/10
print(rate(10))''')
    md("proof", "在 0 與 30 之間，基準值為正。新增因子在門檻兩邊變號。分別檢查三個零點及門檻左右一格。",
       "Between 0 and 30 the baseline is positive. The extra factor changes sign across the threshold. Check the three zeros and one step to each side of the threshold.",
       "## 4　簡證 · Justify")
    code('check','''assert all(rate(x) == 0 for x in (0,minimum,30))
assert rate(minimum-1) < 0 < rate(minimum+1)
print(rate(minimum-1), rate(minimum+1))''')
    md("plot", "先沿橫軸找零點，再比較兩個模型在 10 人時的方向。",
       "Find the zeros along the horizontal axis, then compare directions at 10 members.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(levels, [reference(x) for x in levels], "--", color=accent, label="Baseline")
ax.plot(levels, [rate(x) for x in levels], color=ink, label="With threshold")
ax.axhline(0, color="0.4", lw=0.9)
ax.scatter([minimum,10],[0,rate(10)],color=ink,zorder=4)
ax.set(xlabel="Participation (members)", ylabel="Net change (members/week)")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "另建一條符合新情境的三次曲線。用指定觀察定出比例因子，並驗算數量和方向。",
       "Build a fresh cubic for the new setting. Calibrate its scale from the observation and check both magnitude and direction.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def threshold_law(stock, floor, capacity):
    pass''')
    fit_report(md, code, "G5-13.4-P-03", "13.4", "標出零點、方向和已知的模型限制。",
               "Show zeros, directions and known limitations.")


def bufferstock(md, code):
    md("intro", "戲劇社的道具庫約有 20 套可用道具。實際數量在 20 左右，radius 是誤差上限。兩個維修組對每週修復能力的預測不同。",
       "A drama group has about 20 usable prop sets. The parameter radius bounds the counting error. Two teams predict different weekly repair capacity.")
    md("hook", "兩隊各自報出中間值，取較小的整數就足夠嗎？",
       "Does taking the smaller whole number at the central estimate suffice?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "用 range 列出所有可能整數。右端要加 1，因為 Python 的停止值不包括在內。",
       "List possible counts with range. Add 1 at the right because Python excludes the stop value.",
       "## 2　探索 · Explore")
    code('inputs','''radius = 4
if radius not in (4, 2, 6):
    raise ValueError("使用建議數值。Try 4, 2, 6.")
import math
xs = list(range(20-radius,21+radius))
print(xs[0],xs[-1])''')
    md("theory", "兩組每週修復量為 A = 9−(x−20)²/8 與 B = 8+(x−20)/4。承諾不可超過任何允許情境的容量。",
       "Weekly capacities are A = 9−(x−20)²/8 and B = 8+(x−20)/4. A promise must not exceed capacity in any allowed scenario.",
       "## 3　模型 · Model")
    code('model','''a = [9-(x-20)**2/8 for x in xs]
b = [8+(x-20)/4 for x in xs]
cap = math.floor(min(a+b))
print(min(a),min(b),cap)''')
    md("proof", "A 隨偏差平方增加而減少，B 在最左邊最小。兩個端點足以獨立驗證枚舉結果。",
       "A falls with squared deviation. B is smallest at the left. The two endpoints suffice to verify enumeration independently.",
       "## 4　簡證 · Justify")
    code('check','''assert cap == math.floor(min(9-radius**2/8,8-radius/4))
assert all(v >= cap for v in a+b)
assert any(v < cap+1 for v in a+b)
print(min(a+b)-cap)''')
    md("plot", "看水平線與兩條曲線的距離。把承諾增加一套，哪個場景會首先無法達標？",
       "Look at gaps above the horizontal line. If one extra set is promised, which scenario fails first?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(xs,a,"o-",color=ink,label="A")
ax.plot(xs,b,"x--",color=accent,label="B")
ax.axhline(cap,ls=":",color="0.3",label="Promise")
ax.set(xlabel="Usable sets",ylabel="Sets per week")
ax.set_ylim(min(cap,min(a+b))-.5,max(a+b)+1.4)
ax.legend(ncol=3,frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "回到作品庫，逐個模型查可行範圍，再加入登記延誤及分配規則。",
       "For the catalogue check each model across the feasible range, then address reporting delays and allocation rules.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def safe_release(lower, upper, models):
    pass''')
    fit_report(md, code, "G5-13.4-P-05", "13.4", "列出最壞情境和限制失效的證據。",
               "Name the worst case and evidence of a failed bound.")


def stallcharge(md, code):
    md("intro", "模擬校慶攤位每位訪客帶來 10 點收入，變動成本 4 點，租用設備另需 72 點。場地按每位訪客收 ticket 點。",
       "In a simulated school fair, a stall earns 10 credits per visitor. Variable cost is 4 credits, equipment rental is 72 and the venue takes ticket credits per visitor.")
    md("hook", "若入場人數增加一倍，場地費總額與每月固定費會怎樣變化？",
       "If attendance doubles, what happens to total per-visitor charges and to a fixed fee?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 ticket 從 2 改為 0 或 4。先求每多一人留下多少點，再估要多少人才能支付設備租金。",
       "Change ticket from 2 to 0 or 4. Work out how many credits each additional person contributes, then estimate the attendance needed for rental.",
       "## 2　探索 · Explore")
    code('inputs','''ticket = 2
if ticket not in (2, 0, 4):
    raise ValueError("使用建議數值。Try 2, 0, 4.")
import math
contribution = 10-4-ticket
print(contribution)''')
    md("theory", "n 人的盈餘為 (10−4−ticket)n−72。另一種做法是收固定 36 點，不再逐人收費。兩種做法都要付設備租金。",
       "Surplus at attendance n is (10−4−ticket)n−72. The alternative is a flat charge of 36 credits with no per-person levy. Both pay equipment rental.",
       "## 3　模型 · Model")
    code('model','''def variable(n):
    return contribution*n-72
def flat(n):
    return 6*n-72-36
first = math.ceil(72/contribution)
fixed_first = math.ceil((72+36)/6)
print(first,fixed_first)''')
    md("proof", "每人貢獻為正時，盈餘嚴格增加。檢查第一個非負整數人數，並驗證少一人仍為負值。",
       "With a positive contribution the surplus strictly increases. Check the first nonnegative outcome and verify that one fewer visitor still gives a loss.",
       "## 4　簡證 · Justify")
    code('check','''for f,n in [(variable,first),(flat,fixed_first)]:
    assert f(n-1) < 0 <= f(n)
print(variable(24), flat(24))''')
    md("plot", "讀取兩條線與零線的交點。兩個門檻相同是否表示整條直線重疊？",
       "Read both zero crossings. Do identical break-even counts imply identical lines?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
counts = list(range(43))
ax.plot(counts,[variable(n) for n in counts],color=ink,label="Per visitor")
ax.plot(counts,[flat(n) for n in counts],"--",color=accent,label="Flat")
ax.axhline(0,color="0.3",lw=.9)
ax.scatter([first,fixed_first],[0,0],s=34,color=ink,zorder=4)
ax.set(xlabel="Visitors",ylabel="Surplus (credits)")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "新題中的存量與交付量不同。分開寫單位成本及收費，再檢查收支門檻是否可達。",
       "Stock and deliveries are different in the new task. Express unit cost and charge separately, then check if break-even is attainable.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def feasible_threshold(price, charge, capacity):
    pass''')
    fit_report(md, code, "G5-13.4-P-07", "13.4", "分清平均費用和邊際費用，註明可行範圍。",
               "Separate average and marginal fees and state the feasible range.")


def mixslope(md, code):
    md("intro", "音效師把 T 秒片段分給兩個聲道，長度 u、v 可連續調整，非負且 u+v = T。失真分數是 u²+4v²。已知 T = 10，想預計加長片段後的最低分。",
       "A sound designer splits a clip of T seconds between two channels. Durations u and v are nonnegative, continuously adjustable and satisfy u+v = T. Distortion is scored as u²+4v². Starting at T = 10, predict the lowest score after extending the clip.")
    md("hook", "先在原來的最佳配置上加時，還是重新分配兩段時間？用原來的斜率預測新最低分會偏高還是偏低？",
       "Would you extend one channel at the old optimum or reallocate both durations? Will the old slope overestimate or underestimate the new minimum?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 extra 依次改成 0.5、1、2 秒。觀察把新增時間全部撥給第一或第二聲道時的兩個分數。",
       "Set extra to 0.5, 1 and 2 seconds in turn. Compare scores when the entire increase goes to the first channel or the second.",
       "## 2　探索 · Explore")
    code('inputs','''extra = 0.5
if extra not in (0.5, 1, 2):
    raise ValueError("使用建議數值。Try 0.5, 1, 2.")
base = 10
def score(u, v):
    return u**2 + 4*v**2
print(score(8+extra, 2), score(8, 2+extra))''')
    md("theory", "用 L = u²+4v²−m(u+v−T)。兩個偏導為零給出 2u = 8v = m。代回時間限制，先計算最優分配，再用舊的 m 乘增加的秒數，預測分數變化。",
       "Use L = u²+4v²−m(u+v−T). Setting both partial derivatives to zero gives 2u = 8v = m. Substitute into the time constraint, find the best allocation and multiply the old m by the extra seconds to predict the score change.",
       "## 3　模型 · Model")
    code('model','''def allocate(t):
    v = t/5
    u = t-v
    return u, v, score(u,v)
u0, v0, initial = allocate(base)
slope = 2*u0
prediction = initial + slope*extra
u, v, exact = allocate(base+extra)
print(u, v, slope, prediction, exact)''')
    md("proof", "代入 v = T−u，配方得 5(u−4T/5)²+4T²/5。最小值的導數為 8T/5。用這條公式核對程式的 m 和預測誤差。",
       "Substituting v = T−u and completing the square gives 5(u−4T/5)²+4T²/5. The derivative of the minimum value is 8T/5. Check the computed m and prediction error against this formula.",
       "## 4　簡證 · Justify")
    code('check','''gap = exact-prediction
assert abs(u+v-base-extra) < 1e-9
assert abs(slope-8*base/5) < 1e-9
assert abs(gap-4*extra**2/5) < 1e-9
assert exact < min(score(8+extra,2), score(8,2+extra))
print(gap, gap/extra**2)''')
    md("plot", "實線每一點都重新分配過。虛線保留起點斜率。找出同一秒數的兩個標記，對照圖中垂直距離和程式輸出的差。",
       "Each point on the solid curve uses a new allocation. The dashed line keeps the initial slope. At a shared duration compare the vertical distance between markers with the printed gap.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
grid = [base+extra*j/100 for j in range(111)]
ax.plot(grid, [allocate(t)[2] for t in grid], color=ink, label="Minimum")
ax.plot(grid, [initial+slope*(t-base) for t in grid], "--", color=accent, label="Tangent")
ax.plot(base+extra, exact, "o", color=ink, fillstyle="none")
ax.plot(base+extra, prediction, "x", color=accent)
ax.set(xlabel="Total duration (s)", ylabel="Distortion score")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "新題改用儲量和不同佔位。先寫明每增加一格的費用單位和正負號，再將乘子預測與重新求解並排。",
       "The independent problem uses stocks with different space requirements. State the cost units and sign per extra slot. Compare a multiplier prediction with a fresh optimization.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def compare_storage_costs(capacity, change):
    pass''')
    fit_report(md, code, "G5-13.3-P-01", "13.3", "列出新增容量、兩次最佳分配與兩個成本比較，清楚交代乘子符號和預測誤差的方向。",
               "Give the capacity change, both optimal allocations and the cost comparison. Explain the sign of the multiplier and the direction of prediction error.")


def ringlimit(md, code):
    md("intro", "舞台燈沿半徑 5 米的圓軌道移動，x²+y² = 25。方向分數為 3x+4y，越高越好。因為上方封閉，只能使用 y ≤ ceiling 的位置。",
       "A stage lamp moves around a circular track of radius 5 metres with x²+y² = 25. Higher directional scores 3x+4y are better. An overhead closure permits only positions with y ≤ ceiling.")
    md("hook", "封閉上方軌道後，原來全圓的最佳位置仍可到達嗎？最佳位置有沒有可能落在開放路段的端點？",
       "Can we still reach the best point on the full circle after closing the upper section? Could an endpoint of the open track be optimal?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 ceiling 設為 0、2、3 米。先固定高度，算出同一水平線上左右兩點的分數。",
       "Set ceiling to 0, 2 and 3 metres. Hold height fixed and compute the scores of the left and right points on that horizontal line.",
       "## 2　探索 · Explore")
    code('inputs','''ceiling = 0
if ceiling not in (0, 2, 3):
    raise ValueError("使用建議數值。Try 0, 2, 3.")
import math
def score(x,y):
    return 3*x + 4*y
edge = math.sqrt(25-ceiling**2)
print(score(-edge,ceiling), score(edge,ceiling))''')
    md("theory", "固定 y 後較大的 x 得分較高。在右半圓每隔 0.01 米取一個高度，用 max 找到得分最大的樣本。比較完整和受限軌道。",
       "For a fixed y the larger x scores higher. Sample the right semicircle at height intervals of 0.01 metres and use max to locate the highest sample score. Compare the full and restricted tracks.",
       "## 3　模型 · Model")
    code('model','''def sample(top):
    points = []
    for j in range(-500, 100*top+1):
        y = j/100
        x = math.sqrt(25-y*y)
        points.append((score(x,y),x,y))
    return points
full = sample(5)
open_arc = sample(ceiling)
best, x0, y0 = max(full)
allowed, x1, y1 = max(open_arc)
print(best, x0, y0, allowed, x1, y1)''')
    md("proof", "由 (3x+4y)²+(4x−3y)² = 25(x²+y²) 可檢查全圓上界。右半圓得分對 y 的導數為 4−3y/√(25−y²)，在 −5 < y < 4 為正。結合端點的連續性，判斷取樣有否錯過更高分。",
       "Use (3x+4y)²+(4x−3y)² = 25(x²+y²) to check a bound on the full circle. On the right semicircle the score derivative with respect to y is 4−3y/√(25−y²), positive for −5 < y < 4. Use continuity at endpoints to decide whether a better score escaped sampling.",
       "## 4　簡證 · Justify")
    code('check','''assert abs(best-25)<1e-9
assert abs(4*x0-3*y0)<1e-9
assert y1 == ceiling
assert all(abs(x*x+y*y-25)<1e-9 and y<=ceiling for s,x,y in open_arc)
print(best-allowed, score(-x1,y1))''')
    md("plot", "灰色虛線是全圓，實線是仍可使用的軌道。叉號是全圓的得分最高點，圓點只考慮可用軌道。試用等分線的方向解釋兩點的距離。",
       "The grey dashed circle is the full track and the solid arc remains open. The cross maximizes score on the full circle. The dot uses only open track. Use the orientation of the constant-score line to explain the separation.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(8, 6.2), dpi=125, layout="constrained")
for sign in [-1,1]:
    for points,style,c in [(full,"--","0.55"),(open_arc,"-",ink)]:
        ax.plot([sign*x for s,x,y in points],[y for s,x,y in points],style,color=c)
xx = [-5,5]
ax.plot(xx,[(allowed-3*x)/4 for x in xx],":",color=accent,label="Equal score")
ax.plot(x0,y0,"x",color="0.2",label="Full track")
ax.plot(x1,y1,"o",color=ink,label="Open track")
ax.set(xlabel="Position x (m)",ylabel="Height y (m)",xlim=(-5.6,5.6),ylim=(-5.6,5.6),aspect="equal")
ax.legend(frameon=False,loc="center left",bbox_to_anchor=(1,0.5))
plt.show()
plt.close(fig)''')
    md("exercise", "新題有三個坐標。分別列出整個曲面及截線的限制，核查所有候選點是否可達、哪些位置並列最高。",
       "The new problem has three coordinates. List constraints separately for the whole surface and its section. Check every candidate for feasibility and all ties for the highest score.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def compare_surface_and_section(candidates):
    pass''')
    fit_report(md, code, "G5-13.3-P-05", "13.3", "提交兩組限制、所有最高分位置及核對方法，指出有沒有候選點被附加限制排除。",
               "Give both constraint sets, every maximizing location and the checks you used. Identify any candidates excluded by the added constraint.")


def pinerror(md, code):
    md("intro", "三支標尺相對中心的水平位置是 −1、0、1 米，讀數原為 2、4、6 厘米。只把中心標尺的讀數改動 offset 厘米。用直線估計讀數，令垂直殘差的平方和最小。",
       "Three gauges at horizontal offsets of −1, 0 and 1 metres originally read 2, 4 and 6 centimetres. Change only the middle reading by offset centimetres. Fit a line by minimizing the sum of squared vertical residuals.")
    md("hook", "中心讀數上移或下移時，最貼近三個讀數的直線會轉動，還是只會平移？",
       "When the centre reading moves up or down, does the line closest to all three readings rotate or just translate?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "將 offset 設為 −3、1、3。固定殘差等於擬合值減讀數，先量度原直線在各點的殘差。",
       "Set offset to −3, 1 and 3. Define residual as fitted value minus reading and first measure the residuals of the original line.",
       "## 2　探索 · Explore")
    code('inputs','''offset = -3
if offset not in (-3, 1, 3):
    raise ValueError("使用建議數值。Try -3, 1, 3.")
positions = [-1,0,1]
readings = [2,4+offset,6]
def residuals(m,b):
    return [m*x+b-y for x,y in zip(positions,readings)]
print(*residuals(2,4))''')
    md("theory", "用 mx+b 作預測。位置 x 的總和是零，於是令殘差總和為零可直接找到 b。再令 x 乘殘差的總和為零求 m。zip 把每個位置配對相應讀數。",
       "Predict with mx+b. The positions x sum to zero, so setting the residual sum to zero gives b directly. Set the sum of x times each residual to zero to obtain m. The zip function pairs each position with its reading.",
       "## 3　模型 · Model")
    code('model','''b = sum(readings)/len(readings)
m = sum(x*y for x,y in zip(positions,readings))/sum(x*x for x in positions)
errors = residuals(m,b)
def loss(m,b):
    return sum(e*e for e in residuals(m,b))
print(m, b, *errors, loss(m,b))''')
    md("proof", "若斜率和截距再改動 a 和 c，平方和的增量為 Σ(ax+c)²，因為兩個交叉項都為零。只要兩個改動有一個非零，這個和就大於零。試用另一條直線驗算。",
       "Changing slope and intercept by a and c increases the squared error by Σ(ax+c)² since both cross terms vanish. With any nonzero change the sum is positive. Test this with another line.",
       "## 4　簡證 · Justify")
    code('check','''assert abs(sum(errors)) < 1e-9
assert abs(sum(x*e for x,e in zip(positions, errors))) < 1e-9
a, c = 1, -0.5
increase = loss(m+a,b+c)-loss(m,b)
assert abs(increase-sum((a*x+c)**2 for x in positions)) < 1e-9
print(increase, loss(2,4)-loss(m,b))''')
    md("plot", "空心圓是讀數，直線是擬合結果，虛線段是垂直距離。試從圖上讀出三個殘差的正負，核對程式輸出。",
       "Open circles show readings, the line shows the fit and dashed segments show vertical distances. Read the three residual signs from the plot and compare with the output.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(positions,[m*x+b for x in positions],color=ink,label="Fit")
for x,y in zip(positions,readings):
    ax.plot([x,x],[y,m*x+b],"--",color=accent)
ax.plot(positions,readings,"o",color=accent,fillstyle="none",markersize=9,label="Gauges")
ax.set(xlabel="Horizontal position (m)",ylabel="Reading (cm)",xticks=positions,xlim=(-1.2,1.2),ylim=(0,8))
ax.legend(frameon=False,loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "新題改為平面。列出每個讀數的帶符號垂直殘差，找出限制關係，再用另一條路徑驗算平方和。",
       "The independent task uses a plane. Write a signed vertical residual for every reading, find the constraint relation and verify the squared error by a different method.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def plane_residuals(points, coefficients):
    pass''')
    fit_report(md, code, "G5-13.3-P-06", "13.3", "寫明殘差方向和單位，交代能否精確擬合，並附帶原始讀數、擬合值和兩種最小平方檢查。",
               "State the residual direction and units. Discuss exact fit and include original readings, fitted values and two checks on the least-squares result.")


def dialbend(md, code):
    md("intro", "轉盤上的標記在單位圓上，位置是 (cos t, sin t)，角度 t 用弧度。水平位移量 d = 1−cos t，得分 F(t) = d²+bias×d。研究 t = 0 附近轉動少許會令分數怎樣改變。",
       "A dial marker lies at (cos t, sin t) on the unit circle with t in radians. Its horizontal displacement is d = 1−cos t and its score is F(t) = d²+bias×d. Examine how a small rotation near t = 0 changes the score.")
    md("hook", "三個設定在零角度都有水平切線。只用這條切線能預測轉動後分數升跌嗎？",
       "All three settings have a horizontal tangent at zero angle. Can that tangent alone predict whether a turn raises or lowers the score?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 bias 設為 −0.2、0、0.2。先預測左右各轉 0.4 弧度的分數，再核對對稱性。",
       "Set bias to −0.2, 0 and 0.2. First predict the scores after turning 0.4 radians either way, then check symmetry.",
       "## 2　探索 · Explore")
    code('inputs','''bias = -0.2
if bias not in (-0.2, 0, 0.2):
    raise ValueError("使用建議數值。Try -0.2, 0, 0.2.")
import math
def score(t):
    d = 1-math.cos(t)
    return d*d + bias*d
print(score(-0.4), score(0.0), score(0.4))''')
    md("theory", "二階差分把兩邊分數相加，減去兩倍中心分數，再除以步長的平方。比較步長 0.4、0.2、0.1 的結果，觀察數值是否趨近某個值。",
       "The second difference adds both side scores, subtracts twice the centre score and divides by the squared step size. Compare steps of 0.4, 0.2 and 0.1 and look for a limiting value.",
       "## 3　模型 · Model")
    code('model','''steps = [0.4,0.2,0.1]
def second(h):
    return (score(h)-2*score(0)+score(-h))/(h*h)
estimates = [second(h) for h in steps]
print(*estimates)''')
    md("proof", "用 1−cos t = 2 sin²(t/2)，配合 sin u / u 在 u 趨向零時趨向 1，可得 d/t² 趨向 1/2。故二階差分趨向 bias。當它趨向零時，回到原始得分檢查正負。",
       "Using 1−cos t = 2 sin²(t/2) and sin u / u tending to 1 as u tends to zero gives d/t² tending to 1/2. Thus the second difference tends to bias. When its limit vanishes, return to the original score to check signs.",
       "## 4　簡證 · Justify")
    code('check','''errors = [abs(value-bias) for value in estimates]
for h in steps:
    assert abs(score(h)-score(-h)) < 1e-10
    assert abs(score(h)-(4*math.sin(h/2)**4+2*bias*math.sin(h/2)**2)) < 1e-10
assert errors[2] < errors[1] < errors[0]
print(*errors)''')
    md("plot", "實線是完整得分，虛線是局部二次近似。由零向外讀圖，找出兩者分歧最明顯的位置，解釋只看近似的限制。",
       "The solid curve is the full score and the dashed one is its local quadratic approximation. Read outwards from zero to find where they diverge most and explain the limits of using only the approximation.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
angles = [j/100 for j in range(-80,81)]
ax.plot(angles,[score(t) for t in angles],color=ink,label="Score")
ax.plot(angles,[bias*t*t/2 for t in angles],"--",color=accent,label="Local quadratic")
for h in steps:
    ax.plot([-h,h],[score(-h),score(h)],"o",color=ink,fillstyle="none")
ax.set(xlabel="Rotation (rad)",ylabel="Score")
ax.legend(frameon=False,loc="upper center")
plt.show()
plt.close(fig)''')
    md("exercise", "另題請自行界定可行路徑和比較範圍，查閱條件的假設。把解析結論和擾動觀察分開，準備一個可供聽眾判斷的反例。",
       "For the separate project define the feasible path and comparison range and look up the assumptions of each test. Separate analytic conclusions from perturbation observations and prepare a counterexample for the audience to assess.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def compare_path_tests(score, path, steps):
    pass''')
    fit_report(md, code, "G5-13.3-J-03", "13.3", "寫出每個判準能支持的最強結論和失效條件，附上雙向擾動表及匯報中用來引導聽眾的問題。",
               "Give the strongest conclusion supported by each test and the conditions under which it fails. Include a two-sided perturbation table and guiding questions for the talk.")


def tankcycle(md, code):
    md("intro", "模擬噴泉每分鐘耗水 4 公升。水箱由空開始，開泵時每分鐘補水 10 公升。每次開泵花 12 點，每公升每分鐘儲存費 0.1 點。泵停後繼續噴水，箱空再開。",
       "A simulated fountain uses 4 litres per minute. Start with an empty tank. The pump delivers 10 litres per minute when on. Each start costs 12 credits and storage costs 0.1 credit per litre per minute. Keep spraying after shutdown and restart when empty.")
    md("hook", "開泵由 4 分鐘增至 8 分鐘，平均每分鐘的總費用會減半嗎？",
       "If the pump runs for 8 minutes instead of 4, does the total cost per minute halve?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 minutes 設為 2、4 或 8。先算停泵時的積水量，再預測還可噴多久。",
       "Set minutes to 2, 4 or 8. Find the stock at shutdown and predict how long spraying can continue.",
       "## 2　探索 · Explore")
    code('inputs','''minutes = 2
if minutes not in (2, 4, 8):
    raise ValueError("使用建議數值。Try 2, 4, 8.")
peak = (10-4)*minutes
idle = peak/4
cycle = minutes + idle
print(peak, idle, cycle)''')
    md("theory", "開泵時每分鐘淨增 6 公升，停泵後每分鐘減 4 公升。週期包括兩段，開泵費要分攤至整個週期。",
       "Stock rises by 6 litres per minute while pumping and falls by 4 afterwards. Spread the start fee over the entire cycle, including both intervals.",
       "## 3　模型 · Model")
    code('model','''average = peak/2
startup = 12/cycle
holding = 0.1*average
cost = startup + holding
print(average, startup, holding, cost)''')
    md("proof", "把存量圖下的三角形面積除以週期，得到平均存量。再每隔半分鐘取區間中點讀數，核對兩種算法。",
       "Divide the triangular area under the stock plot by cycle duration to obtain mean stock. Check against readings at the midpoints of successive half-minute intervals.",
       "## 4　簡證 · Justify")
    code('check','''def tank(t):
    if t <= minutes:
        return 6*t
    return peak - 4*(t-minutes)
samples = [tank(0.5*j+0.25) for j in range(int(2*cycle))]
sample_mean = sum(samples)/len(samples)
assert 10*minutes == 4*cycle
assert abs(sample_mean-average) < 1e-9
print(tank(cycle), sample_mean)''')
    md("plot", "實線的轉角代表甚麼？比較這一點與水平虛線的高度，再看開泵費和儲存費哪項較高。",
       "What happens at the corner of the solid line? Compare its height with the horizontal dashed line. Then compare startup and storage charges per minute.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot([0,minutes,cycle],[0,peak,0],"o-",color=ink,label="Stock")
ax.axhline(average, color=accent, ls="--", label="Mean stock")
ax.fill_between([0,minutes,cycle],[0,peak,0],alpha=0.12,color=ink)
ax.set(xlabel="Minutes since start",ylabel="Water (litres)")
ax.legend(frameon=False,loc="upper right")
plt.show()
plt.close(fig)''')
    md("exercise", "換到新情境，先畫出一個週期並註明每段斜率。自行推導成本，逐一測試較長和較短的運作時間。",
       "For the new setting draw one cycle and label each slope. Derive the cost independently and test both longer and shorter runs.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def run_cycle(run_length, supply_rate, demand_rate, start_fee, storage_rate):
    pass''')
    fit_report(md, code, "G5-13.1-P-01", "13.1", "提交一張有單位的週期圖和一張敏感度表，並指出一個會破壞三角形假設的現象。",
               "Submit a cycle plot with units and a sensitivity table. Name one observation that would invalidate the triangular shape.")


def labeltier(md, code):
    md("intro", "模擬包裝線每日勻速用去 10 張標籤，每批 12 至 48 張，剩餘量降至零即整批補足。保管每張每日 0.4 點。每批不超過 24 張運費 8 點，其餘 18 點。原單價 2 點，滿 32 張有折扣。",
       "A simulated packing line uses 10 labels per day at a steady rate. Order 12 to 48 labels and replenish instantly when empty. Storage costs 0.4 credit per label per day. Delivery costs 8 credits for up to 24 labels and 18 otherwise. The list price is 2 credits per label, with a discount at 32.")
    md("hook", "若優惠單價為 1.6 點，買滿 32 張就一定比較省嗎？",
       "At a discounted unit price of 1.6 credits, is it always cheaper to buy at least 32?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 offer 改為 1.8、1.6 或 1.4。整批折扣會調低每張單價，累進折扣只調低第 32 張起的單價。先比較同買 32 張時的兩張發票。",
       "Try offer values 1.8, 1.6 and 1.4. An all-units discount lowers every price. A marginal discount lowers prices only from label 32 onward. Compare both invoices at 32 labels.",
       "## 2　探索 · Explore")
    code('inputs','''offer = 1.8
if offer not in (1.8, 1.6, 1.4):
    raise ValueError("使用建議數值。Try 1.8, 1.6, 1.4.")
quantities = list(range(12,49))
def invoice(q, all_units):
    if q < 32:
        return 2*q
    if all_units:
        return offer*q
    return 31*2 + (q-31)*offer
print(invoice(32,True), invoice(32,False))''')
    md("theory", "把運費連發票總額除以一批可用的日數，再加平均存量的每日保管費。程式把每日費用放在數量前面，方便 min 先比較費用。",
       "Divide delivery plus invoice by days per batch and add daily storage for the mean stock. The code puts daily cost before quantity so min compares costs first.",
       "## 3　模型 · Model")
    code('model','''def daily(q, all_units):
    delivery = 8 if q <= 24 else 18
    days = q/10
    return (delivery + invoice(q,all_units))/days + 0.4*q/2
for rule in [True,False]:
    best = min((daily(q,rule),q) for q in quantities)
    print(*best, daily(32,rule))''')
    md("proof", "當折扣只適用於新增標籤，前 31 張仍按原價計費。兩種條款的每日差額，等於這部分的價差乘每日補貨次數。",
       "With a marginal discount the first 31 labels keep their list price. The daily cost difference equals their price difference times orders per day.",
       "## 4　簡證 · Justify")
    code('check','''for q in quantities:
    difference = daily(q,False)-daily(q,True)
    expected = 0 if q < 32 else 31*(2-offer)*10/q
    assert abs(difference-expected) < 1e-9
print(daily(32,True)-daily(20,True))''')
    md("plot", "兩個折點左、右的圓點與叉號如何移動？把 20 張和 32 張的日均費逐項比較，小數點後應保留幾位才看得出差異？",
       "How do circles and crosses move on either side of the two changes? Compare daily cost components at 20 and 32. How many decimals do you need to see a difference?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(quantities,[daily(q,True) for q in quantities],"o",fillstyle="none",color=ink,label="All units")
ax.plot(quantities,[daily(q,False) for q in quantities],"x",color=accent,label="Marginal")
for boundary in [24.5,31.5]:
    ax.axvline(boundary,ls=":",color="0.5")
ax.set(xlabel="Labels per delivery",ylabel="Daily cost (credits)")
ax.legend(frameon=False,loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "為另一張價目表列出所有有效整數，分清運費和折扣門檻，找出何時兩個候選批量會平手。",
       "List all valid integers for another price schedule. Separate delivery and discount thresholds and find when two candidate quantities tie.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def price_schedule(quantity, discount_price, all_units):
    pass''')
    fit_report(md, code, "G5-13.1-P-03", "13.1", "交一張門檻前後的成本表，分列運費、購貨與保管，並解釋甚麼條款改動會影響建議。",
               "Show delivery, purchases and storage separately around each threshold. Explain which change to the terms affects the recommendation.")


def ribbonicons(md, code):
    md("intro", "模擬跑馬燈把同寬圖示從右向左移動。速度 v 為每秒 0 至 30 像素的整數。顯示器為免圖示混在一起，要求淨間距為 0.25v + 0.04v² 像素。以長時間平均通過中央線的圖示數評估效果。",
       "A simulated ticker moves equal-width icons from right to left at integer speeds v from 0 to 30 pixels per second. The display requires a clear gap of 0.25v + 0.04v² pixels to separate icons. Measure the long-run average number crossing the centre line.")
    md("hook", "由每秒 15 像素加到 30，通過中央線的圖示數量會加倍嗎？",
       "If speed doubles from 15 to 30 pixels per second, will twice as many icons cross the centre line?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 width 改為 4、9 或 25 像素。先畫兩個圖示，從一個左邊緣量至下一個左邊緣。",
       "Set width to 4, 9 or 25 pixels. Sketch two icons and measure between successive left edges.",
       "## 2　探索 · Explore")
    code('inputs','''width = 4
if width not in (4, 9, 25):
    raise ValueError("使用建議數值。Try 4, 9, 25.")
def pitch(v):
    return width + 0.25*v + 0.04*v*v
print(pitch(15),pitch(30))''')
    md("theory", "速度為正時，把對應邊緣之間的距離除以速度，就得到兩次通過之間的秒數。靜止時另行處理。",
       "At positive speed divide the distance between matching edges by speed to find seconds between crossings. Treat zero speed separately.",
       "## 3　模型 · Model")
    code('model','''def rate(v):
    if v == 0:
        return 0
    seconds = pitch(v)/v
    return 1/seconds
speeds = list(range(31))
winner = max(speeds,key=rate)
print(winner,rate(winner),rate(15),rate(30))''')
    md("proof", "每秒通過數乘以每個圖示佔用的總長，必須等於速度。再把兩次通過的時間差寫成 width/v + 0.25 + 0.04v，觀察兩項如何互相抵銷。",
       "Crossings per second times the full length per icon must equal speed. Rewrite time between crossings as width/v + 0.25 + 0.04v and see how two terms trade off.",
       "## 4　簡證 · Justify")
    code('check','''for v in speeds:
    assert abs(rate(v)*pitch(v)-v) < 1e-9
pause = width/winner + 0.25 + 0.04*winner
assert abs(pause*rate(winner)-1) < 1e-9
print(pause,rate(30)/rate(15))''')
    md("plot", "空心點標出所有合法速度，實心點標出最佳速度。固定速度下增大圖示寬度，最高點為甚麼向右下移？",
       "Open circles mark allowed speeds and a solid dot marks the best. How does increasing width affect the rate at each fixed positive speed, and why does the peak move down and right?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(speeds,[rate(v) for v in speeds],"o",fillstyle="none",color=ink,label="Allowed")
ax.scatter([winner],[rate(winner)],s=70,color=accent,zorder=4,label="Highest rate")
ax.set(xlabel="Scroll speed (pixels/s)",ylabel="Icons per second")
ax.legend(frameon=False,loc="lower right")
plt.show()
plt.close(fig)''')
    md("exercise", "面對另一種移動物件，先說清如何量距。提出控制規則，並以偏離目標的兩次試驗檢查規則是否穩健。",
       "For a different moving object, specify how to measure spacing. Propose a control rule and test robustness with two departures from target.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def crossing_rate(speed, object_length, clear_gap):
    pass''')
    fit_report(md, code, "G5-13.1-P-05", "13.1", "提供最佳速度附近的比較表、量綱檢查和一個令規則失效的實例。",
               "Give a table near the best speed, a units check and an example where the rule fails.")


def displaylease(md, code):
    md("intro", "模擬展廊每次換展支付一次佈置費。新展第 1 個月維護費 12 點，其後每月比上月多 12 點。每次展期限 1 至 9 個整月，結束後以相同條件重新開始。",
       "A simulated gallery pays one setup fee at every change. Maintenance costs 12 credits in the first month and rises by 12 each month. Each exhibition lasts 1 to 9 whole months and restarts under identical conditions.")
    md("hook", "若佈置費是 72 點，延長展期由 3 個月到 4 個月會令平均月費上升嗎？",
       "With a setup fee of 72 credits, does extending a show from 3 to 4 months raise its average monthly cost?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 fee 改為 60、72 或 90。逐張抄下首 4 個月的維護費，分清單月帳單和至今累計帳單。",
       "Set fee to 60, 72 or 90. Write down four monthly maintenance bills. Distinguish a monthly bill from the running total.",
       "## 2　探索 · Explore")
    code('inputs','''fee = 60
if fee not in (60, 72, 90):
    raise ValueError("使用建議數值。Try 60, 72, 90.")
months = list(range(1,10))
bills = [12*m for m in months]
print(*bills[:4])''')
    md("theory", "把佈置費和逐月維護費相加，再除以展期。相同展期重複多次，總支出與總月數會乘以同一倍數。",
       "Add setup and the monthly bills, then divide by duration. Repeating an identical schedule multiplies total expense and months by the same factor.",
       "## 3　模型 · Model")
    code('model','''def average(n):
    return (fee + sum(bills[:n]))/n
best = min(average(n) for n in months)
winners = [n for n in months if abs(average(n)-best) < 1e-9]
print(best,*winners)''')
    md("proof", "若新增一個月的開支等於目前的平均月費，延長後的平均值不變。比較新帳單與原平均值，檢查圖上相鄰兩點的高低。",
       "If the next month costs exactly the current monthly average, extending leaves the average unchanged. Compare a new bill with the old mean to check neighbouring points.",
       "## 4　簡證 · Justify")
    code('check','''for n in months[:-1]:
    extra = bills[n]
    change = average(n+1)-average(n)
    assert abs((n+1)*change-(extra-average(n))) < 1e-9
print(average(3),bills[3],average(4))''')
    md("plot", "實心點標出全部最低月費。若只用一次 min 找最早最低點，會漏報甚麼？",
       "Solid dots mark every lowest monthly cost. What might a single min returning the earliest minimum omit?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(months,[average(n) for n in months],"o",color=ink,fillstyle="none",label="Schedule")
ax.scatter(winners,[best]*len(winners),s=70,color=accent,zorder=4,label="All minima")
ax.set_xticks(months)
ax.set(xlabel="Duration (months)",ylabel="Mean cost (credits/month)")
ax.legend(frameon=False,loc="upper right")
plt.show()
plt.close(fig)''')
    md("exercise", "換到另一項設備，先處理累計費用，再比較連續最優點與相鄰整數選項。列明資產可使用多久。",
       "For a different asset account for cumulative expenses, then compare the continuous optimum and neighbouring integers. State the feasible service life.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def average_expense(lifetime, purchase, cumulative_expense):
    pass''')
    fit_report(md, code, "G5-13.1-P-07", "13.1", "列出連續和整數方案的費用差異，並用補多一期的開支核對結論。",
               "Report the cost difference between continuous and integer schedules. Check it with the expense of an extra period.")


def saddlecuts(md, code):
    md("intro", "在模擬舞台上，兩個控制鈕的偏移 x 和 y 可正可負。得分 H = 10 + x² + y² − kxy。k 決定兩個旋鈕相互影響的程度。中心是原點。",
       "Two stage controls have signed offsets x and y. Their simulated score is H = 10 + x² + y² − kxy. The coefficient k sets how strongly the controls interact. The centre is the origin.")
    md("hook", "由中心只轉一個鈕，得分一定上升。這足以證明中心是局部最低點嗎？",
       "Turning either dial alone from the centre always increases the score. Does that prove a local minimum?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 coupling 設為 4、2 或 0。先使 x 增加 0.25，讓 y 保持原值。再從中心把兩者都增加 0.25。比較兩次得分和中心分數。",
       "Set coupling to 4, 2 or 0. Add 0.25 to x with y fixed. Then start over and add 0.25 to both. Compare the two scores with the centre.",
       "## 2　探索 · Explore")
    code('inputs','''coupling = 4
if coupling not in (4, 2, 0):
    raise ValueError("使用建議數值。Try 4, 2, 0.")
def score(x, y):
    return 10 + x*x + y*y - coupling*x*y
base = score(0, 0)
print(base, score(0.25, 0), score(0.25, 0.25))''')
    md("theory", "沿 x 軸取 (t,0)，再沿對角線取 (t,t)。程式列出 t = 0.25、0.125、0.0625 時的高度差。這裏 t 代表 x 的變化量，兩條路走過的距離不同。",
       "Use (t,0) along the x axis and (t,t) along the diagonal. The code lists height changes for t = 0.25, 0.125, 0.0625. Here t is the change in x. The two paths have different lengths.",
       "## 3　模型 · Model")
    code('model','''def change(t, slope):
    return score(t, slope*t) - base
for t in [0.25, 0.125, 0.0625]:
    print(t, change(t, 0), change(t, 1))''')
    md("proof", "中心的兩個偏導數都是零。展開核對 4(H−10) = (2−k)(x+y)² + (2+k)(x−y)²。觀察兩個係數的正負。哪些 k 使所有位置都不低於中心？",
       "Both partial derivatives vanish at the centre. Expand to check 4(H−10) = (2−k)(x+y)² + (2+k)(x−y)². Inspect the coefficient signs. Which values of k keep every score at or above the centre?",
       "## 4　簡證 · Justify")
    code('check','''for x, y in [(0, 1), (-1, 1), (2, -3), (0.25, 0.25)]:
    total = (2-coupling)*(x+y)**2 + (2+coupling)*(x-y)**2
    assert abs(4*(score(x, y)-base) - total) < 1e-10
print(2-coupling, 2+coupling)''')
    md("plot", "實線沿 x 軸，虛線沿對角線。比較兩條線和零水平線的位置。若虛線和零線重疊，能找出任意接近中心的另一個同分點嗎？",
       "The solid curve follows the x axis and the dashed curve the diagonal. Compare both with zero. When the dashed curve lies on zero, can you find another equally good point arbitrarily close to the centre?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
grid = [j/100 for j in range(-100, 101)]
ax.axhline(0, color="0.7", linewidth=1)
ax.plot(grid, [change(t, 0) for t in grid], color=ink, label="One dial")
ax.plot(grid, [change(t, 1) for t in grid], "--", color=accent, label="Both dials")
ax.plot(0, 0, "o", color=ink)
ax.set(xlabel="Change in x", ylabel="Score minus centre score", ylim=(-2.2, 2.3))
ax.legend(frameon=False, loc="upper center", ncol=2)
plt.show()
plt.close(fig)''')
    md("exercise", "回到新曲面，先找出所有駐點。每個駐點都要重新選擇方向。若觀察到的方向全部上升，請找適用於整個鄰域的代數理由。",
       "For each new surface find every stationary point. Choose directions afresh at each point. If all sampled directions rise, seek an algebraic argument covering a whole neighbourhood.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def compare_directions(score, centre, directions, step):
    pass''')
    fit_report(md, code, "G5-13.2-P-03", "13.2", "逐點列出駐點條件、選取的路徑和高度差。解釋哪些結果只屬觀察，哪些足以證明分類。",
               "Give the stationarity conditions, chosen paths and height changes at each point. Explain which results are observations and which justify a classification.")


def edgetest(md, code):
    md("intro", "聚光燈中心在 (a,1.5)。方形展台上每個位置 (x,y) 都有模擬亮度 L = 30 − (x−a)² − (y−1.5)²，兩個坐標均由 0 至 4，單位是米。",
       "A spotlight is centred at (a,1.5). A point (x,y) on a square display has simulated intensity L = 30 − (x−a)² − (y−1.5)². Both coordinates run from 0 to 4 metres.")
    md("hook", "若聚光燈中心移到展台外，只比較四個角能找到最亮點嗎？",
       "If the spotlight centre moves outside the display, will checking the four corners locate the brightest point?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "將 target 設為 2、4 或 5，代表 a。先算出四個角的亮度，依次從左下、左上、右下到右上。找出有沒有並列最暗的角。",
       "Set target to 2, 4 or 5 for a. Compute corner intensities in the order bottom left, top left, bottom right, top right. Look for ties at the low end.",
       "## 2　探索 · Explore")
    code('inputs','''target = 2
if target not in (2, 4, 5):
    raise ValueError("使用建議數值。Try 2, 4, 5.")
def light(x, y):
    return 30 - (x-target)**2 - (y-1.5)**2
ends = [0, 4]
corners = [light(x, y) for x in ends for y in ends]
print(*corners)''')
    md("theory", "固定 x 後，y 越接近 1.5 越亮。把 a 限在可行區間，得到最接近燈心的 x。程式列出最亮點坐標、最大與最小亮度、最暗角的數目。",
       "For fixed x, brightness increases as y approaches 1.5. Clamp a to the permitted interval to get the nearest x. The program prints the brightest coordinates, maximum and minimum intensities and the number of darkest corners.",
       "## 3　模型 · Model")
    code('model','''near_x = min(4, max(0, target))
near_y = 1.5
peak = light(near_x, near_y)
dark = min(corners)
print(near_x, near_y, peak, dark, corners.count(dark))''')
    md("proof", "損失是兩個平方之和，兩項可各自最大化。每一軸離燈心最遠的位置必在端點。再只查整米格點，量度最高亮度的低估量。",
       "The loss is a sum of two squares that can be maximised separately. The farthest choice on each axis is an endpoint. Now sample only whole metres and measure how much that grid understates the peak.",
       "## 4　簡證 · Justify")
    code('check','''whole = [max(light(x, y) for y in range(5)) for x in range(5)]
worst = min(light(x, y) for x in range(5) for y in range(5))
assert worst == dark and max(whole) <= peak
print(max(whole), peak-max(whole), worst)''')
    md("plot", "對每個 x，實線和虛線分別畫出最高和最低亮度。空心圓是該列整米格點的最高值，加號是全台最亮點。當最亮點落在右邊界時，它和右上角相差多少？",
       "For each x the solid and dashed curves bound the intensity above and below. Open circles mark the best whole-metre readings in each column. A plus marks the peak across the display. When the brightest point is on the right edge, how much brighter is it than the top right corner?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
xs = [j/50 for j in range(201)]
ax.plot(xs, [light(x, near_y) for x in xs], color=ink, label="Upper bound")
ax.plot(xs, [min(light(x, y) for y in ends) for x in xs], "--", color=accent, label="Lower bound")
ax.plot(range(5), whole, "o", color=ink, fillstyle="none", label="Best on grid")
ax.plot(near_x, peak, "+", markersize=13, markeredgewidth=2, color=accent)
ax.set(xlabel="Horizontal position (m)", ylabel="Intensity", ylim=(-3, 38))
ax.legend(frameon=False, loc="upper center", ncol=3)
plt.show()
plt.close(fig)''')
    md("exercise", "另題的兩個坐標會相互影響。自行找出內點候選，檢查每條邊及所有角，再以粗網格比較，保留並列位置。",
       "The two coordinates interact in the new problem. Identify interior candidates, check every edge and corner and compare with a coarse grid. Keep all ties.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def boundary_scores(score, x_limits, y_limits):
    pass''')
    fit_report(md, code, "G5-13.2-P-04", "13.2", "引述每條邊的取值範圍，列出所有最優和最差位置。用一個實際數值解釋網格比較的局限。",
               "Give the range along each edge and all locations of the extrema. Use a numerical example to explain the limits of the grid comparison.")


def fitcompare(md, code):
    md("intro", "每隔一分鐘讀一次模擬舞台燈的亮度指數。第 1 至 4 分鐘讀數是 12、6、4、3。只用這四點估計曲線高度，餘下兩點用來測試預測。",
       "A simulated stage light is read once a minute. Intensity readings at minutes 1 through 4 are 12, 6, 4 and 3. Use only these four to estimate the curve scale and reserve the other two for checking forecasts.")
    md("hook", "若某條曲線穿過全部四個擬合點，它在後兩分鐘的預測一定較好嗎？",
       "If a curve passes through all four training points, must it give better forecasts over the next two minutes?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "將 fifth 設為 1、2 或 3。第 6 分鐘讀數為第 5 分鐘的 0.8 倍。每次只改這兩個測試點。留意兩條曲線會否跟著移動。",
       "Set fifth to 1, 2 or 3. For minute 6 multiply the reading at minute 5 by 0.8. Change only these two test points. Watch whether the fitted curves move.",
       "## 2　探索 · Explore")
    code('inputs','''fifth = 1
if fifth not in (1, 2, 3):
    raise ValueError("使用建議數值。Try 1, 2, 3.")
train = [12, 6, 4, 3]
test = [fifth, 0.8*fifth]
minutes = range(1, 7)
print(*train, *test)''')
    md("theory", "假設第 t 分鐘的亮度是 a 乘以已知形狀 q。比較 q = 1/t 與 q = 0.5 的 t−1 次方。每一行按次序列出 a、擬合殘差平方和、兩個預測及首個留出殘差（讀數減預測）。",
       "Let the intensity at minute t equal a times a known shape q. Compare q = 1/t with q = 0.5 raised to the power t−1. Each row gives a, the training sum of squared residuals, both forecasts and the first held-out residual (reading minus forecast).",
       "## 3　模型 · Model")
    code('model','''def scale_curve(q):
    A = sum(v*v for v in q[:4])
    B = sum(y*v for y,v in zip(train, q[:4]))
    scale = B/A
    fitted = [scale*v for v in q]
    squared = sum((y-v)**2 for y,v in zip(train, fitted[:4]))
    print(scale, squared, *fitted[4:], test[0]-fitted[4])
    return fitted
inverse = scale_curve([1/t for t in minutes])
halving = scale_curve([0.5**(t-1) for t in minutes])''')
    md("proof", "令 A 是各 q 的平方和，B 是各讀數與 q 乘積之和。展開殘差平方和得到 Aa²−2Ba 加常數。因 A 為正，最低點在 a = B/A。再分別計算兩條曲線在後兩點的平均絕對誤差。",
       "Let A sum the squared q values and B sum the products of readings and q. The squared error sum expands to Aa²−2Ba plus a constant. Since A is positive the minimum occurs at a = B/A. Compute the mean absolute forecast error on the last two points for each curve.",
       "## 4　簡證 · Justify")
    code('check','''def forecast_error(values):
    errors = [abs(y-v) for y,v in zip(test, values[4:])]
    return sum(errors)/len(errors)
assert len(train) == 4 and len(test) == 2
print(forecast_error(inverse), forecast_error(halving))''')
    md("plot", "圓點用於擬合，叉號留作檢驗。畫面以垂直點線分開兩段。哪一次換了讀數後，測試結果推翻了擬合階段的排序？",
       "Circles are training data and crosses are held out. The vertical dotted line separates them. For which reading does the test ranking reverse the training ranking?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.axvline(4.5, color="0.5", linestyle=":")
ax.plot(minutes, inverse, color=ink, label="Inverse")
ax.plot(minutes, halving, "--", color=accent, label="Halving")
ax.plot(range(1, 5), train, "o", color="0.15", fillstyle="none", label="Training")
ax.plot([5, 6], test, "x", markersize=9, markeredgewidth=2, color="0.15", label="Test")
ax.set(xlabel="Time (min)", ylabel="Intensity index", xticks=list(minutes), ylim=(0, 13))
ax.legend(frameon=False, loc="upper center", bbox_to_anchor=(0.46, 1), ncol=2)
plt.show()
plt.close(fig)''')
    md("exercise", "在新資料中，形狀參數也要估計。先劃分時間段，再逐一試形狀，每次都要重算高度。記錄何時才用到後段讀數。",
       "The new data also require estimating the shape. Split the series by time before trying shapes, recomputing the scale each time. Record when the later observations first enter your calculation.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def train_then_test(times, values, split, shapes):
    pass''')
    fit_report(md, code, "G5-13.2-P-10", "13.2", "列明用來估計參數的時間範圍。分開呈交擬合平方和及留出平均絕對誤差，說明哪個指標最適合你的決策。",
               "Specify the time window used for estimation. Report the training sum of squares and held-out mean absolute error separately. Explain which measure fits your decision.")


def goldray(md, code):
    md("intro", "展覽組有兩種可分割的布置工時 x 和 y，均非負。總時數不能超過 budget。模擬得分為 F = 20 − (x−3)² − 2(y−2)²。今天只研究從 (1,1) 出發的一步。",
       "An exhibition uses two divisible blocks of setup time x and y. Both must be nonnegative and their sum cannot exceed budget. The simulated score is F = 20 − (x−3)² − 2(y−2)². Study a single step from (1,1).")
    md("hook", "兩種工時都沿梯度增加。若這條路上的最佳點用盡總工時，重新分配工時還能提升分數嗎？",
       "Both times increase along the gradient. If the best point on this ray exhausts the budget, could reallocating the hours improve the score?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "將 budget 設為 4、6 或 10。起點的偏導數都是 4。令 x = y = 1 + 4t，只考慮 0 至 1 的 t。算出可走到的最遠步長，並比較起點和盡頭分數。",
       "Set budget to 4, 6 or 10. Both partial derivatives at the start equal 4. Let x = y = 1 + 4t for t between 0 and 1. Find the largest feasible step and compare the start and end scores.",
       "## 2　探索 · Explore")
    code('inputs','''budget = 4
if budget not in (4, 6, 10):
    raise ValueError("使用建議數值。Try 4, 6, 10.")
import math
def score(x, y):
    return 20 - (x-3)**2 - 2*(y-2)**2
def ray(t):
    return score(1+4*t, 1+4*t)
cap = min(1, (budget-2)/8)
print(cap, ray(0), ray(cap))''')
    md("theory", "將可行段按黃金比例放兩個試點。若左點較低，從左側縮小區間，否則從右側縮小。只保留可能含有峰值的區間。程式列出步長、得分及縮小次數。",
       "Place two trial points in the feasible interval using the golden ratio. Shrink from the left if the left score is lower and from the right otherwise. Keep a bracket containing a possible peak. The program gives the step, score and number of reductions.",
       "## 3　模型 · Model")
    code('model','''left, right = 0, cap
ratio = (math.sqrt(5)-1)/2
rounds = 0
while right-left > 1e-7:
    c = right - ratio*(right-left)
    d = left + ratio*(right-left)
    if ray(c) < ray(d):
        left = c
    else:
        right = d
    rounds += 1
chosen = max([0, cap, (left+right)/2], key=ray)
print(chosen, ray(chosen), rounds)''')
    md("proof", "代入得 F = 14 + 32t − 48t²。這條拋物線先升後降，頂點可能超過預算。將頂點限制在可行段內，與搜尋結果核對，再列出所用工時和剩餘時間。",
       "Substitution gives F = 14 + 32t − 48t². This parabola rises and then falls. Its vertex can exceed the budget. Clamp the vertex to the feasible interval and compare with the search, then list the hours used and the time left.",
       "## 4　簡證 · Justify")
    code('check','''vertex = 32/96
predicted = min(vertex, cap)
assert abs(chosen-predicted) < 1e-7
hours = 1+4*chosen
slack = budget-2*hours
assert slack >= -1e-10
print(predicted, hours, hours, slack)''')
    md("plot", "實線是可行部分。若 t = 1 超出預算，就以虛線標出超支部分。圓點標出選擇。預算較大時，為何走得更遠反而較差？",
       "The solid line is feasible. If t = 1 exceeds the budget, dashes mark the excess segment. The circle marks the choice. With a larger budget, why can moving farther reduce the score?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
all_t = [j/200 for j in range(201)]
feasible = [cap*j/200 for j in range(201)]
ax.plot(all_t, [ray(t) for t in all_t], "--", color="0.6", label="Full ray to 1")
ax.plot(feasible, [ray(t) for t in feasible], color=ink, label="Feasible")
ax.axvline(cap, color=accent, linestyle=":")
ax.plot(chosen, ray(chosen), "o", color=accent, label="Chosen step")
ax.set(xlabel="Step parameter t", ylabel="Score", ylim=(-3, 22))
ax.legend(frameon=False, loc="lower left")
plt.show()
plt.close(fig)''')
    md("exercise", "在新模型每走一步便重算方向和限制。分開統計搜尋步數與目標函數計算次數，並說明連續多步後如何判斷可否停止。",
       "For the new models recompute directions and constraints after every move. Count steps and objective calls separately. Explain how to decide when to stop after repeated moves.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def clipped_search(point, direction, limits, score):
    pass''')
    fit_report(md, code, "G5-13.2-J-02", "13.2", "列明起點、方向、限制步長的條件和停止規則。至少手算一次沿線結果，再比較兩種方法的成本。",
               "Give the start, direction, bounds on step length and stopping rule. Check at least one line search by hand and compare the costs of two methods.")


def springclock(md, code):
    md("intro", "用模擬彈簧鐘練習時間縮放。彈簧常數為 8 牛頓每米，質量用公斤。位移為相對初始值。",
       "Practice rescaling time on simulated spring clocks. Stiffness is 8 newtons per metre. Mass is in kilograms and displacement is relative to the starting value.")
    md("hook", "質量乘四，走完一圈的時間會乘四嗎？",
       "Will four times the mass give four times the period?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "改 mass，記錄位移第一次由正變負的時刻。",
       "Change mass and record when the displacement first changes from positive to negative.",
       "## 2　探索 · Explore")
    code('inputs','''mass = 2
if mass not in (2, 8, 18):
    raise ValueError("使用建議數值。Try 2, 8, 18.")
from math import sqrt, cos, pi
stiffness = 8
times = [j/50 for j in range(501)]
print(sqrt(mass/stiffness))''')
    md("theory", "以秒表示時間 t，縮放時間為 u=t√(8/m)。無阻力的相對位移為 cos(u)。",
       "For time t in seconds set u=t√(8/m). Relative displacement without drag is cos(u).",
       "## 3　模型 · Model")
    code('model','''def position(t, m):
    return cos(t*sqrt(stiffness/m))
quarter = (pi/2)*sqrt(mass/stiffness)
print(quarter, 4*quarter)''')
    md("proof", "剛度單位為公斤每平方秒。質量除以剛度再開根，單位就是秒。餘弦走完 2π 時回到起點。",
       "Stiffness has units of kilograms per second squared. The square root of mass over stiffness has units of seconds. Cosine returns after 2π.",
       "## 4　簡證 · Justify")
    code('check','''assert abs(position(quarter, mass)) < 1e-10
assert abs(position(4*quarter, mass)-1) < 1e-10
print(quarter/sqrt(mass/stiffness))''')
    md("plot", "實線用指定質量，虛線固定為 1 公斤。橫軸是實際秒數。將兩條曲線首次過零的時間各除以自己的時間尺度。",
       "The solid curve uses your mass and the dashed curve uses 1 kg. Divide each first zero time in seconds by its own time scale.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(times, [position(t, mass) for t in times], color=ink, label="Selected mass")
ax.plot(times, [position(t, 1) for t in times], "--", color=accent, label="1 kg")
ax.axhline(0, lw=0.7, color="0.55")
ax.scatter([quarter], [0], color=ink)
ax.set(xlabel="Time (s)", ylabel="Relative displacement", ylim=(-1.1,1.6))
ax.legend(frameon=False, ncol=2)
plt.show()
plt.close(fig)''')
    md("exercise", "把時間尺度的方法用在新的往返裝置，先界定返回事件及要控制的輸入。",
       "Transfer the time-scale method to a different device. Define the return event and the controlled inputs first.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def return_group(length, mass, coefficient):
    pass''')
    fit_report(md, code, "G5-14.3-P-01", "14.3", "標出零點和一個完整往返。",
               "Mark a zero and one complete return.")


def coastmatch(md, code):
    md("intro", "無動力小車滑行，阻力使速度每秒按連續指數下降。模型初速 6 米每秒，阻力係數為 1.5 公斤每秒。",
       "A simulated glider coasts with exponential speed decay from 6 metres per second. Its linear drag coefficient is 1.5 kilograms per second.")
    md("hook", "小車質量增加一倍，相同秒數後的速度比例會一樣嗎？",
       "Does doubling mass preserve the fraction of speed left at a fixed time?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "改 load，在兩秒位置比較實線與虛線。",
       "Change load and compare solid and dashed readings at two seconds.",
       "## 2　探索 · Explore")
    code('inputs','''load = 3
if load not in (3, 6, 9):
    raise ValueError("使用建議數值。Try 3, 6, 9.")
from math import exp
times = [j/20 for j in range(201)]
fixed = 1.5
matched = 1.5*load/3
print(matched)''')
    md("theory", "速度比例是 exp(−bt/m)。exp 是以 e 為底的指數函數。b 是阻力係數，m 是質量。",
       "The speed fraction is exp(−bt/m). The exp function raises e to a power. Here b is drag coefficient and m is mass.",
       "## 3　模型 · Model")
    code('model','''def speed(t, b):
    return 6*exp(-b*t/load)
print(speed(2, fixed), speed(2, matched))''')
    md("proof", "同時把 b 和 m 乘相同倍數，指數不變。只改質量則時間尺度 m/b 改變。",
       "Scaling b and m by the same factor keeps the exponent fixed. Changing only mass changes the time scale m/b.",
       "## 4　簡證 · Justify")
    code('check','''assert abs(speed(2, matched)-6*exp(-1)) < 1e-10
assert speed(10, fixed) < speed(0, fixed)
print(load/fixed, load/matched)''')
    md("plot", "虛線將阻力係數隨質量等比例縮放。找一個兩線重合的設定及一個分開的設定。",
       "The dashed line scales the coefficient with mass. Find one setting where the curves agree and one where they differ.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(times, [speed(t, fixed) for t in times], color=ink, lw=3, label="Fixed drag")
ax.plot(times, [speed(t, matched) for t in times], "--", color=accent, label="Matched drag")
ax.axvline(2, lw=0.7, color="0.55")
ax.set(xlabel="Time (s)", ylabel="Speed (m/s)")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "列出另一個裝置中需要保持的組合，設計能分辨模型的額外一組試驗。",
       "List the combinations that must be fixed for a different device and add one discriminating trial.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def design_masses(lengths, reference_mass):
    pass''')
    fit_report(md, code, "G5-14.3-P-02", "14.3", "將固定項、可調項與量度項分欄。",
               "Separate fixed, adjustable and measured quantities.")


def arcshadow(md, code):
    md("intro", "一條 2 米長的虛擬指針由垂直轉向右方。比較指尖走過的弧長與水平位移。輸入角度用度，運算用弧度。",
       "A virtual two-metre pointer rotates right from vertical. Compare the arc travelled by the tip with its horizontal displacement. Enter degrees and compute in radians.")
    md("hook", "把角度加倍，水平位移也會剛好加倍嗎？",
       "Does doubling the angle exactly double the horizontal displacement?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "先把 angle 設為三個建議值，記錄兩條曲線的距離。",
       "Try the three suggested angle values and record the gap between the curves.",
       "## 2　探索 · Explore")
    code('inputs','''angle = 15
if angle not in (15, 35, 55):
    raise ValueError("使用建議數值。Try 15, 35, 55.")
from math import radians, sin
degrees = list(range(61))
u = radians(angle)
print(u)''')
    md("theory", "弧長是 2u，水平位移是 2 sin(u)。弧度 u 是角度乘 π/180。",
       "Arc length is 2u and horizontal displacement is 2 sin(u). Multiply degrees by π/180 to get u.",
       "## 3　模型 · Model")
    code('model','''def x(deg):
    return 2*sin(radians(deg))
print(2*u, x(angle))''')
    md("proof", "沿圓弧每走一小段，它的水平分量不超過這段長度。各段相加，水平位移便不超過弧長。",
       "The horizontal component of each short arc segment is at most its length. Sum the pieces to bound displacement by arc length.",
       "## 4　簡證 · Justify")
    code('check','''assert 0 < x(angle) < 2*u
print((2*u-x(angle))/x(angle))''')
    md("plot", "圓點與方塊在同一角度。讀出差值並除以真正水平位移。",
       "The circle and square mark one angle. Divide their difference by the exact horizontal displacement.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(degrees, [2*radians(d) for d in degrees], "--", color=accent, label="Arc")
ax.plot(degrees, [x(d) for d in degrees], color=ink, label="Projection")
ax.scatter([angle], [2*u], color=accent, marker="s")
ax.scatter([angle], [x(angle)], color=ink)
ax.set(xlabel="Angle (degrees)", ylabel="Distance (m)")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "改用往返時間作比較指標。說明為甚麼不能把位移相對誤差直接當作計時誤差。",
       "Use a return time as the new indicator and explain why its error cannot be read directly from displacement error.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def relative_timing_error(estimate, reference):
    pass''')
    fit_report(md, code, "G5-14.3-P-03", "14.3", "交代參考量、誤差和可接受範圍。",
               "State the reference, error and tolerance.")


def colourstrip(md, code):
    md("intro", "在模擬水彩帶上，比較流動和顏料擴散。速度用厘米每秒，長度用厘米，擴散係數固定為每秒 2 平方厘米。",
       "Compare transport and spreading in a virtual paint stripe. Use centimetres and seconds with a constant diffusivity of 2 square centimetres per second.")
    md("hook", "把畫面縮小，保持流速，流動與擴散的相對重要性會變嗎？",
       "Does shrinking the picture at fixed speed change the balance of transport and spreading?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "改 factor，比較原圖和縮圖的兩個時間尺度。",
       "Change factor and compare the two time scales in the two pictures.",
       "## 2　探索 · Explore")
    code('inputs','''factor = 2
if factor not in (2, 3, 5):
    raise ValueError("使用建議數值。Try 2, 3, 5.")
length, speed, spread = 30, 2, 2
small = length/factor
print(small/speed, small**2/spread)''')
    md("theory", "流動時間取 L/U，擴散時間取 L²/D。兩者相除，擴散對流動的時間比為 UL/D。",
       "Use L/U for transport and L²/D for spreading. Dividing the second time by the first gives UL/D.",
       "## 3　模型 · Model")
    code('model','''def ratio(L, U):
    return (L**2/spread)/(L/U)
print(ratio(small, speed), ratio(small, speed*factor))''')
    md("proof", "長度除以 factor 而速度不變，第一個時間除一次，第二個時間除兩次。要保持比值就須補償速度。",
       "Dividing length by factor at fixed speed divides the first time once and the second twice. Adjust speed to preserve the ratio.",
       "## 4　簡證 · Justify")
    code('check','''assert abs(ratio(small, speed*factor)-ratio(length, speed)) < 1e-9
print(speed*factor)''')
    md("plot", "讀出兩條時間比曲線在縮圖的差異。先說出哪一條保持原比值。",
       "Compare time ratios for the smaller picture and identify the line preserving the original ratio.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
factors = list(range(1, 7))
ax.plot(factors, [ratio(length/n, speed) for n in factors], color=ink, marker="o", label="Fixed speed")
ax.plot(factors, [ratio(length/n, speed*n) for n in factors], "--", color=accent, label="Matched")
ax.axvline(factor, color="0.45", lw=0.9)
ax.set(xlabel="Scale factor", ylabel="Spreading time / transport time", ylim=(0, 42))
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "回到另一個物性控制的流動模型。逐一寫出單位以及保持相似時需要的控制值。",
       "Switch to flow controlled by a different property. Give units and required controls for similarity.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def match_flow(length_ratio, property_ratio):
    pass''')
    fit_report(md, code, "G5-14.5-P-01", "14.5", "交代縮尺方向與物性單位。",
               "State the scale direction and property units.")


def meshload(md, code):
    md("intro", "模擬正方形展板受到均勻壓力。先把壓力和總力分開，面積以平方米計。",
       "Model a square panel under uniform pressure. Distinguish pressure from total force and use area in square metres.")
    md("hook", "邊長加倍且壓力不變，總力加倍嗎？",
       "Does doubling side length at fixed pressure double the total force?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "改 side，比較每平方米 3 牛頓與整塊板上的讀數。",
       "Change side and compare 3 newtons per square metre with the reading for the entire panel.",
       "## 2　探索 · Explore")
    code('inputs','''side = 2
if side not in (2, 4, 6):
    raise ValueError("使用建議數值。Try 2, 4, 6.")
pressure = 3
grid = list(range(1, 8))
print(side**2)''')
    md("theory", "作用力等於壓力乘面積。平方板的面積是邊長的平方。",
       "Force is pressure times area. A square panel has area equal to the square of its side length.",
       "## 3　模型 · Model")
    code('model','''def force(s):
    return pressure*s*s
print(force(side), pressure*side)''')
    md("proof", "把邊長為 1 的正方形沿兩個方向分別複製 n 次，得到 n² 個同樣大小的小格。",
       "Copy a unit square n times along each direction. This gives n² unit squares.",
       "## 4　簡證 · Justify")
    code('check','''assert force(2*side) == 4*force(side)
print(force(side)/side**2)''')
    md("plot", "比較面積規則與只按長度倍增的錯誤猜測。找出一個不能分辨兩者的設定。",
       "Compare the area rule with an incorrect linear guess. Identify a case that fails to distinguish them.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(grid, [force(s) for s in grid], color=ink, label="Area law")
ax.plot(grid, [pressure*s for s in grid], "--", color=accent, label="Length guess")
ax.scatter([side], [force(side)], color=ink)
ax.set(xlabel="Side (m)", ylabel="Force (N)")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "為另一個縮尺裝置寫出壓力量綱，並辨認模型輸出同可調參數。",
       "In another scaled apparatus, determine the units of pressure and separate output from controls.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def recover_reference(model_value, factor):
    pass''')
    fit_report(md, code, "G5-14.5-P-03", "14.5", "同時交原型與模型的量和單位。",
               "Give prototype and model quantities with units.")


def rimshape(md, code):
    md("intro", "以虛擬矩形水槽研究濕周。底闊 6 米，水深可以改動。水面與空氣接觸。",
       "Study wetted perimeter in a virtual rectangular trough. Its bed is six metres wide with variable depth. The upper surface meets air.")
    md("hook", "把水深加倍，面積除以濕周的數值會加倍嗎？",
       "Does doubling depth double area divided by wetted perimeter?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "改 depth，列出每一條接觸水的固體邊長。",
       "Change depth and list each solid boundary touching water.",
       "## 2　探索 · Explore")
    code('inputs','''depth = 1
if depth not in (1, 2, 4):
    raise ValueError("使用建議數值。Try 1, 2, 4.")
width = 6
grid = [j/10 for j in range(1, 51)]
print(width*depth, width+2*depth)''')
    md("theory", "矩形的過水面積為 wh，濕周為 w+2h。面積除以濕周的單位仍是長度。",
       "Area is wh and wetted perimeter is w+2h. Dividing area by wetted perimeter gives a length.",
       "## 3　模型 · Model")
    code('model','''def radius(w, h):
    return w*h/(w+2*h)
print(radius(width, depth), radius(width*depth, depth))''')
    md("proof", "將闊度和水深同乘一個倍數，面積乘倍數的平方，濕周只乘一次。只改水深則不成立。",
       "Scaling both width and depth multiplies area by the square of the factor but perimeter by the factor. Changing depth alone breaks this argument.",
       "## 4　簡證 · Justify")
    code('check','''assert radius(width, depth) < depth
assert abs(radius(width*depth, depth)/depth-radius(width, 1)) < 1e-10
print(width/depth)''')
    md("plot", "實線只改水深，虛線保持闊深比為 6。找出交點並比較其後的增幅。",
       "The solid line changes depth alone. The dashed line preserves width over depth at 6. Locate the crossing and compare subsequent growth.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(grid, [radius(width, h) for h in grid], color=ink, label="Fixed width")
ax.plot(grid, [radius(width*h, h) for h in grid], "--", color=accent, label="Fixed shape")
ax.scatter([depth], [radius(width, depth)], color=ink)
ax.set(xlabel="Depth (m)", ylabel="Area / wetted perimeter (m)")
ax.legend(frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "另畫一個非矩形的截面，檢驗你選的尺度和形狀描述能否分開。",
       "Draw a nonrectangular section and check whether your chosen description separates shape and size.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def section_measures(bottom, depth, slope):
    pass''')
    fit_report(md, code, "G5-14.5-P-04", "14.5", "標出濕周、形狀因子和尺度。",
               "Label wetted perimeter, shape factors and size.")


def liftclock(md, code):
    md("intro", "虛擬升降台從靜止開始。畫面只列出圖標質量 m 和固定向上加速度 a = 4 米每二次方秒。程式員要預測圖標到達標線的秒數 t。先找出是否漏了一項輸入。本示範與正式題用不同系統。",
       "A virtual lift starts from rest. Its display lists only icon mass m and a constant upward acceleration a of 4 metres per second squared. The programmer wants the time t in seconds to reach a marker. Look for a missing input. This example uses a different system from the exercise.")
    md("hook", "若用同一圖標，把標線高度改成原來四倍，到達時間會否也變成四倍？",
       "If the marker height quadruples for the same icon, must the travel time also quadruple?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 height 設為 2、8 或 18，表示標線離起點的米數。先試 t = 1 秒。print 依次顯示標線高度、已走高度和還欠的高度。",
       "Set height to 2, 8 or 18 metres above the start. Try t = 1 second. The printout gives the marker height, distance travelled and remaining distance in order.",
       "## 2　探索 · Explore")
    code('inputs','''height = 2
if height not in (2, 8, 18):
    raise ValueError("使用建議數值。Try 2, 8, 18.")
accel = 4
def position(t):
    return accel*t*t/2
print(height, position(1), height-position(1))''')
    md("theory", "加速度的量綱含長度。只用質量和加速度，若消去長度便同時消去時間。補回高度 h 後，用 √(h/a) 當時間尺度。程式用兩米需一秒的模擬紀錄估算乘數。** 表示乘方，0.5 次方就是開平方。",
       "Acceleration contains length. With mass and acceleration alone, cancelling length also removes time. Add height h and use √(h/a) as a time scale. Fit its multiplier to a simulated one-second trip over two metres. In Python ** denotes a power and an exponent of 0.5 takes a square root.",
       "## 3　模型 · Model")
    code('model','''scale = (height/accel)**0.5
factor = 1/(2/accel)**0.5
time = factor*scale
print(scale, factor, time)''')
    md("proof", "等加速且由靜止開始，平均速率是末速 at 的一半，故 h = at²/2。把預測秒數代回，並把長度單位改成厘米檢查。assert 遇到不符合的條件會停止執行。",
       "At constant acceleration from rest, mean speed is half the final speed at, so h = at²/2. Substitute the predicted time, then change length units to centimetres. An assert statement stops execution if its test fails.",
       "## 4　簡證 · Justify")
    code('check','''cm_time = factor*(height*100/(accel*100))**0.5
assert abs(cm_time-time) < 1e-9
assert abs(position(time)-height) < 1e-9
print(cm_time, position(time))''')
    md("plot", "實線是運動高度，虛線是所選標線。圓點的橫坐標才是秒數。比較標線升高同一距離時，靠近起點和較遠處多用的時間。",
       "The solid curve shows motion and the dashed line marks the selected height. The dot’s horizontal coordinate gives seconds. Compare the extra time for an equal height increment near and far from the start.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
seconds = [i/20 for i in range(65)]
ax.plot(seconds, [position(t) for t in seconds], color=ink, label="Travel")
ax.axhline(height, color=accent, linestyle="--", label="Marker")
ax.plot(time, height, "o", color=accent)
ax.set(xlabel="Time (s)", ylabel="Height (m)", ylim=(-0.5, 22))
ax.legend(frameon=False, loc="center left")
plt.show()
plt.close(fig)''')
    md("exercise", "回到正式題。先嘗試不補長度的量綱方程，記下矛盾。補入長度後，比較兩個各自通過校準點的模型。",
       "Return to the exercise. Try the dimensional equations without an added length and record the contradiction. Include a length, then compare two models passing through the calibration point.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def compare_clock_models(mass_a, mass_b, separation, attraction):
    pass''')
    fit_report(md, code, "G5-14.2-P-01", "14.2", "列出各模型要固定的條件、對稱性與校準值。用一行數據展示改單位與改系統的分別。",
               "List the fixed conditions, symmetry and calibration for each model. Use one row of data to distinguish a unit conversion from a change of system.")


def pulseforce(md, code):
    md("intro", "動畫以質量 m（千克）、振幅 A（米）和頻率 f（每秒週期數）估算力的峰值。三個設定都採同一種波形。參考紀錄為 m = 2、A = 0.5、f = 1，力為 6 牛頓。這是自編數據。",
       "An animation estimates peak force from mass m in kilograms, amplitude A in metres and frequency f in cycles per second. All settings use the same waveform. A synthetic reference record has m = 2, A = 0.5, f = 1 and force 6 newtons.")
    md("hook", "甲說頻率加倍會令力加倍，乙說會變成四倍。只看單位能否排除其中一個說法？",
       "One student says doubling frequency doubles the force. Another predicts four times the force. Can the units rule out one claim?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "每組三個整數依次表示質量、長度、時間的次方。把 rate 設為 1、2 或 4。程式先列出 mAf 與 mAf² 的次方組，最後列出目標力的次方組。",
       "Each triple gives the exponents of mass, length and time. Set rate to 1, 2 or 4. Read the triples for mAf and mAf², followed by the target force triple.",
       "## 2　探索 · Explore")
    code('inputs','''rate = 1
if rate not in (1, 2, 4):
    raise ValueError("使用建議數值。Try 1, 2, 4.")
def exponents(power):
    return (1, 1, -power)
print(*exponents(1))
print(*exponents(2))
print(1, 1, -2)''')
    md("theory", "若只用所列三個輸入和無量綱乘數，m、A、f 各管一種量綱。先決定次方，再算出符合參考紀錄的乘數。程式印出頻率、力及與原值的比。",
       "Using only the three listed inputs and a dimensionless multiplier, m, A and f each control one dimension. Choose the exponents, then fit the multiplier. Read frequency, force and the ratio to the reference.",
       "## 3　模型 · Model")
    code('model','''mass = 2
amplitude = 0.5
factor = 6/(mass*amplitude*1**2)
def peak(f):
    return factor*mass*amplitude*f**2
print(rate, peak(rate), peak(rate)/6)''')
    md("proof", "時間的次方必須是 −2，只有頻率含時間。把秒換成毫秒，頻率的數值除以 1000。用千克、米、毫秒表示的力讀數要乘 1000000 才換回牛頓。",
       "The time exponent must be −2 and only frequency contains time. In milliseconds the numerical frequency is divided by 1000. Multiply a force reading in kilograms, metres and milliseconds by 1000000 to recover newtons.",
       "## 4　簡證 · Justify")
    code('check','''recovered = peak(rate/1000)*1000000
assert abs(recovered-peak(rate)) < 1e-9
assert exponents(2) == (1, 1, -2)
print(recovered, 6*rate)''')
    md("plot", "實線是校準後的讀數，虛線是假設與頻率成正比且通過參考點的猜測。兩線相交一次能否保證兩個模型都能換單位？",
       "Solid shows the calibrated reading. Dashed is a guess proportional to frequency through the reference point. Does one intersection certify that both expressions work under unit conversion?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
freq = [j/20 for j in range(10, 86)]
ax.plot(freq, [peak(f) for f in freq], color=ink, label="Balanced")
ax.plot(freq, [6*f for f in freq], "--", color=accent, label="Linear guess")
ax.plot(rate, peak(rate), "o", color=ink)
ax.set(xlabel="Frequency (cycles per second)", ylabel="Peak force (N)")
ax.legend(frameon=False, loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "回到正式題。改寫輸入的量綱表，逐欄加入對應次方，再用另一組單位重新計算一次。",
       "Return to the exercise. Rebuild the table of dimensions, add the weighted columns and recalculate in another unit system.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def drag_trial(radius, speed, viscosity, reference):
    pass''')
    fit_report(md, code, "G5-14.2-P-05", "14.2", "附上次方表、校準方法和改用另一種單位後的力。再說明量值怎樣轉成有方向的力。",
               "Submit the exponent table, calibration method and converted force. Explain how to turn a magnitude into a directed force.")


def pixelmatch(md, code):
    md("intro", "兩段動畫的圖標等速橫越畫面。甲的寬度是 600 像素，速度是每秒 120 像素，播放率是每秒 30 格。乙的寬度是 900 像素。把每格移動距離除以畫面寬度，得到沒有單位的比例。",
       "An icon crosses each screen at constant speed. Screen A is 600 pixels wide, with speed 120 pixels per second and 30 frames per second. Screen B is 900 pixels wide. Distance moved per frame divided by screen width gives a unit-free ratio.")
    md("hook", "若每格移動的畫面比例相同，兩個圖標是否同時到達對面？",
       "If each frame covers the same fraction of a screen, will the icons reach the far side together?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把乙的 fps 設為 15、30 或 60。先在甲用速度除以播放率，再除以寬度。看穿過一整幅畫面需要多少個格距。",
       "Set fps for B to 15, 30 or 60. For A divide speed by frame rate and then by width. Count the frame intervals in a full crossing.",
       "## 2　探索 · Explore")
    code('inputs','''fps = 15
if fps not in (15, 30, 60):
    raise ValueError("使用建議數值。Try 15, 30, 60.")
step_a = 120/30
fraction = step_a/600
print(step_a, fraction, 1/fraction)''')
    md("theory", "給定比例 z、乙的寬度與播放率，反解速度。程式依次列出乙的速度、橫越秒數和格距數。兩端畫面都計入時，畫面數比格距數多一。",
       "Use ratio z, width and frame rate to solve for speed in B. Read its speed, crossing time and number of frame intervals. Including both endpoints gives one more frame than intervals.",
       "## 3　模型 · Model")
    code('model','''speed_b = fraction*900*fps
time_b = 900/speed_b
intervals = fps*time_b
print(speed_b, time_b, intervals)''')
    md("proof", "寬度乘播放率的單位與速度一樣，因此三者可以配成無量綱比。把一格的分數加到足夠的格數，總和應是 1。若橫越時間也要一樣，還須配對哪個輸入？",
       "Width times frame rate has the same unit as speed, giving a dimensionless ratio. Add the per-frame fraction over all intervals to get 1. If crossing times also have to match, which other input must agree?",
       "## 4　簡證 · Justify")
    code('check','''assert abs(intervals*fraction-1) < 1e-9
assert abs(speed_b/fps/900-fraction) < 1e-9
print(600/120, time_b, intervals+1)''')
    md("plot", "實線和虛線分別是甲、乙的相對位置。到達右邊界後圖標停定。留意兩條線在某設定下會重疊。橫軸用的是秒。",
       "Solid and dashed curves give relative position in A and B. Icons stop at the far edge. Look for a setting where both curves coincide. The horizontal coordinate is time in seconds.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
times = [j/10 for j in range(101)]
ax.plot(times, [min(1, t/5) for t in times], color=ink, linewidth=3, label="A")
ax.plot(times, [min(1, t/time_b) for t in times], "--", color=accent, label="B")
ax.plot(time_b, 1, "o", color=accent)
ax.set(xlabel="Elapsed time (s)", ylabel="Fraction of screen width", ylim=(-0.05, 1.1))
ax.legend(frameon=False, loc="lower right")
plt.show()
plt.close(fig)''')
    md("exercise", "回到正式題，先統一特徵長度的定義。按第一個比例反求輸入，再用第二個比例檢查。",
       "Return to the exercise. Use one definition of characteristic length. Solve for an input from the first ratio, then check the second ratio.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def compare_ratios(reference, candidate, gravity):
    pass''')
    fit_report(md, code, "G5-14.2-P-07", "14.2", "交出兩個無量綱數的對照表。先說明何時可宣稱一項比例吻合，再說明尚未檢查的效果。",
               "Submit a comparison table for both dimensionless numbers. Explain what a match of one ratio establishes and identify an effect still unchecked.")


def bannerarea(md, code):
    md("intro", "虛擬海報的寬 w 與高 h 用格數表示，容許小數。程式另有一個參照面積 A = 16 平方格。只知道高度隨寬度增大而下降，寬 2 格時高 8 格。現在還未規定海報必須填滿參照面積。",
       "A virtual poster has width w and height h in grid units, allowing fractional dimensions. A reference area A is 16 square units. Height decreases with width and equals 8 when width is 2. There is no requirement yet to fill the reference area.")
    md("hook", "兩個模型都符合單位、下降趨勢和一個觀測點，寬度加倍時是否必定預測同一高度？",
       "Two models match the units, a decreasing trend and one observation. Must they predict the same height when width doubles?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 width 設為 2、4 或 8。先算 A/w² 和觀測點的 h/w。程式先顯示校準點的兩個無量綱數，再列出所選寬度對應的 A/w²。",
       "Set width to 2, 4 or 8. Form A/w² and the observed h/w. Read the two dimensionless numbers at calibration and then A/w² for the selected width.",
       "## 2　探索 · Explore")
    code('inputs','''width = 2
if width not in (2, 4, 8):
    raise ValueError("使用建議數值。Try 2, 4, 8.")
area = 16
x0 = area/2**2
y0 = 8/2
print(x0, y0, area/width**2)''')
    md("theory", "令 x = A/w²。分別用 h/w = kx 及 h/w = kx²。兩種形式要各自估計 k。程式輸出寬度和兩個高度，最後一列輸出兩個面積。",
       "Let x = A/w². Compare h/w = kx and h/w = kx². Estimate k separately for each. Read width and the two heights, then both areas on the last row.",
       "## 3　模型 · Model")
    code('model','''def predict(w, power):
    k = y0/x0**power
    return w*k*(area/w**2)**power
a = predict(width, 1)
b = predict(width, 2)
print(width, a, b)
print(width*a, width*b)''')
    md("proof", "代回 w 後，第一種高度與 w 的一次方成反比，第二種則與三次方成反比。兩種都下降。現在另加要求 wh = A，再檢查哪一種對每個正寬度都成立。",
       "After substitution the first height varies inversely with width and the second inversely with its cube. Both decrease. Now add the requirement wh = A. Which model meets it for every positive width?",
       "## 4　簡證 · Justify")
    code('check','''assert abs(predict(2, 1)-8) < 1e-9
assert abs(predict(2, 2)-8) < 1e-9
assert abs(width*a-area) < 1e-9
print(width*a-area, width*b-area)''')
    md("plot", "兩線在校準點重合。實線與圓點用第一式，虛線與空心方塊用第二式。比較兩種不同寬度的預測，找一個能清楚分辨兩條曲線的位置。",
       "The curves meet at calibration. The solid curve with a dot uses the first form. The dashed curve with an open square uses the second. Compare predictions at different widths to find a useful test position.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
sizes = [j/40 for j in range(80, 321)]
ax.plot(sizes, [predict(w, 1) for w in sizes], color=ink, label="Power 1")
ax.plot(sizes, [predict(w, 2) for w in sizes], "--", color=accent, label="Power 2")
ax.plot(width, a, "o", color=ink)
ax.plot(width, b, "s", markersize=10, markerfacecolor="none", color=accent)
ax.set(xlabel="Width (grid units)", ylabel="Height (grid units)", ylim=(-0.2, 8.8))
ax.legend(frameon=False, loc="upper right")
plt.show()
plt.close(fig)''')
    md("exercise", "回到正式題，重新建立無量綱量，提出兩個不同冪次。把另加的物理條件寫在量綱推導之後。",
       "Return to the exercise. Build the new dimensionless groups and try two distinct powers. Record the additional physical condition separately after the dimensional argument.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def fit_rise_models(diameter, weight_per_volume, tension, reference):
    pass''')
    fit_report(md, code, "G5-14.2-P-12", "14.2", "交出同一個校準點下的兩條曲線及一項額外守恆或平衡條件。列出可能使該條件失效的改動。",
               "Submit two curves using the same calibration point and a separate conservation or balance condition. Identify a change that could invalidate the condition.")


def tileglow(md, code):
    md("intro", "動畫的正方形邊長起初是 3 cm，每秒增長 2 cm。美術組計算新面積時，只把原面積加上新增邊長的平方。先畫草圖，標出原方形的位置。三次試算都是模擬。",
       "An animated square starts with side 3 cm, growing by 2 cm each second. The art team adds the square of the increase in side length to the original area. Sketch the original square inside the new one. All three trials are simulations.")
    md("hook", "每一項都用平方厘米，這個算法就一定正確嗎？先猜 2 秒時會差多少面積。",
       "If both terms are in square centimetres, must the rule be correct? Predict the missing area after 2 seconds.",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "按 Shift + Enter 由上而下執行。依次把 seconds 改成 1、2、4，再由那格往下重跑。第一列輸出依次為新增邊長、總邊長，單位都是 cm。",
       "Press Shift + Enter from top to bottom. Try 1, 2 and 4 for seconds, rerunning from that cell. The first output gives the increase in side length and the total side, both in cm.",
       "## 2　探索 · Explore")
    code('inputs','''seconds = 1
if seconds not in (1, 2, 4):
    raise ValueError("使用建議數值。Try 1, 2, 4.")
side = 3
gain = 2 * seconds
total = side + gain
print(gain, total)''')
    md("theory", "符號 * 是乘法，**2 表示平方。先計整條邊的平方，再計兩個小方形的面積和。相減得到漏算面積。請對照草圖。",
       "The symbol * means multiply, and **2 means square. Square the full side, then add the two small square areas. Subtract to find the omitted area. Compare with your sketch.",
       "## 3　模型 · Model")
    code('model','''full = total**2
two = side**2 + gain**2
gap = full - two
print(full, two, gap)''')
    md("proof", "兩個正方形放在對角，剩下兩塊同樣大小的長方形。每塊一邊長 3 cm，另一邊是新增長度。assert 要求等式成立，若核對失敗便會停下。",
       "Place the squares in opposite corners. Two equal rectangles remain, each 3 cm by the added length. The assert line stops the run if its equality fails.",
       "## 4　簡證 · Justify")
    code('check','''rectangles = 2 * side * gain
assert rectangles == gap
print(rectangles)''')
    md("plot", "方點虛線代表只計兩個方形，實線代表完整面積。看選定秒數的直線段，為甚麼漏算面積隨時間等速增加，完整面積卻不是？",
       "The dashed line with squares counts just the two squares. The solid curve gives the full area. Inspect the vertical segment at your time. Why does the omitted area grow at a steady rate while the full area does not?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
times = [j / 10 for j in range(41)]
ax.plot(times, [(side + 2*t)**2 for t in times], color=ink, label="Whole square")
ax.plot(times, [side**2 + (2*t)**2 for t in times], "--s", markevery=5, color=accent, label="Two squares")
ax.plot([seconds, seconds], [two, full], "o-", color="#313D49", label="Omitted area")
ax.set(xlabel="Elapsed time (s)", ylabel="Area (cm²)")
ax.legend(frameon=False, loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "回到獨立題，先逐項列單位，再用一筆觀察檢查仍合格的公式。寫一個函數讀入秒數和自訂參數，回傳你的預測。",
       "Return to the independent task. List the units of each term and use an observation to test surviving formulas. Make a function accepting time and your parameters and returning your prediction.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def predict_height(t, initial_height, speed, acceleration):
    pass''')
    fit_report(md, code, "G5-14.1-P-01", "14.1", "交一張含單位的比較表，寫出一個單靠量綱無法排除的錯誤及其檢查方法。",
               "Submit a comparison table with units and one error that dimensions alone cannot exclude. Describe a test for it.")


def softkey(md, code):
    md("intro", "虛構遊戲把按鍵壓入深度的平方乘以常量，得到回彈力大小。深度 2 cm 時，力是 0.8 N。畫面改用米標示深度，力仍用牛頓。同一按鍵不應因改單位而變硬。",
       "A game simulates button force as a constant times the square of the press depth. At 2 cm the force is 0.8 N. Change the depth display to metres, keeping force in newtons. A unit switch should not change the feel.")
    md("hook", "壓入同一深度，若數字從厘米改成米而力不變，常量的數字會變大還是變小？",
       "At the same depth, switching from centimetres to metres must preserve force. Does the numerical constant grow or shrink?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "用 Shift + Enter 向下執行。依次選 depth_cm 為 1、3、5。斜線 / 表示除法。先把厘米除以 100 得米，再記下同一深度的兩個數字。",
       "Run from the top with Shift + Enter. Try 1, 3 and 5 for depth_cm. A slash / means division. Divide centimetres by 100 for metres and note the two readings of one depth.",
       "## 2　探索 · Explore")
    code('inputs','''depth_cm = 1
if depth_cm not in (1, 3, 5):
    raise ValueError("使用建議數值。Try 1, 3, 5.")
depth_m = depth_cm / 100
print(depth_cm, depth_m)''')
    md("theory", "把校準力除以校準深度的平方，分別求出 N/cm² 和 N/m² 的常量。**2 是平方。輸出前兩項是常量，後兩項是按兩種寫法算出的牛頓數。",
       "Divide calibration force by squared calibration depth to find constants in N/cm² and N/m². The notation **2 means square. The first two outputs are the constants. The last two are forces in newtons.",
       "## 3　模型 · Model")
    code('model','''k_cm = 0.8 / 2**2
k_m = 0.8 / (2/100)**2
force_cm = k_cm * depth_cm**2
force_m = k_m * depth_m**2
print(k_cm, k_m, force_cm, force_m)''')
    md("proof", "米的數字是厘米的百分之一，平方後只餘萬分之一。力固定時，常量數字必須反向補償。abs 取絕對值，assert 會檢查電腦的微小捨入誤差是否夠小。",
       "Depth in metres is one hundredth as large numerically. Squaring gives one ten-thousandth, so the coefficient must compensate. The function abs gives magnitude. The assert line checks that rounding discrepancies are small.",
       "## 4　簡證 · Justify")
    code('check','''wrong = k_cm * depth_m**2
ratio = force_m / wrong
assert abs(force_cm - force_m) < 0.000001
assert abs(ratio - 100**2) < 0.000001
print(wrong, ratio)''')
    md("plot", "實線用厘米制計算，空心點用米制計算，橫軸統一為厘米。虛線把原常量配上米。為甚麼虛線幾乎貼着橫軸？",
       "The solid curve uses centimetres and the open markers use metres. Their common horizontal axis uses centimetres. The dashed curve reuses the old constant with metres. Why is it so close to the horizontal axis?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
cm = [j/10 for j in range(51)]
ax.plot(cm, [k_cm*x**2 for x in cm], color=ink, label="cm model")
ax.plot(cm, [k_m*(x/100)**2 for x in cm], "o", markerfacecolor="none", markevery=5, color=accent, label="m model")
ax.plot(cm, [k_cm*(x/100)**2 for x in cm], "--", color="#4D555E", label="Unconverted constant")
ax.axvline(depth_cm, ls=":", color=accent)
ax.set(xlabel="Press depth (cm)", ylabel="Restoring force (N)")
ax.legend(frameon=False, loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "回到星圖題。先移項，再為每種基本單位列出換算因子和指數。自訂一個距離，讓同一個函數在兩套單位下各跑一次。",
       "Return to the star-map task. Isolate the constant, then list each base conversion factor and exponent. Choose a separation and run one function under both conventions.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def recover_constant(force, mass_one, mass_two, gap):
    pass''')
    fit_report(md, code, "G5-14.1-P-03", "14.1", "交一組雙單位測試和一行顯示錯誤換算後果的輸出，註明每欄的單位。",
               "Provide one cross-unit test and an output line showing the effect of a bad conversion. Label every column with units.")


def bannerdrag(md, code):
    md("intro", "遊戲中固定一塊 0.8 m² 的橫額，空氣密度為 1.25 kg/m³。作者猜測力等於密度乘面積乘風速平方，再乘一個純數。用 2 m/s 對應 3 N 校準。另備風速 3、4、6 m/s 的獨立模擬讀數 7、14、35 N。",
       "A game holds a banner of area 0.8 m² in air of density 1.25 kg/m³. Its author proposes force equal to density times area times speed squared, multiplied by a pure number. Calibrate at 2 m/s and 3 N. Independent simulated checks at 3, 4 and 6 m/s give 7, 14 and 35 N.")
    md("hook", "風速由 2 變到 4 m/s，若比例不變，力會如何變？先猜這個模型在哪一個速度最容易失準。",
       "How should the force change from 2 to 4 m/s if the coefficient stays fixed? Predict which speed is most likely to expose a mismatch.",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "逐格按 Shift + Enter。Python 清單用方括號包住，位置由 0 開始。把 trial 改成 0、1、2 各試一次，確認風速和讀數仍配對。",
       "Press Shift + Enter cell by cell. Python lists use square brackets and positions start at 0. Try trial equal to 0, 1 and 2, checking that each speed stays paired with its reading.",
       "## 2　探索 · Explore")
    code('inputs','''trial = 0
if trial not in (0, 1, 2):
    raise ValueError("使用建議數值。Try 0, 1, 2.")
speeds = [3, 4, 6]
records = [7, 14, 35]
wind = speeds[trial]
reading = records[trial]
print(wind, reading)''')
    md("theory", "把校準力除以三個已知因子的乘積，求比例係數。先凍結係數，再預測選中的風速。輸出依次為係數、預測力和相對誤差百分數。",
       "Divide the calibration force by the product of the three known factors to obtain the coefficient. Freeze it before predicting the chosen speed. Output gives coefficient, predicted force and percentage error.",
       "## 3　模型 · Model")
    code('model','''density = 1.25
area = 0.8
factor = 3 / (density * area * 2**2)
predicted = factor * density * area * wind**2
percent = 100 * abs(predicted - reading) / reading
print(factor, predicted, percent)''')
    md("proof", "密度乘面積為 kg/m，乘風速平方後便是 kg·m/s²，即牛頓。固定其他量，兩個力的比就是風速比的平方。用另一種算法核對。相對誤差不超過 10% 才算通過，1 表示通過。",
       "Density times area has units kg/m. Multiplying by squared speed gives kg·m/s², a newton. With other inputs fixed, the force ratio equals the square of the speed ratio. Check by this second route. A result of 1 indicates a pass within 10% relative error.",
       "## 4　簡證 · Justify")
    code('check','''other = 3 * (wind/2)**2
assert abs(other - predicted) < 0.000001
passes = int(percent <= 10)
print(other, passes)''')
    md("plot", "空心點是獨立讀數，三角形是這次選中的預測。把偏差除以讀數再比較，不要只看兩點相距多少。",
       "Open circles are independent readings. The triangle marks the selected prediction. Divide the discrepancy by the reading before comparing cases.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
grid = [j/10 for j in range(20,61)]
ax.plot(grid, [factor*density*area*x**2 for x in grid], color=ink, label="Fixed scale")
ax.plot([2], [3], "s", color=ink, label="Calibration")
ax.plot(speeds, records, "o", ms=8, color=accent, markerfacecolor="none", label="Check records")
ax.plot([wind], [predicted], "^", ms=7, color="#303D4C", label="Prediction")
ax.set(xlabel="Simulated wind speed (m/s)", ylabel="Force (N)")
ax.legend(frameon=False, loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "轉到小珠題，先由指定變量重新推導力的尺度。把校準及核對分成兩步，寫函數比較預測與新讀數。",
       "Switch to the bead task and derive the force scale from its own variables. Separate calibration from checking, then write a function comparing a prediction with a fresh reading.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def compare_force(prediction, measurement, tolerance):
    pass''')
    fit_report(md, code, "G5-14.1-P-08", "14.1", "交一張校準與核對分開的圖，附誤差比例和一項未變動而可能影響結果的量。",
               "Submit a graph separating calibration from checking. Include relative errors and one fixed input that could influence the result.")


def borderarea(md, code):
    md("intro", "原來的正方形海報邊長 60 厘米，四邊各留 6 厘米闊的空白。新海報可保持邊距的厘米數，或讓邊距與海報同比增長。兩種做法在原來尺寸完全一樣。",
       "An original square poster has a 60 cm side and a 6 cm margin along each edge. On resizing, keep the margin in centimetres or scale it with the side. Both rules agree at the original size.")
    md("hook", "邊長加倍後，中間可印刷面積一定變成四倍嗎？先分別預測兩種做法。",
       "If the side doubles, must the printable area quadruple? Predict for each rule.",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "依次試 side = 60、90、120。先看兩種邊距各佔邊長多少，再看面積。",
       "Try side = 60, 90 and 120. Compare the margin fractions before comparing areas.",
       "## 2　探索 · Explore")
    code('inputs','''side = 60
if side not in (60, 90, 120):
    raise ValueError("使用建議數值。Try 60, 90, 120.")
margin = 6
ratio = margin / 60
print(margin / side, ratio)''')
    md("theory", "令 x 是邊距除以邊長。兩邊都要留白，所以可印邊長佔 1−2x。面積比例是這個數的平方。",
       "Let x be margin divided by side. Allowing space at both ends leaves a printable fraction 1−2x along an edge. Square that fraction for area.",
       "## 3　模型 · Model")
    code('model','''def fraction(x):
    return (1 - 2*x)**2
fixed = fraction(margin / side)
scaled = fraction(ratio)
area_a = side**2 * fixed
area_b = side**2 * scaled
print(fixed, scaled, area_a, area_b)''')
    md("proof", "若邊距和邊長同乘正數，x 不變。若只放大邊長，x 變小，所以有效面積比例會增加。用直接計邊長的方式再驗一次。",
       "Scaling margin and side by one positive factor leaves x fixed. Enlarging only the side reduces x and raises the printable fraction. Check by measuring the inner side directly.",
       "## 4　簡證 · Justify")
    code('check','''assert abs(area_a - (side-2*margin)**2) < 1e-8
assert abs(area_b - (side-2*ratio*side)**2) < 1e-8
assert fixed >= scaled
print(area_a - area_b)''')
    md("plot", "圓點表示固定邊距，叉號表示固定比例。先找兩條線相遇的位置，再比較同一邊長下的高度差。",
       "Circles mark fixed margins and crosses fixed proportions. Locate the meeting point, then compare the heights at a common side length.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
grid = list(range(48, 133))
ax.plot(grid, [fraction(margin/s) for s in grid], color=ink, label="Fixed margin")
ax.plot(grid, [fraction(ratio) for s in grid], "--", color=accent, label="Scaled margin")
ax.plot(side, fixed, "o", color=ink, markersize=10, fillstyle="none")
ax.plot(side, scaled, "x", color=accent)
ax.set(xlabel="Poster side (cm)", ylabel="Printable fraction", ylim=(0.53, 0.88))
ax.legend(frameon=False, loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "回到光帶實驗，先圈出要固定的各個比例。只要有一個改變，原曲線還適用嗎？",
       "In the light trail task identify the ratios to hold fixed. Can the original curve transfer if one changes?",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def compare_exposures(length, offset, speed, exposure, interval):
    pass''')
    fit_report(md, code, "G5-14.4-P-02", "14.4", "列出舊、新設定的無量綱比例、擬合差異及有單位的預測，另寫一項不能轉用的條件。",
               "List old and new dimensionless ratios, fit differences and predictions with units. Give one condition preventing transfer.")


def dimbulb(md, code):
    md("intro", "展品的模擬亮度讀數從零開始，每秒補足當時差距的一半。沒有濾片時最終亮度為 100，有濾片時降低一部分。校準程序每秒讀一次，首次達到或超過 60 即停止。",
       "A simulated brightness reading starts at zero and closes half the remaining gap each second. Its eventual level is 100 without a filter and falls by a fraction with a filter. A calibration routine samples once a second and stops at the first reading of at least 60.")
    md("hook", "最終亮度降低 15% 後，等待秒數也會增加 15% 嗎？試先用指頭數出幾個讀數。",
       "If the eventual level falls by 15%, will waiting time rise by 15%? Count the first few readings by hand.",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 loss 依次設為 0、0.15、0.35，觀察最終亮度和首秒讀數。",
       "Set loss to 0, 0.15 and 0.35 in turn. Compare final levels and first readings.",
       "## 2　探索 · Explore")
    code('inputs','''loss = 0
if loss not in (0, 0.15, 0.35):
    raise ValueError("使用建議數值。Try 0, 0.15, 0.35.")
limit = 100 * (1-loss)
target = 60
print(limit, limit/2)''')
    md("theory", "每次用舊讀數加上差距的一半。把讀數存入列表，搜尋首次超過或等於門檻的時間。",
       "Add half the gap to the old reading. Save each result in a list and find the first time at or above the threshold.",
       "## 3　模型 · Model")
    code('model','''def history(top):
    readings = [0]
    for n in range(8):
        old = readings[-1]
        readings.append(old + (top-old)/2)
    return readings
def first_hit(readings):
    for n, value in enumerate(readings):
        if value >= target:
            return n
base = history(100)
observed = history(limit)
early = first_hit(base)
late = first_hit(observed)
print(early, late, observed[late])''')
    md("proof", "每次更新後，剩餘差距變成原來的一半。從零開始，經 n 秒後差距佔最終亮度的 2⁻ⁿ。逐次比對這個分數。",
       "Each update halves the remaining gap. Starting at zero, the gap after n seconds is 2⁻ⁿ of the eventual level. Check this fraction after every update.",
       "## 4　簡證 · Justify")
    code('check','''for n, value in enumerate(observed):
    assert abs((limit - value)/limit - 0.5**n) < 1e-10
assert observed[late-1] < target <= observed[late]
print(late-early, (late-early)/early)''')
    md("plot", "實線各點是經濾片的讀數，虛線是無濾片讀數，橫線為門檻。以整秒讀數判定首次通過，線段只協助追蹤。",
       "Solid markers track filtered readings. Dashes trace unfiltered readings. The horizontal line is the threshold. Use whole-second readings to judge passage, with connecting segments only as guides.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
grid = list(range(9))
ax.plot(grid, observed, "o-", color=ink, label="With filter")
ax.plot(grid, base, "--", color=accent, label="Without filter")
ax.axhline(target, color="0.35", linestyle=":", label="Threshold")
ax.plot(late, observed[late], "s", markersize=11, fillstyle="none", color=ink)
ax.set(xlabel="Sample time (s)", ylabel="Brightness units", ylim=(-4, 110))
ax.legend(frameon=False, loc="lower right")
plt.show()
plt.close(fig)''')
    md("exercise", "再研究小珠的下降模型。決定你要比較某時刻的讀數，還是到指定位置的時間。這兩種誤差可否直接互換？",
       "Now examine the bead model. Will you compare readings at one time or times to reach a given position? Can you interchange those errors directly?",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def compare_travel_times(mass, fluid_density, distance):
    pass''')
    fit_report(md, code, "G5-14.4-P-06", "14.4", "寫出兩個時間及相對誤差，標明用誰作分母，列明判斷忽略某種影響的準則。",
               "Report two times and a relative error. State the denominator and the criterion for ignoring an effect.")


def linkrace(md, code):
    md("intro", "校刊社在模擬平台傳送檔案。一般通道沒有準備時間，5 MB 花 15 秒。高速通道有固定準備時間，2 MB 花 22 秒，8 MB 花 28 秒。假定時間隨檔案大小呈直線關係，兩通道可同時發送。",
       "The school magazine transfers files on a simulator. The standard link has no setup and takes 15 seconds for 5 MB. The fast link has a fixed setup and takes 22 seconds for 2 MB or 28 seconds for 8 MB. Assume linear times and allow simultaneous starts.")
    md("hook", "每 MB 傳得更快，就一定先完成嗎？在哪一種檔案大小下你最有把握作出選擇？",
       "Does faster transfer per MB ensure earlier completion? For what file size are you most confident about the choice?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 volume 分別設為 5、10、15 MB。用兩個高速通道的讀數相減，看看可以先消去哪個未知量。",
       "Try volume of 5, 10 and 15 MB. Subtract the two fast-link readings. Which unknown is eliminated?",
       "## 2　探索 · Explore")
    code('inputs','''volume = 5
if volume not in (5, 10, 15):
    raise ValueError("使用建議數值。Try 5, 10, 15.")
normal_rate = 15/5
time_gap = 28-22
size_gap = 8-2
print(normal_rate, time_gap, size_gap)''')
    md("theory", "把時間差除以檔案大小差得到斜率，再用一個讀數反推準備時間。兩個預測中較小的一個代表首個完整檔案到達的時刻。",
       "Divide the time change by the size change to get a slope. Recover setup from one reading. The smaller predicted time gives the first complete arrival.",
       "## 3　模型 · Model")
    code('model','''fast_rate = time_gap/size_gap
setup = 22 - fast_rate*2
def normal(x):
    return normal_rate*x
def express(x):
    return setup + fast_rate*x
winner = min(normal(volume), express(volume))
print(fast_rate, setup, normal(volume), express(volume), winner)''')
    md("proof", "兩條直線相交時，累積節省的時間恰好抵銷準備時間。把交點代入兩條直線，並重算三個原始讀數。",
       "Where the lines meet, accumulated savings match setup time. Substitute the intersection in both lines and reconstruct all three original readings.",
       "## 4　簡證 · Justify")
    code('check','''tie = setup / (normal_rate - fast_rate)
assert normal(tie) == express(tie)
assert express(2) == 22 and express(8) == 28
assert normal(5) == 15
print(tie, winner-normal(volume))''')
    md("plot", "粗線追蹤最早到達時間，圓點標示本次檔案。觀察交點左右是哪條直線較低。",
       "The thick path traces first arrival. A circle marks the chosen file. Which line lies lower on each side of the crossing?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
grid = [j/5 for j in range(101)]
ax.plot(grid, [min(normal(x), express(x)) for x in grid], linewidth=6, alpha=0.32, color=ink, label="First arrival")
ax.plot(grid, [normal(x) for x in grid], color=ink, label="Standard")
ax.plot(grid, [express(x) for x in grid], "--", color=accent, label="Fast")
ax.plot(volume, winner, "o", fillstyle="none", markersize=10, color=ink)
ax.set(xlabel="File size (MB)", ylabel="Completion time (s)")
ax.legend(frameon=False, loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "現在分析回聲展品。先確定每條路徑是否可行，再比較各時間。在最早到達時刻相同的區域內，如何設計能分辨兩個模型的測試？",
       "Now consider the echo exhibit. Check the feasibility of each route before comparing times. Where first arrivals coincide, how could you design a test that distinguishes the models?",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def compare_first_times(distance, direct_model, alternate_model):
    pass''')
    fit_report(md, code, "G5-14.4-J-01", "14.4", "把兩模型在留出位置的預測、觀測時間及各自殘差列成表。說明一種延遲會怎樣影響結論。",
               "Tabulate held-out predictions, observed times and residuals for both models. Explain how one delay could affect the conclusion.")


def ovenpeaks(md, code):
    md("intro", "模擬烘焙義賣可選租爐或不參加。每盤收入 14 點，做 x 盤的材料與加班成本共 4x + x² 點，另外繳固定租金。最多做 9 盤。",
       "At a simulated bake sale the team can rent an oven or skip the event. Each tray brings 14 credits. Materials and overtime for x trays cost 4x + x² credits, plus rent. The limit is 9 trays.")
    md("hook", "租金上升會改變已決定開工時的最佳盤數嗎？會否改變參加決定？",
       "Does higher rent change the best tray count once committed? Could it change participation?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "用 Shift + Enter 執行。把 rent 改成 3、13、27，各次由輸入格向下重跑。range(10) 由 0 數到 9。",
       "Run with Shift + Enter. Change rent to 3, 13 and 27, rerunning from the input cell. The function range(10) counts from 0 to 9.",
       "## 2　探索 · Explore")
    code('inputs','''rent = 3
if rent not in (3, 13, 27):
    raise ValueError("請試以下數值。Try 3, 13, 27.")
trays = list(range(10))
print(trays[0], trays[-1], rent)''')
    md("theory", "列表逐一記錄已租爐時的盈餘。index 找出首次達到最高值的位置。輸出依次為最佳盤數、盈餘、會否租爐，1 表示會。",
       "List each surplus after committing to rent. The index method locates the first maximum. Read the tray count, surplus and participation flag, where 1 means yes.",
       "## 3　模型 · Model")
    code('model','''gains = [14*x - 4*x - x**2 - rent for x in trays]
top = max(gains)
count = gains.index(top)
print(count, top, int(top > 0))''')
    md("proof", "把 10x − x² 改寫為 25 − (x − 5)²。assert 要求所有盤數都符合，並檢查最佳位置。",
       "Rewrite 10x − x² as 25 − (x − 5)². The assert statements check every count and the best location.",
       "## 4　簡證 · Justify")
    code('check','''assert all(gains[x] == 25 - (x-5)**2 - rent for x in trays)
assert count == 5
print(gains[4], gains[6])''')
    md("plot", "水平虛線代表不參加。找出圓點何時全部低於這條線，再區分實際可選的整盤與連線。",
       "The horizontal dashed line represents staying out. Find when every dot is below it. Only the dots are feasible counts.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(trays, gains, "o-", color=ink, label="Rent the oven")
ax.axhline(0, color=accent, ls="--", label="Stay out")
ax.scatter([count], [top], marker="s", facecolors="none", edgecolors="#232733", s=135)
ax.set(xlabel="Trays", ylabel="Surplus (credits)", ylim=(-31,36))
ax.legend(frameon=False, ncol=2, loc="upper center")
plt.show()
plt.close(fig)''')
    md("exercise", "回到工場題。寫一個函數比較端點及每個候選批量，明確列出無法免除的費用。",
       "Return to the workshop. Compare endpoints and candidate batches with a function. State which costs cannot be avoided.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def select_batches(candidates, income, cost):
    pass''')
    fit_report(md, code, "G5-15.3-P-01", "15.3", "列出可行決策與數表，解釋固定費的角色。",
               "Show feasible choices and the table. Explain the role of fixed costs.")


def flatlens(md, code):
    md("intro", "模擬鏡頭偏離最佳位置 x 時，兩種量測誤差分別為 x² 和 x⁶。用左右兩個讀數估算中心彎曲程度。",
       "In a lens simulation two error measures at offset x are x² and x⁶. Use readings on both sides to estimate curvature at the centre.")
    md("hook", "步幅減半時，兩個誤差值的相對大小會如何改變？",
       "When the step halves, how does the relative size of the two errors change?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "逐格執行，改 step 為 0.5、0.25、0.125。def 定義函數，return 交回計算結果。",
       "Run each cell with step equal to 0.5, 0.25 and 0.125. The keyword def defines a function. The return statement passes back its value.",
       "## 2　探索 · Explore")
    code('inputs','''step = 0.5
if step not in (0.5, 0.25, 0.125):
    raise ValueError("請試以下數值。Try 0.5, 0.25, 0.125.")
def error(x, power):
    return x**power
print(error(step, 2), error(step, 6))''')
    md("theory", "先取左右割線的斜率差，再除以步幅。輸出按平方、六次方排序，兩者都用中心誤差零。",
       "Subtract the left secant slope from the right and divide by the step. The two estimates are for powers two and six. Both centre values are zero.",
       "## 3　模型 · Model")
    code('model','''def bend(h, power):
    return (error(h,power) - 2*error(0,power) + error(-h,power))/h**2
print(bend(step, 2), bend(step, 6))''')
    md("proof", "對稱使分子等於右端誤差的兩倍。除以步幅平方，分別得到 2 和 2 倍步幅四次方。",
       "By symmetry the numerator is twice the right error. Dividing by the squared step gives 2 and twice the fourth power of the step.",
       "## 4　簡證 · Justify")
    code('check','''assert bend(step, 2) == 2
assert bend(step, 6) == 2*step**4
print(error(step, 6)/error(step, 2))''')
    md("plot", "在中心附近，虛線較平。留意兩個採樣標記之間的距離，用數字核對極細的誤差。",
       "Near the centre the dashed curve is flatter. Watch the separation of the two sample markers. Use the numbers to check tiny errors.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
x = [j/100 for j in range(-100,101)]
ax.plot(x, [v**2 for v in x], color=ink, label="Square")
ax.plot(x, [v**6 for v in x], "--", color=accent, label="Sixth power")
ax.scatter([-step,step], [step**2]*2, color="#30313C", zorder=4)
ax.set(xlabel="Offset", ylabel="Error score")
ax.legend(frameon=False, loc="upper center")
plt.show()
plt.close(fig)''')
    md("exercise", "回到利潤題。不要只在一個步幅測試，用代數證明某個區間內的符號。",
       "Return to profit. Test several step sizes, then establish a sign over an interval algebraically.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def classify_offset(h, parameter):
    pass''')
    fit_report(md, code, "G5-15.3-P-02", "15.3", "交一份數表及鄰域論證，分開必要和充分條件。",
               "Include a table and a neighbourhood argument distinguishing necessity from sufficiency.")


def printblock(md, code):
    md("intro", "模擬年刊預訂，印 x 本可得淨收入 18x − x² 點。目前有 7 本，供應商要求一次加印一整包。",
       "A yearbook simulation returns 18x − x² credits from x copies. There are 7 copies already. A supplier can add only a whole pack.")
    md("hook", "起點的圖線向上，接受每種包裝都能增收嗎？",
       "If the curve rises at the start, is every pack profitable?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 lot 設為 1、3 或 6。用 **2 表示平方。輸入格列出前後本數和收入。",
       "Set lot to 1, 3 or 6. The notation **2 means square. The input cell lists quantities and revenues before and after.",
       "## 2　探索 · Explore")
    code('inputs','''lot = 1
if lot not in (1, 3, 6):
    raise ValueError("請試以下數值。Try 1, 3, 6.")
def net(x):
    return 18*x-x**2
start = 7
end = start + lot
print(start, end, net(start), net(end))''')
    md("theory", "用總收入差除以包裝本數，和起點斜率比較。最後一欄是按起點斜率估計的整包增量。",
       "Divide the total change by pack size. Compare with the starting slope. The final entry estimates the change for a whole pack using that slope.",
       "## 3　模型 · Model")
    code('model','''gain = net(end)-net(start)
slope = 18-2*start
print(gain, gain/lot, slope*lot)''')
    md("proof", "把 7 + lot 代入二次式並展開。真實增量比線性估計少了 lot 的平方。",
       "Expand the quadratic at 7 + lot. The actual gain falls short of the linear estimate by the squared pack size.",
       "## 4　簡證 · Justify")
    code('check','''assert slope*lot-gain == lot**2
print(lot**2)''')
    md("plot", "在虛線右端的同一本數，比較方點與實線上的深色圓點。哪次加印會令總收入減少？",
       "At the same copy count, compare the last dashed-line square with the dark dot on the solid curve. Which pack reduces total revenue?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
xs = [6+j/20 for j in range(151)]
ax.plot(xs, [net(x) for x in xs], color=ink, label="Net revenue")
ax.plot([start,end], [net(start), net(start)+slope*lot], "--s", color=accent, label="Starting slope")
ax.scatter([start,end],[net(start),net(end)],color="#2C3038",zorder=4)
ax.set(xlabel="Copies", ylabel="Credits", ylim=(56,106))
ax.legend(loc="upper left", frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "對獨立訂單建立另一個統一價格函數。計算差分再分開新舊批次。",
       "Build a different uniform price function for the order. Calculate a finite difference and separate new and earlier batches.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def extra_revenue(quantity, price):
    pass''')
    fit_report(md, code, "G5-15.3-P-04", "15.3", "列出整批與局部斜率的差異和決策。",
               "Compare a full batch with the local slope and state a decision.")


def stallfee(md, code):
    md("intro", "自編活動模擬。可租用連續的攤位面積。從原均衡少租 x 平方米，買方每平方米願多付 steep × x，賣方每平方米願少收 2x。清潔費為每平方米 8 點。",
       "In a simulated fair, area is divisible. Renting x fewer square metres raises willingness to pay by steep × x and lowers the required receipt by 2x per square metre. The cleanup charge is 8 credits per square metre.")
    md("hook", "若買方的願付價格對面積更敏感，賣方需負擔更多還是更少？",
       "If willingness to pay changes faster with area, will sellers bear more or less?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "依次試 steep 為 1、2、6，輸出費用及斜率總和。假設減少的面積不超過可租面積。",
       "Try steep equal to 1, 2 and 6. Print the charge and sum of slopes. Assume enough area is available.",
       "## 2　探索 · Explore")
    code('inputs','''steep = 1
if steep not in (1, 2, 6):
    raise ValueError("請試以下數值。Try 1, 2, 6.")
charge = 8
supply = 2
print(charge, supply+steep)''')
    md("theory", "面積每減一單位，兩個價格的距離就增大一個斜率總和。用除法找縮減量，輸出買賣雙方的每單位負擔。",
       "Each unit removed opens the price gap by the sum of slopes. Divide to get the reduction. Then read buyer and seller charges per unit.",
       "## 3　模型 · Model")
    code('model','''cut = charge/(steep+supply)
buyer = cut*steep
seller = cut*supply
print(cut, buyer, seller)''')
    md("proof", "abs 取差值的大小。重新相加應收回清潔費，再看買方比例。",
       "The function abs measures discrepancy. The parts should add to the cleanup fee. Read the buyer fraction.",
       "## 4　簡證 · Justify")
    code('check','''assert abs(buyer + seller - charge) < 1e-9
print(buyer/charge)''')
    md("plot", "兩段色塊合共等高。比較買方下段的高度，指出由誰過帳與由誰負擔有何差別。",
       "Stacks have the same total height. Compare the lower buyer segment. Distinguish who transfers payment from who bears it.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
slopes = [1,2,6]
paid = [charge*v/(v+supply) for v in slopes]
ax.bar(range(3), paid, color=ink, label="Buyer")
ax.bar(range(3), [charge-u for u in paid], bottom=paid, color=accent, hatch="//", label="Seller")
ax.plot(slopes.index(steep), buyer, "o", color="#202633")
ax.set(xticks=range(3), xticklabels=slopes, xlabel="Inverse demand slope magnitude", ylabel="Credits per square metre", ylim=(0,11))
ax.legend(frameon=False, loc="upper center", ncol=2)
plt.show()
plt.close(fig)''')
    md("exercise", "在市集題的價格坐標上標出兩個端點，將斜率推至極端，先核對是否仍有正交易量。",
       "Mark the price endpoints for the market exercise. Explore extreme slopes while checking for positive volume.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def fee_split(b, c, charge):
    pass''')
    fit_report(md, code, "G5-15.4-P-01", "15.4", "交一張分擔圖和一項總和檢查。",
               "Submit one incidence diagram and one sum check.")


def tripfloor(md, code):
    md("intro", "自編校園巴士訂座模擬。票價由 1 點增至 3 點，訂座由 28 減至 20。另有一筆票價 6 點、訂座 11 個的紀錄，先留起。",
       "In a simulated shuttle service, raising price from 1 to 3 credits reduces bookings from 28 to 20. Reserve an observation of 11 bookings at 6 credits.")
    md("hook", "設下限可否同時改善預測和符合所有觀察？",
       "Can a floor improve forecasts while respecting every observation?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "設定 limit 為 0、12、18 個座位。計算校準斜率。先不要把留出的紀錄放進估計。",
       "Set limit to 0, 12 and 18 seats. Compute the calibration slope without using the holdout.",
       "## 2　探索 · Explore")
    code('inputs','''limit = 0
if limit not in (0, 12, 18):
    raise ValueError("請試以下數值。Try 0, 12, 18.")
rate = (20-28)/(3-1)
print(rate, limit)''')
    md("theory", "沿直線預測，再以 max 取預測與下限之間較大的一個。最後檢查留出價格。",
       "Predict on the line and use max to select the larger of the forecast and the floor. Only then check the reserved price.",
       "## 3　模型 · Model")
    code('model','''def baseline(price):
    return 28 + rate*(price-1)
raw = baseline(6)
forecast = max(raw, limit)
print(raw, forecast)''')
    md("proof", "留出誤差比較數字距離，硬下限檢查實測值是否允許。最後輸出 1 代表實測沒有違反下限。",
       "Forecast error measures distance. A hard floor tests whether the outcome was allowed. A final 1 means the observation respects the floor.",
       "## 4　簡證 · Justify")
    code('check','''actual = 11
assert all(max(baseline(x),limit) == y for x,y in [(1,28),(3,20)])
print(abs(forecast-actual), int(actual>=limit))''')
    md("plot", "圓點是校準資料，方點是留出資料。比較兩條線由何處開始分開。",
       "Circles mark calibration and a square marks the holdout. Compare where the lines diverge.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
prices = [1+i/10 for i in range(61)]
ax.plot(prices,[baseline(p) for p in prices],color=ink,label="Line")
ax.plot(prices,[max(limit,baseline(p)) for p in prices],"--",color=accent,label="With floor")
ax.axhline(limit, ls=":", color="#575757")
ax.scatter([1,3],[28,20],color=ink,label="Calibration")
ax.scatter([6],[actual],marker="s",color="#282E35",label="Test")
ax.set(xlabel="Fare (credits)", ylabel="Bookings", ylim=(-2,39))
ax.legend(loc="upper right", frameon=False, ncol=2)
plt.show()
plt.close(fig)''')
    md("exercise", "為車隊另設基準與替代模型，指出保留哪一段作獨立檢查。",
       "Build baseline and alternative models for the fleet and specify what to reserve for testing.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def check_reserved(records, prediction):
    pass''')
    fit_report(md, code, "G5-15.4-P-02", "15.4", "交代最小誤差與硬限制分別支持哪些結論。",
               "State what the error and hard constraint each support.")


def cooldial(md, code):
    md("intro", "模擬展板亮度目標為 60 格，初值 20 格。控制器每次加上「目標減實際」乘一個增益。",
       "A simulated sign aims for brightness 60 and starts at 20. Each adjustment adds the gain times the gap from the current reading to the target.")
    md("hook", "調整幅度愈大，越快穩定嗎？",
       "Does a larger correction always settle sooner?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "把 gain 設為 0.5、1.5、2。先手算第一步，用 Shift + Enter 比較。",
       "Try gain equal to 0.5, 1.5 and 2. Compute the first step on paper and compare with Shift + Enter.",
       "## 2　探索 · Explore")
    code('inputs','''gain = 0.5
if gain not in (0.5, 1.5, 2):
    raise ValueError("請試以下數值。Try 0.5, 1.5, 2.")
target = 60
initial = 20
print(initial + gain*(target-initial))''')
    md("theory", "for 迴圈重複調節。path[-1] 是末項，append 在列表後加一項。讀第一次、第二次及第八次的亮度。",
       "The for loop repeats the correction. The expression path[-1] takes the last value. The append method adds a value. Read the first, second and eighth levels.",
       "## 3　模型 · Model")
    code('model','''path = [initial]
for k in range(8):
    value = path[-1]
    path.append(value + gain*(target-value))
print(path[1], path[2], path[-1])''')
    md("proof", "將前後的亮度都減去目標，下一次偏差等於本次乘以 1 − gain。程式逐步比較。",
       "Subtract the target from both levels. Each new deviation is the old one multiplied by 1 − gain. Test every step.",
       "## 4　簡證 · Justify")
    code('check','''ratio = 1-gain
for i in range(9):
    assert path[i]-target == (initial-target)*ratio**i
print(ratio, abs(path[-1]-target))''')
    md("plot", "看折線是否跨過虛線，以及跨過後的距離有否減小。",
       "Watch crossings of the dashed target and check whether distances shrink.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(range(9), path, "o-", color=ink, label="Reading")
ax.axhline(target, ls="--", color=accent, label="Target")
ax.set(xlabel="Adjustment", ylabel="Brightness", ylim=(0,125))
ax.legend(frameon=False, ncol=2, loc="upper center")
plt.show()
plt.close(fig)''')
    md("exercise", "回到售價題。先由供需式寫出偏差的更新規則，再以不同步幅檢查。",
       "Return to posted prices. Derive the gap update from the demand and supply functions and test different gains.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def price_path(price, gain, rounds):
    pass''')
    fit_report(md, code, "G5-15.4-P-03", "15.4", "比較兩條路徑與各自的收斂條件。",
               "Compare two paths and their convergence conditions.")


def cliphold(md, code):
    md("intro", "校園電台有六段錄音，完成時間以分鐘計。第 unlock 分鐘解禁，已完成的片段同時上架，其後完成的即時上架。這是自編時間表，兩段可以同時完成。",
       "A school radio station has six clips. At minute unlock it publishes all ready clips together. Later clips go live immediately. Completion times in this fictional schedule may coincide.")
    md("hook", "把即時上架的片段也算進去，平均等候時間會改變嗎？",
       "What happens to the mean wait if we include clips that go live immediately?",
       "## 1　先預測 · Predict")
    code("prediction",'''my_prediction = ""''')
    md("explore", "按 Shift + Enter 逐格執行。把 unlock 依次改成 2、4、6，每次由該格向下重跑。清單內兩個 3 代表兩段錄音。max 取完成和解禁兩個時間中較遲的一個。",
       "Run cells with Shift + Enter. Try 2, 4 and 6 for unlock and rerun from that cell each time. Two entries of 3 represent distinct clips. The function max picks the later of completion and release.",
       "## 2　探索 · Explore")
    code("inputs",'''unlock = 2
if unlock not in (2, 4, 6):
    raise ValueError("請試以下數值。Try 2, 4, 6.")
ready = [0, 1, 3, 3, 6, 7]
live = [max(t, unlock) for t in ready]
print(unlock, len(ready), *live)''')
    md("theory", "zip 把每段的完成和上架時間配對。只把等候大於零的紀錄放入 delayed。輸出依次是等過的段數、全體平均和等過者的平均分鐘。若沒人等，最後一項用 None。",
       "Use zip to pair completion and publication. Keep positive waits in delayed. Print the number delayed, mean minutes for all clips and mean minutes for delayed clips. None means no clip waited.",
       "## 3　模型 · Model")
    code("model",'''waits = [end - start for start, end in zip(ready, live)]
delayed = [w for w in waits if w > 0]
all_mean = sum(waits) / len(waits)
if delayed:
    delayed_mean = sum(delayed) / len(delayed)
else:
    delayed_mean = None
print(len(delayed), round(all_mean, 6), delayed_mean)''')
    md("proof", "在整分鐘 t，已完成而未上架的片段各多等一分鐘。數一數每分鐘有幾段，總和應等於逐段相加的等候分鐘。assert 會在兩邊不同時停下來。",
       "At whole minute t each ready but unpublished clip waits through the next minute. Summing these counts must give the same clip-minutes as adding the individual waits. An assert check stops on a mismatch.",
       "## 4　簡證 · Justify")
    code("check",'''minutes = list(range(9))
backlog = []
for t in minutes:
    count = sum(start <= t < end for start, end in zip(ready, live))
    backlog.append(count)
assert backlog[-1] == 0
assert sum(backlog) == sum(waits)
print(sum(backlog), max(backlog))''')
    md("plot", "階梯線由每個整分鐘向右延伸，虛線表示解禁。數一數陰影佔多少個一段乘一分鐘的小格。在哪個設定下，第三分鐘剛完成的兩段要等？",
       "The steps extend right from each whole minute. The dashed line marks release. Count the shaded one-clip by one-minute squares. When do both clips completed at minute three have to wait?",
       "## 5　讀圖 · Read the plot")
    code("plot-work",'''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.step(minutes, backlog, where="post", color=ink, lw=2, label="Unpublished")
ax.fill_between(minutes, backlog, step="post", color=ink, alpha=0.16)
ax.axvline(unlock, ymin=0.027, ymax=0.85, color=accent, ls="--", lw=2, label="Release")
ax.set(xlabel="Minute", ylabel="Ready clips still waiting", xlim=(-0.1, 8), ylim=(-0.15, 5.4))
ax.set_xticks(minutes)
ax.set_yticks(range(5))
ax.grid(alpha=0.17)
ax.legend(frameon=False, ncol=2, loc="upper right")
plt.show()
plt.close(fig)''')
    md("exercise", "回到圖書分流題，分別替兩個方向定義觀測時點及等候者。先手算一小段紀錄，再用程式核對。",
       "For the book sorter define the sampling instant and who counts as waiting in each direction. Work through a short log by hand before checking it in code.",
       "## 6　獨立練習 · Apply")
    code("trial-work",'''def describe_sorter(log, direction):
    pass''')
    fit_report(md, code, "G5-B.1-P-01", "B.1", "寫清楚平均數的分母。用一段有即時通過紀錄的例子，檢查你的定義。",
               "Name the denominator of each mean. Test your definitions on a log that includes immediate passage.")


def cueclock(md, code):
    md("intro", "三次獨立綵排都從第 0 秒開始。燈具準備好並收到舞台指令後即可亮燈。試比較即時觸發和每隔 poll 秒檢查一次的控制器。資料均為模擬。",
       "Three independent rehearsals each start at second zero. A light can turn on once the lamp is ready and the stage cue has arrived. Compare immediate triggering with a controller that checks every poll seconds using fictional times.")
    md("hook", "燈具就緒和舞台指令若同時發生，定時檢查的控制器一定能立刻亮燈嗎？",
       "If setup and cue finish together, must a controller that checks periodically switch on at once?",
       "## 1　先預測 · Predict")
    code("prediction",'''my_prediction = ""''')
    md("explore", "按 Shift + Enter 向下執行。把 poll 改為 2、4、5，各重跑一次。兩個清單的相同位置屬於同一次綵排。先圈出每對時間中較遲的一個。",
       "Run from the top with Shift + Enter. Rerun with poll set to 2, 4 and 5. Matching positions in the two lists belong to one rehearsal. Circle the later time in each pair.",
       "## 2　探索 · Explore")
    code("inputs",'''poll = 2
if poll not in (2, 4, 5):
    raise ValueError("請試以下數值。Try 2, 4, 5.")
ready = [3, 4, 11]
cue = [1, 6, 11]
earliest = [max(a, b) for a, b in zip(ready, cue)]
assert poll > 0
print(poll, *earliest)''')
    md("theory", "每次從第 0 秒開始檢查。while 會在條件成立時重複加上檢查間隔。剛好在檢查時刻收到的訊號先處理，所以相等時毋須再等。輸出三個亮燈時刻及總延誤秒數。",
       "Check from time zero. The while loop advances by one interval while the check is too early. Process signals at a check time before testing, so equality counts. Print three switch times and the total delay in seconds.",
       "## 3　模型 · Model")
    code("model",'''switched = []
for start in earliest:
    tick = 0
    while tick < start:
        tick += poll
    switched.append(tick)
delays = [b - a for a, b in zip(earliest, switched)]
print(*switched, sum(delays))''')
    md("proof", "每次選出的時刻都應落在檢查格點上，符號 % 求除法的餘數。向前退一格必定太早，故每次延誤都小於一個完整間隔。輸出逐次延誤。",
       "Every selected time should land on the check grid. The % operator gives the remainder. The preceding check is too early, so each delay is less than a full interval. Print the three delays.",
       "## 4　簡證 · Justify")
    code("check",'''for start, tick in zip(earliest, switched):
    assert tick % poll == 0
    assert tick - poll < start <= tick
print(*delays)''')
    md("plot", "每行是一次綵排。實心圓是最早可亮燈的時刻，空心方框是定時檢查後的亮燈時刻。比較 B 行的兩個標記，何時剛好重合？",
       "Each row is one rehearsal. The dot marks the earliest possible start and the open square marks the polling result. When do the two markers in row B coincide?",
       "## 5　讀圖 · Read the plot")
    code("plot-work",'''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
rows = [2, 1, 0]
for tick in range(0, 17, poll):
    ax.axvline(tick, ymax=0.81, color="0.85", lw=1, zorder=0)
ax.hlines(rows, earliest, switched, color="0.4", lw=2)
ax.scatter(earliest, rows, color=ink, s=36, zorder=3, label="Immediate")
ax.scatter(switched, rows, marker="s", s=130, facecolors="none", edgecolors=accent, lw=2, zorder=4, label="Periodic")
ax.set_yticks(rows, ["A", "B", "C"])
ax.set_xticks(range(0, 17, 2))
ax.set(xlabel="Seconds from rehearsal start", ylabel="Rehearsal", xlim=(-0.5, 16.5), ylim=(-0.5, 2.8))
ax.legend(frameon=False, ncol=2, loc="upper center")
plt.show()
plt.close(fig)''')
    md("exercise", "回到美術物資車的題目，畫出一段事件時間線。若兩車同時回來，先寫下處理次序，再標明此刻已到場的物資。",
       "For the art supply carts draw a short event timeline. When both return together, specify a tie rule and mark only supplies already present.",
       "## 6　獨立練習 · Apply")
    code("trial-work",'''def next_depot_event(clock, pending_events):
    pass''')
    fit_report(md, code, "G5-B.1-P-02", "B.1", "交出一條事件時間線，標明同時事件的次序及下一個尚未發生的事件。",
               "Submit a timeline showing the tie rule and the next event that has yet to happen.")


def raindelay(md, code):
    md("intro", "雨量記錄器把八則訊息送到顯示板。這組延遲秒數是自編資料。假設未來每則訊息獨立抽取其中一列，傳送時間不超過 deadline 秒便算準時。",
       "A rain gauge sends eight reports to a display. These transmission delays in seconds are fictional. Model each future delay as an independent draw from those rows. A delay of at most deadline seconds is on time.")
    md("hook", "把期限由一秒放寬至兩秒，準時比例會剛好翻倍嗎？",
       "Will extending the deadline from one to two seconds exactly double the on-time proportion?",
       "## 1　先預測 · Predict")
    code("prediction",'''my_prediction = ""''')
    md("explore", "用 Shift + Enter 逐格執行。把 deadline 依次改成 1、2、4，再向下重跑。先數不超過期限的紀錄，再除以總數。這個比值就是經驗累積分布在該期限的值。",
       "Run cells with Shift + Enter. Try 1, 2 and 4 for deadline and rerun below. Count delays at or below the deadline and divide by the record count. This evaluates the empirical cumulative distribution at that deadline.",
       "## 2　探索 · Explore")
    code("inputs",'''deadline = 1
if deadline not in (1, 2, 4):
    raise ValueError("請試以下數值。Try 1, 2, 4.")
from random import Random
delays = [1, 2, 2, 2, 4, 4, 5, 8]
on_time = sum(t <= deadline for t in delays)
target = on_time / len(delays)
print(deadline, on_time, target)''')
    md("theory", "Random(271) 固定亂數起點，方便比較。random() 產生 0 至 1 之間、可取 0 但不取 1 的數。乘以清單長度再用 int 去掉小數，選出一列。重複六輪，每輪抽十次，列可重複抽中。",
       "Random(271) fixes the starting seed for comparison. The method random() gives a number from 0 inclusive to 1 exclusive. Multiply by list length and use int to drop the fraction for a row index. Draw ten times with replacement in each of six runs.",
       "## 3　模型 · Model")
    code("model",'''rng = Random(271)
hits = []
samples = []
for run in range(6):
    total = 0
    for draw in range(10):
        index = int(rng.random() * len(delays))
        delay = delays[index]
        samples.append(delay)
        if delay <= deadline:
            total += 1
    hits.append(total)
print(*hits)''')
    md("proof", "八個位置各佔等長區間。延遲兩秒出現三次，所以抽到的機會是 3/8。把六輪準時則數相加，再與逐則重數的結果核對。輸出總準時數、模擬比例與資料比例之差。",
       "Each position covers an equal interval. Three entries of two seconds give probability 3/8. Add the six on-time counts and recount individual draws to check. Print total hits, simulated proportion and its difference from the data proportion.",
       "## 4　簡證 · Justify")
    code("check",'''late = [t for t in samples if t > deadline]
assert sum(hits) + len(late) == len(samples) == 60
estimate = sum(hits) / len(samples)
print(sum(hits), round(estimate, 6), round(estimate - target, 6))''')
    md("plot", "每條柱是十則訊息中準時的比例，虛線是八列資料給出的模型值。同一組抽樣只改期限，有哪些輪次的柱高不變？",
       "Each bar gives the fraction on time out of ten reports. The dashed line is the model value from the eight rows. With the draws held fixed, which bars stay unchanged as the deadline changes?",
       "## 5　讀圖 · Read the plot")
    code("plot-work",'''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
runs = list(range(1, 7))
rates = [total / 10 for total in hits]
ax.bar(runs, rates, color=ink, width=0.58, label="Simulated")
ax.axhline(target, color="white", lw=4)
ax.axhline(target, color=accent, lw=2.5, ls="--", label="Empirical model")
ax.set_xticks(runs)
ax.set_yticks([0, 0.25, 0.5, 0.75, 1])
ax.set(xlabel="Run (10 reports each)", ylabel="Fraction on time", ylim=(0, 1.1))
ax.set_axisbelow(True)
ax.grid(axis="y", alpha=0.18)
ax.legend(frameon=False, ncol=2, loc="upper center")
plt.show()
plt.close(fig)''')
    md("exercise", "回到博物館升降機專題。分開標記實察和合成紀錄，說明哪些欄位一起抽取，哪些分開抽取。為每次模擬留一行紀錄。",
       "For the museum lift project label observations and synthetic records separately. Explain which columns you sample together or separately. Keep one row per run.",
       "## 6　獨立練習 · Apply")
    code("trial-work",'''def simulate_museum(records, seed, sampling_rule):
    pass''')
    fit_report(md, code, "G5-B.1-J-01", "B.1", "附上每輪的亂數設定及資料來源，並用一個重複值解釋抽樣權重。",
               "Report each run’s seed and data source. Use a repeated value to explain its sampling weight.")


def sunwindow(md, code):
    md("intro", "攝影隊每晚只能拍一張。現在拍得 71 分，等到日落則晴天得 92 分，陰天得 36 分。虛構紀錄中，預報晴、陰各有八晚，每組各有 matched 晚預報正確。按快門前只知道預報。",
       "A photo team can take one shot per evening. Shooting now scores 71. Waiting for sunset scores 92 if clear and 36 if cloudy. The fictional log has eight clear forecasts and eight cloudy forecasts. In each group matched forecasts are correct. Only the forecast is available at decision time.")
    md("hook", "兩份紀錄都是八晚晴、八晚陰。單憑這些總數，可以判斷是否值得按預報選拍攝時間嗎？",
       "Two logs both have eight clear evenings and eight cloudy ones. Can these totals tell us whether to time the shot using the forecast?",
       "## 1　先預測 · Predict")
    code("prediction",'''my_prediction = ""''')
    md("explore", "逐格按 Shift + Enter，把 matched 改為 4、5、7，每次由輸入格向下重跑。中括號包住清單，乘整數可重複項目。先按預報分組，再讀出每組實際放晴的晚數。",
       "Run cells with Shift + Enter. Try 4, 5 and 7 for matched and rerun below the input each time. Multiplying a list by an integer repeats its entries. Group nights by forecast and read the actual clear count in each group.",
       "## 2　探索 · Explore")
    code("inputs",'''matched = 4
if matched not in (4, 5, 7):
    raise ValueError("請試以下數值。Try 4, 5, 7.")
assert type(matched) is int and 0 <= matched <= 8
now, bright, dim = 71, 92, 36
clear_call = [bright] * matched + [dim] * (8 - matched)
cloud_call = [dim] * matched + [bright] * (8 - matched)
print(matched, clear_call.count(bright), cloud_call.count(bright))''')
    md("theory", "先固定規則。預報晴才等，預報陰便現在拍。用 sum 加總，再用 len 取得晚數求平均。比較一律現在拍、一律等和依預報拍的平均分。最後一項是依預報相對現在拍的增益。同分選現在拍。",
       "Fix a rule before scoring. Wait on a clear forecast and shoot now on a cloudy one. Use sum for totals and len for the number of nights. Compare the means for always shooting now, always waiting and following the forecast. The last number is the gain over shooting now. Prefer now on a tie.",
       "## 3　模型 · Model")
    code("model",'''def mean(values):
    return sum(values) / len(values)

sunset = clear_call + cloud_call
guided = clear_call + [now] * len(cloud_call)
gain = mean(guided) - now
choice = "forecast" if gain > 0 else "now"
print(now, mean(sunset), mean(guided), gain)''')
    md("proof", "只有預報晴的八晚會改變決策。猜對一晚多得 21 分，猜錯一晚少得 35 分。把兩項合計，再除以全部 16 晚才得平均增益。若事後才挑較高分，可得到一個上界。輸出總增益、事後平均上界和事前建議。",
       "Only the eight clear forecasts change the action. A correct one gains 21 points and a wrong one loses 35. For the mean gain divide this total by all 16 nights. Picking the higher score after seeing the sky gives an upper bound. Print total gain, mean hindsight bound and the advance recommendation.",
       "## 4　簡證 · Justify")
    code("check",'''assert len(sunset) == 16 and sunset.count(bright) == 8
net = (bright - now)*matched - (now - dim)*(8 - matched)
assert gain * len(sunset) == net
bound = mean([max(now, score) for score in sunset])
assert max(now, mean(guided), mean(sunset)) <= bound
print(net, bound, choice)''')
    md("plot", "橫軸是每組八晚中預報準確的晚數。圓點表示各種假設下的平均增益，方框圈出本次試驗。找出增益為零的位置，再問至少多猜對幾晚才值得改用預報。",
       "The horizontal axis counts correct forecasts per group of eight. Dots show the mean gain at each possible count. The square marks this run. Find the zero gain, then ask how many more correct forecasts per group would justify switching.",
       "## 5　讀圖 · Read the plot")
    code("plot-work",'''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
correct = list(range(9))
changes = [((bright-now)*k - (now-dim)*(8-k)) / 16 for k in correct]
ax.axhline(0, color="0.32", ls="--", lw=1.2)
ax.scatter(correct, changes, color=ink, s=32, label="Forecast gain")
ax.scatter([matched], [gain], marker="s", s=146, facecolors="none", edgecolors=accent, lw=2, label="This run")
ax.set_xticks(correct)
ax.set(xlabel="Correct forecasts per group of eight", ylabel="Mean gain (points per night)", xlim=(-0.4,8.4), ylim=(-20,18))
ax.legend(frameon=False, ncol=2, loc="upper center", fontsize=9)
plt.show()
plt.close(fig)''')
    md("exercise", "回到徽章機題。列出決策前能讀到的資料和事後才知道的資料。找一對總量相同的狀態，檢查所選記錄器能否分辨兩者。",
       "Return to the badge press. Separate information available at the decision from information learned afterwards. Find two states with the same total and test whether your chosen logger can tell them apart.",
       "## 6　獨立練習 · Apply")
    code("trial-work",'''def choose_shipment(round_number, observed_state):
    pass''')
    fit_report(md, code, "G5-A-MCM-1985-01", "A", "說明你選用哪種記錄方式。用一對狀態支持選擇，再比較固定規則在兩種假設下的表現。",
               "Justify your logging choice with a pair of states. Compare the same decision rule under two assumptions.")


def standcart(md, code):
    md("intro", "兩個樂團同時綵排，每人需要一個譜架。每次開始時甲室有 28 個，乙室有 9 個。先為五次綵排選定同一款車，每次點名後只可從甲往乙走一趟。小車免費載 3 個，大車每次租金 16 點，可載 9 個。走廊每趟另限 passage 個。每缺一個罰 5 點。人數表是模擬資料。",
       "Two ensembles rehearse simultaneously. Each player needs one music stand. A starts each rehearsal with 28 and B with 9. Choose one trolley type for five rehearsals. Make at most one trip from A to B after each roll call. The free trolley carries 3. A larger one costs 16 points per rehearsal and carries 9. The corridor limits each trip to passage stands. Each shortage costs 5 points. Attendance is synthetic.")
    md("hook", "一邊尚有空置譜架，另一邊有人缺譜架。租大車能否省下足夠的缺架罰分來抵銷租金？",
       "One room has spare stands while the other has a shortage. Can the larger trolley save enough penalty points to cover its hire?",
       "## 1　先預測 · Predict")
    code("prediction",'''my_prediction = ""''')
    md("explore", "用 Shift + Enter 執行。把 passage 先後改成 4、7、10，保留相同的點名表。每一對數字依次是甲、乙室人數。min 取兩個上限中較小的一個。先記兩車各自最多可搬多少。",
       "Run with Shift + Enter. Set passage to 4, 7 and 10 while keeping the attendance list unchanged. Each pair gives attendance in A then B. Use min for the smaller of two limits. Read each trolley’s effective capacity first.",
       "## 2　探索 · Explore")
    code("inputs",'''passage = 4
if passage not in (4, 7, 10):
    raise ValueError("請試以下數值。Try 4, 7, 10.")
attendance = [(20,16), (17,20), (24,14), (17,22), (22,16)]
assert type(passage) is int and passage >= 0
small = min(3, passage)
large = min(9, passage)
print(passage, small, large)''')
    md("theory", "點名後才決定當次搬多少。先滿足甲室，只把乙室需要的餘架搬過去。for a, b 逐對取出人數，append 記下每次短缺。輸出兩車的五次總缺架數、總成本及建議。同成本選小車。",
       "Choose the load after each roll call. Cover A first and move only spares needed in B. The loop for a, b unpacks attendance pairs. Use append to record each shortage. Print the two shortage totals, the two total costs and the recommendation. Prefer the small trolley on a tie.",
       "## 3　模型 · Model")
    code("model",'''def replay(capacity):
    missing, idle = [], []
    for a, b in attendance:
        assert 0 <= a <= 28 and b >= 9
        moved = min(28-a, b-9, capacity)
        missing.append(b-9-moved)
        idle.append(28-a-moved)
    return missing, idle

base, rest = replay(small)
short, spare = replay(large)
rent = 16 * len(attendance)
small_cost = 5 * sum(base)
large_cost = 5 * sum(short) + rent
choice = "large" if large_cost < small_cost else "small"
print(sum(base), sum(short), small_cost, large_cost, choice)''')
    md("proof", "未用譜架是剩餘供應，缺架人數是剩餘需求。兩者之差應等於 37 減當次總人數。再把節省的罰分與五次總租金比較。輸出大車每次的缺架和閒置數，再列節省的罰分與租金。",
       "Unused stands are spare supply and shortages are unmet demand. Their difference must equal 37 minus total attendance. Compare the penalties saved with five hire fees. Print large-trolley shortages and idle stands by rehearsal, followed by penalties saved and rent.",
       "## 4　簡證 · Justify")
    code("check",'''for (a,b), gap, unused in zip(attendance, short, spare):
    assert min(gap, unused) >= 0
    assert unused - gap == 37 - (a+b)
    if gap > 0 and unused > 0:
        assert 28-a-unused == large
saved = 5 * (sum(base) - sum(short))
assert saved - rent == small_cost - large_cost
print(*short)
print(*spare)
print(saved, rent)''')
    md("plot", "每組柱比較大車方案中，乙室缺架與甲室閒置。看第 4 次，再看第 3 次。哪一次放寬走廊限制可能有幫助？哪一次已沒有餘架可搬？",
       "Each bar pair shows B’s shortage and A’s idle stands with the larger trolley. Compare rehearsals 4 and 3. When could relaxing the corridor limit help? When has A already run out of spares?",
       "## 5　讀圖 · Read the plot")
    code("plot-work",'''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
days = list(range(1, len(attendance)+1))
ax.bar([d-0.19 for d in days], short, width=0.36, color=ink, label="Missing in B")
ax.bar([d+0.19 for d in days], spare, width=0.36, color=accent, label="Idle in A", hatch="//", edgecolor="0.3", linewidth=0.6)
ax.set_xticks(days)
ax.set(xlabel="Rehearsal", ylabel="Stands with the large trolley", ylim=(0,12))
ax.set_axisbelow(True)
ax.grid(axis="y", alpha=0.18)
ax.legend(frameon=False, ncol=2, loc="upper center", fontsize=9)
plt.show()
plt.close(fig)''')
    md("exercise", "回到印刷紙專題。請一人核對現金，一人追蹤實物，一人檢查決策時可見的資料。交換角色後，用同一路徑重算，再只改一項假設。",
       "For the printing paper project assign one teammate to cash, one to physical stock and one to information available at each decision. Swap roles and replay the same path before changing a single assumption.",
       "## 6　獨立練習 · Apply")
    code("trial-work",'''def evaluate_paper_plan(plan, arrivals, rules):
    pass''')
    fit_report(md, code, "G5-A-MCM-1985-02", "A", "交一張同時列明支出及實物流向的表。列出一項改變建議的假設，若建議不變則交代測試範圍。",
               "Submit a table tracking both spending and stock movements. Identify an assumption that changes your advice or state the tested range if the advice holds.")


def lamprelay(md, code):
    md("intro", "舞台動畫有兩盞模擬燈。左燈基礎亮度 2 格，右燈 4 格。左燈會加上右燈亮度的指定百分比，右燈會加上左燈亮度的四分之一。亮度格數可有小數，規則只用於這個動畫。",
       "In a stage simulation the left lamp starts with 2 brightness units and the right with 4. The left adds a chosen percentage of the right lamp’s brightness. The right adds a quarter of the left lamp’s brightness. Fractional units are allowed. This rule is specific to the animation.")
    md("hook", "只調高左燈接收的百分比，右燈的平衡亮度也會增加嗎？",
       "If only the percentage received by the left lamp rises, will the right lamp’s equilibrium brightness rise too?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "用 Shift + Enter 逐格執行。依次把 percent 改為 20、50、80，再往下重跑。用 / 除以 100，把百分數轉成比例。第二個輸出數字是假設右燈暫時保持 4 格時的左燈亮度。",
       "Run with Shift + Enter. Set percent to 20, 50 and 80 in turn and rerun the cells below. Division by 100 converts each percentage to a fraction. The second output is the left brightness if the right were held at 4.",
       "## 2　探索 · Explore")
    code('inputs','''percent = 20
if percent not in (20, 50, 80):
    raise ValueError("請試以下數值。Try 20, 50, 80.")
r = percent / 100
first = 2 + 4*r
print(r, first)''')
    md("theory", "用 x、y 表示左、右亮度，比例為 r。把 y = 4 + x/4 代入 x = 2 + r y，整理成 (1 − r/4)x = 2 + 4r。星號 * 表示乘法，括號把整個分母放在一起。",
       "Write x and y for left and right brightness, with fraction r. Substitute y = 4 + x/4 into x = 2 + r y to obtain (1 − r/4)x = 2 + 4r. Use * to multiply and parentheses to group the full denominator.",
       "## 3　模型 · Model")
    code('model','''x = first / (1 - r/4)
y = 4 + x/4
print(x, y)''')
    md("proof", "比例愈大，正分子增加，正分母減少，故左燈更亮。右燈取左燈的一部分，也會變亮。用 abs 求兩個代入誤差的大小，再由 max 找較大值。",
       "A larger fraction increases the positive numerator and decreases the positive denominator. The left lamp brightens and the right follows. Use abs to measure each substitution error and max to find the larger one.",
       "## 4　簡證 · Justify")
    code('check','''gap = max(abs(x - (2 + r*y)), abs(y - (4 + x/4)))
assert gap < 1e-9
print(x - first, gap)''')
    md("plot", "橫軸是左燈，縱軸是右燈。實線和虛線各代表一條規則。比較圓點和假設右燈固定的初步估值，方向是否符合預測？",
       "The horizontal axis is left brightness and the vertical axis is right brightness. Each line represents one rule. Compare the marked intersection with the estimate holding the right lamp fixed. Does it move as predicted?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot([2, 2+8*r], [0, 8], color=ink, label="Left rule")
ax.plot([0, 9], [4, 4+9/4], "--", color=accent, label="Right rule")
ax.scatter([x], [y], color=ink, s=52, zorder=5)
ax.scatter([first], [4], color=accent, marker="s", zorder=4, label="First estimate")
ax.set(xlim=(0, 9), ylim=(0, 8), xlabel="Left brightness (units)", ylabel="Right brightness (units)")
ax.legend(loc="lower right", frameon=False)
plt.show()
plt.close(fig)''')
    md("exercise", "回到校刊題。自行決定哪些參數變動，讓函數回傳兩個平衡工時，另檢查兩條規則。",
       "Return to the bulletin task. Decide which parameters change, write a function returning both equilibrium hours and test each rule separately.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def review_hours(initial_a, initial_b, response_a, response_b):
    pass''')
    fit_report(md, code, "G5-15.1-P-01", "15.1", "交一張列出初始工時、平衡工時和兩式誤差的表，說明初校與回應工時有何不同。",
               "Submit a table of initial hours, equilibrium hours and both residuals. Distinguish initial checks from follow-up hours.")


def pagecheck(md, code):
    md("intro", "模擬列印機在空佇列下完成 4 頁要 7 秒，完成 8 頁要 11 秒。用這兩次測試建立預測。另有三筆新工作，只在模型確定後才打開。",
       "With an empty queue a simulated printer finishes 4 pages in 7 seconds and 8 pages in 11 seconds. Build predictions from these runs. Open three new jobs only after fixing the rules.")
    md("hook", "兩個模型都能重現最後一次校準。單靠這點能選出預測新工作較準的模型嗎？",
       "Both models can reproduce the last calibration run. Is this enough to tell which one predicts a new job better?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "按 Shift + Enter 逐格執行。用兩次測試的時間差除以頁數差，找平均每加一頁的秒數。job 依次填 0、1、2，在後面選取不同的新工作。",
       "Run cells with Shift + Enter. Divide the change in time by the change in pages to find seconds per extra page. Use job values 0, 1 and 2 in turn to select different new jobs later.",
       "## 2　探索 · Explore")
    code('inputs','''job = 0
if job not in (0, 1, 2):
    raise ValueError("請試以下數值。Try 0, 1, 2.")
rate = (11 - 7) / (8 - 4)
warm_up = 7 - 4*rate
print(rate, warm_up)''')
    md("theory", "模型甲先暖機，再逐頁列印。模型乙把較長校準工作的總秒數平分到每一頁。def 定義兩個函數，return 把預測交回。先用校準資料確認兩種規則。",
       "Model A adds a fixed warm-up time. Model B spreads the total seconds of the longer calibration job over its pages. Use def for each function and return to give its prediction. Check both rules against calibration data first.",
       "## 3　模型 · Model")
    code('model','''def with_setup(pages):
    return warm_up + rate*pages

def per_page(pages):
    return (11/8)*pages

print(with_setup(8), per_page(8))''')
    md("proof", "現在才讀入新資料。方括號內的索引由 0 開始。abs 讓早到和遲到的差距都用正的大小表示，剛好相等的差距是零。輸出依次為頁數、實測秒數、甲與乙的絕對誤差。",
       "Now read the test jobs. Indices in square brackets start at 0. Use abs to count both early and late predictions by the size of the gap. Exact agreement gives zero. Read pages, observed seconds and the absolute errors for A and B.",
       "## 4　簡證 · Justify")
    code('check','''new_jobs = [(10, 13), (12, 16), (16, 21)]
pages, observed = new_jobs[job]
error_a = abs(with_setup(pages) - observed)
error_b = abs(per_page(pages) - observed)
assert with_setup(4) == 7 and per_page(8) == 11
print(pages, observed, error_a, error_b)''')
    md("plot", "比較同一新工作的兩根絕對誤差柱的高度。依次重跑三次並抄下結果。若只展示第一項檢驗，讀者會錯過甚麼？",
       "Compare bar lengths for one new job. Rerun all three and record the results. What would readers miss if you showed only the first test?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
bars = ax.bar(["Warm-up + pages", "Pages only"], [error_a, error_b], color=[ink, accent], width=0.55, edgecolor="#31424D")
bars[1].set_hatch("//")
ax.bar_label(bars, padding=4)
ax.set(ylabel="Absolute error (s)", ylim=(0, 2.5), title=f"New job of {pages} pages")
plt.show()
plt.close(fig)''')
    md("exercise", "回到校刊資料。先標清哪些週可以用來選定係數，再寫函數評估未參與校準的資料。",
       "Return to the bulletin data. Mark the weeks allowed for coefficient selection, then write a function evaluating data held out of calibration.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def forecast_errors(calibration_rows, test_rows):
    pass''')
    fit_report(md, code, "G5-15.1-P-04", "15.1", "列出各週誤差、比較準則及排序可能反轉的情況。",
               "Report weekly errors, the comparison criterion and circumstances in which the ranking could reverse.")


def petalray(md, code):
    md("intro", "在方格紙模擬剪紙花。由中心沿角度 θ 向外量半徑 r，單位為厘米。原圖用 r = 1 + 0.4 cos(4θ)。新圖把所有半徑乘上一個正整數。",
       "Simulate a paper flower on a grid. Measure radius r in centimetres along direction θ from the centre. Use r = 1 + 0.4 cos(4θ) for the original. Multiply every radius by a positive integer for the larger flower.")
    md("hook", "沿同一方向追蹤花邊，放大後會保留原來的橫坐標嗎？",
       "Track a point in one direction. After enlargement will it keep its original horizontal coordinate?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "按 Shift + Enter 由上至下執行。把 size 依次設為 2、3、4。radians 把 30 度轉成弧度，cos 和 sin 需要以弧度輸入角度。",
       "Run from the top with Shift + Enter. Try size values 2, 3 and 4 in turn. The radians function converts 30 degrees to radians, which cos and sin expect.",
       "## 2　探索 · Explore")
    code('inputs','''size = 2
if size not in (2, 3, 4):
    raise ValueError("請試以下數值。Try 2, 3, 4.")
from math import cos, sin, radians, hypot
theta = radians(30)
radius = 1 + 0.4*cos(4*theta)
print(theta, radius)''')
    md("theory", "用直角三角形把半徑分成水平和垂直分量。函數一次回傳兩個值，左邊的 x 和 y 按次序接收。",
       "Use a right triangle to resolve the radius into horizontal and vertical components. The function returns two values. The names x and y receive them in order.",
       "## 3　模型 · Model")
    code('model','''def point(angle, scale):
    r = scale*(1 + 0.4*cos(4*angle))
    return r*cos(angle), r*sin(angle)

x, y = point(theta, size)
print(x, y)''')
    md("proof", "角度固定，餘弦和正弦不變，所以兩個分量跟半徑按同一倍數改變。用 hypot 計算到中心的距離，用 assert 檢查是否符合預期。同一射線上的兩點，橫、縱坐標交叉相乘應相等。",
       "At fixed angle the cosine and sine stay constant, so both components scale with the radius. Compute distance from the centre with hypot and use assert to check the prediction. Points on the same ray have equal cross-products of their coordinates.",
       "## 4　簡證 · Justify")
    code('check','''x0, y0 = point(theta, 1)
length = hypot(x, y)
assert abs(length - size*radius) < 1e-9
assert abs(x*y0 - y*x0) < 1e-9
print(length, x - x0)''')
    md("plot", "虛線是原花邊，實線是新花邊。兩個圓點在同一條射線上。試在原點以外畫一條垂直線，兩種對照的結果有何不同？",
       "The dashed outline is the original and the solid one enlarged. The two dots lie on one ray. Try a vertical line away from the origin. How do the two comparisons differ?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
fig.set_size_inches(7.4, 7.4)
angles = [radians(t) for t in range(361)]
for scale, colour, style in [(1, accent, "--"), (size, ink, "-")]:
    edge = [point(t, scale) for t in angles]
    ax.plot([v[0] for v in edge], [v[1] for v in edge], style, color=colour)
ax.plot([0, x], [0, y], ":", color="#394958")
ax.scatter([x0, x], [y0, y], s=35, color="#394958", zorder=5)
ax.set_aspect("equal", adjustable="box")
ax.set(xlabel="x (cm)", ylabel="y (cm)", xlim=(-6, 6), ylim=(-6, 6))
plt.show()
plt.close(fig)''')
    md("exercise", "回到校徽題。先說明固定方向時哪些量不變，再設計另一個函數，比較固定橫坐標下的兩個高度。",
       "Return to the emblem task. Name the quantities held constant along a ray, then design another function to compare two heights at fixed horizontal position.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def height_at_x(x, scale, curvature):
    pass''')
    fit_report(md, code, "G5-15.1-P-05", "15.1", "畫圖區分固定角度和固定橫坐標兩種比較，列明各自的數值核對方法。",
               "Use a figure to distinguish fixed-angle and fixed-horizontal-position comparisons. Give a numerical check for each.")


def screenpair(md, code):
    md("intro", "模擬展覽中的兩塊虛擬螢幕。每幀各自發出 6 個亮度單位，並加入對方上一幀亮度的某個比例。兩塊初值為 14 和 2。",
       "Two simulated exhibit screens each contribute 6 brightness units per frame and add a fraction of the other screen’s previous brightness. Start at 14 and 2.")
    md("hook", "下一幀最亮的還是原來那塊嗎？先畫兩條預測線。",
       "Will the brighter screen stay brighter next frame? Sketch two predictions.",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "用 Shift + Enter 逐格執行。依次試 gain 為 0.25、0.5、0.75。星號表示乘法。先核對下一幀兩個值。",
       "Run cells with Shift + Enter. Try gains of 0.25, 0.5 and 0.75. A star multiplies. Check the first update by hand.",
       "## 2　探索 · Explore")
    code('inputs','''gain = 0.25
if gain not in (0.25, 0.5, 0.75):
    raise ValueError("請試以下數值。Try 0.25, 0.5, 0.75.")
a, b = 14, 2
print(6 + gain*b, 6 + gain*a)''')
    md("theory", "range(6) 令縮排行重複六次。等號右邊兩個式都算完才換值。append 把新幀加到清單末尾。",
       "range(6) repeats indented lines six times. Both expressions are evaluated before either old value changes. append adds the new frame to a list.",
       "## 3　模型 · Model")
    code('model','''left, right = [a], [b]
for frame in range(6):
    a, b = 6 + gain*b, 6 + gain*a
    left.append(a)
    right.append(b)
print(a, b)''')
    md("proof", "兩式相減，新亮度差是舊差乘負的 gain。abs 取大小，**6 代表六次方，用它核對最後的差。",
       "Subtract the equations. The new brightness difference is the old difference times negative gain. abs gives magnitude and **6 raises to the sixth power. Check the last gap this way.",
       "## 4　簡證 · Justify")
    code('check','''gap = abs(a - b)
assert abs(gap - 12*gain**6) < 1e-10
print(gap)''')
    md("plot", "實線圓點與虛線方點每幀交換次序。哪個 gain 使差距縮小得最慢？線條交叉能否證明有一幀亮度相等？",
       "Solid circles and dashed squares trade places. Which gain closes the gap most slowly? Does a line crossing imply equal readings at an actual frame?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
frames = list(range(7))
ax.plot(frames, left, "o-", color=ink, label="Left")
ax.plot(frames, right, "s--", color=accent, label="Right")
ax.set(xlabel="Frame", ylabel="Brightness (units)", ylim=(0, 30))
ax.legend(frameon=False, ncol=2, loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "回到排練室問題。自己寫一段同時更新的程式，分開記錄原數值與顯示值。",
       "Return to the rehearsal task. Write simultaneous updates and record exact and displayed values separately.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def update_rooms(x, y, alpha, beta, weeks):
    pass''')
    fit_report(md, code, "G5-15.2-P-01", "15.2", "附一張圖和一句說明，指出圖中有實際讀數的位置。",
               "Show one graph and explain where actual readings occur.")


def craftpacks(md, code):
    md("intro", "三個美術包各有 1、2、5 張貼紙。第四包由同學自訂。用合成資料研究貼紙集中在哪些包。",
       "Three simulated art packs contain 1, 2 and 5 stickers. Choose the fourth pack and investigate how concentrated the stickers are.")
    md("hook", "把第四包加大，分配會一直變得更平均嗎？",
       "Does adding stickers to the fourth pack always improve equality?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "逐格按 Shift + Enter。把 extra 改成 1、4、8。sorted 會把清單由小排到大。sum 求總數。",
       "Run with Shift + Enter and try 1, 4 and 8 for extra. sorted puts a list in ascending order. sum counts the total.",
       "## 2　探索 · Explore")
    code('inputs','''extra = 1
if extra not in (1, 4, 8):
    raise ValueError("請試以下數值。Try 1, 4, 8.")
packs = sorted([1, 2, 5, extra])
total = sum(packs)
print(total, packs[-1])''')
    md("theory", "每加入一包，橫軸增加四分之一。縱軸加上該包貼紙佔比。[-1] 取最後一項。每段梯形的兩端高度平均後乘寬度。",
       "Each pack moves a quarter step right. Rise by its sticker share. [-1] selects the last entry. Average adjacent heights and multiply by the width to get a trapezoid area.",
       "## 3　模型 · Model")
    code('model','''rank = [j/4 for j in range(5)]
shares = [0]
for amount in packs:
    shares.append(shares[-1] + amount/total)
area = sum((shares[j] + shares[j+1])/8 for j in range(4))
gap = 0.5 - area
print(area, gap)''')
    md("proof", "所有份額應合共為 1。排序後，最少兩包合計不超過一半。兩個 assert 分別檢查這兩件事。",
       "All shares must sum to 1. Together the smallest two packs cannot exceed half the stickers. Two assert lines test those conditions.",
       "## 4　簡證 · Justify")
    code('check','''assert abs(shares[-1] - 1) < 1e-10
assert shares[2] <= 0.5
print(shares[2])''')
    md("plot", "虛線是每包一樣多。比較三張圖與虛線之間的面積。哪份分配最接近均分？",
       "The dashed diagonal gives equal packs. Compare the gap areas in the three graphs. Which is closest to equality?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
ax.plot(rank, rank, "--", color=accent, label="Equal")
ax.fill_between(rank, shares, rank, color=ink, alpha=0.16)
ax.plot(rank, shares, "o-", color=ink, label="Packs")
ax.set(xlabel="Cumulative pack share", ylabel="Cumulative sticker share")
ax.legend(frameon=False, loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "轉到錄音間問題。重新排序每個方案，再比較保留所有名次和合併名次的圖。",
       "For the booth task sort each plan again. Compare curves that keep or combine neighbouring ranks.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def booth_curve(hours, transfer):
    pass''')
    fit_report(md, code, "G5-15.2-J-01", "15.2", "標明兩軸，報告分組前後差異最大的一項。",
               "Label both axes and report the largest change caused by grouping.")


def renderpair(md, code):
    md("intro", "模擬兩台動畫工作站同時繪製同一幀。每台按時完成的機率相同，只需一台按時交付。比較獨立完成和完全同步成敗。",
       "Two simulated workstations render one frame in parallel with identical on-time probabilities. One timely copy suffices. Compare independent outcomes with perfectly shared ones.")
    md("hook", "兩台工作站都接收同一個有問題的檔案，會令重複計算失去甚麼好處？",
       "What advantage of duplication might disappear if both machines read the same faulty file?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "用 Shift + Enter 執行。把 chance 依次改成 0.45、0.65、0.85。用 1 減完成率求逾時率。",
       "Run with Shift + Enter. Try 0.45, 0.65 and 0.85 for chance. Subtract the completion probability from 1 to get the late rate.",
       "## 2　探索 · Explore")
    code('inputs','''chance = 0.45
if chance not in (0.45, 0.65, 0.85):
    raise ValueError("請試以下數值。Try 0.45, 0.65, 0.85.")
late = 1 - chance
print(late)''')
    md("theory", "獨立時兩台都逾時的機率是逾時率的平方。完全同步時只需看其中一台。輸出為兩種交付率。",
       "Under independence, square the late probability to get two late results. Under perfect sharing, follow just one machine. The outputs are both delivery rates.",
       "## 3　模型 · Model")
    code('model','''independent = 1 - late**2
shared = chance
print(independent, shared)''')
    md("proof", "把至少一次成功拆成兩種互斥情況。左機成功，或左機失敗而右機成功。用 assert 核對這個加法。",
       "Split success into two disjoint events. The left succeeds, or the left fails and the right succeeds. Use assert to check the sum.",
       "## 4　簡證 · Justify")
    code('check','''another = chance + late*chance
assert abs(another - independent) < 1e-10
print(independent - shared)''')
    md("plot", "兩點的垂直距離是獨立運作帶來的額外機會。比較三次設定，哪次距離最小？",
       "The vertical gap measures the extra chance gained by running independently. Which setting has the smallest gap?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
grid = [j/100 for j in range(101)]
ax.plot(grid, [1-(1-p)**2 for p in grid], color=ink, label="Independent")
ax.plot(grid, grid, "--", color=accent, label="Shared")
ax.plot([chance, chance], [shared, independent], "o-", color="#4A4A4A")
ax.set(xlabel="One workstation", ylabel="At least one on time")
ax.legend(frameon=False, loc="lower right")
plt.show()
plt.close(fig)''')
    md("exercise", "回到展演問題。先寫清楚要有幾部機可用，列出不合要求的情況，再處理相依性。",
       "In the show task specify the required number of working devices. List failure events before considering dependence.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def show_rate(device_count, working_rate, shared_fraction):
    pass''')
    fit_report(md, code, "G5-15.2-J-02", "15.2", "列出驗證數據和兩個模型各自未能解釋的現象。",
               "Give validation data and identify something each model cannot explain.")


def passbooth(md, code):
    md("intro", "模擬校慶體驗券交換。q 是每小時成交張數，買方願付 13 − q 點，攤主願收 1 + 0.5q 點。每張券成交後，主辦方另給攤主 voucher 點。",
       "Simulate a school fair ticket exchange. For q tickets per hour, buyers offer 13 − q tokens and the booth asks 1 + 0.5q. The organizer adds voucher tokens to the booth payment per ticket.")
    md("hook", "每張多補一點，買家會少付整整一點嗎？先猜買家與攤主各自的得益。",
       "Will buyers pay a whole token less for each extra token of support? Predict gains on both sides.",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "用 Shift + Enter 由上而下執行。把 voucher 依次改成 0、1.5、3，從該格向下重跑。def 建立函數，return 交回輸入張數下的報價。",
       "Run cells from the top with Shift + Enter. Try 0, 1.5 and 3 for voucher and rerun from that cell. The keyword def defines a function. The return line gives the quoted price for an input count.",
       "## 2　探索 · Explore")
    code('inputs','''voucher = 0
if voucher not in (0, 1.5, 3):
    raise ValueError("請試以下數值。Try 0, 1.5, 3.")
def offer(q):
    return 13 - q

def ask(q):
    return 1 + 0.5*q

print(offer(8), ask(8), ask(8) - voucher)''')
    md("theory", "攤主實收是買方付款加補貼。令兩者合計等於攤主願收的點數，用代數解出 q。輸出按成交張數、買家付款、攤主實收排列。",
       "The booth receives the payment plus support. Set that sum equal to its asking price and solve for q. Output gives ticket count, buyer payment and booth receipts per ticket.",
       "## 3　模型 · Model")
    code('model','''count = (12 + voucher)/1.5
pay = offer(count)
receive = ask(count)
print(count, pay, receive)''')
    md("proof", "把多收和少付都相對於零補貼時的價格計算。兩項相加應等於補貼。abs 量度誤差大小，assert 在核對失敗時暫停程式。",
       "Measure both gains from the price without support. They must sum to the voucher. The function abs measures the size of an error and assert stops execution if a check fails.",
       "## 4　簡證 · Justify")
    code('check','''buyer_gain = offer(8) - pay
booth_gain = receive - ask(8)
assert abs(buyer_gain + booth_gain - voucher) < 1e-9
assert abs(pay + voucher - receive) < 1e-9
print(buyer_gain, booth_gain)''')
    md("plot", "實線是買方願付，虛線是扣除補貼後的要價。實心點是交點，空心點是同一張數下攤主實收。兩點距離如何隨補貼變？",
       "Solid shows buyer offers and dashed shows the asking price net of support. The filled point clears the market. The open one marks booth receipts at the same quantity. How does their separation change?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
counts = [j/10 for j in range(41,121)]
ax.plot(counts, [offer(q) for q in counts], color=ink, label="Buyer offer")
ax.plot(counts, [ask(q)-voucher for q in counts], "--", color=accent, label="Net ask")
ax.plot([count, count], [pay, receive], color="0.3", lw=1)
ax.scatter([count], [receive], s=110, facecolors="none", edgecolors=accent, zorder=4)
ax.scatter([count], [pay], s=30, color=ink, zorder=5)
ax.set(xlabel="Tickets per hour", ylabel="Tokens per ticket", ylim=(-0.5,10.5))
ax.legend(frameon=False, ncol=2, loc="upper center")
plt.show()
plt.close(fig)''')
    md("exercise", "回到列印站，把願付價與要價的變動分開輸入。先比較同量下的兩個價格，再找新交點。",
       "Return to the print kiosk and enter changes to bids and asks separately. Compare the two prices at the same quantity before finding the new crossing.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def compare_kiosk(buyer_shift, supplier_shift):
    pass''')
    fit_report(md, code, "G5-15.5-P-01", "15.5", "交一張標明價格、數量及基準的圖。說明比較時固定哪個量。",
               "Submit a plot with prices, quantity and baseline labelled. State what you held fixed.")


def rackloop(md, code):
    md("intro", "模擬工場。甲架每日有 base 小時基本借用，另因乙架每借一小時而增加 0.2 小時。乙架每日有 3 小時基本借用，甲架每借一小時會令乙架多借 0.5 小時。每架可同時供應多件工具。",
       "In a simulated workshop, rack A has base hours of daily use plus 0.2 hours for each hour of B use. Rack B has 3 basic hours plus 0.5 hours per hour of A use. Multiple tools can be borrowed at once.")
    md("hook", "甲架基本需求增加時，乙架的總使用時數會不會改變？",
       "If basic demand at A rises, does total use of B change?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "按 Shift + Enter 執行。依次設定 base 為 3、6.6、10.2。先暫時忽略兩架的互相借用，記下兩個基準值。",
       "Run with Shift + Enter. Set base to 3, 6.6 and 10.2 in turn. First ignore linked borrowing and record both baseline values.",
       "## 2　探索 · Explore")
    code('inputs','''base = 3
if base not in (3, 6.6, 10.2):
    raise ValueError("請試以下數值。Try 3, 6.6, 10.2.")
base_b = 3
via_b = 0.2
via_a = 0.5
print(base, base_b)''')
    md("theory", "a 和 b 是同一天兩架總借用時數。把乙架式代入甲架式，將含 a 的項移到同一邊。斜線 / 表示除法。round 只用在顯示時，保留最多六位小數。",
       "The variables a and b are total hours for both racks on the same day. Substitute the B equation into the A equation and gather the terms in a. A slash / means division. Use round only for display, with up to six decimal places.",
       "## 3　模型 · Model")
    code('model','''a = (base + via_b*base_b)/(1 - via_a*via_b)
b = base_b + via_a*a
print(round(a, 6), round(b, 6))''')
    md("proof", "從零重複修正兩個估計。a0, b0 同行賦值會先用兩個舊值算好右邊。每兩輪，誤差乘 0.2 × 0.5。assert 檢查修正後與代數解的距離。",
       "Refine both estimates from zero. A joint assignment to a0, b0 computes the right side from both old values. Every two rounds errors scale by 0.2 × 0.5. Use assert to compare the iteration with the algebraic result.",
       "## 4　簡證 · Justify")
    code('check','''a0, b0 = 0, 0
first = [a0]
second = [b0]
for step in range(24):
    a0, b0 = base + via_b*b0, base_b + via_a*a0
    first.append(a0)
    second.append(b0)
assert max(abs(a0-a), abs(b0-b)) < 1e-8
print(round(first[2], 6), round(second[2], 6))
print(round(a0, 6), round(b0, 6))''')
    md("plot", "圓點代表甲架，方點代表乙架。觀察頭幾輪和最後兩條水平線。每一輪都為同一天的借用時數更新估計。",
       "Circles are A and squares are B. Compare early rounds with the two horizontal targets. Each iteration refines the estimates for the same day.",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
steps = list(range(9))
ax.plot(steps, first[:9], "o-", color=ink, label="Rack A")
ax.plot(steps, second[:9], "s--", color=accent, label="Rack B")
ax.axhline(a, color=ink, ls=":", lw=1)
ax.axhline(b, color=accent, ls=":", lw=1)
ax.set(xlabel="Iteration", ylabel="Tool-hours per day", ylim=(-0.4,15))
ax.legend(frameon=False, ncol=2, loc="upper left")
plt.show()
plt.close(fig)''')
    md("exercise", "改用海報市場的數據，先寫出獨立與聯動兩套預測，再打開留出紀錄。",
       "Switch to the poster data. Produce separate and linked forecasts before checking the held-out quotes.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def linked_quotes(demand_shift, cross_effect):
    pass''')
    fit_report(md, code, "G5-15.5-J-03", "15.5", "列出聯動造成的差額，並提出一項能檢驗交叉效應的觀察。",
               "Report the change due to linkage and propose an observation to test the cross effect.")


def roomquorum(md, code):
    md("intro", "自編九人小組預約自修室。每人有一個最低響應人數，上一輪預約數達到個人要求，下一輪便預約。seed 是開始公布的預約數，之後人人可重新決定。",
       "A fictional group of nine reserves a study room. Each member has a minimum count. If the previous count reaches that threshold the member books in the next round. The initial count is seed. Everyone can reconsider later.")
    md("hook", "開始時多幾個人預約，最後一定會全組加入嗎？",
       "Do a few extra initial bookings guarantee full attendance?",
       "## 1　先預測 · Predict")
    code('prediction','''my_prediction = ""''')
    md("explore", "按 Shift + Enter 向下執行。用 0、4、7 試 seed。清單的每一格是一個人的要求。重複出現的數字也要保留。",
       "Run from the top with Shift + Enter. Try 0, 4 and 7 as seed. Each list entry is one member’s threshold. Keep repeated entries.",
       "## 2　探索 · Explore")
    code('inputs','''seed = 0
if seed not in (0, 4, 7):
    raise ValueError("請試以下數值。Try 0, 4, 7.")
requirements = [0, 0, 2, 4, 4, 5, 7, 7, 8]
print(seed, len(requirements))''')
    md("theory", "在 for 迴圈逐人比較。符號 <= 包含相等的情況。函數傳回下一輪人數，append 將新結果接在清單末端。",
       "Compare each member in a for loop. The operator <= includes equality. Return the count for the next round and use append to add it to the end of the list.",
       "## 3　模型 · Model")
    code('model','''def responses(count):
    total = 0
    for need in requirements:
        if need <= count:
            total += 1
    return total

path = [seed]
for turn in range(5):
    path.append(responses(path[-1]))
print(path[1], path[2], path[-1])''')
    md("proof", "此處只看上一輪。如果下一輪剛好回到同一個數，之後每次代入都不會改變。assert 用另一種計數方法驗證最終人數。",
       "Only the latest round matters here. If the next count repeats the same value, every subsequent application keeps it. The assert check uses another way of counting members.",
       "## 4　簡證 · Justify")
    code('check','''last = path[-1]
waiting = [need for need in requirements if need > last]
assert len(requirements) - len(waiting) == last
print(last, len(waiting))''')
    md("plot", "空心方點表示規則，虛線表示人數不變。實心圓點是這次試驗經過的位置。哪些規則點正好落在虛線上？",
       "Open squares show the rule, and the dashed line indicates unchanged counts. Filled circles mark transitions visited in this trial. Which squares lie on the dashed line?",
       "## 5　讀圖 · Read the plot")
    code('plot-work','''fig, ax = plt.subplots(figsize=(7.4, 3.7), dpi=125, layout="constrained")
counts = list(range(10))
answers = [responses(k) for k in counts]
ax.plot(counts, counts, "--", color="0.4", label="Unchanged")
ax.scatter(counts, answers, marker="s", s=96, facecolors="none", edgecolors=ink, label="Rule")
ax.scatter(path[:-1], path[1:], s=30, color=accent, label="Visited", zorder=4)
ax.set(xlabel="Last count", ylabel="Next count", xlim=(-0.4,9.5), ylim=(-0.5,12))
ax.legend(frameon=False, ncol=3, loc="upper left", fontsize=8)
plt.show()
plt.close(fig)''')
    md("exercise", "回到自備杯題，先列清楚模型要記住幾場活動。各自寫出狀態與更新方式。",
       "For the reusable cup task, state how many past events each model needs. Write down each state and update.",
       "## 6　獨立練習 · Apply")
    code('trial-work','''def predict_return(history, requirements):
    pass''')
    fit_report(md, code, "G5-15.5-J-04", "15.5", "標出一個不變人數，另舉一個需要保存較長歷史的情況。",
               "Mark a fixed count and describe a case that requires a longer history.")


LABS = {
    "G5-15.5-P-01": ("11.1", "攤位券由誰受惠？", "Who gains from a booth voucher?", passbooth),
    "G5-15.5-J-03": ("11.1", "兩個工具架的互相借用", "Two tool racks with linked use", rackloop),
    "G5-15.5-J-04": ("11.1", "開放自修室要多少人響應？", "How many will join a study room?", roomquorum),
    "G5-15.2-P-01": ("10.2", "兩塊螢幕幾時一樣亮？", "When do two screens look equally bright?", screenpair),
    "G5-15.2-J-01": ("10.2", "美術包怎樣排成一條曲線？", "How do art packs become one curve?", craftpacks),
    "G5-15.2-J-02": ("10.2", "兩台動畫工作站能互補嗎？", "Can two animation workstations back each other up?", renderpair),
    "G5-B.1-P-01": ("7.4", "節目解禁前，誰在等？", "Who waits for release?", cliphold),
    "G5-B.1-P-02": ("7.4", "舞台燈何時亮起？", "When does the spotlight come on?", cueclock),
    "G5-B.1-J-01": ("12.3", "雨量訊息趕得及嗎？", "Will the rain reports arrive on time?", raindelay),
    "G5-A-MCM-1985-01": ("14.1", "拍日落要等下一刻嗎？", "Should we wait for sunset?", sunwindow),
    "G5-A-MCM-1985-02": ("15.1", "租大車搬譜架值得嗎？", "Does a bigger trolley pay off?", standcart),
    "G5-15.1-P-01": ("10.2", "兩盞燈會互相照亮嗎？", "Can two lamps brighten one another?", lamprelay),
    "G5-15.1-P-04": ("10.2", "列印機要先暖機嗎？", "Does a printer need warm-up time?", pagecheck),
    "G5-15.1-P-05": ("10.2", "花瓣向哪裏移動？", "Which way does a petal move?", petalray),
    "G5-15.4-P-01": ("11.1", "場地清潔費點分？", "Who bears a cleanup charge?", stallfee),
    "G5-15.4-P-02": ("11.1", "最低用量的假設能否保留？", "Can the minimum-use rule survive?", tripfloor),
    "G5-15.4-P-03": ("11.1", "每次調幾多才穩？", "How large a correction is stable?", cooldial),
    "G5-15.3-P-01": ("10.2", "烘爐做幾盤才划算？", "How many trays for the oven?", ovenpeaks),
    "G5-15.3-P-02": ("10.2", "鏡頭誤差谷有多平？", "How flat is the focus error?", flatlens),
    "G5-15.3-P-04": ("10.2", "一次加印幾本？", "How big is one print run?", printblock),
    "G5-14.4-P-02": ("5.1", "海報放大後留下多少空位？", "How much space remains on an enlarged poster?", borderarea),
    "G5-14.4-P-06": ("5.1", "濾片會令校準等多久？", "How long will a filter delay calibration?", dimbulb),
    "G5-14.4-J-01": ("5.1", "校刊檔案何時改用高速通道？", "When should the magazine use the faster link?", linkrace),
    "G5-14.1-P-01": ("2.1", "發光方格少了哪一塊？", "Which part of a glowing square is missing?", tileglow),
    "G5-14.1-P-03": ("2.1", "按鍵的常量會變嗎？", "Does a button constant change?", softkey),
    "G5-14.1-P-08": ("2.1", "橫額的風力比例 · 模擬試驗", "Testing a simulated banner force", bannerdrag),
    "G5-14.2-P-01": ("5.1", "升降動畫少了哪個量？", "What is missing from the lift clock?", liftclock),
    "G5-14.2-P-05": ("5.1", "脈動圖標的力讀數", "Force on a pulsing icon", pulseforce),
    "G5-14.2-P-07": ("5.1", "兩個畫面的節奏", "Matching two displays", pixelmatch),
    "G5-14.2-P-12": ("5.1", "哪條曲線能保持版面面積？", "Which curve preserves layout area?", bannerarea),
    "G5-14.5-P-01": ("5.1", "顏料帶會散開嗎？", "How fast does a dye stripe spread?", colourstrip),
    "G5-14.5-P-03": ("5.1", "展板上的力", "Force on a display panel", meshload),
    "G5-14.5-P-04": ("5.1", "一樣闊的兩個水槽", "Two troughs of equal width", rimshape),
    "G5-14.3-P-01": ("10.5", "彈簧鐘的讀數能否重疊？", "Can spring clocks share one curve?", springclock),
    "G5-14.3-P-02": ("10.5", "模型小車滑行試驗", "Matched glider runs", coastmatch),
    "G5-14.3-P-03": ("10.5", "弧長可以代替投影嗎？", "Arc or projection?", arcshadow),
    "G5-13.2-P-03": ("5.4", "兩條軸都向上，斜走呢？", "Up along both axes. What about a diagonal?", saddlecuts),
    "G5-13.2-P-04": ("5.4", "聚光燈照得到哪裏？", "Where can the spotlight reach?", edgetest),
    "G5-13.2-P-10": ("5.4", "前四次都吻合，下一次呢？", "Four perfect readings. What comes next?", fitcompare),
    "G5-13.2-J-02": ("5.4", "直線盡頭就是最佳位置？", "Does the best point lie at the end of the ray?", goldray),
    "G5-13.1-P-01": ("5.3", "水箱補水要開多久？", "How long should the pump run?", tankcycle),
    "G5-13.1-P-03": ("5.3", "第 32 張標籤會改變哪一筆帳？", "Which bill changes at label 32?", labeltier),
    "G5-13.1-P-05": ("5.3", "跑馬燈加速後，圖示反而更少？", "Can a faster ticker show fewer icons?", ribbonicons),
    "G5-13.1-P-07": ("5.3", "換展月份能否有兩個最佳答案？", "Can two exhibit schedules tie?", displaylease),
    "G5-13.3-P-01": ("5.5", "增加一秒要付多少分？", "What does one extra second cost?", mixslope),
    "G5-13.3-P-05": ("5.5", "軌道上少了一段", "When part of a track is closed", ringlimit),
    "G5-13.3-P-06": ("5.5", "中間一個讀數變了", "One middle reading changes", pinerror),
    "G5-13.3-J-03": ("5.5", "轉盤上的平坦位置", "A flat spot on a dial", dialbend),
    "G5-13.4-P-03": ("12.3", "維持社團要多少人？", "How many members sustain a club?", entryfloor),
    "G5-13.4-P-05": ("12.3", "保守承諾與估計範圍", "Commitments under uncertain counts", bufferstock),
    "G5-13.4-P-07": ("12.3", "場地費點樣改變參與門檻？", "How does a venue fee affect entry?", stallcharge),
    "G5-12.5-P-01": ("10.5", "兩個時鐘，同一個時刻", "Two clocks, one comparison time", pairclock),
    "G5-12.5-P-05": ("10.5", "負讀數從哪一步出現？", "When does a negative reading appear?", gridflip),
    "G5-12.5-J-01": ("10.5", "一圈後，半徑還一樣嗎？", "Does the radius survive one turn?", orbitdrift),
    "G5-12.5-J-03": ("10.5", "完成量相同，過程也相同嗎？", "Same completed total, same process?", batchledger),
    "G5-12.4-P-01": ("10.5", "同一個起點，哪條曲線符合規則？", "Same start, which curve obeys the rules?", slopetest),
    "G5-12.4-P-03": ("10.5", "經費幾時用盡？", "When does the credit run out?", creditstop),
    "G5-12.4-P-05": ("10.5", "兩個頻道，差距縮小就安全嗎？", "Two channels, is a shrinking gap enough?", echochannels),
    "G5-12.3-P-02": ("10.5", "同一個平均值，等於完整一圈嗎？", "Can a short window match a whole cycle?", windowmean),
    "G5-12.3-P-03": ("10.5", "最後一樣，中途也一樣嗎？", "Same finish, same history?", stepchange),
    "G5-12.3-P-05": ("10.5", "互相推動，增長有上限嗎？", "Can mutual support stay bounded?", capresponse),
    "G5-12.2-P-02": ("10.5", "轉完一圈就回到原位嗎？", "Is one turn a return?", orbitband),
    "G5-12.2-P-05": ("10.5", "一個速率為零，系統就靜止嗎？", "Is one zero rate enough?", linecross),
    "G5-12.2-P-06": ("10.5", "追趕移動中的目標", "Chasing a moving target", targetlag),
    "G5-12.1-P-03": ("10.5", "一條曲線，能走到哪裏？", "How much of the curve can we visit?", quartictrace),
    "G5-12.1-P-05": ("10.5", "回到起點算不算穩定？", "What does a return to the start tell us?", turncentre),
    "G5-12.1-P-07": ("10.5", "走近一條線，還是一個點？", "A whole line or a single point?", resttrack),
    "G5-12.1-P-09": ("10.5", "旋轉時離中心有多遠？", "How far from the centre as we turn?", spiralcheck),
    "G5-12.1-J-01": ("10.5", "長期達標，開頭也達標嗎？", "Does meeting a long-run target guarantee a safe start?", stocktarget),
    "G5-11.7-P-01": ("10.3", "先乘上甚麼才看得見整體？", "Which multiplier reveals the product?", curvedweight),
    "G5-11.7-P-11": ("10.3", "消去因子能補回缺口嗎？", "Can cancellation repair a missing point?", brokenaxis),
    "G5-11.7-P-20": ("10.3", "把 y 放在橫軸", "Putting y on the horizontal axis", swapaxes),
    "G5-11.7-P-21": ("10.3", "流過一缸水就完全換掉了嗎？", "Does one tank volume replace every drop?", tankturnover),
    "G5-11.7-P-22": ("10.3", "兩個入口能直接平均嗎？", "Can we average the two inputs?", twostreams),
    "G5-11.7-P-23": ("10.3", "積分上限是變量，還是常數？", "A variable limit or a constant?", lowerlimit),
    "G5-11.7-P-24": ("10.3", "兩個起點，相同的外力", "Two starts under one forcing", gaplaw),
    "G5-11.2-P-03": ("10.3", "為何剛剛相等還要多等一輪？", "When equality needs one more cycle", afterpulse),
    "G5-11.2-P-07": ("10.3", "四次按掣與一個延遲波峰", "Four presses and a delayed peak", delaycurve),
    "G5-11.2-P-08": ("10.3", "把非線性讀數拉成直線", "Turning a nonlinear reading into a line", darkstop),
    "G5-11.5-P-04": ("10.4", "步首斜率會錯過轉折嗎？", "Can a starting slope miss a turn?", turnsteps),
    "G5-11.5-P-07": ("10.4", "把正增長分成更多小步", "Splitting growth into smaller steps", compoundgrid),
    "G5-11.5-J-03": ("10.4", "平均兩個斜率之前", "Before averaging the slopes", twoslopes),
    "G5-11.5-J-05": ("10.4", "想讀的時間不在格點上", "Reading between grid points", offgrid),
    "G5-11.6-P-01": ("10.3", "除法前後少了哪個解？", "Which solution did division hide?", lostconstant),
    "G5-11.6-P-13": ("10.3", "從對數斜率找到轉折", "Finding a turn from a logarithmic slope", partsturn),
    "G5-11.6-P-21": ("10.3", "重根為何要留兩項？", "Why does a repeated root need two terms?", doublepole),
    "G5-11.6-P-31": ("10.3", "何時不能取對數？", "Where does the logarithm stop?", logwindow),
    "G5-11.6-P-38": ("10.3", "有限時間失去有限值", "A finite end to a solution", blowclock),
    "G5-11.1-P-04": ("10.1", "用三次觀測預測登記量", "Forecasting sign-ups from three observations", reservefit),
    "G5-11.1-P-07": ("10.1", "越過零之後怎麼辦？", "What happens at zero?", lowerbarrier),
    "G5-11.3-P-01": ("10.1", "幾時應該由原點起算？", "Should the line pass through zero?", cartfit),
    "G5-11.3-P-02": ("10.1", "小份量累加與對數", "Small portions and a logarithm", slicespeed),
    "G5-11.4-P-05": ("10.2", "平方會掩蓋甚麼？", "What does squaring hide?", positivepath),
    "G5-11.4-P-09": ("10.2", "平衡點哪邊會回來？", "Which nearby states return?", fieldturn),
    "G5-11.4-P-11": ("10.2", "保留多少才有餘地？", "How much slack is enough?", thresholdmargin),
    "G5-10.6-P-03": ("11.5", "承諾值得付多少？", "What is a promise worth?", bindingfee),
    "G5-10.6-P-04": ("11.5", "先公開選擇有利嗎？", "Does moving first help?", visiblelead),
    "G5-10.6-P-06": ("11.5", "兩張票與一張票", "Two tickets or one?", sharedhall),
    "G5-10.7-P-03": ("11.4", "早一步按掣有甚麼代價？", "What does an early press cost?", firstbutton),
    "G5-10.7-P-06": ("11.4", "抽查組合有幾多種？", "How many inspections are possible?", sealsets),
    "G5-10.7-J-03": ("11.4", "辨認對方的合作", "Recognising cooperation", detectclubs),
    "G5-10.7-J-04": ("11.4", "平分分數，還是平分增益？", "Equal scores or equal gains?", sharingarea),
    "G5-10.4-P-08": ("11.4", "加分後，保底也會上升嗎？", "Will a bonus raise the guarantee?", checkpointbonus),
    "G5-10.4-P-09": ("11.4", "畫齊所有箭頭了嗎？", "Did we draw every arrow?", allreplies),
    "G5-10.5-P-06": ("11.4", "多收一分，還值得玩嗎？", "What changes when the fee rises?", entryfee),
    "G5-10.5-P-09": ("11.4", "哪一袋卡屬於守方？", "Which bag belongs to the defender?", coinlabels),
    "G5-10.1-P-01": ("11.4", "雙方都願意留在哪一格？", "Where would both players stay?", saddlemap),
    "G5-10.1-P-02": ("11.4", "刪掉一欄會錯過哪些平手？", "Which ties disappear with a column?", weakmove),
    "G5-10.1-P-03": ("11.4", "一人的得分是另一人的損失嗎？", "Does one gain exactly what the other loses?", pairtotal),
    "G5-10.2-P-02": ("11.4", "沿較低的一條線找保底", "Trace the lower guarantee", guarantees),
    "G5-10.2-P-03": ("11.4", "雙方各寫一份保證", "Certify both sides of a game", guardmix),
    "G5-10.3-P-01": ("11.1", "八個攤位怎樣分配？", "How should eight stands be split?", showers),
    "G5-10.3-P-03": ("11.1", "可以切開多少份？", "How finely can we split the allocation?", rainreserve),
    "G5-10.3-P-06": ("11.1", "預報與保底的選擇", "Forecast or worst case?", weatherrisk),
    "G5-10.3-P-08": ("11.1", "抽籤可以保證每次不虧嗎？", "Does a lottery prevent every loss?", orderlottery),
    "G5-9.3-P-01": ("11.2", "收下這張，還是再抽？", "Keep this card or draw again?", stopcard),
    "G5-9.3-P-07": ("11.2", "紅燈之後，分母是誰？", "After a red light, which group counts?", lampfilter),
    "G5-9.3-P-11": ("11.2", "預報最多值多少？", "What is the most a forecast is worth?", signalworth),
    "G5-9.4-P-04": ("11.1", "樂觀程度會改變選擇嗎？", "Does optimism change the choice?", rulechoice),
    "G5-9.4-P-07": ("11.1", "備貨少了，最多後悔多少？", "What is the worst regret from understocking?", stockregret),
    "G5-9.4-J-04": ("11.1", "替試演費找出上限", "Set a ceiling on the preview fee", previewfee),
    "G5-9.2-P-01": ("11.2", "雨天概率怎樣改變選擇？", "When does rain change the decision?", fairvenue),
    "G5-9.2-P-06": ("11.2", "最後一份值得預備嗎？", "Should we prepare one more?", freshstock),
    "G5-9.2-P-08": ("11.2", "兩種估計能否同時成立？", "Can both forecasts be true?", coherence),
    "G5-9.1-P-02": ("7.1", "平均等候時間看人數嗎？", "Whose waits count in the average?", queueweights),
    "G5-9.1-P-03": ("7.1", "平均夠用，早上也夠嗎？", "Can the morning peak exceed capacity?", copyload),
    "G5-9.1-P-08": ("7.1", "每個總和都一樣常見嗎？", "Are the totals equally likely?", twospins),
    "G5-8.3-P-06": ("9.4", "多一段值得嗎？", "Is another segment worth it?", bendcost),
    "G5-8.3-P-12": ("9.4", "一樣的總數，幾張表？", "Same totals, how many tables?", gridmargins),
    "G5-8.4-P-01": ("9.4", "最近的站一定先到嗎？", "Which stop is settled first?", walktime),
    "G5-8.5-P-02": ("9.4", "最少牌還是最低成本？", "Fewest signs or lowest cost?", coverweight),
    "G5-8.5-P-04": ("9.4", "從送貨動畫驗證最大流", "Verify the flow from the delivery animation", dispatchflow),
    "G5-8.1-P-01": ("9.4", "先到先得會漏掉誰？", "Who loses out under first come, first served?", staffing),
    "G5-8.1-J-01": ("9.4", "巡查需要折返多遠？", "How far must the inspector backtrack?", postwalk),
    "G5-8.2-P-01": ("9.4", "交叉點能否轉線？", "Can we change at a crossing?", crossstop),
    "G5-8.2-P-03": ("9.4", "一次交流，兩筆記錄", "One exchange, two records", handpairs),
    "G5-7.4-P-01": ("9.2", "先用盡哪一種資源？", "Which resource runs out first?", pivotstep),
    "G5-7.5-P-02": ("9.5", "多一個工時值多少？", "What is an extra hour worth?", pricebreak),
    "G5-7.1-P-01": ("9.1", "只揀單價最高的款式？", "Should we make only the highest earner?", batchmix),
    "G5-7.1-J-04": ("9.1", "固定面積下，邊長怎樣影響成本？", "How do dimensions affect cost at fixed area?", framecost),
    "G5-7.6-P-03": ("5.5", "哪個讀數最能拉動斜率？", "Which reading pulls hardest on the slope?", absfit),
    "G5-7.6-J-01": ("5.5", "下一輪可以少量一次嗎？", "Can we reuse a measurement?", reuseprobe),
    "G5-7.2-P-03": ("9.2", "半張桌子也能借嗎？", "Can we lend half a table?", plotgrid),
    "G5-7.2-P-13": ("9.2", "最窄的誤差帶在哪裏？", "Where is the narrowest error band?", bandfit),
    "G5-7.3-P-08": ("9.2", "兩條線就有一個角嗎？", "Does every pair make a corner?", paircount),
    "G5-6.1-J-01": ("4.3", "兩邊都有人走，總數會變嗎？", "Both sides move. Does the total change?", twozones),
    "G5-6.2-P-01": ("7.3", "多一條路徑，系統一定更可靠嗎？", "Does a second path always improve reliability?", twopaths),
    "G5-6.3-P-02": ("8.2", "擬合直線後，殘差為何呈弧形？", "Why do the residuals of a straight line curve?", bendfit),
    "G5-5.5-P-03": ("7.4", "隊長圖下的面積量度甚麼？", "What does the area under a queue measure?", repairline),
    "G5-5.5-J-04": ("7.4", "多租一部值不值得？", "Should we reserve one more device?", booking),
    "G5-5.3-P-01": ("7.2", "相同機會，連續失訊也一樣嗎？", "Same chance, same runs of outages?", skytrace),
    "G5-5.3-P-03": ("7.2", "兩道工序，哪些總時間最常見？", "Which two-stage times occur most often?", pressclock),
    "G5-5.4-P-01": ("7.4", "空架就一定有人買不到嗎？", "Does an empty shelf mean a lost sale?", emptyshelf),
    "G5-5.4-P-03": ("7.4", "一張籤代表幾天？", "How long does one ticket mean?", deliverydays),
    "G5-5.1-P-01": ("7.1", "抽到新款要等多久？", "How long until a new design appears?", lastbadge),
    "G5-5.1-P-07": ("7.5", "多抽一個座標，估值會更準嗎？", "Does sampling another coordinate improve accuracy?", cutheight),
    "G5-5.2-P-02": ("7.2", "舞台燈何時走回原位？", "When do the lights return?", lampcycle),
    "G5-5.2-J-04": ("7.2", "抽籤可否保證場次？", "Can a draw guarantee a quota?", pickcue),
    "G5-4.3-P-03": ("6.3", "格距改了，規律會變嗎？", "Do unequal gaps change the rule?", tilegap),
    "G5-4.3-P-09": ("6.3", "最後一筆該刪掉嗎？", "Should the last reading go?", rackend),
    "G5-4.4-P-01": ("6.3", "三個亮度都正，途中會變負嗎？", "Can positive readings hide a negative dip?", lightjoin),
    "G5-4.4-P-02": ("6.3", "讀數之間用了多少能量？", "How much energy lies between readings?", lamparea),
    "G5-4.4-P-05": ("6.3", "報價改了，預算應怎樣調整？", "How should a new quote change a budget?", nextquote),
    "G5-4.4-J-09": ("6.3", "重描曲線，哪裏要加點？", "Where should a tracing gain points?", pennant),
    "G5-4.1-P-07": ("6.2", "重測一次，直線應該移動嗎？", "Should a repeat move the line?", flashfit),
    "G5-4.2-P-01": ("6.3", "每個時刻都準，指針會倒退嗎？", "Can a curve reverse between correct readings?", scrollfit),
    "G5-4.2-P-04": ("6.3", "過了全部校準點，還要測甚麼？", "What remains to test after a perfect fit?", boardfit),
    "G5-3.3-P-08": ("6.2", "直線一定要穿過原點嗎？", "Must the line pass through zero?", springfit),
    "G5-3.3-P-04": ("6.2", "把讀數取對數，哪個誤差會縮小？", "Which errors shrink on a log scale?", camerafit),
    "G5-3.4-P-07": ("6.4", "同一尺寸測兩件，怎樣公平考模型？", "How do we test a model on a new size?", solidfit),
    "G5-3.4-J-02": ("6.4", "一份報表能否檢查不同公式？", "Can one report test different formulas?", reportfit),
    "J-10.T-Q03": ("11.5", "人多了，會有人出手嗎？", "Will a larger group get the job done?", volunteer),
    "J-10.T-Q08": ("11.3", "席位愈多，投票權力就愈大？", "Do more seats always mean more power?", pivotal),
    "J-10.T-Q04": ("11.5", "兩檔都想多賣，客人要多行幾遠？", "Who walks farther when stalls compete?", stalls),
    "J-10.01-Q01": ("11.4", "出場次序要保密嗎？", "Should teams keep their order secret?", races),
    "G5-3.2-P-04": ("6.2", "差兩格，還是差一倍？", "How much does the error scale matter?", lamp),
    "G5-3.2-P-02": ("6.2", "最貼近平均，最壞一次會過關嗎？", "Which fit protects the worst reading?", rails),
    "J-09.T-Q09": ("8.2", "多印一張，跨過了哪條線？", "What changes at the machine switch?", threshold),
    "J-09.T-Q02": ("8.2", "兩條斜率相差幾多才算有證據？", "How much evidence is there for different slopes?", slopes),
    "J-09.08-Q01": ("8.2", "只留平均數，能找回原來的直線嗎？", "Can means recover the original line?", means),
    "G5-3.1-P-07": ("6.1", "換一對座標，曲線就直了嗎？", "When do two log axes straighten a curve?", orbit),
    "G5-3.1-P-05": ("6.1", "首四週貼線，第五週呢？", "A close fit for four weeks. What about week five?", signup),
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
    # Catch a new lesson accidentally shadowing an existing writer before any writes.
    writers = {}
    for uid, (_, _, _, writer) in LABS.items():
        if writer in writers:
            raise ValueError(f'{uid} and {writers[writer]} both use {writer.__name__}')
        writers[writer] = uid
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
