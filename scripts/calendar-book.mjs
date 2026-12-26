import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {PDFDocument} from 'pdf-lib'
import {chromium} from 'playwright-core'

const site = 'https://skckenneth.github.io/modeling-class/core/calendar/'
const pages = []
const bi = (zh, en) => `${zh}<small lang="en">${en}</small>`
const note = (zh, en) => `<p>${bi(zh, en)}</p>`
const heading = (zh, en) => `<h2>${zh}<span lang="en">${en}</span></h2>`
const writing = (zh, en, n = 2) =>
  `<div class="write">${note(zh, en)}${'<i></i>'.repeat(n)}</div>`
const range = n => Array.from({length:n}, (_,i) => i+1)
const blank = n => Array(n).fill('')

function table(head, rows, kind = '') {
  const titles = head.map(label => `<th scope="col">${label}</th>`).join('')
  const body = rows.map(([label,...cells]) => {
    assert.equal(cells.length+1, head.length)
    return `<tr><th scope="row">${label}</th>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`
  }).join('')
  return `<table class="${kind}"><thead><tr>${titles}</tr></thead><tbody>${body}</tbody></table>`
}

function page(zh, en, ...blocks) {
  const num = pages.length+1
  pages.push(`<section>
    <header><b>數學建模　/　校刊編輯室</b><span lang="en">SCHOOL MAGAZINE</span>
      <a href="${site}">網上活動 · Online activity</a></header>
    <main><h1>${bi(zh,en)}</h1>${blocks.join('')}</main>
    <footer>${num===6?'參考答案 · Answer key':'模擬資料 · Fictional data　 /　 答案另印 · Print answers separately'}
      <b>0${num}　/　06</b></footer>
  </section>`)
}

page('封面要連做三天，哪天能開始？', 'When can we start three straight days of cover design?',
  note('設計室六天內只有第 3 天維修。校刊封面要連續用室三天。請用紙筆排期。',
    'The studio closes only on day 3 of six. The cover needs three days in a row. Plan it on paper.'),
  table(['日子 · Day',...range(6)], [['設計室 · Studio','開 Open','開 Open','關 Closed','開 Open','開 Open','開 Open']], 'strip'),
  heading('先預測', 'Predict'),
  writing('同學說第 2 和第 4 天都開門，所以可以第 2 天開始。你同意嗎？先寫理由。',
    'A teammate says days 2 and 4 are open, so we can start on day 2. Do you agree? Why?', 1),
  heading('逐日試算', 'Test every day in the block'),
  note('開始當天算第一天。填上佔用的三天，圈出不合要求的日子，再寫「可」或「不可」。',
    'Count the start as day one. List all three days, circle any invalid dates and write yes or no.'),
  table(['開始 · Start','第 1 天 · First','第 2 天 · Middle','第 3 天 · Last','可行？ · Fits?'],
    range(5).map(start => [start,...blank(4)])),
  writing('最早哪天開始、哪天完成？為甚麼第 5 天開門也不夠？',
    'Find the earliest start and finish. Why is an open studio on day 5 insufficient?', 2),
  writing('如果第 5 天也維修，限期內還有解嗎？可否把第 7 天當作完成日？',
    'If day 5 also closes, is there a solution within six days? Can we report a day 7 finish?', 2))

const jobs = [
  ['A','插圖','Artwork','P',[2,3,4]],
  ['B','訪問稿','Interview','Q + M',[1,2,4]],
  ['C','圖說','Captions','M',[2,4]]
]
const jobTable = table(['工作 · Job','必須用到 · Needs','可選日子 · Allowed days'],
  jobs.map(([id,zh,en,needs,days]) => [`${id}　${zh} · ${en}`,needs,days.join('　')]), 'jobs')

page('三份稿最早哪天交齊？', 'How soon can all three pieces be ready?',
  note('另用四天做三份稿，每份一天，次序不限。P、Q 是兩間房，M 是一位校對員。人和房都不同的工作可以同日做，否則要分開。',
    'Allow four days for three one-day jobs in any order. P and Q are rooms. M is one proofreader. Jobs may overlap only if they share neither a room nor a person.'),
  jobTable,
  heading('把可能的日子列齊', 'List the possible dates'),
  note('每格寫「可」或「不可」，若有衝突，寫出原因。',
    'Mark each pair yes or no. Explain any clash in the cell.'),
  table(['B 的日子 · Day of B','C 在第 2 天 · C on day 2','C 在第 4 天 · C on day 4'],
    jobs[1][4].map(d => [d,'',''])),
  writing('B 和 C 有幾對可行？每對有幾個 A 可選？三份稿合共有幾種排法？',
    'How many pairs work? How many A dates per pair? Count all schedules.', 1),
  heading('找出最早的交稿日', 'Find the earliest finish'),
  note('交齊日是最後一份完成的日子。寫出最早一組，留作第 4 頁的原表。',
    'The last job sets the finish day. Record an earliest schedule as your baseline for page 4.'),
  table(['A','B','C','交齊日 · Finish'],[blank(4)]),
  writing('為甚麼無法再早？有多少種排法能在這一天交齊？',
    'Why is an earlier finish impossible? How many schedules attain this finish?', 2))

