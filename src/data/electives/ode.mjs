// Each pair is [Traditional Chinese, English]. The three lessons share one experiment.
const lesson = (title, lead, steps, example, exercise, hint) =>
  ({ title, lead, steps, example, exercise, hint })

export default [
  {
    title: ['用圖表讀懂變化率', 'Reading rates of change from graphs and tables'],
    prep: ['能代入函數、換算比例及修改 Python 變數。讀圖可重溫共同基礎 10.1。', 'Substitute values into a function, convert ratios and edit a Python variable. Review Foundations 10.1 for graphs.'],
    lessons: [
      lesson(
        ['水位讀數和水泵流量', 'Water levels and pump rates'],
        ['水尺刻度每分鐘升高一厘米。單靠這句話，能否選定水泵？', 'The gauge rises one centimetre per minute. Is that enough information to choose a pump?'],
        [
          ['直壁缸底面積為 $A$，水深為 $z$，存量 $V=Az$。用厘米量長度，每 $1000$ 立方厘米等於一升。', 'In a straight-sided tank of base area $A$ and depth $z$, the stored volume is $V=Az$. With lengths in centimetres, every $1000$ cubic centimetres make a litre.'],
          ['一段時間內增加了 $\\Delta V$ 升，平均淨流率為 $\\Delta V/\\Delta t$ 升／分。瞬時流率還要看當刻的斜率。', 'A gain of $\\Delta V$ litres over an interval gives a mean net rate of $\\Delta V/\\Delta t$ litres per minute. The instantaneous rate uses the slope at one moment.'],
        ],
        ['底面積 $2000$ 平方厘米，兩分鐘內水深由 3 厘米升至 5 厘米，水量由 6 增至 10 升，平均每分鐘淨增 2 升。', 'With a base of $2000$ square centimetres, depth rises from 3 to 5 cm in two minutes. Volume rises from 6 to 10 L, a net gain of 2 L/min on average.'],
        ['若同時有每分鐘 0.6 升的穩定出流，求泵的平均供水率。', 'Find the mean pump rate if water also leaves steadily at 0.6 L/min.'],
        ['把流入和流出分列，再求差。', 'List inflow and outflow separately before taking their difference.'],
      ),
      lesson(
        ['從割線到累積面積', 'From secants to accumulated area'],
        ['水量曲線給出流率，流率曲線又如何還原水量？', 'Volume determines rate. How can a rate graph recover volume?'],
        [
          ['令時間間隔 $h$ 趨近零。若左右極限相同，差商 $[V(t+h)-V(t)]/h$ 的極限就是 $V^\\prime(t)=q(t)$。', 'Shrink the interval $h$ to zero. If both sides agree, the limit of $[V(t+h)-V(t)]/h$ gives $V^\\prime(t)=q(t)$.'],
          ['把小段變化 $q(t_i)\\Delta t$ 相加並取極限，得 $V(t)=V_0+\\int_0^t q(s)\\,ds$。初值 $V_0$ 設定起點，流率參數控制斜率。', 'Sum the increments $q(t_i)\\Delta t$ and take the limit to get $V(t)=V_0+\\int_0^t q(s)\\,ds$. The initial value $V_0$ sets the start and rate parameters govern slope.'],
        ],
        ['若 $V=5+t^2$，差商是 $2t+h$。由 0 至 3 分鐘，流率圖下的三角形面積為 $3\\times6/2=9$ 升，終值為 14 升。', 'For $V=5+t^2$, the quotient is $2t+h$. From minute 0 to 3 the triangle under the rate graph has area $3\\times6/2=9$ L, giving 14 L at the end.'],
        ['起始有 8 升，淨流率 $q(t)=2-t$。求前四分鐘最大水量及末值。', 'Start at 8 L with $q(t)=2-t$. Find the maximum volume and final volume over four minutes.'],
        ['流率變號後，軸下方面積按負值計算。', 'After the sign change, areas below the axis count negatively.'],
      ),
      lesson(
        ['重建水量並核對單位', 'Reconstructing volume in two units'],
        ['把水泵紀錄切成恆定流率的區間，每段只更新一次。', 'Split the pump log into constant-rate intervals and update once per interval.'],
        [
          ['程式用 $p$ 設定首段每分鐘流入的升數。圖上橫軸為分鐘，縱軸為升，直線連接每段的端點。', 'Set $p$ to the initial inflow in L/min. The graph joins interval endpoints with straight lines, in minutes and litres.'],
          ['另用毫升重算。每段末都換回升核對，可定位哪一段漏了換算。', 'Recompute in millilitres. Convert back after every interval to locate any missed conversion.'],
        ],
        ['原有 5 升，先以 2 升／分注水 3 分鐘，再以 1 升／分排水 2 分鐘，依次讀到 11 及 9 升。', 'Starting at 5 L, pump in 2 L/min for 3 min and drain 1 L/min for 2 min. The readings are 11 and 9 L.'],
        ['令 $p=1.5$，預測第 6 分鐘讀數，再用兩套單位驗算。', 'Set $p=1.5$. Predict the reading at minute 6 and check it in both units.'],
        ['最後兩分鐘只走了一半。', 'Only half of the last two-minute interval has elapsed.'],
      ),
    ],
    code: `p = 2.0
v, ml, t = 5.0, 5000.0, 0
print('xy', t, v)
for dt, q, q_ml in [(3, p, p*1000), (2, -1, -1000), (2, 0.5, 500)]:
    v += dt*q
    ml += dt*q_ml
    t += dt
    assert v >= 0 and abs(v - ml/1000) < 1e-9
    print('min, L, mL', t, v, ml)
    print('xy', t, v)`,
  },
  {
    title: ['冷卻速度由甚麼決定？', 'What sets the cooling rate?'],
    prep: ['第 0 章或會讀斜率圖。補讀指數、對數、鏈式法則和基本積分。', 'Chapter 0 or graph slopes. Review exponentials, logarithms, the chain rule and basic integrals.'],
    lessons: [
      lesson(
        ['一杯熱水的兩種預測', 'Two predictions for a hot drink'],
        ['杯中的水剛開始每分鐘降三度。半小時後會有多冷？', 'A drink initially cools by three degrees per minute. How cold will it be after half an hour?'],
        [
          ['設水溫均勻、室溫 $A$ 固定，忽略蒸發。固定降溫率模型 $T^\\prime=-c$ 在任何溫度都往下降。', 'Assume uniform liquid temperature, constant room temperature $A$ and negligible evaporation. The constant-rate law $T^\\prime=-c$ keeps cooling at every temperature.'],
          ['若淨熱流正比於溫差，寫成 $T^\\prime=-k(T-A)$，$k>0$ 的單位為每分鐘。水比室內冷時，斜率反向。', 'If net heat flow scales with the temperature gap, write $T^\\prime=-k(T-A)$ with $k>0$ in inverse minutes. The slope reverses when the drink is cooler than the room.'],
        ],
        ['取 $T_0=80$、$A=20$ 攝氏度。取 $c=3$ 或 $k=0.05$ 都符合起始斜率。固定速率卻預測 30 分鐘後為 $-10$ 度，與被動換熱假設矛盾。', 'For $T_0=80$ and $A=20$ °C, both $c=3$ and $k=0.05$ fit the initial slope. Constant cooling predicts $-10$ °C at 30 minutes, inconsistent with passive heat exchange here.'],
        ['溫度降至 35 度時，兩種模型各預測甚麼斜率？', 'What slope does each model predict at 35 °C?'],
        ['先算當時的溫差。', 'Compute the current temperature gap first.'],
      ),
      lesson(
        ['溫差的半衰期', 'Half-life of a temperature gap'],
        ['把室溫移到零點，便能分離時間和溫差。', 'Move the origin to room temperature to separate time from the temperature gap.'],
        [
          ['令 $u=T-A$。若 $u_0=0$，有恆定解。否則由 $u^\\prime/u=-k$ 及鏈式法則積分得 $\\ln|u/u_0|=-kt$。', 'Set $u=T-A$. For $u_0=0$ a constant solution works. Otherwise integrate $u^\\prime/u=-k$ using the chain rule to obtain $\\ln|u/u_0|=-kt$.'],
          ['保留起始正負號得 $T=A+u_0e^{-kt}$。代入零時刻還原 $T_0$，微分得 $-ku_0e^{-kt}$，恰等於右方。', 'Keep the initial sign to get $T=A+u_0e^{-kt}$. At zero this returns $T_0$. Differentiation gives $-ku_0e^{-kt}$, exactly the required right side.'],
        ],
        ['取 $k=0.05$，溫差減半需 $\\ln(2)/k\\approx13.86$ 分鐘。室溫 20 度時，80 度降至 50 度便達標。', 'For $k=0.05$, halving the gap takes $\\ln(2)/k\\approx13.86$ min. In a 20 °C room this takes an 80 °C drink to 50 °C.'],
        ['若水起初只有 8 度，多久會升至 17 度？沿用相同室溫和係數。', 'Starting at 8 °C, how long until the water reaches 17 °C under the same conditions?'],
        ['負溫差的比值仍為正。', 'The ratio of two negative gaps is positive.'],
      ),
      lesson(
        ['留起後段讀數檢查冷卻曲線', 'Testing cooling on later readings'],
        ['用模擬讀數的首兩點定參數，把餘下三點留作檢查。', 'Use the first two simulated readings to set the parameters. Reserve the other three for testing.'],
        [
          ['令 $p$ 為假設室溫。從第 0、10 分鐘的溫差比估計 $k$，再用相同兩點求固定降溫率。', 'Let $p$ be the assumed room temperature. Estimate $k$ from the gap ratio at minutes 0 and 10. Fit a constant cooling rate to the same two points.'],
          ['圖上畫出實測值減預測值。後段殘差若持續向上，表示模型愈來愈低估溫度。', 'Plot observed minus predicted temperature. A rising sequence of later residuals indicates growing underprediction.'],
        ],
        ['室溫 20 度，水溫由 80 降至 56 度。溫差比為 0.6，故第 20 分鐘預測 $20+60(0.6)^2=41.6$ 度。讀數 42 度的殘差為 0.4 度。', 'At 20 °C ambient, a fall from 80 to 56 °C gives a gap ratio of 0.6. The minute-20 forecast is $20+60(0.6)^2=41.6$ °C. A reading of 42 °C leaves a residual of 0.4 °C.'],
        ['分別假設 $p=16,24$，比較三個留出點的最大絕對殘差。', 'Try $p=16,24$ and compare the largest absolute residual on the three held-out readings.'],
        ['只用第 20 分鐘及以後的點評分。', 'Score only points from minute 20 onward.'],
      ),
    ],
    code: `p = 20.0
from math import log, exp
data = [80, 56, 42, 33, 28]
assert p < data[1]
k = log((data[0]-p)/(data[1]-p))/10
c = (data[0]-data[1])/10
print('k, c', k, c)
for name in ['gap', 'linear']:
    errors = []
    for i, y in enumerate(data):
        t = i*10
        fit = p+(80-p)*exp(-k*t) if name == 'gap' else 80-c*t
        errors.append(y-fit)
        print('xy', t, y-fit, name)
    assert max(map(abs, errors[:2])) < 1e-9
    print(name, 'test max error', max(map(abs, errors[2:])))`,
  },
  {
    title: ['混勻是否代表洗淨？', 'Does thorough mixing mean a clean tank?'],
    prep: ['第 1 章或共同基礎 10.3。', 'Chapter 1 or Common Foundations 10.3.'],
    lessons: [
      lesson(
        ['水量不變，色素去了哪裏？', 'Where does dye go at constant volume?'],
        ['向染色水缸持續注入清水，讓同量的混合液流走。', 'Pump fresh water into a dyed tank and drain the same volume of mixture.'],
        [
          ['體積收支為 $V^\\prime=q_i-q_o$。色素質量 $M$ 另計，缸內平均濃度 $C=M/V$。', 'Volume obeys $V^\\prime=q_i-q_o$. Track dye mass $M$ separately. Its mean concentration is $C=M/V$.'],
          ['若出水濃度等於缸內平均值，$M^\\prime=q_i C_i-q_o C$。入口直接通往出口時，這個完全混合假設便值得懷疑。', 'If the outlet samples the mean, $M^\\prime=q_i C_i-q_o C$. A shortcut from inlet to outlet would cast doubt on perfect mixing.'],
        ],
        ['10 升水含 20 克色素。每分鐘注入和排出各 2 升，初始排出率為 $2\\times2=4$ 克／分，體積變化率為零。', 'A 10 L tank holds 20 g of dye. With 2 L/min flowing each way, dye initially leaves at $2\\times2=4$ g/min while volume stays fixed.'],
        ['沿用例子，入口改為每升含 0.3 克色素，求起始質量變化率。', 'If the inlet now contains 0.3 g/L of dye, find the initial rate of mass change.'],
        ['先把兩個濃度轉成每分鐘的質量。', 'Convert each concentration into a mass per minute.'],
      ),
      lesson(
        ['何時低於指定濃度？', 'When does concentration reach a target?'],
        ['缸內混勻只保證各處濃度相同，還要計算剩餘量。', 'Perfect mixing gives equal concentrations throughout the tank. We still need the amount left.'],
        [
          ['等流量 $q>0$ 和固定體積下，$C^\\prime=(q/V)(C_i-C)$。移去恆定入口濃度，得 $C-C_i=(C_0-C_i)e^{-qt/V}$。', 'For equal rates $q>0$ and fixed volume, $C^\\prime=(q/V)(C_i-C)$. Subtract the constant inlet level to get $C-C_i=(C_0-C_i)e^{-qt/V}$.'],
          ['由高濃度起步，若 $C_i<B<C_0$，首次達到 $B$ 的時間為 $(V/q)\\ln[(C_0-C_i)/(B-C_i)]$。若 $B\\le C_i$，有限時間內無法達標。', 'Starting above the inlet level, if $C_i<B<C_0$ we reach $B$ after $(V/q)\\ln[(C_0-C_i)/(B-C_i)]$. No finite time suffices for $B\\le C_i$.'],
        ],
        ['清水沖洗，$V=10$、$q=2$、$C_0=2$。降至每升 0.2 克需 $5\\ln10\\approx11.51$ 分鐘。', 'With fresh water, $V=10$, $q=2$ and $C_0=2$, reaching 0.2 g/L takes $5\\ln10\\approx11.51$ min.'],
        ['入口含每升 0.1 克色素。比較達到 0.2 與 0.1 克／升的可能性。', 'For an inlet at 0.1 g/L, compare the prospects of reaching 0.2 and 0.1 g/L.'],
        ['觀察指數在有限時間內能否等於零。', 'Can an exponential vanish at a finite time?'],
      ),
      lesson(
        ['守恆表與首次達標區間', 'A mass ledger and a crossing interval'],
        ['用解析曲線檢驗每分鐘才更新一次的模擬。', 'Test a once-per-minute simulation against the exact curve.'],
        [
          ['每步長 $p$ 分鐘，以步首濃度計流出質量。圖上比較兩種濃度，表中把剩餘質量與累積排出量相加。', 'Each step lasts $p$ minutes and uses the starting concentration for outflow. Compare both concentrations on the graph and sum retained and discharged mass in the table.'],
          ['找出讀數首次不超過門檻的一步。另列解析解在同一時間網格的跨越區間，兩者可以不同。', 'Find the first step ending at or below target. Also bracket the exact crossing on the same time grid. The two intervals can differ.'],
        ],
        ['一步一分鐘時，首步剩 16 克，排走 4 克。解析解剩 $20e^{-0.2}\\approx16.37$ 克，故收支平衡仍可有時間離散誤差。', 'With one-minute steps, 16 g remain and 4 g leave in step one. The exact amount is $20e^{-0.2}\\approx16.37$ g. A balanced ledger can still have time discretization error.'],
        ['改用半分鐘步長，檢查首次達標區間是否更接近解析值。', 'Switch to half-minute steps. Does the first crossing bracket move closer to the exact time?'],
        ['比較區間兩端與 11.51 分鐘的位置。', 'Locate both endpoints relative to 11.51 minutes.'],
      ),
    ],
    code: `p = 1.0
from math import exp, ceil
assert 0.1 <= p <= 4
m, out = 20.0, 0.0
first = {}
print('min, retained g, discharged g')
for n in range(ceil(15/p)+1):
    t = n*p
    assert abs(m+out-20) < 1e-9
    print(round(t,3), round(m,4), round(out,4))
    for label, c in [('Euler', m/10), ('exact', 2*exp(-t/5))]:
        print('xy', t, c, label)
        if c <= 0.2 and label not in first:
            first[label] = (t-p, t)
    loss = 2*p*m/10
    m, out = m-loss, out+loss
print('crossings (left, right]', first)`,
  },
  {
    title: ['增長何時放慢？', 'When does growth slow down?'],
    prep: ['第 1 章及指數、對數。', 'Chapter 1, exponentials and logarithms.'],
    lessons: [
      lesson(
        ['社團人數會一直倍增嗎？', 'Can membership keep doubling?'],
        ['校內社團人數由 10 增至 20。邀請帶來增長，但可邀請的人數有限。', 'A school club grows from 10 to 20 members. Invitations bring recruits from a finite pool.'],
        [
          ['若每人每週帶來固定比例的新增成員，連續近似為 $N^\\prime=rN$，解為 $N=N_0e^{rt}$。', 'If each member recruits at a fixed rate per week, a continuous approximation gives $N^\\prime=rN$ and $N=N_0e^{rt}$.'],
          ['假設隨機接觸，只有尚未加入的人會接受邀請。總人數 $K$ 限制成功比例，越近上限就越少新成員。', 'Assume random contacts. Only nonmembers can join. The pool size $K$ limits success, so recruitment slows near capacity.'],
        ],
        ['兩週內倍增，指數模型取 $r=\\ln(2)/2$。第八週預測 160 人，若全校僅有 100 名合資格學生便不合理。', 'Doubling in two weeks gives $r=\\ln(2)/2$. The exponential forecast of 160 at week eight is impossible if only 100 students qualify.'],
        ['若有 200 名學生合資格，在哪個倍增時刻首次超出人數上限？', 'With 200 eligible students, which doubling first exceeds capacity?'],
        ['在偶數週列出預測。', 'Tabulate forecasts at even weeks.'],
      ),
      lesson(
        ['人均增長與總增長', 'Per capita and total growth'],
        ['人均加入率一直下降，總加入率卻可以先上升。', 'The rate per member can fall throughout while the total rate initially rises.'],
        [
          ['將人均率設為 $r(1-N/K)$，得 Logistic 方程 $N^\\prime=rN(1-N/K)$。對 $r,K>0$，零及 $K$ 為平衡點，兩者之間向上，超過 $K$ 時向下。', 'Set the per capita rate to $r(1-N/K)$ to obtain $N^\\prime=rN(1-N/K)$. For $r,K>0$, zero and $K$ are equilibria. Growth is positive between them and negative above $K$.'],
          ['配方得 $N^\\prime=rK/4-(r/K)(N-K/2)^2$。當 $0<N<K$，鏈式法則亦給出 $[\\ln(N/(K-N))]^\\prime=r$，可積分求解。', 'Complete the square to get $N^\\prime=rK/4-(r/K)(N-K/2)^2$. For $0<N<K$, the chain rule gives $[\\ln(N/(K-N))]^\\prime=r$, which integrates directly.'],
        ],
        ['若 $K=100$、$r=0.4$，增長在 50 人時最快，每週增加 10 人。從 70 人開始則往後只會減速。', 'For $K=100$ and $r=0.4$, growth peaks at 50 members with 10 joining per week. Starting at 70, growth only slows.'],
        ['取 $N_0=10$，沿用例子參數，求首次達到 50 人的時間。', 'Starting at $N_0=10$, find the first time membership reaches 50 with these parameters.'],
        ['把兩個時刻的對數比相減。', 'Subtract the log ratios at the two times.'],
      ),
      lesson(
        ['同樣擬合，預測相差多少？', 'Same fit, different forecasts'],
        ['每次只用第 0、2 週的模擬人數重新估計增長率。', 'Refit the growth rate using only simulated membership at weeks 0 and 2.'],
        [
          ['取 $K=p>20$，把比值 $R=N/(K-N)$ 寫成 $R_0e^{rt}$。用兩點求 $r$，再以 $N=KR/(1+R)$ 還原人數。', 'Set $K=p>20$. Write the odds $R=N/(K-N)$ as $R_0e^{rt}$. Estimate $r$ from the two points, then recover $N=KR/(1+R)$.'],
          ['比較第 8 週的人數。每個模型都通過兩點，所以早期零誤差無法決定容量。', 'Compare week-eight membership. Every model passes through both points, so a zero early error cannot determine capacity.'],
        ],
        ['若 $K=100$，比值由 $1/9$ 增至 $1/4$，故 $r=\\ln(9/4)/2$，比指數模型估計高。', 'For $K=100$, the odds rise from $1/9$ to $1/4$, giving $r=\\ln(9/4)/2$, higher than the exponential estimate.'],
        ['比較 $p=60,200$。若只可補測一次，第 3 或第 8 週哪次更能分辨兩者？', 'Compare $p=60,200$. Would one extra count in week 3 or week 8 better distinguish them?'],
        ['比較同一週兩個預測之差。', 'Compare the gap between forecasts in each week.'],
      ),
    ],
    code: `p = 100.0
from math import exp, log
assert p > 20
odds = 10/(p-10)
r = log(20/(p-20)/odds)/2
print('K, r', p, r)
for t in range(9):
    R = odds*exp(r*t)
    N = p*R/(1+R)
    E = 10*2**(t/2)
    if t in [0, 2]:
        assert abs(E-N) < 1e-8
    print('xy', t, N, 'Logistic')
    print('xy', t, E, 'exp')
    print('week, members', t, round(N,2), round(E,2))`,
  },
  {
    title: ['流入條件中途改變', 'Changing the inlet mid-run'],
    prep: ['第 2 章，乘積法則和定積分。', 'Chapter 2, the product rule and definite integrals.'],
    lessons: [
      lesson(
        ['閥門何時需要關閉？', 'When should a valve close?'],
        ['水缸先注水後排水。每次切換前都要檢查容量。', 'A tank fills and then drains. Check the capacity before each switch.'],
        [
          ['在淨流率為 $u$ 的一段，由 $V_s$ 起步，經過 $d$ 分鐘有 $V=V_s+ud$。', 'In a segment with net rate $u$, start at $V_s$. After $d$ minutes the volume is $V=V_s+ud$.'],
          ['若 $u>0$，到容量 $H$ 需 $(H-V_s)/u$。若 $u<0$，排空需 $-V_s/u$。先碰到邊界就要停止或補上溢流、停泵規則。', 'For $u>0$, capacity $H$ is reached in $(H-V_s)/u$. For $u<0$, emptying takes $-V_s/u$. If a boundary comes first, stop or supply an overflow or shutoff rule.'],
        ],
        ['容量 12 升，原有 5 升。每分鐘淨增 2 升，3 分鐘後切換至每分鐘淨減 1 升。切換時有 11 升，再經 11 分鐘排空。', 'A 12 L tank starts at 5 L. After gaining 2 L/min for 3 min, it drains at 1 L/min. It holds 11 L at the switch and empties 11 minutes later.'],
        ['若延至第 4 分鐘才切換，何時需要另訂規則？', 'If switching waits until minute 4, when does the model need another rule?'],
        ['先求首次滿缸時刻。', 'Compute the first time the tank fills.'],
      ),
      lesson(
        ['積分因子與狀態匹配', 'Integrating factors and matching states'],
        ['等量進出時，入口色素濃度突變，缸內濃度如何銜接？', 'With equal flows, how does tank concentration respond to a sudden change in inlet dye?'],
        [
          ['對 $y^\\prime+a(t)y=b(t)$，取 $\\mu(t)=e^{\\int_s^t a(u)\\,du}$。因 $\\mu^\\prime=a\\mu$，乘積法則給 $(\\mu y)^\\prime=\\mu b$。', 'For $y^\\prime+a(t)y=b(t)$ choose $\\mu(t)=e^{\\int_s^t a(u)\\,du}$. Since $\\mu^\\prime=a\\mu$, the product rule yields $(\\mu y)^\\prime=\\mu b$.'],
          ['積分得 $y(t)=[y(s)+\\int_s^t\\mu b\\,du]/\\mu(t)$。分段連續且有界的輸入在零長度內沒有累積量，故切換時沿用上段末值，斜率則可跳變。', 'Integrate to get $y(t)=[y(s)+\\int_s^t\\mu b\\,du]/\\mu(t)$. A bounded piecewise continuous input contributes zero over a zero-length interval. Carry over the final state at each switch, allowing the slope to jump.'],
        ],
        ['取 $C^\\prime=0.5(B-C)$，初濃度為零，入口 $B=2$。兩分鐘後改用清水，切換值為 $2(1-e^{-1})$，其後每過兩分鐘乘以 $e^{-1}$。', 'Take $C^\\prime=0.5(B-C)$, initially zero with inlet $B=2$. Switching to fresh water after two minutes gives $2(1-e^{-1})$ at the switch. Every further two minutes multiplies this by $e^{-1}$.'],
        ['求切換前後一刻的兩個單側斜率。', 'Find both one-sided slopes at the switch.'],
        ['兩邊使用同一個 $C$ 和不同的 $B$。', 'Use the same $C$ and different $B$ on each side.'],
      ),
      lesson(
        ['把切換時刻加入時間網格', 'Inserting the switching time into the grid'],
        ['固定每分鐘記錄一次，入口在第 $p$ 分鐘切換。', 'Record once per minute and switch the inlet at minute $p$.'],
        [
          ['在每段用解析公式更新。第一條曲線沿用步首輸入到步末，第二條在切換點截斷，再完成剩餘部分。', 'Advance each segment exactly. The first curve holds the initial input throughout a step. The second splits at the switch and then finishes the remaining fraction.'],
          ['兩條曲線只差事件處理，故濃度差可以歸因於切換延誤。', 'Only event handling differs, so the concentration gap isolates the effect of a delayed switch.'],
        ],
        ['取 $p=2.4$，從第 2 至 3 分鐘應用有色水 0.4 分鐘、清水 0.6 分鐘。略過事件會多供應 0.6 分鐘有色水。', 'At $p=2.4$, minute 2 to 3 includes 0.4 min of dyed water and 0.6 min of fresh water. Ignoring the event supplies dyed water for 0.6 min too long.'],
        ['改用 $p=2.9$ 和 $p=3$，比較第 3 分鐘的誤差。', 'Try $p=2.9$ and $p=3$. Compare errors at minute 3.'],
        ['檢查切換是否剛好落在網格點。', 'Check whether the switch coincides with a grid point.'],
      ),
    ],
    code: `p = 2.4
from math import exp
assert 0 <= p <= 8
def step(c, inlet, dt):
    return inlet+(c-inlet)*exp(-dt/2)
late = split = 0.0
for t in range(9):
    ref = 2*(1-exp(-min(t,p)/2))*exp(-max(t-p,0)/2)
    assert abs(split-ref) < 1e-10
    print('xy', t, late, 'late')
    print('xy', t, split, 'split')
    print('minute, error', t, round(late-ref,5))
    late = step(late, 2 if t < p else 0, 1)
    d = max(0, min(1, p-t))
    split = step(step(split, 2, d), 0, 1-d)`,
  },
  {
    title: ['避震器如何消除震動？', 'How does a damper suppress vibration?'],
    prep: ['第 1 章，二階導數、複根及三角函數。', 'Chapter 1, second derivatives, complex roots and trigonometry.'],
    lessons: [
      lesson(
        ['從受力圖到運動方程', 'From a force diagram to motion'],
        ['把車身簡化為一個質量塊，從靜平衡位置量度向上的位移。', 'Treat a vehicle body as one mass. Measure upward displacement from static equilibrium.'],
        [
          ['靜載已平衡。彈簧力為 $-kx$，阻尼力為 $-c\\dot x$，外力為 $F(t)$，故 $m\\ddot x+c\\dot x+kx=F(t)$。', 'Static loads balance. The spring contributes $-kx$, the damper $-c\\dot x$ and the drive $F(t)$, giving $m\\ddot x+c\\dot x+kx=F(t)$.'],
          ['寫 $v=\\dot x$，則 $\\dot v=(F-cv-kx)/m$。即使位移相同，上行和下行也會有不同後續運動，故要指定 $x_0,v_0$。', 'Write $v=\\dot x$, so $\\dot v=(F-cv-kx)/m$. At the same position, upward and downward motion produce different futures. Specify both $x_0,v_0$.'],
        ],
        ['採用國際單位制，$m=1,k=4,c=2$。在 $x=0.1,v=-0.3$ 且無外力時，加速度為 $0.6-0.4=0.2$ 米／秒平方。', 'In SI units take $m=1,k=4,c=2$. At $x=0.1,v=-0.3$ with no drive, acceleration is $0.6-0.4=0.2$ m/s².'],
        ['沿用數值，把初速度反向，求加速度和阻尼力方向。', 'Reverse the initial velocity and find the acceleration and direction of the damping force.'],
        ['阻尼力跟速度方向相反。', 'Damping opposes velocity.'],
      ),
      lesson(
        ['三種阻尼與能量耗散', 'Three damping regimes and energy loss'],
        ['無外力時，根的性質決定是否反覆越過平衡位置。', 'In free motion, the roots determine whether the mass repeatedly crosses equilibrium.'],
        [
          ['代入 $e^{st}$ 得 $ms^2+cs+k=0$。設 $m,k,c>0$，當 $c^2-4mk$ 為負、零、正，依次為欠阻尼、臨界阻尼、過阻尼。', 'Substitution of $e^{st}$ gives $ms^2+cs+k=0$. For $m,k,c>0$, negative, zero and positive $c^2-4mk$ give underdamping, critical damping and overdamping.'],
          ['共軛根給衰減正弦波，重根給 $(A+Bt)e^{st}$，兩個負實根給兩個衰減指數之和。', 'Conjugate roots give a decaying sinusoid, a repeated root gives $(A+Bt)e^{st}$ and two negative real roots give a sum of two decaying exponentials.'],
          ['機械能 $E=(mv^2+kx^2)/2$。微分並用方程代換得 $\\dot E=v(m\\dot v+kx)=-cv^2\\le0$。', 'Mechanical energy is $E=(mv^2+kx^2)/2$. Differentiate and substitute the equation to get $\\dot E=v(m\\dot v+kx)=-cv^2\\le0$.'],
        ],
        ['取 $m=1,k=4,c=4$，有重根 $-2$。由靜止釋放且 $x_0=1$，得 $x=(1+2t)e^{-2t}$。', 'For $m=1,k=4,c=4$ the repeated root is $-2$. Release from rest at $x_0=1$ gives $x=(1+2t)e^{-2t}$.'],
        ['加入外力後重新計算 $\\dot E$，找出能量增加的條件。', 'Recompute $\\dot E$ with forcing and find when energy increases.'],
        ['保留外力乘速度一項。', 'Keep the term for force times velocity.'],
      ),
      lesson(
        ['超調和穩定時間的取捨', 'Overshoot versus settling time'],
        ['固定初始位移為 1、速度為零，比較 $c=p,4,7$。', 'Release from unit displacement at rest and compare $c=p,4,7$.'],
        [
          ['以最大負向偏離量計超調。找出最後一次超出 $\\pm0.02$ 的取樣，下一點為觀察窗內的穩定時間估計。', 'Measure overshoot by the largest negative excursion. The sample after the last excursion outside $\\pm0.02$ estimates settling time within the observation window.'],
          ['圖示位移及歸一化能量 $E/E_0$。核對能量逐步不增，再看加強阻尼是否一定縮短等待。', 'Plot displacement and normalized energy $E/E_0$. Verify nonincreasing energy step by step, then ask whether adding damping always shortens the wait.'],
        ],
        ['臨界阻尼在第 3 秒的位移為 $7e^{-6}\\approx0.0174$。此後速度 $-4te^{-2t}<0$，位移保持在容差內。', 'Critical damping gives $7e^{-6}\\approx0.0174$ at 3 seconds. Thereafter velocity $-4te^{-2t}<0$ keeps the positive displacement inside the band.'],
        ['取 $p=0.2$，若顯示未穩定，能否斷定它永遠不會穩定？', 'Try $p=0.2$. If settling is unobserved, does that imply it never settles?'],
        ['比較觀察窗長度和指數包絡。', 'Compare the observation window with the exponential envelope.'],
      ),
    ],
    code: `p = 2.0
from math import exp, sin, cos, sqrt
assert 0 < p <= 15
for c in sorted({p, 4, 7}):
    a = c/2
    w = sqrt(abs(4-a*a))
    last, over, prev = -1, 0, 2.0
    for i in range(2401):
        t = i/100
        if w == 0:
            C, S = exp(-a*t), t*exp(-a*t)
        elif a < 2:
            C, S = exp(-a*t)*cos(w*t), exp(-a*t)*sin(w*t)/w
        else:
            u, v = exp((-a+w)*t), exp((-a-w)*t)
            C, S = (u+v)/2, (u-v)/(2*w)
        x, speed = C+a*S, -4*S
        E = x*x+speed*speed/4
        assert E <= prev+1e-10
        prev, over = E, max(over, -x)
        if abs(x) > 0.02:
            last = i
        if i%50 == 0:
            print('xy', t, x, 'x'+str(c))
            print('xy', t, E, 'E'+str(c))
    print('c, overshoot, settling s', c, over, (last+1)/100 if last < 2400 else 'unobserved')`,
  },
  {
    title: ['兩個水室為何需要兩條方程？', 'Why do two chambers need two equations?'],
    prep: ['第 2、4 章，矩陣乘法和特徵向量。', 'Chapters 2 and 4, matrix multiplication and eigenvectors.'],
    lessons: [
      lesson(
        ['逐室記錄色素流向', 'Tracking dye in each chamber'],
        ['兩室連通但只在各室內混勻。第一室顏色變淡，能否說色素已流失？', 'Two connected chambers each mix internally. If the first fades, has dye left the system?'],
        [
          ['各室體積固定，$C_i=M_i/V_i$。兩方向交換流量均為 $q$，第 $i$ 室另有等量進出 $w_i$，入口濃度 $B_i$，褪色率 $f_i$。', 'Volumes are fixed with $C_i=M_i/V_i$. Exchange is $q$ each way. Chamber $i$ also has matched inflow and outflow $w_i$, inlet concentration $B_i$ and fading rate $f_i$.'],
          ['另一室記作 $j$，則 $\\dot M_i=q(C_j-C_i)+w_i(B_i-C_i)-f_iM_i$。兩式相加，交換項抵消。', 'Writing $j$ for the other chamber gives $\\dot M_i=q(C_j-C_i)+w_i(B_i-C_i)-f_iM_i$. Adding both balances cancels the exchange terms.'],
        ],
        ['兩室各 10 升，起初含 8 克和 2 克。純交換每分鐘 1 升，第一室每分鐘淨失 0.6 克，恰是第二室所得。', 'Two 10 L chambers start with 8 and 2 g. With exchange alone at 1 L/min, the first loses 0.6 g/min, exactly what the second gains.'],
        ['把第二室體積增至 20 升，質量不變，求初始交換造成的淨流率。', 'Double the second volume to 20 L while keeping masses fixed. Find the initial net exchange rate.'],
        ['先重新計算第二室濃度。', 'Recompute the second concentration first.'],
      ),
      lesson(
        ['和與差揭示兩個時間尺度', 'Two time scales from sum and difference'],
        ['等體積、對稱交換、清水入口和相同損失率使兩條方程可以分開。', 'Equal volumes, symmetric exchange, fresh inlets and equal loss rates decouple the two balances.'],
        [
          ['設 $a=q/V$、$b=f+w/V$。和 $S=M_1+M_2$ 及差 $D=M_1-M_2$ 滿足 $\\dot S=-bS$、$\\dot D=-(2a+b)D$。', 'Set $a=q/V$ and $b=f+w/V$. The sum $S=M_1+M_2$ and difference $D=M_1-M_2$ obey $\\dot S=-bS$ and $\\dot D=-(2a+b)D$.'],
          ['各自作指數衰減，再用 $(S\\pm D)/2$ 還原。矩陣 $A$ 的對角為 $-a-b$、非對角為 $a$，故 $\\mathbf M(t)=e^{At}\\mathbf M(0)$，兩個方向為 $(1,1)$ 及 $(1,-1)$。', 'Apply exponential decay separately and recover the masses as $(S\\pm D)/2$. The matrix $A$ has diagonal entries $-a-b$ and off-diagonal entries $a$. Its exponential gives $\\mathbf M(t)=e^{At}\\mathbf M(0)$ along directions $(1,1)$ and $(1,-1)$.'],
        ],
        ['純交換 $a=0.1$，則 $S=10$、$D=6e^{-0.2t}$。五分鐘後第一室有 $5+3/e\\approx6.10$ 克。', 'With exchange only at $a=0.1$, $S=10$ and $D=6e^{-0.2t}$. After five minutes the first chamber holds $5+3/e\\approx6.10$ g.'],
        ['兩室起始各 5 克時，還能從質量紀錄求交換率嗎？', 'If both start at 5 g, can the mass records reveal the exchange rate?'],
        ['觀察差值的初值。', 'Inspect the initial difference.'],
      ),
      lesson(
        ['留起一個測點辨別損失', 'A held-out measurement of loss'],
        ['圖中比較純交換、每分鐘褪色 0.05 和每分鐘沖洗 $p$ 升的結果。', 'Compare exchange only, fading at 0.05 per minute and flushing at $p$ L/min per chamber.'],
        [
          ['比較總量和差值，再用未參與設定參數的第 10 分鐘模擬總量 6.1 克計算殘差。', 'Compare the sum and difference, then score the residual at a simulated total of 6.1 g at minute 10, kept out of parameter selection.'],
          ['若褪色和沖洗給出相同 $b$，兩組軌跡會重合。收集排水中的色素可進一步分辨去向。', 'If fading and flushing give the same $b$, their trajectories coincide. Collecting dye in the effluent can distinguish its fate.'],
        ],
        ['取 $p=0.5$，沖洗和褪色均預測 $10e^{-0.5}\\approx6.07$ 克，純交換則仍有 10 克。', 'At $p=0.5$, both flushing and fading predict $10e^{-0.5}\\approx6.07$ g, whereas exchange alone leaves 10 g.'],
        ['令 $p=1$，比較三種機制的絕對殘差，再指出這次比較不能排除哪種沖洗情境。', 'Set $p=1$. Compare absolute residuals and identify a flushing scenario that this comparison cannot exclude.'],
        ['只改動了候選沖洗流量。', 'Only the candidate flushing rate changed.'],
      ),
    ],
    code: `p = 0.5
from math import exp
assert p >= 0
for name, b in [('exchange',0), ('fade',0.05), ('flush',p/10)]:
    for t in range(21):
        S, D = 10*exp(-b*t), 6*exp(-(0.2+b)*t)
        m1, m2 = (S+D)/2, (S-D)/2
        assert min(m1,m2) >= 0 and abs(m1+m2-S) < 1e-9
        print('xy', t, S, 'S-'+name)
        print('xy', t, D, 'D-'+name)
        if t == 10:
            print(name, 'test residual g', 6.1-S)`,
  },
  {
    title: ['脈衝與週期外力', 'Pulses and periodic forcing'],
    prep: ['第 5 章及 4.2 的分段輸入和匹配條件。由指數積分引入拉普拉斯變換。', 'Chapter 5 and the matching rules in 4.2. Exponential integration leads to the Laplace transform.'],
    lessons: [
      lesson(
        ['推、撞、反覆驅動', 'A push, an impact and a repeating drive'],
        ['固定同一個從靜止平衡出發的振子，只改變外力的時間形狀。', 'Use one oscillator starting at rest in equilibrium and change only the time profile of the force.'],
        [
          ['採用標準化方程 $\\ddot x+2\\dot x+2x=F$。持續推力取 1，短撞擊在 $0\\le t<d$ 取 $1/d$，其後為零，週期驅動取 $\\sin t$。', 'Use the normalized equation $\\ddot x+2\\dot x+2x=F$. A sustained push has force 1. On $0\\le t<d$ a short impact has force $1/d$, then zero. A periodic drive uses $\\sin t$.'],
          ['在共同觀察窗取 $\\max|x(t)|$ 比較位移峰值。另報衝量 $\\int F\\,dt$，以免把等峰值外力誤當等衝量。', 'Compare peak displacement $\\max|x(t)|$ over a common window. Report impulse $\\int F\\,dt$ separately because equal peak forces can deliver different impulses.'],
        ],
        ['前兩秒內，持續推力給出衝量 2，寬 0.2 秒的短脈衝給 1，正弦驅動給 $1-\\cos 2$。', 'Over two seconds the sustained push delivers impulse 2, a pulse of width 0.2 delivers 1 and the sinusoid delivers $1-\\cos 2$.'],
        ['把短脈衝寬度減半，怎樣調整高度才保持衝量？', 'Halve the pulse width. How should the height change to preserve impulse?'],
        ['比較兩個矩形的面積。', 'Compare the two rectangular areas.'],
      ),
      lesson(
        ['由拉普拉斯變換到卷積', 'From Laplace transforms to convolution'],
        ['把每一小段外力視作延遲施加的微小衝量。', 'View each short slice of force as a tiny delayed impulse.'],
        [
          ['記 $X(s)=\\int_0^\\infty e^{-st}x(t)\\,dt$。對分段光滑且呈指數階的連續位移，取足夠大的實數 $s$，分部積分得 $\\mathcal L(\\dot x)=sX-x(0)$。再做一次得 $s^2X-sx(0)-\\dot x(0)$，此處假設速度連續且同樣滿足條件。', 'Write $X(s)=\\int_0^\\infty e^{-st}x(t)\\,dt$. For a continuous piecewise smooth displacement of exponential order and sufficiently large real $s$, integration by parts gives $\\mathcal L(\\dot x)=sX-x(0)$. Repeat to get $s^2X-sx(0)-\\dot x(0)$, assuming velocity meets the same conditions.'],
          ['零初值給 $X=\\mathcal L(F)/[(s+1)^2+1]$。分母的倒數是 $h(t)=e^{-t}\\sin t$ 的變換。兩個積分相乘，令總時間為 $t$，按施力時刻 $u$ 積分便得 $x(t)=\\int_0^t h(t-u)F(u)\\,du$，其中積分絕對收斂。', 'Zero initial data give $X=\\mathcal L(F)/[(s+1)^2+1]$. The reciprocal denominator transforms back to $h(t)=e^{-t}\\sin t$. Multiply the two absolutely convergent integrals and group by total time $t$. Integrating over forcing time $u$ gives $x(t)=\\int_0^t h(t-u)F(u)\\,du$.'],
          ['脈寬遠短於系統反應時間且衝量固定時，卷積近似衝量乘以 $h$。脈衝期間的力峰值仍取決於寬度。', 'For a pulse much shorter than the response time with fixed impulse, convolution approaches impulse times $h$. Peak force during the pulse still depends on width.'],
        ],
        ['單位持續推力給 $\\int_0^t h(u)\\,du$，即 $S(t)=[1-e^{-t}(\\sin t+\\cos t)]/2$，趨近靜位移 $1/2$。', 'A sustained unit push gives $\\int_0^t h(u)\\,du$, so $S(t)=[1-e^{-t}(\\sin t+\\cos t)]/2$ approaches the static displacement $1/2$.'],
        ['把矩形脈衝寫成兩次階躍之差，求 $t>d$ 的位移。', 'Express the rectangular pulse as two opposing steps. Find displacement for $t>d$.'],
        ['第二次階躍延遲 $d$，兩次均要按高度縮放。', 'Delay the second step by $d$ and scale both by the height.'],
      ),
      lesson(
        ['保持衝量，縮短脈衝', 'Shortening a pulse at fixed impulse'],
        ['把脈寬 $p$ 連續減半兩次，觀察響應向理想衝擊靠近。', 'Halve width $p$ twice to see the response approach an ideal impact.'],
        [
          ['用密網格求峰值和峰值時間，以時間差量度短脈衝的延遲。圖上只抽取部分點。', 'Locate the peak and its time on a fine grid. Measure pulse delay by the difference in peak times. Only a subsample is plotted.'],
          ['另看週期驅動。穩態項 $(\\sin t-2\\cos t)/5$ 的相位滯後為 $\\arctan 2$。比較最後一個週期的幅度與短脈衝後的衰減。', 'For periodic forcing the steady term $(\\sin t-2\\cos t)/5$ lags by $\\arctan 2$. Compare the final cycle with decay after a short pulse.'],
        ],
        ['理想單位衝擊響應的首峰滿足 $\\cos t=\\sin t$，即 $t=\\pi/4$，峰值約 0.322。', 'The first peak of the unit impulse response satisfies $\\cos t=\\sin t$, giving $t=\\pi/4$ and height about 0.322.'],
        ['設 $p=0.4$，比較每次減半後的延遲約縮小多少。', 'Set $p=0.4$. By what factor does the delay shrink with each halving?'],
        ['先扣除理想峰值時間。', 'Subtract the ideal peak time first.'],
      ),
    ],
    code: `p = 0.8
from math import exp, sin, cos, pi, atan
assert 0.02 <= p <= 2
def S(t):
    return (1-exp(-t)*(cos(t)+sin(t)))/2 if t > 0 else 0
def drive(t):
    return (sin(t)-2*cos(t)+exp(-t)*(2*cos(t)+sin(t)))/5
for d in [p,p/2,p/4]:
    def pulse(t):
        return (S(t)-S(t-d))/d
    peak, time = max((abs(pulse(i/1000)),i/1000) for i in range(5001))
    assert peak <= exp(-pi/4)*sin(pi/4)+1e-9
    print('width, peak, delay, x(15)', d, peak, time-pi/4, pulse(15))
    for i in range(81):
        print('xy', i/5, pulse(i/5), 'd='+str(round(d,4)))
for i in range(81):
    t = i/5
    print('xy', t, exp(-t)*sin(t), 'impulse')
    print('xy', t, S(t), 'step')
    print('xy', t, drive(t), 'sine')
print('steady lag rad', atan(2))`,
  },
  {
    title: ['邊界約束下的形狀', 'Shapes constrained by boundaries'],
    prep: ['第 5 章，線性疊加與二階邊值條件。', 'Chapter 5, linear superposition and second-order boundary conditions.'],
    lessons: [
      lesson(
        ['兩端固定的弦', 'A string fixed at both ends'],
        ['一條拉緊的弦可以呈現哪些駐波形狀？', 'Which standing wave shapes can a taut string support?'],
        [
          ['設小振幅、均勻弦和恆定張力。以 $X(x)$ 表示空間形狀，取模態方程 $X^{\\prime\\prime}+\\lambda X=0$，端點滿足 $X(0)=X(L)=0$。', 'Assume small oscillations, a uniform string and constant tension. Use $X(x)$ for the spatial shape, with mode equation $X^{\\prime\\prime}+\\lambda X=0$ and ends $X(0)=X(L)=0$.'],
          ['振子初值問題在起點指定位置和速度。這裏的自變量是距離，起點斜率未知，形狀須同時符合另一端的約束。', 'An oscillator initial value problem specifies initial position and velocity. Here distance is the independent variable, the initial slope is unknown and the far end constrains the shape.'],
        ],
        ['長度為 1 時，$\\sin(\\pi x)$ 兩端為零，$\\sin(\\pi x/2)$ 在右端為 1，只有前者符合固定端。', 'On a unit string, $\\sin(\\pi x)$ vanishes at both ends while $\\sin(\\pi x/2)$ equals 1 at the right. Only the first satisfies both fixed ends.'],
        ['試驗 $\\sin(3\\pi x)$，列出兩端之間不動的點。', 'Test $\\sin(3\\pi x)$ and list its stationary nodes between the ends.'],
        ['令正弦的角度等於整數倍的 $\\pi$。', 'Set the sine argument to an integer multiple of $\\pi$.'],
      ),
      lesson(
        ['特徵值與解的數目', 'Eigenvalues and solution counts'],
        ['端點條件何時容許非零振形？', 'When do the boundary conditions allow a nonzero shape?'],
        [
          ['乘以 $X$ 後積分，端點項為零，得 $\\lambda\\int X^2\\,dx=\\int(X^\\prime)^2\\,dx$。非零固定端解不可能為常數，故 $\\lambda>0$。', 'Multiply by $X$ and integrate by parts. Vanishing end terms give $\\lambda\\int X^2\\,dx=\\int(X^\\prime)^2\\,dx$. A nonzero fixed-end solution cannot be constant, so $\\lambda>0$.'],
          ['令 $k=\\sqrt\\lambda$。左端消去餘弦項，右端要求 $A\\sin(kL)=0$。非零解只在 $\\lambda=(n\\pi/L)^2$ 出現，$n=1,2,\\ldots$，此時振幅任意。', 'Set $k=\\sqrt\\lambda$. The left boundary removes the cosine term and the right requires $A\\sin(kL)=0$. Nonzero solutions occur only at $\\lambda=(n\\pi/L)^2$ for $n=1,2,\\ldots$, with arbitrary amplitude.'],
        ],
        ['若 $kL=\\pi$，所有 $A$ 均給 $X(L)=0$。此時改要求 $X(L)=1$ 便無解。', 'When $kL=\\pi$, every $A$ gives $X(L)=0$. Changing the requirement to $X(L)=1$ then gives no solution.'],
        ['若 $kL=\\pi/2$ 且 $X(L)=1$，有多少解？', 'How many solutions are there if $kL=\\pi/2$ and $X(L)=1$?'],
        ['保留 $X(0)=0$，再求振幅。', 'Keep $X(0)=0$ and solve for the amplitude.'],
      ),
      lesson(
        ['射擊法與終點殘差', 'Shooting and endpoint residuals'],
        ['固定左端斜率為 1，逐次改變波數 $k$，看右端偏離零多少。', 'Fix the initial slope at 1 and vary wavenumber $k$ to measure the miss at the right end.'],
        [
          ['取 $p$ 個等距小段，$h=1/p$，由 $X_0=0,X_1=h$ 起步。以中心差分得 $X_{j+1}=(2-h^2k^2)X_j-X_{j-1}$。', 'Use $p$ intervals of width $h=1/p$ and start at $X_0=0,X_1=h$. Central differences give $X_{j+1}=(2-h^2k^2)X_j-X_{j-1}$.'],
          ['畫出終點值隨 $k$ 的變化。在每個變號區間用二分法求根，與 $n\\pi$ 核對。縮小求根區間也無法消除空間離散誤差。', 'Plot endpoint value against $k$. Bisect each sign change and compare roots with $n\\pi$. Tightening the root bracket alone cannot remove spatial discretization error.'],
        ],
        ['精確終點為 $\\sin(k)/k$，在 3 為正、4 為負，故第一根在兩者之間。', 'The exact endpoint $\\sin(k)/k$ is positive at 3 and negative at 4, placing the first root between them.'],
        ['將 $p$ 由 40 增至 80，哪個模態的絕對誤差最大？', 'Raise $p$ from 40 to 80. Which mode has the largest absolute error?'],
        ['較高模態每個波長分到的網格點較少。', 'Higher modes have fewer points per wavelength.'],
      ),
    ],
    code: `p = 40
from math import pi
n = int(p)
assert 12 <= n <= 1000
def end(k):
    u, v = 0, 1/n
    for _ in range(n-1):
        u, v = v, (2-(k/n)**2)*v-u
    return v
roots = []
for i in range(201):
    b = i/20
    print('xy', b, end(b))
    if i and end(b-0.05)*end(b) < 0:
        a = b-0.05
        for _ in range(35):
            m = (a+b)/2
            if end(a)*end(m) <= 0:
                b = m
            else:
                a = m
        roots.append((a+b)/2)
assert len(roots) == 3
for j,k in enumerate(roots,1):
    assert abs(end(k)) < 1e-8
    print('mode, k, error', j, k, k-j*pi)`,
  },
  {
    title: ['方程何時能決定唯一軌跡？', 'When does an equation determine a unique path?'],
    prep: ['第 4 章，連續性、上確界範數、等比級數和一致收斂。', 'Chapter 4, continuity, the supremum norm, geometric series and uniform convergence.'],
    lessons: [
      lesson(
        ['相同起點，任意起動時間', 'One initial state, many starting times'],
        ['假想一個自動注水器，水量愈多，流量愈高。完全空置時會否自行起動？', 'Imagine an automatic inlet whose rate increases with stored volume. Can it start from empty?'],
        [
          ['以無量綱變量建立 $\\dot y=2\\sqrt{|y|}$、$y(0)=0$。恆為零符合方程，$t\\ge0$ 時 $y=t^2$ 也符合。', 'Use dimensionless variables with $\\dot y=2\\sqrt{|y|}$ and $y(0)=0$. The zero trajectory works. For $t\\ge0$, so does $y=t^2$.'],
          ['任取 $a\\ge0$，令 $y_a(t)=\\max(t-a,0)^2$。起動前後分別代回，接合點的左右導數均為零，因此整條曲線都是解。', 'Choose any $a\\ge0$ and set $y_a(t)=\\max(t-a,0)^2$. Substitute on both intervals. Both one-sided derivatives are zero at the join, so the entire path solves the equation.'],
        ],
        ['在 $t=3$，延遲 0、1、3 個時間單位的解分別預測 9、4、0。方程沒有提供選擇起動時間的機制。', 'At $t=3$, delays of 0, 1 and 3 predict 9, 4 and 0. The equation supplies no mechanism for choosing a delay.'],
        ['若額外得知 $y(2)=1$，在上述解族中找出相容的延遲。', 'If $y(2)=1$ is also known, which delay in this family fits?'],
        ['正讀數表示起動已經發生。', 'A positive reading means motion has begun.'],
      ),
      lesson(
        ['用 Picard 迭代證局部存在唯一性', 'Local existence and uniqueness by Picard iteration'],
        ['將 $\\dot y=f(t,y)$、$y(t_0)=y_0$ 改寫成一條不動點等式。', 'Recast $\\dot y=f(t,y)$ with $y(t_0)=y_0$ as a fixed-point equation.'],
        [
          ['在 $|t-t_0|\\le a$、$|y-y_0|\\le b$ 的閉矩形，設 $f$ 連續且 $|f(t,u)-f(t,v)|\\le L|u-v|$。取 $M=\\max|f|$，選 $0<h\\le a$ 使 $Mh\\le b$、$q=Lh<1$。', 'On the closed rectangle $|t-t_0|\\le a$, $|y-y_0|\\le b$, assume $f$ is continuous and $|f(t,u)-f(t,v)|\\le L|u-v|$. Take $M=\\max|f|$ and choose $0<h\\le a$ with $Mh\\le b$ and $q=Lh<1$.'],
          ['在半徑 $h$ 的時間區間取連續函數，限制 $\\|u-y_0\\|_\\infty\\le b$。定義 $Tu(t)=y_0+\\int_{t_0}^t f(s,u(s))\\,ds$。積分絕對值至多 $Mh$，且 $\\|Tu-Tv\\|_\\infty\\le q\\|u-v\\|_\\infty$。', 'On the time interval of radius $h$, take continuous functions with $\\|u-y_0\\|_\\infty\\le b$. Define $Tu(t)=y_0+\\int_{t_0}^t f(s,u(s))\\,ds$. The integral is bounded by $Mh$, and $\\|Tu-Tv\\|_\\infty\\le q\\|u-v\\|_\\infty$.'],
          ['從常函數 $u_0=y_0$ 反覆取 $u_{n+1}=Tu_n$。相鄰差至多為首差乘 $q^n$，等比尾和趨零，故一致收斂到仍在範圍內的連續函數 $u$。由壓縮不等式取極限得 $Tu=u$，微分還原方程。', 'Start with the constant $u_0=y_0$ and iterate $u_{n+1}=Tu_n$. Successive gaps are bounded by the first gap times $q^n$. Geometric tails vanish, giving uniform convergence to a continuous function $u$ in the same set. The contraction estimate yields $Tu=u$ in the limit. Differentiation recovers the equation.'],
          ['兩個不動點的距離 $d$ 滿足 $d\\le qd$，故相同。這是局部充分條件。檢查失敗時，仍須另證唯一或找反例。', 'The distance $d$ between two fixed points satisfies $d\\le qd$, so they coincide. These local conditions suffice. If they fail, uniqueness or nonuniqueness still needs separate proof.'],
        ],
        ['取 $f=1+\\sqrt{|y|}$。零點附近的差商無界，但 $G(y)=\\int_0^y 1/f(u)\\,du$ 嚴格遞增，且沿解有 $G(y(t))=t$（初值為零）。其逆函數給唯一解，故 Lipschitz 條件並非必要。', 'For $f=1+\\sqrt{|y|}$ the difference quotient is unbounded near zero. Yet $G(y)=\\int_0^y 1/f(u)\\,du$ is strictly increasing and along a solution from zero $G(y(t))=t$. Its inverse gives the unique solution, so Lipschitz continuity is unnecessary in this example.'],
        ['在 $|t|\\le1,|y-1|\\le1$ 上，為 $\\dot y=y^2$ 找出 $M,L$ 和一個合適的 $h$。', 'On $|t|\\le1,|y-1|\\le1$ consider $\\dot y=y^2$. Find $M,L$ and a suitable $h$.'],
        ['將平方差分解，留意 $Lh$ 必須嚴格小於 1。', 'Factor the difference of squares. Keep $Lh$ strictly below 1.'],
      ),
      lesson(
        ['迭代收斂與求解器的盲點', 'Convergence and the limits of a solver'],
        ['先看唯一解的迭代差距，再試求解器面對多解時會選哪條。', 'First inspect gaps for a unique solution. Then see which path a solver takes when several exist.'],
        [
          ['對 $\\dot y=y,y(0)=1$，逐項積分得 $u_n=\\sum_{j=0}^n t^j/j!$。在 $[0,p]$ 畫出相鄰迭代的最大差，橫軸為迭代次數。', 'For $\\dot y=y,y(0)=1$, termwise integration gives $u_n=\\sum_{j=0}^n t^j/j!$. Plot the largest successive gap on $[0,p]$ against iteration number.'],
          ['再對 9.1 用前向 Euler 法，將終值和三條延遲解比較。數值穩定地重複一條解也不能證明唯一。', 'Next run forward Euler on 9.1 and compare its endpoint with three delayed solutions. Repeatedly obtaining one path cannot establish uniqueness.'],
        ],
        ['取 $p=0.5$，首兩次最大差為 $0.5$ 和 $0.125$。延遲問題由零起步時，每一步斜率都是零。', 'For $p=0.5$ the first two gaps are $0.5$ and $0.125$. Starting the delay problem at zero gives a zero slope at every step.'],
        ['取 $p=1.5$，觀察差距。若 $Lh<1$ 不成立，這個例子的級數是否依然收斂？', 'Try $p=1.5$ and inspect the gaps. Does the series still converge when $Lh<1$ fails?'],
        ['相鄰項比值隨迭代次數改變。', 'The ratio of consecutive terms changes with iteration number.'],
      ),
    ],
    code: `p = 0.5
from math import sqrt, exp
assert 0 < p <= 2
total = gap = 1
for n in range(1,17):
    gap *= p/n
    total += gap
    print('xy', n, gap)
assert abs(total-exp(p)) < 1e-8
print('Picard endpoint, exact', total, exp(p))
for steps in [30,300]:
    y = 0
    for _ in range(steps):
        y += (3/steps)*2*sqrt(abs(y))
    print('Euler steps, y(3)', steps, y)
for a in [0,1,3]:
    print('delay, y(3)', a, max(3-a,0)**2)`,
  },
  {
    title: ['同一條曲線可以有幾種解釋？', 'How many mechanisms explain one curve?'],
    prep: ['第 6、9 章，最小二乘和參數敏感度。', 'Chapters 6 and 9, least squares and parameter sensitivity.'],
    lessons: [
      lesson(
        ['褪色與沖洗能否分開？', 'Separating fading from flushing'],
        ['色素既可經排水流走，又可在缸內褪色。現有儀器只量缸內剩餘的有色色素。', 'Dye may drain away or lose colour inside the tank. The sensor measures only the coloured dye remaining inside.'],
        [
          ['固定體積、完全混合、清水補給。用 $a=q/V$ 表示沖洗率，$b$ 表示一階褪色率，每分鐘兩項損失各為 $aM$ 和 $bM$。', 'Assume constant volume, perfect mixing and fresh makeup water. With flushing rate $a=q/V$ and first-order fading rate $b$, the losses per minute are $aM$ and $bM$.'],
          ['相加得 $\\dot M=-(a+b)M$。觀測只包含總量 $M(t)=M_0e^{-(a+b)t}$，每一個時刻都用同一個總速率。', 'Adding gives $\\dot M=-(a+b)M$. The measured total $M(t)=M_0e^{-(a+b)t}$ involves the same combined rate at every time.'],
        ],
        ['初始 10 克，$(a,b)=(0.12,0.06)$ 或 $(0.08,0.10)$，五分鐘後均預測 $10e^{-0.9}\\approx4.07$ 克。', 'Starting at 10 g, both $(a,b)=(0.12,0.06)$ and $(0.08,0.10)$ predict $10e^{-0.9}\\approx4.07$ g after five minutes.'],
        ['若額外量到起始排水帶走每分鐘 1.2 克，哪一組參數相容？', 'Which pair fits an extra measurement of 1.2 g/min leaving in the initial discharge?'],
        ['排水只帶走其中一項損失。', 'Only one loss term appears in the effluent.'],
      ),
      lesson(
        ['唯一解與可辨識參數', 'Unique solutions and identifiable parameters'],
        ['給定速率可以唯一預測質量。從質量反推速率又需要甚麼條件？', 'Given rates, mass is predicted uniquely. What is needed to recover rates from mass?'],
        [
          ['固定參數時，右方對 $M$ 為 Lipschitz 連續。當 $a+b>0$，把 $a,b$ 改成 $a+d,b-d$ 且保持非負，輸出不變。兩個偏導均為 $-tM$，增加時間點仍無法分開。若和為零，唯一的非負組合是兩者皆零。', 'For fixed parameters the right side is Lipschitz in $M$. If $a+b>0$, replacing $a,b$ by $a+d,b-d$ while keeping both nonnegative preserves the output. Both partial derivatives equal $-tM$, so extra time points cannot separate them. A zero sum forces both nonnegative rates to be zero.'],
          ['第二次只把流量乘已知 $p$。由 $r_1=a+b$、$r_2=pa+b$ 得 $a=(r_2-r_1)/(p-1)$ 及 $b=r_1-a$。須有 $p\\ne1$，且褪色機制保持不變。', 'Multiply only the flow by a known $p$ on a second run. From $r_1=a+b$ and $r_2=pa+b$ obtain $a=(r_2-r_1)/(p-1)$ and $b=r_1-a$. This requires $p\\ne1$ and unchanged fading.'],
          ['即使理想資料能唯一反推，當 $p$ 接近 1，兩次速率估計的誤差也會因相除而放大。', 'Even when ideal data determine a unique pair, division amplifies rate errors as $p$ approaches 1.'],
        ],
        ['取 $p=2$、$r_1=0.18$、$r_2=0.30$。第二式減第一式便得 $a=0.12$，代回得 $b=0.06$。', 'With $p=2$, $r_1=0.18$ and $r_2=0.30$, subtracting the first equation from the second gives $a=0.12$, then $b=0.06$.'],
        ['若只有 $r_2$ 高估 0.01，比較 $p=2$ 與 $p=1.1$ 時 $a$ 的偏差。', 'If only $r_2$ is overestimated by 0.01, compare $p=2$ and $p=1.1$ in terms of the resulting bias in $a$.'],
        ['先固定 $r_1$，再比較分母。', 'Hold $r_1$ fixed and compare the denominators.'],
      ),
      lesson(
        ['從誤差面看量度設計', 'Measurement design through an error surface'],
        ['用有小幅擾動的合成資料，分別作單工況和雙工況最小二乘估計。', 'Use slightly perturbed synthetic readings for one-run and two-run least squares fits.'],
        [
          ['兩次初值均為 10 克。用第 2、5 分鐘質量的殘差平方和評分，留起第二工況第 8 分鐘。網格索引 $i,j$ 分別對應 $a=i/100,b=j/100$。', 'Both runs start at 10 g. Sum squared mass residuals at minutes 2 and 5. Hold out minute 8 of the second run. Grid indices $i,j$ correspond to $a=i/100,b=j/100$.'],
          ['圖示兩次合計的誤差。先令 $p=1$ 看狹長低谷，再令 $p=2$。程式另列單次和合計的並列最佳點數、留出預測範圍及留出讀數。', 'The map shows combined error. Try $p=1$ to see a long trough, then $p=2$. The code also reports tied grid minima, held-out prediction ranges and the held-out reading for comparison.'],
        ],
        ['總率 0.18 在百分位網格上可由 $(0,0.18)$ 至 $(0.18,0)$ 共 19 組組成。流量倍增後，這兩端分別預測總率 0.18 與 0.36。', 'A total rate of 0.18 has 19 grid representations from $(0,0.18)$ to $(0.18,0)$. Doubling flow makes the extremes predict rates of 0.18 and 0.36.'],
        ['試 $p=1.05$，比較估計和合成真值，討論單一網格最低點能否保證精準估計。', 'Try $p=1.05$. Compare the estimate with the synthetic truth. Does one grid minimum guarantee precise estimation?'],
        ['同時留意低谷的寬度及網格間距。', 'Consider the trough width and the grid spacing together.'],
      ),
    ],
    code: `p = 2.0
from math import exp
assert 0 < p <= 4
def mass(a,b,flow,t):
    return 10*exp(-(flow*a+b)*t)
def sample(flow,t):
    return mass(0.12,0.06,flow,t)+{2:0.02,5:-0.01,8:0.03}[t]
def loss(a,b,flow):
    return sum((mass(a,b,flow,t)-sample(flow,t))**2 for t in [2,5])
one, both = [], []
for i in range(25):
    for j in range(25):
        a,b = i/100,j/100
        x = loss(a,b,1)
        y = x+loss(a,b,p)
        one.append((x,a,b))
        both.append((y,a,b))
        print('grid',i,j,round(y,6))
for rows in [one,both]:
    best = min(rows)[0]
    pairs = [(a,b) for z,a,b in rows if z <= best+1e-10]
    pred = [mass(a,b,p,8) for a,b in pairs]
    print('ties, first pair, test range',len(pairs),pairs[0],min(pred),max(pred))
print('held out g',sample(p,8))
assert abs(loss(0.12,0.06,1)-loss(0.08,0.10,1)) < 1e-10`,
  },
  {
    title: ['近似解在甚麼範圍可靠？', 'When is an approximation reliable?'],
    prep: ['第 5、8 章，泰勒展開、冪級數與餘項。', 'Chapters 5 and 8, Taylor expansions, power series and remainders.'],
    lessons: [
      lesson(
        ['鐘擺的週期與起始角', 'Pendulum period and release angle'],
        ['鐘擺由靜止釋放。若計時誤差只容許百分之一，擺幅可以有多大？', 'Release a pendulum from rest. How large can its swing be if timing error must stay within one percent?'],
        [
          ['把擺錘當質點，忽略空氣阻力與軸摩擦，繩長 $\\ell$ 固定。切向重力給 $m\\ell\\ddot\\theta=-mg\\sin\\theta$，角度以弧度計。', 'Use a point mass on a fixed length $\\ell$, ignoring air resistance and pivot friction. Tangential gravity gives $m\\ell\\ddot\\theta=-mg\\sin\\theta$, with angles in radians.'],
          ['小角度以 $\\theta$ 代替 $\\sin\\theta$，解為 $\\theta_0\\cos(\\sqrt{g/\\ell}\\,t)$，週期 $T_0=2\\pi\\sqrt{\\ell/g}$。以完整無阻尼模型週期 $T$ 為基準，定義相對偏差 $|T-T_0|/T$。', 'Use $\\theta$ in place of $\\sin\\theta$ for small angles. The solution $\\theta_0\\cos(\\sqrt{g/\\ell}\\,t)$ has period $T_0=2\\pi\\sqrt{\\ell/g}$. Use the full undamped period $T$ as reference and define relative error $|T-T_0|/T$.'],
        ],
        ['若 $T_0=2.00$ 秒、完整模型給 $T=2.04$ 秒，相對偏差為 $0.04/2.04\\approx1.96\\%$，超出容許值。', 'If $T_0=2.00$ s and the full model gives $T=2.04$ s, the relative error $0.04/2.04\\approx1.96\\%$ exceeds the tolerance.'],
        ['若連續計 50 個週期，兩個模型預測的總時間相差多少？', 'How far apart are the two predictions after timing 50 complete cycles?'],
        ['分清每週期的絕對誤差和相對誤差。', 'Distinguish absolute error per cycle from relative error.'],
      ),
      lesson(
        ['局部餘項與累積偏差', 'Local remainders and accumulated drift'],
        ['近似恢復力很準，是否表示長時間的擺角預測也一樣準？', 'Does an accurate restoring force guarantee accurate angles for a long time?'],
        [
          ['在零點作四階泰勒展開。偶次項消失，故 $\\sin\\theta=\\theta-\\theta^3/6+R$，其中 $|R|\\le|\\theta|^5/120$。線性模型首先忽略的是三次項。', 'Expand to fourth order about zero. Even terms vanish, so $\\sin\\theta=\\theta-\\theta^3/6+R$ with $|R|\\le|\\theta|^5/120$. The first term discarded by the linear model is cubic.'],
          ['令 $e=\\theta-\\theta_{\\rm lin}$ 及 $\\omega^2=g/\\ell$。兩式相減得 $\\ddot e+\\omega^2e=\\omega^2(\\theta-\\sin\\theta)$。即使起始誤差為零，右方仍會持續影響相位。', 'Set $e=\\theta-\\theta_{\\rm lin}$ and $\\omega^2=g/\\ell$. Subtract to get $\\ddot e+\\omega^2e=\\omega^2(\\theta-\\sin\\theta)$. Even with zero initial error, the right side can accumulate phase drift.'],
        ],
        ['在 0.3 弧度，三次修正量為 $0.3^3/6=0.0045$，下一餘項至多 $0.00002025$。這兩個數均是正弦近似的量，不能直接當成週期誤差。', 'At 0.3 rad the cubic correction is $0.3^3/6=0.0045$ and the remaining error is at most $0.00002025$. These quantify sine approximation. A period error requires a separate calculation.'],
        ['把起始角減半，三次項及五次餘項上界各縮小多少倍？', 'Halve the release angle. By what factors do the cubic term and fifth-order bound shrink?'],
        ['分別對三次方和五次方取比例。', 'Compare third and fifth powers separately.'],
      ),
      lesson(
        ['把數值誤差與模型差異分開', 'Separating numerical and model errors'],
        ['標準化至 $g/\\ell=1$，掃描 5 至 120 度，將 $p$ 設為容許的百分比。', 'Normalize to $g/\\ell=1$. Sweep 5 to 120 degrees and set $p$ to the allowed percentage error.'],
        [
          ['用速度 Verlet 法先更新半步速度，再走一步角度，最後補半步速度。對稱的無阻尼運動從靜止到首次過零為四分之一週期，過零時刻用線性插值。', 'Use velocity Verlet with half a velocity update, a full angle update and the remaining half velocity update. Symmetry gives a quarter period from release to the first zero. Interpolate the crossing linearly.'],
          ['先用線性模型的 $2\\pi$ 驗算。再把步長減半，分別畫出完整模型兩次計算的百分比差及細步長與小角模型的百分比差。只對測過的角度報告通過範圍。', 'Check against $2\\pi$ for the linear model. Then halve the step and plot the percentage difference between the two full-model runs alongside the fine result versus the small-angle model. Report acceptance only for tested angles.'],
        ],
        ['若兩步長給出 6.351 和 6.350，步長改變約造成 0.016% 的差異，細步長結果與 $2\\pi$ 卻相差約 1.05%。', 'If the two steps give 6.351 and 6.350, refinement changes the result by about 0.016%, whereas the fine result differs from $2\\pi$ by about 1.05%.'],
        ['把 $p$ 從 1 改至 0.5，在最後通過與首次失敗的角度之間加密取樣。', 'Reduce $p$ from 1 to 0.5 and sample more densely between the last pass and first failure.'],
        ['保留兩種步長，檢查邊界點是否改變判定。', 'Keep both steps and check whether boundary classifications change.'],
      ),
    ],
    code: `p = 1.0
from math import radians, sin, pi
def period(deg, h, force):
    x, v = radians(deg), 0
    for i in range(int(10/h)):
        v -= h*force(x)/2
        y = x+h*v
        v -= h*force(y)/2
        if y <= 0:
            return 4*h*(i+x/(x-y))
        x = y
    raise ValueError('no crossing')
assert abs(period(30,0.01,lambda x:x)-2*pi) < 0.0001
passed = []
for angle in range(5,121,5):
    T1 = period(angle,0.02,sin)
    T2 = period(angle,0.01,sin)
    gap = 100*abs(T2-2*pi)/T2
    refine = 100*abs(T2-T1)/T2
    print('xy', angle, gap, 'model')
    print('xy', angle, refine, 'step')
    print('deg, model %, step %', angle, round(gap,5), round(refine,5))
    if gap <= p:
        passed.append(angle)
print('accepted degrees',passed)`,
  },
  {
    title: ['如何把預測轉為方案？', 'How can a forecast guide a decision?'],
    prep: ['完成第 10 或 11 章，並掌握所選案例方程。本章採用第 2 章的沖洗模型。', 'Complete Chapter 10 or 11 and review the chosen case. This chapter uses flushing from Chapter 2.'],
    lessons: [
      lesson(
        ['先定義達標，再比較耗水', 'Define success before comparing water use'],
        ['一個沖洗程序必須運行整整十分鐘。哪個恆定流量既達標又省水？', 'A flush must run for exactly ten minutes. Which constant flow meets the target with the least water?'],
        [
          ['初始濃度 2 克／升，十分鐘後須不超過 0.2 克／升。固定體積 10 升、清水入口、等量排水、完全混合且沒有褪色。', 'Start at 2 g/L and require at most 0.2 g/L after ten minutes. Use a fixed 10 L volume, fresh inlet, equal outflow, perfect mixing and no fading.'],
          ['可調流量 $0\\le q\\le3$ 升／分，每格 0.1。成本以耗水量 $W=10q$ 升表示。基準為每分鐘 2.5 升，候選為 2.4 升。', 'Choose $0\\le q\\le3$ L/min in increments of 0.1. Measure cost as water use $W=10q$ litres. Compare a 2.5 L/min baseline with a 2.4 L/min candidate.'],
        ],
        ['基準方案用 25 升，末濃度為 $2e^{-2.5}\\approx0.164$ 克／升，符合限制。候選省一升，仍要查核末濃度。', 'The baseline uses 25 L and ends at $2e^{-2.5}\\approx0.164$ g/L, within the limit. The candidate saves one litre, subject to a terminal concentration check.'],
        ['若改為達標即停，原來的耗水比較是否仍適用？', 'If flushing stops on reaching the target, does the original water comparison still apply?'],
        ['此時運行時間會隨流量改變。', 'Run time now depends on flow.'],
      ),
      lesson(
        ['從達標時間推導可行界', 'Deriving a feasibility bound from the deadline'],
        ['先用解析特例排除一定不達標的設定，再搜尋可調流量。', 'Use the exact special case to exclude infeasible settings before searching the flow grid.'],
        [
          ['當 $0<B<C_0$ 且 $V,T>0$，由 $C_0e^{-qT/V}\\le B$ 取對數，乘以負數時不等號反向，得 $q\\ge(V/T)\\ln(C_0/B)$。', 'For $0<B<C_0$ and $V,T>0$, take logs of $C_0e^{-qT/V}\\le B$. Multiplying by a negative reverses the inequality, giving $q\\ge(V/T)\\ln(C_0/B)$.'],
          ['成本隨流量遞增，故將下界向上取至首個可調刻度。若超過泵上限，問題無可行解。若混合不全，排水濃度未必等於平均值，原界便失去保證。', 'Cost rises with flow, so round the bound upward to the next available setting. If it exceeds pump capacity, no choice works. Incomplete mixing may change the outlet concentration and invalidate the guarantee.'],
        ],
        ['原條件得 $q\\ge\\ln10\\approx2.3026$，故 2.3 仍不足，最小可行刻度為 2.4 升／分。', 'The original conditions require $q\\ge\\ln10\\approx2.3026$. Thus 2.3 falls short and the smallest feasible setting is 2.4 L/min.'],
        ['時限縮短至七分鐘，原有水泵是否仍能達標？', 'Can the same pump meet a seven-minute deadline?'],
        ['先比較連續下界與最大流量。', 'Compare the continuous lower bound with maximum flow.'],
      ),
      lesson(
        ['找出令建議反轉的情境', 'Finding a scenario that reverses the decision'],
        ['若估計的缸容量偏低，省一升水的建議可能需要撤回。', 'Underestimating tank volume could overturn the recommendation to save a litre.'],
        [
          ['用 $p$ 升及 $p+0.5$ 升兩個情境。每個情境都以相同初濃度、時限和流量刻度重跑兩方案，圖中畫出末濃度與門檻。', 'Use volumes of $p$ and $p+0.5$ litres. In each scenario rerun both choices with identical starting concentration, deadline and flow grid. Plot terminal concentration against flow with the target line.'],
          ['枚舉每一格，找出各情境省水又達標的設定。若必須同時保障兩種容量，取兩個可行集合的交集再最小化耗水。', 'Search the grid for the least water use meeting each target. To protect against both volumes, minimize water use over the intersection of their feasible sets.'],
        ],
        ['體積 10.5 升時，所需流量至少 $1.05\\ln10\\approx2.418$。每分鐘 2.4 升的候選失效，2.5 升的基準仍達標。', 'At 10.5 L, the minimum flow is $1.05\\ln10\\approx2.418$. The 2.4 L/min candidate fails while the 2.5 L/min baseline still passes.'],
        ['試 $p=12.8$，找出哪種容量下即使最大流量也不足，並提出一項可修改的限制。', 'Try $p=12.8$. Which volume defeats even maximum flow? Propose one adjustable constraint.'],
        ['延長時限或提高泵容量會改變可行集合。', 'A longer deadline or greater pump capacity changes the feasible set.'],
      ),
    ],
    code: `p = 10.0
from math import exp, log
assert p > 0
rates = [i/10 for i in range(31)]
robust = set(rates)
for V in [p,p+0.5]:
    bound = V*log(10)/10
    feasible = set()
    for q in rates:
        C = 2*exp(-10*q/V)
        print('xy', q, C, 'V='+str(V))
        assert (C <= 0.2+1e-12) == (q >= bound-1e-12)
        if C <= 0.2:
            feasible.add(q)
        if q in [2.4,2.5]:
            print('V, q, L used, C, pass', V,q,10*q,C,C <= 0.2)
    print('V, first feasible', V,min(feasible,default=None))
    robust &= feasible
for q in rates:
    print('xy',q,0.2,'target')
print('best for both', min(robust,default=None))`,
  },
]
