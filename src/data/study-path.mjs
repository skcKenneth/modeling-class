// Original workbook pages. Both the library and the print guide use this list.
export const pathBooks=[
 {key:'start',name:['選對比較方法','Choose a measure'],need:['我剛接觸建模','Starting from scratch'],
  action:['先寫決策者想改善甚麼。用同一張表，算人數和百分比，看看會否選出不同方案。','Say what the decision maker wants. Compare counts and percentages on the same data. Do they favour the same option?'],
  evidence:['留一行算式、單位和分母。解釋改變分母會否改選。','Keep a calculation, unit and denominator. Explain whether changing the denominator changes your choice.'],
  open:['core/start/#share','試算借書人數','Try the library example'],next:['core/start/#checkpoint','換成場刊，自行驗算','Check a new case'],
  source:'foundation/junior-guide',pages:[2,4,10],label:['自修冊','First project'],extract:'transfer/path/first.pdf',range:10,check:'11–13'},
 {key:'python',name:['從手算到程式','From paper to Python'],need:['我會手算，想試 Python','Moving to code'],
  action:['先估可做多少個圓環，在 P1 跑一次。懂得改輸入後，追蹤兩層迴圈怎樣逐格剔除撞期。','Predict the ring count and run P1. Then trace two loops as they reject clashes one cell at a time.'],
  evidence:['絲帶由 52 改為 20 cm。核對環數和餘長，找出第一處差異。','Try 52 cm, then 20 cm. Check the count and remainder against your prediction.'],
  open:['core/inquiry/p1/','由第一行程式開始','Start P1'],next:['core/calendar/#code','逐格跟着迴圈走','Trace the loops'],
  source:'inquiry/practice-book',pages:[3],label:['實作冊 P1','Practice P1'],extract:'transfer/path/loops.pdf',select:[2,3,4,5]},
 {key:'schedule',name:['改條件再驗算','Test a change'],need:['工作撞期，想先手排','Checking a schedule'],
  action:['把每份共用人手也列成一項資源。拿紙劃掉撞期的格子，先排原表，再試同一天停工、不同日子收到消息。','List every shared crew. Cross out clashes on paper. Keep the original timetable and compare two notice dates for one closure.'],
  evidence:['交兩張表。說明哪些工作不能搬、改了幾項、何時無解。把未完成的搜尋另記。','Keep both plans. Identify locked jobs, moved starts and failures. Distinguish an unfinished search.'],
  open:['core/calendar/#hand','紙上排九格','Check nine cells'],next:['core/calendar/#risk','比較停工與加長工期','Compare two risks'],
  source:'transfer/calendar-workbook',pages:[1,2,3,4,5],label:['校刊冊','School magazine'],extract:'transfer/calendar-student.pdf',range:5,check:'6'},
 {key:'team',name:['各自選模，再換手','Propose and cross-check'],need:['三人要開始合作','Working as a team'],
  action:['三人各自寫方法、算一行，才交換。先交題設和資料，收起結果。第二位重算，第三位找反例。','Write a rule and calculate a row alone. Exchange only the task and inputs. A second reader recalculates and a third looks for an exception.'],
  evidence:['保留三份初稿、一個分歧及決定理由。若獨自完成，註明自查，留待同伴覆核。','Keep the three drafts, one disagreement and your reason. Label solo checks and leave peer review pending.'],
  open:['core/team/#ideas','各自提案','Draft separately'],next:['library/#stargazing','用觀星日題換手','Try Stargazing Day'],
  source:'transfer/team-workbook',pages:[1,2,6],label:['三人冊','Team workshop'],extract:'transfer/path/team.pdf',range:7,check:'8'},
 {key:'write',name:['用英文支持決定','Write from evidence'],need:['有數字，未寫成英文','Turning results into English'],
  action:['用自己的結果或展板例寫第一段。交代比較對象、分母及限制。收一條質疑後，保留初稿再改。','Use your data or the display-board example. Name the comparison, denominator and limit. Keep your draft and revise after a challenge.'],
  evidence:['交初稿、回應及修訂理由。圖表與正文要指向同一列數據，摘要最後寫。','Keep the draft, response and revision reason. Trace text and chart to the same row. Write the summary last.'],
  open:['writing/#evidence','由一行結果起筆','Write a first claim'],next:['writing/solo/competition/?case=other#wr-paper-editor','把修訂稿放進論文','Assemble the paper'],
  source:'writing/project-notes',pages:[4,15,18],label:['專題筆記','Project notes'],extract:'transfer/path/write.pdf',select:[1,4,11,15,18,24]},
 {key:'contest',name:['獨立完成陌生題','Try an unseen brief'],need:['想收起提示自己做','Ready to try alone'],
  action:['揀一題未看過的題目，關上示範，先圈出每一問要交甚麼。自行比較兩種做法，再用同一組輸入重算。','Choose an unread brief. Close examples, identify each deliverable, then try two methods with identical inputs.'],
  evidence:['把每一問連到原表、計算和論文頁碼。重開匯出檔，逐個數字對照。','Match every question to a source row, calculation and paper page. Reopen the export and check each number.'],
  open:['core/transfer/#nursery','先做育苗架題','Start an unseen brief'],next:['core/contest/#deliver','核對交卷內容','Check the submission'],
  source:'transfer/contest-workbook',pages:[6,7],label:['賽題冊','Contest workshop'],extract:'transfer/path/contest.pdf',range:7,check:'8'}
]
let cursor=2
for(const book of pathBooks){
 const start=cursor
 cursor+=book.pages.length
 book.sheet=start===cursor-1?String(start):start+'–'+(cursor-1)
 book.pick=book.select||Array.from({length:book.range},(_,i)=>i+1)
}
export const totalSheets=cursor-1
export const pocket='transfer/path/essentials.pdf'
export const variants=[
 ['guide','起步版','With support','未懂把限制放入表格，先借空格逐項試。','Use prompts to put constraints in a table.'],
 ['solo','獨立版','Independent','能自己畫表，先不看提示選一個方法。','Organise the data and choose a method unaided.'],
 ['stretch','延伸版','Extension','已有可行解，再試甚麼條件會改變建議。','Find what could change a workable decision.']
]
