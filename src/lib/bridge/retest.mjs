// Keyed by the group being recalled. Keep the follow-up destination separate from the prompt.
export default {
  d01: {
    q: '場館有 30 個儲物櫃，18 個有鎖匙、17 個有密碼，其中 9 個兩者都有。只有一種開啟方式的櫃才須改裝。要改裝多少個？是否所有櫃都能開啟？假設只有這兩種方式。|A hall has 30 lockers. Of these, 18 take keys, 17 take codes and 9 take both. Retrofit only those with exactly one opening method. How many need work? Can every locker be opened if these are the only two methods?',
    a: '只用鎖匙有 18−9 = 9 個，只用密碼有 17−9 = 8 個，改裝 17 個。加上兩者都有的 9 個，共 26 個能開啟，仍有 30−26 = 4 個不能開啟。|There are 18−9 = 9 key-only lockers and 17−9 = 8 code-only lockers. Retrofit 17. Adding the 9 with both gives 26 that can open, leaving 30−26 = 4 that cannot.',
    review: 'd02'
  },
  d05: {
    q: '五幅不同的相片中選三幅展出，海景和山景兩幅不能同時入選。若只選作品，有多少種選法？若還要排出左、中、右的位置呢？|Choose three of five distinct photos. The sea and mountain photos cannot both appear. How many selections are possible? How many displays if left, middle and right also matter?',
    a: '先不排位置，共有 5×4×3÷6 = 10 組。海景與山景同時出現時，第三幅有 3 選，扣去後餘 7 組。每組有 3×2×1 = 6 種位置安排，共 7×6 = 42 種展法。|Ignoring positions gives 5×4×3÷6 = 10 sets. With both forbidden partners present there are 3 choices for the third photo, leaving 7 valid sets. Each has 3×2×1 = 6 arrangements, giving 7×6 = 42 displays.',
    review: 'd09'
  },
  d10: {
    q: '充電盒上限 20 Wh，起初儲有 14 Wh。每輪先充入 10 Wh，超額立即浪費，再耗去當時電量的一半。兩輪後還有多少電？共浪費多少？|A 20 Wh battery starts at 14 Wh. Each cycle adds 10 Wh, immediately discards any overflow, then uses half the stored energy. After two cycles, how much remains and how much was discarded in total?',
    a: '第一輪充至 14+10 = 24 Wh，超額 4 Wh，實存 20 Wh，耗用後餘 10 Wh。第二輪剛好充至 20 Wh，沒有超額，耗用後仍餘 10 Wh。兩輪合共浪費 4 Wh。若先耗電才截去超額便會高估存量。|Cycle one reaches 14+10 = 24 Wh before losing 4 Wh to the cap. Half of 20 Wh leaves 10 Wh. Cycle two reaches 20 Wh exactly and again ends at 10 Wh. Total waste is 4 Wh. Applying the cap after use would overestimate storage.',
    review: 'd14'
  },
  c01: {
    q: '升降台在第 0 至 2 秒的高度為 h(t) = 2t 米，第 2 至 4 秒為 h(t) = 6−t 米。第 2 秒有沒有高度跳變？能否給出該刻唯一的瞬時速度？|A platform has height h(t) = 2t metres from 0 to 2 seconds, then h(t) = 6−t metres from 2 to 4 seconds. Does its height jump at 2 seconds? Is there a unique instantaneous velocity then?',
    a: '兩式代入 2 都得 4 米，左右逼近的高度也同為 4 米，所以沒有跳變。從左算斜率為 2 m/s，從右算為 −1 m/s。兩側速度不同，按這條折線無法指定唯一的瞬時速度。|Both expressions give 4 m at 2, also the limiting height from either side. There is no jump. The left slope is 2 m/s and the right slope is −1 m/s. These disagree, so the piecewise model has no unique instantaneous velocity there.',
    review: 'c04'
  },
  c06: {
    q: '軟件把相片的寬和高同時放大到原來的 1+0.2t 倍，t 是秒數。原來面積是 50 平方厘米。第 5 秒時面積每秒增加多少？|Software scales both width and height of a photo by 1+0.2t after t seconds. The original area is 50 square centimetres. How fast is the area growing at 5 seconds?',
    a: '兩邊都放大，所以面積 A(t) = 50(1+0.2t)²。外層平方求導後還要乘內層的 0.2，得 A′(t) = 50×2(1+0.2t)×0.2 = 20(1+0.2t)。代入 5 得每秒 40 平方厘米。|Both dimensions scale, so A(t) = 50(1+0.2t)². Differentiate the square and multiply by the inner rate 0.2 to get A′(t) = 50×2(1+0.2t)×0.2 = 20(1+0.2t). At 5 this is 40 square centimetres per second.',
    review: 'c09'
  },
  c11: {
    q: '烘乾時間 t 可在 2 至 5 分鐘之間連續調節，兩端也可選。每批成本為 C(t) = (t−6)²+8 元。應設定多久才能使成本最低？說明理由。|Drying time t is adjustable continuously from 2 to 5 minutes inclusive. Cost per batch is C(t) = (t−6)²+8. Which setting minimises the cost, and why?',
    a: 'C′(t) = 2(t−6)，在整個可行區間都小於零，成本一直下降。6 分鐘超過上限，應選 5 分鐘，成本 1+8 = 9 元。另一端 2 分鐘要 16+8 = 24 元。|C′(t) = 2(t−6) is negative throughout the allowed interval, so cost falls throughout. Six minutes exceeds the cap. Choose 5 minutes at 1+8 = 9 per batch. The other endpoint costs 16+8 = 24.',
    review: 'c12'
  },
  c14: {
    q: '雪櫃起初為 7 °C。第 0、1、4 分鐘的瞬時溫度變化率依次是 −2、0、1 °C/min。假設相鄰讀數之間變化率沿直線改變，末溫是多少？撤去假設後還能確定嗎？|A fridge starts at 7 °C. Instantaneous temperature rates at minutes 0, 1 and 4 are −2, 0 and 1 °C/min. Assume the rate varies linearly between readings. Find the final temperature. Is it determined without that assumption?',
    a: '首段變化為 (−2+0)÷2×1 = −1 °C，次段為 (0+1)÷2×3 = 1.5 °C。末溫 7−1+1.5 = 7.5 °C。若段內速率曾升高再回落，三個讀數不變也能有不同總變化，故撤去假設便不能確定。|The first change is (−2+0)÷2×1 = −1 °C and the second is (0+1)÷2×3 = 1.5 °C. The final temperature is 7−1+1.5 = 7.5 °C. A rate peak between observations could change the total without changing the readings, so the assumption matters.',
    review: 'c15'
  },
  l01: {
    q: '風把氣球向西吹了 6 米、向北吹了 8 米。以向東和向北為正方向，依次寫出位移、直線距離及沿位移方向長 1 米的移動。|Wind moves a balloon 6 m west and 8 m north. With east and north positive in that order, give the displacement, direct distance and a 1 m move in the same direction.',
    a: '向西令第一格為負，所以位移是 (−6,8) 米。距離平方為 36+64 = 100 平方米，距離 10 米。兩格都除以 10 得 (−0.6,0.8) 米，長度平方為 0.36+0.64 = 1 平方米。|West gives a negative first component, so displacement is (−6,8) m. Squared distance is 36+64 = 100 square metres, giving 10 m. Divide both components by 10 for (−0.6,0.8) m. Its squared length is 0.36+0.64 = 1 square metre.',
    review: 'l03'
  },
  l05: {
    q: '兩款花束甲、乙分別用 3、1 枝白花和 1、2 枝紅花。兩家分店依次訂購 (甲 1、乙 2) 和 (甲 2、乙 0)。如何用兩張表算出每店各色花的數量？|Bouquets A and B use 3 and 1 white stems respectively, and 1 and 2 red stems respectively. Branch one orders 1 A and 2 B. Branch two orders 2 A and 0 B. Use two tables to find the stem counts by colour for each branch.',
    a: '用料表按白、紅分行，甲、乙分列，兩行是 (3,1)、(1,2)。訂單表按甲、乙分行，兩店分列，兩行是 (1,2)、(2,0)。以用料表逐行乘訂單表各列，首店得 (3+2,1+4) = (5,5) 枝，次店得 (6,2) 枝。兩表中間的花束次序須一致。|The usage table has white and red rows (3,1) and (1,2), with A and B columns. The order table has A and B rows (1,2) and (2,0), with branch columns. Dot each usage row with each order column. Branch one gets (3+2,1+4) = (5,5) stems and branch two (6,2). The bouquet order must match across the tables.',
    review: 'l07'
  },
  l09: {
    q: '兩款電池每顆都重 50 克，容量分別為 2 和 3 Wh。共 10 顆、重 500 克。單靠這兩項紀錄能否確定各款數量？若總容量為 26 Wh 呢？|Two battery types both weigh 50 g each and store 2 and 3 Wh respectively. A pack contains 10 cells weighing 500 g. Can those records identify both counts? What if total capacity is 26 Wh?',
    a: '設 x、y 為兩款數量。重量式 50x+50y = 500 只是 x+y = 10 的 50 倍，未能區分。加上 2x+3y = 26，減去兩倍件數式得 y = 6，所以 x = 4。容量核對為 8+18 = 26 Wh，兩數均為非負整數。|Let x and y be the counts. The weight equation 50x+50y = 500 repeats x+y = 10 scaled by 50, leaving the split unknown. Subtract twice the count equation from 2x+3y = 26 to get y = 6 and x = 4. Both are nonnegative integers and give 8+18 = 26 Wh.',
    review: 'l12'
  },
  p01: {
    q: '兩部機器完成三次測試的時間分別為甲 (6,6,6) 秒、乙 (3,6,9) 秒。兩者每次都預測需時 7 秒。按這三次紀錄，比較兩機的平均時間、時間標準差和平均絕對預測誤差。|Machine A takes (6,6,6) seconds in three trials and B takes (3,6,9). Every prediction for both is 7 seconds. Describe these three records per machine by mean time, standard deviation and mean absolute prediction error.',
    a: '兩機平均都是 18÷3 = 6 秒。按整批紀錄以 3 為分母，甲的標準差為 0，乙為 √((9+0+9)÷3) = √6 秒。改與預測 7 秒比較，甲平均絕對誤差為 1 秒，乙為 (4+1+2)÷3 = 7/3 秒。穩定的機器也可以每次都預測錯。|Both means are 18÷3 = 6 seconds. Using 3 as the divisor for the complete records, A has standard deviation 0 and B has √((9+0+9)÷3) = √6 seconds. Relative to 7, mean absolute error is 1 second for A and (4+1+2)÷3 = 7/3 seconds for B. Stable timings can still be consistently mispredicted.',
    review: 'p05'
  },
  p06: {
    q: '甲線有 80 班車，其中 10% 遲到。乙線有 20 班車，其中 20% 遲到。從所有遲到班次中等可能抽一班，來自哪一線的機會較大？是多少？|Route A has 80 trips with 10% late. Route B has 20 trips with 20% late. Choose one late trip uniformly from all late trips. Which route is more likely and with what probability?',
    a: '甲線遲到 80×0.10 = 8 班，乙線遲到 20×0.20 = 4 班，共 12 班。抽中甲線的概率為 8÷12 = 2/3，較乙線的 1/3 大。乙線遲到率較高，但班次較少。|A contributes 80×0.10 = 8 late trips and B contributes 20×0.20 = 4, giving 12. A has probability 8÷12 = 2/3, greater than 1/3 for B. B has a higher late rate but fewer trips.',
    review: 'p10'
  },
  p11: {
    q: '四盞燈今晚各有 0.1 的概率失靈，彼此獨立。至少兩盞失靈便要維修。今晚需要維修的概率是多少？若共用電源會同時斷電，原計算仍可靠嗎？|Four lamps each have a 0.1 probability of failing tonight, independently. Two or more failures require a repair. Find the probability of repair tonight. Would the calculation still be reliable if a common power cut could disable all four?',
    a: '零盞失靈的概率為 0.9⁴ = 0.6561。恰一盞有 4 個位置，概率為 4×0.1×0.9³ = 0.2916。餘下 1−0.6561−0.2916 = 0.0523，即 5.23%。共用電源可能造成相依，須另估共同失效的概率。|No failures has probability 0.9⁴ = 0.6561. Exactly one has 4 possible positions and probability 4×0.1×0.9³ = 0.2916. The remainder is 1−0.6561−0.2916 = 0.0523, or 5.23%. A shared supply may create dependence. Estimate common failures separately.',
    review: 'p13'
  },
  p18: {
    q: '圖書館要估計全日平均借閱時間，卻只從上午到訪者獨立等機會抽樣。上午借閱時間的標準差為 12 分鐘。樣本從 36 人增加至 144 人，平均數的標準誤如何改變？能否保證更接近全日平均？|A library wants the all-day mean borrowing time but samples independently and uniformly from morning visitors only. Morning times have a standard deviation of 12 minutes. How does the standard error of the mean change from 36 to 144 observations? Is the estimate guaranteed to be closer to the all-day mean?',
    a: '上午樣本平均的標準誤由 12÷√36 = 2 分鐘降至 12÷√144 = 1 分鐘。這減少上午抽樣的波動，仍未觀察下午。若各時段平均不同，應分時段抽樣並按各時段實際到訪人數加權。|The morning mean has standard error 12÷√36 = 2 minutes, falling to 12÷√144 = 1 minute. Morning sampling variability decreases, but afternoon visitors remain unobserved. If means differ across periods, sample each period and weight by actual visitor counts.',
    review: 'p19'
  }
}
