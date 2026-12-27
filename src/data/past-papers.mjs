const annual = year => 'https://contest.comap.com/undergraduate/contests/mcm/contests/'+year+'/problems/'
const hi = (year,q) => 'https://www.contest.comap.com/highschool/contests/himcm/'+(year===2018?'':year+'_Problems/')+year+'_HiMCM_Problem_'+q+'.pdf'
const imAU = year => 'https://www.immchallenge.org.au/supporting-resources/previous-immc-problems/previous-problem-'+year
const archive = (year,q) => 'https://contest.comap.com/undergraduate/contests/matrix/PDF/'+year+'/'+year+q+'.pdf'
export const papers=[
 {
  key:'m2', stage:'demo', id:'n7q4', ref:'MCM 2013 A', source:annual(2013),
  title:['焗盤應該是甚麼形狀？','Which brownie pan would you choose?'],
  scope:['A 題節選。保持每個焗盤的面積相同，在兩層長方形焗爐比較擺放數量和邊沿受熱均勻度。完整原題還要求熱分布模型和廣告。','Excerpt from A. Keep pan area fixed and compare capacity and evenness of edge heating on two rectangular racks. The full problem also asks for a heat distribution model and an advertisement.'],
  data:['原題給出寬長比和面積符號。以下尺寸與評分是課堂假設，不能當作量度結果。','The brief specifies an aspect ratio and area symbolically. The sizes and scores below are classroom assumptions, not measurements.'],
  steps:[
   ['在紙上畫兩層 30 × 40 cm 的架。每盤 100 cm²，暫不留空隙。方盤邊長 10 cm，等面積圓盤直徑約 11.28 cm。分別沿兩邊數整排，不能把半個盤計入。','Draw two 30 × 40 cm racks. Allow 100 cm² per pan with no gaps. The square side is 10 cm and the equal-area circle has diameter about 11.28 cm. Count whole pans along each side.'],
   ['只試整齊直排。方盤共 2 × 3 × 4 = 24 個，圓盤共 2 × 2 × 3 = 12 個。各除以 24，得到容量分數 1 和 0.5。錯列排法可能放得更多，這裏未證明最大值。','Use aligned rows. Squares fit 2 × 3 × 4 = 24 and circles fit 2 × 2 × 3 = 12. Divide by 24 for capacity scores of 1 and 0.5. Staggered rows may improve the count. This is no proof of an optimum.'],
   ['假設均勻度分數方盤 0.6、圓盤 1。總分 = p × 容量分數 + (1 − p) × 均勻度。用 p = 0.25 和 0.75 各算一次，再試兩層 40 × 40 cm 的架，每種容量都除以這次直排的最大數量。為甚麼實際選購前仍要量度溫度？','Assume evenness scores of 0.6 for squares and 1 for circles. Score = p × capacity score + (1 − p) × evenness. Try p = 0.25 and 0.75, then try two 40 × 40 cm racks, normalising by the larger aligned count for these racks. Why measure temperatures before buying?']
  ],
  check:['p = 0.25 時，方盤 0.70，圓盤 0.875。p = 0.75 時，方盤 0.90，圓盤 0.625。兩式相等時 p = 4/9。改用正方形架，方盤 32 個，圓盤 18 個，這次分母是 32。','At p = 0.25 the square scores 0.70 and the circle 0.875. At p = 0.75 they score 0.90 and 0.625. They tie at p = 4/9. The square racks fit 32 squares or 18 circles. Use 32 as the new denominator.'],
  sentence:'At a capacity weight of 0.75, aligned squares score 0.90 versus 0.625 for circles. We would check edge temperatures before ordering.'
 },
 {
  key:'m2', stage:'solo', id:'p8dn', ref:'MCM 2006 A', source:annual(2006),
  title:['移動灌溉設備','Moving irrigation equipment'],
  scope:['只讀 A 題。在 80 × 30 m 的田中用一套直線水管。比較兩個可行的噴頭間距、位置與移動時間表，給出使用者的工作時間及澆水均勻度。節選只交一行用水核對和一段英文建議，原題另要求通用算法。','Read A only. Compare two feasible layouts and move schedules for a single straight pipe set in an 80 × 30 m field. Include head spacing, locations, labour time and uniformity. Submit one water check and a paragraph here. The full task also calls for an algorithm.'],
  data:['按原卷核對水管長度、管徑、噴嘴、水源壓力與流量。每處每小時最多 0.75 cm，每四天最少 2 cm。註明噴灑範圍、移動耗時與損耗的量度或假設。','Use the stated pipe length, bore, nozzle sizes, pressure and flow. Every point needs at least 2 cm per four days and at most 0.75 cm per hour. Document measurements or assumptions for spray reach, moving time and losses.'],
  check:['核對四角和重疊區每小時的合計。不計損耗，整田下限為 80 × 30 × 0.02 = 48 m³。每分鐘 150 L 時至少要 320 分鐘出水。另計搬動所需人工作業時間。','Check corners and combined hourly depth in overlaps. Even without losses the field needs 48 m³, requiring at least 320 minutes at 150 L per minute. Count active labour for moves separately.']
 },
 {
  key:'m2', stage:'repeat', id:'r4wk', ref:'MCM 2012 B', source:annual(2012),
  title:['河上旅程','River trips'],
  scope:['只讀 B 題。比較不同出發日、船種和旅程長度。營地同一時間不可重用，盡量減少相遇。這半年營運期可比原來多接多少團？本次只交一段英文建議及計算，原題另有摘要及備忘錄。','Read B only. Compare departures, boat types and trip lengths. Avoid simultaneous use of a campsite and limit encounters. How many extra trips can the season accommodate? Submit a paragraph with calculations here. The original also asks for a summary and memo.'],
  data:['全程 225 英里，兩種船速為每小時 4、8 英里。每團露營 6 至 18 晚，開放半年。X 為既有團數，Y 為營地數。自行設定數值時註明假設及依據。','The journey covers 225 miles at 4 or 8 mph, with 6 to 18 nights per trip in a six-month season. X is the existing trip count and Y the campsite count. Justify any values you assume.'],
  check:['把一團逐日的位置寫成營地與日期清單。另一人按船速重算航行時間，圈出重複佔用及追越。固定營地和開放日，比較新舊安排的額外團數及相遇次數。只排出可行安排時，不可斷言已達容量上限。','Trace one group by site and date. Recompute travel time from speed and flag double bookings and overtaking. Hold sites and season fixed and compare extra trips and encounters. A feasible schedule alone cannot prove maximum capacity.']
 },
 {
  key:'m2', stage:'alternate', id:'v2tm', ref:'HiMCM 2023 B', source:hi(2023,'B'),
  title:['電動巴士','Electric buses'],
  scope:['第 1–3 問。選一個人口至少 50 萬且巴士尚未全面電動化的都會區，評估環境與成本影響，外援最多佔轉型成本一半。按題設十年內、最遲 2033 年完成，另試兩個都會區。只試一市須標明為節選。','Q1–3. Choose a metro area with at least 500,000 residents and a fleet that is not fully electric. Evaluate environmental and financial effects with grants of up to half the transition cost. Use the original ten-year horizon ending by 2033 and test two further areas. Label a single city as an excerpt.'],
  data:['從當地運輸機構找車隊、里程及成本，另記錄供電排放資料的年份和地區。缺項要列假設範圍。','Source fleet, mileage and costs from local transit records. Note region and year for electricity emissions. Give ranges for missing inputs.'],
  check:['核對每年車隊總數和累計更新量。同一服務里程下比較兩種車隊的排放與成本。補助從零改為五成，分開總開支和地方負擔。','Reconcile fleet counts and cumulative replacements each year. Compare emissions and costs at equal service mileage. Test grants from zero to 50%, separating total expense from the local share.']
 },
{
  key:'report', stage:'solo', id:'s8qp', ref:'IM²C 2024', source:'https://immchallenge.org/wp-content/uploads/2026/07/2024_IMMC_Problem.pdf',
  title:['哪些家庭適合飼養寵物？','Which households are ready for a pet?'],
  scope:['第 1a、2a 問。每戶最多十項輸入。先以貓為例，畫出決策流程，在同一地區列出至少三戶合資格和三戶不合資格的例子。再擴展至另外四種寵物，於該區試至少六戶，解釋選例依據。','Q1a and 2a. Use at most ten inputs per household. Start with cats, diagram the decision process and give at least three eligible and three ineligible examples in one region. Add four other species and assess at least six households in that region. Justify your examples.'],
  data:['讀原卷第 2 頁，先查附錄定義，使用匿名或清楚標示的假設家庭。這次英文短報告須在相同家庭上比較兩種方法，交一張比較表、分歧個案及修訂理由。','See page 2 and the appendix definitions. Use anonymous or explicitly hypothetical households. For this short English report compare two methods on the same households. Include a table, disagreements and the reasons for revisions.'],
  check:['每欄列一種方法，每列一戶。以同一戶改一項輸入，預測再重算結果。兩法沒有分歧時，設計接近判斷分界的家庭再試。檢查全文有沒有把適合飼養寫成實際會飼養。','Give each approach a column and each household a row. Change one input, predict the effect and recalculate. If both agree throughout, test a borderline household. Do not equate readiness with actual ownership.']
 },
 {
  key:'team', stage:'solo', id:'h8w3', ref:'IM²C 2026', source:'https://immchallenge.org/wp-content/uploads/2026/06/2026_IMMC_Problem.pdf',
  title:['大範圍野生動物保護','Protecting Wildlife at Scale'],
  scope:['按原卷完成全部七項。① Etosha 的保育優先次序與可量度的保護定義。② 考慮地域、不確定性和資源限制的部署。③ 各時段的保護程度與人手。④ 改變假設及資源。⑤ 優點及限制。⑥ 遷移到另外兩個位於不同洲的保護區，說明保留結構、更改輸入、校準資料與預期差異。⑦ 給 IMMC 的非技術信。','Complete all seven tasks. 1. Define and measure protection for Etosha’s priorities. 2. Plan deployment under geographic constraints, uncertainty and limited resources. 3. Quantify protection over time and staffing needs. 4. Vary assumptions and resources. 5. Discuss strengths and limitations. 6. Adapt to two other reserves on different continents, identifying fixed structure, modified inputs, calibration data and expected differences. 7. Write a nontechnical letter to the IMMC.'],
  data:['原題第 4 頁有地圖連結，第 5 頁起有參考資料。另列資料來源、適用地區和年份。把模擬情境及自行設定的數字逐項標明。','Map links are on page 4. Reference data start on page 5. Record the source, region and year of additional data. Label simulated scenarios and assumed inputs.'],
  delivery:['第 2–3 頁的交件要求適用於此題。英文 PDF，摘要 1 頁、目錄 1 頁、非技術信 2 頁、正文最多 20 頁，共不超過 24 頁。字體至少 12 pt，A4 邊距至少 1.5 cm 或 Letter 至少 0.6 吋。參考文獻、附錄及適用的 AI 使用報告另計。','Follow pages 2–3 for this paper. English PDF with one summary page, one contents page, a two-page nontechnical letter and up to 20 solution pages, at most 24 pages in all. Use at least 12 pt and margins of at least 1.5 cm on A4 or 0.6 in on Letter. References, appendices and any required AI use report are outside the cap.'],
  check:['由決策信倒讀。每個數字能指出原題小問、正文頁碼、資料行或假設嗎？交換一項關鍵輸入和規則，核對隊友重算結果。列明尚未解答的部分。','Read back from the letter. Trace each number to its prompt, solution page and data row or assumption. Exchange inputs and a rule for one key result and compare independent calculations. Itemise any unanswered parts.']
 },
 {
  key:'team', stage:'alternate', id:'k2zs', ref:'IM²C 2019', source:imAU(2019),
  records:[
   ['聯合國 · 11 月 15 日全球人口達 80 億。這是里程碑日期。','UN · The global population reached eight billion on 15 November, a milestone date.','https://www.un.org/en/desa/world-population-hits-8-billion-people'],
   ['FAO · 農業用地 47.81 億公頃，其中耕地及永久作物地共 15.73 億公頃，永久草地和牧場 32.08 億公頃。','FAO · Agricultural land totalled 4,781 million ha, including 1,573 million ha of cropland and 3,208 million ha of permanent meadows and pastures.','https://www.fao.org/statistics/highlights-archive/highlights-detail/land-statistics-2001-2022.-global--regional-and-country-trends/'],
   ['FAO · 人均每日膳食能量供應 2,985 千卡。統計的是供應量。','FAO · Daily dietary energy supply was 2,985 kcal per person. This measure describes availability.','https://www.fao.org/statistics/highlights-archive/highlights-detail/food-balance-sheets-2010-2022-global-regional-and-country-trends/'],
   ['UNEP · 零售、餐飲和家庭合共浪費約 10.5 億噸食物。質量包括不能食用的部分。','UNEP · Retail, food services and households wasted about 1.05 billion tonnes of food, including inedible parts.','https://www.unep.org/en/news-and-stories/press-release/world-squanders-over-1-billion-meals-day-un-report'],
   ['WHO · 約 22 億人缺乏安全管理的飲用水服務。指標衡量服務覆蓋。','WHO · About 2.2 billion people lacked safely managed drinking water. This is a service coverage measure.','https://www.who.int/news/item/15-02-2024-who-releases-guidelines-and-tools-to-enhance-small-water-supplies']
  ],
  title:['地球可持續供養多少人？','How many people can Earth sustain?'],
  scope:['完成全部三問。分析現況下的主要限制，建立並分析自己的模型估算現時承載量，再說明未來情境和可行的提升方法。引用現成研究時，交代自行建立與檢驗了甚麼。','Complete all three tasks. Identify present constraints, develop and analyse your own model of present carrying capacity and consider practical ways to raise it under future conditions. Distinguish your own work from cited studies.'],
  data:['採用澳洲 IM²C 保存的國際賽原題。只讀題文及詞彙表，賽前及賽中勿開評語。題目沒有指定數據表。限定資料年份、地域及計量單位，逐項標明原始來源和自行設定的情境。','Use the international brief archived by IM²C Australia. Read only the task and glossary, avoiding commentary before and during the trial. No data table is prescribed. Define year, geographic scope and units. Identify each source and any assumptions made for scenarios.'],
  delivery:['原卷要求一頁摘要、最多二十頁解答，合共不多於二十一頁。正文內引用來源，完整書目與附錄置於解答後，另計頁數。校內演練交完整英文論文。','Use a one-page summary and up to 20 solution pages, at most 21 in all. Include in-text citations. References and appendices follow the solution and are excluded from the cap. Submit a complete English paper for this trial.'],
  check:['逐問核對現況與未來的資料年份、計量單位和結論。讓隊友單靠資料與規則重算一項估計。指出哪些改變源於資料，哪些源於假設。','Check the year, units and findings for present and future cases. Ask a teammate to reproduce an estimate using only the data and rules. Separate changes driven by data from those driven by assumptions.']
 },
{
  key:'m1',stage:'demo',id:'f2hu',ref:'HiMCM 2022 B',source:hi(2022,'B'),
  file:'https://www.contest.comap.com/highschool/contests/himcm/2022_Problems/2022_HiMCM_Data.xlsx',
  title:['兩條曲線，哪條可信？','How far can we trust two curves?'],
  scope:['第 1b–c 問。用多個模型描述 CO₂，推算 2100 年及檢視 2050 年可否達到 685 ppm。若未達，說明何時會達到或為何無法判斷。','Q1b–c. Fit multiple descriptions of atmospheric CO₂. Forecast 2100 and test whether 685 ppm is reached by 2050. If not, estimate when it is reached or explain why it cannot be determined.'],
  data:['查 CO2 Data Set 1 或原卷第 3 頁。每列是該年三月讀數，單位 ppm。Temps Data Set 2 留待第 2 問。','Use CO2 Data Set 1 or page 3. These are March values by year in ppm. The temperature sheet is for Q2.'],
  steps:[
   ['先遮住 2021 年。以 2020 年數值不變作基準。另一方法是把 2019 到 2020 的增量延續一年。','Cover 2021. Use an unchanged 2020 value as the baseline. For a second rule carry the 2019 to 2020 increment forward one year.'],
   ['從原表讀出 411.66 和 414.24。增量為 2.58 ppm，故第二個估計是 416.82 ppm。揭開 2021 年的 416.45 ppm，計算兩個絕對誤差。','Read 411.66 and 414.24 from the sheet. The increment is 2.58 ppm, giving 416.82 ppm. Reveal 416.45 ppm for 2021 and calculate both absolute errors.'],
   ['把測試年份向前移，預測時只用較早的數據。再用原表多年資料分別擬合直線和另一條有理由的曲線，檢查長期外推和首次過線年份。','Move the test year back and use only earlier data. Fit a line and another justified curve to the full series, then check long-run projections and the first crossing year.']
  ],
  check:['基準差 2.21 ppm，增量法差 0.37 ppm。只試一年不足以支持數十年外推。把兩條預測線延長，指出何時開始明顯分歧。','The baseline misses by 2.21 ppm and the increment rule by 0.37 ppm. One test year cannot validate a decades-long forecast. Find when the projections diverge materially.'],
  sentence:'The increment rule missed March 2021 by 0.37 ppm versus 2.21 ppm for persistence. We would test more years before extrapolating to 2100.'
 },
 {
  key:'m1',stage:'solo',id:'x3jb',ref:'MCM 1986 A',source:archive(1986,'A'),
  title:['低潮的水域','The water at low tide'],
  scope:['按原題的低潮量測，在 75 < X < 200、−50 < Y < 150 的範圍內，標示吃水 5 英尺的船應避開的區域。說明未量度的位置可得出甚麼結論。只供歷屆試題練習。','Use the original low-tide observations to mark the area a vessel drawing 5 ft should avoid within 75 < X < 200 and −50 < Y < 150. Explain what can be inferred between measurements. Historical exercise only.'],
  data:['原卷表下有賽後評語。先用以下原題數據，完成初稿才查原卷。平面座標用碼，深度用英尺。','The original includes commentary below the table. Use these original observations first and consult the full page after drafting. Coordinates are in yards and depths in feet.'],
  rows:'X (yd),Y (yd),Z (ft)\n129,7.5,4\n140,141.5,8\n108.5,28,6\n88,147,8\n185.5,22.5,6\n195,137.5,8\n105.5,85.5,8\n157.5,-6.5,9\n107.5,-81,9\n77,3,8\n162,-66.5,9\n162,84,4\n117.5,-38.5,9',
  check:['留起一個測點，看你的估計差多少英尺。再另選測點或改動量測精度，檢查邊界是否移動。圖上保留單位及不確定區。','Hold out a reading and measure the error in feet. Change the held-out point or measurement precision and check whether the boundary moves. Include units and uncertain areas on your map.']
 },
 {
  key:'m1',stage:'alternate',id:'y3hm',ref:'MCM 2008 A',source:annual(2008),
  title:['佛羅里達海岸的變化','Changes on the Florida coast'],
  scope:['只讀 A 題。選一個沿海都會區，估算未來五十年每十年的海岸影響，提出應對方式。節選交一張五期表和一段英文，完整題需考慮全州海岸。','Read only A. For one coastal metropolitan area estimate impacts at ten-year intervals over fifty years. Recommend a response. Submit five rows and a paragraph here. The full question concerns the state coastline.'],
  data:['可查 NOAA 測潮站的相對海平面紀錄及地方高程資料。交代基準面、基準年份、冰體所在位置和資料限制。','Use a NOAA tide station and local elevations, documenting vertical datum, reference year, ice location and data limitations.'],
  check:['區分漂浮海冰和陸地冰的影響。沿岸相對水位還受地面升降影響。用早期數據預測較後一次實測，再說明五十年外推的不確定性。','Distinguish floating sea ice from land ice. Relative water levels also reflect land movement. Check a later observation using earlier data before discussing uncertainty over fifty years.']
 },
 {
  key:'m1',stage:'repeat',id:'q6zf',ref:'MCM 2012 A',source:annual(2012),
  title:['一棵樹的葉子有多重？','How heavy are the leaves on one tree?'],
  scope:['只讀 A 題最後一個分問。估計全樹葉片總重量，說明它與樹木大小有甚麼關係。','Use only the final bullet of A. Estimate total leaf mass for a tree and investigate how it relates to tree size.'],
  data:['交代量度方法或公開數據來源。記下樹種、尺寸、量度季節和重量單位，說明鮮重或乾重。','Describe measurements or public data. Record species, size, season, mass units and whether leaves were weighed fresh or dry.'],
  check:['留一棵樹或一批樣本核對。比較簡單基準與所選方法的重量誤差，再問不同樹種是否適用。','Set aside one tree or batch. Compare mass errors against a simple baseline. Consider whether the result holds across species.']
 },
{
  key:'m3',stage:'demo',id:'z4hg',ref:'IM²C 2022',source:imAU(2022),
  figure:'https://www.immchallenge.org.au/files/2022_IMMC_Problem_figures.pdf',
  title:['最後一位乘客何時坐好？','When is the last passenger seated?'],
  scope:['第 1、2a 問。建立登機及落機計時方法。按圖 1 比較隨機、分區不同次序和按座位登機的平均時間與第 5、95 百分位。','Q1 and 2a. Model boarding and disembarking times. Use Figure 1 to compare boarding at random, in different section orders and by seat, reporting the mean and the 5th and 95th percentiles.'],
  data:['用原卷的機艙圖。以下行李、入座、通道延誤時間是假設，正式比較要另外交代依據。','Use the cabin plan in the brief. The delays below are assumed. Justify times for luggage, seating and aisle delays before comparing the full cabin.'],
  steps:[
   ['先畫一行兩位乘客，假設先後用同一段通道。甲在第 0 秒到達，放行李 6 秒，入座 2 秒。乙在第 3 秒到達，不帶行李，入座需 2 秒。','Sketch two passengers sharing one aisle segment in sequence. A arrives at 0 s, stows a bag for 6 s and sits in 2 s. B arrives at 3 s without luggage and takes 2 s to sit.'],
   ['乙開始的時間取到達和通道騰空兩者較晚的一個。甲在第 8 秒完成，乙等 5 秒，在第 10 秒完成。若有人未依次入座，另加一次讓位延誤。','B starts at the later of arrival and aisle clearance. A finishes at 8 s, so B waits 5 s and finishes at 10 s. Add a seat interference delay if someone boards out of order.'],
   ['把同一批乘客和行李換序再跑。每種安排用相同的隨機輸入，記下種子及次數。落機時另列起身、取物、離開的順序。','Reorder the same passengers and bags. Use common random inputs and record seeds and replications. For disembarking, separately sequence standing, retrieving bags and leaving.']
  ],
  check:['若甲的行李耗時減至 2 秒，甲於第 4 秒完成，乙等 1 秒，兩人共用 6 秒。多次試驗按總時間排序，註明百分位算法。','If stowing takes A just 2 s, A finishes at 4 s. B waits 1 s and finishes at 6 s. Sort trial totals and state how you calculate percentiles.'],
  sentence:'Reducing the first delay by four seconds cut the two-passenger example from 10 s to 6 s. We need repeated full-cabin trials to compare boarding policies.'
 },
 {
  key:'m3',stage:'solo',id:'c2rg',ref:'HiMCM 2025 A',source:hi(2025,'A'),
  title:['樓層平面圖','Floor plans'],
  scope:['第 2–4 問。從圖 1 的兩人、六房、兩出口開始。另設至少兩個不同樓層、平面和使用者的例子，比較人數、起點、次序與完成時間。再試延誤等限制及科技的影響。僅作數學練習。','Q2–4. Start with two responders, six rooms and two exits in Figure 1. Design at least two further layouts varying floors, floor plans and occupants. Compare staffing, starts, orders and completion times. Consider delays and technology. Mathematics exercise only.'],
  data:['只用假設平面及題內條件，列出時間來源和未確定的範圍。','Use hypothetical layouts and the supplied conditions. Document timing sources and uncertain ranges.'],
  check:['列出一次演算的完整時間表。查漏房間、重複計時及並行活動。重做多次，核對平均完成時間及延誤時的結果。','Trace one complete timeline. Check for missing rooms, double counting and simultaneous tasks. Repeat and compare average completion times and delayed cases.']
 },
 {
  key:'m3',stage:'alternate',id:'a5jk',ref:'MCM 2005 B',source:annual(2005),
  title:['收費廣場','Toll plazas'],
  scope:['只讀 B 題。界定表現好壞，比較每條來線一個收費亭與其他配置，說明繁忙程度如何影響選擇。','Read B only. Define performance and compare one tollbooth per incoming lane with other layouts. Explain when traffic levels change your choice.'],
  data:['註明來車、付款時間和匯流資料的來源。沒有觀測值時請標記假設。','Identify the source of arrival, payment and merging times. Label hypothetical inputs.'],
  check:['用相同車流試兩種配置，核對進場數、離場數及剩餘車數是否吻合。分開付款前後的延誤。','Use the same traffic for both layouts. Reconcile arrivals, departures and vehicles left. Separate delays before and after payment.']
 },
 {
  key:'m4',stage:'demo',id:'h6zr',ref:'HiMCM 2023 A',source:hi(2023,'A'),
  title:['蒲公英會擴散到哪裏？','Where will dandelions spread?'],
  scope:['第 1 問。從地塊旁一株結籽蒲公英出發，預測 1、2、3、6、12 個月後的擴散，比較不同氣候。','Q1. Start with one seed-bearing plant beside the plot. Forecast spread after 1, 2, 3, 6 and 12 months under different climates.'],
  data:['原卷提供情境和參考資料。以下只是演算用的假設格數。若要對應真實氣候，須另查當地資料。','Use the setting and references in the brief. The counts here are illustrative. Obtain local data to connect scenarios to actual climates.'],
  steps:[
   ['把 1 公頃畫成 100 個等面積方格，記錄月末有蒲公英的格數。起初地內為 0 格，母株在地外。','Divide a hectare into 100 equal cells. Record occupied cells at each month end. Start with zero inside, since the original plant is outside.'],
   ['假設首月新增 8 格，第二個月新增 5 格、消失 2 格。只算新佔用的空格，第二個月共有 8 + 5 − 2 = 11 格。','Suppose 8 cells are colonised in month one. Month two adds 5 and loses 2. Count only newly occupied cells among the additions. The second month ends at 8 + 5 − 2 = 11.'],
   ['每月更新格數與位置，限制在 0 至 100。把氣候對新增及消失的影響分開改動。用相同初始位置比較五個指定時點。','Update counts and locations each month, keeping totals between 0 and 100. Vary climate effects on additions and losses separately. Compare the five required dates from identical initial locations.']
  ],
  check:['每格 100 m²。11 格表示有植株出現的格子共 1,100 m²。同一格可能有一株或多株，單憑佔用格數無法推斷株數或實際覆蓋面積。若第二個月只新增 2 格並消失 2 格，仍有 8 格。標出格子位置，判斷擴散方向。','Each cell covers 100 m². Eleven occupied cells span 1,100 m². A cell can contain one or many plants, so occupancy alone cannot determine the plant count or actual cover. With two new cells and two losses in month two, eight remain. Map their locations to identify the direction of spread.'],
  sentence:'Our illustration gives 11 occupied cells after two months versus 8 with slower spread. These counts measure occupied grid cells, not actual leaf cover.'
 },
 {
  key:'m4',stage:'solo',id:'u5kf',ref:'HiMCM 2022 A',source:hi(2022,'A'),
  title:['蜂群有多大？','How large is a colony?'],
  scope:['第 1–2 問。估算一個蜂群的數量隨時間如何變化，改變多個因素，指出哪一個影響最大。只改一項屬節選。第 3 問留作延伸。','Q1–2. Estimate the population of a honeybee colony over time. Vary multiple factors and identify the strongest influence. A one-factor trial is only an excerpt. Leave Q3 for further work.'],
  data:['原題列出參考範圍。註明季節和時間單位，以及每個另查數值的來源。','The brief gives reference ranges. Record season, time unit and sources of supplementary values.'],
  check:['重算兩個時點，檢查數量不能為負。保持起始條件和觀察期限相同，以可比較的改動幅度重做排序。','Recompute two dates and check nonnegative counts. Repeat the ranking for comparable changes using the same start and horizon.']
 },
 {
  key:'m4',stage:'alternate',id:'b7zy',ref:'ICM 2005 C',source:annual(2005),
  title:['資源還有多少？','How much remains?'],
  scope:['只讀 C 題第 1 問。自選有全球歷史資料的資源，根據存量、發現量和消耗量，估算長期耗竭或劣化。','Read C, Q1 only. Choose a resource with global records and study long-term depletion or degradation from stocks, discoveries and consumption.'],
  data:['確認各資料表的年份、資源定義、儲量口徑與計量單位。','Verify years, resource definitions, reserve definitions and units across sources.'],
  check:['以一個已知年份作起點再算一年。若與公布數值不符，先查資料修訂或分類改變。','Recompute a year starting from a known stock. Check for revisions or reclassification if the result differs from published data.']
 },
{
  key:'m5',stage:'demo',id:'t7cd',ref:'MCM 2016 A',source:annual(2016)+'2016_MCM_Problem_A.pdf',
  title:['浴缸平均水溫夠用嗎？','Is mean water temperature enough?'],
  scope:['先估平均水溫與耗水量，再問哪些位置會有差異。完整原題還要求時空溫度分布，以及缸形、人體及泡沫等因素的影響。','Estimate the mean and water use, then ask where the temperature may differ. The full problem also calls for space–time variation and effects of geometry, the bather and bubbles.'],
  data:['課堂假設水已注滿，等量流入和溢出，完全混合，暫忽略室內散熱。所有數字只作演算。','For this calculation assume a full tub, equal inflow and overflow and instant mixing. Ignore heat lost to the room. All quantities are illustrative.'],
  steps:[
   ['取 100 L 水，起始 35°C，流入水 40°C，流速 2 L/min。每分鐘換掉的比例約 0.02。若當下均溫是 T，升溫率為 0.02 × (40 − T) °C/min。','Start with 100 L at 35°C and water entering at 40°C and 2 L/min. The exchange rate is 0.02 per minute. At mean temperature T the warming rate is 0.02 × (40 − T) °C/min.'],
   ['第一分鐘起點升溫率 0.1°C/min。用起點變化率估算一整步，得 35.1°C。改做兩個半分鐘步，第二步前先更新均溫。','Initially the rate is 0.1°C/min. One step using the initial rate gives 35.1°C after a minute. Repeat using two half-minute steps and update the rate between them.'],
   ['分開記錄溫度及總入水量。想知道近水龍頭和遠端是否同溫，須分區記錄水溫及區間交換。','Track temperature separately from total inflow. To compare the inlet with the far end, record local temperatures and exchange between zones.']
  ],
  check:['半步到 35.05°C，再加 0.5 × 0.02 × 4.95 = 0.0495°C，得到 35.0995°C。總入水量仍是 2 L。步長差小只能核對計算，不能證明混合均勻。','The first half-step gives 35.05°C. Add 0.5 × 0.02 × 4.95 = 0.0495°C for 35.0995°C. Total inflow is still 2 L. Agreement tests the step size, not the mixing assumption.'],
  sentence:'Halving the time step changed our one-minute estimate by 0.0005°C. Both calculations used 2 L, but neither establishes uniform heating.'
 },
 {
  key:'m5',stage:'solo',id:'w6fg',ref:'HiMCM 2018 B',source:hi(2018,'B'),
  title:['智能家居溫控','Smart home climate control'],
  scope:['第 1 問。設計單區溫控系統，解釋它如何應對不規則行程及不同使用者。討論利弊，與至少兩套現有智能溫控系統比較。第 2 問多區留作延伸。','Q1. Design a single-zone system and explain how it accommodates irregular schedules and different occupants. Discuss benefits and drawbacks and compare with at least two existing smart climate systems. Leave multiple zones in Q2 for later.'],
  data:['採用假設作息，列出天氣資料、室內偏好及兩套系統的公開資料來源。毋須輸入真實行程。','Use hypothetical routines. Cite weather inputs, indoor preferences and public documentation for both systems. Omit personal schedules.'],
  check:['在相同天氣和住戶作息下比較舒適程度及能源用量。核對初值、變化率和單位。若逐步推算，減半步長檢查差異。','Compare comfort and energy use for identical weather and routines. Check initial conditions, rates and units. If stepping in time, halve the step and compare.']
 },
 {
  key:'m5',stage:'alternate',id:'d9jf',ref:'MCM 1991 B',source:archive(1991,'B'),
  title:['小鎮一日用水','A town’s daily water use'],
  scope:['用第 1 頁表 1，估算全日各時段的出水率和總用水量。水泵工作期間亦要估算。只讀第 1 頁題文和水位表。','Use Table 1 on page 1 to estimate the rate of water use throughout a day and the daily total, including pumping intervals. Read only the question and data on page 1.'],
  data:['時間以秒記錄，水位以 0.01 英尺記錄。查原題水缸尺寸、水位精度和輸出單位。','Time is in seconds and level in hundredths of a foot. Check the tank dimensions, measurement precision and output units in the brief.'],
  check:['記錄日界，勿把超出一天的讀數全數相加。用容積變化核對無補水時段的出水量。另列補水時無法直接量度的部分。','State the day boundary and handle observations beyond it. Reconcile changes in volume during periods with no pumping. Distinguish quantities that cannot be measured during pumping.']
 },
 {
  key:'m6',stage:'demo',id:'j6rm',ref:'IM²C 2023',source:'https://immchallenge.org/wp-content/uploads/2026/09/2023_IMMC_Problem.pdf',
  title:['怎樣比較兩種土地用途？','How should we compare two land uses?'],
  scope:['第 1–2 問和圖 1、2。定義可計算的好壞準則，至少比較兩個原題選項，交代短期與長期的成本和效益。','Q1–2 and Figures 1–2. Define a quantitative decision criterion. Compare at least two listed uses and address both near- and long-term costs and benefits.'],
  data:['從地圖及地形資料核對範圍，另查成本及收益的單位。以下是教學假設的淨效益分數，兩期使用同一個百分制。','Check the parcel on the maps and terrain data, then source costs and returns with units. The net benefit scores below are illustrative, using one 100-point scale for both periods.'],
  steps:[
   ['選農作和太陽能兩個方案。先列一次性投入和日後回報，避免把同一項收益計入兩次。','Choose crops and a solar array. Separate initial investment from later returns and avoid counting a benefit twice.'],
   ['假設短、長期分數分別為農作 (80, 50) 和太陽能 (40, 90)。兩期各佔一半時，兩者均為 65。','Assume short- and long-term scores of (80, 50) for crops and (40, 90) for solar. Equal weighting gives both 65.'],
   ['問決策者願意給長期效益多少比重。改成 70%，重算並說明哪一個價值判斷令排序改變。','Ask how much weight the decision maker places on long-term benefits. Set it to 70%, recompute and identify which preference changed the ranking.']
  ],
  check:['農作 0.3 × 80 + 0.7 × 50 = 59。太陽能 0.3 × 40 + 0.7 × 90 = 75。若長期比重低於一半，排序相反。正式比較要用有依據的分值及可行區域。','Crops score 0.3 × 80 + 0.7 × 50 = 59. Solar scores 0.3 × 40 + 0.7 × 90 = 75. The ranking reverses below 50% long-term weight. Justify scores and usable area before applying the method.'],
  sentence:'With a 70% long-term weight, solar leads 75 to 59 under our assumptions. Crops lead when that weight falls below 50%.'
 },
 {
  key:'m6',stage:'solo',id:'m4wy',ref:'IM²C 2021',source:'https://www.comap.org/component/zoo/?element=71992483-3d3b-47dc-a146-3c901bdea04f&format=raw&item_id=3343&method=download&task=callelement',
  title:['2018 年女單大滿貫','The 2018 women’s singles majors'],
  scope:['第 1 問。根據四項大滿貫賽果選出 2018 年表現最佳的女單球員，說明考慮因素、選擇理由和結果。','Q1. Identify the best women’s singles player in 2018 based on four Grand Slam tournaments. Explain your factors, choice and findings.'],
  data:['只用原卷第 4–6 頁的 2018 賽果作本次比較。抄寫時保留賽事、輪次、球員及原表頁碼。','Base the classroom comparison on the results on pages 4–6. Keep tournament, round, player and source page when transcribing.'],
  check:['核對兩名球員所有輪次。換一套合理準則，檢查第一名和並列情況。指出哪項假設最可能令你改選。','Audit all rounds for two players. Test another reasonable criterion, including ties. Which assumption is most likely to change the winner?']
 },
 {
  key:'m6',stage:'alternate',id:'l9yw',ref:'HiMCM 2024 A',source:hi(2024,'A'),
  file:'https://www.contest.comap.com/highschool/contests/himcm/2024_Problems/HiMCM_Olympic_Data.xlsx',
  title:['奧運項目','The Olympic programme'],
  scope:['第 3 問。自訂評估依據，測試至少三個在 2020、2024 或 2028 增減的項目，以及至少三個自 1988 或更早一直保留的項目。選多種項目，說明與現況的吻合程度及可否推廣。','Q3. Define your criteria. Test at least three additions or removals in 2020, 2024 or 2028 and at least three continuous inclusions since 1988 or earlier. Vary the examples and discuss agreement with current status and wider applicability.'],
  data:['查官方試算表 data，分清運動、分項及小項。其餘資料註明來源和採用年份。','Consult the official data sheet. Distinguish sport, discipline and event. Source and date any additional evidence.'],
  check:['逐項核對納入或取消的年份。先訂準則再查現況，逐一解釋不同意原決定的項目。','Check each inclusion or removal year. Set criteria before comparing with actual decisions and explain any disagreements.']
 },
{
  key:'e1',stage:'demo',id:'g6pv',ref:'IM²C 2025',source:'https://immchallenge.org/wp-content/uploads/2026/06/2025_IMMC_Problem.pdf',
  title:['跨洲聯賽如何安排？','Scheduling a global league'],
  scope:['第 1–3 問。選運動及 20 隊，除南極洲外每洲至少兩隊，賽季 8–9 個月。比較比賽場數、旅程與公平，然後加入四隊。以下只示範配對核對，完整原問須產生全季賽程並交代可持續性與地域代表性。','Q1–3. Choose a sport and 20 teams with at least two per continent excluding Antarctica. Plan an 8–9 month season. Compare match counts, travel and fairness, then add four teams. This excerpt checks pairings. The full tasks require a season schedule and evidence on sustainability and representation.'],
  data:['從原卷附錄核對條件。找城市位置和旅程時間的公開資料，分開直線距離和實際旅程。','Check conditions against the appendix. Source city locations and travel time, distinguishing straight-line distance from actual journeys.'],
  steps:[
   ['把每隊畫成一點，兩隊交手一次便連一條線。先假設所有隊彼此交手一次。每隊要連到另外 19 隊。','Draw a point per team and join each pair that meets. Assume every pair plays once. Each team then has 19 opponents.'],
   ['按球隊相加時，每場都在兩端計過。20 隊共 20 × 19 ÷ 2 = 190 場。若每隊每輪打一場，便有 19 輪，每輪 10 場。','Each game is counted at both ends. Twenty teams give 20 × 19 ÷ 2 = 190 games. With every team playing once per round this takes 19 rounds of 10 games.'],
   ['換成 24 隊重算。再排一輪，檢查每隊只出現一次。把主客場和日曆加回去，比較最長旅程、休息日和對手強弱。','Recompute with 24 teams. Draft one round and check each team appears once. Add venues and dates, comparing longest trips, rest days and opponent strength.']
  ],
  check:['24 隊共 276 場，每隊 23 場，比原來多 86 場總賽事。場數相同並不能確保旅程公平，也未證明需要全部場次才可分勝負。','For 24 teams there are 276 games, 23 per team and 86 additional games overall. Equal counts alone establish neither travel fairness nor the number of games needed to identify a winner.'],
  sentence:'A single round robin grows from 190 to 276 games. We would compare travel and rest before recommending a full schedule.'
 },
 {
  key:'e1',stage:'solo',id:'q2pd',ref:'MCM 2011 B',source:annual(2011),
  title:['同時通訊','Simultaneous users'],
  scope:['只讀 B 題。半徑 40 英里的平坦圓形地區，最少要多少中繼站才能支援 1,000 名同時使用者？改為 10,000 名，再討論山地遮擋。','Read B only. How many repeaters are needed at minimum to serve 1,000 simultaneous users in a flat circular region of radius 40 miles? Repeat for 10,000 and discuss mountainous obstructions.'],
  data:['按原題核對頻段、收發間距、PL 音調和干擾條件。額外距離或容量假設須解釋。','Check the specified spectrum, transmit–receive separation, PL tones and interference conditions. Justify any assumed distances and capacity.'],
  check:['畫出連接或衝突關係，逐項核對覆蓋、容量和頻率限制。沒有下界或排除更小方案的證據，請只稱為可行方案。','Show connections or conflicts and check coverage, capacity and frequency restrictions. Without a lower bound or evidence ruling out smaller designs, claim feasibility only.']
 },
 {
  key:'e2',stage:'demo',id:'v4dz',ref:'MCM 2014 A',source:annual(2014),
  title:['行車線規則與個人選擇','Lane rules and individual choices'],
  scope:['A 題節選。在兩種繁忙程度下比較個人守規則和統一控制，考慮其他規則。完整原題亦問改成靠左行車時有何影響。','Excerpt from A. Compare individual compliance and coordinated control under light and heavy traffic. Consider other rules. The full problem also asks about left-hand traffic.'],
  data:['以下用兩人假設延誤，作策略互相影響的數學例子。並無實測交通數據。','The two-person delays below are hypothetical and illustrate interacting choices. No traffic data were measured.'],
  steps:[
   ['設兩人同時選擇等候或爭先。繁忙時假設同等各延誤 4 秒、同爭各 7 秒。一人爭、一人等時，分別延誤 2 秒和 8 秒。','Two players choose to wait or compete. In heavy traffic assume both waiting costs 4 s each and both competing costs 7 s each. If only one competes, that player loses 2 s and the other loses 8 s.'],
   ['固定對方選擇。對方等候時，自己比較 4 與 2。對方爭先時，自己比較 8 與 7。哪一項每次都較快？再相加比較群體總延誤。','Fix the other choice. If the other waits, compare 4 with 2. If the other competes, compare 8 with 7. Which action is quicker in either case? Add both delays to compare totals.'],
   ['改為較空閒的假設，兩人同等各 1 秒、同爭各 3 秒，只有一人爭先時兩人各 2 秒。重做比較，再問統一規則的作用。','For light traffic let both waiting cost 1 s each, both competing 3 s each and mixed choices 2 s each. Repeat the comparison and reconsider coordinated control.']
  ],
  check:['繁忙時各自爭先共 14 秒，協調等候共 8 秒。空閒時等候對兩人各自較好，同等共 2 秒。結果依賴假設的延誤，不能直接推論道路實況。','With heavy traffic both competing costs 14 s overall versus 8 s for coordinated waiting. With light traffic each prefers waiting, at a combined 2 s. These conclusions depend on assumed delays.'],
  sentence:'In our heavy-traffic example, coordinated waiting cuts total delay from 14 s to 8 s. The benefit disappears when both already prefer to wait.'
 },
 {
  key:'e2',stage:'solo',id:'b3wv',ref:'MCM 2009 A',source:annual(2009),
  title:['迴旋處的選擇','Choosing a traffic circle design'],
  scope:['只讀 A 題。界定目標，比較不同優先權或交通燈安排，以例子說明何時選哪一種。若建議交通燈，交代如何決定綠燈秒數。完整原卷另有技術摘要。','Read A only. State objectives and compare priority or traffic signal arrangements. Illustrate which conditions favour each. If recommending signals, explain how to choose green times in seconds. The full problem also requests a technical summary.'],
  data:['註明入口、流量和時段的資料或假設。以同一組條件比較各方案。','Document inputs or assumptions on entrances, flows and timing. Compare options under the same conditions.'],
  check:['檢查進出車數和等候人數，說明一方的行動會否改變另一方的選擇。用等候或流量解釋也可以。','Reconcile arrivals, exits and queues. Ask whether one user changes another’s choice. Explanations based on waiting or flow are welcome.']
 }
]
