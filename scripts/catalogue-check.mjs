import {catalogue,sectionCounts} from '../src/lib/materials.mjs'
import {base} from '../src/lib/course.mjs'
import {chromium} from 'playwright-core'
import {existsSync,readFileSync,mkdirSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
const root=resolve(process.env.WRITING_DIST||'dist')
const live=process.env.PUBLIC_URL
if(live)assert.equal(live,'https://skckenneth.github.io'+base)
const home=live||'http://localhost'+base
const path=u=>resolve(root,decodeURIComponent(u.pathname.slice(base.length))+(u.pathname.endsWith('/')?'index.html':''))
const links=new Set()
const index=JSON.parse(readFileSync(resolve(root,'library/catalogue.json')))
assert.deepEqual(index,catalogue)
const keys=new Set()
for(const row of index){
 const k=row.section+'/'+row.id
 assert(!keys.has(k),k)
 keys.add(k)
 for(const href of [row.href,...row.extra.map(t=>t[1])])links.add(href)
 if(row.note)for(const name of ['zh-class','en-class','zh-study','en-study'])links.add(base+'notes-files/'+name+'/'+row.note+'.pdf')
}
for(const href of links){
 const u=new URL(href,home)
 assert(u.pathname.startsWith(base)&&existsSync(path(u)),href)
 if(u.hash&&!u.hash.startsWith('#page='))assert(readFileSync(path(u),'utf8').includes('id="'+u.hash.slice(1)+'"'),href)
}
console.log(index.length,'search entries and',links.size,'distinct destinations checked')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const errors=[]
try{
 for(const width of [1280,375,320]){
  const p=await browser.newPage({viewport:{width,height:850}})
  p.setDefaultTimeout(live?45000:15000)
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status())})
  if(!live)await p.route('**/*',async r=>{
   const u=new URL(r.request().url())
   if(u.origin!=='http://localhost'||!u.pathname.startsWith(base)||!path(u).startsWith(root+sep))return r.abort()
   if(!existsSync(path(u)))return r.fulfill({status:404})
   return r.fulfill({path:path(u)})
  })
  const go=s=>p.goto(home+s,{waitUntil:'domcontentloaded'})
  const check=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width+' '+p.url())
  await go('library/#catalogue')
  await p.waitForSelector('#mat-results article')
  for(const [k,n] of Object.entries(sectionCounts)){
   await p.selectOption('#mat-area',k)
   assert((await p.innerText('#mat-count')).includes('/ '+n+' '),k)
   await check()
  }
  await p.click('#mat-controls [type=reset]')
  await p.click('#mat-next')
  assert.match(await p.innerText('#mat-count'),/^7–/)
  await p.click('#mat-prev')
  await p.fill('#mat-q','１.１')
  const rows=p.locator('#mat-results article')
  for(const href of ['core/unit/1.1/','courses/optimization/1.1/'])assert(await p.isVisible('#mat-results a[href="'+base+href+'"]'))
  await p.selectOption('#mat-notes','en-study')
  assert(await p.isVisible('#mat-results a[href$="en-study/opt-1.1.pdf"]'))
  assert(await p.isVisible('#mat-results a[href$="en-study/core-1.1.pdf"]'))
  await check()
  if(process.env.ARTIFACTS&&width!==320){
   mkdirSync(process.env.ARTIFACTS,{recursive:true})
   await p.locator('#catalogue').screenshot({path:resolve(process.env.ARTIFACTS,'find-'+width+'.png')})
  }
  await p.fill('#mat-q','G5-1.1-P-01-a')
  assert((await rows.first().innerText()).includes('G5-1.1-P-01'))
  await p.fill('#mat-q','nothingq9283')
  assert.equal(await rows.count(),0)
  await p.click('#mat-picks [data-group=iq]')
  assert(await p.isVisible('#mat-results a[href$="/p3/"]'))
  await p.click('#mat-controls [type=reset]')
  await p.fill('#mat-q','population-inference')
  assert(await p.isVisible('#mat-results a[href$="comparison.csv"]'))
  await go('library/writing-04/')
  await p.click('[data-switch="lab"]:visible')
  await p.selectOption('#p','2')
  assert.match(await p.inputValue('#code'),/^p = 2/)
  await check()
  await p.selectOption('#p','1')
  assert.match(await p.inputValue('#code'),/^p = 1/)
  for(const [id,lesson,specific] of [['1.2','c02',true],['6.4','c14',true],['9.5','c15',false],['9.5','r14',true]]){
   await go('core/unit/'+id+'/')
   const a=p.locator('a[href*="/writing/'+lesson+'/?case='+id+'"]').first()
   await a.click()
   await p.waitForSelector('#wr-case')
   assert.equal(await p.inputValue('#wr-case'),id)
   assert.equal(await p.isVisible('#wr-frame'),!specific,lesson)
   assert.equal(await p.isVisible('.wr-mapped[data-core="'+id+'"]'),specific,lesson)
   if(specific){
    await p.selectOption('#wr-case',{index:0})
    assert(await p.isVisible('#wr-frame'),lesson)
   }
   await check()
  }
  await p.close()
  console.log(width,'subject filters, duplicate numbers, notes, exercise parts and four writing transitions passed')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
