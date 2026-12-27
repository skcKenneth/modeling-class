// node scripts/legacy-browser.mjs <hub/dist> [course/dist | public]
// Uses the existing Playwright Chromium install, or set CHROMIUM_PATH.
import {chromium} from 'playwright-core'
import {handouts} from '../src/lib/foundation.mjs'
import {createServer} from 'node:http'
import {readFile, readdir, stat} from 'node:fs/promises'
import {resolve, sep, extname} from 'node:path'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
const root = fileURLToPath(new URL('../', import.meta.url))
const hub = resolve('dist')
const course = resolve('dist')
const base = '/modeling-class/'
const manifest = JSON.parse(await readFile(root + 'docs/migration-manifest.json'))
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript',
  '.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png',
  '.woff2':'font/woff2','.pdf':'application/pdf','.wasm':'application/wasm'}
const server = createServer(async (req,res)=>{
  try {
    const path = decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    const inCourse = path.startsWith(base)
    const dir = inCourse ? course : hub
    let file = resolve(dir, inCourse ? path.slice(base.length) : path.slice(1))
    if(file!==dir && !file.startsWith(dir+sep)) throw Error('Invalid path')
    if((await stat(file)).isDirectory()) file=resolve(file,'index.html')
    const data = await readFile(file)
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'})
    res.end(data)
  } catch { res.writeHead(404);res.end() }
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const host = 'http://127.0.0.1:'+server.address().port

const origin=process.env.PUBLIC_URL||host+base
const out=process.env.ARTIFACTS
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}).catch(e=>{server.close();throw e})
try{
const page=await browser.newPage({viewport:{width:1366,height:870}})
page.setDefaultTimeout(12000)
page.on('pageerror',e=>{console.error('Page:',String(e));process.exitCode=1})
page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
// A temporary error document can overflow on mobile. Check HTTP status before
// measuring the lesson, and only retry transient responses on the live site.
const loadPage=async (url,request=()=>page.goto(url))=>{
 for(let attempt=0;;attempt++){
  const r=await request()
  if(r?.ok())return r
  const code=r?.status()
  if(!process.env.PUBLIC_URL||attempt>=3||![429,502,503,504].includes(code))
   assert.fail('HTTP '+code+' for '+url)
  const after=r.headers()['retry-after']
  const wait=Number(after)||Math.ceil((Date.parse(after)-Date.now())/1000)||0
  const seconds=Math.max(3*2**attempt,wait)
  console.warn('HTTP',code,url,'retry in',seconds,'s')
  await new Promise(resolve=>setTimeout(resolve,1000*seconds))
 }
}
const go=u=>loadPage(origin+u)
const getPublicFile=url=>loadPage(url,()=>page.request.get(url))
const snap=async name=>{if(out)await page.screenshot({path:out+'/'+name+'.png'})}
const check=async()=>assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth+1),page.url())
const tab=m=>page.click('[data-mode='+m+']')
await go('')
await snap('home');await check()
await go('core/decisions.html#forecast')
await check()
assert.equal(await page.locator('section.station:visible').getAttribute('data-station'),'2')
await page.locator('.launch:visible').click()
const tree=page.locator('#decisions .choice-tree')
assert.doesNotMatch(await tree.getAttribute('aria-label'),/24, 14/)
await page.locator('#decisions [data-why]').click()
assert.match(await tree.getAttribute('aria-label'),/24, 14.*6, 56/)
assert.match(await page.locator('#decisions [data-story]').innerText(),/3\.2 dollars/)
await page.locator('#note').click()
assert.equal(await page.locator('.station:visible .compare article').count(),1)
assert.equal(await page.locator('[data-view]').count(),5)
console.log('Decision classroom, teaching steps and trial record verified')
await go('core/strategy.html#mix')
await check()
const game=page.locator('#strategy-room')
assert.equal(await game.locator('[data-game][aria-pressed=true]').getAttribute('id'),'mix')
for(const key of ['upper','left']){
 const slider=game.locator('[data-input='+key+']')
 await slider.press('Home')
 await slider.press('ArrowRight')
}
assert.equal(await game.locator('[data-range] b').nth(1).innerText(),'1.59375')
await game.locator('[data-cross]').click()
await game.locator('[data-axis="0"]').click()
await game.locator('[data-cross]').click()
assert.match(await game.locator('[data-gap]').innerText(),/meet at 0.5/)
await game.locator('#saddle').click()
for(let i=0;i<4;i++)await game.locator('[data-once]:visible').click()
assert.match(await game.locator('[data-move]').textContent(),/Back at the start/)
await game.locator('#nature').click()
await game.locator('[data-contract="1"]').click()
await game.locator('[data-floor]').click()
assert.equal(await game.locator('[data-input=stands]').inputValue(),'2')
console.log('Strategy classroom, exact means, response cycle and robust allocation verified')
await go('core/bounds.html')
await check()
await page.emulateMedia({reducedMotion:'reduce'})
await page.click('#seek')
assert.match(await page.innerText('#check'),/Bounds meet at 2\./)
assert.deepEqual(await page.locator('output').allTextContents(),['x = 2/7','y = 1/2'])
await page.click('#swap')
assert.doesNotMatch(await page.innerText('#check'),/Bounds meet/)
await page.click('[data-id="1"]')
await page.click('#seek')
assert.match(await page.innerText('#check'),/loss/)
await page.click('[data-id="3"]')
assert.equal(await page.locator('td.fixed').count(),2)
await page.emulateMedia({reducedMotion:null})
console.log('Payoff lab, independent draws, loss and ties verified')
await go('core/cooperation.html#promise')
await check()
const coop=page.locator('#cooperate')
const scores=()=>coop.locator('[data-show]:visible .co-metrics b').allTextContents()
await coop.locator('[data-rule="2"]').click()
await coop.locator('[data-guess="3"]').click()
for(let i=0;i<3;i++)await coop.locator('[data-next]').click()
assert.match(await coop.locator('[data-show="0"] .co-feedback').innerText(),/Both share/)
await coop.locator('#venue').click()
assert.deepEqual(await scores(),['50%','3.25','3.25'])
await coop.locator('[data-draw="1"]').click()
assert.deepEqual(await scores(),['100%','6','6'])
await coop.locator('#signal').click()
await coop.locator('[data-target]:visible').click()
assert.deepEqual(await scores(),['8','8','64%'])
await coop.locator('#deal').click()
await coop.locator('[data-base="2"]').click()
await coop.locator('[data-target]:visible').click()
assert.deepEqual(await scores(),['1','1','1'])
console.log('Commitment, common tickets, recognition and bargaining verified')
await go('core/dynamics.html#rate')
await check()
const dynamics=page.locator('#dynamics')
const readings=()=>dynamics.locator('.dy-data b').allTextContents()
assert.deepEqual(await readings(),['−1 s','5 m/s','1'])
await dynamics.locator('[data-choice="1"]').click()
await dynamics.locator('[data-focus-dy]').click()
assert.deepEqual(await readings(),['0.5 s','6.5 m/s','0.25'])
for(const [key,expected] of [['brake','9 u'],['field','30.498'],['mix','16.321'],['euler','8'],['flow','100']]){
 await dynamics.locator('#'+key).click()
 assert((await readings()).includes(expected),key)
}
await dynamics.locator('#field').click()
await dynamics.locator('[data-choice="1"]').click()
await dynamics.locator('[data-focus-dy]').click()
assert.deepEqual(await readings(),['0','20','0'])
console.log('Six dynamics demonstrations, two-sided secants, equilibrium and conserved total verified')
await dynamics.locator('[data-collection]').click()
assert.deepEqual(await readings(),['22.5','52.5','30'])
await dynamics.locator('[data-pin-dy]').click()
await dynamics.locator('[data-choice="2"]').click()
assert.deepEqual(await dynamics.locator('.dy-snapshot b').allTextContents(),['22.5','52.5','30'])
assert.deepEqual(await readings(),['7.5','37.5','10'])
for(const [key,expected] of [['lag','4'],['floor','5 min'],['steps','0.3983'],['area','6.75 L'],['branch','4']]){
 await dynamics.locator('#'+key).click()
 assert(await dynamics.locator('.dy-fixed').isHidden())
 assert((await readings()).includes(expected),key)
}
await dynamics.locator('[data-knob=branchTime]').press('End')
assert.equal((await readings()).at(-1),'—')
console.log('Six further models, pinned reference, branching and domain cutoff verified')
await go('core/sketch.html?lab=G5-11.7-P-11')
assert.match(await page.textContent('#chapter'),/G5-11\.7-P-11/)
assert.equal(await page.locator('#lesson option').count(),7)
const inspectZero=()=>page.locator('#scrub').evaluate(slider=>{
 slider.value=Number(slider.max)/2
 slider.dispatchEvent(new Event('input'))
})
await inspectZero()
await page.fill('#value','0')
await page.click('#add')
await page.click('#reveal')
await inspectZero()
assert.deepEqual(await page.locator('#numbers b').allTextContents(),['0','0','—','—'])
await page.click('#pick1')
assert.equal((await page.locator('#numbers b').allTextContents())[2],'0')
await page.click('#compare')
assert.equal(await page.locator('#compare').getAttribute('aria-pressed'),'true')
await page.fill('#notes','Trial 11.7')
const [saveSketch]=await Promise.all([page.waitForEvent('download'),page.click('#backup')])
const savedSketch=await saveSketch.path()
await page.setInputFiles('#file',savedSketch)
await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Drafts kept'))
await go('core/sketch.html')
await page.setInputFiles('#file',savedSketch)
await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Progress restored'))
assert.equal(await page.inputValue('#notes'),'Trial 11.7')
await page.click('#pick0')
assert.deepEqual(await page.locator('#numbers b').allTextContents(),['0','0','—','—'])
console.log('Seven sketch labs, zero crossing, point prediction, overlay, draft protection and restore verified')
await go('core/phase.html?model=axes')
assert.equal(await page.locator('#model option').count(),8)
assert.equal(await page.inputValue('#model'),'4')
assert.match(await page.textContent('#limit'),/endpoint is excluded/)
await page.click('#last')
const phaseValues=()=>page.locator('#readings output').allTextContents()
assert.equal((await phaseValues())[0],'0.99')
await page.click('#pin')
await page.click('#preset')
assert.match(await page.textContent('#keepNote'),/0\.99/)
await page.selectOption('#model','7')
await page.click('#home')
await page.click('#single')
assert.equal((await phaseValues()).at(-1),'1.118')
await page.fill('#notes','Step one')
const [phaseBackup]=await Promise.all([page.waitForEvent('download'),page.click('#save')])
const phaseFile=await phaseBackup.path()
await page.setInputFiles('#upload',phaseFile)
await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('fresh tab'))
await go('core/phase.html')
await page.setInputFiles('#upload',phaseFile)
await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Restored'))
assert.equal(await page.inputValue('#notes'),'Step one')
assert.equal(await page.inputValue('#model'),'7')
await page.selectOption('#model','4')
assert.match(await page.textContent('#keepNote'),/0\.99/)
console.log('Phase lab, excluded endpoint, pinned trajectory, Euler step, notes protection and restore verified')
await go('core/steps.html')
assert.equal(await page.locator('#tabs button').count(),6)
await page.click('#home')
await page.click('#next')
await page.click('#show')
assert.match(await page.textContent('#working'),/0\.875/)
await page.click('#end')
await page.locator('#hbar button').last().click()
assert.equal(await page.inputValue('#scrub'),'96')
await page.click('#back')
await page.locator('#hbar button').first().click()
assert.match(await page.textContent('#status'),/Nearest/)
assert.equal(await page.inputValue('#scrub'),'6')
await page.click('#zoom')
assert.match(await page.textContent('#status'),/outside/)
console.log('Rotating pointer, Euler and Heun steps, time alignment and zoom limits verified')
await go('core/unit/5.4/')
assert.match(await page.locator('[data-optima-links] a').first().getAttribute('href'),/optima\.html\?scene=descent$/)
await go('core/optima.html?scene=descent')
await page.click('#next')
assert.deepEqual(await page.locator('#readings output').allTextContents(),['1','4.5','6.6','7.37'])
await page.selectOption('#scene','jump')
await page.click('#next')
assert.deepEqual(await page.locator('#readings output').allTextContents(),['7','21','6','15'])
await page.click('#q1')
await page.click('#show')
assert.match(await page.locator('#explain').innerText(),/Both attain/)
await go('core/unit/10.5/')
assert.match(await page.locator('[data-scale-links] a').first().getAttribute('href'),/scale\.html\?scene=swing$/)
await go('core/scale.html?scene=swing')
await page.click('#show')
assert.match(await page.locator('#explain').innerText(),/2\.0694/)
await page.selectOption('#scene','balance')
await page.locator('#ys').press('ArrowRight')
await page.locator('#zs').press('ArrowLeft')
assert.deepEqual(await page.locator('#readings output').allTextContents(),['3','1','1','−2'])
await page.selectOption('#scene','pipe')
await page.locator('#xs').fill('2')
assert.deepEqual(await page.locator('#readings output').allTextContents(),['2','1','4'])
await page.selectOption('#scene','channel')
await page.click('#q1')
await page.locator('#fr').press('Enter')
assert.match(await page.locator('#residual').innerText(),/0\.0302%/)
await page.click('#compare summary')
await page.click('#pin')
await page.click('#we')
assert.deepEqual(await page.locator('#differences tr').first().locator('td').allTextContents(),['0.707','1.414','+0.707'])
await page.click('#backToPin')
assert.equal(await page.locator('#xs').inputValue(),'0.707')
await page.click('#unpin')
assert(await page.locator('#delta').isHidden())
console.log('Pinned comparison, return and slider precision verified')
console.log('Pendulum return, dimensional powers and scaled flow verified')
await go('core/unit/10.2/')
assert.match(await page.locator('[data-market-links] a').first().getAttribute('href'),/market\.html\?scene=feedback$/)
assert.match(await page.locator('[data-updates-links] a').first().getAttribute('href'),/updates\.html$/)
await go('core/market.html?scene=batch')
await page.click('#q2')
assert.deepEqual(await page.locator('#readings output').allTextContents(),['8','13','96','91','20','−5'])
await page.selectOption('#scene','levy')
await page.click('#q2')
await page.locator('#scrub').press('End')
assert.deepEqual(await page.locator('#readings output').allTextContents(),['6','7','24','18','4','2'])
await go('core/updates.html')
await page.click('#next')
assert.equal(await page.locator('#scrub').inputValue(),'1')
console.log('Pack decision, fee split and update sequence verified')
await go('core/market.html?scene=flat')
await page.click('#home');await page.click('#next')
assert.equal((await page.locator('#readings output').allTextContents())[1],'0.00000177')
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
await go('core/unit/7.4/')
assert.match(await page.locator('[data-queue-links] a').first().getAttribute('href'),/queue\.html$/)
await go('core/queue.html')
await page.click('#next')
assert.equal(await page.locator('#step').inputValue(),'1')
console.log('Tiny readings and event simulation verified')
await go('core/choice.html?unit=15.1')
await page.click('#example')
assert.match(await page.textContent('#win'),/Tie/)
await page.click('#pin')
await page.locator('#x').press('ArrowLeft')
assert.match(await page.textContent('#win'),/B leads/)
await page.click('#back')
assert.match(await page.textContent('#win'),/Tie/)
await page.click('#two')
await page.locator('#x').fill('60')
assert.match(await page.textContent('#win'),/Tie/)
console.log('Two evidence weights and three turnout scenarios verified')
const garden='courses/optimization/0.8/'
await go(garden)
await tab('present');await page.keyboard.press('ArrowRight');assert.match(await page.textContent('#number'),/^2 /)
await snap('present')
await tab('lab')
await page.click('#run')
const result=async()=>{await page.waitForSelector('#run:enabled',{timeout:100000});return page.textContent('#result')}
assert.match(await result(),/Area \(m\^2\) 24/)
await page.fill('#p','5')
assert.match(await page.textContent('#result'),/Run again/)
await page.click('#run');assert.match(await result(),/Area \(m\^2\) 25/)
await tab('read');assert.match(await page.textContent('#values'),/25 m²/)
await tab('lab')
for(const n of ['0','10']){await page.fill('#p',n);assert(await page.isDisabled('#run'));assert.match(await page.textContent('#values'),/positive/)}
await page.fill('#p','4')
await page.fill('[data-note="1"]','Initial 草稿')
const getFile=async ext=>{
 const waiting=page.waitForEvent('download')
 await page.click('[data-down="'+ext+'"]')
 return (await waiting).path()
}
const notebook=JSON.parse(await readFile(await getFile('ipynb'),'utf8'))
assert.equal(notebook.cells[1].outputs.length,0)
assert.equal(notebook.cells[1].source.join(''),await page.inputValue('#code'))
if(out)await (await import('node:fs/promises')).writeFile(out+'/trial.ipynb',JSON.stringify(notebook))
const backup=await getFile('json')
await page.fill('[data-note="1"]','replace')
page.once('dialog',d=>d.accept())
await page.setInputFiles('#upload',backup)
await page.waitForFunction(()=>document.querySelector('[data-note="1"]').value==='Initial 草稿')
await page.reload()
assert.equal(await page.inputValue('[data-note="1"]'),'Initial 草稿')
await page.route('**/engine/pyodide.mjs',r=>r.abort())
await page.click('#run');assert.match(await result(),/Retry/)
await getFile('py')
await page.unroute('**/engine/pyodide.mjs')
await page.click('#run');assert.match(await result(),/Area \(m\^2\) 24/)
await snap('lab')
await go('courses/optimization/1.4/')
await page.click('.see a[href*="0.2/"]')
await page.click('#return');await page.waitForURL('**/1.4/#example')
await go('courses/optimization/3.4/#lab');await page.fill('#p','2')
assert.match(await page.textContent('#values'),/Tied/)
await page.setViewportSize({width:375,height:812})
for(const path of ['',garden,'courses/optimization/','courses/optimization/2.3/','core/','library/']){
 await go(path);await check()
 if(path===garden){await snap('mobile');for(const m of ['present','lab','read']){await tab(m);await check()}}
}
if(process.env.FULL){
 for(const p of ['core/core-03/','library/writing-02/','library/supplementary-06/','courses/optimization/14.review/','courses/optimization/C.4/']){
  await go(p);await check();await tab('lab');await check()
  if(p.includes('writing')){await page.selectOption('#claim','b');assert.match(await page.textContent('#feedback'),/25%/)}
  if(p.includes('supplementary')){await page.selectOption('#sides','4');assert.match(await page.inputValue('#code'),/sides = 4/)}
  await page.click('#run');assert.match(await result(),/Current output/)
 }
}
if(process.env.FULL){
 await page.setViewportSize({width:1366,height:850})
 await go('core/');await snap('foundation-index');await check()
 assert.equal(await page.locator('#archive + .listing > a').count(),8)
 const [main]=await Promise.all([page.waitForEvent('download'),page.locator('#download-main').click()])
 assert((await readFile(await main.path())).equals(await readFile(root+'public/foundation/foundation-notebooks.zip')))
 await page.locator('#archive details summary').click()
 const bundle=page.locator('#download-notebooks')
 const [download]=await Promise.all([page.waitForEvent('download'),bundle.click()])
 const bytes=await readFile(await download.path())
 assert(bytes.equals(await readFile(root+'public/foundation/modeling-notebooks.zip')))
 await go('core/unit/1.3/')
 const [arrivals]=await Promise.all([page.waitForEvent('download'),page.locator('[data-arrivals-links] a[download]').click()])
 assert((await readFile(await arrivals.path())).equals(await readFile(root+'public/core/arrivals.html')))
 assert.equal(await page.locator('a[data-classroom=arrivals]').first().evaluate(a=>a.href),origin+'core/arrivals.html')
 await go('core/arrivals.html')
 await page.click('#early')
 assert.equal(await page.textContent('#remaining'),'0')
 await page.click('#pin')
 await page.click('#late')
 assert.equal(await page.textContent('#remaining'),'8')
 await page.click('#back')
 assert.equal(await page.textContent('#remaining'),'0')
 await page.click('#example')
 assert.equal(await page.textContent('#remaining'),'2')
 console.log('Library queue, alternative arrival times, pin and chapter bundle verified')
 await go('core/')
 await page.locator('#archive a[href="#foundations"]').click()
 assert.equal(new URL(page.url()).hash,'#foundations')
 await page.fill('#unit-filter','姜不存在xyz')
 assert.equal(await page.locator('.unit-row:visible').count(),0)
 await page.fill('#unit-filter','')
 assert.equal(await page.locator('.unit-row:visible').count(),58)
 await go('core/books/')
 assert.equal(await page.locator('.ref-row:visible').count(),158)
 await page.selectOption('#book','J');assert.equal(await page.locator('.ref-row:visible').count(),85)
 await page.selectOption('#book','G');await page.fill('#ref-filter','G 2.1')
 await page.locator('.ref-row:visible').first().click()
 await page.waitForURL('**/core/unit/1.2/')
 await go('core/unit/1.1/');await check();await snap('foundation-read')
 const downloads=page.locator('.lesson-docs [download]')
 assert.equal(await downloads.count(),handouts('1.1').length)
 for(const link of await downloads.all()){
   const [saved]=await Promise.all([page.waitForEvent('download'),link.click()])
   const name=saved.suggestedFilename()
   assert.equal(name,await link.getAttribute('download'))
   const contents=await readFile(await saved.path())
   if(name.endsWith('.ipynb')){
     const book=JSON.parse(contents)
     assert(book.cells.some(c=>c.id==='chart'))
     assert.equal(book.metadata.modeling.unit,'1.1')
   }else assert(contents.toString('ascii',0,5).startsWith(name.endsWith('.zip')?'PK':'%PDF-'),name)
 }
 const now='[data-task="1.1-1-now"]',initial=now+' [data-attempt=initial]'
 await page.fill(initial,'初稿 A');await page.click(now+' .task-hint summary')
 await page.click(now+' .task-lab')
 assert.equal(await page.inputValue('#task-selector'),'1.1-1-now')
 assert.equal(await page.inputValue('#lab-task [data-attempt=initial]'),'初稿 A')
 await page.fill('#code','print("independent")')
 await page.click('#run');assert.match(await result(),/independent/)
 await page.selectOption('#task-selector','1.1-1-later')
 assert.doesNotMatch(await page.inputValue('#code'),/independent/)
 await page.fill('#lab-task [data-attempt=initial]','Second')
 await page.fill('#code','print("later")')
 await page.reload()
 assert.equal(await page.inputValue('#task-selector'),'1.1-1-later')
 assert.equal(await page.inputValue('#code'),'print("later")')
 const file=await getFile('json'),draft=JSON.parse(await readFile(file,'utf8'))
 assert.equal(draft.work.tasks['1.1-1-now'].usedHint,true)
 await page.fill('#lab-task [data-attempt=initial]','editing')
 page.once('dialog',d=>d.accept())
 await page.setInputFiles('#upload',file)
 await page.waitForFunction(()=>document.querySelector('#lab-task [data-attempt=initial]')?.value==='Second')
 await page.selectOption('#task-selector','1.1-1-now')
 assert.equal(await page.inputValue('#code'),'print("independent")')
 await tab('present');await page.keyboard.press('ArrowRight')
 assert.match(await page.textContent('#number'),/^2 /)
 assert.equal(await page.locator('textarea:visible').count(),0)
 await snap('foundation-present');await tab('read');assert.equal(await page.inputValue(initial),'初稿 A')
 await go('core/');await page.click('#last-core');await page.waitForURL(u=>u.pathname.endsWith('/core/unit/1.1/'))
 await go('core/unit/2.3/#lab');await page.click('#run');assert.match(await result(),/Current output/)
 assert(await page.isVisible('#chart'));await snap('foundation-lab')
 for(const width of [768,375]){
  await page.setViewportSize({width,height:850})
  for(const path of ['core/','core/books/','core/unit/1.2/','core/unit/2.3/']){
   await go(path);await check()
   if(path==='core/'&&width===375)await snap('foundation-mobile')
   if(path.includes('/unit/')){
    for(const m of ['present','lab','read']){await tab(m);await check()}
   }
  }
 }
 const release=await (await getPublicFile(origin+'release.json')).json()
 const units=release.lessons.filter(x=>x.id.startsWith('foundation-'))
 assert(units.length>0)
 const labs=new Map()
 for(const name of await readdir(root+'public/foundation/practice')){
  if(!name.endsWith('.ipynb'))continue
  const nb=JSON.parse(await readFile(root+'public/foundation/practice/'+name,'utf8'))
  const {exercise,unit}=nb.metadata.modeling
  assert.equal(name,exercise+'.ipynb')
  assert(units.some(u=>u.id==='foundation-'+unit),unit)
  labs.set(exercise,unit)
 }
 for(const u of units){
  const id=u.id.slice('foundation-'.length)
  assert(u.path.startsWith(base))
  await go(u.path.slice(base.length))
  const docs=page.locator('.lesson-docs [download]')
  const expectedFiles=handouts(id)
  assert.equal(await docs.count(),expectedFiles.length,id)
  const extra=await page.locator('#lab .practice-lab').evaluateAll(cards=>cards.map(c=>
    [...c.querySelectorAll('a')].map(a=>a.href)))
  assert.deepEqual(extra.sort(),[...labs].filter(([,unit])=>unit===id).map(([key])=>
    [origin+'core/practice/'+key+'/',origin+'foundation/practice/'+key+'.ipynb']).sort(),id)
  const files=await docs.evaluateAll(links=>links.map(a=>[a.download,a.href]))
  assert(files.some(([name])=>name==='guided-'+id+'.ipynb'),id)
  for(const {file,href} of expectedFiles)assert(files.some(([filename,url])=>filename===file&&url===origin+href.slice(base.length)),id+' missing '+file)
  for(const width of [375,768,1366]){
   await page.setViewportSize({width,height:850})
   for(const m of ['read','present','lab']){
    await page.locator('[data-mode='+m+']').evaluate(btn=>btn.click())
    await check()
    if(m==='lab')assert(await page.isVisible('#run'),id)
    if(m==='present'){
     assert(await page.isVisible('#number'),id)
     if(['7.1','11.1','11.2'].includes(id)){
      const choices=page.locator('#decisions')
      await page.waitForFunction(()=>typeof document.querySelector('#present [data-decision]')?.onclick==='function')
      await page.locator('#present [data-decision]').click()
      assert(await choices.isVisible())
      assert(await choices.evaluate(d=>d.scrollWidth<=d.clientWidth+1))
      if(id==='7.1'){
       await choices.locator('[data-filter="1"]').click()
       assert.match(await choices.locator('.choice-question').innerText(),/Among rainy days/)
       assert.match(await choices.locator('.choice-result').innerText(),/6 \/ 8 = 75%/)
      }else if(id==='11.1'){
       await choices.locator('[data-cap]').check()
       assert.match(await choices.locator('.choice-result').innerText(),/exceeds the cap/)
      }else{
       for(let k=0;k<4;k++)await choices.locator('[data-next]').click()
       assert.match(await choices.locator('.choice-result').innerText(),/13\.2/)
      }
      await choices.locator('[data-reset]').click()
      await choices.locator('[data-exit]').click()
     }
     if(id==='9.4'){
      await page.waitForFunction(()=>typeof document.querySelector('#present [data-network]')?.onclick==='function')
      await page.locator('#present [data-network]').click()
      const network=page.locator('#dispatch')
      assert(await network.isVisible())
      assert(await network.evaluate(d=>d.scrollWidth<=d.clientWidth+1))
      for(const k of 'BEF')await network.locator('[data-pick="'+k+'"]').click()
      assert.match(await network.locator('[data-calc]').textContent(),/5 min/)
      assert.match(await network.locator('[data-limit]').textContent(),/= 1$/)
      await network.locator('[data-clear]').click()
      await network.locator('[data-close]').click()
     }
     if(width===1366){
      await page.waitForFunction(()=>typeof document.querySelector('#play')?.onclick==='function')
      const result=await page.evaluate(()=>{
       const deck=document.querySelector('#present')
       const input=deck.querySelector('#timeline')
       const frames=new Set()
       for(let step=0;step<4;step++){
        input.value=String(step)
        input.dispatchEvent(new Event('input'))
        const slide=deck.querySelector('article:not([hidden])')
        if(Number(slide.dataset.key)!==step||!slide.querySelector('.equation .katex'))throw Error('Missing visual explanation')
        const svg=deck.querySelector('.scene').innerHTML
        if(!svg||/NaN|Infinity|undefined/.test(svg))throw Error('Invalid diagram geometry')
        frames.add(svg)
       }
       const stages=deck.querySelectorAll('.arc button')
       stages[2].click()
       const start=deck.querySelector('#number').textContent
       const recall=deck.querySelector('#recall')
       recall.click()
       const recalled=deck.querySelector('article:not([hidden])').dataset.key
       recall.click()
       return [frames.size,stages.length,recalled,start===deck.querySelector('#number').textContent]
      })
      assert.deepEqual(result,[4,6,'0',true],id)
     }
    }
    if(m==='read')assert(await docs.first().isVisible(),id)
   }
  }
  if(['7.2','8.4'].includes(id)){
   await page.click('#run');assert.match(await result(),/Current output/)
   await snap('lab-'+id)
  }
 }
 console.log('Verified all three modes and lesson links on',units.length,'units at 375, 768 and 1366 px')
 console.log('Diagram states, bilingual stage controls and return to slide verified on',units.length,'units')
 await go('core/unit/4.1/')
 await page.click('.practice-link')
 await page.waitForURL('**/core/practice/?unit=4.1')
 const group='G5-1.1-P-03'
 await page.fill('#find',group+'-c')
 assert.equal(await page.locator('.item:visible').count(),1)
 await page.locator('.item:visible').click()
 await page.waitForSelector('#bank')
 const part=page.locator('[data-entry="'+group+'-c"]')
 await part.locator('[data-field=first]').fill('起步 step 1')
 await part.locator('.help summary').click()
 await part.locator('.help span').waitFor({state:'visible'})
 await part.locator('.revision summary').click()
 await part.locator('[data-field=revision]').fill('再試 step 2')
 const saving=page.waitForEvent('download')
 await page.click('#export')
 const saved=await (await saving).path()
 const bank=JSON.parse(await readFile(saved,'utf8'))
 assert.equal(bank.entries.filter(r=>r.usedHint).length,1)
 await page.reload()
 assert.equal(await part.locator('[data-field=revision]').inputValue(),'再試 step 2')
 await part.locator('[data-field=first]').fill('Edit')
 await page.setInputFiles('#restore',file)
 await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Invalid'))
 assert.equal(await part.locator('[data-field=first]').inputValue(),'Edit')
 page.once('dialog',d=>d.accept())
 await page.setInputFiles('#restore',saved)
 await page.waitForFunction(()=>document.querySelector('[data-entry$="-c"] textarea').value==='起步 step 1')
 await go('core/books/')
 const sections=await page.locator('a[href*="practice/?q="]').evaluateAll(links=>links.map(a=>a.href))
 assert(sections.some(s=>s.endsWith('G5-1.1-'))&&sections.some(s=>s.endsWith('G5-1.2-')))
 const covered=new Set()
 for(const link of sections){
  const prefix=new URL(link).searchParams.get('q')
  await loadPage(link)
  await page.waitForSelector('.item:visible')
  const got=await page.locator('.item:visible').evaluateAll(links=>links.map(a=>a.href))
  assert(got.length>0&&got.every(u=>u.includes('/practice/'+prefix)),link)
  got.forEach(u=>covered.add(u))
 }
 await go('core/practice/')
 assert.equal(await page.locator('#collection').inputValue(),'main')
 assert.equal(await page.locator('.item:visible').count(),970)
 assert.equal(await page.locator('.item[data-collection=archive]:visible').count(),0)
 for(const [prefix,n] of [['j-',242],['g5-',728]]){
   await page.fill('#find',prefix)
   assert.equal(await page.locator('.item:visible').count(),n)
 }
 await page.fill('#find','')
 await page.selectOption('#collection','archive')
 assert.equal(await page.locator('.item:visible').count(),5)
 await page.reload()
 assert.equal(await page.locator('#collection').inputValue(),'archive')
 await page.click('#reset-filters')
 assert.equal(await page.locator('.item:visible').count(),970)
 await page.fill('#find','g5-3.1-p-05-a')
 assert.deepEqual(await page.locator('.item:visible .meta b').allTextContents(),['G5-3.1-P-05'])
 await page.fill('#find','')
 await page.selectOption('#collection','all')
 const paths=await page.locator('.item:visible').evaluateAll(links=>links.map(a=>a.href))
 assert.equal(paths.length,975)
 const section13=paths.map(p=>new URL(p).pathname.split('/').at(-2)).filter(id=>id.startsWith('G5-1.3-'))
 assert.equal(section13[0],'G5-1.3-P-01')
 assert.equal(section13.at(-1),'G5-1.3-J-05')
 for(const [term,id] of [['住屋佔一半','J-02.07-Q02'],['模擬放映廳','J-03.08-Q01'],['biggest harvest','G5-2.1-P-03'],['哪兩隊應坐得近','J-04.04-Q01'],['G5-2.3-J-04-a.ii','G5-2.3-J-04'],['圓盤計算器','G5-2.3-P-06']]){
   await page.fill('#find',term)
   assert.equal(await page.locator('.item:visible[href*="'+id+'"]').count(),1)
 }
 await page.fill('#find','Jupyter Notebook')
 const hits=await page.locator('.item:visible').evaluateAll(links=>links.map(a=>new URL(a.href).pathname.split('/').at(-2)))
 assert.deepEqual(hits.sort(),[...labs.keys()].sort())
 await page.fill('#find','')
 assert(sections.some(s=>s.endsWith('G5-B.1-')))
 assert(sections.some(s=>s.endsWith('G5-A-')))
 assert(paths.every(u=>covered.has(u)))
 console.log('Section filters verified',sections.length,'groups of textbook links for',paths.length,'problems')
 const heldPairs={
   'G5-3.4-P-04':['(5,55)','(6,61)'],
   'G5-4.1-P-11':['(19,247)','(20,260)'],
   'G5-4.1-J-01':['(72,10)','(180,13)','(720,17)'],
   'G5-4.2-P-04':['(12,58)','(19,145)','(29,335)'],
   'G5-4.3-P-04':['(7,10935)'],
   'G5-4.3-P-09':['(10,79)'],
   'G5-4.3-P-12':['(15,28,40,68)','(24,51,53,104)','(32,56,72,128)'],
   'G5-4.4-P-04':['(25,34)','(45,71)','(75,139)'],
   'G5-4.4-P-05':['(20,43)'],
   'G5-4.4-J-01':['(0.5,2.1)','(2,5.4)','(3.5,2.3)'],
   'G5-4.4-J-02':['(2024,36)','(2025,38)','(2026,39)']
 }
 const heldCounts={'G5-2.1-P-12':1,'G5-2.1-P-17':3,'G5-2.3-P-07':2,'G5-2.3-P-09':4,'G5-2.4-P-02':3,'G5-2.5-J-01':2,'G5-3.1-P-05':2,'G5-3.2-P-02':3,'J-10.T-Q01':4,
   'G5-6.3-J-01':4,...Object.fromEntries(Object.entries(heldPairs).map(([key,pairs])=>[key,pairs.length]))}
 const remaining=new Set(Object.keys(heldCounts))
 for(const href of paths){
  await loadPage(href)
  assert.equal(await page.locator('#bank').count(),1,href)
  const key=new URL(href).pathname.split('/').at(-2)
  if(key.startsWith('G5-10.')){
   const type=await page.locator('.eyebrow').first().textContent()
   assert.match(type,/^G5-10\.[245]-/.test(key)?/Extension/:/Core/)
   if(/^G5-10\.[45]-/.test(key))assert(await page.locator('a[href$="/core/bounds.html"]').isVisible())
   if(key==='G5-10.1-P-02')assert(await page.locator('a[href$="/G5-10.1-P-01/"]').first().isVisible())
  }
  if(key==='G5-2.3-J-04'){
   const nested=key+'-a.ii'
   const field=page.locator('[data-entry="'+nested+'"] [data-field=first]')
   await page.locator('a[href="#'+nested+'"]').click()
   await field.fill('分題獨立記錄 · Nested draft')
   const [event]=await Promise.all([page.waitForEvent('download'),page.click('#export')])
   const backup=await event.path()
   const {entries}=JSON.parse(await readFile(backup,'utf8'))
   assert.equal(entries.length,5)
   assert.equal(entries.filter(x=>x.first==='分題獨立記錄 · Nested draft').length,1)
   await field.fill('edit')
   page.once('dialog',d=>d.accept())
   await page.setInputFiles('#restore',backup)
   await page.waitForFunction(id=>document.getElementById(id).querySelector('textarea').value.startsWith('分題'),nested)
   await page.reload()
   assert.equal(await field.inputValue(),'分題獨立記錄 · Nested draft')
   assert.equal(await page.locator('[data-entry="'+key+'-a"] textarea').first().inputValue(),'')
   console.log('Nested practice search, export and independent drafts OK')
  }
  if(heldCounts[key]){
   const held=page.locator('details.observations')
   const actual=await held.locator('p').first().textContent()
   assert.equal(actual.split('　').length,heldCounts[key])
   const visible=await page.locator('#bank').innerText()
   assert(!visible.includes(actual))
    remaining.delete(key)
    if(heldPairs[key]){
      assert.deepEqual(actual.split('　'),heldPairs[key])
      for(const pair of heldPairs[key]){
        assert(!visible.includes(pair))
        const question=pair.slice(0,pair.indexOf(',')+1)+(key==='G5-4.3-P-12'?'?,?,?)':'?)')
        assert.equal(visible.split(question).length-1,2,key+' '+question)
      }
    }
   if(key==='J-10.T-Q01'){
     assert.equal(actual,'WC　WS　NS　WC')
     assert.equal(visible.split('□□').length-1,8)
     assert(!/[WN][CS]/.test(visible))
     assert((await held.textContent()).includes('Count action matches and score matches separately'))
   }
    if(key==='G5-6.3-J-01'){
      assert.deepEqual(actual.split('　'),['③ M=125 → 58 / min','④ 6 cm → 21 × 10 cm³','④ 7 cm → 35 × 10 cm³','⑤ n=8 → (235,239,240) s'])
      for(const text of ['68、60、?','68, 60, ?','6、13、?、?','6, 13, ?, ?','(253,255,257)、?','(253,255,257), ?'])assert(visible.includes(text),text)
      for(const text of ['60、58','60, 58','21、35','21, 35','(235,239,240)'])assert(!visible.includes(text),text)
      assert((await held.textContent()).includes('within each case'))
    }
   if(key==='G5-3.2-P-02'){
     assert.equal(actual,'(5,16.8)　(40,5.105)　(2.25,7.84)')
     for(const mark of ['(5,?)','(40,?)','(2.25,?)','(7,19)','(75,9.23)','(4,11.5)']){
       assert.equal(visible.split(mark).length-1,2,mark)
     }
     for(const value of ['16.8','5.105','7.84'])assert(!visible.includes(value))
     assert((await held.textContent()).includes('Subtract the prediction from the observation'))
   }
   if(key==='G5-3.1-P-05'){
     assert.equal(actual,'(5,55)　(6,61)')
     for(const mark of ['(5,?)','(6,?)'])assert.equal(visible.split(mark).length-1,2)
     assert(!visible.includes('55')&&!visible.includes('61'))
     assert((await held.textContent()).includes('Subtract the prediction from the observation'))
   }
   if(key==='G5-2.5-J-01'){
     const rows=actual.match(/\([^)]+\)/g)
     assert.equal(rows.length,2)
     for(const row of rows){
       const [distance,change,work]=row.slice(1,-1).split(',')
       assert(distance.includes('.')&&change.includes('.')&&Number(work)>0)
       assert.equal(visible.split('('+distance+','+change+',?)').length-1,2)
       assert(!visible.includes(work))
     }
   }
   await page.locator('[data-field="first"]').first().fill('Frozen prediction')
    await held.locator('summary').press('Enter')
   assert((await page.locator('#bank').innerText()).includes(actual))
   assert.equal(await page.locator('.help span:visible').count(),0)
   await page.reload()
   assert.equal(await page.locator('[data-field="first"]').first().inputValue(),'Frozen prediction')
   assert.equal(await page.locator('details.observations[open]').count(),0)
  }
   if(key==='G5-8.2-P-01'){
    const third=page.locator('.shuttles input[value="ACBD"]')
    await third.uncheck()
    assert(!await page.locator('.line-ACBD').isVisible())
    assert(await page.locator('.line-ADCF').isVisible())
    await third.check()
    assert(await page.locator('.line-ACBD').isVisible())
   }
   if(key==='G5-9.3-P-01'){
    const box=page.locator('.strategy-desk')
    const card=box.locator('[data-card="1"] strong')
    const initial=await card.innerText()
    await box.locator('[data-keep]').click()
    await box.locator('[data-replay]').click()
    assert.equal(await card.innerText(),initial)
    for(let i=0;i<2;i++)await box.locator('[data-draw]').click()
    assert(await box.locator('[data-keep]').isDisabled())
    for(let i=0;i<3;i++)await box.locator('[data-show]').click()
    assert.match(await box.locator('.sd-working').innerText(),/56\/9/)
   }
   if(key==='G5-9.4-P-04'){
    const box=page.locator('.strategy-desk')
    await box.locator('[data-rule="4"]').click()
    assert.deepEqual(await box.locator('tr.chosen th').allTextContents(),['A','C'])
    await box.locator('[data-rule="3"]').click()
    await box.locator('#optimism').press('Home')
    assert.deepEqual(await box.locator('tr.chosen th').allTextContents(),['B'])
   }
   if(key==='G5-8.3-P-06'){
    const box=page.locator('.bend-demo')
    assert.match(await box.locator('.verdict').textContent(),/Split saves 1/)
    await box.locator('[data-tie]').click()
    assert.equal(await box.locator('[data-price]').textContent(),'4')
    assert.match(await box.locator('.verdict').textContent(),/Equal cost/)
    await box.locator('[data-start]').click()
   }
   if(labs.has(key)){
   const btn=page.locator('[data-practice-notebook][download]')
   const target=await btn.evaluate(el=>el.href)
   assert.equal(target,origin+'foundation/practice/'+key+'.ipynb')
   const data=await getPublicFile(target)
   assert(data.ok())
   const doc=await data.json()
   assert.equal(doc.metadata.modeling.exercise,key)
   assert.equal(doc.metadata.modeling.unit,labs.get(key))
   const code=doc.cells.filter(c=>c.cell_type==='code')
   assert(code.length>0&&code.every(c=>!c.outputs.length&&c.execution_count===null))
   console.log('Practice notebook download verified',doc.cells.length,'cells')
  }
  await page.locator('details').evaluateAll(els=>els.forEach(d=>d.open=true))
  for(const width of [1366,375]){
   await page.setViewportSize({width,height:850});await check()
   if(href.includes(group))await snap('practice-'+width)
  }
 }
 assert.equal(remaining.size,0,'Missing forecast checks '+[...remaining].join(', '))
 console.log('Bank, local revisions, hint tracking, backup and mismatched-file protection OK')
 await go('core/unit/1.2/#revisit')
 const candidate=page.locator('[data-recall]:visible')
 assert.equal(await candidate.count(),1)
 const first=await candidate.getAttribute('data-recall')
 await page.click('#swap-review')
 assert.notEqual(await candidate.getAttribute('data-recall'),first)
 await page.click('#swap-review')
 if(await candidate.getAttribute('data-recall')!=='1.1-1-later'){
   for(let j=0;j<8&&await candidate.getAttribute('data-recall')!=='1.1-1-later';j++)await page.click('#swap-review')
 }
 await candidate.locator('a').click()
 await page.waitForURL('**#task-1.1-1-later')
 const previous=page.locator('[data-task="1.1-1-later"]')
 assert.equal(await previous.locator('[data-attempt="initial"]').inputValue(),'Second')
 assert.equal(await previous.locator('details.task-hint[open]').count(),0)
 await previous.locator('a[href$="#revisit"]').click()
 await page.waitForURL('**/1.2/#revisit')
 console.log('Cross-unit review returned to the originating lesson and retained the original draft')
}
console.log('Browser OK',origin)
}finally{await browser.close();server.close()}
