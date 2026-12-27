// One observation or modelling decision per lesson. Bilingual fields are zh-Hant|en.
export default [
  // P01
  {
    ask: "週一圖書館的模擬進館紀錄按「讀者、等候分鐘」記下 (A,2)、(A,4)、(B,0)、(C,缺)。每一行代表一次進館。有多少人來過？可以報告所有讀者的平均等候時間嗎？|A simulated Monday library log lists (reader, minutes waited) as (A,2), (A,4), (B,0), (C,missing). Each row records one visit. How many people visited? Can we report the mean wait for all visitors?",
    idea: "先決定誰有一票。每次進館一票，常客的影響較大。每人一票，就先按編號合併個人的紀錄，再平均。零分鐘表示毋須等候，空格表示時間未知。|Decide who gets a vote. Counting visits gives frequent users more weight. For equal weight per person, average each person's visits first. Zero means immediate entry. A blank means the duration is unknown.",
    work: "四行有三個編號。A 的兩次到訪都保留。已知三次的平均為 (2+4+0)/3=2 分鐘。\nA 平均 3 分鐘，B 平均 0 分鐘，兩人等權得 (3+0)/2=1.5 分鐘。C 缺值，兩個結果均不能代表完整的三人平均。|Four rows contain three IDs. Keep both visits by A. The three recorded waits average (2+4+0)/3=2 minutes.\nA averages 3 minutes and B averages 0. Equal weights give (3+0)/2=1.5 minutes for those two people. C's wait is missing, so neither result gives the complete three-person mean.",
    hint: "先寫下不同的編號，再圈出有時間紀錄的每一行。|List distinct IDs first. Then circle every row with a recorded time.",
    try: "四張借用單的「班別、借出冊數」是 (甲,3)、(乙,1)、(甲,2)、(丙,0)。當天每張單平均借多少本？這三班每班合共平均借多少本？|Four slips give (class, books borrowed) as (A,3), (B,1), (A,2), (C,0). Find books per slip and mean total books per class across these three classes for the day.",
    answer: "借出 3+1+2+0=6 本。每張單 6/4=1.5 本。三班各借 5、1、0 本，每班 6/3=2 本。未提交單據的其他班別不在這個平均內。|There are 3+1+2+0=6 books, or 6/4=1.5 per slip. Class totals are 5, 1 and 0, so the mean is 6/3=2 per class. Other classes with no slips are outside this mean.",
    pitfall: "刪掉 A 的第二行會丟失一次真實到訪。保留原表，另記缺值的位置和處理理由。|Deleting A's second row loses a genuine visit. Keep the raw log and document where data are missing and how you treated them.",
    change: "把 C 的缺值改為已核實的 6 分鐘。預測兩種平均誰較大，再核對分母。|Replace C's missing entry with a verified 6 minutes. Predict which mean is larger and check both denominators.",
    code: `from statistics import mean
log = [('A', 2), ('A', 4), ('B', 0), ('C', None)]
groups = {}
for i, (name, wait) in enumerate(log, 1):
    groups.setdefault(name, [])
    if wait is None:
        print('missing row', i)
    else:
        groups[name].append(wait)
print(len(log), len(groups), groups)
print('visit', mean(w for _, w in log if w is not None))
print('person', mean(mean(v) for v in groups.values() if v))`
  },
  // P02
  {
    ask: "八次等候為 0、1、2、2、3、4、6、7 分鐘。畫組距 2 分鐘的直方圖。少於 4 分鐘的比例是多少？若合併最後兩組，柱高怎樣變？|Eight waits last 0, 1, 2, 2, 3, 4, 6 and 7 minutes. Draw a histogram with two-minute bins. What fraction are under 4 minutes? How does merging the last two bins affect bar height?",
    idea: "次數叫頻數，頻數除以總數是相對頻數。類別可用棒形圖，時間走勢用折線圖。連續量分組用直方圖，以面積表達頻數，故柱高為頻數除以組距。|Frequency counts observations. Divide by the total for relative frequency. Use bars for categories and lines for time trends. A histogram for grouped measurements uses area for frequency, so height equals count divided by bin width.",
    work: "每組包含左端，不含右端。從 0、2、4、6 開始的四組各有 2、3、1、2 次，累積為 2、5、6、8 次。少於 4 分鐘佔 5/8=62.5%。\n原柱高依次是 1、1.5、0.5、1 次／分鐘。合併後末柱高為 (1+2)/4=0.75，面積仍是 3。|Include the left endpoint and exclude the right. Bins starting at 0, 2, 4 and 6 have counts 2, 3, 1 and 2. Cumulative counts are 2, 5, 6 and 8. The share below 4 is 5/8=62.5%.\nHeights are 1, 1.5, 0.5 and 1 visit per minute. The merged bar has height (1+2)/4=0.75 and still has area 3.",
    hint: "把剛好 2 分鐘的一筆放進一組，再檢查會否重複。|Place an exact two-minute wait in one bin and check for double counting.",
    try: "配送路程分兩組。0 至不足 2 公里有 6 單，2 至不足 8 公里有 12 單。哪組柱較高？能從這份表讀出不足 5 公里的確切比例嗎？|Six trips cover 0 to under 2 km and twelve cover 2 to under 8 km. Which frequency-density bar is taller? Can the table give the exact share under 5 km?",
    answer: "柱高為 6/2=3 和 12/6=2 單／公里，首組較高。第二組跨越 5 公里，未有組內資料，只知不足 5 公里的比例介乎 6/18 與 18/18。|Heights are 6/2=3 and 12/6=2 trips per km. The first bar is taller. The second bin straddles 5 km. Without finer data, the share can range from 6/18 to 18/18.",
    pitfall: "把 4 分鐘計入「少於 4」會多算一筆。先畫清楚開、閉端點。|Counting a four-minute wait as under four adds one extra observation. Mark open and closed endpoints first.",
    change: "將一個 2 改為 4，預測哪兩組的次數改變。檢查兩種分組的總面積。|Change one 2 to 4 and predict which counts change. Check the total area under both groupings.",
    code: `x = [0, 1, 2, 2, 3, 4, 6, 7]
for edges in [[0, 2, 4, 6, 8], [0, 2, 4, 8]]:
    total = 0
    for a, b in zip(edges, edges[1:]):
        n = sum(a <= t < b for t in x)
        total += n
        print(a, b, n, n/(b-a), total/len(x))
    assert total == len(x)`
  },
  // P03
  {
    ask: "甲組兩人各等 2、4 分鐘，乙組四人各等 4、6、8、30 分鐘。合併後，如何分別描述一般人的等候和全部人花去的時間？|Group A waits 2 and 4 minutes. Group B waits 4, 6, 8 and 30 minutes. How would you describe a typical wait and the total time spent by everyone?",
    idea: "把總時間均分就得到平均數。中位數看排序中點，眾數看最高頻數。把下半和上半的中位數記為第一和第三四分位數。人數為奇數時，兩半都略去正中項。|The mean spreads total time equally. The median marks the middle by rank. A mode occurs most often. Take the medians of the lower and upper halves as the first and third quartiles, excluding the central item for odd sizes.",
    work: "兩組平均為 3 和 12。按人數還原總時間 2×3+4×12=54 人分鐘，平均 54/6=9 分鐘。\n排序後中位數為 (4+6)/2=5，眾數為 4，兩個四分位數為 4、8 分鐘。30 分鐘拉高平均，可用中位數描述典型體驗，總成本仍須計入全部時間。|The group means are 3 and 12. Recover the total as 2×3+4×12=54 person-minutes. The mean is 54/6=9 minutes.\nIn sorted order the median is (4+6)/2=5, the mode is 4 and the quartiles are 4 and 8 minutes. The 30-minute wait pulls the mean up. Use the median for a typical visit and include every wait in total cost.",
    hint: "畫六個位置，把兩組數排在一起，再標出中間兩個位置。|Draw six positions, sort both groups together and mark the two central positions.",
    try: "兩場工作坊收集到 10 份和 30 份有效評分，平均分為 9 和 5。若每張評分表等權，整體平均是多少？能還原整體中位數嗎？|Two workshops have 10 and 30 valid ratings averaging 9 and 5 points. What is the mean with equal weight per rating? Can you recover the combined median?",
    answer: "總分 10×9+30×5=240，平均 240/40=6 分。平均只保留總分和人數的關係，沒有排序資訊，無法確定中位數。|Total points are 10×9+30×5=240, so the mean is 240/40=6 points. Means relate totals to counts but leave the order of individual scores unknown. The median cannot be determined.",
    pitfall: "直接算 (3+12)/2 會讓兩人和四人兩組各佔一半，改變了每人的權重。|Averaging (3+12)/2 gives half the weight to each group despite their different sizes, changing each person's weight.",
    change: "把 30 改成 90，先估算哪幾個摘要會變，再比較。|Change 30 to 90. Predict which summaries will change before checking.",
    code: `from statistics import mean, median, multimode
a, b = [2, 4], [4, 6, 8, 30]
x = a + b
print(mean(a), mean(b), sum(x), mean(x))
print(median(x), multimode(x))
s = sorted(x)
k = len(s)//2
print(median(s[:k]), median(s[-k:]))`
  },
  // P04
  {
    ask: "兩個窗口各有四次等候，甲為 4、4、6、6，乙為 2、2、8、8 分鐘。平均一樣，哪個窗口較穩定？|Four waits at desk A are 4, 4, 6 and 6 minutes. At B they are 2, 2, 8 and 8. With equal means, which desk is more consistent?",
    idea: "全距看兩端之差，四分位距看中間一半的跨度。把每個值減去平均數得到離均差。其總和為零，因為減去的平均數乘人數剛好是總和。將離均差平方後平均得到方差，再開平方得到標準差。|The range measures the full span and the interquartile range covers the middle half. Deviations from the mean sum to zero because the count times the mean equals the total. Average the squared deviations for the variance. Its square root is the standard deviation.",
    work: "兩組平均都是 5。甲的全距和四分位距均為 6−4=2，乙均為 8−2=6 分鐘。\n甲的離均差是 −1、−1、1、1，方差 4/4=1 分鐘²。乙的離均差是 −3、−3、3、3，方差 36/4=9 分鐘²。標準差分別為 1 和 3 分鐘，甲在這批紀錄較穩定。|Both means are 5. Range and interquartile range are both 6−4=2 minutes for A, both 8−2=6 for B.\nDeviations at A are −1, −1, 1, 1, giving variance 4/4=1 min². At B they are −3, −3, 3, 3, giving 36/4=9 min². Standard deviations are 1 and 3 minutes. A is steadier in these records.",
    hint: "在 5 畫一條中線，標記每次等候偏離中線多少。|Draw a line at 5 and mark each wait's signed distance from it.",
    try: "三包物料重 8、10、12 公斤。每包加上 1 公斤包裝後，平均和標準差有何改變？若改用克表示呢？|Three loads weigh 8, 10 and 12 kg. Add 1 kg of packaging to each load. How do the mean and standard deviation change? What if they are expressed in grams?",
    answer: "平均由 10 增至 11 公斤，離均差仍是 −2、0、2。兩次標準差均為 √(8/3)≈1.633 公斤。包裝後以克表示，平均 11000 克，標準差約 1633 克。前提是每包加重相同。|The mean rises from 10 to 11 kg. Deviations remain −2, 0 and 2, so both standard deviations are √(8/3)≈1.633 kg. Packed loads average 11000 g with standard deviation about 1633 g. The added weight must be constant.",
    pitfall: "數值乘 2，方差乘 4，標準差才是乘 2。報告時寫明單位。|Doubling every value multiplies variance by four and standard deviation by two. Report their units.",
    change: "程式先把各數加 3，再把結果乘 2。將倍數改為 5，比較每一步的平均與散布。|The code adds 3 to each value then doubles the result. Change the multiplier to 5 and compare the mean and spread at each step.",
    code: `from statistics import mean
from math import sqrt
for data in [[4,4,6,6], [2,2,8,8]]:
    for x in [data, [t+3 for t in data], [2*(t+3) for t in data]]:
        m = mean(x)
        d = [t-m for t in x]
        sq = [v*v for v in d]
        var = sum(sq)/len(x)
        print(m, d, sq, var, sqrt(var))`
  },
  // P05
  {
    ask: "四位乘客實際等了 2、2、6、6 分鐘。預測甲每人都等 4 分鐘，預測乙依次為 3、2、5、6 分鐘。兩種預測下，實際等候的散布和預測誤差各是多少？|Actual waits for four passengers are 2, 2, 6 and 6 minutes. Model A predicts 4 for everyone. Model B predicts 3, 2, 5 and 6 in order. Find the spread of waits and each model's prediction error.",
    idea: "標準差量度實際值離本身平均數有多遠。平均絕對誤差（MAE）先將每個實際值減去對應預測值，取絕對值，再平均。兩者的參照點不同。|Standard deviation measures spread around the observed mean. For mean absolute error (MAE), subtract each matching prediction from the observation, take the absolute value and average. The reference points differ.",
    work: "實際平均 4 分鐘，方差 (4+4+4+4)/4=4 分鐘²，標準差 2 分鐘。\n甲的 MAE=(2+2+2+2)/4=2 分鐘，乙的 MAE=(1+0+1+0)/4=0.5 分鐘。換成乙改善了這四次預測，乘客的等候紀錄並無改變。|The mean is 4 minutes. Variance is (4+4+4+4)/4=4 min² and standard deviation is 2 minutes.\nA has MAE (2+2+2+2)/4=2 minutes. B has MAE (1+0+1+0)/4=0.5 minutes. B improves these four forecasts while the observed waits stay the same.",
    hint: "分兩行寫，一行放實際值與平均數的差，另一行放實際值與各自預測的差。|Write separate rows for differences from the mean and differences from individual predictions.",
    try: "三天實際用水都是 50 公升，預測為 40、50、60 公升。計算實際用水標準差和 MAE，解釋「平均預測正確」是否足夠。|Actual water use is 50 L on each of three days. Predictions are 40, 50 and 60 L. Compute observed standard deviation and MAE. Is a correct average forecast enough?",
    answer: "三個實際值相同，標準差為 0 公升。預測平均是 50 公升，但 MAE=(10+0+10)/3≈6.67 公升。備水量要逐日安排，第一天仍低估 10 公升。|All observations agree, so standard deviation is 0 L. The average prediction is 50 L, yet MAE=(10+0+10)/3≈6.67 L. Daily planning still faces a 10 L underestimate on day one.",
    pitfall: "有方向的正負誤差可互相抵消。先取絕對值，並確保每個預測對應同一次觀察。|Signed errors can cancel. Use absolute values and pair each forecast with its own observation.",
    change: "把乙的預測反序，先估計標準差和 MAE 會否改變。|Reverse the order of B's forecasts. Predict what happens to the standard deviation and MAE.",
    code: `from statistics import pstdev, mean
actual = [2, 2, 6, 6]
for pred in [[4,4,4,4], [3,2,5,6]]:
    assert len(actual) == len(pred)
    errors = [abs(x-y) for x,y in zip(actual,pred)]
    print(pstdev(actual), errors, mean(errors))`
  },
  // P06
  {
    ask: "運動會把四支隊伍 A、B、C、D 各寫在一張相同的籤上，均勻抽出一張。A、B 是早場，B、C 要用器材。「早場或用器材」和「兩者皆非」各有多大機會？|A sports meet draws one of four identical slips labelled A, B, C and D uniformly. A and B play early. B and C need equipment. What are the chances of early play or equipment use, and of neither?",
    idea: "一次抽籤的全部可能結果組成樣本空間。事件是其中一組結果。互斥結果的概率可相加。兩個事件相加時重疊部分算了兩次，故聯集要減去一次交集。|All outcomes of one draw form the sample space. An event is a set of outcomes. Add probabilities for disjoint outcomes. Adding two event probabilities counts the overlap twice, so subtract their intersection once for the union.",
    work: "每隊概率 1/4，合共 1。早場和用器材各有 2/4，兩者皆是只有 B。聯集為 2/4+2/4−1/4=3/4。其補集只餘 D，概率 1−3/4=1/4。|Each team has probability 1/4 and the total is 1. Each event has probability 2/4. Only B belongs to both. The union has probability 2/4+2/4−1/4=3/4. The complement contains D alone, with probability 1−3/4=1/4.",
    hint: "把四張籤排開，同時符合兩個條件的籤只圈一次。|Lay out the four slips. Circle a slip meeting both criteria only once.",
    try: "假設過去 50 天的記錄中，20 天晴、25 天陰、5 天雨。若每天只標一類，以頻率估計非雨天機會。為何不能直接按三個類別計算？|In 50 records, 20 days were sunny, 25 cloudy and 5 rainy. Each day carries one label. Estimate the chance of a dry day using frequencies. Why does counting labels alone fail?",
    answer: "均勻抽取一筆紀錄，非雨天佔 (20+25)/50=0.9。三個標籤沒有等可能的依據。若季節改變，這個樣本頻率未必適合預測。|For a uniform draw from the records, the dry share is (20+25)/50=0.9. Equal chances for the three labels have no support. A seasonal change may make this frequency unsuitable for prediction.",
    pitfall: "「或」包括兩件事同時發生。若要求恰好一件，便要把重疊部分完全剔除。|Inclusive “or” allows both events. For exactly one, exclude the overlap entirely.",
    change: "把器材名單改為 C、D，預測交集與補集怎樣改變。|Change the equipment list to C and D. Predict the intersection and complement.",
    code: `teams = ['A','B','C','D']
early, gear = {'A','B'}, {'B','C'}
assert len(teams) == len(set(teams))
p = {t:1/len(teams) for t in teams}
both = early & gear
either = early.union(gear)
print(sum(p.values()), both, sorted(either))
print(sum(p[t] for t in either), sum(p[t] for t in set(teams)-either))`
  },
  // P07
  {
    ask: "20 個活動日中有 8 天下雨，7 天加開室內場，兩者兼有 6 天。在雨天中加場與在加場日中下雨，哪個比例較高？|Of 20 event days, 8 had rain, 7 used extra indoor space and 6 had both. Which share is higher, extra space on rainy days or rain on extra-space days?",
    idea: "條件概率先把範圍縮至已知事件 A，才看當中多少符合 B。把交集和 A 的數目同除以總數，得到 P(B 給定 A)=P(A∩B)/P(A)，要求 P(A)>0。|Restrict attention to the given event A and then ask how often B occurs within it. Divide both counts by the total to obtain P(B given A)=P(A∩B)/P(A), requiring P(A)>0.",
    work: "按「加場、無加場」排欄，雨天一行是 6、2，無雨一行是 1、11，合共 20。\n雨天加場率為 (6/20)/(8/20)=6/8=75%。加場日下雨率為 6/7≈85.7%，後者較高。兩者描述這批紀錄。|Use columns for extra space and no extra space. The rainy row is 6, 2 and the dry row 1, 11, totalling 20.\nExtra space given rain is (6/20)/(8/20)=6/8=75%. Rain given extra space is 6/7≈85.7%, the higher share. Both describe these records.",
    hint: "劃出已知的一群日子，用那一群的總數作分母。|Underline the given group of days. Use its size as the denominator.",
    try: "12 次外送有 3 次遲到，全部在 5 次晚間外送中。求晚間遲到率及遲到個案中晚間的比例。若全無深夜訂單，能估深夜遲到率嗎？|Of 12 deliveries, all 3 late ones were among 5 evening deliveries. Find the evening late rate and the evening share among late cases. With no overnight orders, can we estimate an overnight late rate?",
    answer: "晚間遲到率為 3/5=60%，遲到個案中晚間佔 3/3=100%。深夜紀錄有 0 宗，分母為零，這份資料無法估計該比例。|The evening late rate is 3/5=60%. The evening share among late cases is 3/3=100%. The overnight denominator is zero, so these records give no such estimate.",
    pitfall: "6/20 表示抽中同時下雨又加場的日子。已知下雨後，須改用雨天總數。|The share 6/20 counts days with both rain and extra space among all days. Once rain is given, use the rainy-day total.",
    change: "把無雨而加場的天數由 1 改為 3，其他三格不變。哪個條件比例保持不變？|Change dry days with extra space from 1 to 3 and keep the other three cells fixed. Which conditional share stays fixed?",
    code: `counts = [6, 2, 1, 11]
days = []
for pair, n in zip([(1,1),(1,0),(0,1),(0,0)], counts):
    days.extend([pair]*n)
for i in [0,1]:
    group = [row for row in days if row[i]]
    joint = days.count((1,1))/len(days)
    if group:
        filtered = sum(r[1-i] for r in group)/len(group)
        ratio = joint/(len(group)/len(days))
        print(round(filtered,6), round(ratio,6))
    else:
        print('undefined')`
  },
  // P08
  {
    ask: "袋中有兩張紅票 R1、R2 和一張藍票 B。每次均勻抽一張，共抽兩次。放回與不放回時，第二次抽紅的概率是多少？若已知第一次是紅票呢？|A bag holds red tickets R1 and R2 and blue ticket B. Draw twice uniformly. With and without replacement, what is the chance of red second? What if the first ticket is known to be red?",
    idea: "若知道 A 發生不改變 B 的概率，兩者獨立。由條件概率公式得 P(A∩B)=P(A)P(B)。互斥事件不能同時發生，若兩者概率均正，交集為零便不符合這個乘積。|If learning that A occurred leaves B's probability unchanged, the events are independent. Conditional probability then gives P(A∩B)=P(A)P(B). Mutually exclusive events cannot occur together. If both have positive probability, their zero intersection fails this product test.",
    work: "放回有 3×3=9 對等可能結果，第二次紅佔 6/9，兩次紅佔 4/9。已知首紅，次紅仍為 2/3。\n不放回有 3×2=6 對。第二次紅佔 4/6，兩次紅佔 2/6。已知首紅，只剩一紅一藍，次紅降至 1/2。|With replacement there are 3×3=9 equally likely pairs. Red second accounts for 6/9 and two reds for 4/9. Given red first, red second still has probability 2/3.\nWithout replacement there are 3×2=6 pairs. Red second accounts for 4/6 and two reds for 2/6. Given red first, one red and one blue remain, giving 1/2.",
    hint: "將同色票編號，分別列出能否重複抽中同一編號的有序對。|Number same-colour tickets and list ordered pairs under each rule for repeated IDs.",
    try: "兩個站點各有 10% 機會停用。若兩站都只會在同一場風暴來襲時停用，且每逢風暴必停，兩站同時停用的概率是多少？若改為獨立故障呢？|Two stations each have a 10% chance of closing. Both close exactly when the same storm arrives. What is their joint closure probability? What if failures are independent instead?",
    answer: "共同風暴使兩件事完全重合，同停概率為 10%。獨立時為 0.1×0.1=1%。只有兩站各自的停用率，未能決定同停風險。|With a shared storm the events coincide, giving 10%. Under independence the result is 0.1×0.1=1%. The individual rates alone cannot determine joint risk.",
    pitfall: "第二次抽紅的整體比例相同，仍要看得知首抽結果後有沒有改變。|Matching overall second-draw rates still leaves the question of what happens after the first result is known.",
    change: "加入一張藍票 B2，再比較兩種抽法的聯合概率與邊際概率乘積。|Add blue ticket B2 and compare the joint probability with the product of the marginal probabilities under both rules.",
    code: `tickets = ['R1','R2','B']
for replace in [True, False]:
    pairs = [(a[0]=='R',b[0]=='R') for a in tickets
             for b in tickets if replace or a!=b]
    n = len(pairs)
    first = sum(a for a,b in pairs)/n
    second = sum(b for a,b in pairs)/n
    both = sum(a and b for a,b in pairs)/n
    print(replace, second, both/first, both, first*second)`
  },
  // P09
  {
    ask: "甲廠供應八成燈泡，當中 2% 有瑕疵。乙廠供應其餘兩成，當中 5% 有瑕疵。隨機抽一個燈泡，瑕疵概率是多少？|Factory A supplies 80% of all bulbs with a 2% defect rate. B supplies the other 20% with a 5% defect rate. What is the defect probability for a random bulb?",
    idea: "先按來源分支，再按有無瑕疵分支。每個節點的分支概率合共 1。沿路乘的是來源概率和該來源內的條件概率，來自條件概率的定義，毋須假定獨立。|Branch by source and then by defect status. Branches from each node sum to 1. Multiply the source share by the conditional rate within that source. This follows from conditional probability and needs no independence assumption.",
    work: "甲的瑕疵、合格路徑為 0.8×0.02=0.016、0.8×0.98=0.784。乙的兩條路徑為 0.2×0.05=0.010、0.2×0.95=0.190。\n每個燈泡只屬於一廠，兩廠涵蓋全體。按全概率公式把瑕疵路徑相加，得 0.016+0.010=2.6%。|A's defective and good paths give 0.8×0.02=0.016 and 0.8×0.98=0.784. B's paths give 0.2×0.05=0.010 and 0.2×0.95=0.190.\nEach bulb comes from exactly one of these factories. The law of total probability adds the defect paths, giving 0.016+0.010=2.6%.",
    hint: "想像有 1000 個燈泡，按各廠份額分堆，再在每堆數瑕疵品。|Imagine 1000 bulbs. Split them by factory share and count defects in each pile.",
    try: "巴士線有 30% 班次在繁忙時段，當中 20% 遲到。全日有 13% 班次遲到，非繁忙時段遲到率是多少？|On a bus route 30% of trips run at peak times. Of these, 20% are late. Overall 13% of trips are late. What is the off-peak late rate?",
    answer: "繁忙且遲到佔全日 0.30×0.20=0.06。非繁忙且遲到佔 0.13−0.06=0.07。非繁忙班次佔 0.70，故所求為 0.07/0.70=10%。假定兩段涵蓋全日。|Late peak trips account for 0.30×0.20=0.06 of all trips. Late off-peak trips account for 0.13−0.06=0.07. Divide by the off-peak share 0.70 to get 10%, assuming both periods cover all trips.",
    pitfall: "直接平均兩個瑕疵率，暗中把兩廠的份額都設成一半。|A simple average of the two rates silently gives the factories equal shares.",
    change: "把甲的供應比例改為 0.5，核對總瑕疵率與所有末端概率總和。|Set A's share to 0.5. Check the overall defect rate and the sum across all leaves.",
    code: `share = 0.8
table = []
for w, d in [(share, 0.02), (1-share, 0.05)]:
    row = [w*d, w*(1-d)]
    assert abs(sum(row)-w) < 1e-10
    table.append(row)
    print([round(v,6) for v in row])
print(round(sum(row[0] for row in table),6), sum(map(sum,table)))`
  },
  // P10
  {
    ask: "甲供應八成燈泡，瑕疵率 2%。乙供應兩成，瑕疵率 5%。從所有燈泡均勻抽一個，發現有瑕疵。較可能來自哪廠？|A supplies 80% of bulbs with a 2% defect rate. B supplies 20% with a 5% rate. A uniformly selected bulb is defective. Which factory is the more likely source?",
    idea: "觀察前先看供貨比例。觀察後只看瑕疵品。貝葉斯公式將每個來源的原有份額乘以在該來源下看到證據的概率，再除以所有來源這些乘積的總和。|Start from the supply shares. Once the defect is known, restrict attention to defective bulbs. Bayes' rule multiplies each prior share by the chance of the evidence from that source, then divides by the sum of these products.",
    work: "以 1000 個燈泡按比例示意。甲的 800 個中有 16 個瑕疵、784 個合格。乙的 200 個中有 10 個瑕疵、190 個合格。\n已知瑕疵，來自甲的概率為 16/(16+10)≈61.5%。甲的份額由 80% 降至約 61.5%，仍超過一半。|Scale the proportions to 1000 illustrative bulbs. A has 16 defective and 784 good out of 800. B has 10 defective and 190 good out of 200.\nGiven a defect, A's probability is 16/(16+10)≈61.5%. Its share falls from 80% to about 61.5% but remains above half.",
    hint: "只圈出兩廠的瑕疵品，哪一群才是新分母？|Circle the defective bulbs from both factories. Which group forms the new denominator?",
    try: "郵件中有 2% 是垃圾郵件。過濾器攔截 90% 垃圾郵件，也誤攔 3% 正常郵件。被攔截的郵件中有多少比例是垃圾郵件？|Spam accounts for 2% of mail. A filter catches 90% of spam and mistakenly blocks 3% of legitimate mail. What share of blocked messages is spam?",
    answer: "按比例取 10000 封，其中 200×0.9=180 封垃圾郵件被攔，9800×0.03=294 封正常郵件被攔。所求為 180/474≈38.0%。若垃圾郵件所佔比例改變，此結果也會變。|Scale to 10000 messages. The filter blocks 200×0.9=180 spam and 9800×0.03=294 legitimate messages. The share is 180/474≈38.0%. It will change if the underlying spam share changes.",
    pitfall: "瑕疵率高的廠可能供貨很少。先比較兩廠各自對瑕疵總數的貢獻。|A factory with a high defect rate may supply very few bulbs. Compare each contribution to total defects.",
    change: "保持瑕疵率，將甲的份額調低至一半。預測較可能來源會否改變。|Keep both defect rates but reduce A's share to half. Predict whether the more likely source changes.",
    code: `a = 0.8
bad_a, bad_b = a*0.02, (1-a)*0.05
print('prior', a)
print('joint', round(bad_a,6), round(bad_b,6))
print('updated', round(bad_a/(bad_a+bad_b),6))`
  },
  // P11
  {
    ask: "一天的四種互斥天氣情景為晴、陰、小雨、大雨，概率依次為 0.4、0.3、0.2、0.1。活動損失分別為 0、0、20、80 元。損失少於 20 元和不多於 20 元有何分別？|Four mutually exclusive daily scenarios are sun, cloud, light rain and heavy rain, with probabilities 0.4, 0.3, 0.2 and 0.1. Losses are 0, 0, 20 and 80 dollars. How do losses below 20 and at most 20 differ?",
    idea: "隨機變量 X 把每個情景轉成數值。將相同數值的概率相加得到分佈表。累積分佈 F(t)=P(X≤t) 把門檻及以下的概率加起來。|A random variable X assigns a number to each scenario. Combine probabilities for equal values to get the distribution. The cumulative distribution F(t)=P(X≤t) adds all probabilities up to and including the threshold.",
    work: "X 取 0、20、80 元的概率為 0.4+0.3=0.7、0.2、0.1，合共 1。累積概率依次為 0.7、0.9、1。\n少於 20 元只有 0 元，佔 70%。不多於 20 元也包括小雨，佔 90%。差額正是 20 元處的跳幅。|Losses of 0, 20 and 80 have probabilities 0.4+0.3=0.7, 0.2 and 0.1, summing to 1. Cumulative probabilities are 0.7, 0.9 and 1.\nOnly zero falls below 20, giving 70%. At most 20 includes light rain, giving 90%. The gap is the jump at 20.",
    hint: "先列出不同的損失金額，再把會產生該金額的情景圈在一起。|List distinct loss amounts and group the scenarios producing each one.",
    try: "伺服器每日有四種等可能的狀態，停機時間依次是 0、5、5、15 分鐘。求時間分佈及超過 5 分鐘的概率。|A server has four equally likely daily states with outages of 0, 5, 5 and 15 minutes. Find the distribution of downtime and the chance of exceeding 5 minutes.",
    answer: "四種狀態各佔 1/4，故 0、5、15 分鐘分別佔 1/4、2/4、1/4。超過 5 分鐘只包括 15 分鐘，概率 1/4。均勻的是四種狀態。|Each state has probability 1/4, giving 1/4, 2/4 and 1/4 for 0, 5 and 15 minutes. Only 15 exceeds 5, so the chance is 1/4. Uniformity applies to the four states.",
    pitfall: "數值種類較少並不表示各值等可能。累積概率應不減且最後到達 1。|Fewer distinct values need not have equal probabilities. Cumulative probabilities must never decrease and must end at 1.",
    change: "把小雨損失改為 0 元。預測 20 元處的跳幅和 F(20) 各有何變化。|Set light-rain loss to zero. Predict how the jump at 20 and F(20) change.",
    code: `rows = [(0,0.4), (0,0.3), (20,0.2), (80,0.1)]
p = {}
for x, w in rows:
    p[x] = p.get(x,0)+w
total = 0
for x in sorted(p):
    assert p[x] >= 0
    total += p[x]
    print(x, p[x], round(total,6))
assert abs(total-1) < 1e-10`
  },
  // P12
  {
    ask: "甲方案每次得 4 分。乙方案有一半機會得 0 分，一半機會得 8 分。若至少得 4 分才達標，如何選擇？若改為至少 6 分呢？|Plan A always scores 4. Plan B scores either 0 or 8 with equal chances. Which would you choose for a target of at least 4 points? What about at least 6?",
    idea: "期望 μ 是按概率加權的平均。方差把每個值與 μ 的差平方，再按概率平均。展開得 E[(X−μ)²]=E[X²]−2μE[X]+μ²=E[X²]−μ²。|Expectation μ is a probability-weighted mean. Variance averages squared deviations from μ with the same weights. Expanding gives E[(X−μ)²]=E[X²]−2μE[X]+μ²=E[X²]−μ².",
    work: "甲期望 4，標準差 0。乙期望 (0+8)/2=4，方差 (16+16)/2=16，亦等於 (0²+8²)/2−4²，標準差為 4 分。\n以達標概率最大為目標，門檻 4 時選甲（1 對 0.5），門檻 6 時選乙（0 對 0.5）。|A has mean 4 and standard deviation 0. B has mean (0+8)/2=4 and variance (16+16)/2=16, also (0²+8²)/2−4². Its standard deviation is 4 points.\nTo maximise the chance of meeting the target, choose A at 4 (1 versus 0.5) and B at 6 (0 versus 0.5).",
    hint: "列出每個方案能達標的分數，將對應概率相加。|List each score that meets the target and add the corresponding probabilities.",
    try: "維修合約甲固定收費 60 元，乙有 80% 機會收 20 元，否則收 200 元。若超出 100 元的概率不得高於 10%，應選哪個？|Repair plan A costs 60 dollars. B costs 20 with probability 80% and 200 otherwise. Which meets a rule that the chance of spending over 100 must be at most 10%?",
    answer: "乙期望費用為 0.8×20+0.2×200=56 元，低於甲。乙超支概率 20%，違反限制。甲超支概率為零，符合要求，故選甲。|B's expected cost is 0.8×20+0.2×200=56 dollars, below A's. Its 20% overspend probability breaks the rule. A has zero chance of exceeding 100, so choose A.",
    pitfall: "乙的期望是 4，但單次只可能得 0 或 8。|B's expectation is 4 even though a single score can only be 0 or 8.",
    change: "將第二個門檻由 6 改為 8，再改為 9。比較兩個方案的達標概率。|Change the second target from 6 to 8, then 9. Compare both success probabilities.",
    code: `from math import sqrt
for outcomes in [[(4,1)],[(0,0.5),(8,0.5)]]:
    m = sum(x*p for x,p in outcomes)
    v = sum((x-m)**2*p for x,p in outcomes)
    print(m, sqrt(v))
    for target in [4,6]:
        print(target, sum(p for x,p in outcomes if x>=target))`
  },
  // P13
  {
    ask: "三張訂單獨立配送，每張準時概率 0.8。恰好兩張準時的概率是多少？平均有多少張準時？|Three orders are delivered independently, each on time with probability 0.8. What is the chance exactly two arrive on time? What is the expected number on time?",
    idea: "一次成敗用伯努利變量表示，成功記 1，概率 p，失敗記 0，概率 1−p。固定 n 次、互相獨立且成功率相同，成功總數服從二項分佈。每個含 k 次成功的次序概率相同，再乘選出 k 個位置的組合數。|A Bernoulli variable takes 1 with success probability p and 0 with probability 1−p. A fixed count n of independent trials with a common p gives a binomial success count. Each order with k successes has the same probability. Multiply by the number of ways to choose k positions.",
    work: "「準、準、遲」的概率為 0.8²×0.2=0.128。遲到的位置有三種，合共 3×0.128=0.384。\n每張的準時指標期望是 1×0.8+0×0.2=0.8。相加得 3×0.8=2.4 張。共用一輛車時，延誤可能同時發生，要重查獨立性。|On time, on time, late has probability 0.8²×0.2=0.128. Three possible late positions give 3×0.128=0.384.\nEach on-time indicator has mean 1×0.8+0×0.2=0.8. Adding gives 3×0.8=2.4 orders. A shared truck could delay several orders together, so check independence.",
    hint: "先固定遲到的是最後一張，再移動這一張的位置。|First put the late delivery last, then move it through the other positions.",
    try: "四張票中有兩張中選。均勻不放回抽兩張，恰好一張中選的概率是多少？能直接套二項分佈嗎？|Two of four tickets win. Draw two uniformly without replacement. What is the chance of exactly one win? Does a binomial model apply?",
    answer: "共有 4×3/2=6 個等可能組合。選一中一不中有 2×2=4 個，概率 4/6=2/3。抽去第一張會改變第二張的條件概率，不能當作兩次獨立試驗。|There are 4×3/2=6 equally likely pairs. Choosing one of each gives 2×2=4, so the chance is 4/6=2/3. Removing the first ticket changes the conditional probability on the second draw, violating independence.",
    pitfall: "只算一個指定次序會漏掉其他排列。若只求期望，相加本身毋須獨立。|One specified order misses other arrangements. Adding expectations alone does not require independence.",
    change: "將訂單數改為 4，預測準時張數的期望，再核對列舉與公式。|Change the order count to 4. Predict the expected count and compare enumeration with the formula.",
    code: `from itertools import product
from math import comb
n, p = 3, 0.8
dist = [0.0]*(n+1)
for seq in product([0,1], repeat=n):
    k = sum(seq)
    dist[k] += p**k * (1-p)**(n-k)
for k,w in enumerate(dist):
    exact = comb(n,k)*p**k*(1-p)**(n-k)
    print(k, round(w,6), round(exact,6))
print(round(sum(dist),6), round(sum(k*w for k,w in enumerate(dist)),6))`
  },
  // P14
  {
    ask: "服務台平均每小時收到 6 個請求。假設到達率穩定，不重疊時段的次數互相獨立，極短時間內多次到達的機會可忽略。10 分鐘內至少 3 個請求的概率是多少？|A help desk receives 6 requests per hour on average. Assume a steady rate, independent counts in disjoint intervals and negligible chances of several arrivals in a tiny interval. What is the probability of at least 3 requests in 10 minutes?",
    idea: "固定的是時段。把時段分成 n 個極短小段，每段到達概率約 λ/n，其中 λ 是整段預期次數。exp(x) 表示 e 的 x 次方。二項模型的零次概率 (1−λ/n)ⁿ 趨向 exp(−λ)。泊松分佈中，第 k 項為 exp(−λ)×λᵏ/k!。|Fix a time window. Split it into n tiny slots with arrival probability about λ/n, where λ is the expected count for the window. Write exp(x) for e to the power x. The binomial zero count probability (1−λ/n)ⁿ approaches exp(−λ). The Poisson probability of k arrivals is exp(−λ)×λᵏ/k!.",
    work: "λ=6×10/60=1。零次概率 exp(−1)≈0.36788。相鄰兩項相除，得下一項等於本項乘 λ/(k+1)。一次、兩次概率約 0.36788、0.18394。\n至少三次的概率為 1−2.5×exp(−1)≈0.0803。若系統整批提交，短時多次到達的假設便成疑。|λ=6×10/60=1. The chance of zero is exp(−1)≈0.36788. Dividing adjacent terms gives the next probability as the current one times λ/(k+1). The next two are about 0.36788 and 0.18394.\nThe chance of at least three is 1−2.5×exp(−1)≈0.0803. Batched submissions would challenge the tiny-slot assumption.",
    hint: "先換算成 10 分鐘內的平均次數，再列出未達三次的所有取值。|Convert the rate to a ten-minute mean. List all counts below three.",
    try: "按相同到達假設，每分鐘平均 0.5 位訪客。4 分鐘內要預留至少一張入場券的概率是多少？|Under the same arrival assumptions, visitors arrive at a mean of 0.5 per minute. What is the chance of needing at least one ticket in four minutes?",
    answer: "平均次數 0.5×4=2。零位訪客概率為 exp(−2)，故至少一位為 1−exp(−2)≈86.47%。若旅行團同時到達，應重新評估。|The mean count is 0.5×4=2. Zero visitors has probability exp(−2), so at least one has probability 1−exp(−2)≈86.47%. Reassess for tour groups arriving together.",
    pitfall: "只把零至兩次的概率相加會漏掉尾部。λ 是次數的平均，可以大於 1。|Summing zero to two misses the tail. The mean count λ can exceed 1.",
    change: "將觀察時間改為 20 分鐘。平均次數加倍，尾部概率也剛好加倍嗎？|Observe for 20 minutes. Does the tail probability double when the mean count doubles?",
    code: `from math import exp
minutes = 10
lam = 6*minutes/60
terms = [exp(-lam)]
for k in [1,2]:
    terms.append(terms[-1]*lam/k)
print(lam, terms, 1-sum(terms))`
  },
  // P15
  {
    ask: "兩部印表機各有 20% 機會忙碌，暫假設兩者獨立。隨機到訪時至少有一部空閒的概率是多少？怎樣用模擬核對？|Two printers each have a 20% chance of being busy. Assume independence for now. What is the chance at least one is available on a random visit? How can a simulation check it?",
    idea: "把 0 至 9 十個等可能數字中 0、1 指為忙碌。抽一個數字模擬一部機的狀態。一次到訪抽兩個獨立數字，合成一次完整試驗。重複多次，以達標次數除以到訪次數估計概率。|Choose uniformly among digits 0 to 9. Let 0 and 1 mean busy. One digit models one printer. Draw two independent digits per visit to complete one trial. Repeat visits and divide successes by visits.",
    work: "100 對等可能數字中，兩部都忙佔 2×2=4 對，至少一部空閒佔 96/100=0.96。\n例如 (0,1)、(2,0)、(7,8)、(1,9) 四次中三次有空位，頻率為 0.75。這組手選示例展示計法，實際模擬要記錄種子和重複次數。|Of 100 equally likely pairs, 2×2=4 have both busy, leaving 96/100=0.96 with availability.\nIn the four illustrative pairs (0,1), (2,0), (7,8), (1,9), three have availability, a frequency of 0.75. These hand-picked examples show the calculation. Record the seed and number of visits for an actual simulation.",
    hint: "先找出完全沒有空閒機器的數字對，再用補集。|Find the digit pairs with no free printer, then take the complement.",
    try: "兩個櫃台同時因例會關閉的概率為 20%，其餘時間均開放。若用兩個獨立數字模擬至少一個開放，會高估多少？怎樣修正？|Two desks close together for meetings with probability 20% and are both open otherwise. By how much would independent draws overestimate the chance of at least one being open? How would you fix it?",
    answer: "共同關閉時，至少一個開放概率為 1−0.2=0.8。獨立模型給 1−0.2²=0.96，高估 16 個百分點。每次用同一個數字決定兩個櫃台是否開放。|Joint closure gives availability 1−0.2=0.8. Independence gives 1−0.2²=0.96, too high by 16 percentage points. Use one shared draw for the two desks on each visit.",
    pitfall: "固定種子可重現一次計算。增加重複次數仍不能修正錯誤的獨立假設。|A fixed seed reproduces a run. More repetitions cannot correct a false independence assumption.",
    change: "將重複次數由 500 改至 5000，對照相同和不同種子的結果。單次誤差未必每次縮小。|Increase repetitions from 500 to 5000. Compare matching and different seeds. An individual error may not shrink each time.",
    code: `from random import Random
n = 500
for seed in [17,17,29]:
    rng = Random(seed)
    hits = 0
    for _ in range(n):
        a, b = rng.randrange(10), rng.randrange(10)
        hits += a >= 2 or b >= 2
    print(seed, n, hits/n, 'target', 0.96)`
  },
  // P16
  {
    ask: "展館輸送帶每半分鐘送出一組座艙。假設等候時間均勻分佈於 0 至 0.5 分鐘。等候 0.1 至 0.3 分鐘的概率是多少？密度可否大於 1？|Exhibition pods depart every half minute. Assume waiting time is uniform from 0 to 0.5 minutes. What is the probability of waiting 0.1 to 0.3 minutes? Can the density exceed 1?",
    idea: "把相對頻數直方圖的組距縮小，並增加觀察次數，想像柱頂連成密度圖。密度非負，總面積為 1。區間概率是該段曲線下的面積，亦等於兩端累積概率之差。|Imagine collecting more observations and narrowing a relative-frequency histogram until its shape suggests a density curve. A density is nonnegative with total area 1. Interval probability is the area under the curve, also the difference of cumulative probabilities at the endpoints.",
    work: "均勻分佈是矩形，闊 0.5 分鐘，高 1/0.5=2 每分鐘。概率是 (0.3−0.1)×2=0.4。\n區間內 F(t)=2t，故 F(0.3)−F(0.1)=0.6−0.2=0.4。恰好 0.2 分鐘的矩形闊度是零，概率也是零。|The uniform rectangle is 0.5 minutes wide and 1/0.5=2 per minute high. The probability is (0.3−0.1)×2=0.4.\nWithin the support F(t)=2t, so F(0.3)−F(0.1)=0.6−0.2=0.4. Exactly 0.2 minutes spans zero width and has probability zero.",
    hint: "先畫闊 0.5、面積 1 的長方形，標出所求時間段。|Draw a rectangle of width 0.5 and area 1. Shade the requested interval.",
    try: "一部儀器的讀數均勻分佈於 0 至 2 秒，螢幕四捨五入至一位小數。顯示 1.0 秒與實際恰好 1 秒各有多大概率？|A reading is uniform from 0 to 2 seconds. The display rounds to one decimal place. Compare the probabilities of displaying 1.0 seconds and measuring exactly 1 second.",
    answer: "顯示 1.0 對應 0.95 至不足 1.05 秒，概率 (1.05−0.95)/2=5%。恰好 1 秒的概率為零。連續模型下，端點的取捨不影響面積。|The display 1.0 covers 0.95 to under 1.05 seconds, giving (1.05−0.95)/2=5%. Exactly 1 second has probability zero. Endpoint conventions leave area unchanged in this continuous model.",
    pitfall: "密度有單位，乘上時間才得到無單位的概率。|Density has units. Multiplying by a time width gives a unitless probability for a constant density.",
    change: "把班距改為 1 分鐘，預測密度、同一區間概率及總面積的變化。|Increase the interval to 1 minute. Predict the density, the same interval's probability and the total area.",
    code: `width = 0.5
step = 0.01
density = [1/width]*(round(width/step)+1)
cdf = [0]
for a,b in zip(density, density[1:]):
    assert min(a,b) >= 0
    cdf.append(cdf[-1]+step*(a+b)/2)
assert abs(cdf[-1]-1) < 1e-10
print(density[0], round(cdf[30]-cdf[10],6), round(cdf[-1],6))`
  },
  // P17
  {
    ask: "量尺誤差按平均 0、標準差 2 毫米的常態分佈建模。誤差超出 −4 至 4 毫米的機會多大？標準常態累積表給 Φ(0)=0.5、Φ(1)=0.84134、Φ(2)=0.97725。|Ruler errors follow a proposed normal model with mean 0 and standard deviation 2 mm. How often do errors fall outside −4 to 4 mm? The standard normal table gives Φ(0)=0.5, Φ(1)=0.84134 and Φ(2)=0.97725.",
    idea: "常態曲線呈對稱鐘形。把門檻 x 減平均 μ 再除以正標準差 σ，得到距離平均多少個標準差的 z 分數。若原來服從常態分佈，標準化後便可查標準常態左側面積 Φ(z)。|A normal curve is symmetric and bell-shaped. Subtract mean μ from threshold x and divide by positive standard deviation σ to express distance in standard deviations. For a normal variable, this z score lets us look up the area to its left, Φ(z), under the standard normal curve.",
    work: "上限的 z=(4−0)/2=2，右尾面積 1−0.97725=0.02275。下限 z=−2，按對稱性左尾面積相同。\n合共超限概率約 2×0.02275=4.55%。先用觀察值作圖，檢查有沒有偏斜、界限或過多極端誤差。|The upper z score is (4−0)/2=2, giving right-tail area 1−0.97725=0.02275. The lower z score is −2, with equal left-tail area by symmetry.\nThe combined chance is about 2×0.02275=4.55%. Plot observations to check for skew, bounds or too many extreme errors.",
    hint: "在鐘形圖上標出 −4 和 4，把兩段不合格區域塗色。|Mark −4 and 4 on the bell curve and shade both rejection regions.",
    try: "包裝機的裝量假設服從平均 500 克、標準差 5 克的常態分佈。低於 495 克便要返工。估計返工比例，並解釋若有硬性下限 495 克時有何問題。|Fill weights are modelled as normal with mean 500 g and standard deviation 5 g. Packs under 495 g need rework. Estimate the share. What if a physical cutoff enforces a minimum of 495 g?",
    answer: "z=(495−500)/5=−1。只取左尾，Φ(−1)=1−0.84134≈15.87%。若硬性下限確實生效，低於 495 克的機會為零，這個常態模型會高估風險。|z=(495−500)/5=−1. Use only the left tail, Φ(−1)=1−0.84134≈15.87%. An enforced lower bound gives zero chance below 495 g, so this normal model would overstate the risk.",
    pitfall: "改變中心和尺度不能消除偏態。少量數據看似對稱，仍未足以證明常態假設。|Changing centre and scale cannot remove skew. A small symmetric-looking data set cannot establish normality.",
    change: "將標準差改為 4 毫米，先用 Φ(1) 預測雙尾風險。程式另列一小批示例誤差的頻數圖，判斷假設是否值得再查。|Change the standard deviation to 4 mm and predict the two-tail risk using Φ(1). Inspect the example frequency plot for reasons to question the assumption.",
    code: `from statistics import NormalDist
sigma = 2
model = NormalDist(0, sigma)
print(round(model.cdf(-4)+1-model.cdf(4),6))
obs = [-3,-2,-1,-1,0,0,0,1,2,7]
for x in range(min(obs), max(obs)+1):
    print(x, '*'*obs.count(x))`
  },
  // P18
  {
    ask: "每位訪客等 2 或 6 分鐘，兩者等可能，訪客之間獨立。抽 2 人或 8 人，樣本平均的標準誤各是多少？能否拿個人標準差代替？|Each visitor waits 2 or 6 minutes with equal probability, independently of others. What is the standard error of a sample mean for 2 and 8 visitors? Could individual standard deviation replace it?",
    idea: "標準誤是多次同樣抽樣所得平均數的標準差。假設總體方差有限。對獨立同分佈觀察，先把每次觀察減去總體平均。任意兩次的差相乘，期望為 0×0=0。展開總和的平方後，只剩 n 個平方項對方差有貢獻，故總和的方差為 nσ²。把總和除以 n 得到平均數，方差成為 nσ²/n²=σ²/n，開方得 σ/√n。|Standard error is the standard deviation of the means from repeated samples. Assume finite population variance. For independent identically distributed observations, subtract the population mean from each observation. The expected product from any two separate draws is 0×0=0. In the squared sum only n square terms contribute to the variance, giving nσ². Dividing the sum by n gives variance nσ²/n²=σ²/n, hence standard error σ/√n.",
    work: "個人平均 4，離均差 ±2，方差 4，標準差 2 分鐘。兩人平均可能是 2、4、4、6，方差 (4+0+0+4)/4=2，標準誤約 1.414 分鐘。八人標準誤 2/√8≈0.707 分鐘。\n若 σ 未知，樣本離均差和為零，最後一項由其餘決定。用離均差的平方和除以 n−1 估總體方差，要求 n>1。這是方差的無偏估計，開方後一般不再無偏。開方得樣本標準差 s，再用 s/√n 估標準誤。|Each visitor has mean 4, deviations ±2, variance 4 and standard deviation 2 minutes. For two visitors the equally likely means 2, 4, 4, 6 have variance (4+0+0+4)/4=2 and standard error about 1.414 minutes. For eight it is 2/√8≈0.707 minutes.\nWhen σ is unknown, sample deviations sum to zero, fixing the last from the rest. Estimate population variance by dividing their sum of squares by n−1 for n>1. This estimates variance without bias, but the square root generally has bias. Take the square root for sample standard deviation s and use s/√n to estimate standard error.",
    hint: "把兩人可能的四對等候時間逐一列出，每對只記一個平均值。|List all four possible pairs of waits, recording one mean per pair.",
    try: "每次獨立檢查合格概率為 0.8，以 1 表示合格、0 表示不合格。100 次的合格比例有多大標準誤？若全部來自同一批次，需查甚麼？|Each independent check passes with probability 0.8. Code passes as 1 and failures as 0. Find the standard error of the pass proportion over 100 checks. What needs checking for a single production batch?",
    answer: "合格比例是零一平均。單次方差 0.8×1²+0.2×0²−0.8²=0.16，標準誤 √(0.16/100)=0.04，即 4 個百分點。共用批次可能造成相關，獨立公式或會低估波動。|A pass proportion is a mean of zeros and ones. Single-check variance is 0.8×1²+0.2×0²−0.8²=0.16. Standard error is √(0.16/100)=0.04, or 4 percentage points. A shared batch may create dependence and make the independent formula understate variation.",
    pitfall: "樣本量增至四倍，平均數的標準誤才減半。個別等候時間的散布仍然不變。|Quadrupling the sample size halves the standard error of the mean. Individual waits retain their original spread.",
    change: "將 8 改為 4，對照平均值分佈、標準誤和兩種分母下的平均方差估計。|Replace 8 by 4. Compare the distribution of sample means, the standard error and average variance estimates using both denominators.",
    code: `from itertools import product
from collections import Counter
from statistics import mean, pstdev, pvariance, variance
for n in [2,8]:
    rows = list(product([2,6], repeat=n))
    means = [mean(x) for x in rows]
    print(n, sorted(Counter(means).items()))
    print('sum variance', pvariance([sum(x) for x in rows]))
    print('SE', pstdev(means))
    print('n', mean(pvariance(x) for x in rows))
    print('n-1', mean(variance(x) for x in rows))`
  },
  // P19
  {
    ask: "一天 100 人次等候。繁忙時段佔 20 人次，平均 10 分鐘。其餘 80 人次平均 5 分鐘。若只在繁忙時段訪問，或兩時段各抽相同人數，預期結果如何？|There are 100 visits in a day. Peak hours have 20 visits averaging 10 minutes. The remaining 80 average 5 minutes. What estimates would we expect from a peak-only survey or equal samples from both periods?",
    idea: "先指定想描述的全體，再看誰有機會入樣。隨機誤差令每次結果有差異。抽樣偏差則令長期平均偏離目標。各組內有代表性而且已知各組份額時，可按全體份額加權。|Identify the target population and who has a chance of selection. Random error varies across samples. Selection bias moves the long-run average away from the target. With representative samples within groups and known population shares, use those shares as weights.",
    work: "整體平均 (20×10+80×5)/100=6 分鐘。繁忙時段內均勻抽樣的預期平均為 10 分鐘，高估 4 分鐘。\n兩段各均勻抽相同人數後直接平均，預期為 (10+5)/2=7.5 分鐘。按人次加權則為 0.2×10+0.8×5=6 分鐘。|The overall mean is (20×10+80×5)/100=6 minutes. Uniform sampling within the peak gives an expected mean of 10 minutes, an overestimate of 4 minutes.\nEqual random samples from each period give an unweighted expectation of (10+5)/2=7.5 minutes. Visit weights give 0.2×10+0.8×5=6 minutes.",
    hint: "把 100 格分成兩區，一張代表一人次。兩個區域在樣本中各佔多少？|Split 100 squares into two regions, one square per visit. What share does each region receive in the sample?",
    try: "想了解全校學生每天閱讀的平均時間。圖書館收到 60 份問卷，其中 20 人各填兩份，其餘各填一份。共有多少人回答？刪除重複後還缺甚麼？|To estimate daily reading time across a school, a library collects 60 forms. Twenty people each submit twice and the rest once. How many people responded? What remains after removing duplicates?",
    answer: "20×2=40 份來自重複填答者，另有 60−40=20 人，合共 40 人。先按人處理重複紀錄，再從全校名冊抽訪未到館學生。沒有這一群的資料，單靠調整現有權重不能還原其平均。|The repeat respondents supplied 20×2=40 forms, leaving 60−40=20 others, hence 40 people. Resolve duplicate records by ID and sample non-visitors from the school roll. Reweighting current replies alone cannot reveal the missing group's mean.",
    pitfall: "從同一份偏窄名單抽更多人，可以讓估計更集中，卻仍集中在錯誤的目標附近。|More draws from a narrow list can tighten estimates around the wrong target.",
    change: "先比較抽 5 人及 50 人的結果，再把 50 改成 100。名單用各組平均上下相差 1 分鐘的示例。每次有放回抽樣，觀察估計的散布與偏差。|Compare 5 and 50 draws, then change 50 to 100. Simulated waits are one minute above or below each group mean. Sample with replacement to compare spread and bias.",
    code: `from random import Random
from statistics import mean, pstdev
peak = [9,11]*10
all_visits = peak + [4,6]*40
rng = Random(27)
for frame in [peak, all_visits]:
    for n in [5,50]:
        estimates = [mean(rng.choices(frame,k=n)) for _ in range(400)]
        bias = mean(estimates)-mean(all_visits)
        print(len(frame), n, round(bias,4), round(pstdev(estimates),4))`
  },
  // P20
  {
    ask: "甲站有 30 輛單車，乙站有 60 輛。明天仍在原站的概率，甲為 80%，乙為 60%。假設所有單車明天都在這兩站之一，各站預期有多少輛？|Station A has 30 bikes and B has 60. The chance of remaining at the same station tomorrow is 80% at A and 60% at B. All bikes will be at one of these two stations. How many are expected at each?",
    idea: "先畫兩個站，再畫往返和留站箭頭。每一欄代表出發站，每一行代表到達站。把去向概率乘起始車數，逐行相加便得到預期車數。每欄概率和為 1，所以預期總量不變。|Draw two stations, arrows between them and loops for stays. Each column is an origin and each row a destination. Multiply each probability by its starting count and sum across a row for expected arrivals. Each column sums to 1, conserving the expected total.",
    work: "矩陣的兩行為 (0.8,0.4)、(0.2,0.6)。明天甲預期 0.8×30+0.4×60=48 輛，乙預期 0.2×30+0.6×60=42 輛，合共 90。\n用直向量時算 Mx。若像天氣轉移表般以橫向量記錄，就要將矩陣轉置，算 xᵀMᵀ。兩種方向都只用今天的 30 和 60。|Rows of M are (0.8,0.4) and (0.2,0.6). A expects 0.8×30+0.4×60=48 bikes and B expects 0.2×30+0.6×60=42, totalling 90.\nWith a column use Mx. For a row as in a weather transition table, transpose M and use xᵀMᵀ. Both calculations use today's 30 and 60 only.",
    hint: "先把甲的 30 輛按去向分成兩份，再對乙做同樣的事。|Split A's 30 by destination, then do the same for B.",
    try: "兩房間各有 3 人。甲房的人有 0.8 機會留下，乙房的人有 0.3 機會留下，其餘走到另一房。預期人數可否有小數？兩房分別向下取整有何後果？|Two rooms each hold 3 people. People in A stay with probability 0.8 and those in B with probability 0.3, moving to the other room otherwise. Can expectations be fractional? What if both are rounded down?",
    answer: "甲預期 3×0.8+3×0.7=4.5 人，乙預期 3×0.2+3×0.3=1.5 人。期望代表多次重複的平均，每次實際人數必為整數。各自向下取整得 4+1=5，少了一人。|A expects 3×0.8+3×0.7=4.5 people and B expects 3×0.2+3×0.3=1.5. Expectations average repeated trials, while each actual count is integral. Rounding down separately gives 4+1=5, losing one person.",
    pitfall: "先把甲改成 48 再計乙，會把新狀態混入同一步，令總量錯誤。|Overwriting A with 48 before updating B mixes old and new states in one step, breaking the total.",
    change: "把甲的起始數改成 31，核對兩個方向和一次整數模擬的總量。模擬另假設每輛車獨立選擇。|Change A's starting count to 31. Check both orientations and a single whole-bike simulation for conservation. The simulation additionally assumes independent choices.",
    code: `from random import Random
x = [30,60]
M = [[0.8,0.4],[0.2,0.6]]
MT = list(zip(*M))
col = [sum(p*n for p,n in zip(r,x)) for r in M]
row = [sum(x[i]*MT[i][j] for i in range(2)) for j in range(2)]
rng = Random(42)
a = sum(rng.random()<p for p,n in zip(M[0],x) for _ in range(n))
print(col, row, [a,sum(x)-a])
assert col == row and abs(sum(col)-sum(x)) < 1e-9`
  },
  // P21
  {
    ask: "自修室每晚有 3 個預約，每人到場概率估計為 0.8。若至少兩人出席的概率達 85% 才增派導師，應否增派？最近五晚出席人數為 3、3、0、3、3。|A study room has 3 bookings nightly. Each person has an estimated 0.8 chance of attending. Assign a tutor if the chance of at least two attending reaches 85%. Should you assign one? Attendance over five nights was 3, 3, 0, 3, 3.",
    idea: "先問量度的是一次成敗、固定人數中的成功數、時段內到達次數，還是連續時間。這裏每天只有 0 至 3 人，先檢查出席是否獨立，再與經驗比例比較。|Identify a single yes/no event, successes in a fixed group, arrivals during an interval or continuous time. Here attendance ranges from 0 to 3. Check whether attendance decisions are independent and compare with the observed share.",
    work: "若三人獨立，預期 3×0.8=2.4 人。至少兩人的概率為 3×0.8²×0.2+0.8³=0.896，應增派。泊松模型會容許多於 3 人。\n若三人結伴同來同去，平均仍是 2.4 人，達標概率只有 0.8。五晚平均 12/5=2.4，達標佔 4/5。兩個模型給不同建議，應先查結伴情況並增收紀錄，暫採可調動的安排。|Under independence the mean is 3×0.8=2.4 people. At least two attend with probability 3×0.8²×0.2+0.8³=0.896, supporting a tutor. A Poisson model would allow more than three.\nIf all attend together or all stay away, the mean remains 2.4 but the chance falls to 0.8. The observed mean is 12/5=2.4 and the target was met on 4/5 nights. Keep staffing flexible while checking group bookings and collecting more records.",
    hint: "先圈出可能的人數。再想像三人共乘一輛車，某晚車沒有到。|List the possible counts. Imagine the three share a ride and it fails to arrive one evening.",
    try: "一條新路線的六次等候為 1、2、3、4、5、15 分鐘。若至少 90% 乘客在 5 分鐘內上車才維持班次，先提出一個判斷。說明還需甚麼資料，並排除一種不合適的模型。|Six waits on a new route are 1, 2, 3, 4, 5 and 15 minutes. Keep the schedule if at least 90% of passengers board within 5 minutes. Give a provisional judgement, identify missing information and rule out an unsuitable model.",
    answer: "按每筆代表一名乘客，平均 30/6=5 分鐘，達標佔 5/6≈83.3%，未達 90%。原始等候是連續時間，二項分佈可在條件合適時描述達標人數，不能直接描述時長。先按時段補抽乘客，查是否多人等同一班車，再決定班次。|With one record per passenger, the mean is 30/6=5 minutes but only 5/6≈83.3% board within five minutes. This falls short of 90%. Wait duration is continuous. A binomial model could count successes under suitable conditions but cannot model duration directly. Sample by period and check for people sharing the same bus before fixing the schedule.",
    pitfall: "平均相同的模型，達標風險仍可不同。五晚剛好配合一個模型，也未足以證明它正確。|Models with equal means can give different target risks. Five matching nights cannot establish that a model is correct.",
    change: "把決策門檻由 85% 調低至 80%。保持到場概率不變，檢查建議對依賴關係是否仍敏感。|Lower the decision threshold from 85% to 80%, keeping attendance probability fixed. Does arriving as a group still change the decision?",
    code: `from statistics import mean
obs = [3,3,0,3,3]
p, threshold = 0.8, 0.85
cases = [('independent',3*p,3*p*p*(1-p)+p**3),
         ('together',3*p,p),
         ('records',mean(obs),mean(x>=2 for x in obs))]
for label,m,chance in cases:
    print(label, round(m,4), round(chance,4), chance>=threshold)`
  }
]
