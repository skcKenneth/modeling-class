// Run after npm run build. Only a temporary Chromium context sees these drafts.
import {preview} from 'astro'
import {chromium} from 'playwright-core'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {tracks,allTracks,electiveLessons,lessonID} from '../src/lib/electives.mjs'
import {base,link,url} from '../src/lib/course.mjs'

const live=process.env.PUBLIC_URL&&new URL(process.env.PUBLIC_URL)
if(live)assert.equal(live.pathname,base,'PUBLIC_URL must include the course base and trailing slash')
const server=live?null:await preview({server:{host:'127.0.0.1',port:0},logLevel:'error'})
const origin=live?live.origin:'http://127.0.0.1:'+server.port
console.log('Checking electives at',origin+base)
let browser
try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
  const page=await browser.newPage()
  page.setDefaultTimeout(live?30000:12000)
  const errors=[]
  page.on('pageerror',err=>errors.push(page.url()+' '+err))
  async function visit(path) {
    for(let attempt=0;;attempt++){
      const r=await page.goto(origin+path)
      if(r?.ok())return
      const status=r?.status()
      if(!live||attempt>=3||![429,502,503,504].includes(status))assert.fail(path+' HTTP '+status)
      const delay=r.headers()['retry-after']
      const seconds=Number(delay)||Math.ceil((Date.parse(delay)-Date.now())/1000)||0
      console.warn('Retrying',path,'after HTTP',status)
      await new Promise(resolve=>setTimeout(resolve,1000*Math.max(3*2**attempt,seconds)))
    }
  }
  async function checkWidth() {
    const overflow=await page.evaluate(async()=>{
      await document.fonts.ready
      return document.documentElement.scrollWidth-innerWidth
    })
    assert(overflow<=1,page.url()+' overflow by '+overflow+' px')
  }
  const authors={ode:'Zill',ds:'Elhadj',nm:'Faires',pde:'Pinder'}
  for(const width of [375,1366]){
    await page.setViewportSize({width,height:860})
    await visit(url('cases/flushing/'))
    assert.match(await page.textContent('#reference [data-verdict]'),/Miss/)
    assert.match(await page.textContent('#estimate [data-verdict]'),/Pass/)
    await page.selectOption('#step','0.25')
    assert.match(await page.textContent('#estimate [data-verdict]'),/Miss/)
    assert.equal(await page.textContent('#estimate [data-value=b]'),'0.10010')
    await page.click('#sealed')
    assert.equal(await page.textContent('#reference [data-value=mean]'),'0.60000')
    await page.click('#restore')
    assert(await page.isVisible('#conflict'))
    await page.locator('details summary').first().click()
    await checkWidth()
    for(const entry of ['#tracks','core/','core/unit/15.3/']){
      await visit(base+entry)
      if(entry!=='#tracks')await page.locator('header a[href="'+url('advanced/')+'"]').click()
      await page.waitForURL('**/advanced/')
      for(const t of allTracks){
        const a=page.locator('[data-track="'+t.key+'"]')
        assert(await a.isVisible(),entry+' '+t.key)
        assert.equal(await a.getAttribute('href'),url(t.route))
      }
      await checkWidth()
    }
    for(const t of tracks){
      await visit(url(t.route))
      const search=page.locator('#filter')
      await checkWidth()
      await page.click('[data-level="3"]')
      assert.equal(await page.locator('a[data-find]:visible').count(),12)
      await page.click('[data-level="-1"]')
      assert.match(await page.textContent('#matches'),/^39 /)
      await search.fill(authors[t.key])
      assert(await page.locator('a[data-find]:visible').count()>0,t.key)
      await search.fill(lessonID(t.key,t.first))
      assert.equal(await page.locator('a[data-find]:visible').count(),1)
      await search.fill('no-such-lesson')
      assert.match(await page.textContent('#matches'),/No results/)
      await page.locator('a[href="#ch-0"]').first().click()
      await page.waitForSelector('#ch-0[open] a[data-find]')
      assert.equal(await search.inputValue(),'')
      assert.equal(await page.locator('#projects details.project').count(),3)
      await page.locator('.project summary').first().click()
      await checkWidth()
    }
    for(const l of electiveLessons){
      await visit(link(l.id))
      const result=await page.evaluate(async()=>{
        document.querySelectorAll('#read details').forEach(el=>el.open=true)
        await document.fonts.ready
        return {id:document.querySelector('.lesson').dataset.id,
          error:!!document.querySelector('.katex-error'),
          next:[...document.querySelectorAll('nav.adjacent a')].map(a=>a.getAttribute('href'))}
      })
      assert.equal(result.id,l.id)
      assert.equal(result.error,false,l.id)
      const seq=electiveLessons.filter(x=>x.group===l.group), i=seq.indexOf(l)
      const expected=[i?link(seq[i-1].id):null,seq[i+1]?link(seq[i+1].id):url('advanced/')].filter(Boolean)
      assert.deepEqual(result.next,expected,l.id)
      await checkWidth()
    }
    console.log('Directories, search, navigation and 156 expanded readers OK at',width)
  }
  const pilots=['ode-02-3','ds-01-3','nm-02-3','pde-01-3','pde-08-3','pde-12-3']
  const cases=process.env.FULL==='1'?electiveLessons.filter(l=>l.slot===2).map(l=>l.id):pilots
  for(const id of cases){
    await visit(link(id))
    await page.click('[data-mode="present"]')
    await page.keyboard.press('ArrowRight')
    assert.match(await page.textContent('#number'),/^2 \//)
    await page.keyboard.press('ArrowLeft')
    assert.match(await page.textContent('#number'),/^1 \//)
    await page.click('[data-mode="lab"]')
    await page.click('#run')
    await page.waitForSelector('#run:enabled',{timeout:95000})
    const out=await page.textContent('#result')
    assert.match(out.slice(0,200),/Current output/,id+' '+out.slice(-300))
    if(/^(xy|grid) /m.test(out)){
      await page.waitForSelector('#chart svg')
      const slider=page.locator('#chart input[type=range]').first()
      await slider.press('Home')
      assert.equal(await slider.inputValue(),'0')
      await slider.press('ArrowRight')
      assert.equal(await slider.inputValue(),'1')
      if(id==='pde-08-3'){
        await page.locator('#chart button').filter({hasText:'Min'}).click()
        const low=await page.textContent('#chart output')
        await page.locator('#chart button').filter({hasText:'Max'}).click()
        assert.notEqual(await page.textContent('#chart output'),low)
      }
      if(id==='ds-01-3'){
        const toggle=page.locator('#chart button[aria-pressed]').first()
        await toggle.click()
        assert.equal(await toggle.getAttribute('aria-pressed'),'false')
      }
    }else assert(['nm-05-3','nm-06-3','nm-09-3','nm-12-3'].includes(id),id+' missing graph data')
    for(const width of [375,1366]){
      await page.setViewportSize({width,height:850})
      await checkWidth()
    }
    console.log('Presentation, Python worker and output OK',id)
  }
  async function download(ext) {
    const [file]=await Promise.all([page.waitForEvent('download'),page.click('[data-down="'+ext+'"]')])
    return await file.path()
  }
  const ids=['0.8','ode-02-3','pde-02-3']
  const note=page.locator('.note').first()
  const backups={}
  for(const id of ids){
    await visit(link(id)+'#lab')
    await note.fill('test '+id)
    const code=await page.inputValue('#code')+'\n# draft '+id
    await page.fill('#code',code)
    backups[id]=await download('json')
    assert.equal(JSON.parse(await readFile(backups[id],'utf8')).id,id)
    if(id==='ode-02-3'){
      assert.equal(await readFile(await download('py'),'utf8'),code)
      const notebook=JSON.parse(await readFile(await download('ipynb'),'utf8'))
      const cell=notebook.cells.find(c=>c.cell_type==='code')
      assert.equal(cell.source.join(''),code)
      assert.deepEqual(cell.outputs,[])
    }
  }
  for(const id of ids){
    await visit(link(id)+'#lab')
    assert.equal(await note.inputValue(),'test '+id)
    assert((await page.inputValue('#code')).endsWith('# draft '+id))
    await page.setInputFiles('#upload',backups[id==='ode-02-3'?'pde-02-3':'ode-02-3'])
    await page.waitForFunction(()=>document.querySelector('#save').textContent.includes('this lesson'))
    assert.equal(await note.inputValue(),'test '+id)
    await note.fill('replace this')
    page.once('dialog',dialog=>dialog.accept())
    await page.setInputFiles('#upload',backups[id])
    await page.waitForFunction(id=>document.querySelector('.note').value==='test '+id,id)
    await page.reload()
    assert.equal(await note.inputValue(),'test '+id)
  }
  await visit(link('ode-02-3'))
  await page.locator('a[href="'+link('pde-01-1')+'?from=ode-02-3"]').first().click()
  await page.click('#return')
  await page.click('[data-mode="lab"]')
  assert.equal(await note.inputValue(),'test ode-02-3')
  assert.deepEqual(errors,[])
  console.log('Cross-course return, downloads, isolated drafts and backup protection OK')
} finally {
  await browser?.close()
  await server?.stop()
}
