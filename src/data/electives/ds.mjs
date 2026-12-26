// Keep translations together and preserve TeX backslashes.
const t = strings => String.raw(strings).split('¦')
function lesson(title, lead, ...parts) {
  const [example, exercise, hint] = parts.splice(-3)
  return { title, lead, steps: parts, example, exercise, hint }
}
const chapter = (title, prep, lessons, code) => ({ title, prep, lessons, code })

export default [
  chapter(t`先分清狀態、規則和時間¦State, rule and time`,
    t`能代入函數、讀坐標圖及跟着 Python 迴圈更新數值。¦Evaluate a function, read a graph and trace a Python loop.`, [
    lesson(t`入貨的一刻與流動的每一刻¦Weekly deliveries and continuous inflow`,
      t`星期一的庫存表和水缸的液位計都記錄存量。甚麼時候可以問「半週後有多少」？¦A Monday inventory and a tank gauge both record stocks. When can we ask how much remains half a week later?`,
      t`令 $x_n$ 為第 $n$ 週收貨後的件數。每週用去 3 件再補 8 件，貨量充足時 $x_{n+1}=x_n+5$。週內的用量分布尚未指定。¦Let $x_n$ count items just after delivery in week $n$. Use three and add eight each week. With sufficient stock, $x_{n+1}=x_n+5$. We have yet to specify when items are used.`,
      t`水缸以每週 8 升流入、3 升流出。流量恆定且沒有溢流時，任意時段都有 $\Delta V=5\Delta t$，時間以週計。¦Water enters at eight and leaves at three litres per week. With constant flows and no overflow, $\Delta V=5\Delta t$ for any interval measured in weeks.`,
      t`由 20 起步，兩個讀數一週後同為 25。半週時水有 22.5 升，貨物若尚未補給則最多只有 20 件。¦Starting at 20, both readings reach 25 after one week. Halfway through, the tank holds 22.5 litres while at most 20 items remain before delivery.`,
      t`缸容量為 32 升。何時要修改規則？庫存表需要相同的限制嗎？¦The tank holds 32 litres. When must the rule change? Would inventory need the same restriction?`,
      t`先解 $20+5t=32$，再查倉庫有沒有容量上限。¦Solve $20+5t=32$ and check whether the warehouse has a capacity limit.`),
    lesson(t`重複一次更新¦Iterating an update`,
      t`有了今天的讀數，還需要甚麼才能預測明天？¦What else do we need to predict tomorrow from today’s reading?`,
      t`狀態 $x_n$ 和已知規則 $F$ 決定下一步。每週淨增量 $p$ 是規則中的參數。儀表若只顯示整箱數，觀測量為 $y_n=\lfloor x_n/10\rfloor$。¦The state $x_n$ and a known rule $F$ determine the next step. Weekly net gain $p$ is a parameter. A display counting full boxes observes $y_n=\lfloor x_n/10\rfloor$.`,
      t`$F(x)=x+p$，所以 $F(F(x))=x+2p$。假設 $x_n=x_0+np$，再加 $p$ 便得到下一期公式。這是函數複合。¦With $F(x)=x+p$, we have $F(F(x))=x+2p$. If $x_n=x_0+np$, adding $p$ gives the formula for the next week. This is function composition.`,
      t`$p=5$ 時，21 件和 29 件都顯示 2 箱，下週卻分別顯示 2 箱和 3 箱。箱數遺失了零頭。¦With $p=5$, both 21 and 29 items display two boxes. Next week they display two and three. The display loses the remainder.`,
      t`補貨量在 6 和 10 件之間輪流轉換。如何擴充狀態，讓規則每步相同？¦Deliveries alternate between six and ten. Extend the state so the same rule applies at every step.`,
      t`另記下下一次輪到哪個數量。¦Keep track of which delivery comes next.`),
    lesson(t`查出錯開一週的資料¦Detect a one-week shift`,
      t`同一張表可以回答兩個問題。存量如何隨時間改變？相鄰兩次讀數有何關係？¦One table answers two questions. How does inventory vary with time? How does one reading predict the next?`,
      t`先存 $x_0$，再更新 8 次。時間圖有 9 點，橫軸是週數。把 view 改成 1，橫軸變為本週存量，縱軸為下週存量。¦Store $x_0$ before eight updates. The time plot has nine points with week on the horizontal axis. Set view to 1 to put this week’s stock on the horizontal axis and next week’s on the vertical axis.`,
      t`逐對計算 $x_{n+1}-x_n-p$。只看直線斜率可能錯過索引錯位，還要查截距和配對數。¦Compute $x_{n+1}-x_n-p$ for each pair. Slope alone can miss an index error. Check the intercept and pair count too.`,
      t`$p=5$ 時，首個時間點為 $(0,20)$，首個配對為 $(20,25)$。若配成 $(20,30)$，殘差是 5。¦At $p=5$ the first time point is $(0,20)$ and the first pair is $(20,25)$. Pairing $(20,30)$ gives a residual of five.`,
      t`選 $p=0$，哪一項檢查仍能發現誤用了隔週配對？¦Set $p=0$. Which check can still detect a two-week pairing?`,
      t`數一數首尾各丟掉多少筆。¦Count the entries lost at each end.`)
  ], `p = 5
view = 0  # 0: week vs stock, 1: stock vs next stock
x = [20]
for n in range(8):
    x.append(x[-1] + p)
pairs = list(zip(x, x[1:]))
assert len(pairs) == 8 and all(abs(b-a-p) < 1e-9 for a,b in pairs)
print("week stock")
for n, a in enumerate(x):
    print(n, a)
    if view == 0:
        print("xy", n, a, "stock")
if view == 1:
    for a, b in pairs:
        print("xy", a, b, "dots:next")`),

  chapter(t`每期補貨能否維持存量？¦Can regular deliveries sustain inventory?`,
    t`第 0 章或共同基礎 4.1。¦Chapter 0 or Common Foundation 4.1.`, [
    lesson(t`先損耗還是先補貨？¦Does loss precede delivery?`,
      t`冷藏庫每週有部分食材變壞。若每次都補相同重量，庫存會一直增加嗎？¦Some refrigerated food spoils each week. Will stock grow indefinitely if deliveries always weigh the same?`,
      t`收貨後稱重 $x_n$ 公斤。下次收貨前保留比例 $a$，再補 $b$ 公斤。無缺貨、容量限制或其他流出時，$x_{n+1}=ax_n+b$。¦Weigh $x_n$ kilograms after delivery. A fraction $a$ remains before adding $b$ kilograms. With no shortage, capacity limit or other outflow, $x_{n+1}=ax_n+b$.`,
      t`要求 $0\le a\le1$、$b\ge0$、$x_0\ge0$，則每步仍非負。每期淨增是 $b-(1-a)x_n$，會隨現存重量改變。¦Require $0\le a\le1$, $b\ge0$ and $x_0\ge0$ to keep each state nonnegative. Net gain $b-(1-a)x_n$ depends on the stock already present.`,
      t`$a=0.8,b=10,x_0=60$，下一週有 58 公斤。若先加 10 再一起損耗，只剩 56 公斤。¦At $a=0.8,b=10,x_0=60$ next week’s stock is 58 kg. Adding ten before spoilage leaves only 56 kg.`,
      t`若每期另售 6 公斤，售貨在損耗後、補貨前，如何防止負存量？¦Six kilograms are also requested after spoilage and before delivery. How can the rule prevent negative inventory?`,
      t`銷量不能超過當時剩餘的重量。¦Sales cannot exceed the weight remaining at that instant.`),
    lesson(t`從偏差證明收斂¦Prove convergence through deviations`,
      t`每週都不變的重量 $x^*$ 需要恰好補回損耗。起點稍有不同會怎樣？¦At a fixed stock $x^*$ the delivery replaces precisely the loss. What happens from a different start?`,
      t`解 $x^*=ax^*+b$，若 $a\ne1$ 則 $x^*=b/(1-a)$。兩式相減得 $e_{n+1}=ae_n$，其中 $e_n=x_n-x^*$。¦Solve $x^*=ax^*+b$. If $a\ne1$, then $x^*=b/(1-a)$. Subtraction gives $e_{n+1}=ae_n$ with $e_n=x_n-x^*$.`,
      t`反覆代入得 $e_n=a^ne_0$。對所有起點收斂至同一固定點當且僅當 $|a|<1$。抽象遞推中 $a=-1$ 使非零偏差等幅反向，$|a|>1$ 使其放大。¦Iteration gives $e_n=a^ne_0$. All starts converge to one fixed point exactly when $|a|<1$. In the abstract recurrence $a=-1$ reverses a nonzero deviation at constant size and $|a|>1$ amplifies it.`,
      t`$a=1$ 時直接用 $x_n=x_0+nb$。若 $b=0$ 每點都固定，否則無固定點。$a=0$ 時一步就到 $b$。¦When $a=1$ use $x_n=x_0+nb$ directly. Every point is fixed for $b=0$, and none is fixed otherwise. For $a=0$ one step reaches $b$.`,
      t`$a=0.8,b=10$ 得 $x^*=50$。從 60 開始，兩週後的偏差為 $10(0.8)^2=6.4$ 公斤。¦With $a=0.8,b=10$ we get $x^*=50$. Starting at 60, the deviation after two weeks is $10(0.8)^2=6.4$ kg.`,
      t`若損耗率為 15%，每週補多少可維持 80 公斤？推導由零起步的公式。¦At 15% spoilage, what delivery sustains 80 kg? Derive the trajectory starting at zero.`,
      t`先求 $b$，再代入 $e_0=-80$。¦Find $b$ before substituting $e_0=-80$.`),
    lesson(t`多久進入一公斤誤差帶？¦How long to get within one kilogram?`,
      t`「回復得快」可以指每步縮小的比例，也可以指達標所需的週數。¦Fast recovery can mean the fraction of error removed per step or the weeks needed to meet a target.`,
      t`固定 $b=10$，把 p 設為保留比例。從 0、40 和 90 公斤起步，記錄首次達標的週數 $n$，條件為 $|e_n|\le1$。收縮保證進入後不再離開。¦Fix $b=10$ and set p to the retained fraction. Start at 0, 40 and 90 kg. Record the first $n$ with $|e_n|\le1$. Contraction keeps the stock inside thereafter.`,
      t`若 $0<a<1$ 且 $|e_0|>1$，所需週數為 $\lceil\log(1/|e_0|)/\log a\rceil$。改變 p 也會移動目標。¦For $0<a<1$ and $|e_0|>1$, the count is $\lceil\log(1/|e_0|)/\log a\rceil$. Changing p also shifts the target.`,
      t`$a=0.8$ 時從 40 開始，第 10 週仍差 1.074 公斤，第 11 週只差 0.859 公斤。¦At $a=0.8$ a start of 40 leaves a gap of 1.074 kg at week ten and 0.859 kg at week eleven.`,
      t`把誤差帶縮至 0.5 公斤。三個起點是否都要多等相同週數？¦Narrow the band to 0.5 kg. Do all three starts require the same extra wait?`,
      t`先比較實數時間差，再分別向上取整。¦Compare the real-valued delays before rounding each count up.`)
  ], `p = 0.8
assert 0 <= p < 1
target, band = 10 / (1-p), 1.0
print("target kg", round(target,8))
for start in (0, 40, 90):
    x, hit = start, None
    for n in range(151):
        if abs(x-target) <= band and hit is None:
            hit = n
        assert abs(x-target-p**n*(start-target)) < 1e-7
        print("xy", n, x, "start"+str(start))
        x = p*x + 10
    print(start, "first week:", hit if hit is not None else ">150")`),

  chapter(t`越積極調節越穩定嗎？¦Does stronger adjustment improve stability?`,
    t`第 1 章，補讀切線斜率。¦Chapter 1 and tangent slopes.`, [
    lesson(t`繁殖與擁擠的拉鋸¦Reproduction under crowding`,
      t`昆蟲每代更新一次。親代較多可產更多卵，幼蟲卻要分同一份食物。¦An insect population renews each generation. More adults lay more eggs, yet larvae share a fixed food supply.`,
      t`把密度標準化為 $0\le x\le1$。假設繁殖量為 $rx$，存活比例為 $1-x$，得到 $f(x)=rx(1-x)$。¦Scale density to $0\le x\le1$. Assume production $rx$ and survival fraction $1-x$ to obtain $f(x)=rx(1-x)$.`,
      t`在 $x=1/2$ 取得最大值 $r/4$，故 $0\le r\le4$ 能保留區間。$r=0$ 時只有零固定點。若 $r>0$，解 $f(x)=x$ 得 0 及 $1-1/r$。後者只在 $r>1$ 時落在正的容許區間內。¦At $x=1/2$ the maximum is $r/4$, so $0\le r\le4$ preserves the interval. At $r=0$ only zero is fixed. For $r>0$, solving $f(x)=x$ gives zero and $1-1/r$. The latter lies in the positive part of the interval only for $r>1$.`,
      t`$r=2.5$ 時 $0.5\to0.625\to0.586$。跨過 0.6 後又返回，交替幅度正在縮小。¦At $r=2.5$ we see $0.5\to0.625\to0.586$. The trajectory crosses 0.6 and returns with a smaller deviation.`,
      t`從 0.5 起，算 $r=3.2$ 的前四步。哪些數字看來會重現？¦Start at 0.5 and take four steps with $r=3.2$. Which values appear to recur?`,
      t`分開看奇數代與偶數代。¦Read odd and even generations separately.`),
    lesson(t`把兩步當成一步¦Treat two steps as one`,
      t`兩步回到原位的點也可能一步就回到原位。如何找出真正的二週期？¦A point returning in two steps might already return in one. How can we isolate genuine period two?`,
      t`展開後 $f^2(x)-x=(f(x)-x)Q(x)$，這裏 $f^2=f\circ f$，$Q=r^2x^2-r(r+1)x+r+1$。保留 $Q=0$ 的根並排除固定點。¦Expanding gives $f^2(x)-x=(f(x)-x)Q(x)$ with $f^2=f\circ f$ and $Q=r^2x^2-r(r+1)x+r+1$. Keep roots of $Q=0$ and exclude fixed points.`,
      t`$r>3$ 時兩根為 $(r+1\pm\sqrt{(r-3)(r+1)})/(2r)$。若固定點斜率絕對值小於 1，連續性及中值定理保證附近偏差收縮。大於 1 則局部擴張。¦For $r>3$ the roots are $(r+1\pm\sqrt{(r-3)(r+1)})/(2r)$. A fixed-point slope of magnitude below one contracts nearby deviations by continuity and the mean value theorem. Above one it expands them locally.`,
      t`正固定點斜率是 $2-r$。二週期則用鏈式法則得乘積 $f'(u)f'(v)=4+2r-r^2$。絕對值等於 1 時一階判據未定。¦The positive fixed point has slope $2-r$. For the two-cycle the chain rule gives $f'(u)f'(v)=4+2r-r^2$. Magnitude one leaves the first-order test inconclusive.`,
      t`$r=3.2$ 時兩點約為 0.513 和 0.799，兩點的斜率乘積為 $f'(u)f'(v)=0.16$。每兩步的小偏差約剩 16%。¦At $r=3.2$ the points are about 0.513 and 0.799. The product of their slopes is $f'(u)f'(v)=0.16$. Roughly 16% of a small deviation remains after two steps.`,
      t`求 $r>3$ 時二週期斜率判據給出的吸引區間。¦Find the attracting range certified by the slope test for $r>3$.`,
      t`解雙邊不等式 $-1<4+2r-r^2<1$。¦Solve $-1<4+2r-r^2<1$.`),
    lesson(t`蛛網圖會誤導嗎？¦When does a cobweb mislead?`,
      t`圖中看似封閉的矩形，可能只是一段衰減極慢的交替。¦An apparently closed rectangle can come from very slowly decaying alternation.`,
      t`由 $(x,x)$ 垂直走至 $(x,f(x))$，再水平回到對角線。改變 p 觀察矩形是縮小、固定還是分裂。¦Move vertically from $(x,x)$ to $(x,f(x))$, then horizontally to the diagonal. Change p and watch whether rectangles shrink, persist or split.`,
      t`對每個 $r$ 分別略去 30 和 600 步。用其後 20 步的最大一階與二階滯後差 $D_1,D_2$ 判讀。兩者都小時先考慮固定點。¦For each $r$ discard 30 and 600 steps in turn. Compare the maximum lag-one and lag-two differences $D_1,D_2$ over the next 20 steps. If both are small, consider a fixed point first.`,
      t`$r=2.99$ 的固定點斜率是 $-0.99$。線性近似下，30 步後仍保留約 $0.99^{30}=74\%$ 的偏差。¦The fixed-point slope at $r=2.99$ is $-0.99$. Linearization retains about $0.99^{30}=74\%$ of a deviation after 30 steps.`,
      t`加入 $r=3.45$。只看 $D_2$ 會漏掉哪種週期？加入另一個滯後量檢查。¦Add $r=3.45$. Which period could $D_2$ miss? Check another lag.`,
      t`試把滯後步數加倍。¦Try doubling the lag.`)
  ], `p = 3.2
assert 0 <= p <= 4
def f(x,r):
    return r*x*(1-x)
for i in range(101):
    z = i/100
    print("xy",z,f(z,p),"map")
    print("xy",z,z,"diagonal")
x = 0.23
print("xy",x,x,"orbit")
for i in range(28):
    y = f(x,p)
    print("xy",x,y,"orbit")
    print("xy",y,y,"orbit")
    x = y
for r in (2.99,3.01,p,3.5):
    for burn in (30,600):
        xs = [0.23]
        for i in range(burn+20):
            xs.append(f(xs[-1],r))
        assert min(xs) >= 0 and max(xs) <= 1
        d = [max(abs(xs[i]-xs[i-k]) for i in range(burn+1,burn+21)) for k in (1,2)]
        print("r burn D1 D2",r,burn,*[round(a,7) for a in d])`),

  chapter(t`系統會回到哪個狀態？¦Which state will the system approach?`,
    t`第 0 章，補讀變化率與方向場。¦Chapter 0, rates of change and direction fields.`, [
    lesson(t`有門檻的蓄水池¦A reservoir with a threshold`,
      t`水泵在水位過低時效率不足。能否用一個讀數判斷水池會補滿還是耗盡？¦A pump loses efficiency at low water levels. Can one reading tell us whether the reservoir will fill or empty?`,
      t`以容量比例 $x$ 為狀態。假設進水和用水共用調節因子 $g=x(1-x)$，兩端均關閘。進水為 $xg$，用水為 $ag$，其中 $0<a<1$。¦Use fill fraction $x$ as state. Suppose supply and use share a gate factor $g=x(1-x)$ that closes at both ends. Inflow is $xg$ and use is $ag$, where $0<a<1$.`,
      t`在相線標出 $\dot x=x(1-x)(x-a)$ 的三個零點。內部 $g>0$，故低於 $a$ 向左，高於門檻向右。¦Mark the three zeros of $\dot x=x(1-x)(x-a)$ on a phase line. Inside the interval $g>0$, so arrows point left below $a$ and right above it.`,
      t`$a=0.4$ 時，$x=0.2$ 的速率為 $-0.032$，$x=0.6$ 的速率為 $0.048$，單位為每單位時間的容量比例。¦At $a=0.4$ the rate at $x=0.2$ is $-0.032$ and at $x=0.6$ it is $0.048$ in fractions of capacity per time unit.`,
      t`若閘門關閉時仍有固定漏水量，哪些平衡會消失或移位？¦With constant leakage even when gates close, which equilibria disappear or shift?`,
      t`將速率曲線下移，另行處理空池邊界。¦Shift the rate curve down and treat the empty boundary separately.`),
    lesson(t`看箭頭判斷吸引力¦Read attraction from arrows`,
      t`在 $\dot x=f(x)$ 中，零點只說明可以停住。怎樣證明附近的水位會靠近它？¦In $\dot x=f(x)$ a zero permits rest. How can we prove that nearby levels approach it?`,
      t`設 $f$ 連續可微，零點左正右負。解的唯一性防止穿越平衡。兩側解單調且有界，極限若仍有非零速度，連續性會令速度大小有正下界，與收斂矛盾。¦Assume $f$ is continuously differentiable and positive just left of a zero and negative just right. Uniqueness prevents crossing. Trajectories are monotone and bounded. A nonzero rate at their limit would bound speed away from zero by continuity, contradicting convergence.`,
      t`箭頭反向則排斥。$f'(x^*)<0$ 保證兩側向內，$f'(x^*)>0$ 保證向外。端點只檢查容許的一側。¦Reversed arrows repel. A slope $f'(x^*)<0$ implies inward arrows and $f'(x^*)>0$ implies outward arrows. At a boundary check only the admissible side.`,
      t`$-x^3$ 和 $x^3$ 在原點斜率皆零，前者吸引，後者排斥。$x^2$ 則只從左側吸引。¦Both $-x^3$ and $x^3$ have zero slope at the origin. The first attracts and the second repels. The field $x^2$ attracts only from the left.`,
      t`畫 $\dot x=(x-1)^2(3-x)$ 的相線，分類每個平衡。¦Draw the phase line of $\dot x=(x-1)^2(3-x)$ and classify each equilibrium.`,
      t`平方因子過零時會改變符號嗎？¦Does a squared factor change sign at its zero?`),
    lesson(t`門檻附近要等多久？¦How long near the threshold?`,
      t`把初值畫在橫軸，觀察時刻的水量畫在縱軸。短期看似平坦的變化，會否持續？¦Plot initial fill horizontally and observed fill vertically. Will a nearly stationary short run persist?`,
      t`p 是門檻。在均勻網格外加入 $p\pm10^{-4}$，分別在時間 10 和 80 讀數。用半步長重算，以檢查數值誤差。¦Set the threshold with p. Add $p\pm10^{-4}$ to a uniform grid and read the levels at times 10 and 80. Repeat with half steps to check numerical error.`,
      t`零點附近 $\dot e\approx p(1-p)e$。偏差越小，逃離固定鄰域越慢。恰在門檻的理論軌跡永遠停留。¦Near the threshold $\dot e\approx p(1-p)e$. Smaller deviations take longer to escape a fixed neighbourhood. The exact threshold trajectory remains there forever.`,
      t`$p=0.5$ 時偏差由 $10^{-4}$ 放大至 $10^{-2}$ 的線性估計為 $\log(100)/0.25\approx18.4$。¦For $p=0.5$ the linear estimate for growth from $10^{-4}$ to $10^{-2}$ is $\log(100)/0.25\approx18.4$.`,
      t`改用 $p=0.1$。時間 80 的讀數足以把兩側分清嗎？¦Try $p=0.1$. Are the readings at time 80 enough to separate the two outcomes clearly?`,
      t`比較兩次運行的 $p(1-p)$。¦Compare $p(1-p)$ across runs.`)
  ], `p = 0.5
assert 0.001 < p < 0.999
def run(x,T,h):
    for i in range(round(T/h)):
        x += h*x*(1-x)*(x-p)
    return x
starts = sorted({i/60 for i in range(61)} | {p-1e-4,p,p+1e-4})
for T in (10,80):
    gap = 0
    for x in starts:
        y = run(x,T,0.05)
        gap = max(gap,abs(y-run(x,T,0.1)))
        assert 0 <= y <= 1 and (x-p)*(y-x) >= -1e-12
        print("xy",x,y,"T"+str(T))
        if abs(x-p)<0.0002:
            print(T,x,round(y,6))
    print("max step difference",gap)`),

  chapter(t`多個狀態如何一同演變？¦How do several states evolve together?`,
    t`第 1 或 3 章，補讀矩陣、複數、特徵向量與基底。¦Chapter 1 or 3, matrices, complex numbers, eigenvectors and bases.`, [
    lesson(t`人口遷移與色素交換¦Migration and dye exchange`,
      t`兩區每期各有比例 $q$ 的居民搬到另一區。若兩室色素以速率 $q$ 連續交換，結果相同嗎？¦Each period a fraction $q$ of each region moves to the other. Does continuous dye exchange at rate $q$ give the same result?`,
      t`兩區人數為 $u,v$。離散更新 $u^+=(1-q)u+qv$，另一式互換字母。等容且充分混合的兩室則有 $\dot u=q(v-u)$、$\dot v=-\dot u$，這裏狀態是色素量。¦Let $u,v$ count residents. Use $u^+=(1-q)u+qv$ and interchange letters for the other region. In equal, well-mixed chambers the dye amounts satisfy $\dot u=q(v-u)$ and $\dot v=-\dot u$.`,
      t`相加得總量守恆，左向量 $(1,1)$ 讀取總量。相減得差值 $d=u-v$ 每期乘 $1-2q$，或連續滿足 $\dot d=-2qd$。¦Adding gives a conserved total read by the left vector $(1,1)$. Subtracting shows that the difference $d=u-v$ is multiplied by $1-2q$ each period or satisfies $\dot d=-2qd$ continuously.`,
      t`初值 $(80,20)$、$q=0.75$，離散一步變 $(35,65)$。連續一個時間單位後差值仍為正，約 $60e^{-1.5}=13.39$。¦From $(80,20)$ with $q=0.75$ one discrete step gives $(35,65)$. After one continuous time unit the difference stays positive at about $60e^{-1.5}=13.39$.`,
      t`求能完全交換兩區人口的 $q$。連續模型能在有限時間交換嗎？¦Find $q$ for a complete swap. Can the continuous model swap the populations in finite time?`,
      t`檢查差值的符號。¦Track the sign of the difference.`),
    lesson(t`模態與臨界重根¦Modes and repeated boundary eigenvalues`,
      t`把總量和差值分開，等於改用能各自演變的坐標。何時能這樣做？¦Separating total and difference creates coordinates that evolve independently. When can we do this?`,
      t`若 $A=SDS^{-1}$ 且 $D$ 為對角矩陣，令 $y=S^{-1}x$。離散式變為 $y^+=Dy$，連續式變為 $\dot y=Dy$，每個分量可獨立求解。¦If $A=SDS^{-1}$ with diagonal $D$, put $y=S^{-1}x$. The equations become $y^+=Dy$ or $\dot y=Dy$, each component solvable independently.`,
      t`換回得 $x_n=SD^nS^{-1}x_0$ 或 $x(t)=Se^{tD}S^{-1}x_0$。各模態衰減分別要求 $|\lambda|<1$ 或 $\Re\lambda<0$，因為 $|e^{t\lambda}|=e^{t\Re\lambda}$。¦Transforming back gives $x_n=SD^nS^{-1}x_0$ or $x(t)=Se^{tD}S^{-1}x_0$. Decay of a mode requires $|\lambda|<1$ or $\Re\lambda<0$ respectively since $|e^{t\lambda}|=e^{t\Re\lambda}$.`,
      t`令 $N(u,v)=(v,0)$，則 $N^2=0$。Jordan 塊滿足 $(I+N)^n=I+nN$、$e^{tN}=I+tN$。從 $(0,1)$ 起，第一分量無界，雖然特徵值都在臨界線上。¦Take $N(u,v)=(v,0)$ so $N^2=0$. The Jordan formulas are $(I+N)^n=I+nN$ and $e^{tN}=I+tN$. From $(0,1)$ the first component grows without bound despite boundary eigenvalues.`,
      t`若離散矩陣改為 $0.5I+N$，第一分量的長期行為如何？¦What happens to the first component for the discrete matrix $0.5I+N$?`,
      t`二項式展開只餘兩項。¦Only two binomial terms survive.`),
    lesson(t`變號、衰減與剪切¦Sign changes, decay and shear`,
      t`同圖比較差值的兩個預測，再用相同特徵值檢驗兩個不同矩陣。¦Compare both difference predictions on one plot, then test two matrices with the same eigenvalues.`,
      t`p 設定 $q$。點代表期末，曲線代表連續時間。初始差值歸一為 1。把 p 由 0.25 改至 0.75，觀察哪一組點換邊。¦Set $q$ with p. Dots indicate period ends and the curve shows continuous time. Normalize the initial difference to one. Change p from 0.25 to 0.75 and watch for sign reversals.`,
      t`另讀表中 $I$ 和 $I+N$ 對同一向量的第一分量。前者有兩個獨立特徵向量，後者只有一個。¦Read the first components for $I$ and $I+N$ acting on the same vector. The former has two independent eigenvectors and the latter just one.`,
      t`$q=0.5$ 時離散差值一步歸零，同一時刻的連續差值仍有 $e^{-1}\approx0.368$。¦At $q=0.5$ the discrete difference vanishes in one step while the continuous difference is still $e^{-1}\approx0.368$.`,
      t`將每期分成 $m$ 小步，每步交換 $q/m$。如何比較一整期後的差值？¦Split one period into $m$ steps exchanging $q/m$ each. How can you compare the differences after a full period?`,
      t`計算 $(1-2q/m)^m$。¦Compute $(1-2q/m)^m$.`)
  ], `p = 0.75
from math import exp
assert 0 <= p <= 1
u,v = 1.,0.
a,b = 0.,1.
print("n identity_x Jordan_x")
for n in range(11):
    print("xy",n,u-v,"dots:discrete")
    print(n,0,a)
    assert abs(u+v-1)<1e-10 and a==n
    u,v = (1-p)*u+p*v,p*u+(1-p)*v
    a,b = a+b,b
for i in range(201):
    t = i/20
    print("xy",t,exp(-2*p*t),"continuous")`),

  chapter(t`兩個種群為何輪流上升？¦Why do populations peak in turn?`,
    t`第 3 章或共同基礎 10.5，補讀二元向量。¦Chapter 3 or Common Foundation 10.5 and two-component vectors.`, [
    lesson(t`相遇率與零變化線¦Encounters and nullclines`,
      t`浮游植物增加，攝食它們的動物卻稍後才達高峰。如何從兩個速率看出先後？¦Zooplankton peak after the algae they eat. How can the two growth rates explain this ordering?`,
      t`均勻混合時，相遇率正比於獵物 $x$ 與捕食者 $y$ 的乘積。取正係數，寫 $\dot x=x(a-by)$ 及 $\dot y=y(cx-d)$。忽略獵物自限及捕食飽和。¦Under uniform mixing, encounters scale as prey $x$ times predators $y$. With positive coefficients use $\dot x=x(a-by)$ and $\dot y=y(cx-d)$. Omit prey self-limitation and feeding saturation.`,
      t`在正象限，$y=a/b$ 上獵物暫停增減，$x=d/c$ 上捕食者暫停增減。軸上另有零因子。兩條內部零變化線的交點才是共存平衡。¦Inside the positive quadrant prey pause on $y=a/b$ and predators on $x=d/c$. The axes supply additional zero factors. The two interior nullclines intersect at coexistence.`,
      t`係數全為 1，從 $(2,0.5)$ 起速率為 $(1,0.5)$。當 $y$ 上穿 1 時獵物達峰，若 $x>1$，捕食者仍在增加。¦With unit coefficients the rates at $(2,0.5)$ are $(1,0.5)$. Prey peak as $y$ crosses one upward. Predators keep growing while $x>1$.`,
      t`若 $d$ 加倍，畫出新的共存點，解釋其獵物數量。¦Double $d$, locate coexistence and explain the new prey level.`,
      t`令捕食者的人均增長率為零。¦Set the per capita predator growth rate to zero.`),
    lesson(t`封閉軌跡是否吸引鄰居？¦Does a closed orbit attract its neighbours?`,
      t`回到出發點與吸引附近的軌跡是兩個不同的性質。如何檢驗後者？¦Returning to the starting point and attracting nearby trajectories are distinct properties. How can we test the latter?`,
      t`平衡為原點與 $(d/c,a/b)$。在正象限，水平箭頭在 $y<a/b$ 時向右，垂直箭頭在 $x>d/c$ 時向上。越過相應直線就反向。¦Equilibria are the origin and $(d/c,a/b)$. Inside the positive quadrant arrows point right for $y<a/b$ and up for $x>d/c$. Crossing each line reverses that component.`,
      t`取 $H=cx-d\ln x+by-a\ln y$。沿解微分得 $\dot H=(cx-d)(a-by)+(by-a)(cx-d)=0$。不同等值線上的軌跡無法靠攏到同一條閉軌。¦Set $H=cx-d\ln x+by-a\ln y$. Differentiation along solutions gives $\dot H=(cx-d)(a-by)+(by-a)(cx-d)=0$. Trajectories on distinct levels cannot approach the same closed orbit.`,
      t`$H$ 嚴格凸，靠近坐標軸或走向無窮時趨於無窮。因此高於最小值的等值線是封閉曲線。其上速度連續且非零，一圈只需有限時間。¦Strict convexity and divergence of $H$ near the axes and at infinity make each level above its minimum a closed curve. Speed is continuous and nonzero there, so one circuit takes finite time.`,
      t`係數全為 1 時，$(1,1)$ 的 $H=2$，$(2,1)$ 的 $H=3-\ln2$。後者無法收斂至前者。¦With unit coefficients $(1,1)$ has $H=2$ and $(2,1)$ has $H=3-\ln2$. The second cannot converge to the first.`,
      t`證明 $H$ 在共存點取得唯一最小值。¦Show that coexistence uniquely minimizes $H$.`,
      t`分別對 $x,y$ 微分兩次。¦Differentiate twice in each coordinate $x,y$.`),
    lesson(t`螺旋從哪裏來？¦Where does the spiral come from?`,
      t`若守恆系統畫出向外的螺旋，先改變步長，量度守恆量漂移。¦An outward spiral in a conservative system calls for a step-size check and a measure of drift.`,
      t`p 為 Euler 步長。兩個起點各跑至時間 12，再以半步長重跑。相圖橫軸為獵物、縱軸為捕食者。¦Use p as the Euler step. Integrate two starts to time 12 and repeat with half steps. Plot prey horizontally and predators vertically.`,
      t`記錄最大 $|H(t)-H(0)|$。Euler 沿等值線的切線前進，嚴格凸性使非平衡點的一步落到較高等值線，前提是仍在正象限。¦Record the largest $|H(t)-H(0)|$. Euler moves along a tangent. Strict convexity places a nonstationary step at higher energy as long as it stays in the positive quadrant.`,
      t`從 $(2,1)$ 走一步 $h=0.1$ 抵達 $(2,1.1)$，$H$ 增加 $0.1-\ln(1.1)\approx0.00469$。¦From $(2,1)$ one step $h=0.1$ reaches $(2,1.1)$ and raises $H$ by $0.1-\ln(1.1)\approx0.00469$.`,
      t`把終點延至時間 24，原有步長是否仍能保持漂移小於 0.05？¦Extend the horizon to 24. Does the original step still keep drift below 0.05?`,
      t`保留相同步長並把步數加倍。¦Retain the step size and double the step count.`)
  ], `p = 0.04
from math import log,ceil
assert 0.001 <= p <= 0.1
def H(x,y):
    return x+y-log(x)-log(y)
for start in (1.35,2.):
    for n in (ceil(12/p),2*ceil(12/p)):
        h,x,y = 12/n,start,1.
        H0,drift = H(x,y),0
        for i in range(n+1):
            assert x>0 and y>0 and H(x,y)>=H0-1e-10
            drift = max(drift,abs(H(x,y)-H0))
            if i%ceil(n/110)==0 or i==n:
                print("xy",x,y,f"x{start}-n{n}")
            x,y = x+h*x*(1-y),y+h*y*(x-1)
        print("start step max_drift",start,h,drift)`),

  chapter(t`平衡點附近可以線性近似嗎？¦Can we linearize near equilibrium?`,
    t`第 4、5 章，補讀偏導數及一階展開。¦Chapters 4 and 5, partial derivatives and first-order expansions.`, [
    lesson(t`獵物也會互相競爭¦Competition among prey`,
      t`若獵物共享有限養分，原有的封閉軌跡會怎樣改變？¦What happens to the closed orbits when prey share a limited nutrient supply?`,
      t`從單位係數模型出發，把獵物的人均增長率減去 $kx$。得到 $\dot x=x(1-y-kx)$、$\dot y=y(x-1)$，其中 $k\ge0$。¦Starting with unit coefficients, reduce per capita prey growth by $kx$. This gives $\dot x=x(1-y-kx)$ and $\dot y=y(x-1)$ with $k\ge0$.`,
      t`內部零變化線成為 $y=1-kx$ 與 $x=1$，交於 $(1,1-k)$。只有 $k<1$ 時兩個種群都為正。¦The interior nullclines become $y=1-kx$ and $x=1$, intersecting at $(1,1-k)$. Both populations are positive only for $k<1$.`,
      t`$k=0.4$ 時共存點為 $(1,0.6)$。只增加 0.1 單位獵物，速率立即變為 $(-0.044,0.06)$。¦At $k=0.4$ coexistence is $(1,0.6)$. Increasing prey alone by 0.1 immediately changes the rates to $(-0.044,0.06)$.`,
      t`若 $k=1.2$，只有獵物的平衡能否讓稀少的捕食者增加？¦For $k=1.2$, can rare predators grow at the prey-only equilibrium?`,
      t`在 $y=0$ 求非零平衡，再查 $x-1$。¦Find the nonzero equilibrium on $y=0$ and evaluate $x-1$.`),
    lesson(t`由局部斜率到特徵根¦From local slopes to eigenvalues`,
      t`在共存點附近用偏差 $u=x-1,v=y-(1-k)$，哪些項可以暫時忽略？¦Use deviations $u=x-1,v=y-(1-k)$ near coexistence. Which terms can we temporarily neglect?`,
      t`代入得 $\dot u=-ku-v-ku^2-uv$、$\dot v=(1-k)u+uv$。一次項的係數構成 Jacobian 的兩行 $(-k,-1)$ 與 $(1-k,0)$。¦Substitution gives $\dot u=-ku-v-ku^2-uv$ and $\dot v=(1-k)u+uv$. The linear coefficients form the Jacobian rows $(-k,-1)$ and $(1-k,0)$.`,
      t`令跡為 $T$、行列式為 $D$。展開 $\det(\lambda I-J)$ 得 $\lambda^2-T\lambda+D$。$D<0$ 有異號實根，為鞍點。$D>0$ 時實根同號或複根共軛，由 $T$ 正負判斷排斥或吸引。¦Let $T$ be trace and $D$ determinant. Expanding $\det(\lambda I-J)$ gives $\lambda^2-T\lambda+D$. For $D<0$ opposite real signs give a saddle. For $D>0$ the roots are real with the same sign or form a complex conjugate pair. The sign of $T$ determines repulsion if positive and attraction if negative.`,
      t`引用局部線性化定理時要求向量場為 $C^1$，且所有根實部非零，稱為雙曲。純虛根時，$\dot r=\pm r^3,\dot\theta=1$ 有相同線性部分卻一吸一斥。¦The local linearization theorem assumes a $C^1$ field and hyperbolicity, meaning no eigenvalue has zero real part. With purely imaginary roots, $\dot r=\pm r^3,\dot\theta=1$ share a linear part but have opposite stability.`,
      t`$k=0.4$ 得 $T=-0.4,D=0.6$，判別式 $T^2-4D=-2.24$，故線性解振盪衰減，共存點局部漸近穩定。¦For $k=0.4$, $T=-0.4,D=0.6$ and $T^2-4D=-2.24$. Linear oscillations decay and coexistence is locally asymptotically stable.`,
      t`求出 $0<k<1$ 中線性根由複數轉為實數的位置。那裏仍雙曲嗎？¦Locate the transition from complex to real roots for $0<k<1$. Is it still hyperbolic there?`,
      t`重根和零實部是兩個條件。¦A repeated root and a zero real part are different conditions.`),
    lesson(t`量度線性化誤差¦Measure linearization error`,
      t`把擾動半徑減半，固定時間內的預測誤差會縮小多少？¦If we halve the perturbation radius, how much smaller is the prediction error over a fixed time?`,
      t`p 設定 $k$。從 $u=R,v=0$ 同時推進完整式和線性式，兩者用相同中點法。縱軸是兩個預測的歐氏距離。¦Use p for $k$. Start at $u=R,v=0$ and advance both systems with the same midpoint method. The vertical axis is the Euclidean distance between their predictions.`,
      t`查最大誤差除以 $R^2$ 是否趨於穩定。另跑 p 等於 0 或 1，分別出現純虛根或零根。接近邊界時要延長觀察。¦Check whether maximum error divided by $R^2$ settles. At p equal to zero or one, expect imaginary roots or a zero root respectively. Extend observation near the boundaries.`,
      t`$k=0.4,R=0.2$ 時初始速率差為 $0.4R^2=0.016$，半徑減半便降至 0.004。¦At $k=0.4,R=0.2$ the initial rate discrepancy is $0.4R^2=0.016$. Halving the radius reduces it to 0.004.`,
      t`改由 $u=0,v=R$ 起步。初始速率差能否代表整段誤差？¦Start at $u=0,v=R$. Does the initial rate discrepancy represent the entire run?`,
      t`觀察第一步之後的 $uv$。¦Inspect $uv$ after the first step.`)
  ], `p = 0.4
from math import hypot
assert 0 <= p <= 1
h = 0.01
def rate(u,v,full):
    return (-p*u-v-full*u*(p*u+v), (1-p)*u+full*u*v)
def step(u,v,full):
    a,b = rate(u,v,full)
    c,d = rate(u+h*a/2,v+h*b/2,full)
    return u+h*c,v+h*d
print("trace determinant",-p,1-p,"critical" if p in (0,1) else "sink")
for R in (0.2,0.1,0.05):
    u,v = a,b = R,0
    peak = 0
    for i in range(1201):
        err = hypot(u-a,v-b)
        peak = max(peak,err)
        if i%10 == 0:
            print("xy",i*h,err,"R"+str(R))
        u,v = step(u,v,1)
        a,b = step(a,b,0)
        assert u > -1 and v >= p-1
    print("radius max_error scaled",R,peak,peak/R**2)`),

  chapter(t`振盪會否自行維持？¦Can oscillations sustain themselves?`,
    t`第 5、6 章，補讀散度及 Green 公式。¦Chapters 5 and 6, divergence and Green’s theorem.`, [
    lesson(t`阻尼何時會補充能量？¦When can damping supply energy?`,
      t`把擺推一下後放手。若要它從小振幅自行增大，能量收支要怎樣改變？¦Give a pendulum a push and let go. What energy balance would let a small oscillation grow?`,
      t`以 $v=\dot x$ 記速度。阻尼擺 $\dot v=-\sin x-cv$ 的能量 $E=v^2/2+1-\cos x$ 滿足 $\dot E=-cv^2$，其中 $c>0$。¦Write $v=\dot x$. The damped pendulum $\dot v=-\sin x-cv$ has energy $E=v^2/2+1-\cos x$ with $\dot E=-cv^2$ for $c>0$.`,
      t`van der Pol 模型 $\dot v=\mu(1-x^2)v-x$ 的二次能量 $(x^2+v^2)/2$ 變率為 $\mu(1-x^2)v^2$。當 $\mu>0$，內側可補能，外側可耗能。孤立的週期軌道稱為極限環。¦In the van der Pol model $\dot v=\mu(1-x^2)v-x$, the energy $(x^2+v^2)/2$ changes at $\mu(1-x^2)v^2$. For $\mu>0$ the inner region can supply energy and the outer region dissipate it. An isolated periodic orbit is a limit cycle.`,
      t`取 $\mu=1,v=2$。在 $x=0$ 能量變率為 4，在 $x=2$ 則為 $-12$。一次循環能否收支平衡仍要沿途積分。¦At $\mu=1,v=2$ the energy rate at $x=0$ is 4 and at $x=2$ it is $-12$. Balancing a full circuit still requires integrating along the trajectory.`,
      t`為何第 5 章的封閉軌跡並非極限環？¦Why are the closed trajectories in Chapter 5 not limit cycles?`,
      t`微調守恆量得到甚麼？¦What follows from slightly changing the conserved level?`),
    lesson(t`排除閉軌與保證閉軌¦Ruling out and guaranteeing periodic orbits`,
      t`如何用一個區域內的流量，檢驗其中能否藏有閉軌？¦How can flux through a region test whether it can contain a closed orbit?`,
      t`設平面 $C^1$ 向量場 $F$ 在單連通開域內散度嚴格同號。若有非平凡週期解，由唯一性可取簡單閉軌，其內部 $D$ 也在該域。¦Suppose a planar $C^1$ field $F$ has divergence of one strict sign in a simply connected open set. A nonconstant periodic solution gives a simple closed orbit by uniqueness, with interior $D$ in the set.`,
      t`沿軌跡 $F$ 與邊界相切，通量為零。Green 公式給出 $0=\iint_D \nabla\cdot F\,dA$，與嚴格同號矛盾。散度變號時這個證明失效。¦Along the orbit $F$ is tangent so the flux vanishes. Green’s theorem gives $0=\iint_D \nabla\cdot F\,dA$, contradicting strict sign. Sign changes remove this argument.`,
      t`引用 Poincaré–Bendixson 定理的一種形式。平面自治 $C^1$ 系統的正向軌跡若留在定義域內的緊集，且其極限集沒有平衡點，則該極限集為週期軌道。孤立性需另查。¦One form of the Poincaré–Bendixson theorem states that if a forward trajectory of an autonomous planar $C^1$ system stays in a compact subset of the domain and its omega-limit set has no equilibrium, that limit set is a periodic orbit. Isolation needs a separate check.`,
      t`展開角度的阻尼擺在平面上散度為 $-c$，可排除閉軌。van der Pol 的散度是 $\mu(1-x^2)$，此法無法判定跨過 $x=1$ 的閉軌。¦The pendulum on the unwrapped plane has divergence $-c$, ruling out periodic orbits. The van der Pol divergence is $\mu(1-x^2)$, so this test cannot decide an orbit crossing $x=1$.`,
      t`對 $\dot r=r(1-r),\dot\theta=1$，找一個可套用上述極限集定理的環域。¦For $\dot r=r(1-r),\dot\theta=1$, find an annulus suited to the limit-set theorem.`,
      t`內外圓上的向量都要指向環域內部。¦Require inward flow at both boundary circles.`),
    lesson(t`每圈只記一次穿越¦Record one crossing per circuit`,
      t`振幅和週期可以由同一個橫截面讀出。怎樣避免把半圈當成一圈？¦One cross-section measures both amplitude and period. How do we avoid counting half turns?`,
      t`設 p 為 $\mu$。只記錄從 $x<0$ 穿到 $x\ge0$ 的時刻，用線性插值估算時間及速度。圖上是每次返回時的速度。¦Set p to $\mu$. Record only crossings from $x<0$ to $x\ge0$ and interpolate their time and velocity. Plot the velocity at each return.`,
      t`比較兩個初速的首末幾圈。若返回速度趨於同值且相鄰穿越間距穩定，支持局部吸引的判讀。把 p 改為 0 作無阻尼對照。¦Compare early and late circuits for two initial velocities. Matching return speeds and steady crossing intervals support local attraction. Set p to zero for an undamped control.`,
      t`$\mu=0$ 時從 $(0,3)$ 出發，$x=3\sin t$。只取正向穿越得到週期 $2\pi$，若雙向都算就誤得 $\pi$。¦At $\mu=0$ from $(0,3)$ we have $x=3\sin t$. Positive crossings give period $2\pi$ while both directions would give $\pi$.`,
      t`把步長減半。末三次週期差異是否比兩個初值的差異小？¦Halve the step. Are changes in the last three periods smaller than differences due to initial conditions?`,
      t`保留相同終止時間和相同穿越方向。¦Keep the final time and crossing direction fixed.`)
  ], `p = 1.0
assert 0 <= p <= 3
h = 0.005
def accel(x,v):
    return p*(1-x*x)*v-x
for start in (0.3,3.5):
    x,v,last,count = 0.,start,0.,0
    print("xy",0,v,"v"+str(start))
    for i in range(round(65/h)):
        a,b = x+h*v/2,v+h*accel(x,v)/2
        X,V = x+h*b,v+h*accel(a,b)
        if x<0<=X:
            s = -x/(X-x)
            t,w = (i+s)*h,v+s*(V-v)
            assert w>0 and t>last
            count += 1
            print("xy",count,w,"v"+str(start))
            print("start return period",start,count,round(t-last,6))
            last = t
        x,v = X,V
    assert count>=3`),

  chapter(t`為甚麼調回原值仍未復原？¦Why does restoring the input fail to restore the state?`,
    t`第 3、6 章，補讀二階展開。¦Chapters 3 and 6 and second-order expansions.`, [
    lesson(t`同一輸入，兩個讀數¦Two readings at the same input`,
      t`一個有正回饋的開關，開啟與關閉時需要相同的輸入嗎？¦Does a switch with positive feedback turn on and off at the same input?`,
      t`用 $x$ 表示相對基線的輸出。線性增強、強訊號飽和與外加偏置 $s$ 合成 $\dot x=f(x,s)=x-x^3+s$。負值代表低於基線。¦Let $x$ denote output relative to baseline. Linear reinforcement, saturation at large signals and bias $s$ give $\dot x=f(x,s)=x-x^3+s$. Negative values lie below baseline.`,
      t`固定輸入後才解平衡。若有兩個吸引點，由中間排斥點分隔，緩慢改變輸入時系統可沿原有分支移動，直到該分支消失。¦Freeze the input before solving for equilibria. With two attractors separated by a repeller, slowly changing input can carry the state along its current branch until the branch disappears.`,
      t`$s=0$ 時三個平衡為 $-1,0,1$。斜率依次為 $-2,1,-2$，故從 $-0.2$ 和 $0.2$ 出發會到不同終點。¦For $s=0$ the equilibria are $-1,0,1$ with slopes $-2,1,-2$. Starts at $-0.2$ and $0.2$ therefore approach different destinations.`,
      t`由 $x=-1$ 出發，短暫加入正輸入再撤去。撤去時的讀數須滿足甚麼才能留在高態一側？¦Start at $x=-1$ and apply a positive pulse. What reading is needed at withdrawal to remain on the high side?`,
      t`恢復 $s=0$ 後重畫相線。¦Redraw the phase line after restoring $s=0$.`),
    lesson(t`找出分支的摺點¦Find where the branches fold`,
      t`穩定點與排斥點碰在一起時，圖上的交點發生甚麼變化？¦What happens to intersections when an attractor meets a repeller?`,
      t`簡單鞍結要求 $f=f_x=0$、$f_{xx}\ne0$、$f_s\ne0$。在摺點附近主項為 $f_s\Delta s+f_{xx}(\Delta x)^2/2$，平衡方程在一側有兩個近根，另一側沒有。¦A simple saddle-node requires $f=f_x=0$, $f_{xx}\ne0$ and $f_s\ne0$. Leading terms near the fold are $f_s\Delta s+f_{xx}(\Delta x)^2/2$, giving two nearby equilibria on one side and none on the other.`,
      t`本例 $f_x=1-3x^2$，所以 $x=\pm1/\sqrt3$，$s=x^3-x$。又 $f_{xx}=-6x$、$f_s=1$，均非零。兩個摺點之間有三個平衡，外側兩支吸引。¦Here $f_x=1-3x^2$, hence $x=\pm1/\sqrt3$ and $s=x^3-x$. Both $f_{xx}=-6x$ and $f_s=1$ are nonzero. Between folds three equilibria coexist, with the outer branches attracting.`,
      t`低態在上掃至 $s=2/(3\sqrt3)\approx0.3849$ 時到達摺點。下掃的高態摺點約為 $-0.3849$。這個靜態差距在慢掃極限仍存在。¦The low branch reaches its upsweep fold at $s=2/(3\sqrt3)\approx0.3849$. The high branch folds near $-0.3849$ on descent. This static gap persists in the slow-sweep limit.`,
      t`若改成 $\dot x=s-x$，快掃時上、下行讀數不同能否證明雙穩？¦For $\dot x=s-x$, do distinct readings on rapid up and down sweeps prove bistability?`,
      t`先算每個固定 $s$ 的平衡數目。¦Count equilibria for each fixed $s$ first.`),
    lesson(t`把掃描延遲分開量度¦Measure sweep delay separately`,
      t`量到跳變在 0.42，理論卻預測 0.3849。先檢查每一格停留多久，再檢查格距。¦A jump is observed at 0.42 against a prediction of 0.3849. Check dwell time first and then input spacing.`,
      t`逐格沿用上一格的終態。p 是每格停留時間。固定間距 0.04 比較 p 與 4p，接着固定 4p，把間距改成 0.02。¦Carry the final state into each new setting. Set dwell time with p. Compare p and 4p at spacing 0.04, then hold 4p and change spacing to 0.02.`,
      t`以首次穿越零為跳變指標，輸出相鄰輸入區間。圖畫最後一次掃描。這是觀測區間，受有限停留、取樣與時間步長影響。¦Use the first zero crossing as the jump indicator and print the neighbouring input bracket. The plot shows the last sweep. These observation brackets depend on finite dwell, sampling and integration step.`,
      t`若相鄰讀數在 0.40 仍負、0.42 已正，記為 $[0.40,0.42]$。理論摺點在區間外，須檢查動態延遲。¦If output stays negative at 0.40 and turns positive at 0.42, record $[0.40,0.42]$. The theoretical fold lies outside, suggesting a check for dynamic delay.`,
      t`設計一組間距與停留時間，使平均掃描速率不變。跳變區間有何變化？¦Change spacing and dwell together to preserve mean sweep speed. How do the jump brackets change?`,
      t`保持間距除以停留時間不變。¦Keep spacing divided by dwell constant.`)
  ], `p = 4
assert 1 <= p <= 50
for n,dwell in ((30,p),(30,4*p),(60,4*p)):
    grid = [-0.6+1.2*i/n for i in range(n+1)]
    steps = round(dwell/0.04)
    h = dwell/steps
    x = -1.2
    for label,inputs in (("up",grid),("down",grid[::-1])):
        prev = inputs[0]
        jump = None
        for s in inputs:
            old = x
            for j in range(steps):
                x += h*(x-x**3+s)
            if old*x <= 0 and jump is None:
                jump = sorted((round(prev,3),round(s,3)))
            prev = s
            if n==60:
                print("xy",s,x,label)
        assert abs(x)<2
        print(label,"spacing",1.2/n,"dwell",dwell,"jump",jump)`),

  chapter(t`如何證明系統受擾後仍穩定？¦How can we prove stability after a disturbance?`,
    t`第 6、7 章，補讀正定性、鏈式法則和緊集。¦Chapters 6 and 7, positive definiteness, the chain rule and compact sets.`, [
    lesson(t`擾動能否越過勢壘？¦Can a disturbance cross the energy barrier?`,
      t`彈簧在大位移下變軟。一個短促撞擊結束後，怎樣保證質點留在中央？¦A spring softens at large displacement. After a brief impact, how can we guarantee that the mass stays in the central well?`,
      t`令 $\dot x=v$、$\dot v=-x+x^3-cv$，阻尼 $c>0$。撞擊只改變初值。對回復力取負號積分，得勢能 $U=x^2/2-x^4/4$。¦Take $\dot x=v$ and $\dot v=-x+x^3-cv$ with damping $c>0$. The impact only changes the initial state. Integrating the negative restoring force gives potential $U=x^2/2-x^4/4$.`,
      t`$V=v^2/2+U$ 在 $|x|<1$ 內除原點外皆正，兩端勢壘為 $1/4$。沿解 $\dot V=v\dot v+(x-x^3)v=-cv^2$，中央且低於勢壘的初值無法越界。¦$V=v^2/2+U$ is positive inside $|x|<1$ except at the origin. Both barriers are at $1/4$. Along solutions $\dot V=v\dot v+(x-x^3)v=-cv^2$. Starts inside with lower energy cannot cross.`,
      t`$(0.5,0.4)$ 的能量為 $0.109375+0.08=0.189375$，低於勢壘。$(2,0)$ 雖然能量更低，卻已在外側。¦At $(0.5,0.4)$ the energy $0.109375+0.08=0.189375$ lies below the barrier. The lower-energy point $(2,0)$ is already outside.`,
      t`從 $x=0$ 起步，先求嚴格低於勢壘時的初速範圍，再檢查等號情況。¦Starting at $x=0$, find the velocities strictly below the barrier, then examine equality.`,
      t`先用 $V<1/4$。在邊界檢查能量的初始導數。¦Start with $V<1/4$. At equality inspect the initial energy derivative.`),
    lesson(t`從不增加到漸近收斂¦From nonincrease to convergence`,
      t`能量只會減少或保持不變。這一條件足以推出回到原點嗎？¦Energy can fall or remain constant. Does this alone imply return to the origin?`,
      t`對局部 Lipschitz 自治系統，設原點為平衡，$C^1$ 函數 $V$ 正定且 $\dot V\le0$。在鄰域內任取小球，球面緊，故有正最小值 $m$。由連續性，足夠近的初值有 $V<m$，不能碰到球面，這就證明穩定。¦For a locally Lipschitz autonomous system with equilibrium zero, take positive definite $C^1$ function $V$ with $\dot V\le0$. On any small sphere in this neighbourhood compactness gives a positive minimum $m$. By continuity sufficiently close starts have $V<m$ and cannot touch the sphere. This proves stability.`,
      t`若除原點外 $\dot V<0$，在上述閉球內假設極限 $V\to L>0$，則 $V\ge L$ 的緊區域上 $\dot V$ 有嚴格負上界，矛盾。故 $V\to0$，由正定性及緊性知狀態趨零。¦If $\dot V<0$ away from zero, suppose $V\to L>0$ inside the closed ball. On the compact part with $V\ge L$, $\dot V$ has a strictly negative upper bound, a contradiction. Thus $V\to0$, and positivity and compactness imply convergence to zero.`,
      t`本例只負半定。對 $0<a<1/4$，取 $V\le a$ 在 $|x|\le1$ 的部分，緊且正向不變。引用 LaSalle 不變原理，極限集只可落在 $v=0$ 的最大不變子集。要一直靜止還需 $-x+x^3=0$，區內只餘原點。¦Here the derivative is only negative semidefinite. For $0<a<1/4$ the part of $V\le a$ in $|x|\le1$ is compact and forward invariant. LaSalle’s invariance principle confines the limit set to the largest invariant subset of $v=0$. Remaining at rest requires $-x+x^3=0$, leaving only the origin inside.`,
      t`$a=0.2$ 時，$v=0$ 截得 $|x|\le\sqrt{1-\sqrt{0.2}}\approx0.7435$。這給出吸引域的一個內部估計。¦With $a=0.2$ the section $v=0$ gives $|x|\le\sqrt{1-\sqrt{0.2}}\approx0.7435$. This provides an inner estimate of the basin.`,
      t`若 $c=0$，以上哪一段仍成立，哪一段失效？¦If $c=0$, which part of the argument survives and which fails?`,
      t`重算 $\dot V=0$ 的點集。¦Recompute the set where $\dot V=0$.`),
    lesson(t`為候選函數找反例¦Find a counterexample to a candidate`,
      t`簡單的圓形等值線很方便。它能替代彎曲的能量等值線嗎？¦Circular contours are convenient. Can they replace the curved energy contours?`,
      t`p 控制阻尼。把 $V=0.2$ 的兩半邊界和一條相軌跡畫在 $(x,v)$ 平面，檢查軌跡是否越界。¦Set damping with p. Draw both halves of $V=0.2$ and a trajectory in the $(x,v)$ plane. Check for escape.`,
      t`另用網格搜尋 $W=(x^2+v^2)/2$ 的導數 $\dot W=x^3v-cv^2$ 有否正值。正值可推翻不增性，沒有找到則仍需解析論證。¦For $W=(x^2+v^2)/2$ search a grid for positive values of $\dot W=x^3v-cv^2$. A positive value refutes nonincrease. An empty search still calls for analysis.`,
      t`$c=0.5$、$(x,v)=(0.5,0.1)$ 時 $\dot W=0.0075$，但 $\dot V=-0.005$。同一條軌跡可暫時離原點更遠。¦At $c=0.5$ and $(x,v)=(0.5,0.1)$ we get $\dot W=0.0075$ yet $\dot V=-0.005$. The same trajectory can temporarily move farther from zero.`,
      t`對任意 $c>0$，構造任意靠近原點而 $\dot W>0$ 的點。¦For any $c>0$, construct points arbitrarily close to zero with $\dot W>0$.`,
      t`對固定 $x$，把 $\dot W$ 看成 $v$ 的二次式。¦Fix $x$ and treat $\dot W$ as a quadratic in $v$.`)
  ], `p = 0.5
from math import sqrt
assert 0 < p <= 5
def U(x):
    return x*x/2-x**4/4
a = 0.2
limit = sqrt(1-sqrt(1-4*a))
for i in range(101):
    x = limit*(i/50-1)
    v = sqrt(max(0,2*(a-U(x))))
    print("xy",x,v,"upper")
    print("xy",x,-v,"lower")
x,v,h = 0.5,0.4,0.005
def accel(x,v):
    return -x+x**3-p*v
for i in range(4001):
    assert abs(x)<1 and U(x)+v*v/2 < a
    if i%20==0:
        print("xy",x,v,"orbit")
    X,V = x+h*v/2,v+h*accel(x,v)/2
    x,v = x+h*V,v+h*accel(X,V)
grid = [i/100 for i in range(71)]
print("max dW, x, v",max((x**3*v-p*v*v,x,v) for x in grid for v in grid if U(x)+v*v/2<=a))`),

  chapter(t`振盪從哪個參數開始？¦At which parameter do oscillations begin?`,
    t`第 6、8 章。離散路線可由第 2 章進入倍週期部分。¦Chapters 6 and 8. The discrete route can enter the period-doubling section from Chapter 2.`, [
    lesson(t`三種不同的轉變¦Three kinds of transition`,
      t`提高輸入後看到兩個不同的讀數。它們是交替出現的兩代、兩個穩態，還是振盪的峰谷？¦Two distinct readings appear as input rises. Are they alternating generations, two steady states or the extremes of an oscillation?`,
      t`離散繁殖模型 $x^+=rx(1-x)$ 每代觀察一次。倍週期後，奇偶代可分別靠近兩個不同值。連續開關模型 $\dot x=s-x^2$ 則在 $s=0$ 發生鞍結，兩個平衡相遇消失。¦Sample reproduction $x^+=rx(1-x)$ once per generation. After period doubling, odd and even generations can approach different values. The continuous switch $\dot x=s-x^2$ instead has a saddle-node at $s=0$, where two equilibria meet and vanish.`,
      t`對有旋轉的二維系統，Hopf 分岔可從平衡點附近產生小週期軌道。記錄峰谷、峰間時間和採樣間距，避免只看數值分布。¦In a rotating planar system a Hopf bifurcation can generate a small periodic orbit near equilibrium. Record extrema, peak intervals and sampling interval alongside the distribution of readings.`,
      t`$r=3.2$ 的二週期約為 0.513 與 0.799。每兩代只量一次便只見一個數值。$s=0.04$ 的兩個平衡 $\pm0.2$ 則各自靜止。¦At $r=3.2$ the two-cycle is about 0.513 and 0.799. Sampling every two generations sees just one. At $s=0.04$ the two equilibria $\pm0.2$ each remain still.`,
      t`若純正弦訊號的週期為 6 秒，列出兩種會隱藏其振盪的固定採樣間距。¦A sinusoidal signal has period six seconds. Give two regular sampling intervals that hide its oscillation.`,
      t`讓每次採樣都在同一相位。¦Keep the sampling phase fixed.`),
    lesson(t`從斜率或半徑判斷起點¦Locate onset by slope or radius`,
      t`先查固定點何時失穩，再問新出現的運動是否吸引。¦First locate loss of stability, then ask whether the emerging motion attracts.`,
      t`離散路線沿用第 2 章。固定點斜率 $2-r$ 在 $r=3$ 穿過 $-1$。兩個新週期點只在右側分開，其二步導數 $4+2r-r^2$ 在 $3<r<1+\sqrt6$ 的絕對值小於 1，故吸引。¦For the discrete route use Chapter 2. The fixed-point slope $2-r$ at $r=3$ crosses $-1$. Two new cycle points separate on the right. Their two-step derivative $4+2r-r^2$ has magnitude below one for $3<r<1+\sqrt6$, giving attraction.`,
      t`連續路線設 $\rho^2=x^2+y^2$，取 $\dot x=(\mu-\rho^2)x-y$、$\dot y=x+(\mu-\rho^2)y$。計算 $x\dot x+y\dot y$，交叉項抵消。當 $\rho>0$，得 $\dot\rho=\rho(\mu-\rho^2)$，另有 $\dot\theta=1$。¦For continuous time set $\rho^2=x^2+y^2$ with $\dot x=(\mu-\rho^2)x-y$ and $\dot y=x+(\mu-\rho^2)y$. In $x\dot x+y\dot y$ cross terms cancel. For $\rho>0$ we obtain $\dot\rho=\rho(\mu-\rho^2)$ and $\dot\theta=1$.`,
      t`$\mu>0$ 時 $\rho=\sqrt\mu$ 兩側向內，週期為 $2\pi$。一般 Hopf 定理還須核對光滑性、單純共軛根以非零速率穿越虛軸、無其他臨界根，以及第一 Lyapunov 係數非零。¦For $\mu>0$ both sides approach $\rho=\sqrt\mu$ with period $2\pi$. A general nondegenerate Hopf theorem also requires smoothness, a simple conjugate pair crossing the imaginary axis transversely, no other critical roots and a nonzero first Lyapunov coefficient.`,
      t`$\mu=0.09$ 給半徑 0.3。徑向速率在此的導數是 $-2\mu=-0.18$，越近分岔回復越慢。¦At $\mu=0.09$ the radius is 0.3. The radial derivative there is $-2\mu=-0.18$, so recovery slows near onset.`,
      t`若三次項的符號反轉，非零週期在哪一側？它會吸引嗎？¦Reverse the cubic sign. On which side does a nonzero cycle exist, and does it attract?`,
      t`檢查 $\rho(\mu+\rho^2)$ 在正根兩側的符號。¦Inspect the signs of $\rho(\mu+\rho^2)$ around its positive root.`),
    lesson(t`峰值圖上的假起點¦An apparent onset in peak data`,
      t`靠近臨界值時，末次峰值可能仍保留起點的記憶。如何把它與理論分支比較？¦Near onset the last peak can still depend on the start. How should we compare it with the predicted branch?`,
      t`設 p 為短觀察窗的圈數。由半徑 0.5 出發，以中點法積分半徑，重建 $x=\rho\cos t$。在 p 圈和 5p 圈後各取最近的局部峰值。¦Let p count cycles in the short window. Start at radius 0.5, integrate radius by the midpoint method and reconstruct $x=\rho\cos t$. Read the latest local peak after p and 5p cycles.`,
      t`橫軸是 $\mu$。疊上理論曲線 $\sqrt{\max(\mu,0)}$。比較兩窗在原點及遠處的差距，並增加每圈的採樣數以檢查峰值偏差。¦Plot against $\mu$ and overlay $\sqrt{\max(\mu,0)}$. Compare the two windows at and away from zero. Increase samples per cycle to check peak bias.`,
      t`$\mu=0$ 時 $\dot\rho=-\rho^3$，所以 $\rho(t)=1/\sqrt{4+2t}$。時間 50 仍約有 0.098 的半徑，終究會衰減。¦For $\mu=0$, $\dot\rho=-\rho^3$ gives $\rho(t)=1/\sqrt{4+2t}$. At time 50 the radius is still about 0.098, yet eventually decays.`,
      t`改由半徑 0.01 出發。哪一側的短窗峰值會低估長期振幅？¦Start at radius 0.01. On which side will short-window peaks underestimate long-run amplitude?`,
      t`比較初值與正平衡半徑。¦Compare the start with the positive equilibrium radius.`)
  ], `p = 6
from math import pi,cos,sqrt
assert 2 <= p <= 100 and int(p)==p
m = 100
h = 2*pi/m
for k in range(-20,31):
    mu,r = k/200,0.5
    def f(a):
        return a*(mu-a*a)
    print("xy",mu,sqrt(max(0,mu)),"theory")
    prev,last,peak = r,r,None
    for i in range(1,int(5*p*m)+3):
        r += h*f(r+h*f(r)/2)
        now = r*cos(i*h)
        if prev < last >= now:
            peak = last
        prev,last = last,now
        if i in (p*m+2,5*p*m+2):
            assert peak is not None and 0 < peak < 1
            label = "short" if i==p*m+2 else "long"
            print("xy",mu,peak,"dots:"+label)
            if k in (-10,0,10):
                print("mu window peak",mu,label,round(peak,5))`),

  chapter(t`不規則走勢能否稱為混沌？¦Do irregular trajectories establish chaos?`,
    t`第 2 章及第 10 章的倍週期部分，補讀介值定理、對數與導數乘積。¦Chapter 2 and period doubling in Chapter 10, the intermediate value theorem, logarithms and products of derivatives.`, [
    lesson(t`城市化比例與二次映射¦Urban share and a quadratic map`,
      t`兩個都有 $x(1-x)$ 的人口模型，會對初始調查誤差同樣敏感嗎？¦Two population models contain $x(1-x)$. Are they equally sensitive to an initial survey error?`,
      t`總人口固定，城市人口比例為 $u$。假設每期鄉郊人口中有比例 $qu$ 遷入城市，沒有遷出，則 $u^+=u+qu(1-u)$，其中 $0<q\le1$。¦Hold population fixed and let $u$ denote the urban share. Suppose a fraction $qu$ of rural residents moves in each period with no outflow. Then $u^+=u+qu(1-u)$ for $0<q\le1$.`,
      t`由 $1-u^+=(1-u)(1-qu)$ 知比例有上界且單調，正初值必趨於固定點 1。第 2 章的整代替換 $x^+=rx(1-x)$ 則可把相近狀態拉開又折回同一區間。¦Since $1-u^+=(1-u)(1-qu)$, shares increase and remain bounded. Positive starts approach the fixed point one. Generational replacement $x^+=rx(1-x)$ from Chapter 2 can stretch close states apart and fold them into the same interval.`,
      t`由 0.2 起，$q=0.5$ 的城市比例依次為 0.28、0.3808。$r=4$ 的替換模型則為 0.64、0.9216，下一步降至約 0.289。¦From 0.2 the urban shares with $q=0.5$ are 0.28 and 0.3808. Replacement with $r=4$ gives 0.64 and 0.9216, then drops to about 0.289.`,
      t`找兩個相距很遠的初值，使二次映射一步後完全相同。城市化模型也能這樣嗎？¦Find two distant starts that coincide after one quadratic update. Can the urban model do this too?`,
      t`檢查關於 $1/2$ 的對稱性及兩個函數的單調區間。¦Check symmetry about $1/2$ and the monotonicity intervals of each function.`),
    lesson(t`由最小週期三推出所有週期¦From least period three to every period`,
      t`設連續映射 $f$ 把實區間映回自身，已知有最小週期三的點。如何為每個正整數 $n$ 找到最小週期恰為 $n$ 的點？¦Let a continuous self-map $f$ of a real interval have a point of least period three. How do we find a point of least period exactly $n$ for each positive integer $n$?`,
      t`將三點排成 $a<b<c$。必要時反轉坐標方向，可設 $a\mapsto b\mapsto c\mapsto a$。令 $I=[a,b]$、$J=[b,c]$。由介值定理，$f(I)$ 覆蓋 $J$，而 $f(J)$ 覆蓋 $I$ 和 $J$。$f(x)-x$ 在 $J$ 兩端異號，故有固定點。¦Order the points $a<b<c$. Reflect the coordinate if needed so $a\mapsto b\mapsto c\mapsto a$. Put $I=[a,b]$ and $J=[b,c]$. By the intermediate value theorem $f(I)$ covers $J$ and $f(J)$ covers both $I$ and $J$. Opposite signs of $f(x)-x$ at the ends of $J$ give a fixed point.`,
      t`覆蓋引理。若閉區間的像包含目標閉區間，可取一個閉子區間恰映滿目標。沿原區間取首次到達一端後首次到達另一端的位置，再往回取最後一次碰到前一端的位置。連續性保證中間沒有越界。¦Covering lemma. If a compact interval maps over another, some closed subinterval maps exactly onto the target. After first reaching one endpoint value, take the first visit to the other, then go back to the last visit to the first value. Continuity prevents overshoot in between.`,
      t`對 $n\ge2$，排出 $I$、連續 $n-1$ 個 $J$、最後回到 $I$。從尾向前反覆用引理，得 $K\subseteq I$，依序經過指定區間且 $f^n(K)=I$。取映到 $a,b$ 的兩點，$f^n(x)-x$ 在兩點一非正一非負，故有返回點。¦For $n\ge2$ use $I$, then $n-1$ copies of $J$, then $I$. Work backwards with the lemma to obtain $K\subseteq I$ following this itinerary with $f^n(K)=I$. At preimages of $a,b$ the signs of $f^n(x)-x$ are nonpositive and nonnegative, giving a returning point.`,
      t`若返回點在 $I$ 內且不等於 $b$，中途只在 $J$，不能提早返回。若它是 $b$，第二步便到 $a$，違反 $n>2$ 的行程，且 $n=2$ 時又不能回到 $b$。故最小週期為 $n$。¦If the returning point lies in $I$ away from $b$, all intermediate iterates in $J$ prevent an earlier return. If it equals $b$, step two reaches $a$, violating the itinerary for $n>2$ and for $n=2$ failing to return to $b$. Thus the least period is $n$.`,
      t`$n=4$ 用 $I,J,J,J,I$。第二步仍在 $J$，因此剔除週期二。此證明只保證存在，沒有斷言隨機起點會靠近這些週期。¦For $n=4$ use $I,J,J,J,I$. Step two is still in $J$, excluding period two. This proves existence alone. Attraction from random starts is a separate issue.`,
      t`對折線映射 $f(0)=1,f(1)=2,f(2)=0$，在 $[0,2]$ 逐段線性連接，找最小週期二的點。¦Join $f(0)=1,f(1)=2,f(2)=0$ linearly on $[0,2]$. Find a point of least period two.`,
      t`在 $[0,1]$ 寫出 $f(f(x))$，再排除固定點。¦On $[0,1]$ compute $f(f(x))$ and exclude fixed points.`),
    lesson(t`浮點數也會製造週期¦Finite precision can manufacture cycles`,
      t`輸出突然重複，可能是有限精度令兩個原本不同的狀態合併。怎樣診斷？¦Sudden repetition may occur when finite precision merges two different states. How can we diagnose it?`,
      t`把 p 設為 $r$，畫兩個相差 $10^{-6}$ 的初值。另將每次更新的結果分別存為 32 和 64 位浮點數，記錄首次精確重複的索引和間距。¦Set p to $r$ and plot two starts differing by $10^{-6}$. Store each update in 32-bit or 64-bit floating point and record the first exact repeat index and gap.`,
      t`由鏈式法則，局部擾動的有限時間平均對數伸長率為 $\lambda_N=N^{-1}\sum_{i=0}^{N-1}\ln|r(1-2x_i)|$。若某步導數為零，該平均為負無窮。有限正值不能證明混沌。¦By the chain rule the finite-time mean log stretch is $\lambda_N=N^{-1}\sum_{i=0}^{N-1}\ln|r(1-2x_i)|$. A zero derivative gives negative infinity. A positive finite estimate cannot prove chaos.`,
      t`$r=4$、$x_0=0.5$ 時，$0.5\to1\to0\to0$，第一步導數正好為零。即使參數相同，特殊初值也會改變判讀。¦For $r=4$ and $x_0=0.5$ the orbit is $0.5\to1\to0\to0$ with zero first derivative. Even at fixed parameters an exceptional start changes the interpretation.`,
      t`比較 $r=3.2$ 和 $r=4$ 的重複間距與伸長率。哪個週期能用第 2 章獨立核對？¦Compare repeat gaps and stretch estimates for $r=3.2$ and $r=4$. Which cycle admits an independent check using Chapter 2?`,
      t`核對二步導數，再改變精度。¦Check the two-step derivative, then vary precision.`)
  ], `p = 4.0
from math import log, inf
from struct import pack, unpack
assert 0 < p <= 4
def single(x):
    return unpack("f",pack("f",x))[0]
for name,cast in (("32",single),("64",float)):
    for start in (0.123456,0.123457):
        seen,repeat,total = {},None,0.
        x = cast(start)
        for i in range(10001):
            assert 0 <= x <= 1
            if name=="64" and i<=55:
                print("xy",i,x,"x"+str(start))
            if repeat is None:
                if x in seen:
                    repeat = (i,i-seen[x])
                else:
                    seen[x] = i
            if i in (50,1000,10000):
                print(name,start,i,"mean",round(total/i,5),"repeat",repeat)
            slope = abs(p*(1-2*x))
            total += log(slope) if slope else -inf
            x = cast(p*x*(1-x))`),

  chapter(t`神經元為何成串放電？¦Why do neurons fire in bursts?`,
    t`第 5、7、8 章，補讀快慢時間尺度與閾值重設。¦Chapters 5, 7 and 8, fast and slow time scales and threshold resets.`, [
    lesson(t`由單次放電到成串放電¦From a single spike to a burst`,
      t`一段密集放電後出現沉默，然後又重複。是外來刺激在開關，還是細胞內部的回饋？¦A cluster of spikes gives way to silence and then repeats. Is the input switching or is there internal feedback?`,
      t`先用無量綱積分發放模型 $\dot V=I-V$。到達 1 就記錄放電並重設為 0。讓外來電流在高於及低於 1 之間切換，便可驅動成串放電。¦Begin with the dimensionless integrate-and-fire model $\dot V=I-V$. At one, record a spike and reset to zero. Switching external current above and below one can drive bursts.`,
      t`平面興奮模型可取 $\dot V=V-V^3/3-w+I$、$\dot w=\delta(V+1.2)$。小正數 $\delta$ 令回復變量 $w$ 緩慢追趕。由靜止點給足夠大的電壓擾動，軌跡可跨過中段，繞一大圈再回來。¦A planar excitable model uses $\dot V=V-V^3/3-w+I$ and $\dot w=\delta(V+1.2)$. Small positive $\delta$ makes recovery $w$ lag. A sufficiently large voltage kick from rest can carry the trajectory across the middle branch on a large excursion before return.`,
      t`要研究內生簇發，在恆定外界條件下，讓第三個慢變量決定快系統是否能維持週期。下一課以振幅和旋轉角直接建模，所有時間與電壓均已無量綱化。¦To study intrinsic bursting under constant external conditions, let a third slow variable govern sustained fast oscillations. The next lesson models amplitude and phase directly, with dimensionless time and voltage.`,
      t`由 $V(0)=0$ 開始，$I=2$ 時 $V=2(1-e^{-t})$，每隔 $\ln2$ 放電。$I=0.8$ 時永遠達不到閾值。¦From $V(0)=0$ at $I=2$, $V=2(1-e^{-t})$ gives a spike every $\ln2$. At $I=0.8$ threshold is never reached.`,
      t`每段脈衝開始前都以外部控制強制重設 $V=0$。設計兩段相同的電流脈衝，讓每段恰有三次放電。¦Apply an external reset to $V=0$ immediately before each pulse. Design two identical current pulses giving exactly three spikes per pulse.`,
      t`讓脈衝寬度介乎第三與第四次放電時刻。¦Choose a width between the third and fourth spike times.`),
    lesson(t`把慢回饋暫時凍結¦Freeze the slow feedback`,
      t`用半徑 $r$ 表示活動振幅，相角 $\theta$ 表示每次放電在一圈中的位置。哪一段慢變量可同時支持靜止和振盪？¦Let radius $r$ denote activity amplitude and phase $\theta$ locate spikes within a cycle. Which slow-variable range can support both rest and oscillation?`,
      t`設 $\dot r=r(z+2r^2-r^4)$、$\dot\theta=2\pi$、$\dot z=\varepsilon(0.5-r^2)$，其中 $0<\varepsilon\ll1$。快平面坐標是 $(r\cos\theta,r\sin\theta)$。先固定 $z$，原點在 $z<0$ 吸引，在 $z>0$ 排斥。¦Take $\dot r=r(z+2r^2-r^4)$, $\dot\theta=2\pi$ and $\dot z=\varepsilon(0.5-r^2)$ with $0<\varepsilon\ll1$. The fast plane has coordinates $(r\cos\theta,r\sin\theta)$. Freeze $z$. The origin attracts for $z<0$ and repels for $z>0$.`,
      t`非零週期須有 $r^2=1\pm\sqrt{1+z}$ 且右邊為正。代回徑向導數得 $4r^2(1-r^2)$。當 $-1<z<0$，外環吸引，內環排斥，與穩定原點並存。¦Nonzero cycles require $r^2=1\pm\sqrt{1+z}$ with positive right-hand side. The radial derivative there is $4r^2(1-r^2)$. For $-1<z<0$ the outer cycle attracts and the inner cycle repels, coexisting with stable rest.`,
      t`外環上 $z$ 下降，兩環在 $z=-1$ 相遇。小振幅時 $z$ 回升，穿過零後振幅仍可能很久才長大。凍結分析忽略這段延遲。若恰好 $r=0$，則永遠無法自行離開。¦On the outer cycle $z$ decreases and the cycles meet at $z=-1$. Small amplitudes let $z$ rise. Growth may be delayed well past zero, an effect missed by freezing. Exactly $r=0$ remains there forever.`,
      t`$z=-0.75$ 時兩個平方半徑為 0.5 和 1.5。外環上 $\dot z=-\varepsilon$，原點上 $\dot z=0.5\varepsilon$。¦At $z=-0.75$ the squared radii are 0.5 and 1.5. The outer cycle has $\dot z=-\varepsilon$, while at rest $\dot z=0.5\varepsilon$.`,
      t`固定 $z=-0.75$，分別從 $r=0.6$ 和 $r=0.8$ 起步，預測長期活動。¦Freeze $z=-0.75$ and predict long-term activity from $r=0.6$ and $r=0.8$.`,
      t`先求分隔兩個吸引域的內環半徑。¦Find the inner radius separating the two basins.`),
    lesson(t`把放電時刻放回相圖¦Locate spike times in phase space`,
      t`凍結分析給出兩個臨界值，模擬中的簇發真的在那裏開始和停止嗎？¦Frozen analysis gives two thresholds. Do simulated bursts really start and stop there?`,
      t`令 p 為 $\varepsilon$。從 $(r,z)=(1.5,0)$ 起，以 $r=1$ 的穿越標記轉換。每當相角完成一圈且 $r>1$ 就記為一次放電，這是教學用的事件定義。¦Set p to $\varepsilon$. Start at $(r,z)=(1.5,0)$ and use crossings of $r=1$ for transitions. Count a spike at each completed turn with $r>1$. This is a teaching convention for events.`,
      t`預設圖中兩排點對應兩種快慢比。把 view 設為 1，在 $(z,r)$ 平面標出放電位置，每組最多抽取 130 點。每組再將步長減半，對照首兩次轉換的 $z$ 值。¦Two rows of dots correspond to the two time-scale ratios. Set view to 1 to locate spikes in the $(z,r)$ plane using at most 130 sampled events per group. Halve the step for each ratio and compare $z$ at the first two transitions.`,
      t`若 $r=0.01$ 且暫取 $z=0.2$，線性近似下振幅增大十倍約需 $\ln(10)/0.2=11.51$。跨過失穩點時可能仍有一段沉默。¦With $r=0.01$ and a frozen $z=0.2$, linearized growth by a factor of ten takes about $\ln(10)/0.2=11.51$. Silence can persist after loss of stability.`,
      t`改用 $r=0.9$ 判斷活動。哪些轉換偏差可能來自事件定義？單憑時間點能排除外來脈衝嗎？¦Change the activity threshold to $r=0.9$. Which transition shifts may depend on the event definition? Can spike times alone rule out external pulses?`,
      t`保持動力方程不變，只改 cutoff，再與第一課的脈衝模型比較。¦Keep the dynamics fixed, change only cutoff and compare with the pulse model in lesson one.`)
  ], `p = 0.04
view,cutoff = 0,1.0  # 0: spike times, 1: slow variable vs radius
assert 0.02 <= p <= 0.1
for row,eps in enumerate((p,p/2),1):
    def rates(r,z):
        return r*(z+2*r*r-r**4),eps*(0.5-r*r)
    for m in (50,100):
        h,r,z = 1/m,1.5,0.
        n = round(8*m/eps)
        switches,spikes = [],[]
        for i in range(1,n+1):
            a,b = rates(r,z)
            a,b = rates(r+h*a/2,z+h*b/2)
            R,Z = r+h*a,z+h*b
            if (r>cutoff)!=(R>cutoff):
                switches.append((round(i*h,3),round(Z,5)))
            r,z = R,Z
            assert 0 < r < 3
            if i%m==0 and r>cutoff:
                spikes.append((i*h,z,r))
            if view==1 and m==100 and i%max(1,n//110)==0:
                print("xy",z,r,"path"+str(row))
        print("eps h count (time,z)",eps,h,len(spikes),switches[:3])
        if m==100:
            stride = max(1,(len(spikes)+129)//130) if view==1 else 1
            for t,z,r in spikes[::stride]:
                x,y = (t,row) if view==0 else (z,r)
                print("xy",x,y,"dots:eps"+str(eps))`),
]
