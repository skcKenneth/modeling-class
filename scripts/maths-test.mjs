// Local, disposable browser profiles. Run on a fresh build.
import assert from 'node:assert/strict'
import {readFileSync,existsSync,mkdirSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {loadPyodide} from 'pyodide'
import {map,rows,sections,repair,maths} from '../src/lib/bridge/map.mjs'
import retest from '../src/lib/bridge/retest.mjs'
import {getLesson} from '../src/lib/bridge/content.mjs'
import {base,fmt} from '../src/lib/course.mjs'
import {byUnit} from '../src/lib/foundation.mjs'
const dir=resolve(process.env.CHECK_SITE||'dist')
const read=path=>readFileSync(resolve(dir,path),'utf8')
assert.equal(rows.length,80)
assert.equal(Object.keys(map).length,80)
assert.equal(Object.keys(retest).length,14)
const py=await loadPyodide()
let lines=[]
py.setStdout({batched:s=>lines.push(s)})
for(const [id] of rows){
 const data=getLesson(id)
 for(const pair of Object.values(data).filter(Array.isArray))pair.forEach(s=>fmt(s))
 for(const pre of map[id].pre)assert(map[pre]?.index<map[id].index,id+' requires '+pre)
 const html=read(maths(id)+'index.html')
 assert(html.includes('data-lesson="'+id+'"'))
 const book=JSON.parse(read('core/maths/'+id+'.ipynb'))
 assert.deepEqual(book.cells.filter(c=>c.cell_type==='code').slice(1,3).map(c=>c.source.join('')),[data.code,data.code])
 assert(!JSON.stringify(book).includes(data.answer[0]))
 const env=py.toPy({__name__:'__main__'})
 lines=[]
 try{const r=await py.runPythonAsync(data.code,{globals:env});r?.destroy?.();assert(lines.length,id+' needs printed evidence')}
 finally{env.destroy()}
}
for(const [key,item] of Object.entries(retest)){
 assert(sections.find(s=>s.id===key)?.lessons.some(l=>l.id===item.review))
 for(const field of ['q','a'])assert.equal(item[field].split('|').length,2)
}
for(const [id,s] of Object.entries(repair)){
 assert(byUnit[id])
 for(const key of s.split(' '))assert(read('core/unit/'+id+'/index.html').includes(base+maths(key)))
}
console.log('80 lessons, 80 notebooks, 80 Pyodide runs, 14 retests, '+Object.keys(repair).length+' original lessons with repair paths')
const types={html:'text/html;charset=utf-8',js:'text/javascript',mjs:'text/javascript',css:'text/css',wasm:'application/wasm',svg:'image/svg+xml',woff2:'font/woff2',json:'application/json'}
const site='http://localhost'+base
async function serve(route){
 const u=new URL(route.request().url())
 const path=decodeURIComponent(u.pathname)
 const rel=path.slice(base.length)+(path.endsWith('/')?'index.html':'')
 const roots=process.env.CHECK_SITE?[dir,resolve('public')]:[dir]
 const file=roots.map(root=>resolve(root,rel)).find((f,i)=>f.startsWith(roots[i]+sep)&&existsSync(f))
 if(u.origin!=='http://localhost'||!path.startsWith(base)||!file){
  return route.fulfill({status:404})
 }
 return route.fulfill({path:file,contentType:types[file.split('.').at(-1)]||'application/octet-stream'})
}
let browser
const errors=[]
const out=process.env.MATHS_SHOTS
if(out)mkdirSync(out,{recursive:true})
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 const page=await browser.newPage({viewport:{width:1280,height:900}})
 await page.route('**/*',serve)
 page.setDefaultTimeout(12000)
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
 const loc=selector=>page.locator(selector)
 async function shot(name){if(out)await page.screenshot({path:resolve(out,name+'.png')})}
 async function open(path){
  await page.goto(site+path)
  if(path.startsWith('core/maths/'))await page.waitForSelector('[data-maths][data-view]')
 }
 async function fits(){
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  assert(overflow<=1,page.url()+' overflow '+overflow)
 }
 await open('core/unit/3.3/?track=course')
 await page.click('a[data-course-next]:visible')
 await page.waitForSelector('#math-next')
 await fits()
 await shot('index')
 await page.click('a[href="#diagnose"]')
 const checks=[30,11,-2,8,3,8,5,20,4,0]
 assert.equal(await loc('[data-quick]').count(),10)
 for(const [i,value] of checks.entries()){
  const box=loc('[data-quick]').nth(i)
  await box.locator('input').fill('999')
  await box.locator('button').click()
  assert(await box.locator('[data-again]').isVisible())
  await box.locator('input').fill(String(value))
  await box.locator('button').click()
  assert(await box.locator('[data-good]').isVisible())
 }
 await page.fill('#quick-b06','2')
 await page.click('[data-quick=b06] button')
 await page.click('[data-quick=b06] a')
 await page.click('.mathbar [data-back]')
 await page.waitForSelector('#quick-b06:visible')
 await page.click('#diagnose summary')
 await loc('#math-filter').fill('C04')
 assert.equal(await loc('[data-item]:visible').count(),1)
 await page.click('#c04')
 await page.waitForSelector('#apply')
 await page.fill('[data-draft=first]','private answer')
 await page.fill('[data-draft=revision]','second draft')
 await page.fill('#math-code','print(7*8)')
 await page.click('#math-run')
 await page.waitForFunction(()=>document.querySelector('#math-result')?.textContent.trim()==='56',null,{timeout:60000})
 await page.click('[data-view="class"]:is(button)')
 assert.equal(await loc('[data-draft=first]').isVisible(),false)
 assert(!((await loc('#math-code').inputValue()).includes('7*8')))
 await page.click('#derive summary >> nth=0')
 await page.locator('#derive input[type=range]').first().press('ArrowRight')
 await fits()
 await page.locator('#derive').scrollIntoViewIfNeeded()
 await shot('class')
 await page.click('button[data-view=study]')
 assert.equal(await loc('#math-code').inputValue(),'print(7*8)')
 await page.reload()
 await page.waitForSelector('[data-maths][data-view]')
 assert.equal(await loc('[data-draft=first]').inputValue(),'private answer')
 assert.equal(await loc('[data-draft=revision]').inputValue(),'second draft')
 await page.click('.jump')
 await page.click('.prelinks a[data-detour] >> nth=0')
 await page.waitForSelector('[data-back]:visible')
 await page.click('.mathbar [data-back]')
 await page.waitForURL('**/c04/**#apply')
 await open('')
 assert((await loc('#resume').getAttribute('href')).includes('c04/'))
 await open('core/unit/7.5/?track=course&mode=study#concept-1')
 await page.click('#maths-review summary')
 await page.click('#maths-review a[href*="c15/"]')
 await page.click('.mathbar [data-back]')
 await page.waitForURL('**/7.5/**#concept-1')
 await open('core/maths/d05/')
 await page.click('#retest summary >> nth=0')
 await page.fill('[data-draft=recall]','I checked overlap.')
 await page.click('#retest summary >> nth=1')
 await page.click('#retest a')
 await page.click('.mathbar [data-back]')
 await page.waitForSelector('[data-draft=recall]:visible')
 assert.equal(await loc('[data-draft=recall]').inputValue(),'I checked overlap.')
 await page.click('button[data-view=class]')
 assert.equal(await loc('[data-draft=recall]').isVisible(),false)
 await page.click('button[data-view=study]')
 assert.equal(await loc('[data-draft=recall]').isVisible(),true)
 assert.equal(new URL(page.url()).hash,'#retest')
 assert.equal(await loc('[data-draft=recall]').inputValue(),'I checked overlap.')
 await open('core/maths/d01/')
 await page.click('button[data-view=class]')
 await page.click('button[data-view=study]')
 for (const box of await loc('[data-check]').all())await box.check()
 assert((await loc('#advance').getAttribute('href')).includes('d02'))
 await open('core/maths/')
 assert((await loc('#math-next').getAttribute('href')).includes('d02'))
 await page.setViewportSize({width:375,height:812})
 await shot('mobile-start')
 await fits()
 for(const lang of ['zh','en','both']){
  await page.selectOption('#display-language',lang)
  await fits()
  await open('core/maths/c15/')
  await page.click('#derive summary >> nth=0')
  await page.locator('#derive details').first().scrollIntoViewIfNeeded()
  await fits()
  await shot('trapezoid-'+lang)
 }
 for(const [id] of rows){
  await open(maths(id))
  await page.evaluate(()=>document.querySelectorAll('[data-reveal]').forEach(d=>d.open=true))
  await fits()
  if(['c04','c15','l06','d13','p12'].includes(id)){
   const out=loc('output[id^="mf-values"]')
   const initial=await out.textContent()
   await page.locator('#derive input[type=range]').first().press('ArrowRight')
   assert.notEqual(await out.textContent(),initial)
  }
 }
 await page.setViewportSize({width:768,height:900})
 await open('core/maths/l15/')
 await page.click('#solution summary')
 await fits()
 await page.click('button[data-view=class]')
 assert(!await loc('#solution').evaluate(el=>el.open))
 await fits()
 await open('core/maths/p21/?mode=class')
 assert((await loc('#advance').getAttribute('href')).includes('6.1'))
 assert.deepEqual(errors,[])
 console.log('Browser passed. All 80 mobile pages, five figures, 3 languages, desk/tablet/phone, course and nested returns, private notes, mode changes, Python, progress and resume.')
}finally{
 await browser?.close()
}
