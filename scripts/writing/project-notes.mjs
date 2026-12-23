// Print only the prompt, scaffolding and review questions. No completed work.
import {chromium} from 'playwright-core'
import {PDFDocument} from 'pdf-lib'
import {writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {steps,units,soloLink} from '../../src/lib/writing.mjs'
const site='https://skckenneth.github.io'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const duo=v=>'<p>'+esc(v[0])+'<span lang="en">'+esc(v[1])+'</span></p>'
let count=0
const sheet=(key,label,title,url,body)=>'<section class="'+key+'"><header><b>'+label+'</b><a href="'+site+url+'">自修版 · Open online ↗</a></header><main><h1>'+esc(title)+'</h1>'+body+'</main><footer><span>數學建模班　 /　紙上試寫 · WRITE WITHOUT ANSWERS</span><b>'+String(++count).padStart(2,'0')+' / 48</b></footer></section>'
let html=`<!DOCTYPE html><html lang="zh-Hant"><meta charset="utf-8"><title>數學建模班 · Project notes</title><style>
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
const load=file=>JSON.parse(readFileSync('src/data/writing/'+file+'.json','utf8'))
const notes=load('study-log'), contests=load('transfer')
const lines=n=>'<div class="line"></div>'.repeat(n)
for(const {id,title} of units){
 const key=id[0], contest=key==='C', v=contest?contests[id]:notes[id]
 const dest=soloLink(id)+'?case='+(contest?'other':'new')
 const body='<p>專題名 · Project ______________________________________　 日期 · Date __________</p>'+
   '<h2>'+ (contest?'自選賽題 · Another contest':v.title.join(' · '))+'</h2>'+
   duo(contest?v.task:steps[id].build)+'<aside>'+duo(v.help)+'</aside>'+
   '<h2>'+ (contest?'題設、數據來源及限制 · Inputs, sources and limits':v.label.join(' · '))+'</h2>'+lines(5)+
   '<h2>英文初稿 · Draft in English</h2><em>'+esc(contest?v.frame:steps[id].projectFrame)+'</em>'+lines(4)+
   '<h2>修訂及理由 · Revision and reason</h2>'+lines(3)+
   '<h2>待核對之處 · Unresolved checks</h2>'+lines(2)
 html+=sheet(key,id+'　/　'+(contest?'比賽寫作 · COMPETITION':'研究筆記 · RESEARCH'),title.join(' · '),dest,body)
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
 assert.equal((await PDFDocument.load(pdf)).getPageCount(),48)
 writeFileSync('public/writing/project-notes.pdf',pdf)
 console.log('New project sheets',sizes.length,'pages. Minimum body px',Math.min(...sizes))
}finally{await browser.close()}
