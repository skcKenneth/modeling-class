// Print the same independent tasks and examples seen in the inquiry track.
// Usage from the repository root with CHROMIUM_PATH set: node scripts/inquiry-book.mjs
// Set INQUIRY_PROOFS to an external directory for QA previews.
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {PDFDocument} from 'pdf-lib'
import {chromium} from 'playwright-core'
import {route,groups,readings,inquiryLink} from '../src/lib/inquiry.mjs'
import {unitPath} from '../src/lib/foundation.mjs'
import {soloLink} from '../src/lib/writing.mjs'
import {url} from '../src/lib/course.mjs'

const site='https://skckenneth.github.io'
const track={P:'程式實作　/　PYTHON',M:'數學推導　/　MATHEMATICS',G:'研究指導　/　RESEARCH'}
const pages=[]
const number=i=>String(i).padStart(2,'0')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const duo=([zh,en])=>'<p>'+esc(zh)+'<span lang="en">'+esc(en)+'</span></p>'
const link=(href,label)=>'<a href="'+esc(href)+'">'+esc(label)+'</a>'
const heading=(zh,en)=>'<h1>'+esc(zh)+'<span lang="en">'+esc(en)+'</span></h1>'
const label=(zh,en)=>'<h2>'+esc(zh)+'<span lang="en">'+esc(en)+'</span></h2>'
const pre=s=>'<pre>'+esc(s)+'</pre>'
const lines=n=>'<div class="line"></div>'.repeat(n)
const count=1+2*route.length+readings.length
const lessonPage=id=>2+2*route.findIndex(t=>t.id===id)
function page(cls,tag,action,body){
 const i=pages.length+1
 pages.push('<section class="'+cls+'"><header><strong>'+esc(tag)+'</strong>'+action+'</header><main>'+body+'</main><footer><span>數學建模班　 /　 INDEPENDENT PRACTICE</span><b>'+number(i)+'　/　'+number(count)+'</b></footer></section>')
}

const menu=groups.map(([zh,en,ids])=>label(zh,en)+ids.split(' ').map(id=>{
 const t=route.find(item=>item.id===id)
 return '<div class="row '+id[0]+'"><b>'+id+'</b>'+link(site+inquiryLink(id),t.title.join('　·　'))+'<span>'+number(lessonPage(id))+'</span></div>'
}).join('')).join('')
const shortTitles={C:'Brownie pan',R:'Missing data',D:'CSV',L:'Reading',V:'Venue rules'}
const inputs=readings.map((t,i)=>link(site+inquiryLink()+'#reading-'+t.id,t.id+'　'+t.title[0]+' · '+shortTitles[t.id]+'　'+number(2+2*route.length+i))).join('')
page('index','建模基礎　 /　 FOUNDATIONS',link(site+inquiryLink(),'網上課程 · Open course ↗'),
 heading('從手算到獨立研究','From a hand calculation to an independent study')+
 duo(['每課先讀左頁，再遮住例子，獨立完成右頁。按課題可開網上實驗室。記下每次嘗試和用過的課號。','Read the left page, cover the example and work on the right. Open the online lab from any lesson title. Log each attempt and the lessons you used.'])+
 '<div class="name">姓名 · Name ____________________________________　日期 · Date _________________</div>'+
 menu+label('任務與資料','Briefs and reading notes')+'<div class="refs">'+inputs+'</div>')

const prompts={
 M1:['畫出各個外框，標上單位','Sketch each outline with units'],
 M2:['畫出削角和待測點','Mark the cuts and test points'],
 M3:['畫一塊板的排列和空隙','Draw the layout and gaps on one board'],
 M4:['在方格內標示格心及邊界','Mark sample centres and boundaries'],
 M5:['畫出分數隨權重的變化','Sketch the scores against the weight'],
 M6:['按查法畫出各個分支','Draw the branches for each query']
}
const recordLabels={
 M:['計算與推論','Calculations and reasoning'],
 P:['預期輸出、實得及除錯紀錄','Prediction, output and debugging log'],
 G:['分析紀錄與證據位置','Analysis and evidence locations']
}
for(const t of route){
 const key=t.id[0]
 const dest=site+inquiryLink(t.id)
 const example='<div class="example">'+label('小例子','Worked example')+duo(t.example)+(t.code?pre(t.code):'')+'</div>'
 const steps=t.steps.map((v,i)=>'<article><b>'+number(i+1)+'</b>'+duo(v)+'</article>').join('')
 page(key+' study',t.id+'　 /　 '+track[key],link(site+unitPath(t.unit),'建模基礎 · Unit '+t.unit+' ↗'),
  heading(...t.title)+'<aside>'+duo(t.goal)+'</aside>'+steps+example)
 const starter=t.starter?label('起步程式','Starter code')+pre(t.starter):''
 const sketch=key==='M'?label(...prompts[t.id])+'<div class="grid"></div>':''
 const related=t.writing.map(id=>link(site+soloLink(id),id)).join('　')
 page(key+' practice',t.id+'　 /　 獨立練習　 /　 PRACTICE',link(dest,'本課實驗室 · Open lesson ↗'),
  '<div class="question">'+label('自己試一試','Your task')+duo(t.practice)+'</div>'+starter+sketch+
  label(...recordLabels[key])+'<div class="answer">'+lines(3)+'</div>'+
  '<aside>'+label('自行核對','Check your work')+duo(t.check)+'</aside>'+
  label('寫一句英文','Write in English')+'<em>'+esc(t.frame)+'</em>'+lines(2)+
  '<div class="follow">寫作課 · Writing　'+related+'</div>')
}

