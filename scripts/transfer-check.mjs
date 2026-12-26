// Browser check for the open-problem lab. Run after the site build.
import assert from 'node:assert/strict'
import {readFile,stat,mkdir} from 'node:fs/promises'
import {createServer} from 'node:http'
import {extname,resolve,sep} from 'node:path'
import {PDFDocument} from 'pdf-lib'
import {chromium} from 'playwright-core'
import {briefs} from '../src/data/transfer.mjs'

const [nursery,bus]=briefs
const feasible=nursery.rows.filter(row=>Number(row[1])<=400)
assert.deepEqual(feasible.map(r=>r[0]),['A','B','C'])
for(const [p,expected] of [[.25,[87.5,83.5,86]],[.4,[82.4,83.2,83.6]]]){
  const score=feasible.map(([,cost,mild,hot])=>Math.round((mild*(1-p)+hot*p)*10)/10)
  assert.deepEqual(score,expected)
}
assert.deepEqual(feasible.map(([,cost,mild,hot])=>Math.min(mild,hot)),[62,82,74])
assert.equal(nursery.expected,87.5)
const stops=Object.fromEntries(bus.rows.map(r=>[r[0],r.slice(1)]))
const roads=Object.fromEntries(bus.roads.map(([r,d])=>[r[0]+r.at(-1),d]))
const total=route=>[...route].reduce(([time,count,priority],s,i)=>{
  const [n,m,d]=stops[s]
  const travel=i===0?d:roads[[route[i-1],s].sort().join('')]
  return [time+travel+15+(i===route.length-1?d:0),count+n,priority+m]
},[0,0,0])
assert.deepEqual(['AB','AC','BC'].map(total),[[82,63,15],[89,55,23],[82,50,28]])
assert.deepEqual(['A','B','C'].map(s=>total(s)[0]),[47,59,51])
assert.equal(bus.expected,total('AC')[0])
assert.equal(Math.min(...['ABC','BCA','CAB'].map(s=>total(s)[0])),105)
if(process.argv.includes('--data-only')){
  console.log('Both transfer datasets and decision checks passed.')
  process.exit(0)
}
const root=resolve(process.env.TRANSFER_DIST||'dist')
const prefix='/modeling-class/'
const out=process.env.ARTIFACTS
if(out)await mkdir(out,{recursive:true})
const site=createServer(async(req,res)=>{
  try{
    const pathname=new URL(req.url,'http://127.0.0.1').pathname
    assert(pathname.startsWith(prefix))
    let file=resolve(root,decodeURIComponent(pathname.slice(prefix.length)))
    assert(file.startsWith(root+sep))
    if((await stat(file)).isDirectory())file=resolve(file,'index.html')
    const type={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.woff2':'font/woff2','.csv':'text/csv'}[extname(file)]
    const data=await readFile(file)
    res.writeHead(200,{'Content-Type':type||'application/octet-stream'})
    res.end(data)
  }catch{res.writeHead(404);res.end()}
})
await new Promise(r=>site.listen(0,'127.0.0.1',r))
let browser
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
  const ctx=await browser.newContext()
  const p=await ctx.newPage()
  const failures=[]
  p.on('pageerror',err=>failures.push(String(err)))
  p.on('response',r=>{if(r.status()>=400)failures.push(r.url())})
  p.setDefaultTimeout(6000)
  const addr='http://127.0.0.1:'+site.address().port+prefix+'core/transfer/'
  await p.goto(addr)
  await p.waitForFunction(()=>document.querySelector('#retake').hasAttribute('aria-valuetext'))
  for(const width of [1366,375,320]){
    await p.setViewportSize({width,height:810})
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if(out&&width!==320)await p.screenshot({path:resolve(out,'transfer-'+width+'.png'),fullPage:true})
  }
  await p.focus('#retake')
  for(let i=0;i<5;i++)await p.keyboard.press('ArrowRight')
  assert.match(await p.innerText('#retake-read'),/Tie/)
  await p.keyboard.press('ArrowRight')
  assert.match(await p.innerText('#retake-read'),/Fewer in B/)
  const [file]=await Promise.all([p.waitForEvent('download'),p.click('a[download]')])
  assert.equal((await readFile(await file.path(),'utf8')).trim(),(await readFile('public/'+nursery.file,'utf8')).trim())
  for(const t of briefs){
    const lab=p.locator('#'+t.id)
    const field=k=>lab.locator('[data-note="'+k+'"]')
    const el=k=>lab.locator('[data-'+k+']')
    assert(await el('gate').isVisible())
    await el('lock').click()
    assert(await el('gate').isVisible())
    await el('hint').click()
    assert(await el('hint').isHidden())
    assert(await el('review').isHidden())
    for(const k of ['goal','rule','choice'])await field(k).fill(k+'-'+t.id)
    await el('lock').click()
    assert(await field('goal').evaluate(x=>x.readOnly))
    await el('hint').click()
    await el('hint').click()
    assert(await el('hint').isHidden())
    assert(await el('anchor').isHidden())
    await el('probe').fill('999')
    await el('test').click()
    assert(await el('retry').isVisible())
    await el('anchor').locator('summary').click()
    assert(await el('anchor').locator('p').first().isVisible())
    await el('probe').fill(String(t.expected))
    await el('test').click()
    assert.match(await el('probe-message').innerText(),/matches/)
    assert(await el('retry').isHidden())
    await field('english').fill('What should we do?')
    await field('revision').fill('Revised-'+t.id)
    await p.reload()
    assert.equal(await field('choice').inputValue(),'choice-'+t.id)
    assert.equal(await field('revision').inputValue(),'Revised-'+t.id)
    assert.match(await el('probe-message').innerText(),/matches/)
    const [record]=await Promise.all([p.waitForEvent('download'),el('download').click()])
    const txt=await readFile(await record.path(),'utf8')
    for(const s of ['choice-'+t.id,'Revised-'+t.id,'What should we do?'])assert(txt.includes(s))
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  await p.setViewportSize({width:1280,height:860})
  const pdf=await p.pdf({format:'A4',path:out?resolve(out,'transfer-blank.pdf'):undefined})
  const count=(await PDFDocument.load(pdf)).getPageCount()
  assert.equal(count,2)
  assert.deepEqual(failures,[])
  console.log('Transfer lab passed at 1366/375/320 px. Both attempts, exports and two blank A4 pages checked.')
}finally{await browser?.close();site.close()}
