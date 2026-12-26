import {chromium} from 'playwright-core'
import {PDFDocument} from 'pdf-lib'
import {writeFileSync} from 'node:fs'
const site='https://skckenneth.github.io/modeling-class/core/team/'
const pages=[]
const p=(z,e)=>'<p>'+z+'<small lang="en">'+e+'</small></p>'
const q=(z,e,n=2)=>'<div class="q">'+p(z,e)+'<i></i>'.repeat(n)+'</div>'
const table=(head,rows)=>'<table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
function page(z,e,step,body){
 const num=pages.length+1
 pages.push('<section><header>數學建模　／　TEAM WORKSHOP　　 <a href="'+site+'#'+step+'">站內工具 · Open the activity ↗</a></header><main><h1>'+z+'<small lang="en">'+e+'</small></h1>'+body+'</main><footer>三人一隊　／　保留原稿　·　Keep your first draft<span>0'+num+' / 08</span></footer></section>')
}
page('先分開做，一人一張','One proposal each','ideas',
p('影印本頁三份。各人先用同一份題目，獨自寫好才交換。可用自己的題目或以下練習。完成後才看原冊第 8 頁。','Make three copies. Each person starts from the same brief and writes alone before sharing. Use your own problem or the exercise below. Check page 8 of the full book after writing.')+
p('四人合唱團排練兩日。甲安排的預計出席人數是 4 和 0，乙是 2 和 2。指揮應怎樣選？','Four singers rehearse twice. Plan X has four singers on one day and none on the other. Plan Y has two each day. What should the conductor choose?')+
q('代號 A、B 或 C，題名和版本','Alias A, B or C, title and brief version',1)+
q('誰要作決定？成功是甚麼意思？','Who decides? What would count as success?')+
q('用哪個數字比較？單位是甚麼？手算兩個方案。','Choose a measure and unit. Calculate both plans.',3)+
q('哪個條件改了會令你改選？有甚麼資料未提供？','What would make you switch? What is missing?',3))
page('第一次開會，先找不一樣的地方','First meeting, compare explanations','board',
p('三人都選了一樣的方法？試用兩個結果一樣、過程不同的例子，找出方法忽略了甚麼。','If everyone chose the same method, test two plans with the same result but different patterns. What does the method miss?')+
table(['代號 · ID','量度及單位 · Measure','一個反例 · Challenge'],['A','B','C'].map(x=>[x,'','']))+
q('三人用相同的資料，比較兩種方法。何時會打和？','Compare two methods on identical inputs. When is there a tie?',3)+
q('先決定主要方法、平手處理和不能違反的限制。','Write down the main rule, tie rule and hard constraint before testing.',2)+
q('保留一項異議，寫下甚麼證據可以解決。','Record an objection and the evidence that could settle it.',2)+
q('誰交甚麼？由誰用另一種算法核對？','Name each deliverable and the teammate checking it in another way.',2))
page('時鐘距離和同一刻','Clock distance and the same instant','atlas',
p('本頁用虛構的時區，假設當天沒有調鐘。UTC 是共同起點。標記為 +9 的地方，時鐘比 UTC 快九小時。','Use the fictional offsets below with no clock changes. UTC is the reference. A place marked +9 is nine hours ahead of UTC.')+
table(['地點 · Site','相差分鐘 · Minutes','小時 · Hours','人數 · People'],[['K','+540','','2'],['L','−600','','1'],['M','+330','','1']])+
q('K 和 L 鐘面沿較短方向相隔多久？沿相反方向呢？','Find the short and long distances around a 24-hour clock between K and L.',2)+
q('K 的 3 月 12 日 10:00 是 UTC 幾點？L、M 是哪一天幾點？','At 10:00 on 12 March in K, find UTC and the date and time in L and M.',3)+
q('能否用鐘面最短距離判斷日期或飛行時間？為甚麼？','Can the shorter distance tell us the date or flight duration? Why?',2)+
q('真實地點要記錄哪個日期和區域編號？抄一次站內查詢。','Choose a real place in the workshop. Copy the date, ID and offset.',2))
page('逐節算，再按人核對','Check by session, then by person','test',
p('沿用第 3 頁人數。K 每日 10:00 和 15:00 各一次，連續三日。假設家鄉 08:00 起至 18:00 前方便參與。每人每節最多一分。','Keep the page 3 roster. In K, check 10:00 and 15:00 daily for three days. Assume a home window of 08:00 inclusive to 18:00 exclusive. Score one point per matching person per check.')+
table(['家鄉 · Home','10:00 對應 · Local','15:00 對應 · Local','每日人次 · Hits'],[['K × 2','','',''],['L × 1','','',''],['M × 1','','','']])+
q('每日兩節各有幾人？三日合計幾人次？總分上限是多少？','How many people match each session? Find the three-day total and maximum.',2)+
q('按人算六節，每人有幾分？最少的一節有幾人？最低個人分數呢？','Find each person’s six-check total, the smallest group and the lowest individual score.',3)+
q('只把下午改為 13:00。重新計算，解釋為何 18:00 不計。','Change only the afternoon time to 13:00. Recalculate. Why is 18:00 excluded?',2)+
q('這個數字能支持甚麼建議？不能證明甚麼？','What can the score support? What remains unknown?',2))
page('不肯定，就保留上下限','Keep uncertainty visible','test',
p('以下是另一次練習。三人能否參加三天活動，能就寫 1，不能寫 0，未知道寫 ?。','A separate exercise. Three people report their availability over three days. Use 1 for yes, 0 for no and ? for unknown.')+
table(['成員 · Person','方案 X · Plan X','方案 Y · Plan Y'],[['A','11?','110'],['B','0?1','011'],['C','101','101']])+
q('X 和 Y 各有多少個確定人日？最高可能有多少？','Find the confirmed and maximum person-days for each plan.',2)+
q('若 X 有一個問號改為 1，能肯定勝出嗎？還要問誰？','If one unknown in X becomes 1, is a strict win certain? Whom would you ask?',2)+
q('哪一日人手最少？改用每天最少二人這個條件，有甚麼不同？','Which day has the fewest people? Try requiring at least two every day.',3)+
q('出席一整日和某一刻方便參與，兩者能否直接相加？','Can you add a day of availability to one suitable start time?',2))
page('不看答案，交換重算','Swap a task without the answer','combine',
p('摺起下半頁才把上半交給同學。覆核人先寫結果，再打開下半頁。電子版可以在站內匯出不含答案的題檔。','Fold the lower half away. The reviewer writes a result before opening it. The online handoff can export a task without the answer.')+
q('題名、版本、原表頁碼和行號，請勿寫出答案。','Title, version, source page and row. Withhold the answer.',2)+
q('要重算的量、單位、日期、分母和取整方式','Measure, unit, date, denominator and rounding rule',2)+
q('覆核人代號、方法和結果','Reviewer alias, method and result',2)+
'<div class="fold">沿此線摺起　／　Fold here</div>'+
q('原值、差距、第一個不同的中間數','Original, difference and first step at which results diverge',2)+
q('保留還是修訂？寫出理由及需要一併更改的段落。','Keep or revise? Give reasons and affected sections.',3))
page('把三份稿寫成一篇英文論文','Turn three drafts into one paper','combine',
p('每人先寫一段。先統一欄名和單位，寫出甚麼是題目已知、自己假設、推算所得及仍然未知。最後才寫摘要。','Each person drafts a paragraph. Agree on column names and units. Separate prompt facts, assumptions, results and unknowns. Write the summary last.')+
q('讀者及決定 · Our client needs to choose …','What can the client actually change?',2)+
q('基準與另一個做法 · We first tried …','Why did the first rule miss something?',2)+
q('結果與條件 · Under … we recommend …','Include a number, unit and comparison on the same inputs.',2)+
q('保留意見 · We would change our advice if …','Give one condition and an observation that could test it.',2)+
q('互換角色，找出摘要、表圖、結論和附錄各自的頁碼。','Swap roles. Locate the summary, figures, decision and appendix in the exported file.',2)+
q('對照原題，最後一個未解答的小問是甚麼？','Which part of the original prompt is still unanswered?',1))
page('做完再打開','Check after trying','test',
p('1–2　兩個方案都有四人日。問能否合唱一次全曲，甲有四人同場。若每天都要二人，乙較合適。只計總和就分不開。','1–2　Both give four person-days. X can hold one rehearsal with all four. Y has two every day. Total attendance alone leaves a tie.')+
p('3　分別是 +9、−10、+5.5 小時。兩邊相差 5 或 19 小時。K 的 10:00 是 UTC 01:00，L 是前一天 15:00，M 是同一天 06:30。不能推出旅程長度。','3　Offsets are +9, −10 and +5.5 hours. The two arcs are 5 and 19 hours. At 01:00 UTC, L reads 15:00 the previous day and M reads 06:30 that day. Travel duration is unknown.')+
p('4　K 是 10、15 時，L 是前一天 15、20 時，M 是 06:30、11:30。每節三人，三天 18/24。個人各得 6、6、3、3，最低為 3 節。改為 13:00 後 L 為前一天 18:00，M 為 09:30，合計不變。','4　K sees 10 and 15. L sees 15 and 20 on the previous day. M sees 06:30 and 11:30. Three match at each check, 18/24 overall. Individual scores are 6, 6, 3, 3. At 13:00, L reads 18:00 on the prior day and M reads 09:30. The total stays unchanged.')+
p('5　X 是 5 至 7 人日，Y 是 6 人日。X 兩格都是 1 才勝。一格是 1 仍可能打和。X 每天至少有 2、1、2 人，第二天要問 B。Y 每天都是 2 人。','5　X gives 5–7 person-days. Y gives 6. Two yes answers are needed for X to win. One can leave a tie. The daily minimum counts for X are 2, 1, 2. Ask B about day two. Y has two each day.')+
p('回看第 3 及 5 題　最短鐘面距離沒有保留方向，不能單靠它決定日期。若要證明 X 的人日嚴格較多，一個問號變 1 後，還要問餘下那位。只查第二天人手才指定問 B。','Revisit 3 and 5. The short clock distance loses direction and cannot identify the date. For a strict win after one yes, ask whoever still has a question mark. Ask B specifically for day two.')+
p('加試　X 是 111 與 00?，Y 是 100 與 010。若人人至少一天，X 的合計雖高，第二人仍未確定。Y 兩人都符合。','Further check. X has 111 and 00? while Y has 100 and 010. X has more person-days but its second person is uncertain. Both people in Y meet a one-day minimum.')+
p('6–7　保留首次計算與修訂。用一個假設改變後的結果試問組員，檢查大家能否解釋建議。','6–7　Keep both versions. Change one assumption and ask each member to explain how the advice changes.'))
const css='@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font:11pt/1.46 "Microsoft JhengHei",Arial,sans-serif;color:#20333d}section{height:297mm;padding:13mm 17mm 16mm;position:relative;break-after:page}section:last-child{break-after:auto}header,footer{font-size:9.6pt;color:#76203b;padding:2mm 0;border-bottom:1.3pt solid}footer{position:absolute;bottom:9mm;border-top:1pt solid;border-bottom:none;left:17mm;right:17mm}a{color:#145651}h1{font-size:19pt;color:#76203b;line-height:1.27;margin:4mm 0}small{display:block;font-size:.93em;color:#395660}h1 small{font:14pt Georgia}p{margin:4mm 0}section:last-child p{font-size:12pt;line-height:1.64;margin:6mm 0}.q p{margin-bottom:0}.q{margin:3mm 0}i{display:block;border-bottom:1px solid #a4b3b9;height:10mm}table{width:100%;border-collapse:collapse}th,td{text-align:left;border-bottom:1px solid #b0bec1;padding:2mm}th{color:#16564d;background:#e3efed}'
const style=css+"footer span{float:right}.fold{color:#7a1e3a;border-top:1px dashed;padding-top:2mm;margin:7mm 0}td{height:11mm}section:last-child p{font-size:11.4pt;line-height:1.55}"
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 const tab=await browser.newPage()
 await tab.setContent('<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><title>三人建模實作冊 · Team workshop</title><style>'+style+'</style></head><body>'+pages.join('')+'</body></html>')
 await tab.emulateMedia({media:'print'})
 await tab.evaluate(()=>document.fonts.ready)
 const gaps=await tab.evaluate(()=>Array.from(document.querySelectorAll('section'),s=>Math.round(s.querySelector('footer').getBoundingClientRect().top-s.querySelector('main').getBoundingClientRect().bottom)))
 console.log('Gaps',gaps)
 const pdf=await tab.pdf({printBackground:true,preferCSSPageSize:true,tagged:true})
 const doc=await PDFDocument.load(pdf)
 if(doc.getPageCount()!==8||gaps.some(g=>g<12)||doc.getPages().some(p=>!p.node.Annots()?.size()))throw Error('Check page breaks and links')
 writeFileSync('public/transfer/team-workbook.pdf',pdf)
}finally{await browser.close()}