const desk = ['R','R','S','S','T','–','U']
page('停工消息何時收到？', 'When did we hear about the closure?',
  note('共用一張桌，限七天，次序不限。R、S 各連做兩天，T、U 各一天。橫線表示空檔。',
    'One desk, seven days, any order. R and S each need two straight days. T and U take one each. A dash marks an idle day.'),
  table(['原表 · Day',...range(7)],[['工作 · Job',...desk]], 'strip'),
  note('早上收消息，已開始的不能改期或拆開。其他工作最早當天開始。停工日填 ×。',
    'News comes before work. Lock all jobs already started. No splits. Others can start that day or later. Mark a closure with ×.'),
  heading('第 3 天早上才知道當天停工', 'Day 3 closes with same-day notice'),
  note('餘下按指定次序盡早做。先選最早完成的表，平手再選較少工作改變開始日的表。',
    'Do the rest in the order given, as early as possible. Finish earliest, then change as few job starts as possible.'),
  table(['順序 · Order',...range(7),bi('改動項數','Changes')],[['X　S T U',...blank(8)],['Y　S U T',...blank(8)]], 'strip'),
  writing('選哪一表？寫出兩表的完成日和各自改了哪些工作。',
    'Which plan wins? Give each finish day and list the jobs moved in each plan.', 1),
  heading('改為只在第 2 天停工', 'Now close only on day 2'),
  note('重看原表。按兩個消息日各排一次，或寫「無解」及原因。',
    'Restart from the original. For each notice day, give a schedule or explain why none works.'),
  table(['消息日 · Notice',...range(7)],[['2',...blank(7)],['1',...blank(7)]], 'strip'),
  writing('哪一項工作可說明兩種消息日的差別？','Which job explains the difference between the two notices?', 2))

const trials = [['P',1],['P',2],['Q',1],['Q',2]]
page('只能保住一間房，該選哪一間？', 'Which room should we keep open?',
  note('回到第 2 頁。學校可保住一間房。每次只關一間房一天，限第 1 或第 2 天，全部在第 1 天開工前通知。哪間停用會令交稿延誤最久？',
    'Return to page 2. We can protect one room. Close one room on day 1 or 2, with notice before day 1. Which room could cause the longest delay?'),
  writing('我的預測和理由','My prediction and reason',1),
  heading('兩間房試相同日子', 'Test the same dates for both rooms'),
  note('每行由原表重新排，沿用第 3 頁的平手規則。延誤天數＝新交齊日減原交齊日。即使沒有影響也要記錄。無解另列，不能填 0 或假定翌日完成。',
    'Restart each row from the baseline. Use the tie rule on page 3. Delay in days equals new finish minus original finish. Include zero delays. Record infeasible cases separately, with no invented finish or delay.'),
  table([bi('停用','Closed'),'A','B','C',bi('交齊日','Finish'),bi('改動項數','Changes'),bi('延誤天數','Delay')],
    trials.map(([room,d])=>[`${room} · ${d}`,...blank(6)]),'cases'),
  writing('共試了幾次？其中幾次無解？P、Q 各自最長延誤幾天？建議保住哪間？',
    'Count all closure trials and any infeasible cases. Give each room’s maximum delay and your choice.', 2),
  heading('漏掉一位校對員會怎樣？', 'What if the proofreader is overlooked?'),
  note('假設 B 和 C 可以同日做，其他條件不變。重算原交齊日及四次延誤。圈出改選的房間，在第 5 頁查出哪一天撞期。',
    'Allow B and C to overlap. Change nothing else. Recheck the baseline finish and four delays. Circle your new choice and use page 5 to locate the clash.'),
  table([bi('原交齊日','Baseline finish'),...trials.map(([room,d])=>`${room} · ${d}`),bi('保住哪間？','Protect?')],
    [['','','','','','P　 /　 Q']], 'audit'))

