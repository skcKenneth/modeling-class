// Run from the repository root with CHROMIUM_PATH set. Originals stay intact.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {PDFDocument,PDFName,PDFString,StandardFonts,rgb} from 'pdf-lib'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {pocket,totalSheets,pathBooks} from '../src/data/study-path.mjs'
const home='https://skckenneth.github.io/modeling-class/'
const css=`
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font:11pt/1.45 'Microsoft JhengHei',sans-serif;color:#203542}
main{width:210mm;padding:10mm 16mm}
header,footer{display:flex;justify-content:space-between;color:#71233e;font-weight:bold;font-size:10pt;border-bottom:1.2pt solid;padding:2.6mm 0}
a{color:#175854;text-underline-offset:2px}h1{font-size:23pt;margin:8mm 0 2mm;color:#18394a}
small{display:block;color:#445b63;font:10pt/1.34 Arial;margin:1mm 0}h1 small{font:17pt Georgia}
article{display:grid;grid-template-columns:22mm 52mm 1fr;gap:3mm;padding:3mm 0;border-bottom:1px solid #baccca}
article b{font:16pt Georgia;color:#71233e}article a{font-size:12pt;font-weight:bold}section{margin:4mm 0}
aside{background:#e8f0ed;border-left:3px solid #185854;padding:3mm 4mm;margin-top:5mm}
footer{margin-top:5mm;border-top:1.2pt solid;border-bottom:none}`
const html=`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><style>${css}</style>
<main><header><span>數學建模班　／　自修選頁</span><a href="${home}core/start/#path">按需要選課 · Online guide ↗</a></header>
<h1>從手算到一份有根據的建議<small>From a hand check to a recommendation</small></h1>
<section>第一次做，先試第 2 至 4 頁。已有一份題目，就由需要的一行開始。點選課名可打開網上練習。
<small>Start with pages 2–4 or choose a row for your current project. Follow a title to practise online.</small></section>
${pathBooks.map(b=>`<article><b>${b.sheet}</b><div><a href="${home+b.open[0]}">${b.name[0]}</a><small>${b.name[1]}</small></div><div>${b.evidence[0]}<small>${b.evidence[1]}</small></div></article>`).join('')}
<aside>上方頁碼為本選冊頁碼。題內引用和頁底保留原冊頁碼。校刊題所講的第 2、3 頁在這裏是第 7、8 頁。答案頁另存。做完才用<a href="${home}library/#packs">原冊核對</a>。
<small>Use the top number here. References and footers use the original numbering. School magazine pages 2 and 3 are here on pages 7 and 8. Use the original books to check your attempt.</small></aside>
<footer><span>保留初稿　／　KEEP YOUR FIRST ATTEMPT</span><span>01　/　${totalSheets}</span></footer></main></html>`
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
let book
try{
 const tab=await browser.newPage()
 await tab.emulateMedia({media:'print'})
 await tab.setContent(html)
 await tab.evaluate(()=>document.fonts.ready)
 console.log('Cover height',await tab.locator('main').evaluate(m=>m.getBoundingClientRect().height))
 book=await PDFDocument.load(await tab.pdf({preferCSSPageSize:true,printBackground:true}))
 assert.equal(book.getPageCount(),1)
 assert.ok(book.getPage(0).node.Annots()?.size()>=8)
}finally{await browser.close()}
mkdirSync('public/transfer/path',{recursive:true})
const font=await book.embedFont(StandardFonts.HelveticaBold)
for(const b of pathBooks){
 const src=await PDFDocument.load(readFileSync('public/'+b.source+'.pdf'))
 const extract=await PDFDocument.create()
 extract.setTitle(b.name[1]+' - student pages')
 assert.ok(b.pages.every(n=>b.pick.includes(n)))
 if(b.check)assert.equal(b.pick.length,parseInt(b.check)-1)
 for(const p of await extract.copyPages(src,b.pick.map(n=>n-1)))extract.addPage(p)
 // Keep the printed page and its references intact. PDF readers can show both
 // the position in this extract and the corresponding original page.
 const nums=b.pick.flatMap((sourcePage,i)=>[
  i,{P:PDFString.of((i+1)+'/'+b.pick.length+' - original p.'+sourcePage)}
 ])
 extract.catalog.set(PDFName.of('PageLabels'),extract.context.obj({Nums:nums}))
 writeFileSync('public/'+b.extract,await extract.save())
 const sheets=await book.copyPages(src,b.pages.map(n=>n-1))
 for(const [i,p] of sheets.entries()){
  const n=book.getPageCount()+1
  const title=String(n).padStart(2,'0')+' / '+totalSheets+'     '+b.label[1].toUpperCase()+'     P.'+b.pages[i]
  p.drawText(title,{font,x:43,y:p.getHeight()-18,size:8,color:rgb(.40,.17,.25)})
  book.addPage(p)
 }
 console.log(b.extract,b.pick.length,b.sheet)
}
assert.equal(book.getPageCount(),totalSheets)
book.setTitle('From a hand check to a recommendation')
writeFileSync('public/'+pocket,await book.save())
