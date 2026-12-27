// Classroom examples, separate from the past-paper bank. Each entry starts
// from a short question and reveals the reasoning only on request.
export const warmups={
 '1.1':{
  topic:['把模糊的要求改寫成問題','Turn a vague request into a question'],
  ask:['「午飯排隊太久」能直接交給電腦計算嗎？食堂經理只有兩位職員，可選一條隊或兩條隊。','Can a computer calculate “the lunch queue is too long”? A cafeteria manager has two staff and can use one line or two.'],
  check:['把選項寫在同一張表。經理要在相同來客和人手下，選出平均等候時間較短的安排。若假設每人都要一分鐘，先查看有沒有人只需取餐。','Compare the layouts using the same arrivals and staff. The manager wants the shorter mean wait. If you assume everyone needs one minute of service, check for customers who only collect a meal.']
 },
 '2.1':{
  topic:['手算一行，再寫程式','Check one row before coding'],
  ask:['每位顧客需要 45 秒。一名職員連續工作 6 分鐘，能完成 9 人的服務嗎？先估算，再寫成同一單位。','Each customer needs 45 seconds. Can one worker serve nine people in six minutes? Estimate first and put both times in the same unit.'],
  check:['6 × 60 = 360 秒，只夠 360 ÷ 45 = 8 人。程式用整除 360 // 45。把可用時間減到 359 秒，輸出會變成 7。','Six minutes gives 360 seconds, enough for 360 ÷ 45 = 8 customers. Use integer division 360 // 45. At 359 seconds the result drops to 7.']
 },
 '3.1':{
  topic:['缺值會改變分母','Missing data change the denominator'],
  ask:['三次等候記錄是 2 分鐘、未記錄、4 分鐘。能報告平均等候 2 分鐘嗎？','Three waits are logged as 2 minutes, missing and 4 minutes. Can you report a mean of 2 minutes?'],
  check:['兩筆有效資料的平均是 (2 + 4) ÷ 2 = 3 分鐘。缺值若填 0 才得到 2 分鐘。保留缺值標記，兩個方案都用有配對記錄的時段來比較。','The two observed waits average (2 + 4) ÷ 2 = 3 minutes. A mean of 2 assumes zero for the missing wait. Keep it marked missing and compare plans in periods where both were observed.']
 },
 '5.2':{
  topic:['縮短時間窗，觀察平均速率','Shrink the window and watch the average rate'],
  ask:['注水量為 $V(t)=t^2$ 公升，$t$ 以分鐘計。由第 2 分鐘開始，分別量 1 分鐘和 0.1 分鐘的平均注水速率。時間再縮短會怎樣？','The volume added is $V(t)=t^2$ litres, with $t$ in minutes. From minute 2, compute the average rate over 1 and 0.1 minutes. What happens in shorter windows?'],
  check:['$((2+h)^2-4)/h=4+h$，其中 $h>0$。兩次得到 5 和 4.1 公升／分鐘。當 $h$ 趨向 0，平均速率趨向 4 公升／分鐘。','For $h>0$, the mean rate $((2+h)^2-4)/h=4+h$ gives 5 and 4.1 litres per minute. As $h$ tends to zero, the rate tends to 4 litres per minute.']
 },
 '7.5':{
  topic:['由速率還原累積量','Recover a total from a rate'],
  ask:['沿用 $V(t)=t^2$，速率為 $2t$ 公升／分鐘。首 2 分鐘的速率圖下是甚麼形狀？','Continue with $V(t)=t^2$. The rate is $2t$ litres per minute. What shape lies under the rate graph in the first two minutes?'],
  check:['三角形的底是 2 分鐘，高是 4 公升／分鐘，面積為 4 公升，與 $V(2)-V(0)$ 相符。','The triangle has base 2 minutes and height 4 litres per minute. Its area is 4 litres, agreeing with $V(2)-V(0)$.']
 },
 '4.4':{
  topic:['由兩行表格寫出矩陣','Turn two rows into a matrix'],
  ask:['一共有 5 包物料，每小包重 1 公斤、每大包重 2 公斤，合重 8 公斤。以 $x,y$ 依次代表小包和大包數。兩條方程各記錄甚麼？','Five packs weigh 8 kg in total. Small packs weigh 1 kg and large packs 2 kg. Let $x,y$ count small and large packs. What does each equation record?'],
  check:['第一行算包數，第二行算重量。$x+y=5$，$x+2y=8$。相減得到 $y=3$，代回得 $x=2$。把每行的係數乘以相應包數再相加，便是 $\\begin{pmatrix}1&1\\\\1&2\\end{pmatrix}\\binom{2}{3}=\\binom{5}{8}$。','Count packs in the first row and kilograms in the second. Subtract $x+y=5$ from $x+2y=8$ to obtain $y=3$, hence $x=2$. Multiply each row by the counts and sum the products, giving $\\begin{pmatrix}1&1\\\\1&2\\end{pmatrix}\\binom{2}{3}=\\binom{5}{8}$.']
 },
 '7.1':{
  topic:['先圈出符合條件的資料','Restrict the sample before counting'],
  ask:['10 天有 4 天下雨，其中 3 天要加開一班車。已知今天下雨，按這些記錄估計要加車的概率。每次加車花費 80 元，否則花費 0 元，雨天平均多花多少？','It rained on four of ten days. On three of those four days an extra bus ran. Given rain, estimate the probability of an extra bus and the expected extra cost if a run costs $80$ dollars.'],
  check:['只數雨天，概率為 $3/4$。雨天的期望額外成本為 $80\\times 3/4+0\\times 1/4=60$ 元。四天樣本很小，需要更多雨天來驗證。','Restrict the sample to rainy days. The estimate is $3/4$, giving $80\\times 3/4+0\\times 1/4=60$ dollars. Check more rainy days before relying on this small sample.']
 },
 '6.1':{
  topic:['先留出資料才計誤差','Hold data out before measuring error'],
  ask:['先指定最後兩天作測試。基準預測客量為 10、10，候選方法預測 11、15，實際為 12、14。哪一種的平均絕對誤差較小？','Reserve the last two days for testing. Baseline counts are 10 and 10, candidate counts 11 and 15, actual counts 12 and 14. Which has the smaller mean absolute error?'],
  check:['基準平均錯 (2 + 4) ÷ 2 = 3 人，候選方法平均錯 (1 + 1) ÷ 2 = 1 人。若測試兩天都是平日，週末的效果仍未知。','The baseline misses by (2 + 4) ÷ 2 = 3 people on average and the candidate by (1 + 1) ÷ 2 = 1. Two weekday observations leave weekend performance unknown.']
 },
 '9.1':{
  topic:['把「最多」畫成一個區域','Draw a region for an upper limit'],
  ask:['每件甲需 2 小時，乙需 1 小時，合共最多 8 小時。取 $x,y$ 為甲、乙件數，$(3,3)$ 和 $(2,4)$ 哪個安排可行？','Items A and B need 2 and 1 hours each. With at most 8 hours, let $x,y$ count A and B. Which schedule is feasible, $(3,3)$ or $(2,4)$?'],
  check:['在第一象限畫過 $(4,0)$ 與 $(0,8)$ 的直線。原點滿足 $2x+y\\leq8$，所以保留原點一側，連邊界。若每件不可分，區內只取非負整點。前者用 9 小時，後者用 8 小時，只有後者可行。要選最優方案還要知道目標。','Draw the line through $(4,0)$ and $(0,8)$ in the first quadrant. The origin satisfies $2x+y\\leq8$, so keep its side and the line. For whole items, keep only nonnegative integer points in the region. The plans use 9 and 8 hours respectively. Only the second fits. Choosing an optimum still requires an objective.']
 },
 '7.2':{
  topic:['一次抽樣與多次試驗','One draw and repeated trials'],
  ask:['假設每天獨立地有 25% 機會缺貨。用 0 到 1 之間的均勻隨機數，小於 0.25 代表缺貨。首四個數為 0.12、0.76、0.24、0.90，缺貨幾次？','Assume a 25% chance of a shortage each day, independently. Count a shortage when a uniform draw on [0,1) is below 0.25. The first four draws are 0.12, 0.76, 0.24 and 0.90. How many shortages occur?'],
  check:['第 1、3 天缺貨，這一輪比例是 2/4。四天的期望次數是 4 × 0.25 = 1。保留亂數種子，重複多輪並比較每輪缺貨次數的分佈。','Days 1 and 3 give a proportion of 2/4 in this run. The expected count over four days is 4 × 0.25 = 1. Record the seed, repeat runs and compare their shortage counts.']
 },
 '4.1':{
  topic:['先損耗還是先補貨？','Losses before or after restocking?'],
  ask:['原有 20 公斤物料，每日先損耗存量的 10%，再補入 5 公斤。連續兩天各餘多少？','Start with 20 kg. Each day lose 10% of stock, then add 5 kg. Find the stock after one and two days.'],
  check:['按 $x_{n+1}=0.9x_n+5$，先得 23，再得 25.7 公斤。若改成先補貨，第一天就變成 $0.9(20+5)=22.5$ 公斤。','Use $x_{n+1}=0.9x_n+5$ for 23 and then 25.7 kg. Reversing the order gives $0.9(20+5)=22.5$ kg on day one.']
 },
 '4.3':{
  topic:['天氣橫行與車站直欄如何對照？','How do weather rows and station columns agree?'],
  ask:['4.3 的甲站有 30 輛單車，乙站有 60 輛。各有 80% 和 60% 留在原站，其餘去另一站。如果像數學補充 8 的天氣例子那樣用橫行表示出發狀態，要改哪一項？','In 4.3 there are 30 bikes at A and 60 at B. Respectively 80% and 60% stay, with the rest switching. How would you use one row per origin, as in the weather example in Maths 8?'],
  check:['先重溫補充 9 的矩陣乘法。每個出發站的比例和是 1。直欄寫法是 $\\begin{pmatrix}0.8&0.4\\\\0.2&0.6\\end{pmatrix}\\binom{30}{60}=\\binom{48}{42}$。改用橫行時，把向量和矩陣都轉置，調換乘法次序，$(30,60)\\begin{pmatrix}0.8&0.2\\\\0.4&0.6\\end{pmatrix}=(48,42)$。總數仍是 90。','Review matrix multiplication in Maths 9 first. Shares from each origin sum to one. The column form is $\\begin{pmatrix}0.8&0.4\\\\0.2&0.6\\end{pmatrix}\\binom{30}{60}=\\binom{48}{42}$. Transpose both factors and reverse their order for the row form, $(30,60)\\begin{pmatrix}0.8&0.2\\\\0.4&0.6\\end{pmatrix}=(48,42)$. Both totals are 90.']
 },
 '10.1':{
  topic:['在相同時刻比較兩種步長','Compare two steps at the same time'],
  ask:['水量初值 100 公升，流出速率是當時水量的 10% 每小時。每步以起點速率估算，過一小時，用一大步或兩個半步有何分別？','Start at 100 litres. The outflow rate is 10% of current volume per hour. Estimate each step with its initial rate. Compare one hour-long step and two half-hour steps at hour one.'],
  check:['大步剩 100 × 0.9 = 90 公升。半步先剩 95，再剩 95 × 0.95 = 90.25 公升。差 0.25 公升只量度步長影響，要知道真正誤差還需獨立參照。','One step leaves 100 × 0.9 = 90 litres. Half steps leave 95 and then 95 × 0.95 = 90.25 litres. The 0.25-litre gap measures sensitivity to step size. True error needs an independent reference.']
 },
 '8.4':{
  topic:['哪一種偏好會改變排序？','Which preference reverses the ranking?'],
  ask:['兩個指標都已轉為越高越好。甲的速度與安全分為 90、60，乙為 70、80。速度權重為 $w$，安全權重為 $1-w$。哪個權重使兩者打和？','Both criteria reward higher scores. A scores 90 for speed and 60 for safety, B scores 70 and 80. With speed weight $w$ and safety weight $1-w$, which weight gives a tie?'],
  check:['甲減乙為 $20w-20(1-w)=40w-20$。速度權重一半時打和，超過一半時甲勝。若安全是硬性門檻，應先淘汰不合格方案。','A minus B is $20w-20(1-w)=40w-20$. They tie at one half and A wins above it. If safety is mandatory, screen out failures before scoring.']
 },
 '9.4':{
  topic:['一條路徑能運多少？','How much can a route carry?'],
  ask:['甲到丙必須經過乙。甲乙段每小時可運 8 箱，乙丙段可運 5 箱。穩定運作時每小時最多送到多少箱？','Every shipment from A to C goes through B. The two links carry at most 8 and 5 boxes per hour. What is the largest steady delivery rate?'],
  check:['每箱都要經過兩段，通量受較小的 5 箱／小時限制。若要求送 6 箱／小時，要另找通道或提高乙丙段容量。','Each box needs both links, so the lower capacity limits flow to 5 boxes per hour. Delivering 6 would require another route or a larger B–C capacity.']
 },
 '11.4':{
  topic:['最佳選擇取決於對方嗎？','Does the best response depend on the other player?'],
  ask:['兩隊同時選紅場或藍場。分開各得 2 分，同場各得 0 分。若乙隊選紅場，甲隊怎樣選？若乙隊改選藍場呢？','Two teams simultaneously choose red or blue courts. Each scores 2 on separate courts and 0 on the same court. What is A’s best response to B choosing red? What if B chooses blue?'],
  check:['甲隊應分別選藍、紅。兩隊分開時，任何一隊單獨轉場都會由 2 分跌到 0 分，故有兩個純策略均衡。','A should choose blue and red respectively. In either split, switching alone reduces a team’s payoff from 2 to 0. There are two pure-strategy equilibria.']
 },
 '12.1':{
  topic:['兩個模型可以直接比較嗎？','Are two models comparable?'],
  ask:['甲在平日平均錯 2 人，乙在週末平均錯 3 人。可以直接推薦甲嗎？','A misses by 2 people on average on weekdays. B misses by 3 on weekends. Can you recommend A?'],
  check:['時段不同。先保留同一批日期供兩個方法測試，使用同一個誤差準則，再按平日與週末分別報告。寫下這個決定，讓同伴重算。','The periods differ. Reserve the same dates for both methods, use one error metric and report weekdays and weekends separately. Record this decision for a peer rerun.']
 },
 '14.1':{
  topic:['把每個要求分配給兩個人','Give each requirement an author and a checker'],
  ask:['如果題目要求報告和另附一封信，隊友只交給你一份結果表，還欠甚麼？','A brief asks for a report and a separate letter. A teammate hands over a results table. What is missing?'],
  check:['先各自讀題，合併成逐項清單。報告要能追溯每個數字，信件要對應收件人的決定。每項記下主筆、覆核人、檔名和重算方式，按題文核對格式。','Read independently and reconcile a checklist. Trace each figure in the report and address the recipient’s decision in the letter. Record an author, checker, filename and rerun instructions for each item. Verify formatting against the brief.']
 }
}
