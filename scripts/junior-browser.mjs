// From a fresh browser. The optional live check only visits this project's Pages site.
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile,stat,mkdir} from 'node:fs/promises'
import {resolve,sep,extname} from 'node:path'
import {chromium} from 'playwright-core'
import {base} from '../src/lib/course.mjs'
const root=resolve(process.env.WRITING_DIST||'dist')
const server=createServer(async(req,res)=>{
 try{
  const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
  assert(path.startsWith(base))
  let file=resolve(root,path.slice(base.length))
  assert(file===root||file.startsWith(root+sep))
  if((await stat(file)).isDirectory())file=resolve(file,'index.html')
  const type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.pdf':'application/pdf','.svg':'image/svg+xml','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.woff2':'font/woff2','.png':'image/png'}[extname(file)]
  const data=await readFile(file)
  res.writeHead(200,{'Content-Type':type||'application/octet-stream'});res.end(data)
 }catch{res.writeHead(404);res.end()}
})
const live=process.env.PUBLIC_URL
if(live)assert.equal(live,'https://skckenneth.github.io'+base)
else await new Promise(r=>server.listen(0,'127.0.0.1',r))
const url=live||'http://127.0.0.1:'+server.address().port+base
let browser
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 const out=process.env.ARTIFACTS
 if(out)await mkdir(out,{recursive:true})
 const warnings=[]
 const ctx=await browser.newContext({viewport:{width:1366,height:920}})
 ctx.on('page',p=>p.on('pageerror',e=>warnings.push(String(e))))
 ctx.on('response',r=>{if(r.status()>=400)warnings.push(String(r.status())+' '+r.url())})
 const p=await ctx.newPage()
 p.setDefaultTimeout(live?30000:10000)
 const snap=async name=>{if(out)await p.screenshot({path:resolve(out,name+'.png')})}
 const fit=async label=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),label)
 await p.goto(url)
 await p.locator('.waypoints a[href$="/core/start/#trail"]').click()
 await p.waitForSelector('#jr-count:not(:empty)')
 await snap('start')
 assert(!(await p.isVisible('#waiting')))
 await p.click('#predict')
 assert.match(await p.innerText('#waiting'),/仍等 9/)
 await p.click('#split');assert.match(await p.innerText('#waiting'),/一隊 5/)
 await p.locator('#service').press('ArrowRight')
 assert.match(await p.innerText('#waiting'),/仍等 6/)
 await p.locator('.jr-path details summary').first().click()
 await p.fill('[data-jr="log-0"]','兩台只能做 16 份。')
 assert.match(await p.innerText('#jr-count'),/^1 /)
 await p.reload()
 assert.equal(await p.inputValue('[data-jr="log-0"]'),'兩台只能做 16 份。')
 for(const w of [768,390,320]){
  await p.setViewportSize({width:w,height:810});await fit('overview '+w)
  if(w===390){await p.evaluate(()=>scrollTo(0,0));await snap('start-mobile')}
  await p.evaluate(()=>document.querySelectorAll('.jr-bridge, .jr-clue').forEach(d=>d.open=true))
  await fit('open exercises '+w)
 }
 const answers={share:[70,84],stock:[2,2],data:[30,45],matrix:[70,67.5],area:[21,22.1025],expect:[2.6,3.4],compare:[6.6,1.8],rate:[8.75,30.625]}
 for(const [id,values] of Object.entries(answers)){
   for(const [i,v] of values.entries()){
     const card=p.locator('#'+id+' [data-round="'+i+'"]'),box=card.locator('input')
     await box.fill('999');await box.press('Enter')
     assert.equal(await card.locator('output').getAttribute('data-result'),'retry')
     await card.locator('.jr-reason summary').click()
     await box.fill(String(v));await card.locator('button').click()
     assert.equal(await card.locator('output').getAttribute('data-result'),'match',id+i)
   }
   await fit(id)
 }
 await p.fill('[data-jr="area-why"]','漏算小角，22.1025 大於上限。')
 const event=p.waitForEvent('download')
 await p.locator('[data-log]').last().click()
 const content=await readFile(await (await event).path(),'utf8')
 assert.match(content,/漏算小角/);assert.match(content,/兩台只能做/)
 console.log('Start page, phone widths, 16 changed answers, export and persistence passed.')
 await p.setViewportSize({width:1366,height:920})
 await p.goto(url+'core/start/#area')
 await p.waitForSelector('#area[open]')
 await snap('area')
 await p.locator('.jr-path a.jr-go').first().click()
 await p.waitForURL(u=>u.pathname.endsWith('/core/unit/1.1/')&&u.searchParams.get('track')==='first'&&u.hash==='#task-1.1-1-now')
 const task=p.locator('[data-task="1.1-1-now"]')
 const mark=task.locator('[data-attempt=complete]')
 assert(await mark.isDisabled())
 await task.locator('[data-attempt=initial]').fill('我估兩台可完成 22 份。')
 await task.locator('.revision summary').click()
 for(const lang of ['zh','en']){
   const opened=ctx.waitForEvent('page')
   await task.locator('[data-review='+lang+']').click()
   const page=await opened
   await page.waitForSelector('#paper[data-page="4"]',{timeout:45000})
   for(const [k,v] of Object.entries({id:'core-1.1',edition:'study',lang,page:'4'}))assert.equal(new URL(page.url()).searchParams.get(k),v)
   await page.close()
 }
 const values=task.locator('[data-probe]')
 for(const [i,x] of ['22','24','2'].entries())await values.nth(i).fill(x)
 await task.locator('[data-verify]').click()
 assert.match(await task.locator('[data-probe-msg]').innerText(),/8/)
 assert(await mark.isDisabled())
 await task.locator('[data-attempt=revision]').fill('每台只能做 8 份。兩台做 16 份，三台做 24 份。')
 assert(await mark.isDisabled())
 await snap('correction')
 await values.first().fill('１６');await task.locator('[data-verify]').click()
 await mark.check();await p.reload()
 assert(await mark.isChecked())
 assert.match(await task.locator('[data-attempt=initial]').inputValue(),/22/)
 await task.locator('.revision summary').click()
 await values.first().fill('22')
 assert(!await mark.isChecked()&&await mark.isDisabled())
 await p.evaluate(()=>{
   const k='mc:v1:'+document.querySelector('.lesson').dataset.id
   const s=JSON.parse(localStorage.getItem(k)),t=s.work.tasks['1.1-1-now']
   delete t.calculations;delete t.checkedValues;t.complete=true;t.revision=''
   localStorage.setItem(k,JSON.stringify(s))
 })
 await p.reload()
 assert.match(await task.locator('[data-review-state]').innerText(),/Previous/)
 assert.match(await task.locator('[data-attempt=initial]').inputValue(),/22/)
 assert(!await mark.isChecked()&&await mark.isDisabled())
 console.log('Bilingual page 4 links, invalidation and previous format passed.')
 for(const [unit,numbers] of [['1.1',[35,80]],['2.3',[1]],['3.1',[55,80]],['4.3',[25]],['5.2',[20.25]],['15.1',[84,97.2]]]){
   await p.goto(url+'core/unit/'+unit+'/#task-'+unit+'-capstone')
   const card=p.locator('[data-task="'+unit+'-capstone"]')
   await p.waitForFunction(id=>Math.abs(document.querySelector('[data-task="'+id+'-capstone"]').getBoundingClientRect().top)<160,unit)
   await card.locator('[data-attempt=initial]').fill('手算初稿')
   await card.locator('.revision summary').click()
   const items=card.locator('[data-probe]')
   for(const [i,n] of numbers.entries())await items.nth(i).fill(String(n))
   await card.locator('[data-verify]').click()
   assert.match(await card.locator('[data-probe-msg]').innerText(),/Values match/,unit)
   await card.locator('[data-attempt=revision]').fill('與表格逐列對照。')
   await card.locator('[data-attempt=complete]').check()
   await p.setViewportSize({width:360,height:840})
   await fit(unit)
 }
 console.log('All seven numerical checkpoints passed.')
 await p.goto(url+'core/transfer/#route-risk')
 await fit('Map 360')
 await p.click('#risk-try')
 assert.match(await p.innerText('#risk-scores'),/0\.4\s+B.*0\.328.*\s+.*Fewer breaks in B/)
 await p.locator('#desk-rate').press('ArrowRight')
 assert.match(await p.innerText('#risk-scores'),/0\.2\s+B.*0\.248.*\s+.*Fewer breaks in A/)
 for(let i=0;i<2;i++)await p.locator('#turn-rate').press('ArrowLeft')
 assert.match(await p.innerText('#risk-scores'),/Tie/)
 await p.setViewportSize({width:1280,height:950})
 await p.locator('.plans').scrollIntoViewIfNeeded()
 await p.locator('.plans').evaluate(el=>el.scrollIntoView({block:'start'}))
 await snap('map')
 await p.setViewportSize({width:390,height:844})
 await p.goto(url+'core/start/#trail')
 await p.locator('.jr-path a.jr-go').last().click()
 await p.waitForSelector('#wr-first-draft')
 await p.waitForFunction(()=>Math.abs(document.querySelector('#wr-first-draft').getBoundingClientRect().top)<120)
 assert.equal(await p.inputValue('#wr-case'),'other')
 await p.fill('[data-save=title]','Ceramics detour')
 await p.fill('[data-save=draft]','Should we open the side route?')
 await p.fill('#wr-revision','Which route minimises expected breakage?')
 await snap('first-draft')
 await p.click('#wr-to-paper')
 await p.waitForSelector('#wr-paper-editor[open]')
 await p.click('#wr-reveal')
 assert.equal(await p.inputValue('#wr-kind'),'other')
 assert.match(await p.innerText('#wr-title'),/Ceramics detour/)
 await fit('C01 handoff')
 assert.deepEqual(warnings,[])
 console.log('Route reversal, tie, mobile C01 to correct project and no HTTP or browser errors.')
}finally{await browser?.close();server.close()}
