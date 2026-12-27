// Smoke test the route contract in a temporary browser with only local fixtures.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { base } from '../src/lib/course.mjs'
import { pathways, pathwayFor } from '../src/lib/pathway.mjs'
import { available,handouts,tasks,byUnit } from '../src/lib/foundation.mjs'
import { catalogue } from '../src/lib/materials.mjs'
import { groups } from '../src/lib/practice.mjs'

assert.equal(groups.length,975)
assert.equal(groups.reduce((n,t)=>n+t.parts.length,0),663)
assert.equal(new Set(groups.map(t=>t.unit)).size,44)
const all=pathways.flatMap(p=>p.ids)
assert.equal(all.length,58)
assert.deepEqual(all.slice().sort(),available.map(u=>u.id).sort())
assert.equal(pathways.filter(p=>p.optional).length,2)
const root=resolve(process.env.CHECK_SITE||'dist')
const source=p=>readFileSync(resolve(root,p),'utf8')
for(const id of all){
 const text=source('core/unit/'+id+'/index.html')
 const c=catalogue.find(t=>t.section==='core'&&t.id===id)
 for(const d of handouts(id)){
  assert(c.resources.some(r=>r.href===d.href&&r.version===d.version),d.file)
  assert(text.includes('data-version="'+d.version+'"'),id+' version of '+d.file)
 }
 for(const t of tasks(byUnit[id]))assert(text.includes('data-task="'+t.id+'"'),t.id)
 assert(text.includes(pathwayFor(id).next.replaceAll('&','&amp;'))||text.includes(pathwayFor(id).next),id+' next')
}
console.log('All 58 lessons, 975 groups, 663 parts, 44 matches, unchanged task IDs, resource versions and onward links')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const errors=[]
try{
 const page=await browser.newPage()
 page.setDefaultTimeout(12000)
 const origin='http://localhost'+base
 await page.route('**/*',async r=>{
  const u=new URL(r.request().url())
  if(!u.href.startsWith(origin))return r.abort()
  const name=decodeURIComponent(u.pathname.slice(base.length))+(u.pathname.endsWith('/')?'index.html':'')
  for(const dir of [root,...(process.env.CHECK_SITE&&process.env.CHECK_SITE!=='dist'?[resolve('public')]:[])]){
   const file=resolve(dir,name)
   if(file.startsWith(dir+sep)&&existsSync(file))return r.fulfill({path:file})
  }
  errors.push('Not found '+u.pathname)
  return r.fulfill({status:404})
 })
 page.on('pageerror',e=>errors.push(page.url()+' '+e.message))
 const go=async s=>{await page.goto(origin+s);await page.waitForFunction(()=>!!document.querySelector('#display-language')?.onchange)}
 const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),page.url()+' horizontal scroll')
 const snap=async name=>{
  if(!process.env.ARTIFACTS)return
  mkdirSync(process.env.ARTIFACTS,{recursive:true})
  await page.screenshot({path:resolve(process.env.ARTIFACTS,name+'.png')})
 }
 for(const width of [1366,960,375,320]){
  await page.setViewportSize({width,height:820})
  await go('')
  assert.match(await page.innerText('#resume'),/Start here/)
  await fit()
  await snap('home-'+width)
  await page.selectOption('#quick-unit','9.2')
  await page.click('#jump button')
  await page.waitForSelector('[data-chapter-next]:visible')
  assert.equal(new URL(page.url()).pathname,base+'core/unit/9.2/')
  await fit()
  await go('core/')
  await page.fill('#unit-filter','9.2')
  await page.check('#open-mode [value=class]')
  await page.click('#unit-9\\.2 a.unit-link')
  await page.waitForSelector('[data-lesson-mode=class]')
  await fit()
  await go('advanced/')
  await fit()
  await page.selectOption('#display-language','en')
  await fit()
  await go('core/')
  assert.equal(await page.inputValue('#display-language'),'en')
  await fit()
  await page.selectOption('#display-language','both')
  await fit()
  await snap('directory-'+width)
 }
 await go('')
 await page.click('#resume')
 await page.waitForSelector('[data-course-next]:visible')
 assert.match(await page.getAttribute('[data-course-next]','href'),/1\.2\//)
 await go('core/unit/1.1/')
 assert.match(await page.getAttribute('[data-chapter-next]','href'),/1\.2\//)
 await go('core/start/#trail')
 await page.click('#step-1 .jr-go')
 await page.waitForSelector('[data-track=first]')
 await page.fill('[data-task="1.1-1-now"] [data-attempt=initial]','capacity 24')
 await page.click('a.log-step')
 await page.waitForSelector('#step-1 textarea:visible')
 await page.fill('#step-1 textarea','Three benches, 24')
 await page.click('#step-1 .jr-go')
 await page.click('.adjacent [data-first-only]')
 await page.waitForSelector('#first-progress:visible')
 await page.click('#first-progress .btn')
 await page.waitForSelector('[data-track=first]')
 await page.click('.adjacent [data-first-only]')
 await page.waitForSelector('[data-task="15.1-capstone"]:visible')
 assert.equal(await page.locator('[data-task]:visible').count(),1)
 assert.match(await page.innerText('[data-task="15.1-capstone"]'),/all twelve|twelve ticket/i)
 await page.click('.adjacent [data-first-only]')
 await page.click('#first-writing .btn')
 await page.click('#trail-finish .btn')
 await page.waitForSelector('#step-6 textarea:visible')
 console.log('Widths, course or chapter 1.1 and all six stops through C01 passed')
 await go('core/unit/9.2/?track=course&mode=study')
 const initial='[data-task="9.2-capstone"] [data-attempt=initial]'
 await page.click('[data-step="task-9.2-capstone"]')
 await page.fill(initial,'compare all corners')
 const saved=await page.evaluate(()=>localStorage.getItem('mc:resume:v2'))
 assert.match(saved,/#task-9.2-capstone/)
 await page.click('[data-lesson-view=class]')
 assert.equal(await page.locator('textarea:visible').count(),0)
 await page.click('[data-lesson-view=study]')
 await page.click('[data-review-unit="4.4"]')
 await page.click('#return')
 await page.waitForFunction(()=>location.hash==='#task-9.2-capstone')
 // The fragment is present before the lesson has restored its journal and selected the saved track.
 await page.waitForSelector('.lesson[data-track="course"][data-lesson-mode="study"]')
 assert.equal(await page.inputValue(initial),'compare all corners')
 await page.click('main a[href$="/optimization/3.9/"]')
 await page.click('#course-back')
 await page.waitForSelector(initial+':visible')
 assert.match(page.url(),/9\.2\/.*#task-9.2-capstone/)
 assert.equal(await page.inputValue(initial),'compare all corners')
 await go('core/unit/9.4/')
 await go('')
 await page.click('#resume')
 await page.waitForSelector(initial)
 assert.match(page.url(),/9\.2\/.*#task-9.2-capstone/)
 assert.equal(await page.inputValue(initial),'compare all corners')
 await go('core/unit/7.2/?track=course')
 await page.click('main a[href*="/7.5/"][href$="#concept-2"]')
 await page.waitForSelector('details#concept-2[open]')
 await go('library/?subject=core&q=9.2&use=notebook#catalogue')
 const doc=handouts('9.2').find(x=>x.file==='workshop.ipynb')
 await page.waitForSelector('#mat-results [data-version="'+doc.version+'"]')
 await page.click('#mat-controls [type=reset]')
 await page.fill('#mat-q','G5-1.1-P-01-a')
 await page.click('#mat-results a[href$="#G5-1.1-P-01-a"]')
 await page.waitForSelector('[id="G5-1.1-P-01-a"]')
 await go('library/?use=papers#catalogue')
 await page.waitForSelector('#mat-results article')
 assert.equal(await page.locator('#mat-results article').count(),6)
 const blind='core/papers/p8dn/'
 const noHint=async()=>{
  await page.waitForSelector('#pp-scope')
  for(const mode of ['class','study']){
   await page.click('[data-view="'+mode+'"]')
   await page.selectOption('#display-language',mode==='class'?'zh':'en')
   await page.reload()
   await page.waitForSelector('#pp-scope')
   assert.equal(await page.isVisible('#pp-hint'),false)
   assert(!/最優化|optimisation|optimization|資源分配|sprinkler systems for irrigation.*(method|hint)/i.test(await page.innerText('main')))
   assert.equal(new URL(page.url()).pathname,base+blind)
  }
 }
 await go('library/?subject=papers&q=p8dn#catalogue')
 await page.click('#mat-results a[href$="/p8dn/"]')
 await noHint()
 await go('core/unit/9.2/?track=course')
 await page.click('main a[href$="/papers/independent/"]')
 await page.click('main a[href$="/p8dn/"]')
 await noHint()
 await go(blind+'?mode=class')
 await noHint()
 console.log('Blind entry from library, lesson and shared link survives both modes, languages and refresh')
 assert.deepEqual(errors,[])
 console.log('PASS',browser.version(),'detours, privacy, resume, delayed sampling, add-on notebook, subpart and paper routing')
}finally{await browser.close()}
