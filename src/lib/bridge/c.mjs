// One worked model and one independent transfer per lesson. Durations and measurements are teaching examples.
export default [
  // C01
  {
    ask: "一個只進水的水箱在第 0、2、5 分鐘分別有 8、16、25 L 水。哪一段加水較多？哪一段平均入水較快？|A tank has only an inlet. At 0, 2 and 5 min it holds 8, 16 and 25 L. Which interval adds more water? Which has the faster average inflow?",
    idea: "把時間畫在橫軸，水量畫在縱軸。兩個讀數連成的直線是割線。它的斜率 $\\Delta V/\\Delta t$ 表示每分鐘平均增加多少公升。$\\Delta$ 表示終值減初值。|Plot time horizontally and volume vertically. The straight line through two readings is a secant. Its slope $\\Delta V/\\Delta t$ gives the average litres gained per minute. Each $\\Delta$ means final minus initial.",
    hint: "分別在兩段割線下畫直角三角形，標出水平長度和垂直增量。|Sketch a right triangle under each secant. Label its horizontal span and vertical rise.",
    work: "首段增加 $16-8=8$ L，平均 $8/2=4$ L/min。次段增加 $25-16=9$ L，平均 $9/3=3$ L/min。次段加得多，首段加得快。倒過來取首段兩點，$(8-16)/(0-2)=4$，斜率不變。|The first interval adds $16-8=8$ L at $8/2=4$ L/min. The second adds $25-16=9$ L at $9/3=3$ L/min. More water enters in the second, but faster in the first. Reversing the first pair gives $(8-16)/(0-2)=4$, the same slope.",
    try: "一輛巴士行車 0、10、30 分鐘時，里程表分別顯示 120、126、134 km。哪段平均車速較高？可否由此判斷最高車速？|A bus odometer reads 120, 126 and 134 km at 0, 10 and 30 min. Which interval has the higher average speed? Can you infer the maximum speed?",
    answer: "首段行 6 km，用時 $10/60$ h，平均 36 km/h。次段行 8 km，用時 $20/60$ h，平均 24 km/h。首段較快。停車和加速可得同一段總里程，無法得出最高車速。|The first 6 km take $10/60$ h, averaging 36 km/h. The next 8 km take $20/60$ h, averaging 24 km/h. The first is faster. Stops and bursts of speed could give the same distances, so the maximum is unknown.",
    pitfall: "直接比較 8 和 9 忽略了時長。相同時刻的兩個讀數不能用來除以零求速率。|Comparing 8 with 9 ignores duration. Readings at the same time cannot give a rate by division by zero.",
    change: "把最後時間改成 4，先猜排名會否改變。再改成 2，確認程式停止計算該段。|Change the final time to 4 and predict the ranking. Then use 2 and check that the interval is rejected.",
    code: "t = [0, 2, 5]\nv = [8, 16, 25]\nfor i in range(1, len(t)):\n    dt = t[i] - t[i-1]\n    if dt <= 0:\n        print(\"Check times\")\n        break\n    dv = v[i] - v[i-1]\n    print(dt, \"min\", dv, \"L\", dv/dt, \"L/min\")"
  },
  // C02
  {
    ask: "流量計在 $t=2$ 分鐘漏記。附近的模型為 $q(t)=(t^2-4)/(t-2)$ L/min。圖線接近甚麼高度？該點有讀數嗎？|A flow meter misses $t=2$ min. Nearby, $q(t)=(t^2-4)/(t-2)$ L/min. What height does the graph approach? Is there a reading at that point?",
    idea: "極限描述輸入任意靠近某點時輸出的趨勢。畫左右兩支箭頭靠近同一個空心點。點上的實際值可以另定，甚至沒有定義。|A limit describes the output as the input approaches a point arbitrarily closely. Draw arrows from both sides to the same open circle. The value at the point can differ or be undefined.",
    hint: "先把分子寫成兩個一次因式的積，再標明約分時排除了哪個時刻。|Factor the numerator into two linear factors. Mark the time excluded when cancelling.",
    work: "$t\\ne2$ 時，$t^2-4=(t-2)(t+2)$，故 $q=t+2$。從左取 1.9、1.99 得 3.9、3.99，從右取 2.1、2.01 得 4.1、4.01。因 $q-4=t-2$，兩邊的誤差都可任意小，極限為 4 L/min。原式在 2 分鐘無定義，4 是模型估值。|For $t\\ne2$, $t^2-4=(t-2)(t+2)$ gives $q=t+2$. From the left, 1.9 and 1.99 give 3.9 and 3.99. From the right, 2.1 and 2.01 give 4.1 and 4.01. Since $q-4=t-2$, the error can be arbitrarily small on either side. The limit is 4 L/min. The formula is undefined at 2 min, so 4 is a model estimate.",
    try: "某站在 $t=3$ 小時報出 9 kW，其餘附近時刻用 $(t^2-9)/(t-3)$ kW 描述。模型趨向多少？可以刪去記錄嗎？|A station reports 9 kW at $t=3$ h. Nearby power follows $(t^2-9)/(t-3)$ kW. What is the limit? Should you discard the reading?",
    answer: "在 $t\\ne3$ 時約去 $t-3$，得到 $t+3$，故極限為 6 kW。實測比估值高 3 kW。應保留原值，先查設備或當時有沒有突發負載。|Cancelling $t-3$ for $t\\ne3$ leaves $t+3$, so the limit is 6 kW. The reading is 3 kW higher. Preserve it and check for a meter issue or a sudden load.",
    pitfall: "幾個接近的數值只提示趨勢。這裏能確定極限，靠的是約分後的誤差關係。|A few close values only suggest a trend. The error relation after cancellation establishes this limit.",
    change: "把最小非零步長改成 0.000001，對照原式與簡式，留意兩個相近數相減的捨入誤差。|Change the smallest positive step to 0.000001. Compare the two forms for rounding effects when subtracting nearby numbers.",
    code: "step = 0.01\nfor h in [-0.1, -step, 0, step, 0.1]:\n    t = 2 + h\n    if t == 2:\n        print(t, \"undefined\")\n    else:\n        print(t, (t*t-4)/(t-2), t+2)"
  },
  // C03
  {
    ask: "運送 $x$ kg 貨物，甲收 10 元，超過 2 kg 改收 16 元。乙首 2 kg 內每 kg 收 5 元，超出部分每 kg 收 3 元。哪一條收費線在 2 kg 處會跳躍？|For $x$ kg of freight, A charges 10 units up to 2 kg and 16 above that. B charges 5 per kg for the first 2 kg and 3 per extra kg. Which graph jumps at 2 kg?",
    idea: "內點連續要同時滿足左極限、右極限和該點函數值三者相等。兩側相同但缺值可補空點。定義域的端點只查可接近的一側。|Continuity at an interior point requires the left limit, right limit and actual value to coincide. Equal limits with a missing value leave a hole you can fill. At a domain endpoint, check only the accessible side.",
    hint: "分別計算 1.99、2、2.01 kg 的費用，用實心點標出 2 kg 實際收費。|Find each fee at 1.99, 2 and 2.01 kg. Use a filled dot for the actual fee at 2 kg.",
    work: "取 1.99、2、2.01 kg。甲三個費用為 10、10、16，左極限為 10，右極限為 16，不能跨跳位連線。乙的右段為 $10+3(x-2)$，三個費用為 9.95、10、10.03。左右極限同為 10，圖線連續但斜率由 5 變 3。插值時要在折角分段。|For 1.99, 2 and 2.01 kg, A charges 10, 10 and 16. Its limits are 10 and 16, so do not draw a line across the jump. B uses $10+3(x-2)$ on the right, giving 9.95, 10 and 10.03 for the three masses. Both limits are 10. The slope changes from 5 to 3, so split interpolation at the corner.",
    try: "儀表在 $t<4$ 秒顯示 $2t$，在 $t>4$ 顯示 $8-(t-4)$，單位為 V。第 4 秒記作 0 V。連續嗎？哪個修訂值能接合兩段？|A meter displays $2t$ V for $t<4$ s and $8-(t-4)$ V for $t>4$. It records 0 V at 4 s. Is the record continuous? What replacement would join the pieces?",
    answer: "左右趨勢分別為 $2(4)=8$ 和 $8-0=8$ V，均不等於 0。若證實 0 代表缺值，可另存 8 V 作連續模型估值，並保留原始記錄。|The two limits are $2(4)=8$ and $8-0=8$ V, different from 0. If 0 is confirmed to flag a missing value, save 8 V separately as the continuous model estimate and retain the original.",
    pitfall: "連續只保證接得上。兩段斜率不同仍可有折角。|Continuity ensures the pieces meet. Different slopes can still form a corner.",
    change: "把乙超出部分的單價改成 8，觀察右側斜率和門檻費用哪一項改變。|Raise B’s extra rate to 8. Which changes, the right slope or the threshold fee?",
    code: "rate = 3\nfor x in [1.99, 2, 2.01]:\n    a = 10 if x <= 2 else 16\n    b = 5*x if x <= 2 else 10 + rate*(x-2)\n    print(x, a, round(b, 3))"
  },
  // C04
  {
    ask: "水箱的水量 $V(t)=t^2$ L，時間以分鐘計。第 2 分鐘結束那一刻的流量，與頭兩分鐘的平均流量相同嗎？|A tank holds $V(t)=t^2$ L after $t$ minutes. Is the flow at exactly 2 minutes equal to the average over the first two?",
    idea: "固定圖上的一點，把割線另一端沿曲線移近。當正、負時間增量所得斜率趨向同一有限值，這個切線斜率就是瞬時變化率，即導數。|Fix one point and slide the other end of the secant towards it along the curve. If slopes for positive and negative time increments approach the same finite value, that tangent slope is the instantaneous rate, or derivative.",
    hint: "用 $t+h$ 代替 $t$，在分子展開平方。約去非零的 $h$ 後才取極限。|Replace $t$ by $t+h$ and expand the square. Cancel nonzero $h$ before taking the limit.",
    work: "增量為 $(t+h)^2-t^2=2th+h^2$。除以 $h\\ne0$ 得差商 $2t+h$，當 $h\\to0$ 得 $V'(t)=2t$。因此 $V'(2)=4$ L/min。頭兩分鐘的平均只有 $(4-0)/2=2$ L/min。另看 $d(t)=\\lvert t\\rvert$，在 0 左斜率為 −1，右斜率為 1，雖然中心差商為 0，仍不可導。|The increment is $(t+h)^2-t^2=2th+h^2$. Divide by $h\\ne0$ to get $2t+h$. As $h\\to0$, $V'(t)=2t$. Thus $V'(2)=4$ L/min. The first two minutes average only $(4-0)/2=2$ L/min. For comparison, $d(t)=\\lvert t\\rvert$ has slopes −1 and 1 at 0 from opposite sides. Its centred quotient is zero but no derivative exists.",
    try: "小車在 $0 \\le t \\le 2$ 秒的位置為 $s=3t$ m，$t>2$ 秒時為 $s=6+(t-2)$ m。位置連續嗎？可否把第 2 秒前後各一秒的平均速度當成該刻的導數？|A cart follows $s=3t$ m up to 2 s and $s=6+(t-2)$ m thereafter. Is position continuous? Does the average velocity from 1 to 3 s give the derivative at 2 s?",
    answer: "兩式在 2 秒相接於 6 m。平均速度為 $(7-3)/2=2$ m/s。左斜率 3 m/s，右斜率 1 m/s，兩者不同，故此分段模型在 2 秒不可導。|Both formulas meet at 6 m at 2 s. The average velocity is $(7-3)/2=2$ m/s. The left slope is 3 m/s and the right slope is 1 m/s, so this piecewise model is not differentiable at 2 s.",
    pitfall: "連續未必可導。在記錄起點只可從右側估算，不能假設已核對兩側。|A continuous curve may have a corner. At the start of a record only a right estimate is available.",
    change: "把步長縮小十倍，對照兩個模型的前向、後向、中心差商，留意中心值為零但兩側斜率相反的情形。|Reduce the step tenfold. Compare forward, backward and centred differences for both models. Look for a zero centred estimate despite opposing one-sided slopes.",
    code: "h = 0.1\nfor f, t in [(lambda t: t*t, 2), (abs, 0)]:\n    forward = (f(t+h)-f(t))/h\n    back = (f(t)-f(t-h))/h\n    print(forward, back, (forward+back)/2)"
  },
  // C05
  {
    ask: "水深 $H(t)=(t-2)^2+1$ m，$0\\le t\\le4$，時間以小時計。畫出水深及其變化率。水深為正時，水位可以下降嗎？|Depth is $H(t)=(t-2)^2+1$ m for $0\\le t\\le4$ hours. Sketch depth and its rate. Can a positive depth be falling?",
    idea: "把每個時刻的切線斜率畫成另一幅圖的高度。原圖的位置表示水深，導函數的正負表示上升或下降，數值越負代表下降越快。|Plot each tangent slope as a height on a new graph. The original height gives depth. The derivative’s sign tells whether it rises or falls. More negative means faster decline.",
    hint: "先標出第 1、2、3 小時的水深，再把上一課的平方差商套在 $t-2$ 上。|Mark depths at hours 1, 2 and 3. Apply the previous square difference quotient to $t-2$.",
    work: "取第 1、2、3 小時，三點水深依次為 2、1、2 m。差商 $2(t-2)+h$ 的極限是 $H'(t)=2(t-2)$，三點斜率為 $-2,0,2$ m/h。原圖是開口向上的拋物線，導函數是一條過 $(2,0)$ 的直線。0 至 2 小時水深為正且下降。|At hours 1, 2 and 3 the depths are 2, 1 and 2 m. The quotient $2(t-2)+h$ tends to $H'(t)=2(t-2)$, giving slopes $-2,0,2$ m/h. The parabola opens upwards and its derivative is a line through $(2,0)$. Depth is positive and falls over hours 0 to 2.",
    try: "水池在第 0、1、3 小時深度為 6、4、1 m。哪段平均下降最快？能直接得出每小時減少多少立方米嗎？|A pool is 6, 4 and 1 m deep at hours 0, 1 and 3. Which interval falls fastest on average? Can you infer cubic metres lost per hour?",
    answer: "兩段平均變化率為 $-2/1=-2$ 及 $-3/2=-1.5$ m/h，首段下降較快。還欠水平方向截面積資料。若池壁垂直且底面積為 10 m²，首段平均淨減少 $2\\times10=20$ m³/h。|The average rates are $-2/1=-2$ and $-3/2=-1.5$ m/h, so the first falls faster. Cross-sectional area is missing. With vertical walls and a 10 m² base the first net loss would average $2\\times10=20$ m³/h.",
    pitfall: "把區間平均斜率標在中點只是估計。二次式恰好吻合，其他曲線未必如此。|An interval slope plotted at the midpoint is an estimate. It matches exactly for quadratics but need not for other curves.",
    change: "把 k 由 0 改成 1，加入三次項。比較各中點的割線估值、導數及誤差，下一課會推導三次項的公式。|Set k to 1 to add a cubic term. Compare secant estimates, derivatives and errors at the midpoints. The next lesson derives the cubic rule.",
    code: "k = 0\ndef depth(t):\n    return (t-2)**2 + 1 + k*t**3\nfor a in range(4):\n    m = a+0.5\n    s = depth(a+1)-depth(a)\n    d = 2*(m-2) + 3*k*m*m\n    print(m, s, d, s-d)"
  },
  // C06
  {
    ask: "一個有進水口及出水口的水箱在開始後 0 至 3 分鐘的水量為 $V(t)=10-3t+t^3$ L。第 0、1、2 分鐘的淨流量各是多少？|A tank with inlet and outlet holds $V(t)=10-3t+t^3$ L during minutes 0 to 3. What are the net rates at 0, 1 and 2 min?",
    idea: "相減時常數抵消。和的差商可逐項相加，固定倍數可以提出。展開 $(t+h)^n$ 時，一次項 $nt^{n-1}h$ 來自選一個因子取 $h$，其餘取 $t$。除以 $h$ 取極限後得正整數冪法則。|Constants cancel in a difference. Quotients of sums split into sums, and constant factors pull out. In $(t+h)^n$, choosing one factor to supply $h$ and the rest $t$ gives $nt^{n-1}h$. Dividing by $h$ and taking the limit gives the positive integer power rule.",
    hint: "先把 $(t+h)^3$ 的四項寫齊，減去 $t^3$，再除以 $h$。|Write all four terms of $(t+h)^3$, subtract $t^3$, then divide by $h$.",
    work: "展開 $(t+h)^3=t^3+3t^2h+3th^2+h^3$，故三次項差商為 $3t^2+3th+h^2$，極限為 $3t^2$。所以 $V'=0-3+3t^2$。三個淨流量是 $-3,0,9$ L/min，起點取右導數。負值表示出水多於進水，零表示收支相抵。|Expanding $(t+h)^3=t^3+3t^2h+3th^2+h^3$ gives the quotient $3t^2+3th+h^2$, tending to $3t^2$. Hence $V'=0-3+3t^2$. The rates are $-3,0,9$ L/min, using the right derivative at the start. A negative rate means outflow exceeds inflow. Zero means balance.",
    try: "某設備開機 $t$ 小時的累積耗電量為 $E(t)=5+2t^2+t^4$ kWh。第 1 小時結束的功率是多少？起始讀數多 4 kWh 會有影響嗎？|An energy meter reads $E(t)=5+2t^2+t^4$ kWh after $t$ hours. What is power at the end of hour 1? What if the initial reading is 4 kWh higher?",
    answer: "$E'=4t+4t^3$，代入 1 得 8 kWh/h，即 8 kW。整條讀數曲線上移 4 kWh 只改變常數，功率不變。|Since $E'=4t+4t^3$, substituting 1 gives 8 kWh/h or 8 kW. Shifting all readings up by 4 kWh changes only the constant, leaving power unchanged.",
    pitfall: "$t^3$ 求導既要乘以 3 也要降一次冪。只降冪會低估流量中的這一項。|Differentiating $t^3$ requires both a factor of 3 and a power drop. Dropping only the power underestimates this term.",
    change: "改變初始水量，檢查數值差商會否跟着變。把步長減半，觀察差商與公式的差距。|Change the initial volume and check the numerical slopes. Halve the step and observe how close they get to the formula.",
    code: "initial = 10\nh = 0.001\ndef v(t):\n    return initial - 3*t + t**3\nfor t in (0, 1, 2):\n    print(t, (v(t+h)-v(t))/h, -3+3*t*t)"
  },
  // C07
  {
    ask: "長方形地墊受拉伸，$t$ 秒時長 $u=3+t$ cm，寬 $v=2+2t$ cm。第 1 秒結束時面積增加多快？|A rectangular mat stretches. At $t$ seconds its length is $u=3+t$ cm and width $v=2+2t$ cm. How fast is its area growing at 1 s?",
    idea: "畫出原長方形、兩條新增窄帶和角落小塊。面積增加 $v\\Delta u+u\\Delta v+\\Delta u\\Delta v$。兩邊均可導時，最後一項除以時間增量後趨向零，因為 $\\Delta u/\\Delta t$ 趨向有限值而 $\\Delta v\\to0$。|Draw the original rectangle, two new strips and a corner. The area gain is $v\\Delta u+u\\Delta v+\\Delta u\\Delta v$. For differentiable sides the last term divided by elapsed time tends to zero because $\\Delta u/\\Delta t$ has a finite limit and $\\Delta v\\to0$.",
    hint: "一條窄帶用原寬乘長的增量，另一條用原長乘寬的增量。先各算一次。|Multiply the old width by the length increment, then the old length by the width increment. Calculate the strips separately.",
    work: "除以時間增量再取極限，得 $A'=u'v+uv'$。在 $t=1$，兩邊均為 4 cm，故 $A'=1(4)+4(2)=12$ cm²/s。驗算 $A=6+8t+2t^2$，所以 $A'=8+4t$，結果一致。|Divide by elapsed time and take limits to obtain $A'=u'v+uv'$. Both sides equal 4 cm at $t=1$, so $A'=1(4)+4(2)=12$ cm²/s. Expanding gives $A=6+8t+2t^2$ and $A'=8+4t$, confirming the result.",
    try: "按售價 $p$ 元估計每日銷量為 $100-2p$ 件。從 30 元起稍微加價，每日收入會上升嗎？|At price $p$ the expected daily sales are $100-2p$ items. Will a small price rise from 30 increase daily revenue?",
    answer: "收入 $R=p(100-2p)$。在 30 元，價格效應為 $1(40)=40$，銷量效應為 $30(-2)=-60$。淨斜率為 $-20$，即每加一元，日收入在局部約減 20 元。這是小變動估計，實際件數是整數。|Revenue is $R=p(100-2p)$. At 30, the price effect is $1(40)=40$ and the sales effect is $30(-2)=-60$. The net slope is $-20$ daily revenue units per price unit. This is a local estimate with whole items modelled continuously.",
    pitfall: "直接算 $u'v'$ 只相乘兩個速率，漏掉兩條窄帶，單位也變成 cm²/s²。|Multiplying $u'v'$ misses both strips and gives cm²/s².",
    change: "把寬度增速改為零。先預測哪條窄帶消失，再核對三種算法。|Set the width growth rate to zero. Predict which strip vanishes, then check all three methods.",
    code: "b, t, h = 2, 1, 0.001\ndef area(t):\n    return (3+t)*(2+b*t)\nprint(2+3*b+2*b*t)\nprint((2+b*t)+(3+t)*b)\nprint((area(t+h)-area(t))/h)"
  },
  // C08
  {
    ask: "生產 $x>0$ kg 材料的總成本為 $u=120+3x$ 元。總成本上升時，每公斤平均成本在 10 kg 處如何改變？|Producing $x>0$ kg costs $u=120+3x$ units. As total cost rises, how does cost per kilogram change at 10 kg?",
    idea: "對可導的 $u,v$ 且 $v\\ne0$，把相鄰兩個比值相減並通分。寫 $u_+=u(x+h)$，$v_+=v(x+h)$。分子 $u_+v-uv_+$ 可改寫為 $v\\Delta u-u\\Delta v$，分母為 $vv_+$。|For differentiable $u,v$ with $v\\ne0$, subtract neighbouring ratios over a common denominator. Write $u_+=u(x+h)$ and $v_+=v(x+h)$. The numerator $u_+v-uv_+$ becomes $v\\Delta u-u\\Delta v$, over $vv_+$.",
    hint: "把每個增量除以 $h$。想想分母中兩個因子各自趨向甚麼。|Divide each increment by $h$. What does each denominator factor approach?",
    work: "因 $v$ 連續，$v_+\\to v$，得 $(u/v)'=(vu'-uv')/v^2$。取 $v=x$，平均成本 $C=120/x+3$，故 $C'=-120/x^2$。在 10 kg 處總成本斜率為 3 元/kg，平均成本斜率為 −1.2 元/kg²。用 $u=xC$ 核對，$15+10(-1.2)=3$。|Continuity gives $v_+\\to v$, so $(u/v)'=(vu'-uv')/v^2$. Taking $v=x$, average cost is $C=120/x+3$ and $C'=-120/x^2$. At 10 kg, total cost rises at 3 units/kg while average cost falls at 1.2 units/kg². Check $u=xC$ with $15+10(-1.2)=3$.",
    try: "混合槽在 $t$ 分鐘有 $6+t$ g 鹽及 $2+t$ L 溶液。第 2 分鐘結束時鹽量和濃度是否同時增加？|A mixing tank has $6+t$ g of salt in $2+t$ L of solution at $t$ min. At 2 min are salt mass and concentration both rising?",
    answer: "鹽量增加率為 1 g/min。濃度是鹽量除以體積，導數為 $(4-8)/4^2=-0.25$ g/(L·min)。溶液被稀釋。這裏假定混合均勻且體積為正。|Salt increases at 1 g/min. Concentration is salt mass divided by volume, with derivative $(4-8)/4^2=-0.25$ g/(L·min). The solution dilutes, assuming uniform mixing and positive volume.",
    pitfall: "固定成本可以在零產量存在，平均成本卻不能在零產量定義。分母接近零時微小輸入誤差可造成大影響。|Fixed cost can exist at zero output, where average cost is undefined. A near-zero denominator can amplify small input errors.",
    change: "將步長減至 0.00001。比較接近零與遠離零的兩處，哪裏較依賴步長？|Cut the step to 0.00001. Which estimate depends more on step size, near zero or away from it?",
    code: "def avg(x):\n    return (120+3*x)/x\nh = 0.001\nfor x in (10, 0.01):\n    print(x, (avg(x+h)-avg(x))/h, -120/x**2)"
  },
  // C09
  {
    ask: "圓形水漬半徑為 $r(t)=1+2t$ cm，時間以分鐘計。第 2 分鐘結束，面積每分鐘增加多少？|A circular wet patch has radius $r(t)=1+2t$ cm after $t$ minutes. How fast does its area grow at 2 min?",
    idea: "畫出時間到半徑、半徑到面積的箭頭。兩層可導時，外層在當前輸入的斜率乘內層斜率就是總變化率，$(f(g(t)))'=f'(g(t))g'(t)$。單位由 cm²/cm 乘 cm/min 變為 cm²/min。|Draw arrows from time to radius and from radius to area. With differentiable layers, multiply the outer slope at the current input by the inner slope, $(f(g(t)))'=f'(g(t))g'(t)$. The units cm²/cm times cm/min give cm²/min.",
    hint: "先求此刻的半徑，再用圓環面積的增量找每增加一厘米的局部變化。|Find the current radius first. Use the added ring to find the local change per centimetre.",
    work: "$A=\\pi r^2$，所以 $\\Delta A=\\pi(2r+\\Delta r)\\Delta r$。除以 $\\Delta t$ 取極限得 $A'=2\\pi r r'$，即使 $r'=0$ 也適用。在 $t=2$，$r=5$，$r'=2$，故 $A'=20\\pi$ cm²/min，約 62.83。|From $A=\\pi r^2$, $\\Delta A=\\pi(2r+\\Delta r)\\Delta r$. Dividing by $\\Delta t$ and taking limits gives $A'=2\\pi r r'$, valid even for $r'=0$. At $t=2$, $r=5$ and $r'=2$, so $A'=20\\pi$ cm²/min, about 62.83.",
    try: "立方體氣囊的邊長模型為 $s(t)=4-(t-1)^2$ cm，時間以秒計。第 1 秒結束時，體積和體積變化率各是多少？|A cubic airbag has side $s(t)=4-(t-1)^2$ cm after $t$ seconds. Find its volume and rate of volume change at 1 s.",
    answer: "$s(1)=4$，所以 $V=s^3=64$ cm³。$s'=-2(t-1)$，故 $V'=3s^2s'=0$ cm³/s。邊長瞬間停變，模型只適用於仍為立方體且邊長為正的時段。|Since $s(1)=4$, $V=s^3=64$ cm³. With $s'=-2(t-1)$, $V'=3s^2s'=0$ cm³/s. The side pauses instantaneously. The model requires a cubic shape and positive length.",
    pitfall: "$2\\pi r$ 只表示面積對半徑的變化率。若半徑不變，面積也應不變。|The factor $2\\pi r$ gives change per unit radius. A constant radius must give zero area growth.",
    change: "將 b 改成零。先預測半徑和面積變化率，再用時間差商核對。|Set b to zero. Predict the radius and area rate before checking the time quotient.",
    code: "from math import pi\nb, t, h = 2, 2, 0.001\ndef r(t):\n    return 1 + b*t\ndef area(t):\n    return pi*r(t)**2\nprint(r(t), 2*pi*r(t)*b)\nprint((area(t+h)-area(t-h))/(2*h))"
  },
  // C10
  {
    ask: "某物質原有 100 g，每小時剩下前一小時的 80%。若連續按固定相對速率衰減，1 小時後的瞬時變化率是多少？|A 100 g sample retains 80% each hour. Assuming continuous decay at a constant relative rate, how fast is the mass changing at 1 h?",
    idea: "$a^t$ 的差商為 $a^t(a^h-1)/h$。第二因子的極限只與正底數有關。使它等於 1 的底數記作 $e\\approx2.71828$，故 $(e^t)'=e^t$。自然對數是指數函數的反函數。指數函數嚴格遞增且導數處處大於零。依反函數求導定理，它的反函數在正半軸可導。由 $e^{\\ln x}=x$ 求導，$x(\\ln x)'=1$，得 $(\\ln x)'=1/x$，限 $x>0$。|The quotient for $a^t$ is $a^t(a^h-1)/h$. The second factor has a limit depending only on the positive base. The base giving 1 is $e\\approx2.71828$, so $(e^t)'=e^t$. The natural logarithm inverts the exponential. The exponential is strictly increasing with positive derivative everywhere. By the inverse function theorem its inverse is differentiable on the positive axis. Differentiate $e^{\\ln x}=x$ to get $x(\\ln x)'=1$, hence $(\\ln x)'=1/x$ for $x>0$.",
    hint: "把 $0.8^t$ 寫成 $e^{t\\ln(0.8)}$。用鏈式法則找出每小時的相對速率。|Write $0.8^t$ as $e^{t\\ln(0.8)}$. Use the chain rule to find the relative rate per hour.",
    work: "$M=100e^{kt}$，一小時倍率 $e^k=0.8$，所以 $k=\\ln(0.8)\\approx-0.22314$ 每小時。$M'=kM$，故 $M'(1)=80\\ln(0.8)\\approx-17.85$ g/h。首小時減少 20 g 是整段的結果。|Write $M=100e^{kt}$. Since $e^k=0.8$, $k=\\ln(0.8)\\approx-0.22314$ per hour. Thus $M'=kM$ and $M'(1)=80\\ln(0.8)\\approx-17.85$ g/h. The loss of 20 g covers the entire first hour.",
    try: "菌落面積在 3 天內由 2 增至 4 cm²。假設固定連續相對增長率，求第 3 天結束的增長速度。兩次讀數能證實假設嗎？|A colony grows from 2 to 4 cm² in 3 days. Assuming constant relative growth, find the rate at day 3. Do the readings verify the assumption?",
    answer: "$e^{3k}=4/2$，$k=\\ln(2)/3$ 每天。末速率 $4k\\approx0.924$ cm²/天。兩點也可連成直線，需要更多觀測才能檢查模型。|From $e^{3k}=4/2$, $k=\\ln(2)/3$ per day. The final rate $4k\\approx0.924$ cm²/day. A straight line also fits two points, so more observations are needed.",
    pitfall: "每期減少 20% 不能直接寫作連續率 −0.2。取對數前要構成正的無量綱比值。|A 20% loss per period does not imply a continuous rate of −0.2. Take logs of positive dimensionless ratios.",
    change: "把倍率改成 1.1，預測斜率的符號。觀察不同底數在零點的斜率與自然對數。|Change the factor to 1.1 and predict the slope sign. Compare slopes at zero for different bases with their natural logs.",
    code: "from math import e, log\na, h = 0.8, 0.0001\nfor b in (a, 2, e, 3):\n    print(b, (b**h-1)/h, log(b))\nm = 100*a\nd = 100*(a**(1+h)-a**(1-h))/(2*h)\nprint(d, m*log(a), d/m)"
  },
  // C11
  {
    ask: "水箱水深 $x$ cm 與存量關係為 $V=2x^2$ L。讀數 5 cm 高估了 0.1 cm。用切線估計真實存量，再檢查估計誤差是否超過 0.05 L。|Tank volume is $V=2x^2$ L at depth $x$ cm. A reading of 5 cm is 0.1 cm too high. Estimate the actual volume with a tangent. Does the estimate miss by more than 0.05 L?",
    idea: "放大曲線上的一小段，用通過已知點、具有相同斜率的直線代替。輸入偏移 $h$ 時，$f(x+h)\\approx f(x)+f'(x)h$。這是附近的預測，距離越遠越要檢查偏差。|Zoom into a short stretch of curve. Replace it with the line through the known point with the same slope. For an input shift $h$, $f(x+h)\\approx f(x)+f'(x)h$. This is local, so check errors as the distance grows.",
    hint: "高估表示修正量為負。將 $2(5+h)^2$ 展開，找出切線忽略的一項。|An overestimate needs a negative correction. Expand $2(5+h)^2$ and find the term omitted by the tangent.",
    work: "$V(5)=50$，$V'(5)=20$ L/cm。取 $h=-0.1$ 得 $50-2=48$ L。原式為 $50+20h+2h^2$，真值 48.02 L，少估 0.02 L。由 $2h^2\\le0.05$ 得可容許 $\\lvert h\\rvert\\le\\sqrt{0.025}$ cm，約 0.158 cm。|Here $V(5)=50$ and $V'(5)=20$ L/cm. Taking $h=-0.1$ gives $50-2=48$ L. The exact $50+20h+2h^2$ gives 48.02 L, an underestimate of 0.02 L. Solving $2h^2\\le0.05$ gives $\\lvert h\\rvert\\le\\sqrt{0.025}$ cm, about 0.158 cm.",
    try: "邊長 10 m 的正方形場地擴至 10.3 m。切線估計增加多少面積？若誤差上限為 0.05 m²，這個估法夠準嗎？|A square site grows from side 10 m to 10.3 m. Estimate the area gain by a tangent. Is it accurate to 0.05 m²?",
    answer: "$A'=2x$，估計增加 $20(0.3)=6$ m²。實際增加 $10.3^2-100=6.09$ m²，誤差 0.09 m² 超標，應用原式。|Since $A'=2x$, the estimated gain is $20(0.3)=6$ m². The exact gain is $10.3^2-100=6.09$ m². The 0.09 m² error exceeds tolerance, so use the exact formula.",
    pitfall: "抽查幾點不能保證全段。這裏的保證來自精確的誤差式。|Sample points cannot certify an interval. Here the exact error formula gives the guarantee.",
    change: "把容許誤差改成 0.1 L，預測第一個超標的測試點。|Change the tolerance to 0.1 L and predict the first tested offset that fails.",
    code: "tol = 0.05\nfor h in (-0.05, -0.1, -0.15, -0.2, -0.3):\n    estimate = 50 + 20*h\n    exact = 2*(5+h)**2\n    print(h, estimate, exact, abs(exact-estimate))\n    if abs(exact-estimate) > tol:\n        print(\"First tested failure\")\n        break"
  },
  // C12
  {
    ask: "河邊長方形圍欄只需圍三邊，共有 22 m 材料。兩條垂直河岸的邊各長 $x$ m。怎樣選 $x$ 令面積最大？如只可用整米長度呢？|A riverside rectangle needs 22 m of fence on three sides. Each side perpendicular to the river has length $x$ m. Which $x$ maximises area? What if lengths must be whole metres?",
    idea: "連續函數在閉區間必有最大及最小值，候選包括端點、內部駐點及不可導點。平均值定理指出，若閉區間連續且內部可導，有內點的切線平行兩端的割線。因此某段內導數處處正時，每條割線都向上，負時相反。|A continuous function on a closed interval attains both extremes. Check endpoints and interior points with zero or undefined derivative. The mean value theorem says that for a continuous function differentiable inside, some interior tangent parallels the endpoint secant. Thus a positive derivative throughout a segment forces all secants to rise. A negative one reverses this.",
    hint: "由 22 m 減去兩條垂直河岸的邊，寫出面積。把面積為零的情形也列作邊界比較。|Subtract both side lengths from 22 m and write the area. Include zero-area boundary cases for comparison.",
    work: "$0\\le x\\le11$，$A=x(22-2x)$。$A'=22-4x$ 在 5.5 左正右負，該點左右導數均為 0。端點面積均為 0，最大面積 $5.5(11)=60.5$ m²。整米限制下，單調性保證只需比較 5 和 6，兩者均為 60 m²。|For $0\\le x\\le11$, $A=x(22-2x)$. The derivative $22-4x$ is positive before 5.5 and negative after. Both one-sided derivatives at 5.5 are zero. Endpoints give zero area. The maximum is $5.5(11)=60.5$ m². By monotonicity only 5 and 6 need checking for whole metres. Both give 60 m².",
    try: "沿直路選配送點 $0\\le x\\le8$ km，成本為 $C=\\lvert x-3\\rvert+2\\lvert x-6\\rvert$ 元。最低成本在哪裏？|Choose a depot along $0\\le x\\le8$ km. Its cost is $C=\\lvert x-3\\rvert+2\\lvert x-6\\rvert$ units. Where is cost lowest?",
    answer: "在 3 和 6 分段後每段都是直線。只需比較 0、3、6、8 km，成本依次為 15、6、3、9 元。最低在 6 km 的折角，該處沒有導數。|Splitting at 3 and 6 gives straight segments. At 0, 3, 6 and 8 km the costs are 15, 6, 3 and 9 units. The minimum is the corner at 6 km, where the derivative is undefined.",
    pitfall: "只找導數為零會漏掉折角和端點。$x^3$ 在 0 有水平切線但仍穿過零，沒有極值。|Solving only for zero derivatives misses corners and endpoints. The graph of $x^3$ crosses zero with a horizontal tangent and no extremum.",
    change: "把材料改成 24 m，觀察整米掃描何時剛好找到連續最優解。|Change the fence length to 24 m. See when a whole-metre search finds the continuous optimum.",
    code: "length = 22\nfor step in (1, 0.5):\n    xs = [i*step for i in range(int(length/(2*step))+1)]\n    areas = [x*(length-2*x) for x in xs]\n    best = max(areas)\n    print(step, [x for x,a in zip(xs,areas) if a == best], best)"
  },
  // C13
  {
    ask: "某工場製造 $x$ kg 貨品的成本為 $C(x)=100+12x-x^2$ 元，限 $0\\le x\\le5$。產量到 3 kg 時，成本和邊際成本分別如何變化？|A workshop pays $C(x)=100+12x-x^2$ units to produce $x$ kg, with $0\\le x\\le5$. At 3 kg, how are cost and marginal cost changing?",
    idea: "沿曲線比較相鄰切線。斜率的變化率是二階導數。$C'>0,C''<0$ 表示上升漸慢，$C'<0,C''>0$ 表示下降漸慢。在內部駐點，二階導數正表示局部極小，負表示局部極大。|Compare nearby tangents. The rate of change of slope is the second derivative. With $C'>0,C''<0$ the rise slows. With $C'<0,C''>0$ the fall slows. At an interior stationary point a positive second derivative indicates a local minimum and a negative one a local maximum.",
    hint: "先求增加一小單位產量的成本斜率，再對這條斜率函數求導。|First find the slope for a small output increase. Differentiate that slope function.",
    work: "$C'=12-2x$，在 3 kg 處為 6 元/kg。$C''=-2$ 元/kg²，邊際成本下降。另算 $C(2),C(3),C(4)$ 為 120、127、132 元，相鄰增量由 7 降到 5，符合斜率減小的判斷。等距取點時，兩個增量各除以步長得到斜率，再把斜率差除以步長，分母便是步長平方。|Here $C'=12-2x$, giving 6 units/kg at 3 kg. Since $C''=-2$ units/kg², marginal cost falls. Costs at 2, 3 and 4 kg are 120, 127 and 132 units. Increments fall from 7 to 5, agreeing with the decreasing slope. At equal spacing, divide each increment by the step for a slope. Divide the slope difference by the step again, giving a squared denominator.",
    try: "校準偏差 $x$ 附近，三個評分模型為 $x^2,x^3,x^4$。在 0，哪個有局部最低值？能只看二階導數嗎？|Three calibration scores near zero offset $x$ are $x^2,x^3,x^4$. Which have a local minimum at zero? Is the second derivative enough?",
    answer: "三個一階導數在 0 均為 0，二階導數依次為 2、0、0。平方及四次冪在兩側都為正，故 0 為極小點。三次冪左右異號，沒有極值。二階導數為零時要另作比較。|All three first derivatives vanish at 0. The second derivatives there are 2, 0 and 0. The square and fourth power are positive on both sides, so both have minima. The cube changes sign and has no extremum. A zero second derivative needs a further test.",
    pitfall: "二階導數為負不代表成本下降。成本增減由一階導數判斷。|A negative second derivative does not imply falling costs. Check the first derivative for direction.",
    change: "把等距步長由 1 改成 0.5。為何二次差分要除以步長的平方才能比較？|Halve the equally spaced step from 1 to 0.5. Why divide the second difference by the squared step for comparison?",
    code: "def c(x):\n    return 100 + 12*x - x*x\nx, h = 3, 1\nleft = (c(x)-c(x-h))/h\nright = (c(x+h)-c(x))/h\nprint(left, right, (left+right)/2)\nprint((c(x+h)-2*c(x)+c(x-h))/h**2)"
  },
  // C14
  {
    ask: "容量 18 L 的水箱起初有 8 L。先以 3 L/min 注水 2 分鐘，再以 2 L/min 放水 3 分鐘，最後以 1 L/min 注水 4 分鐘。水位曾超限嗎？最後有多少水？|An 18 L tank starts with 8 L. Fill at 3 L/min for 2 min, drain at 2 L/min for 3 min, then fill at 1 L/min for 4 min. Is capacity ever exceeded? How much remains?",
    idea: "把橫軸畫成時間，縱軸畫成有正負的流量。分段恆定時，每個矩形的有向面積就是該段存量變化。流入為正，流出為負，L/min 乘 min 得 L。|Plot time horizontally and signed flow vertically. With constant flow on each interval, a rectangle’s signed area gives the storage change. Inflow is positive and outflow negative. L/min times min gives L.",
    hint: "逐段算流量乘時間，每段結束都把新水量與 0 和容量比較。|Multiply rate by duration for each stage. Check the new volume against zero and capacity every time.",
    work: "各段變化為 $3(2)=6$、$-2(3)=-6$、$1(4)=4$ L。存量依次為 8、14、8、12 L，段內單調，故沒有超限。淨增 4 L，總流入 $6+4=10$ L，雙向流動總量 $6+6+4=16$ L。|Changes are $3(2)=6$, $-2(3)=-6$ and $1(4)=4$ L. Storage follows 8, 14, 8 and 12 L. Each stage is monotone, so limits hold. Net gain is 4 L, total inflow $6+4=10$ L and total throughput $6+6+4=16$ L.",
    try: "月台初有 15 人。首 4 分鐘每分鐘淨離開 5 人，其後 3 分鐘每分鐘淨進入 4 人。按此預測最後有 7 人，合理嗎？|A platform starts with 15 people. For 4 minutes it loses a net 5 people/min, then gains 4 people/min for 3 minutes. Is a final prediction of 7 credible?",
    answer: "直接算 $15-20+12=7$，但首段末會有 −5 人。第 3 分鐘末已清空。若此後無人可離開，淨離開須停止，最後有 $0+12=12$ 人。這個修訂依賴新假設。|Direct calculation gives $15-20+12=7$, but the first stage ends at −5 people. The platform empties at minute 3. If departures cease then, the final count is $0+12=12$. That correction depends on the new assumption.",
    pitfall: "負流量有物理意義，負存量則提示流量模型在此已失效。|Negative flow is meaningful. Negative storage signals that the proposed flow model has failed.",
    change: "把容量改為 13 L，找出第一次超限。若有溢流，原來的末值還能沿用嗎？|Reduce capacity to 13 L. Identify the first overflow. Can the original final value still hold?",
    code: "capacity, initial = 18, 8\nnet = incoming = total = 0\nfor rate, minutes in [(3, 2), (-2, 3), (1, 4)]:\n    dv = rate*minutes\n    net += dv\n    incoming += max(dv, 0)\n    total += abs(dv)\n    v = initial + net\n    print(dv, net, v, 0 <= v <= capacity)\nprint(incoming, total)"
  },
  // C15
  {
    ask: "流量計在 0、2、5 分鐘的瞬時讀數為 1、3、4 L/min。估計總入水量。能確定結果不超過 18 L 嗎？|A meter reads 1, 3 and 4 L/min at minutes 0, 2 and 5. Estimate total inflow. Can you guarantee it stays below or at 18 L?",
    idea: "連接相鄰讀數，每段成一個梯形。面積是兩端流量平均乘時長。若段內流量隨時間線性變化，這個算法精確。若每段單調，端點可給該段上下界。|Join neighbouring readings with straight lines. Each trapezoid has area equal to mean endpoint flow times duration. This is exact for linear change on each interval. If each interval is monotone, endpoints bound that interval.",
    hint: "只畫兩段，先寫闊度 2 和 3。逐段用左端、右端、兩端平均各算一次。|Draw two intervals with widths 2 and 3. Try the left, right and averaged endpoint readings on each.",
    work: "左和 $1(2)+3(3)=11$ L，右和 $3(2)+4(3)=18$ L。梯形和為 $2(2)+3.5(3)=14.5$ L。若第 1 分鐘流量其實升至 8，再逐點直線連接，首段面積變為 $4.5+5.5=10$ L，全程 20.5 L。三個原讀數不足以保證上限。|Left sum $1(2)+3(3)=11$ L, right sum $3(2)+4(3)=18$ L. The trapezoids give $2(2)+3.5(3)=14.5$ L. A hidden reading of 8 at minute 1, joined linearly, gives $4.5+5.5=10$ L for the first two minutes and 20.5 L overall. The three readings cannot guarantee the bound.",
    try: "跑者在第 0、1、4 秒速度為 0、6、2 m/s。若各段速度單調且不折返，估計路程並給出上下界。|A runner’s speeds at 0, 1 and 4 s are 0, 6 and 2 m/s. With monotone speed on each interval and no reversal, estimate distance and give bounds.",
    answer: "梯形估計 $3(1)+4(3)=15$ m。逐段取較小端點得 $0(1)+2(3)=6$ m，較大端點得 $6(1)+6(3)=24$ m。第二段減速，故下界改用右端。|The trapezoidal estimate is $3(1)+4(3)=15$ m. The smaller endpoints give $0(1)+2(3)=6$ m and larger ones give $6(1)+6(3)=24$ m. The slowing second interval uses its right end for the lower bound.",
    pitfall: "以三個讀數的普通平均乘 5 分鐘忽略了不等間隔及中間點對兩段的貢獻。|Multiplying the simple mean of all readings by 5 ignores the unequal intervals and the middle reading’s contribution to both.",
    change: "把隱藏讀數改為 2，觀察哪兩個梯形估計重合，並說明圖形原因。|Change the hidden reading to 2. Which two trapezoidal estimates coincide, and why geometrically?",
    code: "def sums(t, q):\n    left = right = 0\n    for i in range(len(t)-1):\n        dt = t[i+1]-t[i]\n        left += dt*q[i]\n        right += dt*q[i+1]\n    print(left, right, (left+right)/2)\nsums([0,2,5], [1,3,4])\npeak = 8\nsums([0,1,2,5], [1,peak,3,4])"
  },
  // C16
  {
    ask: "假設流量全程符合 $q(t)=1+t$ L/min。由第 0 至第 4 分鐘，把時間等分成越來越多段，用左端及右端估算會得到同一結果嗎？|Assume $q(t)=1+t$ L/min throughout minutes 0 to 4. As we use more equal intervals, will left and right estimates agree?",
    idea: "每小段選一點 $t_i^*$，把 $q(t_i^*)\\Delta t_i$ 相加。連續流量下，當最闊一段也趨近零，各種取點法的總和都趨向同一值。這個黎曼和的極限稱為定積分 $\\int_a^b q(t)\\,dt$。|Choose a point $t_i^*$ per interval and sum $q(t_i^*)\\Delta t_i$. For continuous flow, as the widest interval shrinks to zero all sample choices approach the same total. This limit of Riemann sums is the definite integral $\\int_a^b q(t)\\,dt$.",
    hint: "先等分成兩段。再想像分成 $n$ 段，每段左右端流量相差多少？|Start with two equal parts. For $n$ parts, how far apart are the endpoint rates in each?",
    work: "兩段左和 $2(1+3)=8$ L，右和 $2(3+5)=16$ L。分成 $n$ 段後，差距為 $n(4/n)^2=16/n$，趨向零。直線下的梯形面積為 $4(1+5)/2=12$ L，夾在兩和之間，故積分為 12 L。對調上下限表示反向計變化，得 −12 L。|With two parts the sums are $2(1+3)=8$ and $2(3+5)=16$ L. With $n$ parts the gap is $n(4/n)^2=16/n$, tending to zero. The trapezoid under the line has area $4(1+5)/2=12$ L between the sums, so the integral is 12 L. Reversing the limits reverses the change to −12 L.",
    try: "單車只記錄起步和第 6 秒的速度，分別為 0 和 4 m/s。將直線插值細分至 600 段，是否已證明路程為 12 m？|A bicycle records only speeds 0 and 4 m/s at seconds 0 and 6. Does splitting a linear interpolation into 600 parts prove it travelled 12 m?",
    answer: "線性假設下三角形面積為 $6(4)/2=12$ m。若首 3 秒靜止，後 3 秒才等速率加速，則只有 $3(4)/2=6$ m。加密模型無法補回缺失的量度。|Linear change gives the triangular area $6(4)/2=12$ m. Waiting 3 s and then accelerating uniformly for 3 s gives only $3(4)/2=6$ m. A finer model grid cannot supply missing measurements.",
    pitfall: "細分可減少數值近似誤差，無法單憑細分判斷速度模型是否正確。|Refinement can reduce numerical error. It cannot by itself validate a speed model.",
    change: "將流量改成 $1+t^2$，估計中點法是否仍完全精確，再比較三種取點法。|Change the flow to $1+t^2$. Predict whether midpoint sums stay exact and compare the three choices.",
    code: "def q(t):\n    return 1+t\nfor n in (2, 10, 100):\n    dt = 4/n\n    for offset in (0, 0.5, 1):\n        area = sum(q((i+offset)*dt)*dt for i in range(n))\n        print(n, offset, round(area, 6))"
  },
  // C17
  {
    ask: "水箱的淨流量為 $q(t)=3t^2+2$ L/min。第 1 分鐘有 9 L 水。第 3 分鐘有多少？只看流量可否回答？|A tank’s net flow is $q(t)=3t^2+2$ L/min. It holds 9 L at minute 1. What does it hold at minute 3? Could flow alone tell you?",
    idea: "若 $F'=q$，稱 $F$ 為 $q$ 的原函數。上下平移不改斜率。反過來，在同一區間上，任兩個原函數的差的導數為零，依 C12 平均值定理，差為常數。故可寫不定積分 $\\int q(t)\\,dt=F(t)+C$。把求導反過來看，常數 $k$ 對應 $kt$，非負整數冪 $t^n$ 對應 $t^{n+1}/(n+1)$，$e^t$ 對應自身，正半軸的 $1/t$ 對應 $\\ln t$，各式均可加常數。|If $F'=q$, call $F$ an antiderivative of $q$. Vertical shifts preserve slopes. Conversely, two antiderivatives on one interval differ by a constant since their difference has derivative zero (C12, mean value theorem). Write the indefinite integral as $\\int q(t)\\,dt=F(t)+C$. Reverse differentiation. A constant $k$ gives $kt$, a nonnegative integer power $t^n$ gives $t^{n+1}/(n+1)$, $e^t$ gives itself and $1/t$ gives $\\ln t$ for positive $t$. Each allows a constant.",
    hint: "找一項求導後變成 $3t^2$，再找一項求導後變成 2。代入的是第 1 分鐘的讀數。|Find terms differentiating to $3t^2$ and to 2. The reading supplied is at minute 1.",
    work: "$V=t^3+2t+C$。代入 $V(1)=9$ 得 $1+2+C=9$，所以 $C=6$ L，是模型在第 0 分鐘的存量。故 $V(3)=27+6+6=39$ L。沒有任何存量讀數，只能求變化量。|Write $V=t^3+2t+C$. Since $V(1)=9$, $1+2+C=9$, giving $C=6$ L, the model’s volume at minute 0. Thus $V(3)=27+6+6=39$ L. With no storage reading we can recover only changes.",
    try: "小車初始位置為 5 m，之後的速度為 $4e^{-2t}$ m/s。求第 1 秒的位置，並驗算速度。|A cart starts at position 5 m with velocity $4e^{-2t}$ m/s. Find its position at 1 s and verify the velocity.",
    answer: "由鏈式法則，$(-2e^{-2t})'=4e^{-2t}$。設 $s=-2e^{-2t}+C$，由 $s(0)=5$ 得 $C=7$，故 $s(1)=7-2e^{-2}\\approx6.73$ m。這裏常數 7 並非初始位置。|The chain rule gives $(-2e^{-2t})'=4e^{-2t}$. Set $s=-2e^{-2t}+C$. From $s(0)=5$ we get $C=7$, so $s(1)=7-2e^{-2}\\approx6.73$ m. Here the constant 7 differs from the initial position.",
    pitfall: "只有選用的原函數在零點為零時，所加常數才直接等於初值。|The added constant equals the initial value only when the chosen antiderivative vanishes at zero.",
    change: "把第 1 分鐘讀數改為 12 L，比較第 3 分鐘存量及流量各改變多少。|Set the minute 1 reading to 12 L. How do volume and flow change at minute 3?",
    code: "reading = 9\nc = reading-1-2\ndef v(t):\n    return t**3 + 2*t + c\nh = 0.0001\nprint(v(0), v(1), v(3))\nfor t in (1, 2, 3):\n    print((v(t+h)-v(t-h))/(2*h), 3*t*t+2)"
  },
  // C18
  {
    ask: "流量為 $q(t)=1+t^2$ L/min。從第 0 分鐘起把流量圖的有向面積記成 $A(t)$。不先求出 $A$ 的公式，能知道它在第 2 分鐘的斜率嗎？|Flow is $q(t)=1+t^2$ L/min. Let $A(t)$ be the signed area under the flow graph since minute 0. Can you find its slope at minute 2 without finding a formula for $A$?",
    idea: "固定左端，右端移動 $h$，新增部分是一條窄帶。其有向面積除以 $h$ 是該短段的平均流量，介乎最小值和最大值之間。$h$ 為負時，面積和時間都反向，平均仍受兩者限制。|Keep the left end fixed and move the right end by $h$. The resulting signed strip divided by $h$ gives the average flow, between the minimum and maximum on that short interval. For negative $h$, area and time both reverse, preserving these bounds.",
    hint: "先在流量圖第 2 分鐘畫一條豎線，再在累積圖畫同時刻的切線。比較 2 與 2.1 分鐘之間的流量上下界。|Mark minute 2 vertically on the flow graph, then draw the tangent there on the accumulation graph. Bound the flow between 2 and 2.1 min.",
    work: "在 $[2,2.1]$ 平均流量介乎 5 和 5.41 L/min。由左或右縮窄區間，連續性使上下界都趨向 5。故 $A'(2)=5$ L/min。一般而言，若 $q$ 連續，$A(t)=\\int_0^t q(s)\\,ds$ 的導數為 $q(t)$。這裏 $s$ 表示積分內走過的時刻，$t$ 是可移動的終點。|On $[2,2.1]$ the average lies between 5 and 5.41 L/min. Shrinking from either side, continuity forces both bounds towards 5. Thus $A'(2)=5$ L/min. In general, for continuous $q$, the derivative of $A(t)=\\int_0^t q(s)\\,ds$ is $q(t)$. The symbol $s$ tracks time inside the integral and $t$ marks its moving endpoint.",
    try: "一部機器在 3 小時前以 2 kW 運作，從第 3 小時起改為 6 kW。累積用電量的圖線在切換點連續嗎？有唯一切線斜率嗎？|A machine draws 2 kW before hour 3 and 6 kW from hour 3 onward. Is cumulative energy continuous at the switch? Is its tangent slope unique?",
    answer: "切換前累積 $2(3)=6$ kWh，切換後為 $6+6(t-3)$ kWh，兩段接合。左斜率 2 kW、右斜率 6 kW，不相等，累積圖在該處不可導。|Energy reaches $2(3)=6$ kWh. After the switch it is $6+6(t-3)$ kWh, so the graph joins. Left and right slopes are 2 and 6 kW, hence no derivative exists at the switch.",
    pitfall: "流量圖的高度對應累積圖的斜率，兩圖的縱軸單位不同。|Height on the flow graph gives slope on the accumulation graph. Their vertical axes have different units.",
    change: "在同一時間差下增加分割數，再固定分割數縮短時間差。分辨數值積分誤差與平均值偏離瞬時值的差異。|Increase the number of slices for one time gap, then shorten the gap at fixed slice count. Distinguish quadrature error from averaging over time.",
    code: "def q(t):\n    return 1+t*t\nfor h in (0.1, -0.1, 0.01):\n    for n in (2, 100):\n        dt = h/n\n        strip = sum(q(2+(i+0.5)*dt)*dt for i in range(n))\n        print(h, n, strip/h, q(2))"
  },
  // C19
  {
    ask: "在 $t=1$ 分鐘水箱有 7 L。之後至 $t=3$ 的淨流量為 $q(t)=3t^2-4$ L/min。求這段的精確淨入水量及末存量。|A tank holds 7 L at minute 1. Through minute 3 the net flow is $q(t)=3t^2-4$ L/min. Find the exact net inflow and ending volume.",
    idea: "設 $A(x)=\\int_a^x q(t)\\,dt$，$q$ 連續。若 $F'=q$，上一課給出 $(A-F)'=0$。平均值定理使 $A-F$ 任意兩點間的割線斜率為零，故兩者只差常數。由 $A(a)=0$ 得 $A(b)=F(b)-F(a)$。|Let $A(x)=\\int_a^x q(t)\\,dt$ for continuous $q$. If $F'=q$, the previous result gives $(A-F)'=0$. The mean value theorem forces every secant slope of $A-F$ to vanish. Their difference is constant. Since $A(a)=0$, $A(b)=F(b)-F(a)$.",
    hint: "求一個原函數，先分別寫出終點和起點的值。把負數放在括號內才相減。|Find an antiderivative and evaluate each endpoint separately. Put negative values in parentheses before subtracting.",
    work: "取 $F=t^3-4t$。$F(3)=27-12=15$，$F(1)=1-4=-3$。故淨入水量 $15-(-3)=18$ L，末存量 $7+18=25$ L。原函數加同一常數不改差值。起初流量為負，不能把 18 L 當成總流入。|Take $F=t^3-4t$. Then $F(3)=27-12=15$ and $F(1)=1-4=-3$. Net inflow is $15-(-3)=18$ L and ending volume $7+18=25$ L. A common constant cancels. Flow starts negative, so 18 L is not gross inflow.",
    try: "機械臂於第 1 至第 4 秒的速度為 $v(t)=2t-4$ cm/s。求位移和總路程，說明兩者為何不同。|A robotic arm moves at $v(t)=2t-4$ cm/s from seconds 1 to 4. Find displacement and distance and explain the difference.",
    answer: "取 $F=t^2-4t$，在 1、2、4 秒的值為 −3、−4、0。位移為 $0-(-3)=3$ cm。速度在 2 秒變號，先退 1 cm 再進 4 cm，總路程 5 cm。|Take $F=t^2-4t$. At seconds 1, 2 and 4 its values are −3, −4 and 0. Displacement is $0-(-3)=3$ cm. Velocity changes sign at 2 s. Moving back 1 cm and forward 4 cm gives 5 cm travelled.",
    pitfall: "$F(1)=-3$ 是原函數的值。題目已給實際水量為 7 L，兩者可相差常數。|The value $F(1)=-3$ belongs to an antiderivative. Actual storage is 7 L and may differ by a constant.",
    change: "將 c 改為 10，觀察端點差。再將分段數加倍，檢查梯形估值是否接近端點差。|Change c to 10 and inspect the endpoint difference. Then double the number of intervals and check convergence of the trapezoids.",
    code: "c = 0\ndef f(t):\n    return t**3-4*t+c\ndef q(t):\n    return 3*t*t-4\nnet = f(3)-f(1)\nprint(net, 7+net)\nfor n in (2, 4, 8):\n    dt = 2/n\n    y = [q(1+i*dt) for i in range(n+1)]\n    print(n, sum((a+b)*dt/2 for a,b in zip(y,y[1:])))"
  },
  // C20
  {
    ask: "水表在第 0 分鐘顯示 50 L。淨流量模型為 $q(t)=2+3t^2$ L/min，實測只在第 0、1、2 分鐘分別讀到 2、5、14 L/min。只用讀數和採用整條公式，會得到相同末存量嗎？|A tank starts with 50 L. Its net flow model is $q(t)=2+3t^2$ L/min. The only observations are 2, 5 and 14 L/min at minutes 0, 1 and 2. Do readings alone and the full formula give the same final volume?",
    idea: "先讀縱軸和時間標籤。累積值相減得變化量，可導時求導得瞬時率。分段平均率乘時長可得各段總量。只有瞬時讀數需要補充段內假設。全段有速率公式時可積分，再按需要加入初值。|Read the vertical axis and time labels. Subtract cumulative readings for a change or differentiate a smooth total for an instantaneous rate. Multiply interval means by durations. Point rates need a between-reading assumption. Integrate a rate formula over its valid interval and add the initial amount if needed.",
    hint: "分開寫「點與點之間連直線」和「整段依照二次曲線」兩個假設。先算淨變化，再算存量。|Separate two assumptions, straight segments between readings and a quadratic throughout. Find the net change before the final stock.",
    work: "逐段直線估計 $3.5(1)+9.5(1)=13$ L，末存量估為 63 L。公式的原函數 $2t+t^3$ 由 0 至 2 增加 $4+8=12$ L，模型末存量為 62 L。二次曲線向上彎，連線在曲線上方。三個讀數無法單獨證實真值。|Straight segments give $3.5(1)+9.5(1)=13$ L, estimating 63 L at the end. The primitive $2t+t^3$ gains $4+8=12$ L from 0 to 2, giving 62 L under the model. The quadratic bends upwards and the chords lie above it. Three readings alone cannot establish the true value.",
    try: "電錶起初為 125 kWh。首 15 分鐘平均功率為 4 kW，接着 45 分鐘平均為 2 kW。期間另在開始、15、60 分鐘拍得瞬時功率 6、3、1 kW。求一小時後的電錶讀數。哪組資料更合適？若只剩照片，怎樣報告？|An energy meter starts at 125 kWh. Mean power is 4 kW for 15 min and 2 kW for the next 45 min. Snapshots at 0, 15 and 60 min show 6, 3 and 1 kW. Find the final meter reading. Which data should you use? What if only snapshots remain?",
    answer: "平均功率涵蓋整段，耗電 $4(15/60)+2(45/60)=2.5$ kWh，末讀數 127.5 kWh。若只有照片，假設相鄰時刻間線性變化，估計耗電 $4.5(0.25)+2(0.75)=2.625$ kWh，末讀數約 127.625 kWh。照片未記錄段內波動。|The means cover both intervals. Energy is $4(15/60)+2(45/60)=2.5$ kWh, so the meter reads 127.5 kWh. With snapshots only, assume linear change. Estimate $4.5(0.25)+2(0.75)=2.625$ kWh, giving about 127.625 kWh. Snapshots miss fluctuations between readings.",
    pitfall: "kW 是功率，乘小時才是 kWh。分段平均已包含段內變化，無須再把相鄰平均值做一次平均。|Power in kW times hours gives kWh. Interval averages already include variations within each interval. Do not average neighbouring means again.",
    change: "將 n 改成 4 再改成 8，觀察兩種結果的差距。新增的讀數來自模型，不能當作新的觀測證據。|Change n to 4 and then 8. Compare the two results. Extra model samples do not provide new observational evidence.",
    code: "n = 2\ndt = 2/n\nrates = [2 + 3*(i*dt)**2 for i in range(n+1)]\ntraps = sum((a+b)*dt/2 for a,b in zip(rates, rates[1:]))\nexact = 2*2 + 2**3\nprint(rates)\nprint(50+traps, 50+exact, traps-exact)"
  }
]
