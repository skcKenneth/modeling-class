// The prompts focus on a single check. Only the explicitly listed numbers are machine checked.
export const cues = [
 ['找出誰能改變哪個量。換一個目標後，建議會改嗎？','Name the decision maker and one controllable quantity. Would another goal change the choice?'],
 ['核對單位。手算第一步，和程式逐個量比較。','Check units. Compare the first step of your hand calculation with each program variable.'],
 ['追到原來那一列。哪個分母、缺值或比較基準最容易用錯？','Trace one original row. Which denominator, missing value or baseline could change your result?'],
 ['寫下更新前後的數量。是否錯用了剛算出的新值？','Write down the before and after values. Did you use a new value too early?'],
 ['先驗一個可行點和邊界。近似值會令決定改變嗎？','Test a feasible point and a boundary. Could the approximation change your decision?'],
 ['標明哪些數據用來擬合。用另一筆求一次帶正負號的誤差。','Identify your fitting data. Calculate a signed error on a separate observation.'],
 ['用最小情境驗算一次。概率有沒有漏項？事件次序正確嗎？','Check a tiny case. Did you omit any outcomes or swap the order of two events?'],
 ['說清樣本代表誰。換一個權重或判準，結論會反轉嗎？','Who is represented? Could a different weight or criterion reverse your conclusion?'],
 ['逐條檢查限制。你的比較足以排除哪些其他方案？','Check each constraint. Which alternatives can you actually rule out?'],
 ['代回初值，檢查變化方向，再用較小步長核對。','Substitute the initial value, check the direction of change and try a smaller step.'],
 ['寫清楚誰的得益。換一個選擇，誰的結果會改變？','Whose payoff is shown? Change one choice and identify whose outcome changes.'],
 ['分開原表數據和自行假設。另一人能逐列核對嗎？','Distinguish source data from assumptions. Can a reader check each row?'],
 ['指出可重算的一個數和足以推翻建議的條件。','Identify one reproducible number and a condition that would overturn your advice.'],
 ['指出哪一步要交給隊友，並寫一個交接時可核對的數字。','Name a step to hand over and a number the next person can check.'],
 ['逐項對應題意。改掉一個條件，原來的建議還成立嗎？','Match your work to each requirement. Change one condition. Does your recommendation still hold?']
]
// [field, value, diagnostic hint]. No answer appears on the projector.
export const probes = {
 '1.1-1-now': [
  ['兩台最多做幾份？ · Capacity of two desks',16,'一台一輪做 8 份。用台數乘每台產量，別把目標當產量。 · Multiply 8 by the desk count. The target is not the capacity.'],
  ['三台最多做幾份？ · Capacity of three desks',24,'最多只有 25 份待做。比較待做數和三台的產量。 · Use the smaller of the backlog (25) and three desks’ capacity.'],
  ['若只需 16 份，最少開幾台？ · Minimum desks for 16 tags',2,'剛好達標也算可行。 · Meeting the target exactly counts.']
 ],
 '1.1-capstone': [
  ['C 共發多少份？ · Total under C',35,'先分場取需求與上限的較小值。 · Cap each session at its own demand before adding.'],
  ['原情境 A 較低的領取率（%） · Lower rate for A (%)',80,'用各場人數作各自的分母。 · Each session has its own denominator.']
 ],
 '2.3-capstone': [
  ['不調車，第一時段欠供多少輛？ · First unmet rentals, no transfer',1,'先還後租，庫存不會變成負數。 · Process returns first. Stock cannot go negative.']
 ],
 '3.1-capstone': [
  ['已知四人平均（秒） · Mean for the four known waits (s)',55,'保留零值、刪除重複，再把分鐘換成秒。 · Keep zero, remove the duplicate and convert minutes to seconds.'],
  ['E 等多少秒時全組剛好平均 60 秒？ · E at a mean of exactly 60 s',80,'五人的總目標減去已知總秒數。 · Subtract the known sum from the five-person target.']
 ],
 '4.3-capstone': [
  ['原情境乙轉甲 30%，不調車，首日末乙站期望車數 · Expected bikes at B after day one, no transfer, original 30% B-to-A rate',25,'計入乙站原有車中留下的一批。 · Include bikes that stayed at B.']
 ],
 '5.2-capstone': [
  ['邊長增加 0.5 cm 時面積實際增加多少 cm²？ · Exact area increase for +0.5 cm (cm²)',20.25,'比較兩個正方形的完整面積。 · Subtract the two full square areas.']
 ],
 '15.1-capstone': [
  ['售 12 張、全到、可改期一人，淨分是多少？ · Net score for 12 sold, all present, one rebooking allowed',84,'超額兩人，一人改期、一人退補，兩人代價不同。 · Two extra arrivals incur different costs.'],
  ['原概率下，售 12 張並容許改期的期望淨分 · Expected net score, 12 sales with rebooking, original probabilities',97.2,'固定售量，按三種缺席概率分別加權。 · Hold sales fixed. Weight the scores for the three absence cases.']
 ]
}
