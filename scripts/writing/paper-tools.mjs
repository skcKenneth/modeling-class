// Exercise the published HTML from the current dist tree. Only synthetic work enters the pages.
import {chromium} from 'playwright-core'
import {readFile, mkdir} from 'node:fs/promises'
import {resolve,extname,sep} from 'node:path'
import {base} from '../../src/lib/course.mjs'
import {PDFDocument} from 'pdf-lib'
import assert from 'node:assert/strict'
const root=resolve(process.env.WRITING_DIST||'dist')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const home='http://localhost'+base
const errors=[]
const page=async (width=1300)=>{
  const p=await browser.newPage({viewport:{width,height:840}})
  p.setDefaultTimeout(7500)
  p.on('pageerror',err=>errors.push(String(err)))
  await p.route('**/*',async route=>{
    const u=new URL(route.request().url())
    if(u.origin!=='http://localhost'||!u.pathname.startsWith(base))return route.abort()
    const f=resolve(root,decodeURIComponent(u.pathname.slice(base.length))+(u.pathname.endsWith('/')?'index.html':''))
    if(!f.startsWith(root+sep))return route.abort()
    const type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml'}[extname(f)]
    try{await route.fulfill({path:f,contentType:type})}catch{await route.fulfill({status:404})}
  })
  return p
}
const down=async(p,id)=>{
  const [file]=await Promise.all([p.waitForEvent('download'),p.click('#wr-'+id)])
  return readFile(await file.path())
}
const use=async(p,id,buffer)=>p.setInputFiles('#wr-'+id,{name:'exercise.json',mimeType:'application/json',buffer})
async function fit(p){
  const [a,b]=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth])
  assert(a<=b+1,'Overflow at '+p.url()+' '+a+' / '+b)
}
try{
  const p=await page(375)
  await p.goto(home+'writing/solo/c01/?case=other#practice')
  await p.waitForSelector('[data-transfer-check]:visible')
  assert.equal(await p.locator('[data-transfer-check]:visible').count(),2)
  await p.check('[data-save="transferCheck0"]')
  await p.selectOption('#wr-case','team')
  assert.equal(await p.locator('[data-transfer-check]:visible').count(),0)
  await p.selectOption('#wr-case','other')
  assert(await p.isChecked('[data-save="transferCheck0"]'))
  await p.reload()
  await p.waitForSelector('[data-transfer-check]:visible')
  assert(await p.isChecked('[data-save="transferCheck0"]'))
  await fit(p)
  await p.goto(home+'writing/solo/competition/#wr-paper-editor')
  await p.fill('#wr-article','# Trial paper\n\nFigure 1 shows a four-book gap. <tag>literal</tag>')
  assert(await p.isDisabled('#wr-html'))
  await p.click('#wr-figures [data-chart] summary')
  for(const [name,text] of [['rows','East, 14\nWest, 18'],['x','Desk'],['y','Books shelved (books)']])await p.fill('#wr-figures [name="'+name+'"]',text)
  await p.click('#wr-figures [data-chart-draw]')
  await p.click('#wr-insert-chart')
  await p.fill('[data-caption]','Shelved books by desk.')
  assert(await p.isDisabled('#wr-print'))
  await p.fill('[data-source]','Example v1, rows 1 and 2.')
  assert(await p.isEnabled('#wr-print'))
  const template=await down(p,'backup-paper')
  await use(p,'open-paper',template)
  assert.match(await p.innerText('#wr-file-status'),/empty editor/)
  await p.setInputFiles('#wr-picture',{name:'second.png',mimeType:'image/png',buffer:Buffer.from(JSON.parse(template).images[0].src.split(',')[1],'base64')})
  await p.locator('[data-caption]').nth(1).fill('Alternative layout, in books.')
  await p.locator('[data-source]').nth(1).fill('Trial data v2.')
  assert(await p.isDisabled('#wr-html'))
  await p.fill('#wr-article',(await p.inputValue('#wr-article'))+'\n\nFigure 2 shows the alternative layout.')
  await fit(p)
  const html=(await down(p,'html')).toString()
  assert.doesNotMatch(html,/<script|<form|<tag>|<textarea|wr-article/i)
  assert.match(html,/&lt;tag&gt;/)
  const offline=await page()
  await offline.context().setOffline(true)
  await offline.setContent(html)
  assert.equal(await offline.locator('figure img').count(),2)
  assert(await offline.locator('figure img').evaluateAll(els=>els.every(el=>el.naturalWidth>10)))
  assert.match(await offline.innerText('body'),/Figure 2\. Alternative layout/)
  assert.match(await offline.innerText('body'),/Example v1, rows 1 and 2\./)
  const saved=await down(p,'backup-paper')
  const p2=await page()
  await p2.goto(home+'writing/paper/competition/#wr-paper-editor')
  await use(p2,'open-paper',saved)
  await p2.waitForSelector('#wr-reading figure:nth-of-type(2)')
  assert.equal(await p2.inputValue('#wr-article'),await p.inputValue('#wr-article'))
  await p2.emulateMedia({media:'print'})
  const printed=await p2.evaluate(()=>{
    let result
    window.print=()=>{result=[document.body.innerText,document.querySelectorAll('#wr-printed figure img').length]}
    document.querySelector('#wr-print').click()
    return result
  })
  assert.equal(printed[1],2)
  assert.match(printed[0],/Trial paper/)
  assert.doesNotMatch(printed[0],/My project drafts|EDITOR|Recompute independently/)
  if(process.env.ARTIFACTS){
    await mkdir(process.env.ARTIFACTS,{recursive:true})
    await offline.pdf({format:'A4',path:resolve(process.env.ARTIFACTS,'portable-paper.pdf')})
  }
  const a=await page(),b=await page(375)
  for(const q of [a,b])await q.goto(home+'writing/solo/competition/#wr-rerun')
  assert.equal(await b.locator('#wr-example').count(),0)
  const sample=await down(a,'task-example')
  assert.doesNotMatch(sample.toString(),/expected|84|72|96/)
  const guided=await page()
  await guided.goto(home+'writing/paper/competition/#wr-worked')
  await guided.click('#wr-example')
  await guided.waitForSelector('#wr-reading figure')
  const model=(await down(guided,'html')).toString()
  assert.match(model,/84 points/)
  assert.match(model,/planetarium\.csv/)
  assert.match(model,/requires one available seat/)
  assert.doesNotMatch(model,/scored 96|Peer review/)
  if(process.env.ARTIFACTS){
    await offline.setContent(model)
    await offline.pdf({format:'A4',path:resolve(process.env.ARTIFACTS,'planetarium.pdf')})
  }
  // A synthetic article verifies full-document tools independently of draft retrieval.
  const long=await page(375)
  await long.goto(home+'writing/solo/competition/?case=other#wr-paper-editor')
  await long.click('#wr-structure summary')
  await long.click('#wr-insert-outline')
  const draft=await long.inputValue('#wr-article')
  assert.match(draft,/## Summary/)
  assert(await long.isDisabled('#wr-html'))
  await long.click('#wr-next-gap')
  assert.equal(await long.locator('#wr-article').evaluate(e=>e.selectionStart),draft.indexOf('[…]',draft.indexOf('[…]')+1))
  await long.click('#wr-insert-outline')
  assert.equal(await long.inputValue('#wr-article'),draft)
  await long.locator('#wr-article').press('Control+End')
  await long.locator('#wr-structure [data-block]').filter({hasText:'Letter'}).click()
  assert.match(await long.inputValue('#wr-article'),/## Letter to/)
  const text=[
    '# How many umbrellas should the library lend?',
    '## Summary Sheet',
    'We recommend keeping ten umbrellas ready. Two trial days suggest this would cover both groups. A longer test should include the busiest rainstorms.',
    '[page]','[contents 3,3,4,5]','[page]',
    '## 1. Decision and method','### 1.1 A fixed stock',
    'Our test assumes that all umbrellas return before the next day. Count the largest number requested on a single day.',
    '## 2. Comparison','Table 1 shows how the larger stock reduces shortages. The counts are illustrative.',
    'Table 1. Requests and unmet demand (umbrellas per day).',
    '| Day | Requests | Unmet at 8 | Unmet at 10 |\n|---|---|---|---|\n| Monday | 8 | 0 | 0 |\n| Tuesday | 10 | 2 | 0 |',
    'Source [1]. Synthetic records, rows 1 and 2.',
    'On Tuesday, ten requests minus eight available leaves two unmet. A delayed return could still cause a shortage with ten umbrellas.',
    '[page]','## Letter to the librarian','Dear Librarian,',
    'Please set aside ten umbrellas and check how many return each evening. A stock of eight left two people without an umbrella on Tuesday. Record requests even when the stand is empty.',
    'Sincerely,\nThe modeling team','[page]','## References',
    '[1] Library trial. Simulated loan counts, version 1. Two school days.',
    'Practice materials available at https://example.org/materials.'
  ].join('\n\n')
  await long.fill('#wr-article',text.replace('3,3,4,5','3,5'))
  assert(await long.isDisabled('#wr-print'))
  assert.match(await long.innerText('#wr-structure-status'),/Enter 4 page numbers/)
  await long.fill('#wr-article',text.replace('Tuesday | 10','Tuesday'))
  assert.match(await long.innerText('#wr-structure-status'),/cell counts/)
  await long.fill('#wr-article',text)
  assert(await long.isEnabled('#wr-html'))
  assert.equal(await long.locator('#wr-reading .wm-contents a').count(),4)
  assert.equal(await long.locator('#wr-reading h3').count(),1)
  assert.equal(await long.locator('#wr-reading table tbody td').count(),8)
  await long.selectOption('#wr-go-section',{label:'2. Comparison'})
  assert.equal(await long.locator('#wr-article').evaluate(e=>e.selectionStart),text.indexOf('## 2. Comparison'))
  await fit(long)
  const fullJSON=await down(long,'save-copy')
  const restored=await page()
  await restored.goto(home+'writing/solo/competition/#wr-paper-editor')
  await use(restored,'open-paper',fullJSON)
  await restored.waitForSelector('#wr-reading .wm-contents')
  assert.equal(await restored.inputValue('#wr-article'),text)
  const exported=(await down(restored,'html')).toString()
  assert.doesNotMatch(exported,/<script|<form|<textarea|wr-article|\[contents|\[page\]/i)
  await offline.setContent(exported)
  assert.equal(await offline.locator('.wm-contents a').first().getAttribute('href'),'#wm-section-1')
  assert.equal(await offline.locator('p a').getAttribute('href'),'https://example.org/materials')
  assert.match(await offline.locator('caption').innerText(),/umbrellas per day/)
  const pdf=await offline.pdf({format:'A4',preferCSSPageSize:true,printBackground:true})
  assert.equal((await PDFDocument.load(pdf)).getPageCount(),5)
  await restored.evaluate(()=>{
    let copy
    window.print=()=>{copy=document.getElementById('wr-printed').cloneNode(true)}
    document.getElementById('wr-print').click()
    document.body.append(copy)
    document.body.classList.add('wr-printing')
  })
  const direct=await restored.pdf({format:'A4',preferCSSPageSize:true,printBackground:true})
  assert.equal((await PDFDocument.load(direct)).getPageCount(),5)
  if(process.env.ARTIFACTS){
    const {writeFile}=await import('node:fs/promises')
    await writeFile(resolve(process.env.ARTIFACTS,'complete.pdf'),pdf)
    await writeFile(resolve(process.env.ARTIFACTS,'direct.pdf'),direct)
    await writeFile(resolve(process.env.ARTIFACTS,'complete.html'),exported)
    await writeFile(resolve(process.env.ARTIFACTS,'complete.json'),fullJSON)
    await long.locator('#wr-structure').evaluate(el=>el.scrollIntoView())
    await long.screenshot({path:resolve(process.env.ARTIFACTS,'guide-mobile.png')})
  }
  console.log('Full manuscript passed. Outline, contents, subsection, table, letter, reference, page breaks, JSON restore, 375px and five-page offline PDF.')
  for(const [id,text] of [['row-id','Sample v1'],['unit','seats'],['method','Six tables with four seats each. Remove the seats used by 21 people.'],['expected','3'],['action','PRIVATE']])await a.fill('#wr-'+id,text)
  const task=await down(a,'issue')
  assert.doesNotMatch(task.toString(),/expected|PRIVATE|observed/)
  await use(b,'open-task',task)
  await b.waitForFunction(()=>document.querySelector('#wr-unit').value==='seats')
  await b.fill('#wr-working','6 × 4 = 24, subtract 21.')
  await b.fill('#wr-observed','2')
  await b.fill('#wr-expected','3')
  await b.click('#wr-compare-row')
  assert.match(await b.innerText('#wr-rerun-status'),/Self-check, peer check pending/)
  assert.match(await b.innerText('#wr-rerun-status'),/Outside tolerance/)
  await b.fill('#wr-observed','3')
  assert(await b.isDisabled('#wr-row-log'))
  await b.selectOption('#wr-role','peer')
  const reply=await down(b,'reply')
  assert.doesNotMatch(reply.toString(),/expected|PRIVATE/)
  await fit(b)
  await a.fill('#wr-row-id','Different run')
  await use(a,'open-reply',reply)
  await a.waitForFunction(()=>document.querySelector('#wr-load-status').textContent.includes('matching task'))
  await a.fill('#wr-row-id','Sample v1')
  await a.fill('#wr-action','')
  await use(a,'open-reply',reply)
  await a.waitForFunction(()=>document.querySelector('#wr-observed').value==='3')
  await a.click('#wr-compare-row')
  assert.match(await a.innerText('#wr-rerun-status'),/Within tolerance/)
  await a.fill('#wr-action','Check more rows.')
  const log=(await down(a,'row-log')).toString()
  assert.match(log,/Peer check \(declared\)/)
  assert.match(log,/Check more rows/)
  await a.fill('#wr-tolerance','0.1')
  await a.fill('#wr-observed','0.4')
  await a.fill('#wr-expected','0.3')
  await a.click('#wr-compare-row')
  assert.match(await a.innerText('#wr-rerun-status'),/0\.1 seats[\s\S]*Within tolerance/)
  await a.fill('#wr-tolerance','0')
  await a.fill('#wr-observed','1.00000000000000001')
  await a.fill('#wr-expected','1')
  await a.click('#wr-compare-row')
  assert.match(await a.innerText('#wr-rerun-status'),/Outside tolerance/)
  assert.deepEqual(errors,[])
  console.log('Writing handoff checks passed. Draft isolation, two images, captions, offline HTML, editable backup, print isolation, 375px width, task and reply across fresh browsers, version rejection, mismatch and correction.')
}finally{await browser.close()}
