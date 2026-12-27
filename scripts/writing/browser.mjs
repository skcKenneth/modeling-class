// Tests run in fresh browser contexts. Every draft below is synthetic.
import assert from 'node:assert/strict'
import {independent} from './independent.mjs'
import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {readFile,stat,mkdir} from 'node:fs/promises'
import {resolve,sep,extname} from 'node:path'
import {base} from '../../src/lib/course.mjs'
import {connections,units,models,tracks,steps} from '../../src/lib/writing.mjs'
const dir=resolve(process.env.WRITING_DIST||'dist')
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.pdf':'application/pdf','.woff2':'font/woff2','.png':'image/png','.wasm':'application/wasm'}
const live=process.env.PUBLIC_URL
if(live)assert.equal(live,'https://skckenneth.github.io'+base)
const server=live?null:createServer(async(req,res)=>{
  try{
    const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    assert(path.startsWith(base))
    let file=resolve(dir,path.slice(base.length))
    assert(file===dir||file.startsWith(dir+sep))
    if((await stat(file)).isDirectory())file=resolve(file,'index.html')
    const data=await readFile(file)
    res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'})
    res.end(data)
  }catch{res.writeHead(404);res.end()}
})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
if(server)await new Promise(r=>server.listen(0,'127.0.0.1',r))
const origin=live||'http://127.0.0.1:'+server.address().port+base
const out=process.env.ARTIFACTS,errors=[]
if(out)await mkdir(out,{recursive:true})
const pageFor=async(w=1366,h=850)=>{
  const context=await browser.newContext({viewport:{width:w,height:h},acceptDownloads:true})
  const p=await context.newPage()
  p.setDefaultTimeout(live?35000:8000)
  p.on('pageerror',e=>errors.push([p.url(),String(e)]))
  p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])})
  return p
}
const shot=async(p,name)=>{if(out)await p.screenshot({path:resolve(out,name+'.png')})}
const go=async(p,path)=>{assert((await p.goto(origin+path)).ok(),path)}
async function openUnit(p,selector){
  await (typeof selector==='string'?p.locator(selector):selector).click()
  await p.waitForSelector('#wr-editor:visible')
}
const saved=name=>'[data-save="'+name+'"]'
const download=async(p,selector)=>{
  const [file]=await Promise.all([p.waitForEvent('download'),p.click(selector)])
  const path=await file.path()
  return {name:file.suggestedFilename(),buffer:await readFile(path)}
}
async function upload(p,backup){
  await p.setInputFiles('#wr-import',{name:'synthetic.json',mimeType:'application/json',buffer:backup})
}
async function fit(p){
  const layout=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth])
  assert(layout[0]<=layout[1]+1,p.url()+' width '+layout)
}
try{
  const p=await pageFor()
  if(live){
    const response=await p.request.get(origin+'release.json')
    assert(response.ok())
    const release=await response.json()
    if(process.env.EXPECTED_REVISION)assert.equal(release.revision,process.env.EXPECTED_REVISION)
    console.log('Testing live revision',release.revision)
  }
  await independent({pageFor,go,fit,download,shot})
  // Reproduce a cold visit before the writing module has run. Never expose
  // editable default fields that a delayed restore would overwrite.
  const cold=await pageFor()
  let resume
  const hold=new Promise(resolve=>{resume=resolve})
  await cold.route('**/_astro/*.js',async route=>{await hold;await route.continue()})
  const pending=cold.goto(origin+'writing/c17/?case=9.5#practice')
  try{
    await cold.waitForSelector('#wr-loading:visible')
    assert(!await cold.isVisible(saved('draft')))
    assert(await cold.isDisabled('[data-present]'))
  }finally{resume()}
  assert((await pending).ok())
  assert(await cold.isVisible(saved('draft')))
  assert.equal(await cold.inputValue('#wr-case'),'9.5')
  assert(await cold.isEnabled('[data-present]'))
  await cold.close()
  console.log('Delayed module load and case restoration OK')
  await go(p,'')
  await p.click('footer a[href$="/writing/"]')
  await shot(p,'directory')
  await p.fill('#wr-search','9.5')
  assert.equal(await p.locator('[data-u]:visible').count(),connections.find(c=>c.id==='9.5').units.length)
  await openUnit(p,'#unit-C17')
  assert.equal(await p.inputValue('#wr-case'),'9.5')
  assert(!(await p.getAttribute('[data-back]','href')).includes('core/'))
  await go(p,'writing/')
  await p.fill('#wr-search','missing-topic-test')
  assert(await p.isVisible('#wr-empty'))
  await p.fill('#wr-search','摘要')
  assert(await p.isVisible('#unit-C18'))
  await p.fill('#wr-search','')
  for(const a of await p.locator('#templates a[download]').all()){
    const [file]=await Promise.all([p.waitForEvent('download'),a.click()])
    assert.equal((await readFile(await file.path())).subarray(0,2).toString(),'PK')
  }
  await go(p,'core/unit/9.5/')
  await p.click('[data-mode=lab]')
  await p.locator('textarea.note').first().fill('SYNTHETIC older lab response')
  const old=await p.evaluate(()=>localStorage.getItem('mc:v1:foundation-9.5'))
  assert.match(old,/older lab response/)
  await p.click('[data-mode=read]')
  await openUnit(p,'#writing a[href*="c15/"]')
  assert.equal(await p.inputValue('#wr-case'),'9.5')
  assert((await p.getAttribute('[data-back]','href')).endsWith('/9.5/#writing'))
  await p.fill(saved('draft'),'SYNTHETIC PRIVATE first')
  await p.selectOption(saved('mode'),'peer')
  await p.fill(saved('feedback'),'SYNTHETIC PRIVATE peer')
  await p.fill(saved('reason'),'SYNTHETIC PRIVATE reason')
  await p.fill(saved('roles'),'SYNTHETIC PRIVATE roles')
  await p.check(saved('check1'))
  await p.click('#wr-copy-first')
  assert.equal(await p.inputValue('#wr-revision'),'SYNTHETIC PRIVATE first')
  await p.fill('#wr-revision','Keep four hours. PRIVATE other passage')
  await p.fill(saved('source'),'Table 1')
  await p.fill(saved('conditions'),'Rent is $2.20.')
  await p.locator('#wr-revision').evaluate(el=>el.setSelectionRange(0,16))
  await p.click('#wr-prepare')
  const share=await download(p,'#wr-download')
  assert.equal(share.buffer.toString(),'Keep four hours.\n\nSource\nTable 1\n\nConditions\nRent is $2.20.')
  await p.click('#wr-backups summary')
  const backup=await download(p,'#wr-export')
  assert.match(backup.buffer.toString(),/PRIVATE peer/)
  await p.selectOption('#wr-case','5.2')
  assert.equal(await p.inputValue(saved('draft')),'')
  await p.fill(saved('draft'),'SYNTHETIC alternate')
  await p.reload()
  assert.equal(await p.inputValue(saved('draft')),'SYNTHETIC alternate')
  await p.locator('[data-back]').first().click()
  await p.waitForLoadState()
  assert(p.url().endsWith('/9.5/#writing'))
  await p.click('[data-mode=lab]')
  assert.equal(await p.locator('textarea.note').first().inputValue(),'SYNTHETIC older lab response')
  assert.equal(await p.evaluate(()=>localStorage.getItem('mc:v1:foundation-9.5')),old)
  await go(p,'writing/')
  await openUnit(p,'#unit-C15')
  assert.equal(await p.inputValue(saved('feedback')),'SYNTHETIC PRIVATE peer')
  assert.equal(await p.inputValue(saved('mode')),'peer')
  assert(await p.isChecked(saved('check1')))
  await shot(p,'lesson')
  await p.locator('#practice').scrollIntoViewIfNeeded()
  await shot(p,'studio')
  await p.click('[data-present]')
  const taskSlide=await p.locator('[data-slide]').evaluateAll(slides=>slides.findIndex(s=>s.textContent.includes('Draft in English')))
  for(let i=0;i<taskSlide;i++)await p.keyboard.press('ArrowRight')
  assert.match(await p.locator('[data-slide]:visible').innerText(),/2.20/)
  assert.doesNotMatch(await p.locator('#wr-project').innerText(),/PRIVATE/)
  await shot(p,'presentation')
  await p.keyboard.press('Escape')
  await p.fill(saved('draft'),'SYNTHETIC changed after backup')
  await p.click('#wr-backups summary')
  await upload(p,backup.buffer)
  await p.waitForSelector('#wr-confirm')
  assert.equal(await p.inputValue(saved('draft')),'SYNTHETIC changed after backup')
  await p.click('#wr-confirm')
  assert.equal(await p.inputValue(saved('draft')),'SYNTHETIC PRIVATE first')
  await p.reload()
  assert.equal(await p.inputValue(saved('feedback')),'SYNTHETIC PRIVATE peer')
  await p.selectOption('#wr-version','main')
  assert.equal(await p.inputValue(saved('draft')),'SYNTHETIC changed after backup')
  await p.click('#wr-backups summary')
  await upload(p,Buffer.from('invalid'))
  await p.waitForFunction(()=>document.querySelector('#wr-preview').textContent.includes('valid backup'))
  assert(!await p.isVisible('#wr-confirm'))
  await go(p,'writing/')
  await openUnit(p,'#writing-resume')
  assert.equal(await p.inputValue(saved('draft')),'SYNTHETIC PRIVATE first')
  const mobile=await pageFor(375,812)
  await go(mobile,'writing/')
  await shot(mobile,'phone-directory')
  await openUnit(mobile,'#unit-C15')
  await mobile.click('#wr-backups summary')
  await upload(mobile,backup.buffer)
  await mobile.click('#wr-confirm')
  assert.equal(await mobile.inputValue(saved('feedback')),'SYNTHETIC PRIVATE peer')
  await mobile.click('[data-present]')
  const total=await mobile.locator('[data-slide]').count()
  for(let i=0;i<total;i++){
    await fit(mobile)
    if(i<total-1)await mobile.click('[data-next]')
  }
  await mobile.click('[data-close]')
  await go(mobile,'writing/c15/#practice')
  await shot(mobile,'phone-studio')
  // A tab which merely displays a draft must not steal the resume link.
  const other=await p.context().newPage()
  await go(p,'writing/c01/')
  await go(other,'writing/c01/')
  await p.fill(saved('draft'),'SYNTHETIC from tab A')
  await other.waitForFunction(()=>document.querySelector('[data-save=draft]').value.endsWith('tab A'))
  assert.equal(await other.inputValue('#wr-version'),'main')
  await other.fill(saved('draft'),'SYNTHETIC from tab B')
  await p.waitForFunction(()=>document.querySelector('#wr-version').value!=='main')
  assert.equal(await p.inputValue(saved('draft')),'SYNTHETIC from tab A')
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('mc:writing:last')).version),'main')
  await other.close()
  await go(p,'writing/')
  await openUnit(p,'#writing-resume')
  assert.equal(await p.inputValue(saved('draft')),'SYNTHETIC from tab B')
  await go(p,'writing/')
  await openUnit(p,'.wr-open a[href*="r17"]')
  assert.equal(await p.inputValue('#wr-case'),'results')
  await openUnit(p,'.wr-side[href*="r18"]')
  assert.equal(await p.inputValue('#wr-case'),'results')
  for(const id of ['extend','new','results']){
    await go(p,'writing/')
    await openUnit(p,'#research a:not([href*="/solo/"])[href$="?case='+id+'"]')
    assert.equal(await p.inputValue('#wr-case'),id)
    await p.fill(saved('draft'),'SYNTHETIC '+id)
    await openUnit(p,p.locator('[data-sibling]').last())
    assert.equal(await p.inputValue('#wr-case'),id)
    assert.equal(await p.inputValue(saved('draft')),'')
    await openUnit(p,p.locator('[data-sibling]').first())
    assert.equal(await p.inputValue(saved('draft')),'SYNTHETIC '+id)
  }
  await go(p,'writing/r24/')
  await p.check(saved('paper'))
  await p.selectOption(saved('advice'),'more')
  assert.equal(await p.inputValue(saved('submission')),'none')
  await p.click('#wr-backups summary')
  await upload(p,backup.buffer)
  await p.waitForFunction(()=>document.querySelector('#wr-preview').textContent.includes('valid backup'))
  assert(!await p.isVisible('#wr-confirm'))
  for(const fail of ['disabled','quota']){
    const denied=await pageFor(360,780)
    await denied.addInitScript(mode=>{
      if(mode==='disabled')Object.defineProperty(window,'localStorage',{get(){throw new Error('disabled')}})
      else Storage.prototype.setItem=()=>{throw new Error('quota')}
    },fail)
    await go(denied,'writing/c15/')
    await denied.fill(saved('draft'),'SYNTHETIC unsaved')
    assert.match(await denied.textContent('#wr-status'),/Unsaved/)
    await denied.selectOption('#wr-case','5.2')
    await denied.selectOption('#wr-case','9.5')
    assert.equal(await denied.inputValue(saved('draft')),'SYNTHETIC unsaved')
    assert.match((await download(denied,'#wr-export')).buffer.toString(),/unsaved/)
    await denied.close()
  }
  console.log('Synthetic drafts passed. Both entries, case switching, feedback, handoff, restore, storage errors, three research paths and four template downloads.')
  const samplePages=tracks.map(t=>'writing/paper/'+t.slug+'/')
  const routes=['','writing/',...samplePages,...units.map(u=>'writing/'+u.id.toLowerCase()+'/'),...connections.map(c=>'core/unit/'+c.id+'/#writing')]
  await Promise.all([p,mobile].map(async page=>{
    for(const [index,path] of routes.entries()){
      if(live&&index%25===0)console.log('Page',index,'width',page.viewportSize().width)
      await go(page,path)
      await fit(page)
      if(path.startsWith('core/'))assert(await page.isVisible('#writing'),'missing bridge '+path)
      if(samplePages.includes(path)){
        assert.equal(await page.locator('.wr-part').count(),11)
        assert(!await page.isVisible('#wr-collection'))
        await page.click('#wr-reveal')
        await fit(page)
        await page.click('#wr-reveal')
      }
      if(/^writing\/[cr]\d\d\/$/.test(path)){
        assert(await page.inputValue('#wr-case'))
        assert(!(await page.locator('.wr-revise details[open], .wr-brief details[open]').count()))
        const id=path.split('/')[1].toUpperCase()
        const step=steps[id]
        assert(!await page.isVisible('#wr-explain'))
        const exercise=await page.evaluate(correct=>{
          const choices=document.querySelectorAll('[data-option]')
          choices[1-correct].click()
          const retry=document.querySelector('#wr-verdict').textContent.includes('try again')
          choices[correct].click()
          const feedback=!document.querySelector('#wr-explain').hidden&&document.querySelector('#wr-verdict').textContent.includes('Correct')
          document.querySelector('#wr-compare').open=true
          document.querySelector('#wr-frame').open=true
          return retry&&feedback
        },step.correct)
        assert(exercise,id+' feedback')
        await fit(page)
        if(page===p){
          if(!await page.inputValue(saved('draft'))){
            await page.locator('#wr-starter').evaluate(b=>b.click())
            assert.equal(await page.inputValue(saved('draft')),step.frame)
          }
          const project=id[0]==='C'?'team':'new'
          await page.locator('[data-project="'+project+'"]').evaluate(b=>b.click())
          assert.equal(await page.inputValue('#wr-case'),project)
          await page.evaluate(()=>{
            const field=document.querySelector('[data-save=draft]')
            field.value=''
            field.dispatchEvent(new Event('input'))
            document.querySelector('#wr-starter').click()
          })
          assert.equal(await page.inputValue(saved('draft')),step.projectFrame)
          assert(await page.isDisabled('#wr-starter'))
          await page.evaluate(({id,body})=>{
            const input=(key,text)=>{
              const f=document.querySelector('[data-save='+key+']')
              f.value=text
              f.dispatchEvent(new Event('input'))
            }
            input('title','Synthetic project '+id[0])
            input('feedback','PRIVATE feedback '+id)
            input('revision',body)
            document.querySelector('[data-project-check]').click()
          },{id,body:models[id[0]].sections.find(s=>s.units.includes(id)).text})
          assert(await page.isChecked(saved('check0')))
          if(id==='C01'||id==='R18'){
            await page.locator('.wr-quiz').scrollIntoViewIfNeeded()
            await shot(page,id+'-quiz')
          }
        }
        await page.click('[data-present]')
        const overflow=await page.evaluate(()=>{
          const stage=document.querySelector('.wr-stage')
          const found=[]
          for(let n=0;n<document.querySelectorAll('[data-slide]').length;n++){
            if(stage.scrollWidth>stage.clientWidth+1 || (window.innerWidth>1000&&stage.scrollHeight>stage.clientHeight+1))found.push(n+1)
            document.querySelector('[data-next]').click()
          }
          return found
        })
        assert.deepEqual(overflow,[],path+' slide overflow '+overflow)
      }
    }
  }))
  for(const {key,slug} of tracks){
    const project=key==='C'?'team':'new'
    await go(p,'writing/'+key.toLowerCase()+'01/?case='+project)
    assert(await p.isChecked('[data-project-check="0"]'))
    await p.click('#wr-new')
    await p.fill(saved('title'),'Different')
    await p.fill('#wr-revision','PRIVATE unrelated project')
    await p.click('#wr-prepare')
    await p.fill('#wr-revision','[…]')
    await p.click('#wr-prepare')
    assert(!await p.isVisible('#wr-handoff'))
    await p.locator('[data-folder]').first().click()
    await p.click('#wr-reveal')
    assert.equal(await p.inputValue('#wr-kind'),project)
    await p.selectOption('#wr-title','Different')
    assert.equal(await p.locator('[data-part] input:enabled').count(),0)
    await p.selectOption('#wr-title','Synthetic project '+key)
    assert.equal(await p.locator('[data-part] input:enabled').count(),24)
    await p.locator('[data-part] input').evaluateAll(boxes=>boxes.forEach(b=>b.click()))
    const contents=units.filter(u=>u.id[0]===key).map(u=>models[key].sections.find(s=>s.units.includes(u.id)).text).join('\n\n')
    const combined=await download(p,'#wr-collect')
    assert.equal(combined.buffer.toString(),contents)
    assert.doesNotMatch(contents,/PRIVATE/)
    await p.selectOption('#wr-title','Different')
    assert.equal(await p.textContent('#wr-selected'),'')
    await openUnit(p,'[data-part="'+key+'02"] a')
    assert.equal(await p.inputValue(saved('title')),'Different')
    assert(!p.url().includes('Different'))
    assert.equal(await p.inputValue('#wr-revision'),'')
    assert.notEqual(await p.inputValue('#wr-version'),'main')
    await p.fill(saved('draft'),'Second topic only')
    await p.selectOption('#wr-version','main')
    assert.equal(await p.inputValue(saved('title')),'Synthetic project '+key)
    assert(await p.inputValue('#wr-revision'))
    await go(p,'writing/paper/'+slug+'/')
    await p.locator('#part-7').scrollIntoViewIfNeeded()
    await shot(p,slug+'-paper')
  }
  console.log('48 quizzes, frames, project sheets and two 24-revision exports OK. Other titles and feedback excluded.')
  assert.deepEqual(errors,[])
  console.log('Chromium '+browser.version()+'. '+routes.length+' pages at 1366 and 375 px. All 48 projection decks checked at both widths. No page or HTTP errors.')
}finally{await browser.close();server?.close()}
