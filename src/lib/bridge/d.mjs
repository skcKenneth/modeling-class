export default [
  {
    ask: "活動只開放給編號 1 至 5 的會員。登記表依次為 2、2、4、6。每人只派一張票，要預備多少張？|Only members 1 to 5 may attend. The sign-up sheet reads 2, 2, 4, 6. How many tickets do we need at one per person?",
    idea: "先畫一個框放入全部合資格編號，稱為全集 U。框內每個編號是元素。圈出已登記的會員便得到子集 A，圈內沒有元素就是空集 ∅。|Draw a box for the universe U of eligible IDs. Each ID is an element. Circle the members who registered to form a subset A. A circle with no elements represents the empty set ∅.",
    work: "U = {1,2,3,4,5}。四筆紀錄去重後有 {2,4,6}。6 不在 U 內，故 A = {2,4}，派 2 張。2 ∈ A 表示一個元素，{2} ⊆ A 表示一個子集。|U = {1,2,3,4,5}. Removing repeats leaves {2,4,6}. Since 6 is outside U, A = {2,4}. Issue 2 tickets. Write 2 ∈ A for an element and {2} ⊆ A for a subset.",
    hint: "先列出允許入場的所有編號，再逐個查看是否出現過。|List all eligible IDs first. Check each for at least one appearance.",
    try: "只為房間 A、B、C 統計故障。報修編號為 D、D、E。若改為統計全部 A 至 E 房間，受影響房間數如何改變？|A report covers rooms A, B and C. Tickets list D, D and E. How does the affected room count change if the report covers A through E?",
    answer: "起初 D、E 都在範圍外，集合為 ∅，共 0 間。擴大範圍後為 {D,E}，共 2 間。這只計有報修的房間，不能推斷未報修的房間一定正常。|Initially neither D nor E is in scope, so the set is ∅ with 0 rooms. Expanding the scope gives {D,E}, or 2 rooms. A room without a ticket may still have a fault.",
    pitfall: "去重只解決重複紀錄，還要按全集篩選。|Removing duplicates still leaves out-of-scope records to filter.",
    change: "把最後的 6 改為 2。比較紀錄數、不同編號數和票數。|Replace the last 6 with 2. Compare record count, unique IDs and tickets.",
    code: `rows = [2, 2, 4, 6]
eligible = set(range(1, 6))
unique = set(rows)
tickets = sorted(i for i in unique if i in eligible)
print(len(rows), len(unique), tickets, len(tickets))`,
  },
  {
    ask: "六人編號 1 至 6。上午報名 A = {1,2,4}，下午 B = {2,4,5,6}。每天每人一份午餐，要訂多少份？多少人只來一場？|Six people have IDs 1 to 6. Morning sign-ups are A = {1,2,4}, afternoon B = {2,4,5,6}. Order one lunch per attendee per day. How many lunches and how many single-session attendees?",
    idea: "畫兩個相交圓，先填重疊的交集，再填兩側。兩圓合起來是聯集，全集中不屬於聯集的部分是它的補集。|Draw overlapping circles. Fill their intersection first and then the two wings. The circles together form the union. Its complement consists of everyone in the universe outside both circles.",
    work: "重疊 {2,4} 有 2 人，只來上午 {1}，只來下午 {5,6}。兩份名單相加重複計了交集，故聯集有 3+4−2 = 5 人，訂 5 份。只來一場有 1+2 = 3 人，兩場都不來有 {3}。|The overlap {2,4} contains 2 people. The wings are {1} and {5,6}. Adding list sizes counts the overlap twice, so the union has 3+4−2 = 5 people. Order 5 lunches. The wings give 1+2 = 3 people. Only {3} attends neither.",
    hint: "先找兩份名單都出現的人，把他們的編號放在中央。|Start with the IDs that occur on both lists and put them in the middle.",
    try: "20 個路口中，12 個有燈、9 個有斑馬線，兩者都有的有 5 個。只有一種及兩者皆無的各有多少？再納入 2 個兩者皆無的路口呢？|Of 20 crossings, 12 have lights, 9 have stripes and 5 have both. How many have exactly one feature or neither? Add two crossings with neither feature.",
    answer: "只有一種有 (12−5)+(9−5) = 11 個。至少一種有 12+9−5 = 16 個，餘下 4 個沒有。原來兩項紀錄不變，擴大全集後只有一種仍有 11 個，皆無增至 22−16 = 6 個。|Exactly one gives (12−5)+(9−5) = 11. At least one gives 12+9−5 = 16, leaving 4 with neither. With the same feature records in the larger universe, exactly one stays at 11 and neither rises to 22−16 = 6.",
    pitfall: "兩場都來的人在聯集計一次，在「只來一場」計零次。|Count a double attendee once in the union and zero times in the single-session group.",
    change: "把 3 加入 B，預測四個區域中哪些會改變。|Add 3 to B and predict which of the four regions change.",
    code: `U = set(range(1, 7))
A, B = {1, 2, 4}, {2, 4, 5, 6}
print(A & B, A - B, B - A, U - A.union(B))
print(len(A.union(B)), len(A ^ B))
print(sum(i in A or i in B for i in U))
print(sum((i in A) != (i in B) for i in U))`,
  },
  {
    ask: "接單條件為重量不超過 5 kg，且距離小於 3 km。四張訂單按 (kg, km) 記作 (5,2)、(5,3)、(6,2)、(6,3)。哪些可接？|An order must weigh at most 5 kg and travel less than 3 km. Orders in (kg, km) are (5,2), (5,3), (6,2) and (6,3). Which qualify?",
    idea: "把兩項測試記為 A、B。用 1 表真、0 表假。按 11、10、01、00 排列時，「且」結果為 1000，「至少一項」為 1110，「恰一項」為 0110。「非」把 1 和 0 互換。|Call the tests A and B. Use 1 for true and 0 for false. In row order 11, 10, 01, 00 the outputs are 1000 for AND, 1110 for inclusive OR and 0110 for exactly one. NOT flips each bit.",
    work: "5 符合 ≤5，3 不符合 <3。四張訂單分別為 11、10、01、00，所以只接第一張。拒單條件是重量 >5 或距離 ≥3。|5 satisfies ≤5 while 3 fails <3. The four orders give 11, 10, 01, 00. Accept only the first. Reject when weight exceeds 5 or distance reaches or exceeds 3.",
    hint: "先為每張訂單寫兩格，分開填重量與距離的真假。|Give each order two boxes and mark its weight and distance tests separately.",
    try: "兩個閘門各可開關。有一個或以上開啟便可通風，恰好一個開啟才亮黃燈。四種狀態中，通風和亮燈各佔幾種？|Two gates may each be open or shut. Ventilation needs at least one open. A yellow light requires exactly one open. How many of the four states give ventilation and how many trigger the light?",
    answer: "按左右閘門排序，11、10、01 都通風，共 3 種。只有 10、01 亮燈，共 2 種。這是狀態數，若不知道各狀態維持時間，不能換算成通風時數。|In left-right order, 11, 10 and 01 ventilate, giving 3 states. Only 10 and 01 light up, giving 2. State counts alone give no hours of ventilation without durations.",
    pitfall: "「不小於 3」包含 3。否定條件時也要處理等號。|At least 3 includes 3. Track equality when negating a condition.",
    change: "把距離限制改為 ≤3，找出唯一改變接單結果的訂單。|Change the distance rule to ≤3 and find the only order whose acceptance changes.",
    code: `for w, d in [(5, 2), (5, 3), (6, 2), (6, 3)]:
    a, b = w <= 5, d < 3
    print(w, d, a and b, a or b, a != b, not (a and b))`,
  },
  {
    ask: "食堂每天都備 10 份飯，當日剩飯不能留用。有人說「只要兩天平均需求不超過 10，每天便夠用」。用 (9,9)、(8,12)、(11,11) 檢查。|A canteen makes 10 meals each day with no carry-over. Someone claims that a two-day average demand of at most 10 guarantees enough every day. Test (9,9), (8,12) and (11,11).",
    idea: "「若 P 則 Q」只會在 P 真而 Q 假時失敗。若成立，P 是 Q 的充分條件，Q 是 P 的必要條件。交換前後所得的逆句要另驗。|An implication from P to Q fails only if P is true and Q is false. If valid, P is sufficient for Q and Q is necessary for P. Check the converse separately.",
    work: "(9,9) 平均 9，兩天夠用。(8,12) 平均 10，第二天卻欠 2 份，已推翻原句。(11,11) 未符前提。逆句成立，兩天各 ≤10 則總數 ≤20，平均必 ≤10。|At (9,9) the mean is 9 and both days are covered. At (8,12) the mean is 10 but day two lacks 2 meals, refuting the claim. (11,11) fails the premise. The converse holds because two demands each ≤10 sum to ≤20 and average ≤10.",
    hint: "分開檢查平均數和最高一天的需求。|Check the average separately from the largest daily demand.",
    try: "兩部車各有固定路線和 8 個座位。兩線合計乘客不超過 16 是全部載走的必要條件嗎？是充分條件嗎？|Two vehicles each serve a fixed route with 8 seats. Is total demand of at most 16 necessary for carrying everyone? Is it sufficient?",
    answer: "必要。兩線各能載走便各有至多 8 人，合計至多 16 人。不充分，若為 (9,7)，總數 16 但第一線欠 1 席。固定路線下要逐線核對。|Necessary. Serving both routes means each carries at most 8, hence at most 16 together. It is insufficient since (9,7) totals 16 yet route one is short by 1 seat. Fixed routes require separate checks.",
    pitfall: "一個反例足以推翻全稱命題。幾次通過測試仍可能漏了其他情形。|One counterexample refutes a universal claim. Several passing tests may miss other cases.",
    change: "把 (8,12) 換成 (10,10)。現在清單沒有反例，這能證明原句嗎？另想一對數值。|Replace (8,12) with (10,10). Does an empty list of failures prove the claim? Find another pair.",
    code: `days = [(9, 9), (8, 12), (11, 11)]
for pair in days:
    p = sum(pair) / 2 <= 10
    q = max(pair) <= 10
    print(pair, "counterexample", p and not q)`,
  },
  {
    ask: "A、B、C 三人各自決定是否出席，至少兩人出席才開會。可開會的名單有多少種？|A, B and C each choose whether to attend. At least two must attend to meet. How many attendance lists allow a meeting?",
    idea: "依 A、B、C 次序各畫一次分叉，出席寫 1、缺席寫 0。每條完整路徑固定三個選擇，每份名單也只能走一條路徑。|Branch once for each person in A, B, C order. Write 1 for present and 0 for absent. Each path fixes all three choices, and each attendance list traces exactly one path.",
    work: "A 缺席的一邊有 000、001、010、011，只留 011。A 出席的一邊有 100、101、110、111，留後三個。合計 4 種，分別為 BC、AC、AB、ABC。|The A-absent branch has 000, 001, 010, 011. Keep only 011. The other branch has 100, 101, 110, 111. Keep the last three. The 4 lists are BC, AC, AB and ABC.",
    hint: "先定 A 缺席，再把 B、C 各自的兩個選擇列全。|Start with A absent and list both choices for B and for C.",
    try: "要為兩個站點各選早班 E 或晚班 L。唯一一輛車不能同時跑兩站。列出所有安排並指出可行的安排。|Two stops each need an early E or late L trip. One vehicle cannot visit both at the same time. List all assignments and identify the feasible ones.",
    answer: "按站點 1、2 排列有 EE、EL、LE、LL。刪去同時用車的 EE、LL，餘 EL、LE 共 2 種，前提是車能在兩班之間轉站。|In stop order 1, 2 the options are EE, EL, LE, LL. Remove EE and LL because the trips clash. EL and LE give 2 assignments if the vehicle can travel between stops in time.",
    pitfall: "交換名單中人的書寫次序不會產生新出席者。固定欄位才能看出重複。|Reordering names gives the same attendees. Keep columns fixed to detect repeats.",
    change: "改成必須恰好兩人出席。預測哪條路徑會消失。|Require exactly two attendees. Predict which path disappears.",
    code: `valid = []
for a in [0, 1]:
    for b in [0, 1]:
        for c in [0, 1]:
            if a + b + c >= 2:
                valid.append((a, b, c))
print(valid, len(valid), len(set(valid)))`,
  },
  {
    ask: "先選上午講座 A 或 B，再選工作坊。A 後可選 X、Y、Z，B 後因時間衝突只可選 Y。每人各選一項，有多少組配搭？|Choose a morning talk A or B and then a workshop. A allows X, Y or Z. B allows only Y due to timing. How many talk and workshop pairs are possible?",
    idea: "每個終點代表一種配搭。互不重疊的分支可相加。若第一步有 m 種選法，每支都接 n 個終點，把 n 加 m 次就得到 mn。|Each leaf represents one pair. Add disjoint branches. If each of m first choices leads to n endings, adding n exactly m times gives mn.",
    work: "A 支有 AX、AY、AZ，B 支有 BY。兩支第一項不同，沒有重複，共 3+1 = 4 組。直接算 2×3 會多算 BX、BZ。|A gives AX, AY and AZ. B gives BY. Their first letters differ so the branches cannot overlap. The count is 3+1 = 4. Using 2×3 would include BX and BZ.",
    hint: "把第一項相同的配搭排在同一行，數每行實有幾個選擇。|Put pairs with the same first choice in a row and count each row.",
    try: "旅客可直達，班次有 2 個。或先選 3 班車之一轉乘，每班都接上 2 班船。按班次區分行程，有多少種？|Travel by one of 2 direct services or take one of 3 buses, each connecting to 2 ferries. How many itineraries are distinct by service?",
    answer: "轉乘有 3×2 = 6 種，直達與轉乘互斥，總數 2+6 = 8 種。若按目的地計，這 8 條行程可能只到同一個地方。|Transfers give 3×2 = 6. Direct and connecting services are disjoint, giving 2+6 = 8 itineraries. All 8 could still reach one destination if counting places instead.",
    pitfall: "相加前查有沒有重複，乘之前查每一支是否一樣長。|Before adding, check for overlap. Before multiplying, check branch sizes.",
    change: "讓 B 後也能選 X。核對清單新增哪個配搭。|Allow X after B. Check which pair appears.",
    code: `after = {"A": "XYZ", "B": "Y"}
pairs = [a + b for a in after for b in after[a]]
print([len(v) for v in after.values()], pairs, len(pairs))`,
  },
  {
    ask: "四名同學 A、B、C、D 中選出記錄員和報告員。每人只可任一職，若改為可以兼任，方案數如何變化？|Choose a recorder and a presenter from A, B, C and D. How many assignments are there if one person may hold only one role, then if both roles are allowed?",
    idea: "職位有名稱，AB 與 BA 不同。n 人全部排隊有 n! = n×(n−1)×…×1 種。只填前 r 位，把後面 (n−r)! 種排法除去。若每次都可重選，就有 n 的 r 次方種。|Roles have names, so AB and BA differ. Ordering all n people gives n! = n×(n−1)×…×1. For the first r places, divide out the (n−r)! orders of the rest. Reusable choices give n to the power r.",
    work: "不可兼任時，第一職有 4 選，第二職只餘 3 選，共 4×3 = 4!/2! = 12 種。可兼任時第二職也有 4 選，共 4² = 16 種，新增 AA、BB、CC、DD。|Without doubles there are 4 choices then 3, giving 4×3 = 4!/2! = 12. With doubles both roles allow 4 choices, giving 4² = 16. The additions are AA, BB, CC and DD.",
    hint: "假定 A 已當記錄員。分別寫出兩種規則下報告員的人選。|Fix A as recorder. List possible presenters under each rule.",
    try: "一條路線有三個有序停靠位，可選五個景點。若只禁止連續兩站相同，有多少條路線？跟三站全不同相比呢？|A route has three ordered stops chosen from five sites. Count routes if only consecutive repeats are banned. Compare with three distinct stops.",
    answer: "首站有 5 選，後兩站各排除上一站，得 5×4×4 = 80 條。若全不同則有 5×4×3 = 60 條。相差 20 條都是第三站返回首站，假定任兩地可直達。|Choose 5, then 4 and 4 by excluding the previous site, giving 80 routes. Distinct stops give 5×4×3 = 60. The extra 20 all return to the start at stop three, assuming every distinct pair is connected.",
    pitfall: "先決定「交換會否變成另一個方案」，再決定「能否重選」。兩個問題要分開。|Ask whether a swap changes the assignment and separately whether reuse is allowed.",
    change: "把職位數 r 增至 3，核對不重複選取在哪一步再減少選擇。|Increase r to 3. Check where the choices shrink again without reuse.",
    code: `from itertools import permutations, product
people, r = "ABCD", 2
a = list(permutations(people, r))
b = list(product(people, repeat=r))
print(len(a), len(b), sorted(set(b) - set(a)))`,
  },
  {
    ask: "五名候選人中選兩名同等職責的代表。若把「選入兩人」改為「指定三位留隊的人」，選法會改變嗎？|Choose two equal-status delegates from five. Would the count change if you selected the three who stay behind instead?",
    idea: "兩個職責相同，AB、BA 對應同一組。每組 r 人恰有 r! 種排列，所以從 n 人中選 r 人的組合數為 $\\binom{n}{r}=n!/(r!(n-r)!)$。把空名單視為一種，故 0! = 1。|AB and BA give the same pair. Each group of r has exactly r! orders, so its count is $\\binom{n}{r}=n!/(r!(n-r)!)$. The empty list has one order, giving 0! = 1.",
    work: "先後選有 5×4 = 20 種，除以 2! 得 10 組。每一對代表都唯一對應餘下三人，反過來也成立。直接計算 5×4×3 ÷ 6 亦得 10。|There are 5×4 = 20 ordered choices. Divide by 2! for 10 pairs. Each pair determines the remaining three and vice versa. Counting triples gives 5×4×3 ÷ 6 = 10 as well.",
    hint: "先寫 AB 和 BA 最後會送出哪兩人，再檢查別的組是否也被重複計算了相同次數。|Identify who travels for AB and BA, then check the same multiplicity for each pair.",
    try: "從六項測量中保留四項，其餘存檔。若改為全部存檔，兩種規則各有多少個不同的保留集合？|Keep four of six measurements and archive the rest. Then archive everything. How many distinct retained sets does each rule permit?",
    answer: "選四項等於指定存檔的兩項，共 6×5÷2 = 15 組。全部存檔時只餘空集，只有 1 種。這假設各項可辨認，集合內無先後。|Keeping four determines the two archived, giving 6×5÷2 = 15 sets. Archiving all leaves only the empty set, or 1 possibility. This assumes distinct measurements with no ordering within a set.",
    pitfall: "零個成員和零種選法不同。空集本身也是一種選擇結果。|Zero members can still give one choice, the empty set.",
    change: "把候選名單縮至四人，分別試全選、不選和選一半。|Reduce the pool to four. Try all, none and half.",
    code: `from itertools import combinations, permutations
pool = "ABCDE"
for r in [0, 2, len(pool)-2, len(pool)]:
    groups = set(combinations(pool, r))
    unique = {tuple(sorted(p)) for p in permutations(pool, r)}
    print(r, len(groups), unique == groups)`,
  },
  {
    ask: "從 A、B、C、D、E 五人選三名組員，至少一人須持證，只有 A、B 持證。共有多少組？|Choose three of A, B, C, D and E with at least one certified member. Only A and B qualify. How many teams are possible?",
    idea: "把「至少一人」分成恰一人和恰兩人，分支互斥。另一方法是從所有組合扣除完全不合資格的組合。|Split at least one into exactly one and exactly two, which cannot overlap. Alternatively subtract every unqualified team from all teams.",
    work: "恰一名持證者有 2×3 = 6 組，因從 CDE 選兩人有 3 種。兩名持證者都在有 3 組，合計 9。用補集核對，全部 10 組扣除 CDE 這 1 組，仍得 9。|Exactly one certified member gives 2×3 = 6 teams since two of CDE can be chosen in 3 ways. Both certified members allow 3 teams, giving 9. From all 10 remove just CDE to confirm 9.",
    hint: "先找完全不符合條件的組別。|Find teams with no certified member first.",
    try: "倉庫有 4 台普通機和 2 台冷藏機。選 3 台不同機器，至少 1 台冷藏且至多 1 台普通。若再限定至多 1 台冷藏會怎樣？|A depot has 4 standard and 2 refrigerated units. Pick 3 distinct units with at least 1 refrigerated and at most 1 standard. What if at most 1 may also be refrigerated?",
    answer: "至多 1 台普通代表至少 2 台冷藏，只能兩台冷藏全選，再選 1 台普通，共 1×4 = 4 組。加上新限制後最多選 1+1 = 2 台，無可行組合。|At most 1 standard forces both refrigerated units. Add 1 of 4 standard units for 1×4 = 4 sets. With both caps, at most 1+1 = 2 units fit, giving zero feasible sets.",
    pitfall: "直接相加「有 A」和「有 B」會重複計入同時有 A、B 的組別。|Adding teams with A to those with B double-counts teams with both.",
    change: "把持證者上限由 2 改為 0，保留下限 1。空結果能否由限制解釋？|Change the upper bound from 2 to 0 and keep the minimum of 1. Explain the empty result from the constraints.",
    code: `from itertools import combinations
limit = 2
teams = list(combinations("ABCDE", 3))
ok = [t for t in teams if 1 <= len(set(t) & set("AB")) <= limit]
print(len(ok), ok)`,
  },
  {
    ask: "倉庫開門時有 12 箱。接着三天每天結束時庫存的淨變化依次為 +3、−4、+2 箱。要記錄起點和每天結餘，共需多少格？|A warehouse starts with 12 crates. Net daily changes over the next three days are +3, −4 and +2 crates. How many cells record the start and all closing stocks?",
    idea: "在時間線把數值放在點上，變化寫在箭嘴上。$S_n$ 表示完成 n 次更新後的存量，起點是 $S_0$。n 支箭嘴需要 n+1 個點。|Mark stocks at points and changes on arrows. $S_n$ is stock after n updates, starting at $S_0$. A chain of n arrows needs n+1 points.",
    work: "起點 12。第 1 天結束 12+3 = 15，第 2 天 15−4 = 11，第 3 天 11+2 = 13。記錄為 (12,15,11,13)，共 4 格。核對淨變化 13−12 = 1 箱。|Start at 12. Day 1 ends at 12+3 = 15, day 2 at 15−4 = 11 and day 3 at 11+2 = 13. The record (12,15,11,13) takes 4 cells. Net change is 13−12 = 1 crate.",
    hint: "先畫「開門」這一點，再為每個變化畫一支箭嘴。|Mark the opening point first, then draw one arrow per change.",
    try: "電量紀錄依次為 80%、75%、68%、62%，包括起點且每隔 10 分鐘讀一次。末次讀數在哪一分鐘？第二次更新消耗多少個百分點？|Battery readings of 80%, 75%, 68%, 62% include the start and are 10 minutes apart. When is the last reading? How many percentage points are used in update two?",
    answer: "四個讀數夾着 3 個間隔，末次在第 3×10 = 30 分鐘。第二次更新由 75% 到 68%，消耗 7 個百分點。假定中間沒有漏記。|Four readings span 3 gaps. The final time is 3×10 = 30 minutes. Update two runs from 75% to 68%, using 7 percentage points, assuming no missing readings.",
    pitfall: "第 2 次讀數只完成第 1 次更新。先確定下標從 0 還是 1 開始。|Reading two follows update one. Decide whether indexing begins at 0 or 1.",
    change: "在變化清單前插入 0。檢查時間格數與最終庫存是否同樣改變。|Insert 0 at the front of the changes. Check how record length and closing stock respond.",
    code: `stock = [12]
changes = [3, -4, 2]
for n, delta in enumerate(changes):
    stock.append(stock[n] + delta)
    print(n, stock[n], n+1, stock[n+1])
print(stock)`,
  },
  {
    ask: "水缸起初有 100 L，一天後餘 90 L。每天漏 10 L 和每天漏去當天起始量的 10% 都符合。再等一天能分辨嗎？|A tank starts at 100 L and has 90 L after one day. Losing 10 L daily and losing 10% of each starting volume both fit. Can another day tell them apart?",
    idea: "等差數列每步加固定差 d，從第 0 項起有 $a_n=a_0+nd$。等比數列每步乘固定比 r，故 $a_n=a_0r^n$。已知前項為零時，直接檢查乘法關係，不能相除求比。|An arithmetic sequence adds a constant d, giving $a_n=a_0+nd$ from index 0. A geometric sequence multiplies by r, giving $a_n=a_0r^n$. If a previous term is zero, test multiplication directly instead of dividing.",
    work: "相鄰差 90−100 = −10 L，比值 90÷100 = 0.9。第 2 天分別餘 100−20 = 80 L 和 100×0.9² = 81 L。相差 1 L。第 4 天為 60 和 65.61 L，較易分辨，期間不能補水。|The difference is −10 L and the ratio is 0.9. Day 2 gives 100−20 = 80 L or 100×0.9² = 81 L. The gap is 1 L. On day 4 it is easier to distinguish 60 from 65.61 L, provided there are no refills.",
    hint: "在第 1 天的 90 L 上，分別減 10 和乘 0.9。|From 90 L on day 1, separately subtract 10 and multiply by 0.9.",
    try: "每隔一小時記錄一次訪問次數，連續三段分別是 40、60、90。固定增量或固定倍率哪個較吻合？下一段估計是多少？|Hourly visit counts over three intervals are 40, 60 and 90. Which fits better, constant increments or a constant factor? Predict the next count.",
    answer: "增量為 20、30，不相等。倍率為 60÷40 = 90÷60 = 1.5。若倍率持續，下一段有 90×1.5 = 135 次。三個數值不足以保證長期如此。|Increments of 20 and 30 differ. The ratios 60÷40 and 90÷60 both equal 1.5. If this persists, predict 90×1.5 = 135 visits. Three observations cannot establish a long-term trend.",
    pitfall: "固定減量模型只能用到水缸排空。讀數誤差若太大，觀察值可能同時符合兩個模型。|A fixed loss only applies until empty. Large measurement errors can leave both models plausible.",
    change: "把觀察日數改至 8，比較兩條圖帶。每個符號約代表 2 L。|Extend to day 8 and compare the two bars. Each mark represents about 2 L.",
    code: `days = 4
for n in range(days + 1):
    for label, v in [("A", 100-10*n), ("G", 100*0.9**n)]:
        print(n, label, round(v, 2), "." * round(v / 2))`,
  },
  {
    ask: "四周的捐書目標從 10 本開始。方案甲每周多 5 本，乙每周翻倍。兩個方案各共捐多少本？|Weekly book donations start at 10. Plan A adds 5 each week and B doubles each week. Find each total over four weeks.",
    idea: "設 S 為 n 項之和。等差數列正寫和倒寫相加，每對都是首項加末項，故 $2S=n(a_1+a_n)$。等比數列乘 r 後各項移一格，相減得 $(1-r)S=a_1(1-r^n)$。若 r = 1 則直接用 $na_1$。|Let S sum n terms. Adding an arithmetic list to its reverse pairs the first and last values throughout, giving $2S=n(a_1+a_n)$. Multiplying a geometric sum by r shifts it by one place. Subtraction gives $(1-r)S=a_1(1-r^n)$. For r = 1 use $na_1$.",
    work: "甲為 10、15、20、25，共 4×(10+25)÷2 = 70 本。乙為 10、20、40、80，共 10×(1−16)÷(1−2) = 150 本。80 本只屬乙的末周。|A gives 10, 15, 20, 25 for 4×(10+25)÷2 = 70 books. B gives 10, 20, 40, 80 for 10×(1−16)÷(1−2) = 150 books. The 80 books count only the final week of B.",
    hint: "列出四個數並圈出末項，再用另一行把同一列倒寫。|List four values, circle the last and write the same list backwards underneath.",
    try: "灌溉首日用水 64 L，以後每天減半。四天水箱要供應多少？若每天不減呢？|Irrigation uses 64 L on day one, halving daily. What four-day supply is needed? What if daily use stays constant?",
    answer: "四天為 64、32、16、8 L，總量 64×(1−0.5⁴)÷0.5 = 120 L。若倍率為 1，四天 4×64 = 256 L。假設沒有其他損耗。|The amounts 64, 32, 16, 8 L sum to 64×(1−0.5⁴)÷0.5 = 120 L. At ratio 1, four days need 4×64 = 256 L. This assumes no other losses.",
    pitfall: "從第一周起數四項只乘三次倍率。求和公式中的四次方來自把整列再乘一次。|Four terms from week one require three multiplications. The fourth power in the sum comes from shifting the whole series.",
    change: "把 n 改為 1，預測所有和是否都回到首項。|Set n to 1 and predict whether every sum returns the first term.",
    code: `n = 4
a = [10 + 5*i for i in range(n)]
print(sum(a), n*(a[0] + a[-1])/2)
for r in [2, 1, 0.5]:
    direct = sum(10*r**i for i in range(n))
    formula = 10*n if r == 1 else 10*(1-r**n)/(1-r)
    print(r, direct, formula)`,
  },
  {
    ask: "水缸今晨有 40 L，每夜漏去當時的 10%，每天補水 5 L。連續兩天比較先漏後補和先補後漏，哪個方案存水較多？|A tank starts at 40 L. Each night 10% leaks and each day 5 L is added. Compare leaking first and refilling first over two days. Which retains more?",
    idea: "遞推式用上一期數值算下一期，必須給初值。把一次更新畫成兩支箭嘴。漏水使當時的量乘 0.9，補水使當時的量加 5。|A recurrence obtains the next value from the previous one and needs a starting value. Draw two arrows per step. Leakage multiplies the current volume by 0.9 and refilling adds 5.",
    work: "先漏後補用 $A_{n+1}=0.9A_n+5$，40 → 41 → 41.9 L。先補後漏用 $B_{n+1}=0.9(B_n+5)$，40 → 40.5 → 40.95 L。第二天甲多 0.95 L，其中 0.45 是首天差額剩下的部分，0.5 是新補水免漏的部分。|Leak first gives $A_{n+1}=0.9A_n+5$, or 40 → 41 → 41.9 L. Refill first gives $B_{n+1}=0.9(B_n+5)$, or 40 → 40.5 → 40.95 L. The 0.95 L advantage is 0.45 surviving from day one plus 0.5 spared on the new refill.",
    hint: "寫出第一夜兩種方案漏水前的水量，暫時不要計第二夜。|Write down each volume just before the first leak. Leave night two for later.",
    try: "一批材料起初有 50 kg，每輪加工損耗 20%，並另添 10 kg。要兩輪後仍有至少 49 kg，應在每輪加工前還是後補料？|A batch starts at 50 kg. Each cycle loses 20% during processing and receives 10 kg. To keep at least 49 kg after two cycles, add material before or after processing?",
    answer: "先補再加工，0.8×60 = 48，再得 0.8×58 = 46.4 kg。先加工後補，0.8×50+10 = 50，下一輪仍是 50 kg。應後補，前提是新料可以直接使用。|Add first to get 0.8×60 = 48 then 0.8×58 = 46.4 kg. Add last to get 0.8×50+10 = 50 and again 50 kg. Add last provided fresh material can be used directly.",
    pitfall: "兩天差額不能把第一天差額直接翻倍，先前留下的水也會漏。|The two-day gap cannot simply double because the first surplus also leaks.",
    change: "將補水量設為零。先用兩條遞推式解釋，再檢查每期差額。|Set the refill to zero. Explain with the recurrences, then check each gap.",
    code: `a = b = 40
refill = 5
for day in [1, 2]:
    a = 0.9*a + refill
    b = 0.9*(b + refill)
    print(day, round(a, 2), round(b, 2), round(a-b, 2))`,
  },
  {
    ask: "候車區可容 6 人，原有 2 人。兩輪各有 5、2 人到達。每輪先入場，超額離開，再接走最多 4 人。兩輪後還有多少人在等？流失多少人？|A waiting area holds 6 and starts with 2. New arrivals are 5 then 2. Admit first, turn excess away and then take up to 4 people. How many remain and how many were turned away?",
    idea: "先把原隊與新到者合為 T。超額流失為 max(0,T−6)，入場後有 min(T,6) 人。服務量不能大於現有人數。每輪應滿足原隊＋到達＝離開＋接走＋餘下。|Combine the queue and arrivals into T. Loss is max(0,T−6), leaving min(T,6) inside. Service cannot exceed attendance. Each round balances starting queue plus arrivals against losses, departures by vehicle and closing queue.",
    work: "第一輪共 2+5 = 7，流失 1，接走 4，餘 2。第二輪共 2+2 = 4，無流失，接走 4，餘 0。兩輪核對 2+5+2 = 1+8+0。|Round one totals 2+5 = 7. Lose 1, take 4 and leave 2. Round two totals 2+2 = 4. Lose none, take 4 and leave 0. Check 2+5+2 = 1+8+0 over both rounds.",
    hint: "先寫下第一輪接走乘客之前的人數，再按容量畫出場內和場外。|Count people before pickup in round one. Separate those inside from those outside using capacity.",
    try: "A、B、C 中選兩人輪值，至少有 A 或 B 在場，A 與 C 不能同班。兩人同職，每人每輪處理 2 份申請。選一組連值兩輪，初有 1 份，兩輪新增 6、1 份，超額留待下輪。列出可行組合和每輪結餘。|Choose two equal-role staff from A, B, C. At least one of A or B must attend and A cannot work with C. Each handles 2 requests per round. Keep one team for two rounds. Start with 1 request, add 6 then 1 before processing, and carry excess forward. List teams and closing backlogs.",
    answer: "無先後、不重選，AB、AC、BC 中剔除 AC，餘 AB、BC。每組容量 4。結餘為 max(0,原有＋新增−4)，故 1 → 3 → 0 份。共處理 8 份，無流失。假設兩人可並行。|With no ordering or repeats, remove AC from AB, AC, BC. Both AB and BC can process 4. The backlog is max(0,previous + new − 4), giving 1 → 3 → 0 requests. All 8 are served with no loss if staff work in parallel.",
    pitfall: "候車區容量限制入場，處理能力限制服務。只有被拒絕的才算流失。|Room capacity limits admission and service capacity limits output. Count only rejected arrivals as losses.",
    change: "把首輪到達改成 4，預測剛滿時有沒有流失。另看空隊能接走多少人。|Change first arrivals to 4 to fill the room exactly. Predict losses. Also check pickup from an empty queue.",
    code: `def step(q, incoming):
    total = q + incoming
    inside = min(total, 6)
    served = min(inside, 4)
    lost, left = total-inside, inside-served
    assert total == lost + served + left
    print(lost, served, left)
    return left
q = 2
for n in [5, 2]:
    q = step(q, n)
step(0, 0)
step(0, 6)`,
  },
]
