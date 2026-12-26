// Each line is one Traditional Chinese / English pair. Raw templates preserve TeX.
function pair(line) {
  const fields = line.split(' ｜ ').map(x => x.trim())
  if (fields.length !== 2 || !fields.every(Boolean)) throw new Error(line)
  return fields
}
function lesson(strings) {
  const rows = strings.raw[0].trim().split('\n').map(pair)
  const [title, lead] = rows
  const [example, exercise, hint] = rows.slice(-3)
  if (rows.length < 7) throw new Error(title[1])
  return {title, lead, steps: rows.slice(2, -3), example, exercise, hint}
}
function chapter(title, prep, model, theory, lab, code) {
  return {title: pair(title), prep: pair(prep), lessons: [model, theory, lab], code}
}

export default [
// 0
chapter('同一缸水為何有不同讀數？ ｜ Why do readings in one tank differ?',
'平均值、長度、面積、體積和 Python 陣列。 ｜ Means, length, area, volume and Python arrays.',
lesson`
一支探頭能代表整條槽嗎？ ｜ Can one probe represent a channel?
一條長 6 m 的槽，哪裏還有高濃度染料？先畫位置軸，再問水裏共有多少染料。 ｜ Where does dye remain concentrated along a 6 m channel? Mark positions on an axis before asking how much dye remains.
同一時刻沿槽取樣，記錄位置 $x$ 和濃度 $c(x)$。假設每個橫截面已混勻，才可略去深度和橫向位置。 ｜ Record the position $x$ and concentration $c(x)$ at a common time. Dropping depth and lateral position assumes mixing across each section.
用格界 $0,1,3,6$ m 劃分水量。將每格完全混勻後的讀數記作 $c_i$。格內若有尖峰，中點讀數可能與 $c_i$ 相差很遠。 ｜ Divide the water at $0,1,3,6$ m. Let $c_i$ be the reading after mixing cell $i$ thoroughly. A narrow peak can put the midpoint reading far from $c_i$.
截面積 1 m² 時，末格有 3 m³ 水。若格平均為 2 g/m³，該格含 6 g 染料。 ｜ With a cross section of 1 m², the last cell holds 3 m³. A cell mean of 2 g/m³ gives 6 g of dye.
構造兩個中點讀數均為 2、總質量不同的末格剖面。 ｜ Construct two profiles in the last cell with midpoint reading 2 and different masses.
只改變靠近格界的一小段。 ｜ Change a short stretch near one face.
`,
lesson`
由克數推回平均濃度 ｜ Recovering a mean from grams
把整槽水倒進空桶混勻。哪一個平均值會預測桶中讀數？ ｜ Mix the entire channel in an empty bucket. Which average predicts the reading?
若混合前後體積相加且沒有損失，則 $V_i=A_i h_i$，$M=\sum_i V_i c_i$。同一質量均勻分布後，$\bar c=M/\sum_i V_i$。 ｜ For additive volumes and no losses, $V_i=A_i h_i$ and $M=\sum_i V_i c_i$. Uniform redistribution gives $\bar c=M/\sum_i V_i$.
通量 $J$ 每秒每平方米通過多少克？乘面積得流率 $AJ$，再乘秒數得轉移質量。定容格只有流入時，$\Delta c=AJ\Delta t/V$。 ｜ A flux $J$ counts grams per second per square metre. Multiply by area for rate $AJ$, then by seconds for transferred mass. For inflow alone at fixed volume, $\Delta c=AJ\Delta t/V$.
$J=0.5$ g/(m²·s) 通過 2 m²，4 秒帶入 4 g，使 8 m³ 水的濃度升高 0.5 g/m³。 ｜ A flux of $J=0.5$ g/(m²·s) through 2 m² delivers 4 g in 4 s, raising the concentration in 8 m³ by 0.5 g/m³.
同時有另一面每秒流出 0.3 g，重算濃度變化並標明單位。 ｜ Another face loses 0.3 g each second. Recompute the concentration change with units.
先將兩個流率換成 g/s。 ｜ Express both rates in g/s first.
`,
lesson`
把末格再切一次 ｜ Splitting the last cell
讓 $p$ 改變末格寬度。圖中每點代表一格的中心位置及格平均。 ｜ Vary the last width $p$. Each point shows a cell centre and its cell mean.
在相同截面積下累加格寬以定位。比較直接平均、體積加權平均與總克數。 ｜ Accumulate widths at constant cross section to locate cells. Compare the ordinary mean, volume mean and total grams.
保持末格濃度均勻，將它等分。若僅重新編號和切格便改變預測，查明權重給了甚麼。 ｜ Bisect the uniform last cell. If relabelling and partitioning alone change the prediction, identify what receives equal weight.
寬度為 1、2、3 時，濃度 8、5、2 的直接平均為 5。24 g 分布在 6 m³，混勻後為 4 g/m³。 ｜ At widths 1, 2 and 3, readings 8, 5 and 2 average to 5. The 24 g in 6 m³ give 4 g/m³ after mixing.
改為等分首格，列出切分前後兩種平均。哪項能用作質量檢查？ ｜ Bisect the first cell instead and tabulate both means before and after. Which supports a mass check?
每個子格繼承母格的濃度。 ｜ Each child inherits its parent’s concentration.
`,
`p = 3
# 末格寬度（m），p > 0 / Last width in metres, p > 0
import numpy as np
w = np.array([1., 2., p])
c = np.array([8., 5., 2.])
V = w * 1.0
mass = V @ c
print("mass g, mean, volume mean", mass, c.mean(), mass/V.sum())
for x,y in zip(w.cumsum()-w/2, c):
    print("xy", x, y)
v2, c2 = np.array([1,2,p/2,p/2]), np.array([8,5,2,2])
print("split means", c2.mean(), np.average(c2, weights=v2))
assert np.isclose(v2@c2, mass) and np.isclose(v2.sum(), V.sum())`),

// 1
chapter('把兩室水缸分成更多格 ｜ From two compartments to many cells',
'第 0 章，或共同基礎 10.5 加讀格體積。 ｜ Chapter 0, or core 10.5 with cell volumes.',
lesson`
一個面只記一次交換 ｜ One transfer per face
把等截面水槽分成等寬的格。左半染色，右半清澈，兩端封閉。 ｜ Divide a uniform channel into equal cells. Dye the left half and leave the right half clear. Seal both ends.
規定向右為正。相鄰格的交換流率為 $F_{i+1/2}=K(c_i-c_{i+1})$，其中 $K$ 的單位為體積除以時間。負值代表向左。 ｜ Take rightward transfer as positive. Across neighbours set $F_{i+1/2}=K(c_i-c_{i+1})$, with $K$ in volume per time. Negative rates point left.
每格體積 $V$ 固定，故 $V\dot c_i=F_{i-1/2}-F_{i+1/2}$。端格的外面流率設為零。 ｜ At fixed volume $V$, write $V\dot c_i=F_{i-1/2}-F_{i+1/2}$. Set the two exterior face rates to zero.
三格濃度為 6、2、3 g/m³，$K=0.5$ m³/s。中格左面流率 2，右面為 $-0.5$，淨增每秒 2.5 g。 ｜ For 6, 2, 3 g/m³ and $K=0.5$ m³/s the middle cell has rates 2 on the left and $-0.5$ on the right. It gains 2.5 g/s.
畫出四格濃度 1、4、4、0 的面流向及各格收支。 ｜ Draw face directions and cell budgets for concentrations 1, 4, 4, 0.
先把流率寫在格界上。 ｜ Write rates on the faces first.
`,
lesson`
把所有格的帳相加 ｜ Adding cell budgets
染料可以移動、注入或褪色。哪些過程能改變可測染料總量？ ｜ Dye can move, enter or fade. Which mechanisms change the total detectable amount?
同一內面在左格記作 $-F$、右格記作 $+F$，求和逐對抵消。因此 $\dot M=F_L-F_R$，其中 $M=\sum_i V_i c_i$。 ｜ Each shared face contributes $-F$ on its left and $+F$ on its right. Pairwise cancellation gives $\dot M=F_L-F_R$ with $M=\sum_i V_i c_i$.
額外注入 $s_i$ 克每秒及均勻一階褪色率 $k$ 時，右端再加 $\sum_i s_i-kM$。即使封閉，讀數也會受反應影響。 ｜ With injection $s_i$ grams per second and uniform first-order fading rate $k$, add $\sum_i s_i-kM$ to the right. Reaction changes readings even in a sealed tank.
封閉槽有 20 g，以每秒 0.1 的比例褪色，另外注入 1 g/s。當下淨變化為 $1-2=-1$ g/s。 ｜ In a sealed tank holding 20 g, fading at 0.1 per second and injection of 1 g/s give an instantaneous change of $1-2=-1$ g/s.
若只在首格褪色，總量相同的兩種分布會有相同損失率嗎？舉例。 ｜ With fading confined to cell one, must equal totals imply equal loss rates? Give an example.
保留首格質量作獨立變量。 ｜ Keep the first cell mass explicit.
`,
lesson`
用兩格和十六格看同一槽 ｜ Two and sixteen views of one tank
在單位長、單位截面槽取 $K=D/h$。調整 $p$ 代表的擴散係數，兩種切法都走到 $t=0.1$。 ｜ Take $K=D/h$ in a unit channel of unit area. Vary diffusivity $p$ and run both partitions to $t=0.1$.
每步先用舊濃度計算所有面，再一起更新。格距縮小，按 $h^2$ 縮短時間步以維持非負性。 ｜ Compute all faces from the old state before updating together. Reduce the time step with $h^2$ to preserve nonnegativity.
比較中心點剖面、最小濃度及總質量。兩格已把半槽平均，不能由此判定末端已沖淡到某值。 ｜ Compare centre profiles, minima and total mass. Two cells already average half the tank each, limiting conclusions about the far end.
左半濃度 2，右半為零。兩格法起始質量 $0.5(2+0)=1$，十六格法為 $8(2/16)=1$。 ｜ Start at 2 on the left and zero on the right. Initial mass is $0.5(2+0)=1$ for two cells and $8(2/16)=1$ for sixteen.
加上 32 格，報告右半平均與最右格的差隨格數怎樣變。 ｜ Add 32 cells and report how the gap between the right-half mean and the final cell changes.
用後半段陣列求平均。 ｜ Average the second half of the array.
`,
`p = 0.1
# 擴散係數，可試 0.02 至 0.3 / Diffusivity, try 0.02 to 0.3
import numpy as np
for n in (2,16):
    h = 1/n
    x = (np.arange(n)+0.5)*h
    c = 2.*(x < 0.5)
    steps = max(1, int(np.ceil(0.1*p/(0.4*h*h))))
    for _ in range(steps):
        F = np.r_[0., -p*np.diff(c)/h, 0.]
        c -= (0.1/steps)*np.diff(F)/h
    print("N, mass, min", n, h*c.sum(), c.min())
    assert abs(h*c.sum()-1)<1e-12 and c.min()>=-1e-12
    for a,b in zip(x,c):
        print("xy", a, b, "N"+str(n))`),

// 2
chapter('邊界究竟限制甚麼？ ｜ What does a boundary constrain?',
'第 1 章，補斜率和方向約定。 ｜ Chapter 1, slopes and sign conventions.',
lesson`
棒端接觸了甚麼？ ｜ What touches the end of the rod?
細棒側面隔熱，初溫均為 60°C。要預測冷卻，先決定兩端各自接觸甚麼。 ｜ A slender rod starts at 60°C with insulated sides. To predict cooling, identify what each end touches.
兩端若緊貼大型恆溫槽，可指定各自溫度。包上理想隔熱層則指定流出熱通量為零。 ｜ Perfect contact with large thermostats fixes the respective end temperatures. Ideal insulation sets the outward heat flux to zero.
若暴露於 20°C 的空氣，假設換熱係數固定、忽略輻射，以表面和空氣的溫差決定流率。 ｜ For exposure to air at 20°C, assume a constant transfer coefficient and neglect radiation. The surface-to-air temperature difference drives exchange.
若表面暫為 50°C，換熱係數為 3 W/(m²·K)，每平方米向外傳出 $3(50-20)=90$ W。 ｜ At a surface temperature of 50°C and coefficient 3 W/(m²·K), each square metre releases $3(50-20)=90$ W.
左端接冰水，右端包保溫棉。列出兩條理想化條件及各一項可能偏差。 ｜ Put the left end in ice water and wrap the right in insulation. Give two ideal conditions and one possible bias for each.
分別考慮接觸熱阻與漏熱。 ｜ Consider contact resistance and heat leakage.
`,
lesson`
沿外法線核對符號 ｜ Checking signs along the outward normal
同一根棒的兩端，向外方向相反。把 $x$ 軸指向右方，熱導率記作 $k>0$。 ｜ The two outward directions oppose each other. Point the $x$ axis right and write $k>0$ for conductivity.
由 $q_x=-kT_x$，外流通量 $q_n=-k\partial_n T$。左端 $\partial_n T=-T_x$，右端 $\partial_n T=T_x$。 ｜ From $q_x=-kT_x$, outward flux is $q_n=-k\partial_n T$. On the left $\partial_n T=-T_x$ and on the right $\partial_n T=T_x$.
定溫條件為 $T=T_b$，指定通量為 $q_n=g$，換熱條件為 $q_n=H(T-T_a)$。三者依次稱 Dirichlet、Neumann、Robin 條件。 ｜ Fix $T=T_b$, prescribe flux $q_n=g$, or impose exchange $q_n=H(T-T_a)$. These are Dirichlet, Neumann and Robin conditions respectively.
$T_x=4$ K/m、$k=2$ W/(m·K) 時，左端向外為 8 W/m²，右端向外為 $-8$ W/m²。 ｜ For $T_x=4$ K/m and $k=2$ W/(m·K), outward fluxes are 8 W/m² on the left and $-8$ W/m² on the right.
令兩端外流均為正，畫一個相容的初溫剖面。 ｜ Sketch a compatible initial profile with positive outward flux at both ends.
先標出兩端斜率的符號。 ｜ Mark both slope signs first.
`,
lesson`
只換右端，熱量去了哪裏？ ｜ Change only the right end and track heat
左端絕熱。採用單位截面、熱導率和體積熱容量。右端分別固定在 20、絕熱或與 20 的環境換熱。 ｜ Insulate the left end. Use unit area, conductivity and volumetric heat capacity. Hold the right at 20, insulate it or exchange heat with surroundings at 20.
均勻初溫 60 只與絕熱相容。其餘兩次視作瞬間改接，首個時間步會有突變。 ｜ The uniform initial 60 satisfies only insulation. Treat the other cases as sudden switches and expect an initial transient.
格心距端面 $h/2$，故定溫熱阻為 $h/2$。換熱時串聯 $1/p$。比較累積外流、剩餘熱量和峰值。 ｜ The centre is $h/2$ from the face, giving fixed-temperature resistance $h/2$. Add $1/p$ in series for exchange. Compare cumulative loss, remaining heat and peak temperature.
$h=0.05$、$p=4$ 時，初始換熱通量為 $40/(0.025+0.25)\approx145.45$。 ｜ At $h=0.05$ and $p=4$, initial exchange flux is $40/(0.025+0.25)\approx145.45$.
把環境降至 10，記錄哪一組的峰值與總熱量完全不變。 ｜ Lower the surroundings to 10. Record which case keeps both its peak and total heat unchanged.
比較初始熱量與末態熱量加上累積外流。 ｜ Compare initial heat with final heat plus accumulated loss.
`,
`p = 4
# 表面換熱係數，p > 0 / Surface transfer coefficient, p > 0
import numpy as np
h, dt, air = 0.05, 0.0005, 20.
for label,R in [("fixed",h/2),("sealed",np.inf),("exchange",h/2+1/p)]:
    u, lost = np.full(20,60.), 0.
    for _ in range(400):
        q = np.r_[0., -np.diff(u)/h, (u[-1]-air)/R]
        u -= dt*np.diff(q)/h
        lost += dt*q[-1]
    print(label, "lost, heat, max", lost, h*u.sum(), u.max())
    assert abs(h*u.sum()+lost-60)<1e-9 and u.min()>=air-1e-10
    for i,T in enumerate(u):
        print("xy", (i+0.5)*h, T, label)`),

// 3
chapter('為何加密網格後曲線反而爆升？ ｜ Why can refinement make a solution explode?',
'第 1、2 章，補時間差分與鄰格差。 ｜ Chapters 1–2, time increments and neighbour differences.',
lesson`
由三格算出下一步 ｜ The next step from three cells
在側面與兩端絕熱的均勻棒，讓中央一段升溫。把棒長、初始溫差和熱擴散率都取為一個單位。 ｜ Heat a central strip of a uniform rod insulated on all sides and ends. Scale length, initial temperature excess and diffusivity to one.
格距為 $h$。由左右面帶來的變化率分別為 $D(u_{i-1}-u_i)/h^2$ 和 $D(u_{i+1}-u_i)/h^2$。一個 $h$ 來自斜率，另一個來自格體積。 ｜ At spacing $h$, the two faces contribute $D(u_{i-1}-u_i)/h^2$ and $D(u_{i+1}-u_i)/h^2$. One $h$ comes from the slope and one from cell volume.
定義 $r=D\Delta t/h^2$。顯式一步把舊值加上 $r(u_{i-1}-2u_i+u_{i+1})$。所有格都讀取同一時刻的值。 ｜ Set $r=D\Delta t/h^2$. One explicit step adds $r(u_{i-1}-2u_i+u_{i+1})$ to the old value. All cells read the same time level.
三格為 0、1、0，$r=0.3$。中央變成 $1-0.6=0.4$，兩旁各分到 0.3。 ｜ With cells 0, 1, 0 and $r=0.3$, the centre becomes $1-0.6=0.4$ and each side gains 0.3.
把三格改為 1、0、1，在封閉槽手算完整一步。 ｜ Advance 1, 0, 1 one step in a sealed tank.
端格只與一個鄰格交換。 ｜ Each end exchanges with just one neighbour.
`,
lesson`
下一步仍在原範圍內嗎？ ｜ Will the next step stay in range?
要使任何初始剖面都不產生新極值，先檢查各格的更新權重。 ｜ To prevent new extrema for every starting profile, examine the update weights.
一維、等距、常數 $D>0$、無源時，內格權重為 $r,1-2r,r$。和為一且在 $0\le r\le1/2$ 時皆非負，故結果夾在舊最小和最大值之間。 ｜ In one dimension with uniform spacing, constant $D>0$ and no source, interior weights are $r,1-2r,r$. They sum to one and are nonnegative for $0\le r\le1/2$, so the old extrema bound the result.
零外流端格的權重為 $1-r,r$，同樣成立。逐步歸納得充分限制 $\Delta t\le h^2/(2D)$。換成其他端點公式須重查權重。 ｜ A zero-flux end cell uses $1-r,r$ and obeys the same bounds. Induction gives the sufficient restriction $\Delta t\le h^2/(2D)$. Recheck weights for other closures.
若 $r=0.6$，孤立的單位尖峰一步後變成 $-0.2$。總量仍可守恆。 ｜ At $r=0.6$, an isolated unit spike drops to $-0.2$ in one step. Total mass can still balance.
推導格心到固定溫度端面相距半格時，端格非負權重所需的限制。 ｜ Find the end-cell restriction for nonnegative weights with a prescribed temperature half a cell away.
外面通量的斜率分母改用 $h/2$。 ｜ Use $h/2$ in the exterior gradient.
`,
lesson`
同一時刻的三次試算 ｜ Three runs at the same final time
以粗格 $r=p$ 跑八步。細格各跑一次原步長及四分之一步長，總時間保持相同。 ｜ Take eight coarse steps at $r=p$. On the fine grid try the original and quarter steps over that same duration.
比較最小值、最大值、負值格數及總量誤差。圖顯示每步剖面絕對峰值的常用對數。 ｜ Compare minima, maxima, negative cell counts and mass errors. Plot the base-ten logarithm of the absolute peak after each step.
細格保留原步長使 $r$ 放大四倍。先判斷哪些結果可信，再比較兩個穩定解的形狀。 ｜ Retaining the step quadruples $r$. Decide which runs are credible before comparing the shapes of stable solutions.
由 $p=0.35$ 得細格兩個比值 1.4 與 0.35。前者的中央權重為 $-1.8$，後者為 $1-2(0.35)=0.30$。 ｜ At $p=0.35$ the fine ratios are 1.4 and 0.35. The centre weights are $-1.8$ and $1-2(0.35)=0.30$, respectively.
試 $p=0.12$，預測再核對三次試算的極值。 ｜ Try $p=0.12$. Predict then check the extrema of all three runs.
逐組計算 $r$，不要只看格數。 ｜ Calculate $r$ for each run using both spacings.
`,
`p = 0.35
# 粗格步長比，可試 0.1 至 0.5 / Coarse ratio, try 0.1 to 0.5
import numpy as np
for n,m,label in [(20,8,"base"),(40,8,"same"),(40,32,"quarter")]:
    x = (np.arange(n)+0.5)/n
    u = (abs(x-0.5)<0.1).astype(float)
    dt = (8*p/20**2)/m
    r = dt*n*n
    for k in range(m):
        u += r*np.diff(np.r_[0.,np.diff(u),0.])
        print("xy", (k+1)*dt, np.log10(abs(u).max()), label)
    print(label, "r min max negatives mass-error", r,u.min(),u.max(),
          int((u<0).sum()),abs(u.mean()-0.2))
    if r<=0.5:
        assert u.min()>=-1e-12 and u.max()<=1+1e-12 and abs(u.mean()-0.2)<1e-12`),

// 4
chapter('從分格守恆到熱方程 ｜ From cell balances to the heat equation',
'第 1–3 章，補偏導數、二階展開和定積分。 ｜ Chapters 1–3, partial derivatives, second-order expansions and definite integrals.',
lesson`
傳熱與儲熱 ｜ Conducting and storing heat
一根長 1 m 的細棒由兩種材料各佔一半，側面絕熱，接合處完美接觸。用 $T(x,t)$ 表示截面溫度。 ｜ Two materials each occupy half of a 1 m slender rod. Insulate the sides and assume perfect contact. Let $T(x,t)$ denote section temperature.
熱導率 $k$ 以 W/(m·K) 量度，決定同一溫度梯度下通過多少熱。體積熱容量 $C$ 以 J/(m³·K) 量度，決定升溫需要多少能量。 ｜ Conductivity $k$ in W/(m·K) sets heat flow for a given gradient. Volumetric heat capacity $C$ in J/(m³·K) sets energy required for warming.
固定截面 $A$、時間不變的 $C$ 下，小段升溫儲能 $CA\Delta x\Delta T$。均勻材料的熱擴散率為 $D=k/C$，單位 m²/s。 ｜ At fixed area $A$ and time-independent $C$, a uniform element gains $CA\Delta x\Delta T$. In uniform material diffusivity is $D=k/C$ in m²/s.
若 $k=4$、$C=2\times10^6$，用上述單位得 $D=2\times10^{-6}$ m²/s。 ｜ With $k=4$ and $C=2\times10^6$ in these units, $D=2\times10^{-6}$ m²/s.
將 $k$ 和 $C$ 同時加倍，預測固定梯度下的熱流與擴散率。 ｜ Double both $k$ and $C$. Predict flux at fixed gradient and the diffusivity.
分開比較乘積與比值。 ｜ Compare the flux product and the ratio separately.
`,
lesson`
先寫通量再取極限 ｜ Write the flux before taking limits
令 $q$ 向右為正，$s$ 為每單位體積的發熱功率。 ｜ Take $q$ positive to the right and $s$ as heat generation per unit volume.
除去截面積後，$\int_a^b CT_t\,dx=q(a)-q(b)+\int_a^b s\,dx$。對任意光滑小段除以段長再取極限，得 $CT_t=-q_x+s$。 ｜ Cancel area to get $\int_a^b CT_t\,dx=q(a)-q(b)+\int_a^b s\,dx$. Divide by length and shrink a smooth segment to obtain $CT_t=-q_x+s$.
代入 Fourier 定律 $q=-kT_x$，得 $CT_t=(kT_x)_x+s$。光滑變係數還有 $k_xT_x$ 一項。跨越跳變處對小段積分，無集中熱源或儲熱時兩側通量必相等。 ｜ Fourier’s law $q=-kT_x$ gives $CT_t=(kT_x)_x+s$. A smooth variable coefficient contributes $k_xT_x$. Integrate across a jump to see that both fluxes agree without concentrated generation or storage.
$k$ 從 1 變成 4，左斜率為 $-8$，則右斜率為 $-2$ 才保持通量 8。 ｜ When $k$ rises from 1 to 4, a left slope of $-8$ requires a right slope of $-2$ to keep flux 8.
兩段各長 0.5 m，端溫 100 與 0，無源穩態。推導界面溫度。 ｜ For lengths 0.5 m and end temperatures 100 and 0, derive the source-free steady interface temperature.
每段溫降為 $qL_i/k_i$。 ｜ Each drop equals $qL_i/k_i$.
`,
lesson`
接合點兩側的斜率 ｜ Slopes across a joint
無源穩態時串聯兩段熱阻。用格心溫度回推界面值，並記錄最近格心直接當界面時的偏差。 ｜ Add thermal resistances in a source-free steady rod. Extrapolate centre values to the joint and measure the bias of taking the nearest centre directly.
將每格熱阻 $h/k_i$ 累加，以端溫差除以總熱阻得通量。跨界面的兩個半格各用自己的熱導率。 ｜ Sum cell resistances $h/k_i$ and divide the end temperature drop by total resistance. Use each material’s own conductivity for its half-cell.
位置取樣誤差隨 $h$ 下降。若把毫米數值當米，總熱阻會放大千倍，單靠加密網格無法修正。 ｜ Sampling error falls with $h$. Entering millimetres as metres multiplies resistance by a thousand and persists under refinement.
取 $p=4$，總熱阻為 0.625，通量 160，界面溫度 $100-0.5(160)=20$。 ｜ For $p=4$, resistance is 0.625, flux is 160 and the joint temperature is $100-0.5(160)=20$.
交換兩種材料的位置，再比較通量與界面溫度。哪些數值相同？ ｜ Reverse the materials and compare flux and interface temperature. Which numbers agree?
先比較總熱阻，再比較左段熱阻。 ｜ Compare total resistance, then left resistance.
`,
`p = 4
# 右半熱導率，單位 W/(m K)，p > 0 / Right conductivity in W/(m K), p > 0
import numpy as np
for n in (8,16,32):
    h, j = 1/n, n//2
    x = (np.arange(n)+0.5)*h
    R = h/np.where(x<0.5,1.,p)
    q = 100/R.sum()
    u = 100-q*(R.cumsum()-R/2)
    left = u[j-1]-q*h/2
    right = u[j]+q*h/(2*p)
    face = (u[j-1]-u[j])/((R[j-1]+R[j])/2)
    assert np.allclose([left,face],[right,100/(0.5+0.5/p)])
    print("N, T-, T+, q, sample bias",n,left,right,face,u[j-1]-left)
    for a,b in zip(x,u):
        print("xy",a,b,"N"+str(n))`),

// 5
chapter('如何得到可以核對的解析解？ ｜ Finding a solution for verification',
'第 4 章，補正交積分、三角函數和二階常係數方程。 ｜ Chapter 4, orthogonality integrals, trigonometry and constant-coefficient second-order equations.',
lesson`
追蹤一個溫度波峰 ｜ Tracking a temperature crest
將均勻棒兩端維持在零參考溫度。初始超溫為 $f(x)=\sin(\pi x/L)$，無內部熱源。 ｜ Hold both ends of a uniform rod at the reference temperature zero. Start with excess $f(x)=\sin(\pi x/L)$ and no internal heat generation.
對空間微分兩次得 $f''=-(\pi/L)^2f$。代入 $u_t=Du_{xx}$，形狀保持不變，只須追蹤振幅。 ｜ Two spatial derivatives give $f''=-(\pi/L)^2f$. Substitution into $u_t=Du_{xx}$ preserves the shape and leaves just the amplitude to track.
每個整數正弦模態都滿足零端值。由微分和齊次邊界的線性性，可把幾個解相加以表示複雜初溫。 ｜ Each positive integer sine mode vanishes at the ends. Linearity of differentiation and homogeneous boundaries lets us add solutions for richer initial data.
$L=D=1$ 時，第一模態半衰期為 $\log(2)/\pi^2$，第二模態只需四分之一的時間。 ｜ For $L=D=1$, the first half-life is $\log(2)/\pi^2$. The second mode takes one quarter as long.
初溫含第一及第三模態各一單位。寫出中點溫度隨時間的變化。 ｜ Start with one unit each of modes one and three. Write the midpoint temperature over time.
先比較兩個正弦在中點的符號。 ｜ Check the signs of both sines at the midpoint.
`,
lesson`
從端點條件選出頻率 ｜ Selecting frequencies at the ends
嘗試非零乘積解 $u=X(x)A(t)$。空間形狀和時間衰減如何配對？ ｜ Try a nonzero product $u=X(x)A(t)$. Which decay belongs to each spatial shape?
分離後 $A'/(DA)=X''/X=-\lambda$。兩側只依賴各自變量，故為常數。零端值使 $\lambda\le0$ 的線性或指數型解只能為零。 ｜ Separation gives $A'/(DA)=X''/X=-\lambda$. Independent variables force a constant. At $\lambda\le0$ the linear or exponential solutions with zero ends are trivial.
正值時 $X(0)=0$ 消去餘弦，$X(L)=0$ 給 $\lambda_m=(m\pi/L)^2$，$m=1,2,\ldots$。振幅為 $b_m e^{-D\lambda_m t}$。 ｜ For positive values $X(0)=0$ removes the cosine and $X(L)=0$ gives $\lambda_m=(m\pi/L)^2$, $m=1,2,\ldots$. The amplitude is $b_m e^{-D\lambda_m t}$.
寫 $S_m=\sin(m\pi x/L)$。積化和差把 $2S_mS_n$ 化成差頻與和頻餘弦之差。積分時只有 $m=n$ 的常數項留下，故 $\int_0^L S_mS_n\,dx=(L/2)\delta_{mn}$。 ｜ Write $S_m=\sin(m\pi x/L)$. Product-to-sum expresses $2S_mS_n$ as the difference of cosines at difference and sum frequencies. Only the constant at $m=n$ survives integration, giving $\int_0^L S_mS_n\,dx=(L/2)\delta_{mn}$.
投影 $b_m=(2/L)\int_0^L fS_m\,dx$。若 $f=3S_1-S_2$，正交性給 $b_2=-1$。 ｜ Project with $b_m=(2/L)\int_0^L fS_m\,dx$. For $f=3S_1-S_2$, orthogonality gives $b_2=-1$.
由積化和差直接核對 $S_2$ 與 $S_5$ 的內積，以及 $S_2$ 的平方積分。 ｜ Use product-to-sum directly for the inner product of $S_2$ and $S_5$ and the integral of $S_2^2$.
非零整數頻率的餘弦在此區間積分為零。 ｜ Every nonzero integer cosine frequency integrates to zero here.
`,
lesson`
截斷與離散的兩種誤差 ｜ Truncation and discretization errors
在單位棒取 $D=1$、$t=0.01$。先驗證第一模態，再用八個係數 $b_m=1/m$ 的有限和作精確基準。 ｜ Use $D=1$ and $t=0.01$ on the unit rod. Verify the first mode, then take a finite sum of eight modes with $b_m=1/m$ as the exact benchmark.
固定稠密取樣點，改變保留模態數 $p$，計算截斷的最大絕對誤差。 ｜ On fixed dense sample points, change the retained mode count $p$ and compute maximum absolute truncation error.
差分一律使用全部八個模態作初值，縮小格距並按平方縮步。圖示各網格對完整解的逐點誤差，時間與空間誤差仍然混合。 ｜ Always initialize differences with all eight modes and shrink the time step quadratically with spacing. The plot shows pointwise error against the full solution, combining space and time errors.
在 $t=0.01$ 第一模態振幅約 0.906，第四模態只剩 $e^{-0.16\pi^2}/4\approx0.052$。 ｜ At $t=0.01$ the first amplitude is about 0.906. Mode four retains $e^{-0.16\pi^2}/4\approx0.052$.
改用 $t=0.0025$，觀察同一截斷數是否仍足夠達到 0.01 的誤差要求。 ｜ Switch to $t=0.0025$. Does the same cutoff still meet an error tolerance of 0.01?
比較被捨去的首個模態的衰減。 ｜ Compare decay in the first omitted mode.
`,
`p = 3
# 保留模態數，取 1 至 8 的整數 / Retained modes, integer 1 to 8
import numpy as np
T = 0.01
def exact(x,t,m):
    return sum(np.sin(j*np.pi*x)*np.exp(-(j*np.pi)**2*t)/j
               for j in range(1,m+1))
z = np.linspace(0,1,501)
print("series error",abs(exact(z,T,int(p))-exact(z,T,8)).max())
for m in (1,8):
    previous = np.inf
    for n in (20,40,80):
        x = np.linspace(0,1,n+1)
        steps = int(np.ceil(T*n*n/0.25))
        u = exact(x,0,m)
        u[[0,-1]] = 0
        for _ in range(steps):
            u[1:-1] += T*n*n/steps*np.diff(u,2)
        e = abs(u-exact(x,T,m))
        print("modes, N, error",m,n,e.max())
        assert e.max()<previous
        previous = e.max()
        if m==8:
            for a,b in zip(x,e):
                print("xy",a,b,"N"+str(n))`),

// 6
chapter('移動與擴散如何分辨？ ｜ Distinguishing transport from spreading',
'第 3、4 章，補平移函數、流向與特徵線。 ｜ Chapters 3–4, translations, flow direction and characteristics.',
lesson`
脈衝往哪裏走？ ｜ Where does a pulse go?
在直槽放入一小團染料，假設截面已混勻。分別追蹤染料峰的位置和寬度。 ｜ Release a compact dye pulse into a straight channel with mixed cross sections. Track its position and width separately.
常速 $v$ 及常擴散率 $D$ 給通量 $J=vc-Dc_x$。代入收支得 $c_t+vc_x=Dc_{xx}$。純平流只搬動，純擴散使孤立峰展寬。 ｜ Constant velocity $v$ and diffusivity $D$ give flux $J=vc-Dc_x$. Balance yields $c_t+vc_x=Dc_{xx}$. Advection translates an isolated pulse and diffusion broadens it.
純平流只在上游指定入流，$v<0$ 時入口在右。若 $D>0$，有限槽還須處理另一端，例如指定出口擴散通量為零。 ｜ Prescribe pure advection data only upstream, on the right if $v<0$. For $D>0$ a finite channel needs another condition, such as zero diffusive flux at the outlet.
峰在 2 m，$v=0.3$ m/s，無擴散且尚未到出口。5 秒後峰在 3.5 m。 ｜ A peak at 2 m moving at $v=0.3$ m/s without diffusion reaches 3.5 m after 5 s, before the outlet.
改為負流速，畫出峰到達左端前的位置線及入流邊界。 ｜ Reverse the flow. Sketch the peak path before it reaches the left end and label the inflow.
位置圖上斜率的符號就是流向。 ｜ The slope sign on a position-time plot gives direction.
`,
lesson`
沿特徵線倒推一步 ｜ Tracing one characteristic back
若 $D=0$，沿 $x=x_0+vt$ 觀察染料。鏈式法則給 $dc/dt=c_t+vc_x=0$。 ｜ With $D=0$, follow the dye along $x=x_0+vt$. The chain rule gives $dc/dt=c_t+vc_x=0$.
在無界或週期域，$c(x,t)=f(x-vt)$。若倒推時先遇入流端，應讀取該時刻的邊界資料。 ｜ On an infinite or periodic domain, $c(x,t)=f(x-vt)$. If tracing back hits inflow first, read the boundary data at that time.
當 $v>0$，在 $x_i-v\Delta t$ 用左鄰與本點線性插值。設 $\nu=v\Delta t/h$，結果為 $(1-\nu)c_i+\nu c_{i-1}$。 ｜ For $v>0$, linearly interpolate at $x_i-v\Delta t$ between the left neighbour and current node. With $\nu=v\Delta t/h$, the result is $(1-\nu)c_i+\nu c_{i-1}$.
若 $\nu>1$，訊息一步跨過一格，該迎風格式的依賴範圍不足。負速改取右鄰，兩者的 CFL 限制為 $|v|\Delta t/h\le1$。 ｜ At $\nu>1$ information travels farther than the stencil reaches. For negative velocity take the right neighbour. The CFL bound for both is $|v|\Delta t/h\le1$.
$\nu=0.4$，上游濃度 10、本點 2 時，更新後為 $0.6(2)+0.4(10)=5.2$。 ｜ With $\nu=0.4$, upstream 10 and local 2 give $0.6(2)+0.4(10)=5.2$.
加入顯式中心擴散後，推出三個權重保持非負的條件。 ｜ Add explicit centred diffusion. Derive a condition keeping all three weights nonnegative.
中心權重還要扣除兩份 $D\Delta t/h^2$。 ｜ Subtract two copies of $D\Delta t/h^2$ from the centre weight.
`,
lesson`
分離數值與物理展寬 ｜ Separating numerical and physical spreading
將單位槽首尾相接。以速度 1 平移週期脈衝到 $t=0.2$，比較精確平移、迎風法和再加擴散率 $p$ 的結果。 ｜ Join the ends of a unit channel. At speed 1 and $t=0.2$ compare exact translation, upwind transport and upwind transport with diffusivity $p$.
用第一複數矩 $z=\sum_j c_j e^{2\pi i x_j}/\sum_j c_j$。相角給週期位置，模長愈小代表這個單峰愈分散。 ｜ Use the first circular moment $z=\sum_j c_j e^{2\pi i x_j}/\sum_j c_j$. Phase tracks position and a smaller magnitude indicates a broader single pulse.
純迎風相對平移的展寬來自數值方法。物理擴散使第一模態再按 $e^{-4\pi^2pt}$ 衰減，與實測比率比較。 ｜ Broadening under pure upwinding is numerical. Physical diffusion attenuates the first mode by $e^{-4\pi^2pt}$. Compare this with the measured ratio.
起點 0.25，理論中心為 0.45。若數值中心為 0.448，相位位置偏差為 $-0.002$。 ｜ Starting at 0.25 gives a target of 0.45. A computed centre of 0.448 would imply a phase displacement of $-0.002$.
將格數加倍、步數增至四倍，重新比較純迎風的峰值損失。 ｜ Double the grid count and quadruple the step count. Compare the pure upwind peak loss again.
固定終點時間並重算兩個步長比。 ｜ Keep the final time fixed and recompute both step ratios.
`,
`p = 0.002
# 物理擴散率，範圍 0 至 0.005 / Physical diffusivity, 0 to 0.005
import numpy as np
n, steps, T = 80, 40, 0.2
x = np.arange(n)/n
nu, r = T*n/steps, p*T*n*n/steps
assert r>=0 and nu+2*r<=1
def pulse(x):
    return (0.5+0.5*np.cos(2*np.pi*(x-0.25)))**8
def moment(u):
    return (u@np.exp(2j*np.pi*x))/u.sum()
ref = pulse(x-T)
for label,d in [("exact",None),("upwind",0.),("both",r)]:
    u = ref.copy() if d is None else pulse(x)
    if d is not None:
        for _ in range(steps):
            L,R = np.roll(u,1),np.roll(u,-1)
            u += nu*(L-u)+d*(L-2*u+R)
    ratio = moment(u)/moment(ref)
    print(label,"shift error, moment ratio, peak",np.angle(ratio)/(2*np.pi),abs(ratio),u.max())
    if label=="upwind":
        base = abs(ratio)
    assert np.isclose(u.sum(),ref.sum()) and u.min()>=-1e-12
    for a,b in zip(x,u):
        print("xy",a,b,label)
print("added attenuation, theory",abs(ratio)/base,np.exp(-4*np.pi**2*p*T))`),

// 7
chapter('振動的訊號傳得多快？ ｜ How fast does a vibration travel?',
'第 4、5 章，補二階時間導數和初速度。 ｜ Chapters 4–5, second time derivatives and initial velocity.',
lesson`
放開拉起的弦 ｜ Releasing a plucked string
將輕弦兩端固定，維持張力 $F$、線密度 $\rho$，忽略阻力。小斜率時，張力的垂直分量約為 $Fu_x$。 ｜ Fix both ends of a light string under tension $F$ with linear density $\rho$. Neglect drag. For small slopes the transverse tension component is approximately $Fu_x$.
長度 $\Delta x$ 的弦段質量為 $\rho\Delta x$。兩端垂直分量相減再除以質量，取極限得 $u_{tt}=c^2u_{xx}$，其中 $c=\sqrt{F/\rho}$。 ｜ A segment has mass $\rho\Delta x$. Subtract end components, divide by mass and take the limit to obtain $u_{tt}=c^2u_{xx}$ with $c=\sqrt{F/\rho}$.
初位移設定形狀，初速度決定起始運動。相同形狀可靜止釋放，也可在向上運動時通過。 ｜ Initial displacement specifies shape and initial velocity specifies motion. The same shape can be released from rest or crossed while moving upward.
$F=16$ N、$\rho=0.04$ kg/m 時，$c=20$ m/s。訊號走 0.6 m 需 0.03 s。 ｜ For $F=16$ N and $\rho=0.04$ kg/m, $c=20$ m/s. A signal covers 0.6 m in 0.03 s.
若到達時間要減半而線密度不變，張力要怎樣改？ ｜ How must tension change to halve arrival time at fixed density?
先由路程求所需速度比。 ｜ Infer the required speed ratio from the distance.
`,
lesson`
兩層歷史與依賴域 ｜ Two time levels and the domain of dependence
把二階時間、空間導數都換成中心差分。記 $\delta^2u_j=u_{j-1}-2u_j+u_{j+1}$，$\nu=c\Delta t/h$。 ｜ Centre both second derivatives. Write $\delta^2u_j=u_{j-1}-2u_j+u_{j+1}$ and $\nu=c\Delta t/h$.
整理得 $u^{n+1}=2u^n-u^{n-1}+\nu^2\delta^2u^n$。由 Taylor 展開，第一步為 $u^0+\Delta t\,v^0+(\nu^2/2)\delta^2u^0$。 ｜ Rearranging gives $u^{n+1}=2u^n-u^{n-1}+\nu^2\delta^2u^n$. Taylor expansion starts with $u^0+\Delta t\,v^0+(\nu^2/2)\delta^2u^0$.
一步最多傳一格，要覆蓋真實依賴域須有 $\nu\le1$。代入模態 $g^n e^{ij\theta}$ 得 $g+g^{-1}=2-4\nu^2\sin^2(\theta/2)$。 ｜ A step travels at most one cell, so covering the physical domain requires $\nu\le1$. A mode $g^n e^{ij\theta}$ gives $g+g^{-1}=2-4\nu^2\sin^2(\theta/2)$.
右側在 $(-2,2)$ 時，兩根互為共軛且乘積為一。固定零端點的正弦模態有 $0<\theta<\pi$，故 $0<\nu\le1$ 時各模態有界。超過一時，夠細網格的高頻可增長。 ｜ Inside $(-2,2)$ the roots are conjugates of product one. Fixed zero ends admit sine modes with $0<\theta<\pi$, so each is bounded for $0<\nu\le1$. Above one, high frequencies can grow on fine enough grids.
$\nu=1.1$、$\theta$ 接近 $\pi$ 時，右側接近 $-2.84$，其中一根的模大於一。 ｜ For $\nu=1.1$ and $\theta$ near $\pi$, the right side approaches $-2.84$. One root exceeds one in magnitude.
推導固定端第 $m$ 模態的 $\theta$，解釋為何有限網格沒有 $\pi$ 模態。 ｜ Derive $\theta$ for mode $m$ with fixed ends. Why is the $\pi$ mode absent?
在 $j=0,N$ 令 $\sin(j\theta)=0$，排除全零向量。 ｜ Impose $\sin(j\theta)=0$ at $j=0,N$ and exclude the zero vector.
`,
lesson`
聽見反相的回波 ｜ Detecting an inverted reflection
單位弦取 $c=1$，在 0.4 靜止釋放半寬 0.05 的三角脈衝。在 0.7 讀取第一次正峰和右端反射的負峰。 ｜ On a unit string with $c=1$, release a triangular pulse at 0.4 with half-width 0.05 from rest. At 0.7 record the first positive peak and the negative reflection from the right.
固定端位移為零，入射與反射在端點抵消，故脈衝反相。比較指定時間窗內的峰時，另記到達窗外的大振幅。 ｜ Incident and reflected waves cancel at the fixed end, inverting the pulse. Compare peak times in prescribed windows and check for large amplitudes across the run.
半步離散能量取速度平方和加相鄰兩層斜率內積，再乘 $h/2$。超出穩定範圍時它可能失去正定性，須同時看振幅。 ｜ Use half-step energy from squared velocities plus the slope inner product across adjacent levels, scaled by $h/2$. Beyond the stability range it may lose positivity, so track amplitude too.
直達峰走 $0.7-0.4=0.3$，反射峰走 $0.6+0.3=0.9$。兩者都比前緣晚 0.05。 ｜ The direct peak travels $0.7-0.4=0.3$ and the reflection $0.6+0.3=0.9$. Both trail their leading edges by 0.05.
將感測點移到 0.8，重設兩個搜尋窗，核對反射符號。 ｜ Move the sensor to 0.8, reset both windows and check the reflection sign.
把反射路徑拆為來回兩段。 ｜ Split the reflected path at the boundary.
`,
`p = 0.9
# 另試的波速步長比，可試 0.7 至 1.05 / Extra Courant number, try 0.7 to 1.05
import numpy as np
n = 80
h = 1/n
for nu,name in [(p,"trial"),(1.,"limit"),(1.02,"above")]:
    dt = nu*h
    a = np.maximum(1-abs(np.arange(n+1)*h-0.4)/0.05,0.)
    b = a.copy()
    b[1:-1] += 0.5*nu**2*np.diff(a,2)
    def energy(a,b):
        return h/2*(np.sum(((b-a)/dt)**2)+np.diff(a)@np.diff(b)/h**2)
    E = energy(a,b)
    read,peak = [],1.
    for k in range(1,int(1/dt)+1):
        read.append((k*dt,b[56]))
        peak = max(peak,abs(b).max())
        if nu<=1:
            print("xy",k*dt,b[56],name)
        d = 2*b-a
        d[1:-1] += nu**2*np.diff(b,2)
        a,b = b,d
    drift = abs(energy(a,b)-E)
    print(name,"peak, energy drift",peak,drift)
    if nu<=1:
        assert drift < 1e-8
        for t0,sign in [(0.3,1),(0.9,-1)]:
            t,y = max((v for v in read if abs(v[0]-t0)<0.08),key=lambda v:sign*v[1])
            print("time, signal", t,y)`),

// 8
chapter('哪個位置最熱？ ｜ Where is the hottest point?',
'第 4 章，補線性方程組、二維索引與殘差。 ｜ Chapter 4, linear systems, two-dimensional indices and residuals.',
lesson`
薄板上的穩態熱源 ｜ Steady heat sources in a plate
均勻薄板的上下表面隔熱，邊緣由恆溫裝置控制。等待溫度不再改變，求板內最高溫及位置。 ｜ Insulate the broad faces of a uniform plate and control its rim with thermostats. Once temperatures settle, find the maximum and its location.
忽略厚度方向變化，取熱導率為一。若無熱源，穩態收支為 Laplace 方程 $\Delta u=u_{xx}+u_{yy}=0$。 ｜ Neglect through-thickness variation and take unit conductivity. Without generation, steady balance gives Laplace’s equation $\Delta u=u_{xx}+u_{yy}=0$.
若內部每單位體積發熱 $f$，改用 Poisson 方程 $-\Delta u=f$。指定四邊的溫度，並讓角點資料相容。 ｜ With generation $f$ per unit volume, use Poisson’s equation $-\Delta u=f$. Specify all four edges consistently at corners.
在單位正方形上 $u=2+x-y$ 無源，最大值 3 在 $(1,0)$。若 $u=2-x^2-y^2$，則 $f=4$。 ｜ On the unit square $u=2+x-y$ has no source and peaks at 3 at $(1,0)$. For $u=2-x^2-y^2$, $f=4$.
構造一個最高溫嚴格位於中央的二次函數，寫出來源與四邊資料。 ｜ Construct a quadratic peaking strictly at the centre. Specify its source and all edge values.
用至中心的距離平方。 ｜ Use squared distance to the centre.
`,
lesson`
由四個鄰點證明唯一性 ｜ Proving uniqueness with four neighbours
在兩方向均用格距 $h$，分別展開左右和上下鄰點。對四次連續可微的解，奇次項相消。 ｜ Use spacing $h$ in both directions and expand opposite neighbours. Odd terms cancel for a solution with four continuous derivatives.
兩對二階差分相加，五點近似誤差為 $O(h^2)$。離散方程為 $4u_{ij}=\sum_{\rm nbr}u+h^2 f_{ij}$，求和只含四個面鄰點。 ｜ Adding second differences gives a five-point approximation with $O(h^2)$ truncation error. The discrete equation is $4u_{ij}=\sum_{\rm nbr}u+h^2 f_{ij}$, summing the four face neighbours.
無源時內點是鄰點平均。若在內點取全域最大值，四鄰必同樣大。沿相鄰路徑傳至指定邊界，故最大值在邊界也取到。假設每個內點都有這樣的路徑。 ｜ With zero source each interior value averages its neighbours. At an interior global maximum all four neighbours must tie. Follow a path to the prescribed boundary, where the same maximum must occur. Assume every interior node has such a path.
兩解相減後為無源、零邊界。對差和負差各用一次最大值原理，得差處處為零。 ｜ Subtract two solutions to obtain zero source and boundary. Apply the maximum principle to the difference and its negative, forcing zero throughout.
四鄰為 1、3、4、8，無源中央為 4。若 $h=0.5,f=8$，則中央為 4.5。 ｜ For neighbours 1, 3, 4, 8 the source-free centre is 4. At $h=0.5,f=8$ it is 4.5.
若全邊界僅指定法向導數，為何上述唯一性論證失效？ ｜ Why does the uniqueness argument fail when only normal derivatives are given?
把每個節點加同一個常數。 ｜ Add one constant to every node.
`,
lesson`
由答案製造測試題 ｜ Manufacturing a verification problem
指定 $u=\sin(\pi x)\sin(\pi y)+px$，四邊取 $px$。由微分得到 $f=2\pi^2\sin(\pi x)\sin(\pi y)$。 ｜ Prescribe $u=\sin(\pi x)\sin(\pi y)+px$ and use $px$ on the edges. Differentiation gives $f=2\pi^2\sin(\pi x)\sin(\pi y)$.
用 Jacobi 法同時更新內點。先量 $f+\Delta_h u_h$ 的最大絕對值，再比較節點解誤差。殘差小只表示離散方程接近滿足。 ｜ Update all interior points together by Jacobi iteration. Measure the largest absolute $f+\Delta_h u_h$, then compare nodal errors. A small residual indicates the discrete equations are nearly satisfied.
當 $0<p<\pi$，熱點在 $y=1/2$，$x=\arccos(-p/\pi)/\pi$。以格點最大值估位置會有取樣誤差。圖顯示最細格的溫度。 ｜ For $0<p<\pi$, the peak has $y=1/2$ and $x=\arccos(-p/\pi)/\pi$. A nodal maximum incurs sampling error. The map shows temperatures on the finest grid.
$p=0.25$ 時真實橫座標約 0.525。八等分的最近節點在 0.5，即使節點值完全精確也會偏離。 ｜ With $p=0.25$, the true horizontal coordinate is about 0.525. The nearest eighth is 0.5, even with exact nodal values.
把迭代次數固定為 50，再看哪個格數下求解誤差最值得擔心。 ｜ Stop after 50 iterations. Which grid now has the most concerning solver error?
另記錄第 50 步的殘差，保留原來的收斂測試。 ｜ Log the step-50 residual separately while retaining the convergence check.
`,
`p = 0.25
# 邊緣斜率，0 < p < 3 / Edge slope, 0 < p < 3
import numpy as np
for n in (8,16,32):
    z = np.linspace(0,1,n+1)
    X,Y = np.meshgrid(z,z)
    S = np.sin(np.pi*X)*np.sin(np.pi*Y)
    u = p*X
    f = 2*np.pi**2*S[1:-1,1:-1]
    for k in range(8000):
        a = u[1:-1,1:-1]
        r = f+n*n*(u[2:,1:-1]+u[:-2,1:-1]+u[1:-1,2:]+u[1:-1,:-2]-4*a)
        if abs(r).max()<1e-8:
            break
        a += r/(4*n*n)
    j,i = np.unravel_index(u.argmax(),u.shape)
    err = abs(u-(S+p*X)).max()
    print("N, residual, error, peak x y",n,abs(r).max(),err,z[i],z[j])
    assert abs(r).max()<1e-8 and err<2/n**2
print("exact peak", np.arccos(-p/np.pi)/np.pi,0.5)
for j,row in enumerate(u):
    for i,t in enumerate(row):
        print("grid",i,j,round(float(t),7))`),

// 9
chapter('穩定、準確和收斂有何關係？ ｜ Stability, accuracy and convergence',
'第 3–5 章，補三對角方程組、矩陣範數和複指數。 ｜ Chapters 3–5, tridiagonal systems, matrix norms and complex exponentials.',
lesson`
同一時刻比較三種算法 ｜ Three schemes at one observation time
單位圓環初溫為 $\cos(2\pi x)$，取 $D=0.1$，觀測 $T=0.1$ 的振幅。每次指定步數 $M$，令 $\Delta t=T/M$。 ｜ Start a unit ring at $\cos(2\pi x)$ with $D=0.1$. Observe amplitude at $T=0.1$. For each step count $M$, use $\Delta t=T/M$.
記 $L_h$ 為乘上 $D$ 的中心二階差分算子。以權重 $\theta$ 混合新舊變化率，將 $\Delta u/\Delta t$ 設為 $(1-\theta)L_hu^n+\theta L_hu^{n+1}$。 ｜ Let $L_h$ be the centred second difference scaled by $D$. Set $\Delta u/\Delta t$ to the weighted rate $(1-\theta)L_hu^n+\theta L_hu^{n+1}$.
$\theta=0,1,1/2$ 依次是顯式 Euler、後向 Euler 和 Crank–Nicolson。後兩者須解聯立方程。週期首尾相連，矩陣角落也有非零項。 ｜ Values $\theta=0,1,1/2$ give forward Euler, backward Euler and Crank–Nicolson. The latter two require a system solve. Periodic coupling puts entries in the matrix corners.
對 $a'=-2a$，$a(0)=1$，一步 0.1 後三法分別給 $0.8$、$1/1.2$、$0.9/1.1$。 ｜ For $a'=-2a$ with $a(0)=1$, one step of 0.1 gives $0.8$, $1/1.2$ and $0.9/1.1$ respectively.
把三個一步結果與 $e^{-0.2}$ 比較，辨認衰減過快和過慢。 ｜ Compare all three with $e^{-0.2}$. Which decay too fast or too slowly?
比較帶正負號的振幅差。 ｜ Compare signed amplitude errors.
`,
lesson`
從模態衰減到全域誤差 ｜ From modal damping to global error
等距週期網格、常係數下，把 $e^{ij\xi}$ 代入 $\Delta t L_h$，得到特徵值 $-z$，其中 $z=4D\Delta t\sin^2(\xi/2)/h^2$。 ｜ On a uniform periodic grid with constant coefficients, substituting $e^{ij\xi}$ into $\Delta t L_h$ gives eigenvalue $-z$ with $z=4D\Delta t\sin^2(\xi/2)/h^2$.
移項得放大因子 $G=[1-(1-\theta)z]/(1+\theta z)$。要求 $|G|\le1$，顯式需 $z\le2$，另兩法對任意 $z\ge0$ 成立。週期 Fourier 基底正交，故此界也控制離散二範數。 ｜ Rearrangement gives $G=[1-(1-\theta)z]/(1+\theta z)$. Forward Euler needs $z\le2$ for $|G|\le1$. The other two satisfy this for all $z\ge0$. Orthogonal Fourier modes transfer this bound to the discrete two-norm.
推廣時把邊界消元併入線性更新 $B$，把邊界缺陷也計入每步殘差。若誤差滿足 $e^{n+1}=Be^n+\Delta t\,\tau^n$，且 $n\Delta t\le T$ 時 $\|B^n\|\le C_T$ 與網格無關，便可展開遞推。 ｜ More generally include boundary elimination in the linear update $B$ and boundary defects in each residual. Suppose $e^{n+1}=Be^n+\Delta t\,\tau^n$ with $\|B^n\|\le C_T$ uniformly across grids for $n\Delta t\le T$. Iterate the recurrence.
三角不等式給 $\|e^n\|\le C_T(\|e^0\|+T\max_j\|\tau^j\|)$。初誤差和一致性殘差趨零便收斂。遇到新邊界，要另證上述穩定界。 ｜ The triangle inequality gives $\|e^n\|\le C_T(\|e^0\|+T\max_j\|\tau^j\|)$. Vanishing initial error and consistency residual imply convergence. A new boundary needs its own stability estimate.
$z=6$ 時，後向 Euler 的 $G=1/7$，Crank–Nicolson 的 $G=-1/2$。兩者都衰減，後者每步反號。 ｜ At $z=6$ backward Euler gives $G=1/7$ and Crank–Nicolson gives $G=-1/2$. Both decay but the latter alternates sign.
展開三法的 $G$ 到 $z^2$，比較與 $e^{-z}$ 相符的最高次項。 ｜ Expand all three factors through $z^2$ and compare the highest matching term with $e^{-z}$.
先展開分母的倒數。 ｜ Expand the reciprocal of the denominator first.
`,
lesson`
每次只量一種誤差 ｜ Measuring one error at a time
單一模態可直接把 $G$ 連乘，等價於在這個模態上逐步求解。固定 48 格，與空間離散後的精確時間解比較。 ｜ For one mode, repeated multiplication by $G$ solves the scheme on that mode. Hold 48 cells fixed and compare to exact time evolution on that grid.
時間誤差以步數加倍前後的 $\log_2(E_M/E_{2M})$ 估階。再用精確時間演化與連續解比較，單獨量空間誤差。 ｜ Estimate temporal order by $\log_2(E_M/E_{2M})$ as step counts double. Next compare exact time evolution on each grid against the continuum to isolate spatial error.
圖示最高頻模態的振幅，步長比為 $p=D\Delta t/h^2$。穩定仍可能讓本應迅速消失的高頻反覆改變符號。 ｜ The plot tracks the highest-frequency mode at diffusion ratio $p=D\Delta t/h^2$. A stable scheme can alternate a high-frequency component that ought to vanish rapidly.
若誤差由 0.004 減至 0.001，估計階數為 $\log_2(4)=2$。 ｜ An error drop from 0.004 to 0.001 gives an observed order of $\log_2(4)=2$.
找出圖中 Crank–Nicolson 首次反號所需的 $p$ 範圍，再用兩個數值夾住界線。 ｜ Find the range of $p$ producing a sign flip for Crank–Nicolson. Bracket the threshold with two runs.
最高頻率滿足 $\sin^2(\xi/2)=1$。 ｜ The highest frequency has $\sin^2(\xi/2)=1$.
`,
`p = 2
# 高頻測試的步長比，p > 0 / Diffusion ratio in high-frequency test, p > 0
from math import exp, sin, pi, log2
def G(z,w):
    return (1-(1-w)*z)/(1+w*z)
def decay(n):
    return 4*0.1*0.1*n*n*sin(pi/n)**2
def report(name,err):
    order = log2(err[-2]/err[-1])
    print(name,"errors",*err,"order",order)
    return order
a = decay(48)
for name,w in [("FE",0),("BE",1),("CN",0.5)]:
    err = [abs(G(a/m,w)**m-exp(-a)) for m in (96,192,384)]
    assert abs(report(name,err)-(2 if w==0.5 else 1))<0.05
err = [abs(exp(-decay(n))-exp(-0.01*(2*pi)**2)) for n in (24,48,96)]
assert abs(report("space",err)-2)<0.05
for name,g in [("BE",G(4*p,1)),("CN",G(4*p,0.5)),("exact",exp(-4*p))]:
    for j in range(10):
        print("xy",j,g**j,name)`),

// 10
chapter('不規則區域該如何切分？ ｜ Meshing an irregular domain',
'第 8 章，補分部積分、線性基底、三角形面積和線性系統。 ｜ Chapter 8, integration by parts, linear bases, triangle areas and linear systems.',
lesson`
把斜邊放回模型 ｜ Fitting a sloping edge
考慮三角薄板 $x,y\ge0$、$x+y\le1$。兩直邊接恆溫槽，斜邊可絕熱或接另一恆溫裝置。 ｜ Consider a triangular plate with $x,y\ge0$ and $x+y\le1$. Hold the legs at prescribed temperatures. Insulate the hypotenuse or connect it to another thermostat.
只保留完整方格會形成階梯邊，面積和外法向都會改變。用沿斜邊切開的三角形可保留真實邊界。 ｜ Keeping only whole squares creates steps, changing both area and outward normals. Triangles split along the slope can preserve the true edge.
比較算法時先固定物理區域、來源及邊界。此斜線恰好通過等距節點，也可在同一批節點使用五點差分及指定端值。 ｜ Hold domain, source and boundaries fixed across methods. This slope passes through regular nodes, allowing five-point differences with prescribed values on those same nodes.
格距 $1/2$ 時，完整方格僅覆蓋 $1/4$。沿斜邊另加兩個面積 $1/8$ 的三角形，總面積回到 $1/2$。 ｜ At spacing $1/2$, whole squares cover only $1/4$. Two boundary triangles of area $1/8$ each restore total area $1/2$.
畫出格距 $1/4$ 時兩種切法，量度面積誤差。 ｜ Draw both partitions for spacing $1/4$ and quantify the area error.
逐行數完整方格。 ｜ Count complete squares by row.
`,
lesson`
從弱形式組裝三角形 ｜ Assembling triangles from a weak form
取 $-\nabla\cdot(k\nabla u)=f$。在指定值邊界令試驗函數 $v=0$，其餘邊界指定 $g=k\partial_n u$，即負的外流熱通量。 ｜ Take $-\nabla\cdot(k\nabla u)=f$. Set test function $v=0$ on prescribed-value edges. On the rest prescribe $g=k\partial_n u$, the negative outward heat flux.
乘 $v$ 後分部積分，得到 $\int_\Omega k\nabla u\cdot\nabla v=\int_\Omega fv+\int_{\Gamma_N}gv$。指定值限制可選的解，自然邊界進入右端。 ｜ Multiply by $v$ and integrate by parts to get $\int_\Omega k\nabla u\cdot\nabla v=\int_\Omega fv+\int_{\Gamma_N}gv$. Prescribed values constrain the solution and natural data enter the right side.
在三角形 $K$ 上，令線性基底 $\phi_i$ 在本頂點為一、另兩點為零。用三頂點組成行為 $(1,x,y)$ 的矩陣 $P$，$P^{-1}$ 第 $i$ 欄給 $\phi_i$ 的三個係數。 ｜ On triangle $K$ each linear basis $\phi_i$ equals one at its own vertex and zero at the others. With vertex rows $(1,x,y)$ in $P$, column $i$ of $P^{-1}$ gives the three coefficients of $\phi_i$.
梯度與單元材料係數固定，故 $K_{ij}=k|K|\nabla\phi_i\cdot\nabla\phi_j$。所有共用節點的貢獻相加。 ｜ Gradients and element conductivity are constant, so $K_{ij}=k|K|\nabla\phi_i\cdot\nabla\phi_j$. Add all contributions at shared nodes.
單位直角三角形的基底為 $1-x-y,x,y$。取 $k=1$，第一個對角元為 $(1/2)(1+1)=1$。 ｜ On the unit right triangle the basis is $1-x-y,x,y$. With $k=1$, the first diagonal entry is $(1/2)(1+1)=1$.
手算其餘矩陣元素，證明每行和為零。 ｜ Compute the other entries and prove the row sums vanish.
三個基底相加恆為一。 ｜ The three basis functions sum to one.
`,
lesson`
兩種算法同意就足夠嗎？ ｜ Is agreement between methods enough?
以 $k=1$ 和全邊界指定值測試組裝。先重現 $u=x+y$，再用 $u=x+y-px^4$ 產生 $f=12px^2$。 ｜ Test assembly with $k=1$ and prescribed values on every edge. Reproduce $u=x+y$ first, then manufacture $f=12px^2$ from $u=x+y-px^4$.
有限元素用頂點求積，每個頂點分到面積的三分之一乘當地來源。五點差分取同一斜邊節點，兩法都把已知邊界移到右端。 ｜ Use vertex quadrature for finite elements, assigning each vertex a third of the area times its own source. Differences use the same sloped edge nodes. Move known boundary terms to the right in both.
此規則網格的內部方程恰好相同，兩法可能共同偏離真解。看圖中最大節點誤差隨每邊分段數的變化。 ｜ Interior equations coincide on this regular mesh. Both methods may miss the exact solution together. Plot maximum nodal errors against subdivisions per side.
若 $h=1/4$，一個內點連接六個面積 $1/32$ 的三角形，來源總權重為 $6/(32\times3)=1/16=h^2$。 ｜ At $h=1/4$, an interior vertex meets six triangles of area $1/32$. Its total load weight is $6/(32\times3)=1/16=h^2$.
改用三角形中心的來源值平均分給三頂點，分析兩法的差距。 ｜ Evaluate the source at each centroid and split it equally across the vertices. Analyse the gap between methods.
保留線性場測試，另比較四次場。 ｜ Retain the affine test and compare the quartic field separately.
`,
`p = 1
# 四次項強度，可試 0.5 至 2 / Quartic strength, try 0.5 to 2
import numpy as np
for n in (4,8,12,16):
    pts = [(i,j) for i in range(n+1) for j in range(n+1-i)]
    ids = {v:i for i,v in enumerate(pts)}
    xy = np.array(pts)/n
    x,y = xy.T
    N = len(pts)
    K,F,w = np.zeros((N,N)),np.zeros((N,N)),np.zeros(N)
    interior = []
    for i,j in pts:
        if i*j>0 and i+j<n:
            a = ids[i,j]
            interior.append(a)
            F[a,a] = 4
            for v in [(i-1,j),(i+1,j),(i,j-1),(i,j+1)]:
                F[a,ids[v]] = -1
        if i+j>=n:
            continue
        b,c = ids[i+1,j],ids[i,j+1]
        tris = [[ids[i,j],b,c]]
        if i+j+2<=n:
            tris.append([b,ids[i+1,j+1],c])
        for I in tris:
            P = np.c_[np.ones(3),xy[I]]
            area = abs(np.linalg.det(P))/2
            B = np.linalg.inv(P)[1:]
            K[np.ix_(I,I)] += area*(B.T@B)
            w[I] += area/3
    assert np.isclose(w.sum(),0.5) and np.allclose(K.sum(axis=1),0)
    J = np.array(interior)
    for s in (0.,p):
        ref = x+y-s*x**4
        for tag,A,weights in [("FEM",K,w),("FD",F,1/n**2)]:
            u = ref.copy()
            u[J] = 0
            rhs = weights*12*s*x*x-A@u
            u[J] = np.linalg.solve(A[np.ix_(J,J)],rhs[J])
            e = abs(u-ref).max()
            if s==0:
                assert e<1e-11
            else:
                print("N, method, error",n,tag,e)
                print("xy",n,e,tag)`),

// 11
chapter('局部與全域守恆能否兼得？ ｜ Can conservation hold locally and globally?',
'第 1、6、8 章，補面法向量與散度定理。 ｜ Chapters 1, 6 and 8, face normals and the divergence theorem.',
lesson`
沖洗時最後一格在哪裏？ ｜ Which cell clears last?
單位正方槽水深為一，初始濃度為一。清水從左側進入，右側流出，上下壁不透水。槽內一小區域短暫釋出染料。 ｜ A unit square tank of unit depth starts at concentration one. Clean water enters on the left and exits on the right. Top and bottom are sealed. A small patch briefly releases dye.
以 $\mathbf J=\mathbf v c-D\nabla c$ 合併平流和擴散。對格 $K$ 記 $F_f$ 為面 $f$ 的向外質量流率，寫 $|K|\dot c_K=|K|s_K-\sum_f F_f$。 ｜ Combine advection and diffusion in $\mathbf J=\mathbf v c-D\nabla c$. For cell $K$ write $F_f$ for outward mass rate through face $f$, so $|K|\dot c_K=|K|s_K-\sum_f F_f$.
入口指定總染料通量為零，出口採零擴散通量並讓平流帶走染料。壁面阻擋總通量。逐格記錄最後超標時刻。 ｜ Impose zero total dye flux at inflow. At outflow set diffusive flux to zero and let advection carry dye away. Walls block total flux. Log each cell’s last exceedance.
一格體積 0.02，來源每單位體積每秒 0.5，面淨流出每秒 0.014。濃度變化率為 $(0.01-0.014)/0.02=-0.2$。 ｜ A cell of volume 0.02 has source density 0.5 per second and net outward rate 0.014. The concentration rate is $(0.01-0.014)/0.02=-0.2$.
改為右側進水，重畫四邊通量，保留染料源的物理位置。 ｜ Reverse the flow. Redraw all four boundary fluxes while keeping the dye patch fixed.
用速度與外法線的內積判斷入流。 ｜ Test the velocity dotted with each outward normal.
`,
lesson`
共享一個面的數值通量 ｜ Sharing one numerical flux
散度定理把每格的通量散度積分轉成封閉面的外流。相鄰格在共用面的外法線相反。 ｜ The divergence theorem converts integrated flux divergence to outward flow through the cell surface. Adjacent cells have opposite normals on their shared face.
格心連線垂直於面時，令 $a=\mathbf v\cdot\mathbf n_K$，取 $F_{KL}=A_f[ac_{\rm up}-D(c_L-c_K)/d]$。$a\ge0$ 取 $K$ 的值，否則取 $L$ 的值。 ｜ For centre lines normal to faces, set $a=\mathbf v\cdot\mathbf n_K$ and $F_{KL}=A_f[ac_{\rm up}-D(c_L-c_K)/d]$. Use $K$ upstream if $a\ge0$ and $L$ otherwise.
法線反向時上游實體相同、濃度差反號，故 $F_{LK}=-F_{KL}$。全域只剩源項及外邊界面。若邊界實作與指定條件不同，內部仍可完全抵消。 ｜ Reversing the normal preserves the physical upstream cell and reverses the difference, giving $F_{LK}=-F_{KL}$. Only sources and exterior faces remain globally. Internal cancellation can survive an incorrect boundary rule.
取 $A_f=1,a=2,D=0.1,d=0.5$，濃度由 3 降至 1。向外流率 $6+0.4=6.4$，鄰格記作 $-6.4$。 ｜ With $A_f=1,a=2,D=0.1,d=0.5$ and concentrations 3 then 1, the outward rate is $6+0.4=6.4$. Its neighbour records $-6.4$.
構造兩格各自有非零收支殘差、全域殘差卻為零的例子。 ｜ Construct a two-cell example with nonzero local residuals and zero global residual.
試在兩格的末態質量加入方向相反的錯誤。 ｜ Perturb the two final masses in opposite directions.
`,
lesson`
核對最遲達標的位置 ｜ Auditing the last location to clear
每步以濃度變化減去預測收支求逐格殘差，再由入口、出口與來源獨立核對總量。圖中每格是最後一次超過 $p$ 之後的首個取樣時刻。 ｜ Subtract the predicted budget from each concentration change. Check total mass independently from inflow, outflow and source. The map shows the first sample after each cell’s final exceedance of $p$.
先關掉來源與擴散，以相同時間步改變沿流及橫流格數。在 $t=0.5$ 計算平均 $c(1-c)$，純平流的理想階躍在格界上，該值應為零。 ｜ Disable source and diffusion. Vary streamwise and transverse counts at fixed step. Measure mean $c(1-c)$ at $t=0.5$. An ideal advected step aligned with a face gives zero.
再開啟來源與擴散，反轉水流。報告最遲達標的格心、並列格數與觀測終點。這只保證至觀測結束，兩次取樣間仍可能超標。 ｜ Restore source and diffusion, then reverse flow. Report a last-clearing centre, tie count and observation horizon. This checks only sampled times through the horizon and can miss excursions between them.
若最後一次超標在第 80 步，$\Delta t=1/80$，則下一個樣本時刻為 $81/80=1.0125$。 ｜ If the last exceedance is step 80 with $\Delta t=1/80$, the next sample time is $81/80=1.0125$.
關閉來源後重跑正反方向，檢查兩張達標時間圖是否互為鏡像。 ｜ Disable the source and compare the two clearance maps under flow reversal. Are they mirror images?
將其中一個陣列的欄序反轉後逐格相減。 ｜ Reverse the column order of one array before subtracting.
`,
`p = 0.1
# 達標濃度，可試 0.05 至 0.2 / Clearance threshold, try 0.05 to 0.2
import numpy as np
def run(nx,ny,v,D,flush):
    dx,dy,dt = 1/nx,1/ny,1/80
    assert dt*(abs(v)/dx+2*D*(nx**2+ny**2))<=1
    X,Y = np.meshgrid((np.arange(nx)+0.5)*dx,(np.arange(ny)+0.5)*dy)
    patch = ((X>0.25)&(X<0.5)&(Y>0.5)&(Y<0.75))
    u = np.ones_like(X)
    last = np.zeros_like(u)
    local = total = 0.
    for k in range(240 if flush else 40):
        fx,fy = np.zeros((ny,nx+1)),np.zeros((ny+1,nx))
        fx[:,1:-1] = v*(u[:,:-1] if v>0 else u[:,1:])-D*np.diff(u,axis=1)/dx
        edge = -1 if v>0 else 0
        fx[:,edge] = v*u[:,edge]
        fy[1:-1,:] = -D*np.diff(u,axis=0)/dy
        src = patch*(1.5 if flush and k<40 else 0.)
        div = np.diff(fx,axis=1)/dx+np.diff(fy,axis=0)/dy
        nxt = u+dt*(src-div)
        local = max(local,abs((nxt-u)/dt+div-src).max())
        budget = src.mean()-abs(v)*u[:,edge].mean()
        total = max(total,abs(nxt.mean()-u.mean()-dt*budget))
        u = nxt
        last[u>p] = k+1
    assert max(local,total)<1e-10 and u.min()>=-1e-12
    if not flush:
        print("Nx Ny, numerical mixing",nx,ny,(u*(1-u)).mean())
        return
    print("flow, local/global residual",v,local,total)
    if last.max()>=240:
        print("still above at t=3")
        return
    j,i = np.unravel_index(last.argmax(),last.shape)
    print("last x y, time, ties, end",X[j,i],Y[j,i],(last.max()+1)*dt,
          (last==last.max()).sum(),3)
    return (last+1)*dt
for nx,ny in [(16,12),(32,12),(16,24)]:
    run(nx,ny,1,0,False)
run(16,12,-1,0.004,True)
times = run(16,12,1,0.004,True)
if times is not None:
    for j,row in enumerate(times):
        for i,t in enumerate(row):
            print("grid",i,j,t)`),

// 12
chapter('空間結構來自機制還是網格？ ｜ Does the mechanism or the grid create the pattern?',
'第 5、8、9 章，補二變量線性化、特徵值與局部反應項。 ｜ Chapters 5, 8 and 9, two-variable linearization, eigenvalues and local reaction terms.',
lesson`
兩種成分與兩個基準 ｜ Two components and two controls
在長度 $L$ 的週期環上，兩種無量綱濃度 $u,v$ 在每點反應，也可各自擴散。先檢查沒有耦合機制時會發生甚麼。 ｜ On a periodic ring of length $L$, dimensionless concentrations $u,v$ react at each point and diffuse independently. Examine the mechanisms separately first.
採用 Schnakenberg 反應 $f=0.1-u+u^2v$、$g=0.9-u^2v$。由 $f+g=1-u$ 及 $g=0$，得到均勻平衡 $(1,0.9)$。 ｜ Use Schnakenberg reactions $f=0.1-u+u^2v$ and $g=0.9-u^2v$. From $f+g=1-u$ and $g=0$, the homogeneous equilibrium is $(1,0.9)$.
無擴散時各點服從同一組常微分方程。無反應時非零 Fourier 模態衰減。合併為 $u_t=f+D_u u_{xx}$、$v_t=g+D_v v_{xx}$，在平衡上加微小正弦擾動。 ｜ Without diffusion each point follows the same ODE system. Without reaction nonzero Fourier modes decay. Combine them as $u_t=f+D_u u_{xx}$ and $v_t=g+D_v v_{xx}$, then perturb the equilibrium sinusoidally.
$L=1$、$D_u=0.01$，純擴散第一模態在一單位時間後變為原幅度的 $e^{-0.04\pi^2}\approx0.674$。 ｜ At $L=1$ and $D_u=0.01$ the first pure-diffusion mode retains $e^{-0.04\pi^2}\approx0.674$ of its amplitude after one time unit.
若兩個擴散率相同，預測各線性模態的特徵值如何平移。 ｜ Predict how modal eigenvalues shift if both diffusivities coincide.
擴散矩陣此時為單位矩陣的倍數。 ｜ Diffusion then multiplies the identity.
`,
lesson`
哪個波長可以增長？ ｜ Which wavelengths can grow?
將反應在平衡附近作一階展開。Jacobian 的兩行為 $(0.8,1)$ 和 $(-1.8,-1)$，跡為 $-0.2$、行列式為 1。 ｜ Linearize the reaction at equilibrium. The Jacobian has rows $(0.8,1)$ and $(-1.8,-1)$, trace $-0.2$ and determinant 1.
實二階矩陣的特徵多項式為 $\lambda^2-\operatorname{tr}(J)\lambda+\det J$。負跡、正行列式令實根皆負，或共軛根的實部為負，故無擴散時局部穩定。 ｜ For a real two-by-two matrix the characteristic polynomial is $\lambda^2-\operatorname{tr}(J)\lambda+\det J$. Negative trace and positive determinant imply negative real roots or a conjugate pair with negative real part. The reaction alone is locally stable.
週期模態 $m$ 令 $q=(2\pi m/L)^2$，線性矩陣為 $J-q\,\mathrm{diag}(D_u,D_v)$。跡更負，若行列式變負則兩根異號，出現擴散驅動的線性不穩定。 ｜ For periodic mode $m$, set $q=(2\pi m/L)^2$. Its matrix is $J-q\,\mathrm{diag}(D_u,D_v)$. Trace decreases, so negative determinant gives opposite-sign roots and diffusion-driven linear instability.
取 $D_u=0.01,D_v=0.2$，行列式為 $1-0.15q+0.002q^2$。$L=1$ 時 $m=1$ 給 $q\approx39.48$，行列式約 $-1.80$。 ｜ With $D_u=0.01,D_v=0.2$, determinant is $1-0.15q+0.002q^2$. At $L=1$, mode one gives $q\approx39.48$ and determinant about $-1.80$.
算出行列式為負的開區間，檢查 $L=2$ 時哪些正整數模態落在其中。 ｜ Find the open interval of negative determinant. Which positive integer modes fit when $L=2$?
先求二次式的兩個實根，再代入離散的 $q$。 ｜ Solve the quadratic first, then test the discrete values of $q$.
`,
lesson`
先量初期增長率 ｜ Measure early growth first
令 $p=D_v$，沿離散第一模態的主特徵向量加入小擾動。時間演化保留完整非線性反應，每步同步更新兩個變量。 ｜ Set $p=D_v$ and seed a small perturbation along the dominant eigenvector of the discrete first mode. Evolve the full nonlinear reaction with simultaneous updates.
中心差分把 $q$ 換成 $q_h=4\sin^2(\pi/N)/h^2$。若對應增長率為 $\lambda_h$，顯式 Euler 的每單位時間預測為 $\log|1+\Delta t\lambda_h|/\Delta t$。 ｜ Centred differences replace $q$ by $q_h=4\sin^2(\pi/N)/h^2$. For growth rate $\lambda_h$, forward Euler predicts $\log|1+\Delta t\lambda_h|/\Delta t$ per time unit.
將 $u-1$ 投影到餘弦，量 $\log|A(T)/A(0)|/T$。逐次只改格數、步長、初幅或環長。圖中是相對初幅的對數，斜率可直接比較。 ｜ Project $u-1$ onto the cosine and measure $\log|A(T)/A(0)|/T$. Change grid count, step, amplitude or length one at a time. Compare slopes in the log-relative-amplitude plot.
$L=0.65$ 時第一個 $q$ 約為 93.44，在預設參數的增長帶之外。即使連續波數中有增長區，這個環也放不下相應波長。 ｜ At $L=0.65$ the first $q$ is about 93.44, outside the default growth band. A continuous band of unstable wavenumbers need not contain a mode that fits the ring.
將初幅放大十倍並延長觀察，找出何時偏離直線。提出兩個圖樣形成的替代解釋及排查方法。 ｜ Increase the seed tenfold and observe longer. Locate departures from a straight line. Give two alternative explanations for a pattern and tests to distinguish them.
例如只跑 base 組，將 0.4/M 改為 24/M，設 M=60000、eps=0.001。把 M//40 改為 3750，每次取樣檢查 abs(logamp - k*dt*pred) 是否超過 0.01。分開檢查高頻數值失穩、邊界選模及後期非線性。 ｜ For example, run only the base case. Replace 0.4/M with 24/M and set M=60000 and eps=0.001. Replace M//40 with 3750. At each sample, check whether abs(logamp - k*dt*pred) exceeds 0.01. Check high-frequency numerical instability, boundary selection and late nonlinear effects separately.
`,
`p = 0.2
# 第二成分擴散率，可試 0.16 至 0.24 / Second diffusivity, try 0.16 to 0.24
import numpy as np
D = np.array([0.01,p])
J = np.array([[0.8,1.],[-1.8,-1.]])
print("reaction only",np.linalg.eigvals(J).real.max())
assert np.linalg.eigvals(J).real.max()<0
def dominant(q):
    vals,V = np.linalg.eig(J-q*np.diag(D))
    i = vals.real.argmax()
    return vals[i].real,V[:,i].real
def run(label,N=32,M=1000,eps=1e-4,L=1.):
    h,dt = L/N,0.4/M
    assert D.max()*dt/h**2<0.5
    q = (2*np.pi/L)**2
    lam,vec = dominant(4*np.sin(np.pi/N)**2/h**2)
    pred = np.log(abs(1+dt*lam))/dt
    wave = np.cos(2*np.pi*np.arange(N)/N)
    u,v = np.array([[1.],[0.9]])+eps*(vec/vec[0])[:,None]*wave
    def lap(a):
        return (np.roll(a,1)-2*a+np.roll(a,-1))/h**2
    print("xy",0,0,label)
    for k in range(1,M+1):
        s = u*u*v
        u,v = (u+dt*(0.1-u+s+D[0]*lap(u)),
               v+dt*(0.9-s+D[1]*lap(v)))
        if k%(M//40)==0:
            logamp = np.log(abs(2*((u-1)@wave)/N/eps))
            print("xy", k*dt, logamp, label)
    rate = logamp/(M*dt)
    print(label,"continuum, grid, step, measured",dominant(q)[0],lam,pred,rate)
    assert abs(rate-pred)<0.001
run("base")
run("fine",N=64)
run("small_dt",M=2000)
run("seed",eps=2e-4)
run("short",L=0.65)`),
]
