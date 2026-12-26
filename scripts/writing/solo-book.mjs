// Print only the prompt, scaffolding and review questions. No completed work.
import {chromium} from 'playwright-core'
import {PDFDocument} from 'pdf-lib'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {steps,units,chapterList,chapterOf,soloLink,soloBook,tracks} from '../../src/lib/writing.mjs'
const site='https://skckenneth.github.io'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const duo=v=>'<p>'+esc(v[0])+'<span lang="en">'+esc(v[1])+'</span></p>'
let count=0
const sheet=(key,label,title,url,body)=>'<section class="'+key+'"><header><b>'+label+'</b><a href="'+site+url+'">自修版 · Open online ↗</a></header><main><h1>'+esc(title)+'</h1>'+body+'</main><footer><span>數學建模班　 /　紙上試寫 · WRITE WITHOUT ANSWERS</span><b>'+String(++count).padStart(2,'0')+' / 50</b></footer></section>'
let html=`<!DOCTYPE html><html lang="zh-Hant"><meta charset="utf-8"><title>數學建模班 · Independent writing</title><style>
@page{size:A4;margin:0}
*{box-sizing:border-box}body{margin:0;color:#21343b;font:14px/1.43 "Microsoft JhengHei",sans-serif}
section{--ink:#78203d;--wash:#f8efef;position:relative;width:210mm;height:296mm;break-after:page;padding:11mm 15mm}
section:last-child{break-after:auto}.R{--ink:#135e60;--wash:#edf6f3}
header,footer{display:flex;justify-content:space-between;align-items:center;color:var(--ink);font-size:12px;letter-spacing:.06em}
header{border-bottom:3px solid;padding-bottom:6px}footer{position:absolute;left:15mm;bottom:9mm;right:15mm;padding-top:6px;border-top:1px solid #b8bfbf}
a,b,h1,h2{color:var(--ink)}a{text-decoration:none}h1{font:700 1.59em/1.3 'Microsoft JhengHei';margin:.45em 0}
h2{margin:.7em 0 .23em;font-size:1.04em}p{margin:.26em 0}p span{display:block;color:#404f57;font-family:Arial;line-height:1.32;margin:.16em 0}
aside{background:var(--wash);padding:.4em .8em;margin:.55em 0}
.row{display:grid;grid-template-columns:1fr 1fr;gap:1.2em}ol{padding-left:1.3em;margin:.2em 0}
q,em{display:block;font:italic 1.1em/1.25 Georgia;margin:.35em 0}
.line{border-bottom:1px solid #bcc2bf;height:1.75em}.review p{font-size:.9em}
.hub{font-size:1.08em}.hub h2{margin-top:1.15em}
</style><body>`
for(const {key,title} of tracks){
 const c=key==='C'
 const intro=c?[
  ['沿用同一個賽題。天象館有 10 席，可售 10 至 13 張票，每張 9 點。缺席不退款。缺席 0、1、3 人的機率分別為 0.35、0.40、0.25。','Follow one problem throughout. A ten-seat planetarium may sell 10 to 13 tickets at nine points each. Absentees get no refund. The chances of zero, one and three absences are 0.35, 0.40 and 0.25.'],
  ['超額到場者每位退補共 18 點。比較全退補與先改期最多一人（6 點）再退補其餘人的方案。找出每種做法的最高期望淨分及最壞退補人數。','Compare compensating everyone in excess at 18 points each with moving at most one visitor first for six points and compensating the rest. Find the highest expected score and worst compensation count for each policy.'],
  ['先只取消改期，再恢復改期另試機率 0.60、0.25、0.15。網上版有 24 行空白表。','Cancel rebooking alone. Restore it before testing probabilities 0.60, 0.25 and 0.15. The online worksheet has 24 rows.']
 ]:[
  ['可以延伸賽題或另開研究。若已有成果，可帶著問題、方法、原始資料及結果由 R17 開始。','Extend a contest problem or start a study. If results are available, bring your question, method, inputs and findings to R17.'],
  ['R17 的 V1 為 20 天的模擬用電量（千瓦時），依次為 19, 19, 20, 20 / 21, 20, 20, 20 / 21, 20, 20, 20 / 21, 20, 20, 20 / 22, 18, 17, 22。','The 20 simulated daily readings in V1 (kWh) are 19, 19, 20, 20 / 21, 20, 20, 20 / 21, 20, 20, 20 / 21, 20, 20, 20 / 22, 18, 17, 22.'],
  ['甲取前一天，乙取四天前。以首 12 天的可用差值（當天減舊值）計算平均數及中位數。分別加回舊值。按第 13–16 天的平均絕對誤差選定偏移量，最後四天逐天測試。','A uses the previous day’s reading and B the reading four days earlier. On days 1–12 take the mean and median of the available differences (current minus earlier). Add each candidate to the lagged value. Choose by mean absolute error on days 13–16. Test one day ahead on days 17–20.']
 ]
 html+=sheet(key,key+'01–'+key+'24　 /　獨立練習',title.join(' · '),soloBook(key),'<div class="hub"><h2>先做短題，再寫同一篇論文 · Two drafts per lesson</h2>'+duo(['請另備筆記紙或文件。每課先改句及完成短題，再沿用同一題名獨立續寫。章末收起句框，請讀者核對數字。個人演練請記自評。','Use a notebook or separate file. Revise the sentence, do the short task, then add to one paper. Every fourth lesson put the frames away and verify the evidence. Mark solo work as self-review.'])+'<aside>'+intro.map(duo).join('')+'</aside><h2>四課一組 · Review milestones</h2>'+chapterList.filter(ch=>ch.track.key===key).map(ch=>'<p><b>'+ch.units[0].id+'–'+ch.units[3].id+'　</b>'+esc(ch.checkpoint.title.join(' · '))+'</p>').join('')+'<h2>交件前 · Final check</h2>'+duo(c?['提交團隊稿、館長短箋、重算資料及實際分工。個人演練保留待團隊核對部分。','Prepare a team paper, director memo, rerun materials and actual roles. Flag pending team checks in a solo rehearsal.']:['站內檢索只供演練。未見原文先註明。以自己的研究完成全文，另列證據及回覆。實際投稿需再核對官方規則和作者同意。','Course searches are practice. Mark unread sources. Submit your own article, evidence and responses. Check venue rules and author approval separately before submitting externally.'])+'</div>')
 for(const u of units.filter(u=>u.id[0]===key)){
  const s=steps[u.id]
  const ch=chapterList.find(h=>h.code===chapterOf(u.id))
  let content=duo(s.start)+'<aside>'+duo(s.quiz)+'<div class="row">'+s.options.map((v,i)=>'<div><b>□ '+(i?'B':'A')+'</b>'+duo(v)+'</div>').join('')+'</div></aside>'
  content+='<h2>01　試改一句 · Revise this sentence</h2><q>'+esc(u.before)+'</q><div class="line"></div>'
  content+='<h2>02　短題 · Short exercise</h2>'+duo(u.task)+'<em>'+esc(s.frame)+'</em>'
  content+='<h2>03　同題續寫 · Work on your paper</h2>'+duo(s.build)+'<em>'+esc(s.projectFrame)+'</em>'
  content+='<div class="review"><h2>04　覆核 · Review</h2><ol>'+u.checks.map(v=>'<li>'+duo(v)+'</li>').join('')+'</ol></div>'
  if(Number(u.id.slice(1))%4===0)content+='<aside>'+duo(ch.checkpoint.test)+'</aside>'
  content+='<h2>我改了甚麼，為甚麼？ · What changed and why?</h2><div class="line"></div>'
  html+=sheet(key,u.id+'　/　'+ch.title.join(' · '),u.title.join(' · '),soloLink(u.id),content)
 }
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 const page=await browser.newPage()
 await page.setContent(html+'</body></html>')
 const sizes=await page.evaluate(async()=>{
   await document.fonts.ready
   return [...document.querySelectorAll('main')].map(m=>{
    let px=15
    const gap=()=>m.nextElementSibling.getBoundingClientRect().top-m.getBoundingClientRect().bottom
    do{m.style.fontSize=px+'px';px-=.2}while(gap()<10&&px>=12)
    if(gap()<9)throw Error(m.querySelector('h1').textContent+' page overflow')
    return parseFloat(m.style.fontSize)
   })
 })
 const pdf=await page.pdf({preferCSSPageSize:true,printBackground:true,tagged:true})
 assert.equal((await PDFDocument.load(pdf)).getPageCount(),50)
 writeFileSync('public/writing/solo-workbook.pdf',pdf)
 console.log('Independent workbook',sizes.length,'pages. Minimum body px',Math.min(...sizes))
}finally{await browser.close()}
