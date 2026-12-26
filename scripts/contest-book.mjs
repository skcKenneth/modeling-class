import {chromium} from 'playwright-core'
import {PDFDocument} from 'pdf-lib'
import {writeFileSync} from 'node:fs'
const site='https://skckenneth.github.io/modeling-class/'
const pages=[]
const p=(z,e)=>'<p>'+z+'<small>'+e+'</small></p>'
const ask=(z,e,n=2)=>'<div class="q">'+p(z,e)+'<i></i>'.repeat(n)+'</div>'
function add(z,e,href,body){
 pages.push('<section><header>數學建模　/　INDEPENDENT PAPER　　<a href="'+site+href+'">站內工具 · Workshop ↗</a></header><main><h1>'+z+'<small>'+e+'</small></h1>'+body+'</main><footer>數學建模班　／　保留第一次作答　·　Keep the first attempt　　0'+(pages.length+1)+'</footer></section>')
}
add('一題有幾個讀者？','Who needs an answer?','core/contest/#read',
p('先用下列校園例子練習，再用第 6、7 頁做一份未讀過的題目。完成後才看原冊第 8 頁。所有校園數字都是教學假設。','Practise with the school cases. Use pages 6 and 7 for an unseen problem. Then check page 8 of the full book. School data are simulated.')+
p('班會要選美術展作品的運送方式，財務同學要定支出上限，運送組要確保準時。老師說「例如可以寄十箱」。目前只知道每箱六件。','A class is choosing how to ship artwork. The treasurer sets a spending limit and the delivery team must arrive on time. A teacher suggests ten boxes as an example. Six pieces fit in each box.')+
ask('列出兩位讀者，各自能改甚麼？','List two readers. What can each change?')+
ask('哪個數只是例子？還欠甚麼資料？','Which number is illustrative? What is missing?')+
ask('用一句英文寫出決策問題，再寫一個不能違反的限制。','Write the decision question in English and name a hard constraint.',3)+
ask('同一批貨，怎樣量度最便宜和最可靠？是否一定選同一個方案？','How would you compare cost and reliability for the same shipment? Must both pick the same plan?',2))
add('數的是哪一件事？','Choose a counting unit','core/contest/#rows',
p('另一個例子。以下為漏雨記錄。△ 是屋頂檢查，L 才是漏雨。第一日是灑水測試，其他日子才是自然情況。每間每天最多漏一次。','In this roof log, △ means inspection and L marks a leak. Day one was a sprinkler test. Each room can leak at most once a day.')+
'<table><tr><th>日 · Day</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th><th>9</th></tr><tr><td>A</td><td>L</td><td>–</td><td>L</td><td>△</td><td>–</td><td>L</td><td>–</td><td>–</td><td>–</td></tr><tr><td>B</td><td>L</td><td>–</td><td>–</td><td>–</td><td>L</td><td>L</td><td>–</td><td>△</td><td>–</td></tr></table>'+
ask('把第 1、4、6 日寫成 period,use,A,B。自然情況 use = 1，測試用 0。A、B 漏雨記 1，否則記 0。若原表有污漬，漏雨標記看不清，怎樣處理？','Encode days 1, 4 and 6 as period,use,A,B. Set use to 1 for natural days and 0 for tests. For A and B use 1 for a leak and 0 otherwise. What if a mark is illegible?',3)+
ask('以下只計自然情況。A、B 各有幾個漏雨日？同日漏雨幾次？合計需上門幾天？','From now on, use only natural days. Count A leaks, B leaks, joint days and days needing a visit.',2)+
ask('每次上門 30 點，按日及按房間收費的最高單日支出有何不同？','At 30 per charge compare peak daily spending per visit versus per room.',2)+
ask('把同日漏雨的其中一個標記移到原本沒有漏雨的一天，總標記及上門日數會如何改變？','Move one of the two joint leaks to a previously dry day. How do the flag count and visit count change?',2))
add('先預測，再揭曉','Test the rule on later observations','core/contest/#rows',
p('沿用第 2 頁，以 7 至 9 日作測試。每次只用之前的自然日。分別用全部過往日子和最近三天中至少一間漏雨的日數比例作預測。誤差平方 = (預測概率 − 實際 0 或 1)²。','Use days 7–9 from page 2 for testing. Use only earlier natural days. Predict the fraction of days with a leak in at least one room using all earlier days or just the last three. Squared error = (probability − outcome)².')+
'<table><tr><th>日 · Day</th><th>全期 · All</th><th>近三日 · Last 3</th><th>固定 · Fixed</th><th>實際 · Actual</th></tr>'+[7,8,9].map(n=>'<tr><td>'+n+'</td><td></td><td></td><td>25%</td><td></td></tr>').join('')+'</table>'+
ask('先手算第 7 日的三個誤差平方，再用網站補表。','Work out the three squared errors for day 7, then check online.',3)+
ask('對三天取平均，哪個方法誤差最小？為何不能推斷下次一定不漏雨？','Which rule has the lowest mean squared error? Why might another leak still occur?',3)+
ask('按「保留本次比較」，改留後期數，寫下前後兩個結果。','Keep the run, change the test length and compare both results.',3))
add('平均成本和當日現金','An average and a cash limit','core/contest/#chance',
p('十次運送中有兩次要重包，每次 60 點。假設未來每次獨立，機會不變。承辦方提供全包價，比預期重包成本多 25%。','Repacking cost 60 in two of ten deliveries. Assume independent deliveries at a stable rate. The provider offers a fixed fee 25% above expected repacking cost.')+
ask('用五張卡做模型。一張星，四張白，抽完放回。為何平均等候 W = 1 + 0.8W？','Explain the waiting equation W = 1 + 0.8W with one star and four blank cards drawn with replacement.',2)+
ask('三次至少重包一次的機會，和預期次數各是多少？','Find the chance of at least one repack in three deliveries and the expected count.',2)+
ask('平均支出、加額和定額各是多少？試把加額拆成處理費及預留兩項，說明依據。','Find mean cost, extra charge and fixed fee. Explain a split between handling and reserve.',3)+
ask('每次最多付 40 點會怎樣選？若三次共用 100 點、首兩次要重包呢？','Choose with 40 available each time. What if three deliveries share 100 and the first two need repacking?',2))
add('同時選四箱','Choose for four boxes together','core/contest/#choice',
p('每組兩箱，每箱選定額全包或按次付費。按次只在重包時付表列金額。即使全部重包，總支出連定額也不可超過 140 點。求期望總支出最低的可行方案。','For each of two boxes per group, pay a fixed fee or pay the listed amount only if repacking is needed. Minimise expected total cost. Even if all boxes need repacking, total cost including fees must stay within 140.')+
'<table><tr><th>組別 · Group</th><th>按次最高 · Peak</th><th>機會 · Chance</th><th>定額 · Fee</th></tr><tr><td>A</td><td>60</td><td>10%</td><td>10</td></tr><tr><td>B</td><td>100</td><td>5%</td><td>15</td></tr></table>'+
ask('兩組分別有 0、1、2 箱按次，共有多少種數量組合？','Each group leaves 0, 1 or 2 variable. How many count combinations?',1)+
ask('每組各有一件按次，手算總期望和最壞支出。','Leave one per group variable. Work out mean and peak costs.',2)+
ask('逐個排除超額方案。在 140 和 130 點上限下，兩組分別有多少箱按次？','Eliminate unaffordable plans. Which counts work best at caps of 140 and 130?',3)+
ask('改變 B 的機會，找出兩種付法的單件期望打和點。','Change the B rate. Find where the two choices have equal expected cost per B box.',2))
add('收起示範，獨立做一題','Close the examples and start a fresh problem','core/contest/#deliver',
ask('題名、讀者、每一小問的動詞及要交的成果','Title, reader, verbs and requested outputs for each part',3)+
ask('原始檔、頁碼、欄、單位、圖例、排除原因及計數分母','Source, page, fields, units, legend, exclusions and denominator',3)+
ask('題目已知、我推算、我假設、仍未知道的資料，各寫一個。','Give one known, one calculation, one assumption and one missing fact.',3)+
ask('基準做法和另一個合理做法。用同一輸入手算一行。','A baseline and an alternative. Work a row using the same inputs.',3)+
ask('如果一個假設失效，哪個結論要重寫？保留第一稿。','If one assumption fails, which conclusion changes? Keep the first draft.',2))
add('由英文稿到團隊交接','From a paper to an independent check','writing/solo/competition/?case=other#wr-team',
p('在全文編輯器用 # 寫題目，## 寫節名，段落之間留空行。[page] 另起一頁，[contents] 自動列出後面各節。先核對原題有沒有要求摘要、書信或特定附件。','Use # for the title and ## for sections. Leave a blank line between blocks. [page] starts a sheet and [contents] lists later sections. Check the actual requirements for a summary, letter or attachments.')+
ask('英文摘要先寫決策與主結果，再寫條件和限制。','Draft the decision, main result, conditions and limits in English.',3)+
ask('每個小問對應的原始證據、公式或圖表、匯出檔頁碼。','Map each task to evidence, calculation or figure and printed page.',3)+
ask('只把版本、輸入、單位和步驟交給覆核者。第一個分歧在哪一行？','Share version, inputs, units and method only. Where did the first mismatch occur?',2)+
ask('摘要、圖表、建議及書信逐項核對。若無指定書信，寫明理由。自己重算只能記自測。','Check summary, figure, recommendation and letter. Explain any omission. Mark a solo rerun as self-check.',2))
add('做完再核對','Check after trying','core/contest/',
p('1　十箱是例子。另要問實際箱數、期限、可用款項。兩個目標可能相衝。','1　Ten boxes is illustrative. Ask for quantity, deadline and funds. Cost and reliability may conflict.')+
p('2　1,0,1,1　／　4,1,0,0　／　6,1,1,1。未知用 NA，回查或說明排除。兩間各 2 日，重疊 1 日，需上門 3 日。逐日最高 30，逐間最高 60。把第 6 日一個標記移到原本沒漏雨的日子，總標記仍是 4，上門日數增至 4。','2　1,0,1,1 / 4,1,0,0 / 6,1,1,1. Use NA for unknowns and verify or justify excluding. Both rooms have two leaks. One shared day gives three visit days. Peaks are 30 and 60. Move one joint leak to a dry day. Four flags remain, but four days need visits.')+
p('3　全期預測為 3/5、3/6、3/7。近期為 2/3、2/3、1/3。實際全為 0。首日誤差平方為 0.36、4/9、0.0625。固定猜測在這三天最好，樣本仍小。','3　All earlier rates are 3/5, 3/6, 3/7. Recent rates are 2/3, 2/3, 1/3. Outcomes are zero. Day 7 errors squared are 0.36, 4/9, 0.0625. The fixed rule wins this short test.')+
p('4　必抽一次，抽到白卡就重新開始。W = 5，至少一次概率 1 − 0.8³ = 48.8%，期望 0.6 次。平均 12，加 3，定額 15。每期上限 40 可付定額。若按次付，連續兩次要 120，超出共用款 20。','4　Spend one draw. A blank restarts the wait. W = 5. At least one has probability 48.8%, with mean count 0.6. Add 3 to 12 for a fee of 15, within 40. Two consecutive repacks cost 120, exceeding the shared 100 by 20.')+
p('5　共 9 組。一件 A 和一件 B 按次，平均 36，最高 185，超額。140 時只讓一件 B 按次，平均 40、最高 135。130 時只讓一件 A 按次，平均 46、最高 100。B 打和點是 15/100。','5　Nine combinations. One variable A and B give mean 36 and peak 185. With 140, leave one B variable for 40 and 135. With 130, leave one A variable for 46 and 100. B ties at 15%.')+
p('6–7　讓另一人指出原題每一項在匯出檔的落點，並獨立重算一行。','6–7　Ask another person to locate each answer in the export and repeat a calculation without seeing the result.'))
const css='@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font:11pt/1.46 "Microsoft JhengHei",Arial,sans-serif;color:#20333d}section{height:297mm;padding:13mm 17mm 16mm;position:relative;break-after:page}section:last-child{break-after:auto}header,footer{font-size:9.6pt;color:#76203b;padding:2mm 0;border-bottom:1.3pt solid}footer{position:absolute;bottom:9mm;border-top:1pt solid;border-bottom:none;left:17mm;right:17mm}a{color:#145651}h1{font-size:19pt;color:#76203b;line-height:1.27;margin:4mm 0}small{display:block;font-size:.93em;color:#395660}h1 small{font:14pt Georgia}p{margin:4mm 0}section:last-child p{font-size:12pt;line-height:1.64;margin:6mm 0}.q p{margin-bottom:0}.q{margin:3mm 0}i{display:block;border-bottom:1px solid #a4b3b9;height:10mm}table{width:100%;border-collapse:collapse}th,td{text-align:left;border-bottom:1px solid #b0bec1;padding:2mm}th{color:#16564d;background:#e3efed}'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 const tab=await browser.newPage()
 await tab.setContent('<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><title>第一次獨立解題 · Independent paper</title><style>'+css+'</style></head><body>'+pages.join('')+'</body></html>')
 await tab.emulateMedia({media:'print'})
 await tab.evaluate(()=>document.fonts.ready)
 const gaps=await tab.evaluate(()=>Array.from(document.querySelectorAll('section'),s=>Math.round(s.querySelector('footer').getBoundingClientRect().top-s.querySelector('main').getBoundingClientRect().bottom)))
 console.log('Gaps',gaps)
 const pdf=await tab.pdf({printBackground:true,preferCSSPageSize:true,tagged:true})
 const doc=await PDFDocument.load(pdf)
 if(doc.getPageCount()!==8||gaps.some(g=>g<12)||doc.getPages().some(p=>!p.node.Annots()?.size()))throw Error('Check page breaks and links')
 writeFileSync('public/transfer/contest-workbook.pdf',pdf)
}finally{await browser.close()}
