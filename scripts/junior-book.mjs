// From repository root: node scripts/junior-book.mjs (CHROMIUM_PATH optional).
import {writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {PDFDocument} from 'pdf-lib'
import {bridges,milestones} from '../src/data/junior.mjs'
import {url} from '../src/lib/course.mjs'
const a=(path,text)=>'<a href="https://skckenneth.github.io'+url(path)+'">'+text+'</a>'
const para=([z,en])=>'<p>'+z+'<small>'+en+'</small></p>'
const line=n=>'<div class="lines">'+('<i></i>'.repeat(n))+'</div>'
const sheets=[]
function page(heading,en,body,route='core/start/'){
 sheets.push('<section><header>數學建模班　／　FIRST PROJECT　　'+a(route,'網上練習 · Open online ↗')+'</header><h1>'+heading+'<small>'+en+'</small></h1>'+body+'<footer>建模自修冊　／　MODELING　　'+String(sheets.length+1).padStart(2,'0')+'</footer></section>')
}
page('從一個決定到一份建議','From one decision to a recommendation',
 para(['用紙筆試算，網站可讓你重做、寫程式、核對數字和交接。先記下自己的做法，再對照課後版。所有小練習均採用模擬數據。','Try each case on paper. Use the site for code, checks and handover. Keep your first attempt before comparing. All practice data are simulated.'])+
 milestones.map(([id,z,e,t,s,r])=>'<h3>'+a(r,id+'　'+z+' · '+e+' ↗')+'</h3>'+para([t,s])).join('')+
 para(['第 2 至 9 頁可按需選做。第 10 頁是共同檢核，完成後才看原冊第 11 至 13 頁的答案。','Choose pages 2–9 as needed. Try the common check on page 10. Then check pages 11–13 in the full book.']))
for(const [i,b] of bridges.entries()){
 page((i+1)+'　'+b.title[0],b.title[1],
  para(b.scene)+'<table>'+b.rows.map((r,k)=>'<tr>'+r.map(c=>k?'<td>'+c+'</td>':'<th>'+c+'</th>').join('')+'</tr>').join('')+'</table>'+
  '<aside>'+para(b.support)+'</aside>'+para(b.example)+
  '<h3>01　先算一次 · First check　('+b.unit+')</h3>'+para(b.q)+line(2)+
  '<h3>02　換一個條件 · Change one input　('+(b.unit2||b.unit)+')</h3>'+para(b.again)+line(2)+
  '<h3>03　說明理由 · Explain your reasoning</h3>'+para(b.extend)+line(2)+
  '<p>繼續學習 · Next　'+b.units.map(id=>a('core/unit/'+id+'/',id)).join('　')+'</p>','core/start/#'+b.id)
}
page('不看提示，再作一次決定','Independent check and handover',
 para(['模擬學校印製場刊。兩台機器各在不同日子運作一天。表列當天實際收到的訂單與交付量。','Two printers ran on separate days. These are actual orders and deliveries within this simulated school case.'])+
 '<table><tr><th>機器 · Printer</th><th>訂單 · Ordered</th><th>交付 · Delivered</th></tr><tr><td>A</td><td>40</td><td>36</td></tr><tr><td>B</td><td>60</td><td>48</td></tr></table>'+
 para(['校長說 B 較好。寫出一個支持和一個反對的指標，附計算、單位和決策者。','The principal prefers B. Give one measure for and one against, with calculations, units and the decision maker.'])+line(3)+
 para(['如 B 的訂單原來只有 50 份，交付仍是 48 份，你的選擇怎樣變？怎樣公平驗證機器效能？','What changes if B had 50 orders but delivered 48? How would you compare the machines fairly?'])+line(3)+
 para(['用英文寫一句有條件的建議。畫一幅小圖，寫上來源和版本，留下足夠步驟讓別人核對。','Write one conditional recommendation in English. Add a sketch, source, version and steps that someone else can reproduce.'])+line(5)+
 para(['反思　你最先改了哪一步？還缺甚麼資料？','Reflect. What did you revise first? What is still unknown?']))
for(let i=0;i<8;i+=3){
 let body=bridges.slice(i,i+3).map((b,n)=>'<h3>'+a('core/start/#'+b.id,(i+n+1)+'　'+b.title.join(' · '))+'</h3>'+para(b.why)+para(b.verify)+para(b.reasoning)).join('')
 if(i===6)body+='<h3>第 10 頁 · Independent check</h3>'+para(['B 多交付 12 份，A 卻有較高交付率（90% 對 80%）。改成 50 份後，B 達 96%。先固定訂單數、工作時長和紙張規格，再重試。','B delivers 12 more, but A has the higher rate (90% versus 80%). With 50 orders B reaches 96%. Hold order count, hours and paper type constant for a fair retest.'])+para(['若只算出一個指標，重做第 2 頁。兩個都對，請再指出結論的條件，並請隊友自行重算。','If you used only one measure, retry page 2. If both are correct, state the conditions and ask a peer to reproduce your calculation.'])
 page('核對與修訂　'+(1+i/3),'Review after your first attempt',body)
}
const html='<meta charset="utf-8"><title>建模自修冊 · First modeling project</title><style>@page{size:A4;margin:0}*{box-sizing:border-box}body{font:11.5pt/1.5 "Noto Sans TC","Microsoft JhengHei",sans-serif;color:#253749;margin:0}section{height:296.8mm;width:210mm;padding:13mm 17mm 17mm;position:relative;break-after:page}section:last-child{break-after:auto}footer{position:absolute;bottom:9mm;left:17mm;right:17mm;border-top:1px solid #9ca7af;padding-top:2mm}header,footer{color:#6e233e;font-weight:600;font-size:9pt}header{border-bottom:2px solid #6e233e;padding-bottom:2mm}header a{float:right}h1{font-size:21pt;margin:4mm 0 3mm}h1 small{font-size:14pt}h3{margin:5mm 0 1mm;font-size:12pt;color:#702441}p{margin:2.5mm 0}small{display:block;color:#415566;font-size:.9em;line-height:1.38}a{color:#175c59;text-decoration-thickness:1px}i{display:block;height:8mm;border-bottom:1px solid #b7bdc3}table{width:100%;border-collapse:collapse;text-align:left}td,th{border-bottom:1px solid #c4cbd0;padding:1.2mm 3mm}th{background:#edf3f0}aside{border-left:3px solid #8d384d;padding:.5mm 4mm;margin:3mm 0;background:#fbf7f2}</style>'+sheets.join('')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 const tab=await browser.newPage()
 await tab.setContent(html)
 await tab.emulateMedia({media:'print'})
 await tab.evaluate(()=>document.fonts.ready)
 const gaps=await tab.evaluate(()=>[...document.querySelectorAll('section')].map(s=>{
  const f=s.querySelector('footer')
  while(f.getBoundingClientRect().top-f.previousElementSibling.getBoundingClientRect().bottom<12&&parseFloat(getComputedStyle(s).fontSize)>13.5)s.style.fontSize=parseFloat(getComputedStyle(s).fontSize)-.25+'px'
  return Math.floor(f.getBoundingClientRect().top-f.previousElementSibling.getBoundingClientRect().bottom)
 }))
 if(gaps.some(x=>x<10))throw Error('Overflow: '+gaps)
 const pdf=await tab.pdf({printBackground:true,preferCSSPageSize:true,tagged:true})
 const doc=await PDFDocument.load(pdf)
 if(doc.getPageCount()!==13||doc.getPages().some(p=>!p.node.Annots()?.size()))throw Error('Check workbook pagination and links')
 writeFileSync('public/foundation/junior-guide.pdf',pdf)
 console.log('Workbook: 13 pages, minimum bottom gap',Math.min(...gaps))
}finally{await browser.close()}
