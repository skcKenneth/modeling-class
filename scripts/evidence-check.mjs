// Run with --counts before building, or without flags against the built writing page.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {resolve,extname,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {calendar,solve,sweep} from '../src/lib/calendar-lab.mjs'
import {checkCounts} from '../src/lib/writing-evidence.js'
import {base} from '../src/lib/course.mjs'

const model=calendar(7,'A 2 T - 0\nB 1 T+P - 0\nC 1 T A+B 0','T *\nP 2 4 6')
const original=solve(model)
assert.deepEqual(original.choice,[1,4,5])
const expected={
 late:['0','X','0','2','1','0','0','0','0','0','2','0','0','0'],
 early:['0','2','0','2','1','0','0','0','0','0','0','0','0','0']
}
for(const [source,cells] of Object.entries(expected)){
 const data=sweep(model,original,1,source==='late')
 assert.deepEqual(data.cases.map(c=>String(c.delay??'X')),cells)
 assert.equal(data.alreadyOff,4)
 const values={source,total:'14',hit:source==='late'?'10':'11',x:source==='late'?'1':'0'}
 assert.equal(checkCounts(values,cells),'')
 for(const bad of [{total:'13'},{hit:'12'},{x:'2'},{total:'0'},{hit:'-1'},{x:''},{x:'0.5'}])
  assert(checkCounts({...values,...bad},cells))
}
const own={source:'own',total:'5',hit:'3',x:'2',context:'test',notice:'fixed'}
assert.equal(checkCounts(own,[]),'')
for(const bad of [{hit:'4'},{notice:' '},{context:''}])assert(checkCounts({...own,...bad},[]))
console.log('Calendar rows, denominator, no-plan cases, notice rules and custom totals passed.')
if(process.argv.includes('--counts'))process.exit(0)

const root=resolve(process.env.WRITING_DIST||'dist')
const url='http://localhost'+base+'writing/'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const errors=[]
async function open(width,deny=false){
 const p=await browser.newPage({viewport:{width,height:840}})
 p.setDefaultTimeout(8000)
 p.on('pageerror',e=>errors.push(String(e)))
 await p.route('**/*',async route=>{
  const u=new URL(route.request().url())
  if(u.origin!=='http://localhost'||!u.pathname.startsWith(base))return route.abort()
  const file=resolve(root,decodeURIComponent(u.pathname.slice(base.length))+(u.pathname.endsWith('/')?'index.html':''))
  if(!file.startsWith(root+sep))return route.abort()
  const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.woff2':'font/woff2','.svg':'image/svg+xml'}
  try{await route.fulfill({path:file,contentType:mime[extname(file)]})}catch{await route.fulfill({status:404})}
 })
 await p.addInitScript(block=>{
  if(block)Object.defineProperty(window,'sessionStorage',{get(){throw Error('blocked for test')}})
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}})
 },deny)
 await p.goto(url+'#evidence')
 await p.waitForSelector('#evidence[open] #ev-draft:enabled')
 return p
}
const fit=async p=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow')
const fill=async(p,total,hit,x)=>{
 for(const [name,value] of Object.entries({total,hit,x}))await p.fill('#ev-'+name,String(value))
 await p.click('#ev-check')
 return p.innerText('#ev-count')
}
const download=async p=>{
 const [file]=await Promise.all([p.waitForEvent('download'),p.click('#ev-export')])
 return readFile(await file.path(),'utf8')
}
try{
 for(const width of [375,1366]){
  const p=await open(width)
  await p.evaluate(()=>localStorage.setItem('mc:writing:v1:C01:other','SYNTHETIC original'))
  for(const [policy,cells] of Object.entries(expected)){
   await p.selectOption('#ev-case',policy)
   assert.deepEqual(await p.locator('#ev-lab table:visible td').evaluateAll(ts=>ts.map(t=>t.dataset.delay)),cells)
  }
  assert.match(await fill(p,14,11,0),/11 \/ 14/)
  await p.selectOption('#ev-case','late')
  assert.match(await fill(p,13,10,1),/分母/)
  assert.match(await fill(p,14,10,0),/重數 X/)
  assert.match(await fill(p,14,11,1),/通知時間/)
  await p.click('#ev-lock')
  assert(!await p.isVisible('#ev-review'))
  assert.match(await fill(p,14,10,1),/10 \/ 14/)
  await p.fill('#ev-draft','Private first draft')
  await p.click('#ev-lock')
  assert(!await p.isEditable('#ev-draft'))
  await p.click('#ev-copy')
  assert.equal(await p.evaluate(()=>window.copied),undefined)
  await p.selectOption('#ev-mode',width===375?'self':'peer')
  await p.fill('#ev-question','Private challenge')
  await p.fill('#ev-revision','Revised passage only')
  await p.fill('#ev-reason','Private reason')
  await p.click('#ev-copy')
  assert.equal(await p.evaluate(()=>window.copied),'Revised passage only')
  const note=await download(p)
  for(const s of ['Private first draft','Private challenge','Revised passage only','Private reason',width===375?'Self-check only':'Peer feedback received'])assert(note.includes(s),s)
  await p.reload()
  await p.waitForSelector('#ev-question:visible')
  assert.equal(await p.inputValue('#ev-revision'),'Revised passage only')
  await fit(p)
  await p.click('#ev-new')
  assert.equal(await p.inputValue('#ev-draft'),'')
  await p.selectOption('#ev-case','own')
  await p.fill('#ev-context','Synthetic test rows')
  await p.fill('#ev-notice','Before work')
  assert.match(await fill(p,5,3,2),/Arithmetic only/)
  await p.fill('#ev-draft','Another test')
  await p.selectOption('#ev-log','0')
  assert.equal(await p.inputValue('#ev-draft'),'Private first draft')
  assert.equal(await p.evaluate(()=>localStorage.getItem('mc:writing:v1:C01:other')),'SYNTHETIC original')
  assert.equal(await p.getAttribute('#ev-c01','href'),base+'writing/solo/c01/?case=other#practice')
  assert.equal(await p.getAttribute('#ev-paper','href'),base+'writing/solo/competition/?case=other#wr-paper-editor')
  await p.goto(url+'#writing-map')
  await p.waitForSelector('#writing-map[open]')
  await fit(p)
  await p.fill('#wr-search','C15')
  assert(await p.isVisible('#unit-C15'))
  await p.close()
 }
 const p=await open(375,true)
 assert.match(await p.innerText('#ev-save'),/Unsaved/)
 await p.fill('#ev-draft','Synthetic unsaved')
 assert.match(await download(p),/Synthetic unsaved/)
 assert.deepEqual(errors,[])
 console.log('Synthetic mobile and desktop writing, self/peer labels, private export, separate records and blocked storage passed.')
}finally{await browser.close()}