page('換手重算，再給編輯建議', 'Swap, check and advise the editor',
  note('遮住虛線以下，只交這頁給同學獨立重算。自學可稍後再算，註明「自查」。',
    'Cover everything below the dashed line. Give a partner only this page or try again later as a self-check.'),
  jobTable,
  note('限四天，每項一天，每間房和每人每天只接一項。M 是同一人。先排原表，再試預知 Q 室第 1 天關閉。先求最早交齊，再盡量少改開始日。',
    'Four days, one day per job. Each room can host one job per day. M can check one job per day. Try no closure, then a known day 1 closure of Q. Finish earliest, then move as few starts as possible.'),
  table(['情況 · Case','A','B','C',bi('交齊日','Finish')],[['原表 · Baseline',...blank(4)],['Q · 1',...blank(4)]]),
  writing('若 Q 第 1 天停用，要在第 3 天或之前交齊，B 和 C 各剩哪天？寫下覆核人代號或「自查」。',
    'Q closed on day 1. Which day can B and C use by day 3? Add reviewer ID or “self-check”.', 1),
  '<div class="fold">對照原稿才打開　/　Uncover to compare with the first draft</div>',
  writing('對照第 4 頁，記下首個分歧或一致的理由。漏查 M 怎樣影響選擇？',
    'Note the first difference from page 4 or explain the match. Why does M matter?',2),
  heading('用英文向編輯提出建議', 'Write to the editor in English'),
  writing('寫出通知時間、試驗總數、兩間房的最長延誤和建議。如果只可能第 2 天停用呢？',
    'Give notice time, trial count, worst delays and choice. What if only day 2 is at risk?', 4))

// Independently enumerate the tiny paper case, including the deliberately flawed model.
function schedule(room, day, ignoreM = false, base = []) {
  const valid = []
  for (const a of jobs[0][4]) for (const b of jobs[1][4]) for (const c of jobs[2][4]) {
    if (room==='P' && a===day || room==='Q' && b===day || !ignoreM && b===c) continue
    const starts = [a,b,c]
    valid.push({starts, finish: Math.max(...starts), moves: base.filter((v,i)=>starts[i]!==v).length})
  }
  return valid.sort((x,y)=>x.finish-y.finish || x.moves-y.moves)
}
const base = schedule()
assert.equal(base.length,12)
assert.deepEqual(base.filter(s=>s.finish===2).map(s=>s.starts),[[2,1,2]])
const rows = trials.map(([room,d]) => {
  const {starts,finish,moves} = schedule(room,d,false,base[0].starts)[0]
  return [`${room} · ${d}`,...starts,finish,moves,finish-base[0].finish]
})
assert.deepEqual(rows.map(row=>row.at(-1)),[0,1,2,0])
const ignored = schedule(null,null,true)[0]
assert.equal(ignored.finish,2)
assert.deepEqual(trials.map(([room,d])=>schedule(room,d,true)[0].finish-ignored.finish),[0,1,0,0])

page('做完再核對', 'Check after completing the exercises',
  heading('01　連日', 'Consecutive days'),
  note('不同意。第 1、2、3 天開始都碰上第 3 天維修，2 至 4 日正好漏查中間一天。最早是 4 至 6 日。5 至 7 日超出期限。若第 5 天也關閉，就沒有可行的三連日。',
    'No. Starts on 1, 2 and 3 all hit day 3, the middle of days 2–4. Days 4–6 work first. Days 5–7 run past the deadline. Closing day 5 too leaves no valid block.'),
  heading('02　最早交齊', 'Earliest finish'),
  note('B、C 可選 (1,2)、(1,4)、(2,4)、(4,2)，同日會搶用 M。每對有 3 種 A，共 4 × 3 = 12 種。A 和 C 最早都在第 2 天，故只有 A2 B1 C2 能在第 2 天交齊。',
    'B and C share M. Pairs (1,2), (1,4), (2,4) and (4,2) each allow three dates for A, giving 12 schedules. A and C cannot start before day 2, so only A2 B1 C2 finishes that early.'),
  heading('03　改排', 'Rescheduling'),
  note('X 為 R R × S S T U，改 S、T。Y 為 R R × S S U T，改 S、T、U。同在第 7 天完成，選 X。第 2 天才知當天停工，R 已開始且不能拆，故無解。預先知道可排 T × S S R R U。',
    'X and Y finish on day 7. X moves S and T. Y also moves U, so X wins. Same-day notice on day 2 interrupts R, which cannot split. No plan works. With advance notice, T × S S R R U works.'),
  heading('04　四次試驗，全部可行', 'Four trials, all feasible'),
  table(['停用 · Closed','A','B','C','交齊 · Finish','改動 · Moves','延誤 · Delay'],rows,'key'),
  note('漏查 M，原交齊日仍是 2。依表序延誤 0、1、0、0 天，會誤選 P。Q 在第 1 天停用時，若要在第 3 天前或當天交齊，B、C 都只剩第 2 天，M 撞期。保留 C2，將 B 移到第 4 天只改一項。',
    'Ignoring M keeps the baseline at day 2. Delays of 0, 1, 0, 0 days wrongly favour P. With Q closed on day 1, finishing by day 3 forces B and C onto day 2 together. Keeping C2 and moving B to day 4 changes just one start.'),
  heading('05　給編輯的建議', 'A note to the editor'),
  note('開工前收到通知，四次停用中 Q 最多延誤兩天，P 最多一天，建議保住 Q。若只可能第 2 天停用，只有 P 會延誤，應保住 P。',
    'With advance notice, we tested four closures. We recommend protecting Q because its longest delay was two days, compared with one day for P. If only day 2 is at risk, protect P. Only its closure causes a delay.'))

