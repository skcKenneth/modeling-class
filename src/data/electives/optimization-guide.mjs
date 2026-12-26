export const routes=[
 ['由圍欄寫出限制','Formulate a fencing problem',['0.1','0.8','1.4','1.review']],
 ['工時與整件生產','Hours and whole units',['1.5','3.4','3.review','10.2','10.review']],
 ['連續調整與限制','Continuous decisions',['0.3','0.5','2.5','6.9','7.21','7.review']],
 ['分期補貨與風險','Inventory and risk',['9.2','9.6','0.6','11.1','11.review']],
 ['比較演算法與交付建議','Benchmark and recommend',['13.1','13.review','14.10','14.review']]
]
export const checks={
 0:['由周界算出可行闊度，用手算核對一次 Python 輸出。','Find feasible widths from the perimeter. Verify one Python result by hand.'],
 1:['寫下可改變的量、限制和目標，再舉一個不可行方案。','State the variables, constraints and objective. Give one infeasible choice.'],
 2:['列出駐點與邊界候選，說明能否保證全域最優。','Check stationary and boundary candidates. Can you certify a global optimum?'],
 3:['逐個頂點核對工時及收益，再檢查整批限制。','Check hours and profit at each vertex. Then check whole batches.'],
 4:['改動一項資源上限，核對實際增益與影子價格的適用範圍。','Vary one capacity and check the range over which the shadow price predicts the gain.'],
 5:['記下保留區間、位置誤差界及求值次數。','Record the retained interval, position error bound and evaluation count.'],
 6:['固定起點與停止準則，比較兩種方法的成本。','Compare two methods at the same starting point and stopping rule.'],
 7:['將候選解代回原限制，分開報告違規量和成本。','Substitute the candidate into the original constraints. Report violation and cost separately.'],
 8:['先查變量為正，再代回原成本式和容量限制。','Check positivity, then evaluate the original cost and capacity constraints.'],
 9:['寫出狀態和轉移規則，沿決策表重算總成本。','Define states and transitions. Retrace the policy table to check total cost.'],
 10:['比較連續界與整數方案，逐項核對容量。','Compare the relaxation bound with an integer plan. Check each capacity.'],
 11:['分開列出短缺機率與平均短缺量。','Report shortage probability and expected shortage separately.'],
 12:['核對起點、終點、輸入上限及整段代價。','Check endpoints, control bounds and the cost over the full path.'],
 13:['固定求值預算，列出多次試驗的達標率及失敗案例。','Fix the evaluation budget and report success rates and failed runs.'],
 14:['標出不受支配方案，再測試期限變動會否改變建議。','Mark nondominated choices and test whether a different deadline changes the recommendation.'],
 A:['畫弦線，核對不等號方向及等號條件。','Draw a chord. Check the direction of the inequality and equality cases.'],
 B:['用可枚舉的小例子檢查求解器回傳的可行性及成本。','Use an enumerable case to verify solver feasibility and cost.'],
 C:['先寫 MATLAB 指令，再用手算或本頁 Python 核對數值。','Write the MATLAB commands and check the values by hand or with the Python lab.']
}
