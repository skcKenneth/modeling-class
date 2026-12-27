export default [
  {
    "ask": "水泵每小時送水 900 公升。流速增加 20% 後，6 分鐘送多少水？|A pump delivers 900 L per hour. After a 20% increase, how much in six minutes?",
    "hint": "把一小時分成 60 份。增幅以原流速為基準。|Split an hour into 60 minutes. Use the original rate as the base.",
    "idea": "單位速率是總量除以時間，分母不可為零。每 100 份增加 20 份，倍率是 1.2。|Divide volume by nonzero time. Each 100 parts becomes 120, a factor of 1.2.",
    "work": "900 ÷ 60 = 15 公升／分鐘。增加後每分鐘 15 × 1.2 = 18 公升。若全程穩定，六分鐘得 18 × 6 = 108 公升。|900 ÷ 60 = 15 L/min. The new rate is 15 × 1.2 = 18 L/min. At a steady rate, 18 × 6 = 108 L.",
    "code": "hourly = 900\ngain = 0.20\nprint(hourly / 60 * (1 + gain) * 6)",
    "change": "把增幅改為 −0.2，先估會否少於原本六分鐘的水量。|Set gain to −0.2. Should volume fall below the original six-minute amount?",
    "pitfall": "每小時的數值直接乘分鐘會放大 60 倍。|Multiplying an hourly rate by minutes overstates the amount by a factor of 60.",
    "try": "機器每小時包裝 480 件，速度下降 25%。十分鐘可包裝多少件？|A machine packs 480 items an hour. Its rate drops by 25%. How many items in ten minutes?",
    "answer": "480 ÷ 60 × 0.75 × 10 = 60 件，假設沒有停機。|480 ÷ 60 × 0.75 × 10 = 60 items, assuming no downtime."
  },
  {
    "ask": "租車收 8 元登記費及每小時 3 元，只租 1 至 4 個完整小時。寫成函數，兩小時多少錢？|Hire costs 8 to register plus 3 per hour. Only one to four whole hours are allowed. Write the function and price two hours.",
    "hint": "分開只付一次和隨時數改變的費用。|Separate the fixed and hourly costs.",
    "idea": "函數給每個容許輸入一個確定輸出。容許輸入的集合叫定義域。橫軸放輸入，縱軸放輸出。|A function assigns one output to each allowed input. These inputs form its domain. Plot inputs horizontally and outputs vertically.",
    "work": "C(t)=8+3t。代入得 (1,11)、(2,14)、(3,17)、(4,20)，圖上是四個點。兩小時收 14 元。|C(t)=8+3t. Substitution gives four points (1,11), (2,14), (3,17), (4,20). Two hours cost 14.",
    "code": "for t in range(1, 5):\n    print(t, 8 + 3*t)",
    "change": "取消固定費。哪些點的高度會改變？|Remove the fixed fee. Which points change height?",
    "pitfall": "即使算式可代入 1.5，規則也未必允許。|The formula accepts 1.5 but the rental terms do not.",
    "try": "偏離中心 x 米的損失為 L(x)=2+x²，範圍 −3 至 3 米。比較 −2 與 2，可選 4 米嗎？|Loss is L(x)=2+x² for offsets from −3 to 3 metres. Compare −2 and 2. Is 4 m admissible?",
    "answer": "L(−2)=2+(−2)²=6，L(2)=6。不同輸入可以同分。4 超出定義域。|L(−2)=2+(−2)²=6 and L(2)=6. Different inputs can share an output. Four lies outside the domain."
  },
  {
    "ask": "第 2 分鐘有 32 公升水，第 5 分鐘有 20 公升。兩點連線有多斜？|A tank has 32 L at minute 2 and 20 L at minute 5. Find the slope.",
    "hint": "兩個坐標用同一次序相減。|Subtract in the same order for both coordinates.",
    "idea": "斜率是縱向改變除以橫向改變。負值表示向右走時高度下降。垂直線的橫向改變為零，斜率無定義。|Slope is rise over run. A negative slope falls towards the right. Vertical lines have zero run and undefined slope.",
    "work": "縱向 20−32=−12 公升，橫向 5−2=3 分鐘。斜率 −12/3=−4 公升／分鐘。倒轉次序仍得 12/(−3)=−4。|Rise is 20−32=−12 L and run is 5−2=3 min. Slope is −4 L/min. Reverse both orders to get 12/(−3)=−4 again.",
    "code": "x1,y1 = 2,32\nx2,y2 = 5,20\nprint((y2-y1)/(x2-x1) if x2 != x1 else \"vertical\")",
    "change": "把 x2 改成 2，檢查同一時間兩個讀數能否用來估速率。|Set x2 to 2. Can two readings at the same time measure a rate?",
    "pitfall": "兩點只能直接決定平均變化率。|Two points alone determine only the average rate.",
    "try": "快遞 2 公里收 14 元，5 公里收 23 元。按直線預測 6 公里，實收 28 元，差多少？|A courier charges 14 for 2 km and 23 for 5 km. Predict 6 km with a line. Compare with an actual price of 28.",
    "answer": "每公里增加 (23−14)/(5−2)=3 元。預測 23+3=26 元，低估 2 元。可能有分段收費。|The slope is (23−14)/(5−2)=3 per km. Prediction 23+3=26 is low by 2. A new tariff band might explain this."
  },
  {
    "ask": "正方形地磚邊長由 3 增至 3+h 米。每增加一米邊長，平均多出多少面積？|A square tile grows from side 3 to 3+h metres. Find the average extra area per metre of side added.",
    "hint": "把新增面積分成兩條長方形及一個小正方形。|Split the added area into two strips and a little square.",
    "idea": "展開 (x+h)² = x²+2xh+h²，兩條長方形各佔 xh。約分要分子和分母有共同因子。配方則是把這個過程倒過來。|Expanding (x+h)² gives x²+2xh+h² since each strip has area xh. Only common factors cancel. Completing the square reverses the expansion.",
    "work": "新增 (3+h)²−9=6h+h²=h(6+h)。除以 h 得 6+h 平方米／米，原比值要求 h≠0。當 h=0.5，得 6.5。|Added area is (3+h)²−9=6h+h²=h(6+h). Dividing by h gives 6+h m²/m for nonzero h. With h=0.5 this gives 6.5.",
    "code": "h = 0.5\nprint(((3+h)**2-9)/h, 6+h)",
    "change": "把 h 改為 0.1，核對兩種算法。|Set h to 0.1 and compare both calculations.",
    "pitfall": "(3+h)² 不是 9+h²，兩條長方形不可漏。|Writing only 9+h² omits both strips.",
    "try": "生產 x 批的誤差為 x²−6x+13。配方找最低分，再展開驗算。|A loss score for x batches is x²−6x+13. Complete the square to minimise it, then expand to check.",
    "answer": "一半的一次項係數為 −3，加減 9 得 (x−3)²+4。平方最少為零，x=3 時得 4。展開常數為 9+4=13。|Half of −6 is −3. Add and subtract 9 to obtain (x−3)²+4. At x=3 the square vanishes and the minimum is 4. Expansion restores 9+4=13."
  },
  {
    "ask": "兩款票價分別為 3 元和 5 元，賣 10 張共收 38 元。各賣多少？|Tickets cost 3 or 5. Ten bring in 38. How many of each?",
    "hint": "假設全是平票，再看每換一張多收多少。|Start with all cheap tickets. How much does one upgrade add?",
    "idea": "等式兩邊要做相同運算。兩條等式相減可消去同係數的未知量。二次方程 ax²+bx+c=0（a≠0）可配方成 (2ax+b)²=b²−4ac，右邊為負時沒有實根，否則取正負平方根再解一次式。|Apply the same operation on both sides. Subtract equations to eliminate equal coefficients. For ax²+bx+c=0 with a≠0, completing the square gives (2ax+b)²=b²−4ac. A negative right side has no real roots. Otherwise take both signs of the square root and solve.",
    "work": "x+y=10，3x+5y=38。第二式減第一式的三倍得 2y=8，故 y=4、x=6。代入 18+20=38。|From x+y=10 and 3x+5y=38 subtract three times the first equation from the second. Then 2y=8, so y=4 and x=6. Check 18+20=38.",
    "code": "for y in range(11):\n    x = 10-y\n    if 3*x + 5*y == 38: print(x,y)",
    "change": "改成 39 元，解釋為何找不到組合。|Try revenue 39. Explain why there is no match.",
    "pitfall": "計出小數後直接取整會改變收入。|Rounding a fractional answer changes revenue.",
    "try": "花圃寬 x 米，長比寬多 2 米，面積 24 平方米。列式並篩選答案。|A 24 m² garden has width x and length x+2 metres. Solve and filter the roots.",
    "answer": "x(x+2)=24，移項得 (x+6)(x−4)=0。寬度必須為正，故取 4 米，長 6 米。|x(x+2)=24 gives (x+6)(x−4)=0. Width must be positive. Select 4 m and verify length 6 m."
  },
  {
    "ask": "水箱原有 30 公升，每分鐘流出 3 公升。至少要保留 12 公升，可開閥多久？|A tank starts at 30 L and loses 3 L/min. How long can it run while retaining at least 12 L?",
    "hint": "先寫剩餘量。「至少」容許等號。|Write what remains. At least includes equality.",
    "idea": "數線上乘負數會反轉次序。實心端點代表包含該值，空心則排除。絕對值表示離零的距離。|Multiplication by a negative number reverses order. Filled endpoints include the boundary and open endpoints exclude it. Absolute value measures distance from zero.",
    "work": "30−3t≥12，故 −3t≥−18。除以 −3 得 t≤6。時間非負，範圍是 [0,6] 分鐘。第 6 分鐘仍有 12 公升。|30−3t≥12 gives −3t≥−18. Divide by −3 to get t≤6. Time is nonnegative so the interval is [0,6] minutes. At 6 minutes 12 L remain.",
    "code": "for t in (0, 5.9, 6, 6.1):\n    print(t, 30-3*t >= 12)",
    "change": "提高保留量至 15 公升，重試新端點前後。|Raise the reserve to 15 L and test around the new boundary.",
    "pitfall": "只試一個允許值不能確定整段範圍。|One feasible point does not establish the full interval.",
    "try": "貨品重量與 50 克相差少於 2 克，列出範圍。48 克合格嗎？|Mass must differ from 50 g by less than 2 g. Find the interval. Does 48 g pass?",
    "answer": "−2 < x−50 < 2，兩邊加 50 得 48 < x < 52。48 克剛好相差 2 克，不合格。|−2 < x−50 < 2 gives 48 < x < 52. Exactly 48 g misses by 2 g and fails."
  },
  {
    "ask": "資料量每期倍增，從 5 GB 變成 40 GB 需幾期？|Data doubles each period. How many periods take 5 GB to 40 GB?",
    "hint": "先求末值是初值的多少倍。|Divide the final size by the initial size.",
    "idea": "同底冪相乘時指數相加，因為乘法因子相連。設 n 為正整數。正底 a 有 a⁰=1，a⁻ⁿ=1/aⁿ，a^(1/n) 是正 n 次根。若 a≠1，logₐ x 是令 a 的該次方等於 x 的指數，x 必須為正。|Multiplying powers of the same base joins factors and adds exponents. For positive integers n and a positive base a, a⁰=1, a⁻ⁿ=1/aⁿ and a^(1/n) is its positive nth root. For a≠1, logₐ x is the exponent giving x, with x positive.",
    "work": "5 × 2ⁿ = 40，故 2ⁿ = 8 = 2³，需 3 期。乘積取對數變成相加，冪次變成倍數。用自然對數 ln（底 e）可得 n ln 2 = ln 8，即 n = ln 8 / ln 2。|5 × 2ⁿ = 40 gives 2ⁿ = 8 = 2³, or 3 periods. Logs turn products into sums and powers into multiples. Using natural logs (base e) gives n ln 2 = ln 8, hence n = ln 8 / ln 2.",
    "code": "from math import log, ceil\ntarget = 40\nn = log(target/5)/log(2)\nprint(n, ceil(n))",
    "change": "改為 45 GB，比較實數解與最少完整期數。|Use 45 GB and compare the real solution with the first whole period.",
    "pitfall": "固定倍增不能每期只加 5 GB。取對數之前先用相同單位相除。|Doubling differs from adding 5 GB each period. Take logs of ratios in matching units.",
    "try": "每期剩 80%，何時首次不多於原量的一半？|With 80% remaining each period, when does the amount first reach half or less?",
    "answer": "0.8³=0.512，0.8⁴=0.4096。因為逐期減少，首次在第 4 期。連續解 ln(0.5)/ln(0.8) 約 3.11。|0.8³=0.512 and 0.8⁴=0.4096. The sequence decreases, so period 4 is first. The continuous solution ln(0.5)/ln(0.8) is about 3.11."
  },
  {
    "ask": "圖上花園長 4 cm、寬 3 cm，比例尺 1:200。實際面積和對角線長多少？|A garden measures 4 cm by 3 cm on a 1:200 plan. Find the real area and diagonal.",
    "hint": "1 cm 代表 200 cm。先把兩條邊換成米。|One centimetre represents 200 cm. Convert both sides to metres.",
    "idea": "長方形面積是長乘寬，對角線把它分成兩個等面積三角形。直角三角形斜邊長的平方是兩直角邊平方和。半徑 r 的圓剪成小扇形交錯拼合，近似底 πr、高 r 的長方形，面積 πr²。|Rectangle area is length times width. Its diagonal makes two equal-area triangles. In a right triangle the hypotenuse squared equals the sum of squared legs. Alternating narrow circle sectors approach a rectangle of width πr and height r, giving πr².",
    "work": "實長 8 m、寬 6 m，面積 48 m²，對角線 √(8²+6²)=10 m。長度放大 200 倍，面積放大 200² 倍。|Actual sides are 8 m and 6 m. Area is 48 m² and diagonal √(8²+6²)=10 m. Length scales by 200 and area by 200².",
    "code": "from math import hypot\nk = 200 / 100\nprint(4*3*k**2, hypot(4*k, 3*k))",
    "change": "改為比例尺 1:400，預測面積和斜距各放大多少。|Use 1:400. Predict the two different scale factors.",
    "pitfall": "計算面積前要把長度單位統一。|Use the same length units before multiplying.",
    "try": "梯形水池兩條平行邊 4 m、10 m，相距 3 m。用兩個相同梯形拼合求一個的面積。|A trapezoidal pond has parallel sides 4 m and 10 m, separated by 3 m. Pair two copies to find one area.",
    "answer": "倒轉一個拼成底 14 m、高 3 m 的平行四邊形，單個面積 14 × 3 ÷ 2 = 21 m²。|Rotate one copy to make a parallelogram of base 14 m and height 3 m. One area is 14 × 3 ÷ 2 = 21 m²."
  },
  {
    "ask": "甲組 2 人平均等候 4 分鐘，乙組 8 人平均 9 分鐘。合併後平均多久？|Two people average 4 minutes of waiting and eight average 9. Find the combined mean.",
    "hint": "先算各組總人分鐘。|Reconstruct total person-minutes for each group.",
    "idea": "平均數把總量均分。組別大小不同，還原總量時每個組平均要乘人數，權重就是各組人數佔比。|A mean shares a total equally. Multiply group means by counts to recover totals. The weights are each group’s share of people.",
    "work": "2 × 4 + 8 × 9 = 80 人分鐘。80 ÷ (2+8) = 8 分鐘，較接近人數多的乙組。|2 × 4 + 8 × 9 = 80 person-minutes. Divide by 10 for 8 minutes, closer to the larger group’s mean.",
    "code": "n = [2,8]\navg = [4,9]\nprint(sum(i*j for i,j in zip(n,avg))/sum(n))",
    "change": "對調兩組人數，看看平均值向哪邊移。|Swap the counts. Which way does the mean move?",
    "pitfall": "(4+9)/2 給兩組相同權重，未反映每人一票。|The simple mean of group averages weights groups equally regardless of size.",
    "try": "四個窗口的輪候人數為 0、6、漏記、12。已觀察平均是多少？能代表四個窗口嗎？|Four queues have counts 0, 6, missing, 12. Find the observed mean. Does it represent all four?",
    "answer": "零是有效觀察。已知三個平均 (0+6+12)/3=6 人。漏記原因不明，無法確定四個窗口的平均。|Zero is observed. The mean is (0+6+12)/3=6 people. The missing count prevents an exact four-window mean."
  },
  {
    "ask": "庫存 5 件，訂單依次為 3、4、2 件，整單能供貨才扣減。逐次剩多少？|Start with five items. Orders are 3, 4 and 2. Fill only whole orders. Trace the stock.",
    "hint": "每次先寫舊存量，再判斷是否足夠。|Write the old stock before deciding whether to fill an order.",
    "idea": "變數保存目前值，列表保存次序。for 逐項取值，if 只在條件成立時執行縮排內的語句。函式接收輸入，return 把結果交回。|Variables store current values and lists preserve order. A for loop takes each item. An if statement runs its indented block when true. A function receives inputs and returns a result.",
    "work": "5≥3，扣至 2。2<4，拒絕並維持 2。2≥2，扣至 0。已供 5 加剩餘 0 等於初值。|5≥3 leaves 2. Since 2<4 reject the second order, leaving 2. Then 2≥2 leaves zero. Five supplied plus zero left matches the start.",
    "code": "def fill(stock, order):\n    if stock >= order:\n        return stock - order\n    return stock\n\nstock = 5\nfor order in [3, 4, 2]:\n    stock = fill(stock, order)\n    print(order, stock)",
    "change": "交換首兩張訂單，先寫預測，再執行核對。|Swap the first two orders. Predict before running.",
    "pitfall": "等號會影響剛好足夠的交易。把 print 移出迴圈只會顯示最後一次。|Equality matters for an exact fill. Moving print outside the loop shows only the last step.",
    "try": "車上有 7 個空位。依次有 4、5、3 人的小組，全組能上才放行。若用 > 代替 ≥，結果有何不同？|Seven seats remain. Groups of 4, 5 and 3 board only if the whole group fits. What changes if > replaces ≥?",
    "answer": "正確剩位依次是 3、3、0。嚴格大於會拒絕最後一組，留下 3 個空位。|Correct remaining counts are 3, 3, 0. A strict comparison rejects the final group and leaves three seats."
  }
]
