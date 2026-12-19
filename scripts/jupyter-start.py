"""First notebook for students who have never used Python. Reuse the course QA path."""
from pathlib import Path
import runpy
g=runpy.run_path(str(Path(__file__).with_name('guided-notebooks.py')))
nb=g['nb']
doc=nb.from_dict(g['read'](g['template']))
doc.cells=[]
doc.metadata.language_info={'name':'python'}
doc.metadata.modeling=dict(unit='start',kind='tutorial',palettes=['burgundy_gray'])
def md(key,text):doc.cells.append(nb.v4.new_markdown_cell(text,id=key))
def code(key,text):doc.cells.append(nb.v4.new_code_cell(text,id=key))
md('title','''<div style="background:#E9D5DB;border-left:6px solid #713E50;padding:10px;color:#24343D">共同基礎　/　FOUNDATIONS　　 •　　 PYTHON</div>

# 第一份 Notebook　·　My first notebook
一張長枱能坐幾個人？先用一行算式回答，再比較不同枱長。你只需懂加減乘除。

How many people can sit along one edge of a table? Start with one calculation and compare different table lengths. Arithmetic is enough.

**開始 · Start**

用 Jupyter 開啟這份檔案，選 Python 3。每一格可以是文字或程式。先另存一份副本，把自己的預測寫在副本內。第一格程式已經寫好。點進去，按 Shift + Enter，等候數字出現在格下方。

Open the file in Jupyter with Python 3. Each cell contains text or code. Save a personal copy for your predictions. Click the first code cell and press Shift + Enter. Wait for a number below it.''')
md('intro','''## 1　先算一次 · One calculation

只坐枱的一側。長 180 厘米，每人佔 60 厘米，兩端不用留位。先猜有多少個位。斜線 / 代表除法。

Use just one edge. The table is 180 cm long. Allow 60 cm per person with no end clearance. Predict the number of seats. A slash / means division.''')
code('first','print(180 / 60)')
md('names','''預設結果 3.0 表示三個位。若改成 170 厘米就出現小數。我們可以用雙斜線 // 取完整座位的數量，這裏的長度都是正整數。

The default result 3.0 means three seats. A length of 170 cm gives a fraction. For positive whole-centimetre inputs, // counts how many complete seats fit.

## 2　把數值命名 · Name the inputs

等號把右邊的數存到左邊的名稱。井號後的註解不會執行。下一格只負責存數字，所以執行後沒有文字輸出也正常。

An equals sign stores the value on the right under the name on the left. A hash starts a comment. The next cell only stores inputs, so it displays no text.''')
code('inputs','''# 只改這兩行數字 / Edit just these numbers
length_cm = 170
width_cm = 60''')
md('trace','''先估餘下空間，再執行。星號 * 表示乘法。當你改動上一格，須重跑上一格和下面各格，舊輸出才會更新。

Predict the free space. An asterisk * means multiplication. When you edit the preceding cell, rerun it and all cells below it to update earlier output.''')
code('seat-count','''assert length_cm > 0 and width_cm > 0
seats = length_cm // width_cm
unused_cm = length_cm - seats * width_cm
print("座位 / Seats", seats)
print("剩餘 / Unused (cm)", unused_cm)''')
md('explain','''預設有 2 個位，剩 50 厘米。用紙筆查 2 × 60 + 50 = 170，再查多一位要 180 厘米。這兩個檢查作用不同，第一個核對帳目，第二個排除更好的安排。

With the defaults there are two seats and 50 cm left. Check 2 × 60 + 50 = 170, then check that a third seat needs 180 cm. The first check reconciles the lengths. The second rules out a better arrangement.

## 3　讓程式檢查 · Check a claim

assert 後面寫一句應該成立的話。兩個等號 == 表示比較。如果條件不成立，先查上一格的輸出。

An assert statement checks a claim. A double equals sign == compares values. If a check fails, inspect the preceding output.''')
code('checks','''assert seats * width_cm + unused_cm == length_cm
assert 0 <= unused_cm < width_cm
print("兩項檢查通過 / Both checks passed")''')
md('sequence','''## 4　從一個數到一張圖 · From one input to a graph

方括號是清單。for 逐一取出枱長，縮排的兩行會重複執行。append 將數字放到清單末尾。把每個座位數與上面相同位置的枱長對照。

Square brackets hold a list. The for loop reads each length and repeats both indented lines. append adds a number to the end. Match each count with the length at the same position.''')
code('loop','''lengths = [120, 150, 170, 180, 200, 240]
counts = []
for length in lengths:
    number = length // width_cm
    counts.append(number)
print("枱長 / Length (cm)", lengths)
print("人數 / People", counts)''')
md('plot-guide','''繪圖格可以直接執行，需要 Matplotlib。橫軸是枱長，縱軸是完整座位數。只畫量過的點。先找出兩個枱長不同、座位數相同的例子。

Run the plotting cell as supplied. It needs Matplotlib. The axes show length and complete seats. Only tested lengths appear. Find two different lengths with the same seat count.''')
_,_,_,setup,plot=g['draw'](1,'''ax.scatter(lengths, counts, color=ink, s=50)
ax.set(xlabel="Table length (cm)", ylabel="Complete seats", xticks=lengths)
ax.set_ylim(bottom=0)
ax.yaxis.get_major_locator().set_params(integer=True)''')
code('chart-style',setup)
code('chart',plot)
md('reflect','''## 5　改一個條件 · Change one assumption

每人改佔 65 厘米。先估哪幾張枱會少一個座位。回到第 2 節，把 width_cm 改為 65，由該格起重跑。第一節固定數字的算式不會自動改變。

Allow 65 cm per person. Predict which tables will lose a seat. Change width_cm in section 2 to 65 and rerun from there. The literal numbers in section 1 stay fixed.

在引號內寫一項有數據支持的發現。若兩端要保留空間，哪個輸入要改？

Write one finding supported by data inside the quotes. Which input would change if both ends needed clearance?''')
code('record','''prediction = ""
evidence = ""
assumption = ""''')
md('rescue','''### 讀懂錯誤訊息 · Reading error messages

- NameError　先檢查名稱拼法，重跑定義它的格。 / Check spelling and rerun the cell defining that name.
- AssertionError　核對輸入範圍和單位。 / Check the input range and units.
- IndentationError　迴圈內兩行都用四個空格。 / Indent both lines of the loop by four spaces.
- ModuleNotFoundError　若缺 Matplotlib，選有安裝該套件的 Python 核心。 / If Matplotlib is missing, switch to a Python kernel with it installed.

最後儲存副本，重新啟動核心，再從頭執行所有格。能重現同一張圖，就可以試第 1.1 課。

Save your copy, restart the kernel and run all cells from the top. Once you reproduce the same graph, try Lecture 1.1.''')
nb.validate(doc)
g['run']('start',doc)
