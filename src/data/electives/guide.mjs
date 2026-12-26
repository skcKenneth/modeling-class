// Each row describes evidence that can be checked against one chapter's example or lab.
export const entry = {
  ode:['能把升／分換成克／分，可試第 2 章。若未能從曲線讀斜率，先試 0.1。','Try Chapter 2 if you can convert flow to mass per minute using concentration. For slopes, start at 0.1.'],
  ds:['能把本週存量代入規則算出下週數量，可試第 1 章。若未能分清時刻與時段，先試 0.1。','Try Chapter 1 if you can update this week’s stock. To distinguish a time point from an interval, start at 0.1.'],
  nm:['能用兩點估計中間值，可試第 2 章。若未能判斷捨入誤差是否可接受，先試 0.1。','Try Chapter 2 if you can estimate between two points. For rounding and tolerances, start at 0.1.'],
  pde:['能由體積和濃度計算質量，可試第 1 章。若每格大小不同令你猶豫，先試 0.1。','Try Chapter 1 if you can recover mass from volume and concentration. For unequal cells, start at 0.1.']
}
export const evidence = {
  ode:[
    ['用升和毫升各算一次，逐段核對末值。','Match the volume in litres and millilitres after each interval.'],
    ['用首兩次讀數定參數，另列後三次的殘差。','Fit two readings and report residuals for the other three.'],
    ['核對剩餘量加排出量是否為 20 g，再比較兩個達標區間。','Check that retained and discharged dye total 20 g. Compare the two crossing intervals.'],
    ['列兩個容量下第 3 和第 8 週的預測差。','Compare the two capacity forecasts at weeks 3 and 8.'],
    ['在時間軸標出切換點，重算跨越該點的一步。','Mark the switch and recompute the step that spans it.'],
    ['分開報告超調量、穩定時間和觀察窗長度。','Report overshoot, settling time and the observation window separately.'],
    ['指出哪兩種損失機制可以產生相同的總質量。','Identify two loss mechanisms that can give the same total mass.'],
    ['保持衝量不變，量度首峰相對理想衝擊的延遲。','Hold impulse fixed and measure first-peak delay against the ideal impulse.'],
    ['列出各模態的終點殘差及相對於解析根的誤差。','List endpoint residuals and errors against exact roots by mode.'],
    ['分清迭代差距縮小和解唯一所需的條件。','Distinguish shrinking iteration gaps from the conditions for uniqueness.'],
    ['比較兩次流量相近與相差較大時的參數誤差。','Compare parameter errors for similar flows and widely separated flows.'],
    ['先縮步核對週期，再找線性模型超出容差的角度區間。','Refine the time step before bracketing the angle where the linear period fails tolerance.'],
    ['逐個缸容量列出達標的最低可選流量，無解也要標明。','Report the lowest feasible flow setting for each volume. Flag infeasible cases.']
  ],
  ds:[
    ['由九個連續讀數組成八對相鄰讀數，核對時間索引。','Make eight adjacent pairs from nine readings and check time indices.'],
    ['找出首次進入誤差帶的一週，核對前一週仍在帶外。','Identify first entry into the error band and check the preceding week.'],
    ['比較一步和兩步差距，說明暖身步數的影響。','Compare one- and two-step gaps and explain the effect of burn-in.'],
    ['用同一觀察窗比較門檻兩側的軌跡。','Compare trajectories on either side of the threshold over the same time window.'],
    ['各算一期後的總量和差值，檢查差值有否變號。','Compare totals and differences after one period. Check for a sign change.'],
    ['縮小步長，核對守恆量的漂移是否減少。','Reduce the step size and check whether drift in the invariant falls.'],
    ['把擾動半徑減半，檢查初始速率誤差的縮減倍數。','Halve the perturbation radius and measure the reduction in initial rate error.'],
    ['只記同方向穿越，從相鄰時刻估計週期。','Estimate periods from successive crossings in the same direction.'],
    ['把靜態摺點和上下掃描的跳變區間標在同一軸。','Plot static folds and both sweep transition intervals on one axis.'],
    ['找出距離增加但能量下降的狀態，核對兩個導數。','Check both derivatives at a state where distance rises as energy falls.'],
    ['解釋隔代採樣會漏掉甚麼，再分辨交替與連續振盪。','Explain what sampling every other generation hides. Distinguish alternation from continuous oscillation.'],
    ['更換浮點精度後，重新量度重複間距與伸長率。','Change floating-point precision and remeasure recurrence gaps and growth rates.'],
    ['固定動力方程，只改活動門檻，重算每串的放電次數。','Hold the dynamics fixed, change the activity threshold and recount spikes per burst.']
  ],
  nm:[
    ['保留未捨入的誤差和容差，逐行判定是否通過。','Decide each row using unrounded errors and tolerances.'],
    ['找出原式首次變成零的一列，以有理化結果核對。','Find the first zero in the original formula and compare with the rationalised form.'],
    ['分開列出中心區和兩端的最大誤差。','Report maximum errors separately in the centre and near the edges.'],
    ['核對根所在區間、殘差及時間誤差。','Check the root interval, residual and time error.'],
    ['用有噪聲與無噪聲資料各畫一次誤差對間距圖。','Plot error against spacing with and without noise.'],
    ['對比換行前後的殘差與已知解誤差。','Compare residuals and errors against the known solution before and after pivoting.'],
    ['分列係數誤差和預留點預測誤差。','Report coefficient error separately from held-out prediction error.'],
    ['先固定求值次數比較誤差，再固定容差比較成本。','Compare errors at fixed evaluation count, then costs at fixed tolerance.'],
    ['把拒步也計入成本，另報越界時間誤差。','Count rejected steps in the cost and report event-time error.'],
    ['以已知解檢查殘差、迭代次數與收縮界。','Use the known solution to check residuals, iteration counts and contraction bounds.'],
    ['對照完整反推與截斷結果，找出噪聲令排名轉變的位置。','Compare full and truncated inversion and locate where noise reverses their ranking.'],
    ['用相鄰誤差估計階數，指出何時捨入開始主導。','Estimate order from adjacent errors and flag when rounding dominates.'],
    ['分開檢查精度、非負性和成本，保留失敗設定。','Check accuracy, nonnegativity and cost separately. Keep failed settings.']
  ],
  pde:[
    ['切分前後核對總質量及體積加權平均。','Check mass and volume-weighted mean before and after splitting.'],
    ['先查總量守恆，再比較右半平均和最右格。','Check mass conservation, then compare the right-half mean with the last cell.'],
    ['核對初始熱量是否等於末態熱量加累積外流。','Check initial heat against final heat plus cumulative outflow.'],
    ['列出三組步長比、權重符號與末態極值。','List the step ratio, weight signs and final extrema for all three runs.'],
    ['交換材料位置，分開比較通量與界面溫度。','Swap the materials and compare flux and interface temperature separately.'],
    ['固定時刻，分開量度截斷誤差與網格誤差。','At fixed time, separate truncation error from mesh error.'],
    ['固定終點時間，分開比較峰值損失和位置偏差。','At fixed final time, compare peak loss and position error separately.'],
    ['用路程預測直達和反射峰的時刻，再核對正負號。','Predict direct and reflected peak times from path lengths. Check their signs.'],
    ['比較殘差、節點誤差及熱點位置偏差。','Compare residual, nodal error and hotspot position error.'],
    ['檢查高頻模態有否反號，再獨立比較衰減量。','Check for high-frequency sign reversal, then compare decay magnitudes.'],
    ['用線性場檢查組裝，再用四次場比較兩法。','Check assembly with a linear field, then compare methods on a quartic field.'],
    ['查每格收支和最遲達標位置，再反轉流向重跑。','Check cell balances and the last location to clear. Reverse the flow and repeat.'],
    ['列出允許波數，比較早期增長率和縮步結果。','List admissible wave numbers and compare early growth rates after step refinement.']
  ]
}
