// Run with node scripts/papers-test.mjs. A dedicated Astro preview or dev server
// shares the lifetime of this test, with no external requests or live submissions.
import assert from 'node:assert/strict'
import {dev,preview} from 'astro'
import {chromium} from 'playwright-core'
import {papers,paperLink,paperCatalogue} from '../src/lib/papers.mjs'
import {base} from '../src/lib/course.mjs'
import {afterPaper} from '../src/lib/pathway.mjs'
import {readFile} from 'node:fs/promises'

assert.equal(papers.length,27)
assert.equal(new Set(papers.map(p=>p.ref)).size,27)
assert.equal(new Set(papers.map(p=>p.id)).size,27)
assert.equal(paperCatalogue.length,10)
assert.equal(papers.filter(p=>p.stage==='repeat').length,2)
assert(!paperCatalogue.some(r=>['r4wk','q6zf'].includes(r.id)))
for(const p of papers){
 assert(/^[a-z0-9]{4}$/.test(p.id))
 assert(/^https:\/\/(www\.)?(contest\.comap\.com|comap\.org|immchallenge\.org(\.au)?)\//.test(p.source))
 for(const pair of [p.title,p.scope,p.data,p.check,...p.steps||[],...(p.delivery?[p.delivery]:[])]){
  assert.equal(pair.length,2)
  assert(pair.every(s=>s?.trim().length))
 }
 if(p.stage==='demo')assert(p.sentence&&p.steps?.length>=3)
 if(p.stage==='alternate')assert(!paperCatalogue.some(row=>row.id===p.id))
}
console.log('27 paper records checked. Starting a temporary local preview.')
const server=await (process.env.PAPERS_DEV?dev:preview)({server:{host:'127.0.0.1',port:4491},logLevel:'error'})
let browser
try{
 const origin='http://127.0.0.1:'+(server.address?.port??server.port)
 console.log('Preview at',origin)
 const url=id=>origin+paperLink(id)
 const problems=[]
 browser=await chromium.launch({timeout:15000,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:process.platform==='win32'?{channel:'msedge'}:{})})
 const open=async()=>{
  const p=await browser.newPage({viewport:{width:360,height:780}})
  p.on('pageerror',e=>problems.push(e.message))
  p.on('response',r=>{if(r.status()>=400)problems.push([r.status(),r.url()])})
  p.setDefaultTimeout(9000)
  return p
 }
 const p=await open()
 async function fit(page){
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),page.url()+' overflows')
 }
 async function go(page,id,suffix=''){
  const res=await page.goto(url(id)+suffix)
  assert.equal(res.status(),200,id)
  await page.waitForFunction(()=>!!document.querySelector('#pp-freeze')?.onclick)
  await fit(page)
 }
 const snap=async name=>{if(process.env.ARTIFACTS)await p.screenshot({path:process.env.ARTIFACTS+'/papers-'+name+'.png'})}
 await p.goto(origin+base+'core/papers/')
 await fit(p)
 assert.equal(await p.locator('.pp-station').count(),10)
 for(const item of papers){
  await go(p,item.id)
  if(item.stage==='demo')continue
  assert(!((await p.content()).includes(item.check[0])),item.ref+' early check')
  assert.equal(await p.locator('#pp-hint').isVisible(),false)
  if(item.key==='team'){
   assert(!((await p.content()).includes(item.title[0])),item.ref+' early title')
   assert.equal(await p.locator('#pp-source').isVisible(),false)
   continue
  }
  assert.equal(await p.locator('#pp-source').isVisible(),!item.rows)
  if(item.id==='p8dn')await snap('mobile')
 }
 await go(p,'p8dn')
 await p.click('#pp-freeze')
 assert(await p.textContent('#pp-error'))
 const fields=['brief','methods','trial']
 for(const f of fields)await p.fill('[data-field='+f+']','fixture '+f)
 await p.click('[data-view=class]')
 assert(!await p.isVisible('[data-field=methods]'))
 await p.selectOption('#display-language','en')
 assert(!await p.isVisible('#pp-data [lang=zh-Hant]'))
 await p.reload()
 await p.waitForSelector('.pp-project')
 assert(!await p.isVisible('#pp-hint'))
 await p.click('[data-view=study]')
 assert.equal(await p.inputValue('[data-field=trial]'),'fixture trial')
 await p.click('#pp-freeze')
 await p.waitForSelector('#pp-continue')
 assert.equal(await p.locator('#pp-continue').getAttribute('href'),afterPaper('m2').href)
 assert(!await p.isVisible('#pp-hint-text'))
 await p.click('#pp-hint')
 await p.waitForSelector('#pp-hint-text')
 assert((await p.textContent('#pp-status')).includes('Hint opened'))
 await p.fill('[data-field=revision]','fixture revision')
 const [download]=await Promise.all([p.waitForEvent('download'),p.click('[data-download=json]')])
 const file={name:'test.json',mimeType:'application/json',buffer:await readFile(await download.path())}
 const fresh=await open()
 await go(fresh,'p8dn')
 await fresh.setInputFiles('#pp-import',file)
 await fresh.waitForSelector('#pp-hint-text')
 assert.equal(await fresh.inputValue('[data-field=revision]'),'fixture revision')
 assert(!await fresh.isEditable('[data-field=trial]'))
 await fresh.fill('[data-field=revision]','changed')
 await fresh.setInputFiles('#pp-import',file)
 await fresh.waitForFunction(()=>document.querySelector('#pp-save-state').textContent.includes('blank page'))
 assert.equal(await fresh.inputValue('[data-field=revision]'),'changed')
 await fresh.close()
 await p.reload()
 await p.waitForSelector('#pp-hint-text')
 await p.click('#pp-seen summary')
 await p.click('#pp-seen a[data-seen]')
 await p.waitForSelector('[data-paper=v2tm]')
 assert.equal(await p.inputValue('[data-field=trial]'),'')
 await go(p,'p8dn')
 assert((await p.textContent('#pp-status')).includes('Review attempt'))
 await go(p,'x3jb')
 assert.equal(await p.locator('.pp-rows').count(),1)
 for(const f of fields)await p.fill('[data-field='+f+']','fixture '+f)
 await p.click('#pp-freeze')
 await p.waitForSelector('#pp-source')
 await p.setViewportSize({width:1280,height:800})
 await go(p,'n7q4','?mode=class')
 await snap('class')
 await go(p,'h8w3')
 await p.fill('[name=minutes]','10')
 await p.click('#pp-start button')
 await p.waitForSelector('#pp-source')
 assert((await p.textContent('#pp-source')).includes('2026'))
 const deadline=await p.evaluate(()=>JSON.parse(localStorage.getItem('mc:paper:v1:h8w3')).end)
 const shared=await p.inputValue('#pp-team-link')
 const peer=await open()
 await peer.goto(shared)
 await peer.waitForSelector('#pp-fixed:visible')
 await peer.click('#pp-start button')
 await peer.waitForSelector('#pp-source')
 assert.equal(await peer.evaluate(()=>JSON.parse(localStorage.getItem('mc:paper:v1:h8w3')).end),deadline)
 await peer.goto(shared.replace(String(deadline),String(deadline+60000)))
 await peer.waitForSelector('#pp-conflict:not(:empty)')
 assert.equal(await peer.inputValue('#pp-team-link'),shared)
 await peer.close()
 await p.reload()
 await p.waitForSelector('#pp-source')
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('mc:paper:v1:h8w3')).end),deadline)
 await snap('timed')
 await p.fill('[data-field=english]','final trial')
 p.once('dialog',d=>d.dismiss())
 await p.click('#pp-finish')
 assert(await p.isEditable('[data-field=english]'))
 p.once('dialog',d=>d.accept())
 await p.click('#pp-finish')
 assert((await p.textContent('#pp-clock')).includes('Finished'))
 await p.reload()
 await p.waitForSelector('#pp-source')
 assert(!await p.isEditable('[data-field=english]'))
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('mc:paper:v1:h8w3')).finishCopy.english),'final trial')
 assert.deepEqual(problems,[])
 await go(p,'k2zs')
 assert(!await p.isVisible('#pp-records'))
 assert(!(await p.content()).includes('2,985'))
 await p.fill('[name=minutes]','10')
 await p.click('#pp-start button')
 await p.waitForSelector('#pp-records:visible')
 assert.equal(await p.locator('#pp-records a').count(),5)
 assert.match(await p.innerText('#pp-records'),/2,985/)
 console.log('PASS',browser.version(),'27 briefs, 10 routes, 360/1280 px, modes, language, freeze, review, replace, backup, restore, clock, reference data')
}finally{await browser?.close();await server.stop()}
