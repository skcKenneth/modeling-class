export default [
  {
    ask: "倉庫地圖以米為單位，向右、向上為正。由 (2,4) 移到 (5,2)，運送 3 個大包、2 個小包。位移和按「小、大」排列的貨單各怎樣寫？|On a warehouse map in metres, right and up are positive. Travel from (2,4) to (5,2) carrying 3 large and 2 small packs. Write the displacement and a manifest in small-large order.",
    idea: "畫一支由起點到終點的箭嘴。水平、垂直變化分別是位移的兩個分量。向量也可作有序清單，直向量從上到下每格對應一個固定標籤。|Draw an arrow from start to finish. Horizontal and vertical changes form the displacement components. A vector can also be an ordered list, with a fixed label for each entry down a column.",
    work: "終點減起點給 $\\begin{pmatrix}5-2\\\\2-4\\end{pmatrix}=\\begin{pmatrix}3\\\\-2\\end{pmatrix}$ 米，即右移 3 米、下移 2 米。按小、大排序，貨單為 $\\begin{pmatrix}2\\\\3\\end{pmatrix}$ 包。位置、位移、件數所指不同。|End minus start gives $\\begin{pmatrix}5-2\\\\2-4\\end{pmatrix}=\\begin{pmatrix}3\\\\-2\\end{pmatrix}$ m, or 3 m right and 2 m down. In small-large order the manifest is $\\begin{pmatrix}2\\\\3\\end{pmatrix}$ packs. Position, displacement and counts have distinct meanings.",
    hint: "在每個空格旁先寫標籤，例如「上下變化」或「小包數」。|Label each blank first, for example vertical change or small packs.",
    try: "飲品倉報告先列 8 瓶茶再列 5 瓶水。訂購系統採用水、茶次序，目標各有 10 瓶。怎樣輸入庫存和欠量？|A stock sheet lists 8 teas followed by 5 waters. An order system uses water then tea and targets 10 bottles of each. Enter the stock and shortfall.",
    answer: "按系統次序存量為 $\\begin{pmatrix}5\\\\8\\end{pmatrix}$，欠量為 $\\begin{pmatrix}10-5\\\\10-8\\end{pmatrix}=\\begin{pmatrix}5\\\\2\\end{pmatrix}$ 瓶。若次序倒轉，存量、欠量和後續單價都要一同重排。|In system order the stock is $\\begin{pmatrix}5\\\\8\\end{pmatrix}$ and the shortfall is $\\begin{pmatrix}10-5\\\\10-8\\end{pmatrix}=\\begin{pmatrix}5\\\\2\\end{pmatrix}$ bottles. Reversing order requires reordering stock, shortfalls and any prices together.",
    pitfall: "兩個分量相同的數字組合未必表示同一件事。先看每格的名稱和單位。|Equal numerical entries can describe different things. Read labels and units first.",
    change: "把輸出次序改為大、小。核對貨物總數和位移是否改變。|Switch output to large-small. Check whether total packs and displacement change.",
    code: `start, end = (2, 4), (5, 2)
print([b-a for a, b in zip(start, end)])
stock = {"large": 3, "small": 2}
order = ["small", "large"]
print(order, [stock[k] for k in order], sum(stock.values()))`,
  },
  {
    ask: "每份甲包有 2 支筆、1 本簿，乙包有 1 支筆、3 本簿。先收 3 份甲、2 份乙，再退 1 份甲。淨增加多少？|Kit A has 2 pens and 1 pad. B has 1 pen and 3 pads. Receive 3 A and 2 B, then return 1 A. What is the net gain?",
    idea: "把每批變化畫成箭嘴，首尾相接即逐項相加。乘正數表示按比例增加，負號把箭嘴反向。各向量乘上數字再相加叫線性組合。|Draw each change as an arrow. Placing them head to tail adds matching entries. Positive factors scale the arrow, a minus sign reverses it. A sum of scaled vectors is a linear combination.",
    work: "按筆、簿排序。收貨為 $3\\begin{pmatrix}2\\\\1\\end{pmatrix}+2\\begin{pmatrix}1\\\\3\\end{pmatrix}=\\begin{pmatrix}8\\\\9\\end{pmatrix}$。退貨加上 $-\\begin{pmatrix}2\\\\1\\end{pmatrix}$ 得 $\\begin{pmatrix}6\\\\8\\end{pmatrix}$。改以淨包數計，2 份甲和 2 份乙也得 6 支筆、8 本簿。|Use pens then pads. Receipt gives $3\\begin{pmatrix}2\\\\1\\end{pmatrix}+2\\begin{pmatrix}1\\\\3\\end{pmatrix}=\\begin{pmatrix}8\\\\9\\end{pmatrix}$. Add $-\\begin{pmatrix}2\\\\1\\end{pmatrix}$ on return to get $\\begin{pmatrix}6\\\\8\\end{pmatrix}$. Net kits of 2 A and 2 B also yield 6 pens and 8 pads.",
    hint: "先算每一款共送來多少支筆，再用相同次序計簿。|Total the pens from each type first. Repeat for pads in the same order.",
    try: "補給車每趟甲線帶 4 箱水、2 箱糧，乙線帶 2 箱水、5 箱糧。有人提議甲 1.5 趟、乙 1 趟，另一人提議甲 2 趟、乙 1 趟。兩者達到至少 8 箱水及 8 箱糧嗎？|Each A trip brings 4 water crates and 2 food crates. B brings 2 water and 5 food. Compare 1.5 A plus 1 B with 2 A plus 1 B for at least 8 of each.",
    answer: "首個組合為 (6+2,3+5) = (8,8)，數量足夠但整趟運輸不能做半趟。第二個為 (8+2,4+5) = (10,9)，兩項均足且趟數為非負整數，若准許超額便可行。|The first gives (6+2,3+5) = (8,8) but whole trips exclude a half trip. The second gives (8+2,4+5) = (10,9). Counts suffice and trips are nonnegative integers, feasible if surplus is allowed.",
    pitfall: "負的變化可表示退貨，負的實際包數卻不可交付。|A negative change can mean a return. A negative physical stock cannot be delivered.",
    change: "把退回甲包數改為 3。預測哪一種包仍有貢獻。|Return 3 A kits instead. Predict which kit still contributes.",
    code: `a, b = (2, 1), (1, 3)
returned = 1
received = [3*x + 2*y for x, y in zip(a, b)]
net = [v-returned*x for v, x in zip(received, a)]
print(received, net)
print([(3-returned)*x + 2*y for x, y in zip(a, b)])`,
  },
  {
    ask: "機械人向東 3 米再向北 4 米。若能斜走，最短路程及起步方向是甚麼？若限沿方格線走呢？|A robot travels 3 m east and 4 m north. What are the shortest distance and starting direction if diagonal travel is allowed? What if it must follow the grid?",
    idea: "以位移的兩個分量為直角邊，勾股定理給出直線長度 $\\sqrt{x^2+y^2}$。把非零向量除以長度，方向不變，長度變成 1，得到單位向量。|Use displacement components as perpendicular sides. Pythagoras gives the straight length $\\sqrt{x^2+y^2}$. Dividing a nonzero vector by its length preserves direction and gives a unit vector of length 1.",
    work: "直線長度 $\\sqrt{9+16}=5$ 米。方向為 (3/5,4/5)，長度平方為 9/25+16/25 = 1。沿格線至少東行 3 米、北行 4 米，無障礙時走 7 米。|The direct route measures $\\sqrt{9+16}=5$ m. Direction (3/5,4/5) has squared length 9/25+16/25 = 1. Grid travel needs at least 3 m east and 4 m north, giving 7 m without obstacles.",
    hint: "把起點和終點連起來，分清斜邊和兩條直角邊。|Join the endpoints and distinguish the hypotenuse from the two legs.",
    try: "一個方格地圖每格闊 200 m、高 100 m。由 (4,1) 走到 (2,4)，求實際直線距離、單位方向及格線最短路程。|On a grid each cell is 200 m wide and 100 m high. From (4,1) to (2,4), find physical direct distance, unit direction and shortest grid route.",
    answer: "位移為 (−2×200,3×100) = (−400,300) 米，直線 500 米，方向為 (−0.8,0.6)。無障礙格線路程 400+300 = 700 米。兩軸比例不同，不能直接用格數計實長。|Displacement is (−400,300) m from (−2×200,3×100). Direct length is 500 m and direction (−0.8,0.6). Clear grid travel takes 400+300 = 700 m. Unequal scales rule out using raw grid counts.",
    pitfall: "零位移沒有唯一方向。公里和分鐘也不能直接當作兩段長度做勾股運算。|Zero displacement has no unique direction. Kilometres and minutes cannot serve as two lengths in Pythagoras.",
    change: "把北移改為 −4 米，比較方向、直線長度和格線路程。|Change the northward component to −4 m. Compare direction, direct length and grid distance.",
    code: `from math import hypot
for x, y in [(3, 4), (3, 0), (0, 4), (0, 0)]:
    d = hypot(x, y)
    u = (x/d, y/d) if d else None
    print(d, u, abs(x)+abs(y))`,
  },
  {
    ask: "一支筆 3 元，一本簿 5 元。買 4 支筆和 2 本簿，總價和每件平均價各是多少？|A pen costs 3 and a pad costs 5. Buy 4 pens and 2 pads. What are the total and the mean cost per item?",
    idea: "把單價與件數逐項相乘再相加，稱為內積。對同尺度的平面箭嘴，展開兩端點的距離平方得 $\\lVert u-v\\rVert^2=\\lVert u\\rVert^2+\\lVert v\\rVert^2-2u\\cdot v$。非零箭嘴同向、垂直、反向時，內積分別為正、零、負。|Multiply matching prices and quantities and add to form a dot product. For arrows on equal scales, expanding the squared distance between tips gives $\\lVert u-v\\rVert^2=\\lVert u\\rVert^2+\\lVert v\\rVert^2-2u\\cdot v$. Nonzero arrows in the same, perpendicular or opposite directions give positive, zero or negative products respectively.",
    work: "按筆、簿配對得 3×4+5×2 = 12+10 = 22 元。平均每件 22÷(4+2) ≈ 3.67 元。若只把件數倒轉，就會誤算成 3×2+5×4 = 26 元。|Match pens and pads to get 3×4+5×2 = 12+10 = 22. Divide by 4+2 for a mean of about 3.67 per item. Reversing just the counts gives an incorrect 3×2+5×4 = 26.",
    hint: "先在每種貨品旁寫下該行小計的單位。|Write the unit of each subtotal beside its product.",
    try: "兩隊各有 12 人、8 人，平均等候 5 分鐘及 10 分鐘。合計多少人分鐘？每人平均呢？|Groups of 12 and 8 people wait 5 and 10 minutes on average. Find total person-minutes and overall mean wait.",
    answer: "總等候為 12×5+8×10 = 140 人分鐘。除以 20 人得 7 分鐘。假定兩隊無重疊且計時口徑一致。|Total waiting is 12×5+8×10 = 140 person-minutes. Divide by 20 people for 7 minutes, assuming disjoint groups and consistent timing.",
    pitfall: "權重不是比例時，求平均要除以總權重。總費用本身不用除。|For a mean, divide by the sum of weights unless already normalised. A total cost needs no division.",
    change: "改為兩種貨品各買 4 件。此時倒序測試還能發現錯配嗎？|Buy 4 of each. Can the reversal test still detect misalignment?",
    code: `price, qty = [3, 5], [4, 2]
for counts in [qty, qty[::-1]]:
    parts = [p*n for p, n in zip(price, counts)]
    print(parts, sum(parts), sum(parts)/sum(counts))`,
  },
  {
    ask: "工場按產品 A、B、C 裝箱。第一日紙張和膠帶用量按行排成 $M=\\begin{pmatrix}2&1&4\\\\3&5&2\\end{pmatrix}$，單位分別為張、米。B 用多少膠帶？若第二日用量相同，兩日如何合併？|A workshop packs A, B and C. Day-one paper and tape use form rows of $M=\\begin{pmatrix}2&1&4\\\\3&5&2\\end{pmatrix}$ in sheets and metres. How much tape goes to B? Combine two identical days.",
    idea: "矩陣是有次序的長方表。形狀先報行數再報列數。$M_{ij}$ 是第 i 行、第 j 列。轉置 $M^T$ 把行和列互換，標籤也互換。|A matrix is an ordered rectangular table. Shape gives rows then columns. $M_{ij}$ occupies row i, column j. Transposition $M^T$ swaps rows and columns along with their labels.",
    work: "原表 2×3，$M_{22}=5$ 米。逐格相加，$M+M=2M=\\begin{pmatrix}4&2&8\\\\6&10&4\\end{pmatrix}$。原表轉置後三行為 (2,3)、(1,5)、(4,2)，例如原本第 2 行第 1 列的 3 移到第 1 行第 2 列。|The table is 2×3 with $M_{22}=5$ m. Add entry by entry to get $M+M=2M=\\begin{pmatrix}4&2&8\\\\6&10&4\\end{pmatrix}$. Transposing the original gives rows (2,3), (1,5), (4,2). The 3 at row 2, column 1 moves to row 1, column 2.",
    hint: "先為兩行寫資源名稱，再在每列上方標出產品。|Label the two resource rows and then the product columns.",
    try: "兩店報告茶、水的銷量。昨日按茶、水列出兩店各行 (3,6)、(4,1)，今日按水、茶列出 (5,2)、(7,3)。按茶、水交出兩日合計。|Two shops report sales. Yesterday the tea-water rows were (3,6), (4,1). Today the water-tea rows are (5,2), (7,3). Combine both days in tea-water order.",
    answer: "今日重排為 (2,5)、(3,7)。逐格相加得第一店 (5,11)、第二店 (7,8) 瓶。兩日店次序及每瓶規格須一致。|Reorder today to (2,5), (3,7). Add corresponding cells to obtain (5,11) and (7,8) bottles for shops one and two. Shop order and bottle sizes must match.",
    pitfall: "形狀相同仍要比對標籤和單位。轉置不能代替交換兩種產品。|Equal shape still requires matching labels and units. Transposition cannot replace swapping products.",
    change: "把 B 的膠帶改為 7 米，核對兩日合計中只有哪一格變動。|Change B tape to 7 m. Which single combined entry changes?",
    code: `rows, cols = ["sheets", "metres"], ["A", "B", "C"]
m = [[2, 1, 4], [3, 5, 2]]
def transpose(a):
    return [list(c) for c in zip(*a)]
t = transpose(m)
for r, c, a in [(rows, cols, m), (cols, rows, t)]:
    print(r, c, len(a), len(a[0]), a)
print(m[1][0], t[0][1], transpose(t) == m)
print([[2*x for x in row] for row in m])`,
  },
  {
    ask: "小包重 1 kg，大包重 2 kg。訂單有小包 2 包、大包 3 包。如何同時報出總包數和總重量？|A small pack weighs 1 kg and a large one 2 kg. An order contains 2 small and 3 large. Find total count and weight together.",
    idea: "按小、大排列兩列。每包對包數都貢獻 1，對重量則各有不同。矩陣每行與件數向量做內積得到一個輸出。也可以把每列乘相應件數再相加。|Use columns small then large. Both add 1 to count but contribute different weights. Dot each row with the quantity vector for one output, or scale the columns by quantities and add.",
    work: "$\\begin{pmatrix}1&1\\\\1&2\\end{pmatrix}\\begin{pmatrix}2\\\\3\\end{pmatrix}=\\begin{pmatrix}2+3\\\\2+6\\end{pmatrix}=\\begin{pmatrix}5\\\\8\\end{pmatrix}$。第一行計 5 包，第二行計 8 kg。按列重算，小包貢獻 (2,2)，大包貢獻 (3,6)，相加一致。|$\\begin{pmatrix}1&1\\\\1&2\\end{pmatrix}\\begin{pmatrix}2\\\\3\\end{pmatrix}=\\begin{pmatrix}2+3\\\\2+6\\end{pmatrix}=\\begin{pmatrix}5\\\\8\\end{pmatrix}$. Row one gives 5 packs, row two 8 kg. By columns, small packs contribute (2,2) and large packs (3,6), giving the same sum.",
    hint: "先考慮只買一個小包時兩個報告數值各是多少。|Start with the two reported values for a single small pack.",
    try: "按平日、假日、特別班排序，三種車費為 4、6、9 元。售出 5、0、2 張票。列矩陣同時計票數與票款。|Weekday, holiday and special trips cost 4, 6 and 9. Sales are 5, 0 and 2 tickets. Give a matrix for ticket count and revenue.",
    answer: "兩行為 (1,1,1) 與 (4,6,9)，乘直向量 (5,0,2) 得 5+0+2 = 7 張和 20+0+18 = 38 元。假定每張按列明價格出售。|Use rows (1,1,1) and (4,6,9) with column (5,0,2). Obtain 5+0+2 = 7 tickets and 20+0+18 = 38 in revenue at the stated prices.",
    pitfall: "輸出兩格的單位不同，不能把 5 和 8 相加報作總數。|The outputs have different units. Adding 5 and 8 gives no meaningful total.",
    change: "把大包數設為 0。用小包一列預測兩個輸出。|Set large packs to 0. Predict both outputs from the small column.",
    code: `A, q = [[1, 1], [1, 2]], [2, 3]
by_row = [sum(x*n for x, n in zip(r, q)) for r in A]
columns = list(zip(*A))
scaled = [[n*x for x in col] for n, col in zip(q, columns)]
print(by_row, scaled, list(map(sum, zip(*scaled))))`,
  },
  {
    ask: "訂單甲、乙轉為產品 X、Y 的表為 $B=\\begin{pmatrix}1&2\\\\0&1\\end{pmatrix}$。把產品轉為紙張數、膠帶米數的表為 $A=\\begin{pmatrix}2&0\\\\1&1\\end{pmatrix}$。甲 2 份、乙 1 份要多少原料？|Type 1 and type 2 orders convert to products X and Y by $B=\\begin{pmatrix}1&2\\\\0&1\\end{pmatrix}$. Convert products to sheets and metres of tape by $A=\\begin{pmatrix}2&0\\\\1&1\\end{pmatrix}$. Find materials for counts 2 and 1 in order.",
    idea: "畫「訂單 → 產品 → 原料」。先用 B 再用 A，寫作 AB。A 的產品列與 B 的產品行數量、次序都要一致。每格由 A 的一行與 B 的一列相乘求和。|Trace orders → products → materials. Apply B first then A, written AB. The product columns of A must match the product rows of B in count and order. Each entry dots a row of A with a column of B.",
    work: "先算 B 得 (2+2,1) = (4,1)，再用 A 得 (8,5)。合成時首行為 (2×1+0×0,2×2+0×1)，次行為 (1,3)，故 $AB=\\begin{pmatrix}2&4\\\\1&3\\end{pmatrix}$。直接乘訂單也得 8 張、5 米。|B gives (2+2,1) = (4,1) then A gives (8,5). The first combined row is (2×1+0×0,2×2+0×1) and the second (1,3). Thus $AB=\\begin{pmatrix}2&4\\\\1&3\\end{pmatrix}$ directly yields 8 sheets and 5 metres.",
    hint: "只看一份乙訂單，依次讀出產品和原料，這就是合成表第二列。|Trace one second-type order through products to materials for the second combined column.",
    try: "兩類團每團分別需要 (2,1)、(1,3) 份成人、兒童餐。成人餐用 3 片麵包、兒童餐用 2 片。寫出每團耗量的合成表，計算兩類各 3 團、2 團所需麵包。|Two tour types need (2,1) and (1,3) adult and child meals per group. Adults use 3 bread slices and children 2. Compose the per-group row and find slices for 3 and 2 groups respectively.",
    answer: "(3,2) 乘兩列得 (3×2+2×1,3×1+2×3) = (8,9)。共 8×3+9×2 = 42 片。假定每份用量固定，反向乘時 2×2 接 1×2，內部尺寸不符。|Multiply the two columns by row (3,2) to get (3×2+2×1,3×1+2×3) = (8,9). Use 8×3+9×2 = 42 slices at fixed portions. Reversing gives incompatible inner dimensions for 2×2 times 1×2.",
    pitfall: "兩表都是方陣也要看意思。BA 數值可算，卻會把原料當成訂單輸入。|Even square tables need compatible meanings. Computing BA here feeds material counts into order slots.",
    change: "把第二張測試訂單改成只買一份甲，找出它對應 AB 的哪一列。|Change the second test order to a single first-type order. Which AB column does it select?",
    code: `A, B = [[2, 0], [1, 1]], [[1, 2], [0, 1]]
def mul(a, b):
    assert len(a[0]) == len(b)
    return [[sum(x*y for x,y in zip(r,c)) for c in zip(*b)] for r in a]
print(mul(A,B), mul(B,A))
for q in [[[2],[1]], [[0],[2]]]:
    print(mul(A,mul(B,q)), mul(mul(A,B),q))`,
  },
  {
    ask: "印刷店每頁黑白收 2 元、彩色 5 元。若每張訂單另收 4 元開機費，分開印 (1,0) 和 (0,1) 跟合併印有何分別？|Printing costs 2 per monochrome page and 5 per colour page. With a setup fee of 4 per order, compare separate orders (1,0) and (0,1) with a combined order.",
    idea: "線性規則滿足可加性和倍乘性。任何 (x,y) 都是 x(1,0)+y(0,1)，故兩個單位向量的輸出就是矩陣的兩列。線性規則必把零送到零。若兩個基底向量不變，組成的單位矩陣 I 會把每個 (x,y) 原樣送回。|Linear rules preserve addition and scaling. Every (x,y) is x(1,0)+y(0,1), so the outputs of these basis vectors give the two matrix columns. A linear rule must map zero to zero. Keeping both basis vectors unchanged gives the identity matrix I, which returns every (x,y) unchanged.",
    work: "純頁費為 2x+5y，分印或合印均為 7 元。開機後按 2x+5y+4 收費，分印 6+9 = 15 元，合印 7+4 = 11 元。相差一次開機費，可加性失敗。|Per-page cost 2x+5y gives 7 together or apart. With 2x+5y+4 per setup, separate orders cost 6+9 = 15 while the combined one costs 7+4 = 11. One setup fee breaks additivity.",
    hint: "把兩份訂單各自的固定收費圈起來，再看合併時會收幾次。|Circle the fee on each separate order and count how often it is charged after merging.",
    try: "某線性轉換把 (1,0) 送往 (2,1)，(0,1) 送往 (1,3)。預測 (2,2) 的輸出。若實測為 (6,9)，可否同時成立？|A linear rule sends (1,0) to (2,1) and (0,1) to (1,3). Predict the output at (2,2). Could an observed (6,9) fit?",
    answer: "輸出應是 2(2,1)+2(1,3) = (6,8)。若數據精確，第二格多 1，與線性假設矛盾。若屬量度值，先查誤差範圍。|The prediction is 2(2,1)+2(1,3) = (6,8). With exact data the extra 1 in the second entry contradicts linearity. For measurements, check tolerances first.",
    pitfall: "少量測試通過仍要用規則驗證可加性與倍乘性。一個反例就能推翻。|Passing a few tests still calls for checking both properties algebraically. One counterexample suffices to refute a claim.",
    change: "把開機費設為零，預測零輸入、合併及倍乘檢查的結果。|Set the fee to zero. Predict the zero, merge and scaling tests.",
    code: `fee = 4
def f(x, y):
    return 2*x + 5*y + fee
print(f(0,0))
print(f(1,0)+f(0,1), f(1,1))
print(2*f(1,0), f(2,0))`,
  },
  {
    ask: "義賣每枚貼紙 3 元、每張卡 5 元，共售 30 件，收入 114 元。怎樣用兩行資料描述未知件數？|A sale offers stickers at 3 and cards at 5. There are 30 sales totalling 114. How do two rows describe the unknown counts?",
    idea: "固定未知量次序，令 x 為貼紙數，y 為卡數。按每件對總件數、總收入的貢獻填列。矩陣乘未知向量等於已知總量，記為 $A\\mathbf{x}=\\mathbf{b}$。|Fix x as sticker count and y as card count. Fill each column with one item's contributions to units and revenue. Matrix times unknown vector equals observed totals, written $A\\mathbf{x}=\\mathbf{b}$.",
    work: "兩式為 x+y = 30、3x+5y = 114，合成 $\\begin{pmatrix}1&1\\\\3&5\\end{pmatrix}\\begin{pmatrix}x\\\\y\\end{pmatrix}=\\begin{pmatrix}30\\\\114\\end{pmatrix}$。試全售貼紙只收 90 元。每換一張卡多 2 元，差 24 元需換 12 張，餘 18 枚。|The equations x+y = 30 and 3x+5y = 114 give $\\begin{pmatrix}1&1\\\\3&5\\end{pmatrix}\\begin{pmatrix}x\\\\y\\end{pmatrix}=\\begin{pmatrix}30\\\\114\\end{pmatrix}$. All stickers bring in 90. Each switch to a card adds 2. To gain 24, switch 12, leaving 18 stickers.",
    hint: "假設只賣出一枚貼紙，寫出它對兩個總量的貢獻。|Consider a single sticker. Write its contribution to each total.",
    try: "停車區共有 9 輛車，只有兩輪及四輪車，共 28 個車輪。列出矩陣式並判斷兩個觀察值是否足以反推。|A lot contains 9 vehicles with two or four wheels each and 28 wheels in all. Give a matrix equation and decide whether the counts can be recovered.",
    answer: "依兩輪、四輪次序，$\\begin{pmatrix}1&1\\\\2&4\\end{pmatrix}\\begin{pmatrix}x\\\\y\\end{pmatrix}=\\begin{pmatrix}9\\\\28\\end{pmatrix}$。全為兩輪共 18 輪，每換一輛加 2，故四輪車 (28−18)÷2 = 5 輛，兩輪車 4 輛。兩類輪數不同，能唯一反推。|In two-wheel then four-wheel order, $\\begin{pmatrix}1&1\\\\2&4\\end{pmatrix}\\begin{pmatrix}x\\\\y\\end{pmatrix}=\\begin{pmatrix}9\\\\28\\end{pmatrix}$. Two wheels each give 18. Each switch adds 2. Thus (28−18)÷2 = 5 have four wheels and 4 have two. Distinct wheel counts make recovery unique.",
    pitfall: "同一個總數換單位再報一次不會增加資訊。還要檢查件數為非負整數。|Reporting one total again in different units adds no information. Require nonnegative integer counts.",
    change: "把收入改為 115 元。檢查為甚麼用整件商品湊不出。|Set revenue to 115. Explain why whole items cannot reach it.",
    code: `total, revenue = 30, 114
for x in range(total+1):
    y = total-x
    if 3*x + 5*y == revenue:
        print(x, y)`,
  },
  {
    ask: "仍用 3 元貼紙和 5 元卡，共 30 件、114 元。若不逐一試數，如何用兩條式確定件數及核對交點？|Keep the 3-unit stickers and 5-unit cards with 30 items and revenue 114. How can two equations give counts and verify their intersection without listing cases?",
    idea: "把第一式整條乘一個數再從第二式扣去，兩邊都要扣。保留第一式便能加回去，解不變。圖上同時符合兩條直線的點就是解。|Scale the entire first equation and subtract it from both sides of the second. Keeping the first equation allows reversal, preserving solutions. A common point of the two lines is a solution.",
    work: "從 3x+5y = 114 扣 3 倍的 x+y = 30，得 2y = 114−90 = 24，所以 y = 12，x = 18。代入法也給 3(30−y)+5y = 114。交點 (18,12) 滿足 18+12 = 30、54+60 = 114，兩數均為非負整數。|Subtract three times x+y = 30 from 3x+5y = 114. Then 2y = 114−90 = 24, giving y = 12 and x = 18. Substitution also gives 3(30−y)+5y = 114. The intersection (18,12) satisfies 18+12 = 30 and 54+60 = 114 with nonnegative integers.",
    hint: "先讓兩式的 x 係數相同。收入扣除每件 3 元的部分後，餘額代表甚麼？|Match the x coefficients. What remains after subtracting 3 for every item?",
    try: "每份甲餐用 2 片麵包、1 顆蛋，乙餐用 3 片麵包、2 顆蛋。若剛好用完 23 片麵包、14 顆蛋，兩餐各做多少份？|Meal A uses 2 bread slices and 1 egg. B uses 3 slices and 2 eggs. Exactly 23 slices and 14 eggs are used. Find both meal counts.",
    answer: "按甲乙排序，2x+3y = 23，x+2y = 14。後式加倍減前式得 y = 28−23 = 5，x = 14−10 = 4。代回 8+15 = 23、4+10 = 14，符合全數用完的假設。|In A, B order, 2x+3y = 23 and x+2y = 14. Double the second and subtract the first to get y = 28−23 = 5. Then x = 14−10 = 4. Check 8+15 = 23 and 4+10 = 14, using everything.",
    pitfall: "若 23 和 14 只是上限，可剩餘原料，便不能直接當作等式。|If 23 and 14 are caps allowing leftovers, equality need not hold.",
    change: "把收入改成 156 元。檢查直線交點是否仍能解釋銷售。|Raise revenue to 156. Does the intersection still make sense as sales?",
    code: `n, revenue = 30, 114
y = (revenue - 3*n)/2
x = n-y
print(x, y, x+y, 3*x+5*y)
print(min(x,y) >= 0 and x.is_integer() and y.is_integer())
print([(i,n-i) for i in range(n+1) if 3*i+5*(n-i)==revenue])`,
  },
  {
    ask: "有三種產品 x、y、z。庫存員分別記得 y+z = 7、x+y = 5、x+2z = 10。第一條式沒有 x，怎樣逐行消元？|Stock records give y+z = 7, x+y = 5 and x+2z = 10 for three products. The first row lacks x. How can elimination proceed?",
    idea: "把係數和總數排成增廣矩陣。換行、乘非零數、加另一行的倍數，分別可用再換、除回、減回逆轉。每步選用的非零首項稱為主元。若主元位置是零，往下找非零項換行，餘下該欄全零才跳欄。|Place coefficients and totals in an augmented matrix. Swaps, nonzero scaling and adding a multiple of another row can be undone by swapping, dividing or subtracting. Use a nonzero leading entry as pivot. If zero, search below and swap. Skip a column only when all its remaining entries are zero.",
    work: "換前兩行，得 (1,1,0,5)、(0,1,1,7)、(1,0,2,10)。第三行減第一行得 (0,−1,2,5)，再加第二行得 (0,0,3,12)。回代 z = 4、y = 7−4 = 3、x = 5−3 = 2。原式左邊為 7、5、10。|Swap the first two rows to get (1,1,0,5), (0,1,1,7), (1,0,2,10). Row three minus row one gives (0,−1,2,5). Add row two for (0,0,3,12). Back substitute z = 4, y = 7−4 = 3 and x = 5−3 = 2. The original left sides give 7, 5 and 10.",
    hint: "找一條有 x 的式子放在最上方。把常數當作第四格一同運算。|Place a row containing x first. Carry the fourth entry through each operation.",
    try: "三個水箱共有 12 L。首兩箱共 7 L，第二及第三箱共 8.5 L。按順序寫出消元結果，判斷有小數是否合理。|Three tanks contain 12 L in total. Tanks one and two hold 7 L combined, tanks two and three hold 8.5 L. Eliminate and decide if decimals are acceptable.",
    answer: "總量式減首兩箱式得 z = 12−7 = 5 L。再由後兩箱得 y = 8.5−5 = 3.5 L，x = 7−3.5 = 3.5 L。合計 12 L。水量可連續量度，半升合理。|Subtract the first-pair equation from the total for z = 12−7 = 5 L. Then y = 8.5−5 = 3.5 L and x = 7−3.5 = 3.5 L. They sum to 12 L. Continuous volumes allow half litres.",
    pitfall: "首格為零並不表示無解。不能把整行乘零，否則無法還原資料。|A zero first entry alone implies no failure. Multiplying a row by zero loses information.",
    change: "將第三個總數改為 13，預測回代後哪兩個數會增加。|Change the third total to 13. Which two counts should increase?",
    code: `a, b, c = 7, 5, 10
r = [[0,1,1,a],[1,1,0,b],[1,0,2,c]]
r[0], r[1] = r[1], r[0]
for i in [0,1]:
    f = r[2][i] / r[i][i]
    r[2] = [x-f*y for x,y in zip(r[2],r[i])]
    print(r[i][i], r[2])
z = r[2][3]/r[2][2]
y, x = a-z, b-a+z
print(r[2][2], x,y,z, (y+z,x+y,x+2*z))
print([(i,j,a-j) for j in range(a+1) for i in range(b+1)
       if i+j == b and i+2*(a-j) == c])`,
  },
  {
    ask: "兩款商品同為每件 4 元，總共 30 件。收入記為 114 元或 120 元時，各能否反推兩款件數？|Two items each cost 4 and 30 are sold. Can their individual counts be recovered from recorded revenue of 114 or 120?",
    idea: "消元後數主元得秩。係數矩陣與增廣矩陣秩不同便矛盾。兩秩相同時，秩等於未知數目則唯一，小於未知數目就有自由變量。對兩條直線，分別可見平行不交、相交和重合。|Rank counts pivots after elimination. Different coefficient and augmented ranks mean inconsistency. With equal ranks, rank equal to the unknown count gives a unique solution and lower rank leaves free variables. For two lines these cases can be parallel, intersecting or coincident.",
    work: "第二行扣 4 倍第一行得 (0,0,收入−120)。114 元時出現 0 = −6，兩秩為 1、2，無解。120 元時得 0 = 0，兩秩都是 1。畫出 x+y = 30，非負整數解由 (0,30) 至 (30,0) 有 31 組。再記其中一款件數才能確定。|Subtract four times row one from row two for (0,0,revenue−120). At 114 the result 0 = −6 gives ranks 1 and 2, so no solution. At 120 the result 0 = 0 gives ranks 1 and 1. On x+y = 30 the nonnegative integer pairs run from (0,30) to (30,0), giving 31. A count for one product would resolve the split.",
    hint: "先不用分款，以單價乘總件數預測收入。|Ignore the split and predict revenue from unit price and total sales.",
    try: "兩種貨袋各重 2 kg，共 6 袋、12 kg。再得體積記錄 16 L，每袋體積分別為 2 L 和 4 L。新增記錄有用嗎？|Two bag types each weigh 2 kg. Six bags weigh 12 kg. A new record gives 16 L total, with 2 L and 4 L per bag by type. Does it help?",
    answer: "重量式只是 x+y = 6 的兩倍，原有 7 個非負整數配搭。加入 2x+4y = 16，扣 2 倍件數式得 2y = 4，故 y = 2、x = 4 袋。體積可相加時，這項資料能區分兩款。|Weight merely doubles x+y = 6, leaving 7 nonnegative integer pairs. Add 2x+4y = 16. Subtract twice the count for 2y = 4, so y = 2 and x = 4 bags. Additive volumes distinguish the two types.",
    pitfall: "0 = 0 只說這一行沒有新資訊。是否唯一還要數其他主元。|A row giving 0 = 0 contributes no information. Count the other pivots before deciding uniqueness.",
    change: "把總件數設為 0，再測收入為 0。此時無限多個實數解中有多少個非負整數解？|Set the count to 0 and test revenue 0. How many of the infinitely many real solutions are nonnegative integer pairs?",
    code: `count = 30
for revenue in [114, 120, 4*count]:
    gap = revenue-4*count
    pairs = [(i,count-i) for i in range(count+1)
             if 4*i+4*(count-i)==revenue]
    print(revenue, gap, 1, 1+int(gap!=0), len(pairs))`,
  },
  {
    ask: "小包重 1 kg、大包重 2 kg。計數器報 5 包，磅報 8 kg。若每天都要反推，能否預先寫一張還原表？|Small packs weigh 1 kg and large ones 2 kg. Instruments report 5 packs and 8 kg. Can we prepare one recovery table for daily use?",
    idea: "逆矩陣把輸出還原為輸入。若兩列平行或有零列，兩列張成的平行四邊形面積為零，無法辨認所有輸入。二乘二矩陣 $\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}$ 的有向面積為行列式 ad−bc，非零才可逆。|An inverse recovers inputs from outputs. Parallel columns or a zero column enclose zero area and cannot distinguish all inputs. For $\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}$ the signed area is the determinant ad−bc. A nonzero value is required and sufficient for invertibility.",
    work: "令總包數 n、重量 w，解 x+y = n 和 x+2y = w，得 y = w−n、x = 2n−w。右邊分別代 (1,0)、(0,1) 得兩列 (2,−1)、(−1,1)。核對 $\\begin{pmatrix}1&1\\\\1&2\\end{pmatrix}\\begin{pmatrix}2&-1\\\\-1&1\\end{pmatrix}=\\begin{pmatrix}1&0\\\\0&1\\end{pmatrix}$。代 (5,8) 得小包 2、大包 3。|For count n and weight w, solve x+y = n and x+2y = w to get y = w−n and x = 2n−w. Inputs to recovery (1,0) and (0,1) give columns (2,−1) and (−1,1). Check $\\begin{pmatrix}1&1\\\\1&2\\end{pmatrix}\\begin{pmatrix}2&-1\\\\-1&1\\end{pmatrix}=\\begin{pmatrix}1&0\\\\0&1\\end{pmatrix}$. Using (5,8) recovers 2 small and 3 large packs.",
    hint: "保留總包數和重量作字母，從重量式減去每包 1 kg 的基本重量。|Keep totals symbolic and subtract the baseline of 1 kg per pack from the weight.",
    try: "兩個儀器量出 x+y = 9 和 2x+2y = 18。若把第二個改為量 x−y = 3，哪套能還原 x、y？|Sensors give x+y = 9 and 2x+2y = 18. Replace the second with x−y = 3. Which system recovers both values?",
    answer: "原行列式 1×2−1×2 = 0，第二式重複資訊。新行列式 1×(−1)−1×1 = −2。兩式相加得 2x = 12，故 x = 6、y = 3。兩者須在相同尺度量度。|The original determinant 1×2−1×2 = 0 reflects redundant information. The new determinant is 1×(−1)−1×1 = −2. Adding the equations gives 2x = 12, so x = 6 and y = 3 in compatible units.",
    pitfall: "求逆所用的單位向量只是代數工具，無須代表真實訂單。還原後的包數卻要能交付。|Basis vectors for inversion are algebraic tools and need not describe possible orders. Recovered pack counts must be feasible.",
    change: "把總重量改為 11 kg，檢查有唯一實數解是否保證訂單可行。|Use 11 kg in total. Does a unique real solution guarantee a feasible order?",
    code: `n, w = 5, 8
A, B = [[1,1],[1,2]], [[2,-1],[-1,1]]
def times(m,v):
    return [sum(x*y for x,y in zip(row,v)) for row in m]
print([times(A,col) for col in zip(*B)])
print(times(B,[n,w]), [n-(w-n), w-n])
for total in [n,w]:
    print("same weight", total, "many" if total==n else "inconsistent")`,
  },
  {
    ask: "賣出 30 件商品，實際兩款各 15 件。方案甲單價為 3、5 元，乙為 3、3.1 元。若收入記多了 1 元，哪種反推較不穩定？|Thirty sales split evenly. Prices are 3 and 5 in plan A, 3 and 3.1 in B. Which inferred split is less stable if revenue is overstated by 1?",
    idea: "總數 n 固定時，第二款每多一件便取代一件第一款，收入改變恰為差價。令價格為 p、q，則收入 R = pn+(q−p)y，故 y 的變動為收入變動除以差價，前提是差價非零。|With fixed total n, adding one second item replaces one first item. Revenue changes by the price gap. At prices p and q, R = pn+(q−p)y, so a revenue change divided by the nonzero gap gives the change in y.",
    work: "甲原收入 120 元，錯記 121 時 y = (121−90)÷2 = 15.5，多 0.5 件，整數檢查會示警。乙原收入 91.5 元，錯記 92.5 時 y = (92.5−90)÷0.1 = 25，多 10 件。乙仍能精確代回錯誤紀錄，應另查分款條碼。|A earns 120. Recording 121 gives y = (121−90)÷2 = 15.5, high by 0.5 and caught by integrality. B earns 91.5. Recording 92.5 gives y = (92.5−90)÷0.1 = 25, high by 10. B still fits the faulty record exactly. Check product barcodes independently.",
    hint: "把兩種方案中換一件商品帶來的收入差寫在一起。|Compare the revenue increments from switching one item under each plan.",
    try: "兩種容器各裝 500、520 mL，總數固定。量度總量誤差最多 60 mL。反推大容器數最多偏離多少？若改用每個相差 100 g 的空重，總重誤差最多 20 g 呢？|Two containers hold 500 and 520 mL, with fixed total count. Volume error is at most 60 mL. Bound the error in the larger count. What if empty weights differ by 100 g and total weighing error is at most 20 g?",
    answer: "容量法偏差至多 60÷20 = 3 個。空重法偏差至多 20÷100 = 0.2 個，可四捨五入還原整數。後者要求總件數準確、各款空重固定且無其他誤差。|Volume gives a bound of 60÷20 = 3 containers. Empty weight gives 20÷100 = 0.2, allowing recovery by rounding. This assumes exact total count, fixed empty weights and no other errors.",
    pitfall: "代回差額接近零只說明符合手上的數據，仍要檢查輸入稍變時解會移動多少。|Small residuals show agreement with the recorded data. Test how far the solution moves when the data change.",
    change: "把第二款價格 3.1 元改成 3.5 元，預測同一元誤差帶來的件數偏差。|Change 3.1 to 3.5. Predict the count error for the same revenue error of 1.",
    code: `for q in [5, 3.1]:
    base = 15*(3+q)
    for e in [-1,0,1]:
        r = base+e
        y = (r-90)/(q-3)
        residual = 3*(30-y)+q*y-r
        print(q,e,round(y,3),round(y-15,3),round(residual,6))`,
  },
  {
    ask: "印刷室按「海報、書籤」記錄。每張海報用紙 3 張、墨 2 mL，每張書籤用紙 1 張、墨 1 mL。收到書籤 5 張和海報 2 張的訂單。預計耗量是多少？若庫房只報耗紙 11 張、耗墨 9 mL，能否還原訂單？|Each poster uses 3 sheets and 2 mL ink. Each bookmark uses 1 sheet and 1 mL. The shop records posters before bookmarks. An order lists 5 bookmarks and 2 posters. Predict use. Could a store record of 11 sheets and 9 mL recover the order?",
    idea: "先自己為行、列和每一格定義單位。已知配置便沿用量表累加。只知總量時先檢查有多少獨立記錄，再反推，最後按原表逐件驗算。|Label rows, columns and units first. With counts known, add contributions along the usage table. With only totals, count independent records before working backwards. Verify against the original descriptions.",
    work: "紙、墨為行，海報、書籤為列。$\\begin{pmatrix}3&1\\\\2&1\\end{pmatrix}\\begin{pmatrix}2\\\\5\\end{pmatrix}=\\begin{pmatrix}11\\\\9\\end{pmatrix}$。反推由 3x+y = 11 減 2x+y = 9 得 x = 2，再得 y = 5。核對紙 6+5 = 11 張、墨 4+5 = 9 mL。若只記紙量，(1,8) 也可行。|Rows are paper and ink. Columns are posters and bookmarks. $\\begin{pmatrix}3&1\\\\2&1\\end{pmatrix}\\begin{pmatrix}2\\\\5\\end{pmatrix}=\\begin{pmatrix}11\\\\9\\end{pmatrix}$. Subtract 2x+y = 9 from 3x+y = 11 for x = 2, then y = 5. Check paper 6+5 = 11 sheets and ink 4+5 = 9 mL. With paper alone, (1,8) also fits.",
    hint: "先遮住庫房數據，口述每件產品的耗用，再排列訂單數量。|Cover the stock record first. Name each product's usage before ordering the counts.",
    try: "包裝部有三款箱。甲用 2 張紙、1 米繩，乙用 1 張紙、2 米繩，丙用 3 張紙、3 米繩。工單寫「丙 1、乙 2、甲 1」。按甲乙丙排序，交出用量表及總量。只憑總量能否確認原工單？|Box A uses 2 sheets and 1 m cord, B uses 1 sheet and 2 m, C uses 3 sheets and 3 m. The order reads C 1, B 2, A 1. In A-B-C order, give the table and totals. Do the totals confirm this exact order?",
    answer: "按紙、繩為行，用量表為 $\\begin{pmatrix}2&1&3\\\\1&2&3\\end{pmatrix}$，乘直向量 (1,2,1) 得紙 2+2+3 = 7 張、繩 1+4+3 = 8 米。丙列等於甲乙兩列之和，換成 (2,3,0) 或 (0,1,2) 也得 (7,8)。紙量只容許丙箱 0、1、2 個，這三種安排已列盡。再查丙箱數或總箱數便能區分。|Paper and cord form rows of $\\begin{pmatrix}2&1&3\\\\1&2&3\\end{pmatrix}$. Multiplying by column (1,2,1) gives 2+2+3 = 7 sheets and 1+4+3 = 8 m. Column C equals A plus B. Both (2,3,0) and (0,1,2) also give (7,8). Paper limits C to 0, 1 or 2, and each choice fixes A and B. Check C count or total boxes to distinguish the three.",
    pitfall: "若程式和手算都抄錯同一個次序，兩者仍會吻合。核對時從原始產品名稱重新計算。|Hand and computer results can agree after the same ordering mistake. Recompute from original product names.",
    change: "把書籤數改為 2，預測交換次序的錯誤會否仍被數值測試發現。|Change bookmarks to 2. Will the numerical test still reveal a swap?",
    code: `order = {"bookmark": 5, "poster": 2}
a = [[3,1],[2,1]]
p, b = order["poster"], order["bookmark"]
manual = [3*p+b, 2*p+b]
for labels in [("poster","bookmark"),("bookmark","poster")]:
    q = [order[k] for k in labels]
    totals = [sum(x*y for x,y in zip(row,q)) for row in a]
    print(labels, totals, totals == manual)
paper, ink = manual
x = paper-ink
print(x,ink-2*x)`,
  },
]
