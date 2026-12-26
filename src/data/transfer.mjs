import {readFileSync} from 'node:fs'

// Students and the rendered table see exactly the same trial rows.
const seedFile='transfer/seedlings-v1.csv'
const [, ...trial]=readFileSync('public/'+seedFile,'utf8').trim().split(/\r?\n/).map(r=>r.split(','))
export const briefs=[
  {
    id:'nursery',n:'01',title:['運動場旁的育苗架','The school nursery'],version:'N1',
    story:['園藝社只夠錢買一個架，預算上限為 400 澳門元，下一批要種 100 株。社長想讓更多幼苗存活，也擔心酷熱時失收。你建議買哪一個架？甚麼情況會令你改選？',
           'The gardening club can buy one rack for at most MOP 400. It will grow 100 seedlings. Its president wants more survivors but fears losses in extreme heat. Which rack would you buy? What could change your choice?'],
    notes:['每個架分別在溫和、酷熱兩種天氣各試種一次，每次 100 株。表內為兩週後的存活株數。下一批只會遇到其中一種天氣，機會未知。價格已包括安裝，其他費用相同。',
           'Each rack had one trial in mild weather and one in extreme heat, with 100 plants per trial. Counts are survivors after two weeks. The next batch will face one of these conditions, with unknown chances. Prices include installation. Other costs are equal.'],
    headers:[['架','Rack'],['價格','MOP'],['溫和','Mild'],['酷熱','Hot']],
    rows:trial,file:seedFile,
    fileTip:['可直接手算。若用檔案，第一行是欄名。每行按逗號分成架號、價格、溫和及酷熱下的存活數。先核對四行資料，再對照架 A。',
        'You can work by hand. In the file the first line names the columns. Split each row at commas into rack, cost, mild and hot counts. Check that there are four data rows and compare A with the table.'],
    deliver:['給社長一張比較表和一段建議。展示至少兩種有理由的取捨，說明天氣未知有甚麼影響。','Send the president a comparison table and a recommendation. Justify at least two ways of weighing the trade-offs. Explain how uncertain weather affects the choice.'],
    hints:[
      ['先圈出不能違反的條件。架 D 即使每次都最好，社長能買嗎？','Circle the non-negotiable constraint. Even if D performs best each time, can the president buy it?'],
      ['兩位同學分別說「不能讓太多幼苗死去」和「長期想種活最多」。試把兩句話寫成不同的評選規則。','One student wants to limit losses in a bad season. Another wants the most survivors over many batches. Write a separate rule for each.'],
      ['若四批中一批酷熱，另外三批溫和，先加四批存活數，再除以 4。這個比例是你用來試算的假設。','Suppose one batch in four faces heat and three face mild weather. Add the four survivor counts and divide by four. This mix is a trial assumption.']
    ],
    question:['若四批中有一批酷熱，架 A 平均每批存活多少株？可填小數。','With one hot batch in four, how many plants survive per batch on average for A? Decimals allowed.'],
    expected:87.5,
    retry:['架 A 在三批各有 96 株存活，另一批有 62 株。你有把四批的總數除以 4 嗎？','A has 96 survivors in each of three batches and 62 in the fourth. Did you divide the total by four?'],
    compare:[
      ['若看兩種天氣中較低的存活數，A、B、C 依次有 62、82、74 株，選 B。D 超出預算。這只涵蓋兩次已見的試種。','By the lower observed count, A, B and C score 62, 82 and 74. B leads. D is over budget. This check covers only the two observed trials.'],
      ['若把每次試種當作往後同類天氣的代表，酷熱佔四分之一時，A、B、C 的平均數為 87.5、83.5、86，選 A。把酷熱比例改為 40%，三者成為 82.4、83.2、83.6，則 C 領先。','Treating each trial as typical, one hot batch in four gives means of 87.5, 83.5 and 86 for A, B and C. A leads. At 40% heat the means become 82.4, 83.2 and 83.6, so C leads.'],
      ['你可以用其他規則。指出哪個假設缺乏資料，並說明多做哪次試種最有用。','Other rules are possible. Identify an unsupported assumption and explain which extra trial would be most useful.']
    ],
    links:[['3.1','資料','Data'],['7.1','期望','Expectation'],['11.1','風險','Risk']]
  },
  {
    id:'bookbus',n:'02',title:['流動圖書車的星期三','Wednesday’s library bus'],version:'B1',
    story:['圖書車只有 90 分鐘，須從車廠出發並返回。館長想讓盡量多名讀者借到書，亦想照顧家中沒有網絡的讀者。請規劃星期三的行程，解釋你的取捨。若遲了 10 分鐘才出發但仍須準時回來，你會怎樣改？',
      'The library bus has 90 minutes to leave its depot and return. The librarian wants to reach many readers and to help readers without internet at home. Plan Wednesday’s route and defend your priorities. What if departure is delayed by 10 minutes but the return deadline stays fixed?'],
    notes:['每站只服務一次，停車 15 分鐘即可服務全站登記讀者。三站的登記讀者沒有重複，假設全員出席。「無網絡」已計入總數。道路雙向，車程固定。車輛容量足夠。',
      'Each stop requires one 15-minute visit to serve everyone there. Registered readers do not overlap and all are assumed to attend. Readers without internet are included in the totals. Travel times are fixed and symmetric. The bus has enough capacity.'],
    headers:[['站','Stop'],['總人數','Readers'],['無網絡','No internet'],['車廠至站（分）','Depot to stop (min)']],
    rows:[['A',34,5,16],['B',29,10,22],['C',21,18,18]],
    extra:['站與站之間的單程車程（分鐘）','Travel between stops, one way (minutes)'],
    roads:[['A ↔ B',14],['A ↔ C',25],['B ↔ C',12]],
    deliver:['交行程及給館長的短箋。保留一條被放棄的路線，寫明原因，以及延誤時的後備安排。','Give the librarian an itinerary and a short memo. Keep one rejected route and explain why you rejected it. Include a backup for the delay.'],
    hints:[
      ['在紙上畫車廠和三站。每到一站另加 15 分鐘，最後一段要回車廠。','Draw the depot and three stops. Add 15 minutes at each stop and include the return leg.'],
      ['哪條可行路線服務最多人？若館長把沒有網絡的讀者放在首位，選擇會否改變？','Which feasible route serves the most readers? What changes if readers without internet come first?'],
      ['遲出發後還有 80 分鐘。逐一核對兩站的組合，再試只停一站。','A delayed departure leaves 80 minutes. Check all two-stop combinations, then consider single stops.']
    ],
    question:['車廠 → A → C → 車廠，連同服務時間共多少分鐘？','How many minutes does depot → A → C → depot take, including service?'],
    expected:89,
    retry:['車程為 16、25、18 分鐘，另有兩次服務。請逐段檢查。','The three travel times are 16, 25 and 18 minutes. Add two service periods. Check each leg.'],
    compare:[
      ['按「分鐘、總人數、無網絡人數」排列，AB 是 (82, 63, 15)，AC 是 (89, 55, 23)，BC 是 (82, 50, 28)。三站至少需 16 + 14 + 12 + 18 + 45 = 105 分鐘。','For (minutes, readers, readers without internet), AB gives (82, 63, 15), AC (89, 55, 23) and BC (82, 50, 28). Visiting all three takes at least 16 + 14 + 12 + 18 + 45 = 105 minutes.'],
      ['總人數最多選 AB，無網絡人數最多選 BC。若自訂至少服務 20 名無網絡讀者，再爭取最多總人數，選 AC。這個門檻須向館長解釋。','AB reaches the most people, BC the most without internet. If you require at least 20 without internet and then maximise reach, choose AC. Justify this proposed threshold to the librarian.'],
      ['只剩 80 分鐘時，兩站都趕不及。只停 A、B、C 分別需 47、59、51 分鐘。若仍要求無網絡讀者至少 20 人，應報告沒有可行方案。','With 80 minutes left no pair fits. A, B and C alone take 47, 59 and 51 minutes. If the minimum of 20 without internet remains, report that no route is feasible.']
    ],
    links:[['1.2','限制','Constraints'],['9.4','路徑','Routes'],['11.3','公平','Fairness']]
  }
]
