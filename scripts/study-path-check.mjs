// Student routes. WRITING_DIST points to a built site. Set PUBLIC_URL to test Pages.
import assert from 'node:assert/strict'
import {readFile,stat,mkdir} from 'node:fs/promises'
import {resolve,sep} from 'node:path'
import {PDFDocument} from 'pdf-lib'
import {chromium} from 'playwright-core'
import {pathBooks,pocket,totalSheets,variants} from '../src/data/study-path.mjs'
import {base} from '../src/lib/course.mjs'
const root=resolve(process.env.WRITING_DIST||'dist')
const live=process.env.PUBLIC_URL
if(live)assert.equal(live,'https://skckenneth.github.io'+base)
const url=live||'http://localhost'+base
const images=process.env.ARTIFACTS
const downloads=[...pathBooks.map(b=>[b.extract,b.pick.length]),[pocket,totalSheets],...variants.flatMap(([id])=>['','-first','-review'].map(s=>['transfer/path/'+id+s+'.pdf',s?1:2])),['transfer/path/exit.pdf',1]]
for(const [file,n] of downloads){
 const bytes=await readFile(resolve(root,file))
 const doc=await PDFDocument.load(bytes)
 assert.equal(doc.getPageCount(),n,file)
}
console.log(downloads.length,'workbooks and pages verified')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const errors=[]
try{
 for(const width of [1280,375,320]){
  const p=await browser.newPage({viewport:{width,height:880}})
  p.setDefaultTimeout(live?45000:12000)
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status())})
  if(!live)await p.route('**/*',async route=>{
   const u=new URL(route.request().url())
   if(u.origin!=='http://localhost'||!u.pathname.startsWith(base))return route.abort()
   const file=resolve(root,decodeURIComponent(u.pathname.slice(base.length))+(u.pathname.endsWith('/')?'index.html':''))
   if(!file.startsWith(root+sep))return route.abort()
   try{
    if(!(await stat(file)).isFile())throw Error(file)
    await route.fulfill({path:file})
   }catch{await route.fulfill({status:404})}
  })
  const snap=async id=>{
   await p.evaluate(()=>document.fonts.ready)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow '+width+' '+id)
   if(images&&width!==320){
    await mkdir(images,{recursive:true})
    await p.locator(id).screenshot({path:resolve(images,id.slice(1)+'-'+width+'.png')})
   }
  }
  const go=async s=>p.goto(url+s,{waitUntil:'domcontentloaded'})
  await go('')
  await p.keyboard.press('Tab')
  assert(await p.locator('.skip-main:focus').count())
  await p.click('.waypoints a[href$="/core/start/#trail"]')
  await p.waitForSelector('#path [aria-current]')
  assert.doesNotMatch(await p.title(),/初三|中三|grade 9|form 3/i)
  await snap('#path')
  for(const item of pathBooks){
   await p.locator('[data-pick="'+item.key+'"]').click()
   const selected=p.locator('#path [data-guide]:visible')
   assert.equal(await selected.getAttribute('data-guide'),item.key)
   assert.equal(await selected.locator('.btn').getAttribute('href'),base+item.open[0])
  }
  await p.reload()
  await p.waitForSelector('[data-pick="contest"][aria-current]')
  await p.click('[data-pick="start"]')
  await p.click('#pick-start a[href$="#share"]')
  await p.click('#share[open] a[href$="#checkpoint"]')
  await p.click('#sp-begin')
  assert(!await p.isVisible('#sp-retry'))
  await p.fill('[data-jr="print-plan"]','Synthetic original decision')
  await p.click('#sp-begin')
  for(const [k,v] of [['a','９０'],['b','80%'],['new','80']])await p.fill('[data-jr="print-'+k+'"]',v)
  await p.click('#sp-verify')
  assert.match(await p.innerText('#sp-result'),/48/)
  await p.fill('[data-jr="print-new"]','96')
  assert.equal(await p.innerText('#sp-result'),'')
  await p.click('#sp-verify')
  assert.match(await p.innerText('#sp-result'),/rates match/)
  await p.fill('[data-jr="print-revision"]','A rate measures fulfilment, not speed.')
  await snap('#checkpoint')
  await p.reload()
  await p.waitForSelector('#sp-retry:visible')
  assert.equal(await p.inputValue('[data-jr="print-plan"]'),'Synthetic original decision')
  assert(!await p.locator('[data-jr="print-plan"]').isEditable())
  const [d]=await Promise.all([p.waitForEvent('download'),p.click('#sp-retry [data-log]')])
  const notes=await readFile(await d.path(),'utf8')
  assert.match(notes,/Synthetic original decision/)
  assert.match(notes,/A rate measures fulfilment/)
  await p.click('#sp-unlock')
  assert(await p.locator('[data-jr="print-plan"]').isEditable())
  await p.click('#sp-begin')
  assert.equal(await p.inputValue('[data-jr="print-revision"]'),'A rate measures fulfilment, not speed.')
  await p.click('#sp-retry a[href*="evidence=pair"]')
  await p.waitForSelector('#evidence[open] #ev-left:visible')
  assert(!await p.isVisible('#ev-total'))
  await p.click('#ev-check')
  assert.match(await p.innerText('#ev-count'),/measure/)
  await p.fill('#ev-metric','Simulated printer data on the same measure')
  await p.fill('#ev-left','A 36/40')
  await p.fill('#ev-right','B 48/60')
  await p.fill('#ev-draft','B produced more.')
  await p.click('#ev-lock')
  await p.selectOption('#ev-mode','self')
  await p.fill('#ev-question','Does the rate agree?')
  await p.fill('#ev-revision','A filled a higher share of its orders.')
  await p.fill('#ev-reason','Different denominators')
  await snap('#evidence')
  assert.doesNotMatch(await p.innerText('#evidence'),/初三|中三|grade 9|form 3/i)
  const [file]=await Promise.all([p.waitForEvent('download'),p.click('#ev-export')])
  const review=await readFile(await file.path(),'utf8')
  for(const v of ['A 36/40','B 48/60','B produced more','Self-check only','Different denominators'])assert(review.includes(v))
  assert(!review.includes('Total / met target'))
  await go('core/calendar/#code')
  await p.waitForSelector('#code[open]')
  await p.click('#cal-step-cell')
  await p.selectOption('#cal-step-last','7')
  await p.fill('#cal-step-guess','12')
  await p.click('#cal-guess button')
  assert.match(await p.innerText('#cal-step-result'),/A match/)
  assert.match(await p.textContent('#cal-python'),/\n    for/)
  await snap('#code')
  await go('library/#packs')
  await snap('#packs')
  await snap('#stargazing')
  for(const [id] of variants){
   const row=p.locator('.sp-versions>div').filter({has:p.locator('a[href$="/'+id+'-first.pdf"]')})
   assert(await row.locator('a').first().isVisible())
   const review=row.locator('a[href$="/'+id+'-review.pdf"]')
   assert(!await review.isVisible())
   await row.locator('summary').click()
   assert(await review.isVisible())
  }
  await p.click('a[href$="core/start/#pick-team"]')
  await p.waitForSelector('[data-guide="team"]:visible')
  assert(await p.isVisible('#pick-team .btn'))
  await p.close()
  console.log(width,'path, percentages, revision, program trace, downloads and return route passed')
 }
 if(live)for(const [path] of downloads){
  const response=await browser.newPage()
  const r=await response.request.get(url+path)
  assert(r.ok()&&(await r.body()).equals(await readFile(resolve(root,path))),path)
  await response.close()
 }
 assert.deepEqual(errors,[])
 console.log('Passed',url)
}finally{await browser.close()}
