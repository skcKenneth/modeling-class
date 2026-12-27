// Set PUBLIC_URL to check a deployed build, or NOTES_FIXTURE=1 to exercise
// the reader on synthetic documents while the course PDFs are being built.
import {preview} from 'astro'
import {chromium} from 'playwright-core'
import {PDFDocument} from 'pdf-lib'
import {readFile,writeFile} from 'node:fs/promises'
import {resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {base} from '../src/lib/course.mjs'

const live=process.env.PUBLIC_URL&&new URL(process.env.PUBLIC_URL)
const fixture=process.env.NOTES_FIXTURE==='1'
const pilot=process.env.NOTES_PILOT==='1'
assert(!live||(!fixture&&!pilot&&!process.env.NOTES_LOCAL&&live.pathname===base),'Use the deployed course root without fixtures')
const testCatalog={
 rev:'1',courses:{core:['共同基礎','Foundations'],ode:['常微分方程','Differential Equations']},
 items:['core-10.4','core-10.5','ode-02-1'].map((id,i)=>({
 id,number:['10.4','10.5','2.1'][i],chapter:i===2?'2':'10',course:i===2?'ode':'core',
 title:['耦合系統及相圖 · 雙變量色素交換','Coupled systems and phase portraits'],route:'core/',
 pages:{'zh-class':2,'en-class':2,'zh-study':3,'en-study':3}
 }))
}
async function demo(language,role,id,count,rev){
 const pdf=await PDFDocument.create()
 pdf.setSubject(['mcnotes',language,role,id,rev].join('|'))
 for(let n=1;n<=count;n++){
  const p=pdf.addPage([595,842])
  p.drawText('Test sheet '+String(n)+' / '+id+' / '+role,{x:50,y:760})
 }
 return Buffer.from(await pdf.save())
}
const server=live?null:await preview({...(process.env.NOTES_DIST?{outDir:process.env.NOTES_DIST}:{}),server:{host:'127.0.0.1',port:0},logLevel:'error'})
const address=live?.href||'http://127.0.0.1:'+server.port+base
let browser
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 const errors=[]
 async function pageWith(width,height){
  const p=await browser.newPage({viewport:{width,height},acceptDownloads:true,hasTouch:width<800})
  p.setDefaultTimeout(live?50000:18000)
  p.on('pageerror',e=>{errors.push(String(e));console.error(e)})
  // Serve exact built bytes for isolated local tests. Keep every outbound
  // request observable, including non-GET requests and requests for PDFs.
  if(!live&&process.env.NOTES_OFFLINE){
   const root=resolve(process.env.NOTES_DIST||'dist')
   await p.route(address+'**',async route=>{
    const u=new URL(route.request().url())
    const file=resolve(root,decodeURIComponent(u.pathname.slice(base.length))+(u.pathname.endsWith('/')?'index.html':''))
    if(!file.startsWith(root+sep)||route.request().method()!=='GET')return route.abort()
    await route.fulfill({path:file})
   })
  }
  p.on('console',m=>{if(m.type()==='error'||m.text().includes('Lecture reader'))console.log('Reader log',m.text())})
  if(fixture)await p.route('**/notes-files/**',async route=>{
   const url=new URL(route.request().url())
   if(url.pathname.endsWith('index.json'))return route.fulfill({json:testCatalog})
   const [,lang,role,id]=url.pathname.match(/\/(zh|en)-(class|study)\/(.+)\.pdf$/)
   const length=(role==='class'?2:3)*(id.includes('-ch')||id.endsWith('-book')?2:1)
   return route.fulfill({body:await demo(lang,role,id,length,testCatalog.rev),contentType:'application/pdf'})
  })
  return p
 }
 const page=await pageWith(1400,960)
 const ready=(p=page)=>p.waitForSelector('#paper[data-page]')
 async function checkLayout(p,name){
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow: '+name)
  if(process.env.NOTES_SHOTS)await p.screenshot({path:process.env.NOTES_SHOTS+'/'+name+'.png'})
 }
 const start=address+'notes/?id=core-10.5'
 const response=page.waitForResponse(r=>r.url().includes('notes-files/index.json'))
 await page.goto(start)
 const catalog=await (await response).json()
 if(!fixture&&!pilot)assert.equal(catalog.items.length,401)
 await ready()
 await checkLayout(page,'desktop')
 async function draw(p,y,stored=true){
  const b=await p.locator('#ink').boundingBox()
  await p.mouse.move(b.x+b.width*.12,b.y+b.height*y)
  await p.mouse.down()
  await p.mouse.move(b.x+b.width*.47,b.y+b.height*(y+.025),{steps:16})
  await p.mouse.up()
  await p.locator('#saved').filter({hasText:stored?/已儲存|Saved locally/:/未儲存|Not saved/}).waitFor()
 }
 const level=(p=page)=>p.locator('#ink').evaluate(async canvas=>{
  await new Promise(requestAnimationFrame)
  const context=canvas.getContext('2d')
  const data=context.getImageData(0,0,canvas.width,canvas.height).data
  let max=0
  for(let i=3;i<data.length;i+=4)max=Math.max(max,data[i])
  return max
 })
 const file=async (p,id)=>{
  const pending=p.waitForEvent('download')
  await p.click('#'+id)
  const dl=await pending
  return readFile(await dl.path())
 }
 const close=async p=>p.click('#filebox [data-close]')
 await page.click('#pen');await draw(page,.18)
 assert.equal(await level(),255)
 await page.click('#highlight');await draw(page,.25)
 await page.click('#erase');await draw(page,.18)
 assert((await level())<150&&(await level())>0,'only marker left')
 await page.click('#undo')
 assert.equal(await level(),255)
 await page.reload();await ready()
 assert.equal(await level(),255)
 for(const volume of ['chapter','book','lesson']){
  await page.selectOption('#volume',volume)
  await ready()
  assert.equal(await level(),255,'ink lost in '+volume)
  assert.equal(new URL(page.url()).searchParams.get('id'),'core-10.5')
 }
 await page.click('#in')
 await ready()
 assert.equal(await level(),255)
 await page.click('#fit');await ready()
 await page.click('#next');await ready()
 assert.equal(await level(),0)
 await page.click('#prev');await ready()
 await page.click('#files')
 const copy=await file(page,'backup')
 const sample=JSON.parse(copy)
 assert.equal(sample.pages[0][1].length,2)
 const exportBytes=await file(page,'export')
 if(process.env.NOTES_SHOTS)await writeFile(process.env.NOTES_SHOTS+'/student-ink.pdf',exportBytes)
 const annotated=await PDFDocument.load(exportBytes)
 assert.equal(annotated.getSubject(),'Annotated lecture notes')
 assert.equal(annotated.getPageCount(),catalog.items.find(i=>i.id==='core-10.5').pages['zh-class'])
 await close(page)
 console.log('Ink, erase, undo, resize, reload, volumes, page isolation, PDF and backup OK.')
 const mobile=await pageWith(375,812)
 await mobile.goto(start)
 await ready(mobile);await checkLayout(mobile,'mobile')
 assert.equal(await level(mobile),0)
 await mobile.click('#files')
 const restore=(p,buffer)=>p.setInputFiles('#restore',{name:'test.json',mimeType:'application/json',buffer})
 await restore(mobile,copy)
 await mobile.locator('#report').filter({hasText:/已匯入 1/}).waitFor()
 await close(mobile)
 assert.equal(await level(mobile),255)
 await mobile.click('#erase');await draw(mobile,.18)
 await mobile.reload();await ready(mobile)
 assert((await level(mobile))>0&&(await level(mobile))<150)
 await mobile.setViewportSize({width:812,height:375})
 await checkLayout(mobile,'rotated')
 await mobile.click('#files')
 await restore(mobile,Buffer.from('{broken'))
 await mobile.locator('#report.error').waitFor()
 await restore(mobile,Buffer.from(JSON.stringify({...sample,scope:sample.scope+'-old'})))
 await mobile.locator('#report.error').waitFor()
 mobile.once('dialog',d=>d.dismiss())
 await restore(mobile,copy)
 await close(mobile)
 assert((await level(mobile))<150&&(await level(mobile))>0)
 console.log('Mobile backup transfer, rotate, stroke edits, damaged/wrong/conflicting backups OK.')
 const local=process.env.NOTES_LOCAL?await readFile(process.env.NOTES_LOCAL):await demo('zh','teacher','core-10.5',annotated.getPageCount(),catalog.rev)
 const sent=[]
 const inspect=req=>{if(req.method()!=='GET'||req.url().includes('notes-files/'))sent.push(req.url())}
 page.on('request',inspect)
 await page.click('#files')
 await page.setInputFiles('#pick',{name:'local.pdf',mimeType:'application/pdf',buffer:local})
 await page.locator('#desk.private #paper[data-page]').waitFor()
 assert.equal(await level(),0)
 await page.click('#pen');await draw(page,.15)
 await page.click('#files')
 assert((JSON.parse(await file(page,'backup'))).scope.includes('|teacher|'))
 await close(page)
 assert.deepEqual(sent,[])
 page.off('request',inspect)
 await page.click('#next');await ready()
 await page.click('#student');await ready()
 assert(!await page.locator('#desk.private').count())
 assert.equal(await page.inputValue('#page'),'2')
 await page.click('#prev');await ready()
 await page.click('#screen')
 await page.waitForFunction(()=>!!document.fullscreenElement||document.querySelector('#desk.project'))
 await page.click('#screen');await ready()
 await page.click('#files')
 assert.deepEqual(JSON.parse(await file(page,'backup')),sample)
 await close(page)
 await page.selectOption('#edition','study');await ready();assert.equal(await level(),0)
 await page.selectOption('#lang','en');await ready();assert.equal(await level(),0)
 await checkLayout(page,'english')
 await page.selectOption('#course','ode')
 await page.click('[data-lesson="ode-02-1"]')
 await ready()
 await page.click('#find')
 await page.fill('#term',fixture?'test':'a')
 await page.press('#term','Enter')
 await page.locator('#results button').first().click()
 await ready()
 if(!fixture&&!pilot)for(const course of ['opt','ds','nm','pde']){
  await page.selectOption('#course',course)
  await page.locator('[data-lesson]').first().click()
  await ready()
  if(course==='opt')for(const id of ['opt-A','opt-1.review']){
   if(!catalog.items.some(i=>i.id===id))continue
   await page.click('[data-lesson="'+id+'"]');await ready()
   assert.equal(new URL(page.url()).searchParams.get('id'),id)
  }
 }
 if(!fixture&&!pilot){
  assert.equal(String(catalog.rev),'3')
  const graph=await pageWith(1400,960)
  let attempts=0
  const lessonFile='**/notes-files/zh-class/core-10.5.pdf'
  await graph.route(lessonFile,route=>{
   attempts++
   if(attempts===1)return route.fulfill({status:503,body:'Temporarily unavailable'})
   if(attempts===2)return route.abort('connectionreset')
   return route.continue()
  })
  await graph.goto(start)
  await ready(graph)
  assert.equal(attempts,3)
  await graph.unroute(lessonFile)
  console.log('Recovered automatically from simulated HTTP 503 and connection reset.')
  assert.equal(await graph.locator('[data-figure]').count(),catalog.items.filter(x=>x.course==='core').length)
  const jump=async (id,page)=>{
   await graph.click('[data-figure="'+id+'"]')
   await graph.waitForSelector('#paper[data-page="'+page+'"]')
   assert.equal(new URL(graph.url()).searchParams.get('id'),id)
  }
  await jump('core-10.5',3)
  await checkLayout(graph,'figure')
  await jump('core-1.3',4)
  const offset=catalog.items.filter(x=>x.course==='core'&&String(x.chapter)==='1'&&['core-1.1','core-1.2'].includes(x.id)).reduce((n,x)=>n+x.pages['zh-class'],0)
  assert(offset>0)
  await graph.selectOption('#volume','chapter')
  await graph.waitForSelector('#paper[data-page="'+(offset+4)+'"]')
  await graph.click('[data-lesson="core-1.1"]')
  await graph.waitForSelector('#paper[data-page="1"]')
  await jump('core-1.3',offset+4)
  await graph.evaluate(strokes=>new Promise((ok,fail)=>{
   const request=indexedDB.open('mc-lecture-ink',1)
   request.onerror=()=>fail(request.error)
   request.onsuccess=()=>{
    const db=request.result
    const tx=db.transaction('pages','readwrite')
    tx.objectStore('pages').put(strokes,'core|zh|class|2|core-10.5:1')
    tx.oncomplete=()=>{db.close();ok()}
    tx.onabort=()=>fail(tx.error)
   }
  }),sample.pages[0][1])
  await graph.goto(start)
  await ready(graph)
  assert.equal(await level(graph),0)
  await graph.click('#files')
  const previous=JSON.parse(await file(graph,'archive'))
  assert.equal(previous.scope,'core|zh|class|2')
  assert.deepEqual(previous.pages,[['core-10.5:1',sample.pages[0][1]]])
  console.log('Previous revision ink stays separate and can be exported.')
  await graph.close()
  console.log('Figure links in lesson and chapter PDFs OK.')
 }
 const noDB=await pageWith(768,920)
 await noDB.addInitScript(()=>Object.defineProperty(window,'indexedDB',{value:{open(){throw Error('No space')}}}))
 await noDB.goto(start)
 await ready(noDB)
 await noDB.click('#pen');await draw(noDB,.2,false)
 await noDB.click('#files')
 assert.equal(JSON.parse(await file(noDB,'backup')).pages.length,1)
 console.log('Storage failure surfaced and emergency backup works.')
 assert.deepEqual(errors,[])
 console.log('Local instructor isolation ('+(process.env.NOTES_LOCAL?'local PDF':'synthetic')+'), projection, language, edition, exercise search OK.')
 console.log(fixture?'Synthetic-only test.':address+' · Checked course samples.')
}finally{
 if(browser)await browser.close()
 if(server)await server.stop()
}