const slots={
 C:[['把決策和交付要求寫成問題','Decisions and required outputs'],['哪些條件是我補的？','Conditions I added'],['怎樣反駁我的建議？','What could overturn my recommendation?']],
 R:[['研究問題與判斷標準','Question and decision criterion'],['比較前固定甚麼？','What will I fix before comparing?'],['哪些資料不能用來選擇？','What must stay hidden during selection?']],
 D:[['抄一行，標出單位和缺測','Trace one row, with units and missing values'],['分組、排除理由及剩餘數量','Grouping, exclusions and counts'],['輸入檔名、版本及重跑步驟','Input, version and rerun steps']],
 L:[['字詞、日期、篩選決定','Terms, date and screening decisions'],['原作位置、讀過的範圍及限制','Original locator, reading scope and limits']],
 V:[['會議與期刊各自要求甚麼？','What does each venue require?'],['已核對的條文及位置','Rules checked and their locations'],['未解決事項及決定','Unresolved issues and decision']]
}
for(const r of readings){
 const refs=r.sources.map(([s,h])=>'<div>'+link(h,s+' ↗')+'</div>')
 if(r.id==='D')refs.unshift('<div>'+link(site+url('inquiry/observations.csv'),'觀測數據 · Observations CSV ↓')+'</div>')
 const tasks=slots[r.id].map(pair=>label(...pair)+lines(3)).join('')
 page('source',r.id+'　 /　 任務與資料　 /　 PROJECT FILE',link(site+inquiryLink()+'#reading-'+r.id,'資料頁 · Open notes ↗'),
  heading(...r.title)+r.body.map(duo).join('')+(refs.length?'<aside class="sources">'+refs.join('')+'</aside>':'')+tasks)
}
assert.equal(pages.length,count)
const css=`
 @page{size:A4;margin:0}*{box-sizing:border-box}
 body{font:15px/1.42 "Microsoft JhengHei",sans-serif;color:#172e3a;margin:0}
 section{width:210mm;height:296mm;padding:11.5mm 15mm;break-after:page;position:relative}
 section:last-child{break-after:auto}
 section,.G{--ink:#21466a;--wash:#eff4fa}
 .P{--ink:#135954;--wash:#eff7f4}
 .M{--ink:#791c39;--wash:#faf1f2}
 header,footer,.name,.follow{font-size:12.5px;color:var(--ink);letter-spacing:.04em}
 header,footer{display:flex;align-items:center;justify-content:space-between}
 header{border-bottom:3px solid;padding-bottom:7px}
 footer{position:absolute;bottom:9mm;left:15mm;right:15mm;border-top:1px solid #adbdbf;padding-top:7px}
 main{display:flow-root}a,h1,h2,b{color:var(--ink)}
 a{text-underline-offset:.2em;text-decoration-thickness:1px}
 h1{font-size:1.68em;line-height:1.2;margin:.66em 0 .5em}
 h1 span{display:block;font:normal .9em/1.2 Georgia;margin-top:.15em}
 h2{font-size:1.04em;line-height:1.25;margin:.86em 0 .35em}
 h2 span{font-family:Arial;font-size:.93em;padding-left:.66em}
 p{margin:0}p span{display:block;font-family:Arial;line-height:1.32;color:#3d4f58;margin-top:.18em}
 aside{padding:.6em .85em;background:var(--wash);border-left:3px solid var(--ink);margin-top:.7em}
 aside h2{margin-top:0}
 article{display:grid;grid-template-columns:2.3em 1fr;margin-top:.57em;padding-top:.44em;border-top:1px solid #d6dfe2}
 article b{font:normal 1.23em Georgia}
 .example h2{margin-top:.95em}
 .study .example,.practice .example{border-top:1px solid var(--ink);margin-top:.85em}
 .practice .example{border:0;margin-top:0}
 .practice .question h2{font-size:1.2em}
 .practice aside{margin-top:1em}
 pre{font:.97em/1.2 Consolas,"Microsoft JhengHei",monospace;color:#15383a;padding:.56em .85em;background:#f4f7f6;margin:.5em 0 0}
 .grid{height:32mm;background-image:linear-gradient(#dae1e5 .9px,transparent .9px),linear-gradient(90deg,#dae1e5 .9px,transparent .9px);background-size:8mm 8mm;border:1px solid #c2cfd3}
 .line{height:7.5mm;border-bottom:1px solid #b7c4c9}
 em{display:block;font:italic 1.09em/1.3 Georgia}
 .follow{margin-top:1.1em;line-height:1.7}
 .name{margin-top:1em}
 .index h2{font-size:1.06em}
 .row{display:grid;grid-template-columns:2.3em 1fr 2em;border-top:1px solid #dde4e6;align-items:baseline;padding:.25em 0;font-size:.94em}
 .row a,.row span{font-family:Arial,'Microsoft JhengHei';text-decoration:none}
 .row span{text-align:right;color:var(--ink)}
 .refs{display:flex;flex-wrap:wrap;gap:.45em 1.4em;font-size:.93em}
 .source p{margin-top:.75em}
 .sources div{margin:.28em 0;font-family:Arial,'Microsoft JhengHei';font-size:.95em}
`
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 const p=await browser.newPage({viewport:{width:810,height:1120}})
 await p.setContent('<!DOCTYPE html><html lang="zh-Hant"><meta charset="utf-8"><title>數學建模班 · Independent practice</title><style>'+css+'</style><body>'+pages.join('')+'</body></html>')
 await p.emulateMedia({media:'print'})
 const checks=await p.evaluate(async()=>{
  await document.fonts.ready
  const mains=[...document.querySelectorAll('main')]
  const rect=el=>el.getBoundingClientRect()
  const gap=m=>rect(m.nextElementSibling).top-rect(m).bottom
  const fit=(m,top=17)=>{
    for(let s=Math.round(top*10);s>=120;s--){
      m.style.fontSize=s/10+'px'
      if(gap(m)>=15&&m.scrollWidth<=m.clientWidth+1)return s/10
    }
    return 0
  }
  for(const [n,m] of mains.entries()){
   if(m.parentNode.classList.contains('study')){
    const other=mains[n+1]
    const left=fit(m),right=fit(other)
    if(left<14.7||right<14.7){
     const ex=m.querySelector('.example')
     other.prepend(ex)
     const a=fit(m),b=fit(other)
     if(Math.min(a,b)<=Math.min(left,right))m.append(ex)
     if(Math.min(fit(m),fit(other))<13.7){
       const task=other.querySelector('.question')
       if(ex.parentNode!==m)m.append(ex)
       const code=ex.querySelector('pre')
       if(code){
         const above=document.createElement('h2')
         above.textContent='示範程式　/　Example code'
         task.before(above,code)
         if(Math.min(fit(m),fit(other))<13.7)m.append(other.querySelector('aside'))
         if(Math.min(fit(m),fit(other))<=Math.max(Math.min(left,right),Math.min(a,b))){
           if(m.querySelectorAll('aside').length>1)other.querySelector('.answer').after(m.querySelectorAll('aside')[1])
           ex.append(code)
           above.remove()
           if(Math.min(a,b)>Math.min(left,right))other.prepend(ex)
         }
       }
     }
    }
   }
  }
  return mains.map((m,n)=>{
   // A check moved across the spread still belongs to the practice task.
   if(m.parentNode.classList.contains('study')){
    const check=m.querySelector('aside h2')
    if(check)check.innerHTML='第 '+(n+2)+' 頁練習核對<span lang="en">Check the task on p. '+(n+2)+'</span>'
   }
   const px=fit(m)
   if(!px)throw Error('Overflow on page '+(n+1)+' by '+-gap(m)+' px')
   const answer=m.querySelector('.answer')
   if(answer){
    while(gap(m)>48)answer.append(answer.firstElementChild.cloneNode())
   }
   const clips=[...m.querySelectorAll('pre,article,p,aside,.row,h1,h2,em')].filter(e=>e.scrollWidth>e.clientWidth+1)
   if(clips.length||gap(m)<10)throw Error('Check page '+(n+1)+' '+clips.map(c=>c.textContent.slice(0,40)).join(','))
   return {page:n+1,px,free:Math.round(gap(m)),links:m.parentNode.querySelectorAll('a').length}
  })
 })
 const pdf=await p.pdf({printBackground:true,preferCSSPageSize:true,tagged:true})
 const doc=await PDFDocument.load(pdf)
 assert.equal(doc.getPageCount(),count)
 for(const [i,page] of doc.getPages().entries()){
  const annotations=page.node.Annots()
  assert(annotations&&annotations.size()>=checks[i].links,'Missing hyperlink on '+(i+1))
 }
 const proofs=process.env.INQUIRY_PROOFS
 if(proofs){
  mkdirSync(proofs,{recursive:true})
  writeFileSync(resolve(proofs,'layout.json'),JSON.stringify(checks,null,2))
  for(const {page} of checks)await p.locator('section').nth(page-1).screenshot({path:resolve(proofs,'page-'+number(page)+'.png')})
 }
 writeFileSync('public/inquiry/practice-book.pdf',pdf)
 console.log('Practice book',count,'A4 pages. Minimum font',Math.min(...checks.map(t=>t.px)),'CSS px. Links',checks.reduce((a,c)=>a+c.links,0))
}finally{await browser.close()}
