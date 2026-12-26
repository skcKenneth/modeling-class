// Each row is a Chinese–English pair. Keep the two languages together when editing.
function chapter(text,code) {
  const [heading,...sections]=text.trim().split(/\n\n+/)
  const pairs=s=>s.split('\n').map(row=>row.split('¦'))
  const [title,prep]=pairs(heading)
  const lessons=sections.map(s=>{
    const [title,lead,...body]=pairs(s)
    const [example,exercise,hint]=body.splice(-3)
    return {title,lead,steps:body,example,exercise,hint}
  })
  return {title,prep,lessons,code:code.trim()}
}

export default [
chapter(String.raw`
讀數能支持多少位小數？¦How many digits can we trust?
科學記數法、四捨五入、Python 變數。¦Scientific notation, rounding and Python variables.

秤上看不見的差異¦What the display hides
電子秤以 0.1 g 為一格。兩次都顯示 2.3 g，就能斷言樣品一樣重嗎？¦A scale reads to 0.1 g. Are two samples displaying 2.3 g equally heavy?
理想四捨五入的最大誤差是半格。校準偏差要另外估計，不能包含在這半格中。¦Ideal rounding costs at most half a division. Calibration bias needs its own allowance.
把每次讀數改寫成可能真值的區間，再比較區間端點。¦Replace each reading by an interval of possible true values and compare endpoints.
2.26 和 2.34 g 都顯示 2.3 g，差達 0.08 g。¦Both 2.26 and 2.34 g display as 2.3 g, yet differ by 0.08 g.
同一把秤顯示 2.3 和 2.5 g。估計差值的上下界。¦Bound the difference if the scale shows 2.3 and 2.5 g.
最小差距用較高讀數的下界減較低讀數的上界。¦For the smallest gap subtract the upper end of the lower reading from the lower end of the higher one.

近零時用甚麼標準？¦A scale for tiny values
設參考值為 $r$、估計為 $y$。接近零時，百分比可能誤導。¦Let $r$ be the reference and $y$ the estimate. Percentages can mislead near zero.
絕對誤差 $e=|y-r|$ 有單位。相對誤差 $e/|r|$ 只在 $r\ne0$ 時有定義。¦Absolute error $e=|y-r|$ has units. Relative error $e/|r|$ requires $r\ne0$.
若有固定誤差限 $a$ 和隨量值變化的限額 $b|r|$，由三角不等式可用 $e\le a+b|r|$ 作合併檢查。¦An absolute allowance $a$ and a scale-dependent allowance $b|r|$ combine by the triangle inequality into the check $e\le a+b|r|$.
$a=0.05$ g、$b=0.01$。參考為 0 時容許 0.05 g，為 20 g 時容許 0.25 g。¦For $a=0.05$ g and $b=0.01$, the allowance is 0.05 g at zero and 0.25 g at 20 g.
若單位改為 mg，哪個係數要改？用同一對讀數驗證。¦Which coefficient changes in mg? Check the same readings.
$b$ 是比例。¦$b$ is dimensionless.

把顯示和判斷分開¦Round after testing
實驗把參考量四捨五入到 $p$ 位，再按混合容差逐一判斷。¦Round each reference to $p$ decimal places and test a mixed tolerance.
先保存未圓整的量，再用顯示值計算差距。輸出順序是參考、顯示、誤差、容差、是否通過。¦Keep the reference unrounded. Read the output as reference, display, error, allowance and pass flag.
數值 0 的參考列檢查零點。另換一個非零讀數，才能測出零點附近的失敗。¦The zero row checks the origin. A small nonzero input tests failure near it.
0.004 取兩位小數會顯示 0，誤差 0.004。即使顯示相同，判斷仍依賴容差。¦At two places 0.004 displays as 0 and loses 0.004. The verdict still depends on the tolerance.
比較 $p=1,2,3$，找出每列首次通過的位數。¦Compare $p=1,2,3$ and record the first passing precision per row.
不要用已格式化的誤差做比較。¦Compare before formatting the error.
`, `
p = 2
# 小數位（0 至 8 的整數） / decimal places (0–8)
d = int(p)
assert 0 <= d <= 8
for r in [0, 0.004, 0.016, 2.348, 20.038]:
    y = round(r, d)
    e, tol = abs(r-y), 0.002+0.001*abs(r)
    assert e <= 0.5*10**(-d)+1e-14
    print(r, y, round(e,9), round(tol,9), e <= tol)
    print("xy",r,e,"error")
    print("xy",r,tol,"limit")
`),

chapter(String.raw`
等價算式為何得出不同答案？¦When equivalent formulas disagree
誤差尺度、共軛有理化、微分近似。¦Error scales, conjugates and local linearization.

測一條繃緊的繩¦Measuring a taut rope
水平距離 1 m，把一端升高很小的 $x$ m，要多長的繩？¦Raise one end of a one-metre horizontal span by $x$ metres. How much extra rope is needed?
由直角三角形得增量 $f(x)=\sqrt{1+x^2}-1$。長度已用原跨度歸一化。¦In units of the original span, Pythagoras gives the excess $f(x)=\sqrt{1+x^2}-1$.
量度高度的偏差會改變問題的輸入。兩個幾乎相同的數相減，則可能抹去電腦保存的有效位。¦A height error changes the input. Subtracting nearly equal numbers can instead erase significant digits in the computation.
$x=0.01$ 時增量約 $0.00005$ m，遠小於高度。¦At $x=0.01$ the excess is about $0.00005$ m, much smaller than the rise.
若跨度改為 10 m 而高度不變，應如何換算？¦How would you rescale for a 10 m span at the same height?
先把高度除以跨度。¦First divide the rise by the span.

問題敏感還是算法不穩？¦Sensitivity versus stability
如何保留細小的增量？¦How can we keep the small excess?
乘以共軛，分子化成 $x^2$，故 $f=x^2/(\sqrt{1+x^2}+1)$。分母至少為 2。¦Multiply by the conjugate to obtain $f=x^2/(\sqrt{1+x^2}+1)$. Its denominator is at least 2.
對非零 $x$，一階相對放大率 $|xf'/f|=1+1/\sqrt{1+x^2}$。它不超過 2，故小量處的大相對計算誤差不能單靠輸入敏感度解釋。¦For nonzero $x$ the first-order relative amplification $|xf'/f|=1+1/\sqrt{1+x^2}$ is at most 2. Sensitivity alone cannot explain a large relative computational error here.
$x$ 很小時，高度偏差 1% 令伸長約偏差 2%，這是局部估計。¦Near zero a 1% height perturbation changes the excess by about 2%, locally.
分析 $\sqrt{1+x}-1$ 的穩定寫法和相對放大率。¦Find a stable expression and relative condition number for $\sqrt{1+x}-1$.
先指定根號的實數定義域。¦Check the real domain first.

追蹤消失的位數¦Track the lost digits
令 $x=10^{-p}$，比較原式、改寫式和高精度參考。¦Set $x=10^{-p}$ and compare both formulas against a higher precision reference.
用十進制字串建立參考輸入，以免預先帶入二進制轉換誤差。¦Construct the reference from a decimal string to avoid importing binary rounding first.
橫軸為指數，縱軸為相對誤差。參考值仍是近似值，應提高精度再查。¦Plot relative error against the exponent. Recheck the reference at higher precision.
若 $1+x^2$ 已捨入為 1，原式回傳 0，對正真值的相對誤差就是 1。¦If $1+x^2$ rounds to 1, the direct answer is 0 and its relative error is 1.
找出第一個令原式失去全部有效位的整數指數。¦Find the first integer exponent at which the direct formula loses all significant digits.
找輸出值變成零的一列。¦Locate the first zero output.
`, `
p = 9
# 最大指數 / last exponent
from decimal import Decimal as D, getcontext
from math import sqrt
getcontext().prec = 80
assert 1 <= p <= 30
for k in range(1,int(p)+1):
    u = D(10)**(-k)
    r = (1+u*u).sqrt()-1
    x = float(u)
    a, b = sqrt(1+x*x)-1, x*x/(sqrt(1+x*x)+1)
    assert abs(D(b)/r-1) < D('1e-14')
    print(k, a, b)
    for title,v in [('direct',a),('stable',b)]:
        print('xy', k, float(abs(D(v)/r-1)), title)
`),

chapter(String.raw`
補回缺失的溫度讀數¦Recovering missing temperatures
坐標、直線方程與多項式。¦Coordinates, straight lines and polynomials.

預留測點再選方法¦Hold out a sensor
每小時量一次溫度，如何估計兩次量測中間的值？¦With hourly temperatures, how do we estimate a value between readings?
在相鄰讀數間假設速率不變。用經過時間比例 $s=(t-t_0)/(t_1-t_0)$ 加權。¦Assume a constant local rate. Weight by elapsed fraction $s=(t-t_0)/(t_1-t_0)$.
線性估計 $(1-s)y_0+sy_1$ 在區間內不超出端點值。區間外權重可為負。¦The linear estimate $(1-s)y_0+sy_1$ stays between endpoint values inside the interval. Outside, a weight can be negative.
8 時 18°C、10 時 24°C，8 時半取 $s=1/4$，得到 19.5°C。¦From 18°C at 08:00 to 24°C at 10:00, the 08:30 estimate uses $s=1/4$ and gives 19.5°C.
若 9 時的預留讀數為 23°C，評估這條直線。¦Assess the line using a withheld 09:00 reading of 23°C.
預留點不能先參與擬合。¦Keep the test point out of the fit.

穿過所有點就足夠嗎？¦What does interpolation guarantee?
$n+1$ 個不同節點決定哪一類多項式？¦What polynomial is determined by $n+1$ distinct nodes?
對節點 $i$，取 $L_i(x)=\prod_{j\ne i}(x-x_j)/(x_i-x_j)$。它只在第 $i$ 個節點取 1，其餘節點取 0，故 $\sum y_i L_i$ 插值。¦At node $i$ the basis $L_i(x)=\prod_{j\ne i}(x-x_j)/(x_i-x_j)$ is 1 and at all other nodes 0. Thus $\sum y_iL_i$ interpolates.
若有兩個次數不超過 $n$ 的解，其差有 $n+1$ 個相異根，必為零。唯一性不保證中間值準確。¦Two degree-at-most-$n$ solutions differ by a polynomial with $n+1$ distinct roots. It vanishes identically. Uniqueness gives no accuracy between nodes.
若 $f$ 有連續的 $n+1$ 階導數，誤差是 $f^{(n+1)}(\xi)\prod_j(x-x_j)/(n+1)!$，其中 $\xi$ 在包含節點和求值點的區間。¦For $f$ with $n+1$ continuous derivatives, the error is $f^{(n+1)}(\xi)\prod_j(x-x_j)/(n+1)!$ for some point in the interval spanning the nodes and evaluation point.
在 0、1、2 量到 1、0、1，插值為 $(x-1)^2$，在 0.5 得 0.25；分段直線得 0.5。¦Values 1, 0, 1 at 0, 1, 2 give $(x-1)^2$. At 0.5 it predicts 0.25 while a line gives 0.5.
加入第三次項而不改變三個讀數。唯一性還成立嗎？¦Add a cubic term without changing any reading. Does uniqueness persist?
用三個節點構成根。¦Use the three nodes as roots.

端點的振盪¦Oscillation near the ends
以平滑的模擬熱峰比較三種方法。$p$ 是區間數。¦Compare three methods on a smooth synthetic heat peak with $p$ intervals.
自然三次樣條令端點二階導數為零，在內點匹配函數、一階與二階導數。解三對角系統取得各節點曲率。¦A natural cubic spline sets endpoint second derivatives to zero and matches values, slopes and curvature at interior knots. A tridiagonal solve gives the curvatures.
先固定測試位置，再比較等距和餘弦節點。分開記錄中央及兩端的最大誤差。¦Fix test locations before comparing uniform and cosine nodes. Report maximum errors separately at the centre and edges.
在 $x=0.2$，基準 $1/(1+25x^2)=0.5$，故預測 0.46 的絕對誤差為 0.04。¦At $x=0.2$ the reference $1/(1+25x^2)=0.5$, so a prediction of 0.46 misses by 0.04.
提高 $p$，找一個增加節點卻令端點附近更差的例子。¦Increase $p$ and find a case where extra nodes worsen the edge error.
留意全域多項式的最大誤差。¦Watch the maximum error of the global polynomial.
`, `
p = 8
# 分段數（3 至 18 的整數） / intervals (3–18)
import numpy as np
n = int(p)
assert 3 <= n <= 18
f = lambda x: 1/(1+25*x*x)
t = np.linspace(-.99,.99,101)
for x in [np.linspace(-1,1,n+1), -np.cos(np.arange(n+1)*np.pi/n)]:
    y = f(x)
    h = np.diff(x)
    A = np.diag(2*(h[:-1]+h[1:]))+np.diag(h[1:-1],1)+np.diag(h[1:-1],-1)
    m = np.r_[0,np.linalg.solve(A,6*np.diff(np.diff(y)/h)),0]
    k = np.searchsorted(x,t)-1
    s = (t-x[k])/h[k]
    line = (1-s)*y[k]+s*y[k+1]
    spline = line+h[k]**2*((s**3-s)*m[k+1]+((1-s)**3-(1-s))*m[k])/6
    poly = np.polynomial.Polynomial.fit(x,y,n)
    assert np.max(abs(poly(x)-y)) < 1e-6
    print('nodes', x.round(3))
    for label,z in [('line',line),('spline',spline),('poly',poly(t))]:
        err = abs(z-f(t))
        print(label,'centre / edges',err[abs(t)<.7].max(),err[abs(t)>=.7].max())
        if np.isclose(x[1],-1+2/n):
            for u,v in zip(t,z): print('xy',u,v,label)
`),

chapter(String.raw`
達標時間與求根¦Locating the threshold
連續函數、變化率和容差。¦Continuity, rates and tolerances.

先找到正確的一次越界¦The right crossing
水缸濃度降至目標值 $c$ 的時間是否唯一？¦Is the time at which tank concentration reaches $c$ unique?
定義 $f(t)=C(t)-c$。連續且端點異號保證中間有根。若函數亦嚴格單調，區間內只會有一個根。¦Let $f(t)=C(t)-c$. Continuity and opposite signs guarantee a root. Strict monotonicity suffices for uniqueness there.
若途中再注入色素，須按事件分段搜尋。跳變可跨過零卻沒有等於零的時刻。¦Split the search at each new injection. A jump can cross zero without ever equalling it.
$C(t)=8e^{-t}$、$c=2$，根是 $\log4$，在 1 和 2 分鐘之間。¦For $C(t)=8e^{-t}$ and $c=2$, the root is $\log4$, between minutes 1 and 2.
給出一個連續函數，兩個端點同號但中間有兩個根。¦Give a continuous function with two roots between endpoints of like sign.
試一條開口向上的拋物線。¦Try an upward parabola.

二分法和切線法¦Brackets and tangents
一個方法保留範圍，另一個利用斜率。¦One method preserves a bracket. The other uses slope.
每次保留異號半段，$k$ 步後寬度 $(b-a)/2^k$，中點誤差不超過其一半。遇到零即可停止。¦Halve the bracket while retaining opposite signs. After $k$ steps its width is $(b-a)/2^k$ and midpoint error is at most half that. Stop on an exact zero.
切線截距給 $x_{k+1}=x_k-f(x_k)/f'(x_k)$。若根簡單且函數二階連續可微，足夠靠近時由泰勒餘項得二次收斂。¦The tangent gives $x_{k+1}=x_k-f(x_k)/f'(x_k)$. Taylor's remainder gives quadratic convergence sufficiently near a simple root of a twice continuously differentiable function.
若 $f=(x-1)^2$，切線步只把誤差減半，而且根兩側沒有異號。¦For $f=(x-1)^2$, Newton merely halves the error and the signs do not bracket the root.
初始區間長 8，要保證中點誤差低於 0.01，需要幾步？¦Starting with width 8, how many halvings guarantee midpoint error below 0.01?
用嚴格不等式。¦Use a strict inequality.

殘差不是時間誤差¦From residual to time error
以 $x^2-2=0$ 的正根核對算法，$p$ 為 Newton 起點。¦Use the positive root of $x^2-2=0$ to test both algorithms. Start Newton at $p$.
在根與估計之間若 $|f'|\ge m>0$，中值定理給 $|x-r|\le |f(x)|/m$。平坦區的小殘差可能只給很弱的界。¦If $|f'|\ge m>0$ between estimate and root, the mean value theorem gives $|x-r|\le |f(x)|/m$. Flat regions can give weak bounds.
兩法都要求根誤差小於 $10^{-8}$。二分法用半區間長保證精度，Newton 法在本測試用已知正根核對。記錄求值次數、零斜率及失敗。¦Both target root error below $10^{-8}$. Bisection uses the half-width bound. This Newton test uses the known positive root. Record calls, zero slopes and failures.
起點 1 第一步到 1.5，殘差 0.25，實際根誤差約 0.086。¦One step from 1 reaches 1.5. The residual is 0.25 and the root error is about 0.086.
改用 0、0.01、負值起步，哪次找到錯誤分支？¦Try 0, 0.01 and a negative start. Which reaches the wrong branch?
檢查區間條件和殘差兩項。¦Check both interval membership and residual.
`, `
p = 1
from math import sqrt
a,b = 1.,2.
def f(x):
    global calls
    calls += 1
    return x*x-2
calls = 0
fa,fb = f(a),f(b)
assert fa<0<fb
for k in range(40):
    m = (a+b)/2
    if f(m)<0: a=m
    else: b=m
    assert a <= sqrt(2) <= b
    if (b-a)/2 < 1e-8: break
res = abs(f((a+b)/2))
print('bisect: calls incl. endpoints and final check / width / residual', calls,b-a,res)
x,calls,slopes = p,0,0
for j in range(31):
    fx = f(x)
    print('xy',j,abs(x-sqrt(2)))
    if abs(x-sqrt(2))<1e-8 or fx==0 or j==30: break
    slope = 2*x
    slopes += 1
    if slope==0: break
    x -= fx/slope
print('Newton: calls / derivatives / updates / residual / positive target met',calls,slopes,j,abs(fx),abs(x-sqrt(2))<1e-8)
`),

chapter(String.raw`
流量與總量¦Rates and totals
泰勒展開、定積分及等距取樣。¦Taylor expansions, integrals and uniform samples.

由水錶決定測量頻率¦Sampling a water meter
累積用水量 $V$ 每隔 $h$ 分鐘記錄一次。縮短間隔一定更準嗎？¦Read cumulative volume $V$ every $h$ minutes. Are shorter intervals always better?
以 $[V(t+h)-V(t)]/h$ 估計平均流率。每次讀數偏差至多 $\epsilon$，差商最壞可偏 $2\epsilon/h$。¦The average rate is $[V(t+h)-V(t)]/h$. Readings uncertain by $\epsilon$ allow a worst-case rate error $2\epsilon/h$.
反向由流率估總量時，各小段乘上寬度，誤差累積方式改變。¦Integrating rates multiplies by interval widths, changing error propagation.
讀數差 6 L，間隔 2 分鐘，每次誤差上限 0.1 L，平均流率為 $3\pm0.1$ L/min。¦A 6 L difference over two minutes with readings within 0.1 L gives $3\pm0.1$ L/min.
要將量測造成的流率誤差限制為 0.05 L/min，至少隔多久？¦What interval keeps measurement error within 0.05 L/min?
這個界未計算平均與瞬時流率的區別。¦This bound concerns averages, not instantaneous rates.

對稱如何消去誤差？¦Cancellation by symmetry
從左右兩個讀數分辨斜率和面積。¦Use symmetric readings for slope and area.
在中心展開兩側值，相減時偶次項消去。除以 $2h$ 得中心差分，三階導數有界時誤差為 $O(h^2)$。¦Subtract Taylor expansions on either side. Even terms cancel. Division by $2h$ gives a central difference of error $O(h^2)$ for bounded third derivative.
積分直線得梯形法。對兩個等長小段積分二次插值，權重為 $h(1,4,1)/3$，即 Simpson 法。複合使用需偶數段。¦Integrate a line for the trapezoid. Integrating the quadratic through three equally spaced values gives Simpson weights $h(1,4,1)/3$. Use an even number of subintervals.
$f(t)=t^2$，在 0、1、2 的值是 0、1、4。梯形總和為 3，Simpson 得 $8/3$，與積分相同。¦For $t^2$ at 0, 1, 2 the values are 0, 1, 4. Trapezoids give 3 while Simpson gives the exact $8/3$.
用三次多項式檢查 Simpson 是否仍精確。¦Check Simpson on a cubic polynomial.
以中點為原點，奇次項積分為零。¦Odd powers integrate to zero about the midpoint.

外推和噪聲¦Extrapolation under noise
以 $p$ 表示累積量的讀數偏差，將間隔逐次減半。¦Let $p$ be the reading error in cumulative volume. Halve the spacing repeatedly.
若 $A(h)=L+ch^2+O(h^4)$，則 $(4A(h/2)-A(h))/3$ 消去首項。噪聲未必遵守同一展開。¦If $A(h)=L+ch^2+O(h^4)$ then $(4A(h/2)-A(h))/3$ removes the leading error. Noise need not follow this expansion.
先以無噪聲的流率檢查積分，再對左右累積讀數加入反向偏差，觀察微分誤差。¦First integrate a clean rate. Next add opposite errors to the two volume readings and inspect the derivative.
兩個梯形近似若為 2.04 和 2.01，外推為 2.00。若粗細次序倒轉則得 2.05。¦Trapezoid estimates 2.04 and 2.01 extrapolate to 2.00. Reversing their order gives 2.05.
比較 $p=0$ 和 $p=0.001$，哪一種情況會有最佳間隔？¦Compare $p=0$ with $p=0.001$. Which has an interior best spacing?
以誤差最低點為準。¦Locate the minimum error.
`, `
p = 0.001
from math import exp, expm1
def trap(n):
    return (sum(exp(i/n) for i in range(1,n))+(1+exp(1))/2)/n
for k in range(2,11):
    n = 2**k
    h = 1/n
    a,b = trap(n),trap(2*n)
    ext = (4*b-a)/3
    assert abs(ext-expm1(1)) < abs(b-expm1(1))
    slope = (expm1(.5+h)+p-(expm1(.5-h)-p))/(2*h)
    print(n,'integral',b,ext,'slope',slope)
    print('xy', k,abs(slope-exp(.5)))
`),

chapter(String.raw`
多室收支的線性系統¦Coupled balances
向量、矩陣乘法、消元及範數。¦Vectors, matrix products, elimination and norms.

重複量測是否帶來新資訊？¦Independent balances
兩個水室穩態時，能否單靠室間流量推回兩個水位？¦Can steady exchange alone recover both water levels?
流量與差值成正比。只給 $x-y=2$ 和 $y-x=-2$，第二式是第一式的相反數。¦If flow is proportional to the difference, $x-y=2$ and $y-x=-2$ give the same information.
另量總量或固定一個邊界，才能消除同時平移兩個水位的自由度。¦Measure the total or fix a boundary to remove the free common shift.
等截面下若另知 $x+y=8$，相加得 $2x=10$，故水位為 5 和 3。¦With equal areas and $x+y=8$, addition gives $2x=10$, hence levels 5 and 3.
把第二個水室的截面改為兩倍，再用同樣總量重建。¦Double the second cross section and recover levels at the same total volume.
體積等於截面乘水位。¦Volume equals area times height.

小主元與條件數¦Pivots and conditioning
為何消元前要交換兩行？¦Why swap rows before elimination?
消去第一列下方元素時用倍數 $a_{i1}/a_{11}$。選絕對值最大者作主元可限制倍數。儲存消元倍數便得 $PA=LU$。¦Elimination uses multipliers $a_{i1}/a_{11}$. Partial pivoting bounds their magnitudes by one. Store the factors to obtain $PA=LU$.
設 $Ax=b\ne0$，$A$ 可逆，$r=b-Ay$。由 $x-y=A^{-1}r$ 及 $\|b\|\le\|A\|\|x\|$ 得相對誤差不超過 $\|A\|\|A^{-1}\|\|r\|/\|b\|$。¦For invertible $A$, $Ax=b\ne0$ and $r=b-Ay$, combine $x-y=A^{-1}r$ with $\|b\|\le\|A\|\|x\|$ to bound relative error by $\|A\|\|A^{-1}\|\|r\|/\|b\|$.
第一列為 $(0.001,1)$，不換行的倍數是 1000，換行後是 0.001。¦A first column $(0.001,1)$ gives multiplier 1000 before pivoting and 0.001 afterwards.
條件數為一萬時，相對殘差 $10^{-6}$ 能否保證四位有效數字？¦With condition number 10,000, does relative residual $10^{-6}$ guarantee four significant figures?
上界不等於實際誤差。¦A bound need not be attained.

以已知解檢查消元¦A known-solution test
令 $p$ 控制小主元和近乎重複方程的差距。兩個實驗各自使用一個矩陣。¦Use $p$ for a tiny pivot and for the gap between two nearly identical rows in separate systems.
第一組固定真解，直接比較選主元和原次序。第二組固定矩陣，輕微改變右端。¦Fix the true solution in the first test and compare row orders. In the second, perturb the right side only.
第二組需要對原資料也計殘差，否則會忽略量測偏差。¦Also evaluate the second residual against the original data to expose input error.
若兩式只差 $10^{-6}y$，右端差多 $10^{-7}$ 就會令 $y$ 改變 0.1。¦If rows differ by $10^{-6}y$, a right-side change of $10^{-7}$ shifts $y$ by 0.1.
把 $p$ 從 $10^{-6}$ 降到 $10^{-12}$。交換行可否修復第二組的敏感度？¦Lower $p$ from $10^{-6}$ to $10^{-12}$. Can pivoting cure the second sensitivity?
比較對原方程的殘差和對原真解的偏差。¦Compare the original residual and the deviation from the true solution.
`, `
p = 1e-10
import numpy as np
assert 1e-14 <= p <= .1
A = np.array([[p,1.],[1.,1.]])
truth = np.array([1.,2.])
b = A@truth
for order in [[0,1],[1,0]]:
    (a,c),(d,e) = A[order]
    s,t = b[order]
    y = (t-d/a*s)/(e-d/a*c)
    x = (s-c*y)/a
    print(order,x,y)
assert np.linalg.norm([x-1,y-2]) < 1e-10
B = np.array([[1.,1.],[1.,1.+p]])
b = B@truth
z = np.linalg.solve(B,b+[0.,1e-9])
print('condition, residual, error',np.linalg.cond(B),np.linalg.norm(B@z-b),np.linalg.norm(z-truth))
`),

chapter(String.raw`
從有噪聲的資料估計參數¦Estimation under noise
插值、線性系統、內積與正交投影。¦Interpolation, linear systems, inner products and projection.

量測與預測分兩步¦Fit first, test separately
以溫度校準感測器。直線無法通過全部點，如何選斜率？¦Calibrate a sensor against temperature. Which slope should we use when a line misses some points?
假設偏移量固定且各讀數同等可信，把誤差平方相加。若極端誤差常見，這個目標會過分重視離群值。¦Assume a constant offset and equally reliable readings. Sum squared errors, noting that large outliers can dominate.
在量測之前指定哪些設定只作驗證，再對訓練資料擬合 $y=a+bt$。¦Reserve validation settings in advance, then fit $y=a+bt$ to the training data.
固定斜率 2，讀數扣去 $2t$ 後得 1、1、4，最佳固定偏移量為平均值 2。¦For slope 2, corrected readings 1, 1, 4 give the least-squares offset 2, their mean.
將最後讀數改成 40，比較平均數和中位數。¦Change 4 to 40 and compare the mean with the median.
分別計算絕對損失和平方損失。¦Compare absolute and squared losses.

投影與三角系統¦Projection and triangular solves
為甚麼要令殘差垂直於每個特徵向量？¦Why make the residual orthogonal to each feature column?
沿方向 $v$ 展開 $\|b-A(x+tv)\|^2$。一次項對所有 $v$ 消失，等價於 $A^TAx=A^Tb$，其餘增量 $t^2\|Av\|^2$ 非負。¦Expand $\|b-A(x+tv)\|^2$. The linear term vanishes for every $v$ iff $A^TAx=A^Tb$. The remaining change $t^2\|Av\|^2$ is nonnegative.
滿列秩時解唯一。薄 QR 分解 $A=QR$ 給 $Rx=Q^Tb$，避免形成條件數在二範數下平方的正規矩陣。¦Full column rank gives uniqueness. Thin QR yields $Rx=Q^Tb$, avoiding the squared 2-norm condition number of the normal matrix.
只有常數欄時，正交即殘差和為零，故截距是樣本平均。¦With an intercept only, orthogonality means residuals sum to zero, giving the sample mean.
若兩欄完全相同，找一個不改變預測的參數方向。¦Find a parameter direction leaving predictions unchanged for identical columns.
嘗試相反的係數增量。¦Try opposite coefficient increments.

準確預測與不可靠係數¦Good fits, unstable coefficients
兩個感測器讀數愈接近，$p$ 愈小。¦A smaller $p$ makes the sensors more alike.
在相同矩陣和讀數上分別用正規方程和 QR。把係數誤差、訓練殘差及新場景預測誤差分欄。¦Use the same matrix and observations for both methods. Separate coefficient error, training residual and new-scenario prediction error.
新場景刻意使兩個訊號分開，檢查原來被掩蓋的係數偏差。¦A deliberately separated test pair exposes coefficient errors hidden during calibration.
兩欄相同時係數 $(1,2)$ 和 $(3,0)$ 預測一樣。在測點 $(1,0)$，預測分別為 1 和 3。¦Identical columns cannot distinguish $(1,2)$ from $(3,0)$. At $(1,0)$ the predictions are 1 and 3.
關掉噪聲再比較兩法，區分資料和算法造成的差異。¦Remove noise and compare again to separate data sensitivity from algorithmic loss.
固定同一個 $p$。¦Keep $p$ fixed.
`, `
p = 0.00001
import numpy as np
assert 1e-10 <= p <= 1
t = np.linspace(1,2,12)
A = np.column_stack((t,t+p*np.cos(5*t)))
x = np.array([1.,2.])
b = A@x+1e-6*np.sin(8*t)
Q,R = np.linalg.qr(A)
assert np.allclose(Q.T@Q,np.eye(2)) and np.allclose(Q@R,A)
def report(z):
    print(z,'coef / fit / test',np.linalg.norm(z-x),np.linalg.norm(A@z-b),abs(z[0]-1))
report(np.linalg.solve(R,Q.T@b))
try: report(np.linalg.solve(A.T@A,A.T@b))
except np.linalg.LinAlgError: print('Normal matrix numerically singular')
`),

chapter(String.raw`
公平比較逐步算法¦Comparing time steppers
初值、斜率與泰勒展開，可重溫共同基礎 10.4。¦Initial conditions, slopes and Taylor expansion. See Foundations 10.4.

用沖洗解作基準¦A flushing benchmark
水缸體積 10 L，流入清水每分鐘 5 L，等量流出。怎樣測試兩種求解器？¦A 10 L tank has equal clean inflow and outflow at 5 L per minute. How can we test two solvers?
完全混合給 $C'=-0.5C$，取 $C(0)=1$，解析解 $C(t)=e^{-t/2}$。只比較相同物理時刻。¦Perfect mixing gives $C'=-0.5C$ with $C(0)=1$, hence $C(t)=e^{-t/2}$. Compare at identical times.
記錄斜率求值次數。每步呼叫模型一次、兩次或四次，不能只看步數。¦Count model calls. Different methods sample the slope once, twice or four times per step.
8 分鐘後真值約為 0.018316。若得 0.02，相對誤差約 9.2%。¦After 8 minutes the exact value is about 0.018316. A prediction of 0.02 errs by about 9.2%.
體積加倍後應怎樣調整基準？¦How should the reference change if volume doubles?
重新計算單位時間換走的比例。¦Recompute the fraction replaced per minute.

一步的缺陷如何累積？¦From one step to many
Euler 只沿起點切線走一步。¦Euler takes a single tangent step.
從真解出發，$y(t+h)=y(t)+hf(t,y(t))+h^2y''(\xi)/2$。故有界二階導數下的一步狀態缺陷為 $O(h^2)$。¦From the exact state, $y(t+h)=y(t)+hf(t,y(t))+h^2y''(\xi)/2$. A bounded second derivative gives an $O(h^2)$ state defect.
改良 Euler 先預測終點，再平均兩端斜率。經典 RK4 以權重 $1,2,2,1$ 除以 6 組合四個階段，兩個中間斜率用不同預測。¦Heun averages the initial and predicted end slopes. Classical RK4 weights four stages by $1,2,2,1$ divided by 6, using different midpoint predictions.
$h=1$ 時首步 Euler 得 0.5。平均斜率 $(-0.5-0.25)/2$ 給 Heun 值 0.625，真值約 0.607。¦At $h=1$ Euler gives 0.5. Averaging slopes $(-0.5-0.25)/2$ gives Heun 0.625, compared with about 0.607.
把步長減半，核對首步缺陷和固定終點誤差的縮減比例。¦Halve the step and compare reduction factors for the first defect and fixed-time error.
固定終點時步數亦增加。¦The number of steps grows at a fixed final time.

同預算與同精度¦Equal work and equal accuracy
以 $p$ 次斜率計算為預算，跑到同一終點。¦Allow $p$ slope evaluations to reach the same endpoint.
把預算調為 4 的倍數，三種方法便可用盡。輸出同時列出達到指定誤差的首個倍增預算。¦Use a multiple of four so all methods spend the full budget. Also find the first tested doubled budget meeting a target.
避免將最先測到的可行預算稱為最小成本。步長太大時還要查非負性。¦The first tested passing budget need not be minimal. Check nonnegativity at large steps.
預算 80 可做 80 步 Euler、40 步 Heun 或 20 步 RK4。¦A budget of 80 buys 80 Euler, 40 Heun or 20 RK4 steps.
把誤差目標收緊十倍，排序會否改變？¦Tighten the target tenfold. Does the ranking change?
記下未達標的方法。¦Record methods that miss the target.
`, `
p = 80
from math import exp
def solve(m,b):
    n = b//m
    h,y = 8/n,1.
    f = lambda u: -u/2
    for i in range(n):
        a = f(y)
        if m == 1: y += h*a
        elif m == 2: y += h*(a+f(y+h*a))/2
        else:
            c = f(y+h*a/2)
            d = f(y+h*c/2)
            y += h*(a+2*c+2*d+f(y+h*d))/6
    return abs(y-exp(-4))
budget = 4*max(2,int(p/4))
assert budget <= 100000 and solve(4,80) < 2e-6
for m in [1,2,4]:
    first = None
    for j in range(12):
        b = 8*2**j
        e = solve(m,b)
        if first is None and e<1e-4: first = b
        print('xy',j,e,'stages'+str(m))
    print(m,'budget/error',budget,solve(m,budget),'first pass',first)
`),

chapter(String.raw`
自動調步與事件¦Adaptive steps and events
先學求根與單步方法。¦Review root finding and single-step methods.

求解器會看漏短脈衝嗎？¦Can a solver miss a pulse?
流量只在 1 至 1.02 分鐘間突增。自動步長知道嗎？¦Flow surges only between minutes 1 and 1.02. Can a step controller tell?
只在少數位置取樣，兩個不同階數的公式可能同時漏掉整個脈衝。差距為零也會誤判。¦Two formulas sampling a few points can both miss the pulse. Even zero disagreement can mislead.
已知切換時刻就切開積分，在各段內用同一側的模型。未知的連續門檻則先夾出區間再求根。¦Split integration at known switches, using the correct one-sided model on each segment. Bracket unknown continuous crossings before solving for them.
強度 50 L/min 持續 0.02 min，共多 1 L。只看兩端可能得到 0 L。¦An extra 50 L/min for 0.02 min contributes 1 L. Endpoint samples alone can report zero.
設計一個只看每分鐘讀數會遺漏的事件。¦Design a missed event under one-minute sampling.
同時列出起訖時間。¦Specify both endpoints.

從誤差估計調整步長¦Designing a controller
把同一初值的 Euler 與 Heun 結果作差，較低階方法的局部缺陷如何估計？¦What does the Euler–Heun difference estimate from a shared initial state?
光滑區域中兩法共享一次項，差值大小 $d$ 通常為 $Kh^2$ 加高階項，估計 Euler 的一步缺陷。¦In a smooth region both methods share the first-order term. Their absolute difference $d$ typically starts with $Kh^2$, estimating the Euler defect.
令新差值約為容差 $\tau$，得 $h_{new}=0.9h\sqrt{\tau/d}$。限制增減幅；若 $d>\tau$ 就拒步，保持原狀態。¦Targeting tolerance $\tau$ suggests $h_{new}=0.9h\sqrt{\tau/d}$. Cap changes and reject without advancing if $d>\tau$.
$d=4\tau$ 時下一步取原來的 0.45 倍。若差為零則按預定上限增步。¦For $d=4\tau$ use 0.45 of the old step. For zero difference apply the growth cap.
若差值主項為五次方，控制指數應改為多少？¦What exponent applies if the difference starts at fifth order?
把預測的誤差比寫成步長比的冪。¦Write the error ratio as a power of the step ratio.

被拒的步也有成本¦Rejected steps cost work
用 $p$ 作局部絕對容差。切換後的衰減率由 1 增至 6。¦Use $p$ as the local absolute tolerance. Decay rate jumps from 1 to 6.
採用 Heun 的候選值。每次嘗試均計兩次求值，步長不得越過切換點或終點。¦Accept the Heun candidate. Charge two evaluations per attempt and clip steps at the switch and endpoint.
用線性插值估計半衰時間，與解析時間比較。局部量的容差不直接限制時間誤差。¦Interpolate the half-life and compare with its exact time. A local state tolerance does not directly bound a timing error.
切換在 $t=1$，半衰時間 $\log 2$ 在切換前，終值為 $e^{-7}$。¦The half-life $\log 2$ precedes the switch at $t=1$. The final value is $e^{-7}$.
把容差縮小一百倍，比較拒步、總成本和時間偏差。¦Tighten tolerance a hundredfold. Compare rejections, total work and timing error.
不要用接受步數代替嘗試次數。¦Count attempted steps as well as accepted ones.
`, `
p = 0.0001
from math import exp, log, sqrt
assert 1e-7 <= p <= 0.01
t,y,h = 0.,1.,.4
tries = rejected = 0
hit = None
for end,k in [(1.,1.),(2.,6.)]:
    while t < end:
        h = min(h,end-t)
        a = -k*y
        low = y+h*a
        high = y+h*(a-k*low)/2
        d = abs(high-low)
        tries += 1
        if d <= p:
            if y > .5 >= high: hit = t+h*(y-.5)/(y-high)
            t,y = t+h,high
            if p >= 1e-5: print('xy', t,h)
        else: rejected += 1
        h *= min(2,max(.2,.9*sqrt(p/d))) if d else 2
        assert tries < 40000
assert hit is not None and 0 < hit < 1 and abs(y-exp(-7)) < .02
print('calls, rejected, time error, final error',2*tries,rejected,hit-log(2),y-exp(-7))
`),

chapter(String.raw`
大型稀疏系統¦Sparse systems
矩陣消元、特徵值與正定性。¦Elimination, eigenvalues and positive definiteness.

封閉水室欠一條條件¦A missing constraint
一列等體積水室只與鄰居交換。穩態收支可否決定濃度？¦A row of equal-volume cells exchanges only with neighbours. Do steady balances determine concentration?
令 $D$ 取相鄰差，$L=D^TD$。常數向量被消去，因此純交換穩態還需要總量。¦Let $D$ take neighbour differences and $L=D^TD$. Constants vanish, so the exchange equilibrium also needs total mass.
隱式一步給 $A=I+rL$。若 $r>0$，非零 $v$ 有 $v^TAv=\|v\|^2+r\|Dv\|^2>0$，故可用共軛梯度法。¦An implicit step gives $A=I+rL$. For $r>0$ and nonzero $v$, $v^TAv=\|v\|^2+r\|Dv\|^2>0$, permitting conjugate gradients.
兩格、$r=1$ 時對角為 2，非對角為 $-1$，特徵值 1 和 3。¦Two cells with $r=1$ give diagonal 2, off-diagonal $-1$ and eigenvalues 1 and 3.
三格時寫出首行和中間一行。¦Write the boundary row and middle row for three cells.
端點只有一個鄰居。¦An endpoint has just one neighbour.

新值何時可以使用？¦When to use new values
寫 $A=B+L+U$，三項是對角、嚴格下三角和嚴格上三角。¦Split $A=B+L+U$ into diagonal, strictly lower and strictly upper parts.
Jacobi 同步求 $Bx_{k+1}=b-(L+U)x_k$。Gauss–Seidel 使用新值，故 $(B+L)x_{k+1}=b-Ux_k$。¦Jacobi solves $Bx_{k+1}=b-(L+U)x_k$ simultaneously. Gauss–Seidel uses new entries, giving $(B+L)x_{k+1}=b-Ux_k$.
若迭代為 $x_{k+1}=Tx_k+c$，減去固定點式得 $e_k=T^ke_0$。相容範數下 $\|T\|<1$ 即保證收斂。一般定常線性迭代對任意起點收斂的判據是譜半徑小於 1。¦Subtract the fixed point from $x_{k+1}=Tx_k+c$ to get $e_k=T^ke_0$. A compatible norm below 1 suffices. The general criterion for all starts is spectral radius below 1.
兩格例子的 Jacobi 迭代矩陣每行絕對值和為 0.5，故最大誤差每步至少減半。¦The two-cell Jacobi matrix has absolute row sums 0.5, so the maximum error at least halves each step.
找出任意正 $r$ 時內部行的 Jacobi 收縮界。¦Find the interior row contraction bound for any positive $r$.
兩側係數各除以對角元。¦Divide both neighbour weights by the diagonal.

由答案製造測試輸入¦Manufacture a test system
把 $p$ 設為格數，先指定平滑解，再反推右端向量。¦Set $p$ to the cell count. Prescribe a smooth solution and manufacture the right side.
以相同的相對殘差門檻比較兩種迭代，另算真實解誤差。直接解提供第二重檢查。¦Use the same relative residual target, also measuring true error. Check against a direct solve.
為了可讀性以稠密陣列示範，另數出三條對角線的儲存量。報告時要列明實際使用哪一種。¦For clarity the example allocates a dense array. Count the tridiagonal entries separately. Report which representation was actually used.
100 格需要 10,000 個稠密位置，非零位置只有 298 個。¦For 100 cells only 298 of 10,000 dense entries are nonzero.
在固定 $p$ 下增加交換係數，比較迭代數。¦Raise exchange strength at fixed $p$ and compare iterations.
同時追蹤收縮界。¦Track the contraction bound too.
`, `
p = 20
import numpy as np
n = int(p)
assert 3 <= n <= 100
D = np.diff(np.eye(n),axis=0)
A = np.eye(n)+2*D.T@D
v = np.sin(np.linspace(0,np.pi,n))
b = A@v
assert np.allclose(np.linalg.solve(A,b),v)
print('dense bytes / nonzero entries', A.nbytes,np.count_nonzero(A))
for method in ['Jacobi','GS']:
    x = np.zeros(n)
    for j in range(1,2001):
        if method == 'Jacobi': x += (b-A@x)/A.diagonal()
        else:
            for i in range(n): x[i] += (b[i]-A[i]@x)/A[i,i]
        rel = np.linalg.norm(b-A@x)/np.linalg.norm(b)
        if rel < 1e-8: break
    assert rel < 1e-8
    print(method,j,rel,np.linalg.norm(v-x))
`),

chapter(String.raw`
難以觀測的方向¦Weakly observed directions
正交投影、矩陣範數及秩。¦Orthogonal projections, matrix norms and rank.

由兩個訊號找來源¦Recovering two sources
感測器可精確量得總量，卻只對兩個來源之差有微弱反應。¦Sensors measure the total well but respond weakly to a difference between sources.
在正交的和、差坐標中，量測可簡化為 $(u,pv)$。若 $p$ 很小，輸入差異很難在讀數中辨認。¦In orthonormal sum and difference coordinates the measurements reduce to $(u,pv)$. Small $p$ hides differences.
在 $p=0$，所有相同 $u$ 的解均給相同讀數；在 $p>0$ 仍可唯一但非常敏感。¦At $p=0$ any $v$ with the same $u$ fits. For positive $p$ uniqueness can coexist with severe sensitivity.
$p=0.01$，差通道多 0.002，反推的 $v$ 便多 0.2。¦For $p=0.01$, an extra 0.002 in the difference channel adds 0.2 to recovered $v$.
若允許 $v$ 偏差 0.1，求儀器容許噪聲。¦How much sensor noise permits error 0.1 in $v$?
沿差方向單獨分析。¦Isolate the difference direction.

冪法能看見哪個方向？¦Which direction does power iteration find?
先分析實對稱矩陣，再用於 $A^TA$。¦Start with a real symmetric matrix, then apply the analysis to $A^TA$.
以正交特徵向量展開起點。乘 $k$ 次後，各分量為 $c_i\lambda_i^k$。若第一分量非零且主特徵值模嚴格最大，其餘相對分量按 $|\lambda_i/\lambda_1|^k$ 消失。¦Expand the start in an orthonormal eigenbasis. After $k$ products the components are $c_i\lambda_i^k$. A nonzero leading component and strictly dominant magnitude force other ratios to decay as $|\lambda_i/\lambda_1|^k$.
主值為負時方向可交替變號。若 $A=U\Sigma V^T$，則 $A^TA$ 的特徵值為 $\sigma_i^2$。反推時對每個非零奇異值除以 $\sigma_i$，最弱方向反而放大最多。¦A negative dominant value can flip signs. If $A=U\Sigma V^T$, $A^TA$ has eigenvalues $\sigma_i^2$. Inversion divides by each nonzero $\sigma_i$, amplifying the weakest direction most.
特徵值 4 和 2、初始係數相等時，五次後次分量比為 $1/32$。¦For eigenvalues 4 and 2 and equal initial coefficients, the ratio after five steps is $1/32$.
取一個令冪法永遠找不到主方向的初值。¦Choose a start that never finds the leading direction.
把一個投影設為零。¦Set one projection to zero.

截斷的代價¦The price of truncation
比較完全求逆和捨棄弱方向的估計。¦Compare full inversion with dropping a weak direction.
固定真值，先逐一改變噪聲，再固定噪聲改變 $p$。用相同輸出範數衡量兩法。¦Hold the truth fixed. Vary noise at fixed $p$, then $p$ at fixed noise. Use the same error norm.
捨棄弱方向可抑制噪聲，也會抹去真實訊號。不可只看訓練殘差。¦Truncation suppresses noise but discards real signal too. A training residual alone is insufficient.
若 $v=0.3$，直接丟掉此方向令誤差固定為 0.3。完全反推只有在噪聲幅度低於 $0.3p$ 時更準。¦Dropping $v=0.3$ costs 0.3. Full inversion wins only for noise magnitude below $0.3p$.
改變真值的弱分量，畫出兩法優劣分界。¦Change the true weak component and mark the crossover.
同時保留噪聲為零的對照。¦Keep a noise-free control.
`, `
p = 0.02
import numpy as np
assert 0 < p < 1
A = np.diag([1.,p])
truth = np.array([1.,.3])
x = np.ones(2)
for k in range(8):
    x = A.T@(A@x)
    x /= np.linalg.norm(x)
assert abs(x[1]/x[0]-p**16) < 1e-12
print('power direction',x)
U,s,Vt = np.linalg.svd(A)
print('fixed noise 0.003 / full error', .003/p)
for noise in np.unique(np.r_[np.linspace(0,.6*p,41),.003]):
    coeff = U.T@(A@truth+[0.,noise])/s
    for label,c in [('full',coeff),('cut',coeff*[1,0])]:
        print('xy',noise,np.linalg.norm(Vt.T@c-truth),label)
`),

chapter(String.raw`
縮步與收斂的條件¦What refinement guarantees
第 7–8 章的單步誤差、差分遞推與幾何級數。¦Single-step errors from Chapters 7–8, recurrences and geometric sums.

一個看似更準的失敗方法¦A consistent formula that fails
求 $y'=0$。電腦若把第二個起點多寫一點，後來會怎樣？¦Solve $y'=0$. What if the second starting value is perturbed slightly?
考慮 $y_{n+2}-3y_{n+1}+2y_n=-h f_n$。代入光滑真解，左側一次項為 $-hy'$，缺陷為 $O(h^2)$，所以一致。¦Consider $y_{n+2}-3y_{n+1}+2y_n=-h f_n$. For a smooth solution the linear term is $-hy'$, leaving $O(h^2)$ defect and hence consistency.
齊次特徵多項式為 $(z-1)(z-2)$。根 2 使起始誤差倍增，違反零穩定的根條件，即根模至多為 1，且單位圓上的根均為單根。¦The homogeneous polynomial is $(z-1)(z-2)$. Root 2 amplifies startup errors and violates the root condition for zero stability. All roots must have modulus at most 1, with unit roots simple.
起始誤差為 0 和 $\epsilon$ 時，誤差為 $(2^n-1)\epsilon$。即使 $\epsilon=h^2$，固定終點 $n=1/h$ 時仍可爆升。¦Initial errors 0 and $\epsilon$ give $(2^n-1)\epsilon$. Even $\epsilon=h^2$ can explode at fixed time $n=1/h$.
用重根 1 的例子展示另一種失穩。¦Construct a second failure with a double root at 1.
重根會產生與步數成正比的項。¦A repeated root contributes a term proportional to step count.

從局部推到全局¦An error bound over the whole run
何時可以把每步的缺陷加起來？¦When may we accumulate individual defects?
設真解與迭代留在同一適用區域，$f$ 對狀態具有 Lipschitz 常數 $L$，且 $|y''|\le M$。令 $e_n$ 為絕對誤差，Euler 更新相減得 $e_{n+1}\le(1+hL)e_n+Mh^2/2$。¦Assume both trajectories stay in the region where $f$ is Lipschitz in state with constant $L$ and $|y''|\le M$. Subtract the Euler updates to get $e_{n+1}\le(1+hL)e_n+Mh^2/2$ for absolute error.
若初值準確，疊代並求等比和，當 $L>0$ 且 $nh\le T$，有 $e_n\le Mh(e^{LT}-1)/(2L)$，因 $1+hL\le e^{hL}$。若 $L=0$ 則直接求和得 $MTh/2$。¦For exact initial data, sum the geometric progression. If $L>0$ and $nh\le T$, $1+hL\le e^{hL}$ gives $e_n\le Mh(e^{LT}-1)/(2L)$. For $L=0$ direct summation gives $MTh/2$.
以 $y'=-y$、$y(0)=1$、$T=1$ 為例，$L=M=1$。步長 0.1 的誤差上界約 0.0859，實際約 0.0192。¦For $y'=-y$, $y(0)=1$ and $T=1$, take $L=M=1$. Step 0.1 gives a bound near 0.0859 and actual error about 0.0192.
若初值已有偏差，界要增加哪一項？¦What term accounts for an initial error?
保留遞推中的齊次解。¦Keep the homogeneous part of the recurrence.

觀察收斂階與捨入平台¦Observed order and round-off
$p$ 是每一步保留的小數位。另保留未刻意捨入的對照。¦Round to $p$ places after each step and keep an unrounded control.
固定問題與終點，算 $q=\log_2(E_h/E_{h/2})$。只有進入首項主導且誤差非零的範圍才可解讀。¦At fixed final time compute $q=\log_2(E_h/E_{h/2})$. Interpret only when errors are nonzero and the leading term dominates.
零穩定關乎縮步時擾動的傳播。絕對穩定則問指定步長下衰減測試方程會否被放大。¦Zero stability concerns perturbations under refinement. Absolute stability asks about amplification on a decay test at a chosen step.
若誤差由 0.008 降至 0.004，觀察階為 1。刻意捨入後兩誤差相等，則為 0。¦Errors 0.008 and 0.004 give order 1. Equal nonzero errors after rounding give order 0.
調整 $p$ 並尋找縮步不再改善的第一列。¦Change $p$ and locate the first row where refinement stops helping.
記錄每步捨入之前的改變量。¦Inspect the change before rounding.
`, `
p = 4
import math
old = None
for k in range(2,15):
    n = 2**k
    x = y = 1.
    for i in range(n):
        x -= x/n
        y = round(y-y/n,int(p))
    a,b = abs(x-math.exp(-1)),abs(y-math.exp(-1))
    assert a <= math.expm1(1)/(2*n)+1e-12
    print(n,a,b,'order',math.log2(old/a) if old else '-')
    for label,e in [('raw',a),('rounded',b)]:
        print('xy', k,math.log10(max(e,1e-16)),label)
    old = a
`),

chapter(String.raw`
快慢過程與剛性¦Fast and slow scales
線性系統、誤差控制及第 11 章的穩定概念。¦Linear systems, error control and Chapter 11 stability.

最短的過程決定全部步長？¦Which timescale sets the step?
兩個獨立衰減模態起始皆為 1。慢模態速率為 1，快模態為 $p$，觀察至 $t=1$。¦Two decay modes start at 1. Their rates are 1 and $p$. Observe to $t=1$.
真解是 $e^{-t}$ 和 $e^{-pt}$。快模態消失後，目標可能只需要粗略跟蹤慢模態。¦The solutions are $e^{-t}$ and $e^{-pt}$. Once the fast mode fades, only the slower trend may need resolution.
若顯式法為免放大快模態而被迫用遠小於慢模態精度所需的步長，就出現剛性造成的負擔。¦Stiffness becomes costly when explicit stability forces steps far smaller than those required for slow-mode accuracy.
$p=1000$ 時快模態降至 $e^{-10}$ 只要 0.01 個時間單位，慢模態此時仍約 0.99。¦At $p=1000$ the fast component reaches $e^{-10}$ in 0.01 time units. The slow one is still about 0.99.
把容許誤差由 0.01 改為百萬分之一，快模態需追蹤多久？¦How long must the fast mode be resolved if tolerance changes from 0.01 to one part per million?
解指數不等式。¦Invert the exponential.

兩個放大因子¦Two amplification factors
用 $y'=\lambda y$，設 $z=h\lambda$。何時會把真實衰減模擬成增長？¦For $y'=\lambda y$ put $z=h\lambda$. When does decay become numerical growth?
前向一步給 $R=1+z$。負實 $\lambda$ 要求 $-2<z<0$ 才會衰減，若還要求非負則需 $z\ge-1$。¦Forward Euler gives $R=1+z$. For negative real $\lambda$, decay requires $-2<z<0$. Preserving nonnegativity additionally needs $z\ge-1$.
後向一步解 $(1-z)y_{n+1}=y_n$。若 $\Re z<0$，則 $|1-z|>1$，必有 $|R|<1$。正交可對角化系統可逐模態檢查，非正規系統還可能暫時放大。¦Backward Euler solves $(1-z)y_{n+1}=y_n$. If $\Re z<0$, then $|1-z|>1$ and $|R|<1$. Orthogonally diagonalizable systems separate by mode. Nonnormal systems may exhibit transient growth.
$z=-4$ 時兩因子是 $-3$ 和 $0.2$。後者穩定，但真值 $e^{-4}$ 只有約 0.0183。¦At $z=-4$ the factors are $-3$ and $0.2$. The latter is stable but the true factor is only about 0.0183.
令 $z=-1.5$，檢查有界、衰減和正值三項。¦At $z=-1.5$ check boundedness, decay and positivity separately.
逐步相乘檢查符號。¦Track signs across steps.

同精度下的計算代價¦Work at matched accuracy
以終點兩模態的最大絕對誤差作驗收，再比計算量。¦Match the maximum absolute error across the two modes at the endpoint before comparing work.
前向和後向 Euler 逐次加倍步數。另試自適應 Euler–Heun，記錄遭拒步數。每個後向步都需解一個對角系統。¦Double step counts for forward and backward Euler. Also try adaptive Euler–Heun, recording rejected steps. Each implicit step solves a diagonal system.
函數求值與解方程的成本不同。輸出列出操作數，不代表實測時間。終點合格也不能保證中途門檻時間準確。¦Function calls and solves have different costs. These are operation counts, not timings. Endpoint accuracy need not imply accurate event times.
若 $p=1000$，500 步時快模態的前向因子是 $-1$，終點仍有幅度 1，不能通過。¦At $p=1000$, 500 forward steps give fast factor $-1$. The final magnitude remains 1 and fails.
把 $p$ 逐級增加，另加「整條軌跡非負」條件，記錄排序是否改變。¦Raise $p$ in stages and impose nonnegativity throughout. Does the ordering change?
保留發散與超出預算的列。¦Keep divergent and over-budget trials.
`, `
p = 1000
from math import exp,sqrt
assert 1 <= p <= 5000
rates = [1.,p]
err = lambda y: max(abs(v-exp(-k)) for v,k in zip(y,rates))
target = .002
for implicit in [False,True]:
    for j in range(3,15):
        n = 2**j
        r = [1/(1+k/n) if implicit else 1-k/n for k in rates]
        if max(map(abs,r))>=1:
            print('nondecaying',n)
            continue
        y = [1.,1.]
        for i in range(n): y = [a*b for a,b in zip(r,y)]
        if err(y)<=target:
            print('solves' if implicit else 'calls',n,err(y))
            break
    else: print('over budget')
t,h,y = 0.,.1,[1.,1.]
attempt = reject = 0
tol = 1e-4
while t < 1 and attempt < 50000:
    h = min(h,1-t)
    trial = [v*(1-h*k) for v,k in zip(y,rates)]
    high = [v-h*k*(u+v)/2 for v,u,k in zip(y,trial,rates)]
    d = max(abs(u-v) for u,v in zip(trial,high))
    attempt += 1
    if d<=tol: y,t = high,t+h
    else: reject += 1
    h *= min(2,max(.2,.9*sqrt(tol/d))) if d else 2
assert t==1 and all(abs(v)<=1 for v in y)
print('adaptive calls, rejects, error, pass',2*attempt,reject,err(y),err(y)<=target)
`),
]