const css = `
@page { size: A4; margin: 0 }
* { box-sizing: border-box }
body { margin: 0; color: #172d37; font: 11.2pt/1.36 Arial, "Microsoft JhengHei", sans-serif }
section { height: 297mm; padding: 13mm 16mm 18mm; position: relative; break-after: page }
section:last-child { break-after: auto }
header, footer { display: flex; align-items: baseline; gap: 4mm; font-size: 9.5pt; color: #76203b }
header { border-bottom: 1.3pt solid; padding: 1.5mm 0 }
header span { font: bold 9pt Georgia; letter-spacing: .09em }
footer { border-top: .9pt solid; padding: 2.2mm 0; position: absolute; bottom: 8mm; left: 16mm; right: 16mm }
a, footer b { margin-left: auto }
a { color: #155750; text-underline-offset: 2px }
h1 { margin: 4mm 0; font-size: 20pt; line-height: 1.3; color: #76203b }
small { display: block; font-size: 10.5pt; line-height: 1.30; color: #38545f; margin-top: .55mm }
h1 small { font: 14pt/1.22 Georgia; margin-top: 1.2mm }
h2 { margin: 4mm 0 2mm; font-size: 13.1pt; color: #135953 }
h2 span { margin-left: 3.5mm; font: bold 10.8pt Arial }
p, .write, table { margin: 2.9mm 0 }
.write p { margin: 0 }
i { display: block; height: 8.5mm; border-bottom: .65pt solid #8499a2 }
.fold { border-top: 1pt dashed #76203b; padding-top: 1.3mm; margin-top: 3.8mm; font-size: 9.7pt; color: #76203b }
table { width: 100%; border-collapse: collapse; font-size: 10.6pt; font-variant-numeric: tabular-nums }
th, td { text-align: center; height: 10mm; padding: 1.45mm 1.2mm; border: .7pt solid #91a6ab }
th { color: #174f4e; background: #e8f2f0 }
th small { font-size: 10pt; margin: 0 }
tbody th { background: #f4f7f7 }
.strip, .cases { table-layout: fixed }
.strip th:first-child { width: 36mm }
.strip th:last-child:has(small) { width: 24mm }
.cases th:nth-child(n+5) { width: 32mm }
.cases th:first-child { width: 26mm }
.jobs th:first-child { text-align: left; padding-left: 3mm }
.jobs td, .jobs th, thead th { height: 8.6mm }
.audit td { height: 12mm }
.key th, .key td { height: 8mm; padding: .85mm 1mm }
section:last-child h2 { margin: 3.4mm 0 1.4mm }
section:last-child p { margin: 1.6mm 0; font-size: 11pt }
section:last-child table { margin: 2.5mm 0 }
`
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH})
try {
  const tab = await browser.newPage({viewport:{width:794, height:1123}})
  await tab.emulateMedia({media:'print'})
  await tab.setContent(`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8">
    <title>校刊排程練習冊 · School magazine scheduling</title><style>${css}</style></head>
    <body>${pages.join('')}</body></html>`)
  await tab.evaluate(()=>document.fonts.ready)
  const gaps = await tab.locator('section').evaluateAll(sections => sections.map(s => {
    const bottom = s.querySelector('main').getBoundingClientRect().bottom
    const top = s.querySelector('footer').getBoundingClientRect().top
    if (s.scrollWidth > s.clientWidth+1) throw Error('Horizontal overflow')
    return Math.round(top-bottom)
  }))
  console.log('Space above footers (px)',gaps)
  assert.ok(gaps.every(gap=>gap>=14), 'Insufficient writing or footer space')
  const pdf = await tab.pdf({printBackground:true, preferCSSPageSize:true, tagged:true})
  const doc = await PDFDocument.load(pdf)
  assert.equal(doc.getPageCount(),6)
  for (const sheet of doc.getPages()) {
    assert.ok(sheet.node.Annots()?.size(), 'Missing lesson link')
    assert.ok(Math.abs(sheet.getWidth()-595)<2 && Math.abs(sheet.getHeight()-842)<2, 'Expected A4')
  }
  writeFileSync(new URL('../public/transfer/calendar-workbook.pdf', import.meta.url),pdf)
} finally {
  await browser.close()
}
