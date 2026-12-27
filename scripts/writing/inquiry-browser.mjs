// Tests run in fresh browser contexts. Use only simulated work with the optional records directory.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {readFile,stat,mkdir} from 'node:fs/promises'
import {resolve,sep,extname} from 'node:path'
import {base} from '../../src/lib/course.mjs'
import {route} from '../../src/lib/inquiry.mjs'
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
const download=async(p,selector)=>{
  const [file]=await Promise.all([p.waitForEvent('download'),p.click(selector)])
  const path=await file.path()
  return {name:file.suggestedFilename(),buffer:await readFile(path)}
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
  const records=process.env.LESSON_RECORDS
  const labs=route.map(t=>'core/inquiry/'+t.id.toLowerCase()+'/')
  const pages=['core/inquiry/',...labs,...new Set(route.map(t=>'core/unit/'+t.unit+'/'))]
  assert.equal(route.length,19)
  assert.equal(new Set(labs).size,19)
  const execute=async(action,where)=>{
    await p.click('#iq-'+action)
    await p.waitForFunction(selector=>!document.querySelector('#iq-run').disabled&&document.querySelector(selector).textContent.length,where,{timeout:95000})
    return p.textContent(where)
  }
  for(const page of [await pageFor(375,812),p]){
    for(const path of ['','core/','writing/','core/inquiry/']){
      await go(page,path)
      await fit(page)
      if(path===''){
        assert.equal(await page.locator('#resume').count(),1)
        assert.equal(await page.locator('header .navlinks a[href="'+base+'core/"]').count(),1)
        continue
      }
      const steps=await page.locator('.course-path a').evaluateAll(links=>links.map(a=>a.pathname+a.hash))
      assert.deepEqual(steps,['core/#foundations','core/inquiry/','writing/#competition','writing/#research'].map(route=>base+route))
      if(path==='core/'){
        assert.equal(await page.locator('#archive + .listing > a').count(),8)
        assert.equal(await page.locator('.unit-row:visible').count(),58)
        await page.click('a[href="#archive"]')
        await page.click('#archive a[href="#foundations"]')
        await page.fill('#unit-filter','xyz_no_match')
        assert.equal(await page.locator('.unit-row:visible').count(),0)
        await page.fill('#unit-filter','')
        assert.equal(await page.locator('.unit-row:visible').count(),58)
        await go(page,path)
      }
      if(path==='writing/'){
        await page.fill('#wr-search','xyz_no_match')
        await page.click('.course-path a[href$="#research"]')
        await page.waitForSelector('#research:visible')
        assert.equal(await page.inputValue('#wr-search'),'')
        await go(page,path)
      }
      await shot(page,'route-'+page.viewportSize().width+'-'+(path.split('/').at(-2)||'home'))
    }
    for(const path of pages){
      await go(page,path)
      await page.evaluate(()=>document.querySelectorAll('.iq details,#fieldwork details').forEach(d=>d.open=true))
      await fit(page)
      if(path.includes('core/unit/'))assert(await page.isVisible('#fieldwork'))
      if(['core/inquiry/','core/inquiry/p4/','core/inquiry/m4/','core/inquiry/g3/'].includes(path))await shot(page,'field-'+page.viewportSize().width+'-'+path.split('/').at(-2))
    }
    console.log(pages.length,'routes at',page.viewportSize().width)
  }
  for(const [index,t] of route.entries()){
    await go(p,labs[index])
    await p.waitForSelector('[data-task="'+t.id+'"]')
    const record=records?JSON.parse((await readFile(resolve(records,t.id+'.json'),'utf8')).replace(/^\uFEFF/,'')):null
    for(const key of ['work','check','skills','english'])await p.fill('[data-field='+key+']',record?record[key]:'Synthetic '+key)
    if(t.code){
      const demo=await execute('try','#iq-demo')
      assert(demo.includes('Run finished'),demo)
      const first=await execute('test','#iq-output')
      assert(!first.includes('passed'),t.id+' starter passed')
      if(records){
        const code=(await readFile(resolve(records,t.id+'.py'),'utf8')).replace(/^\uFEFF/,'')
        await p.fill('[data-field=code]',code)
        const result=await execute('test','#iq-output')
        assert(result.includes('Selected tests passed'),t.id+' '+result)
      }
    }
    const doc=JSON.parse((await download(p,'#iq-download')).buffer)
    assert.equal(doc.unit,t.id)
    await p.reload()
    assert.equal(await p.inputValue('[data-field=work]'),doc.fields.work.replaceAll('\r\n','\n'))
    console.log('Checked',t.id)
  }
  await go(p,'core/inquiry/')
  await p.fill('#iq-query','PRCP')
  assert.equal(await p.locator('[data-reading]:visible').count(),1)
  await p.fill('#iq-query','')
  await p.check('[data-field=load]')
  await p.fill('[data-field=code]',"print(len(OBS.strip().splitlines()))")
  const result=await execute('run','#iq-output')
  assert.match(result,/361/,result)
  const code=(await download(p,'#iq-python')).buffer.toString()
  assert(code.includes('site,month,days,values'))
  await p.fill('[data-field=code]','for i in range(1000000000):\n    x = i')
  await p.click('#iq-run')
  await p.click('#iq-stop')
  assert.match(await p.textContent('#iq-output'),/Stopped/)
  await p.fill('[data-field=code]','print(42)')
  assert.match(await execute('run','#iq-output'),/42/)
  await p.uncheck('[data-field=load]')
  assert(!(await download(p,'#iq-python')).buffer.toString().includes('site,month'))
  await p.fill('[data-field=code]',"for i in range(13000):\n    print(i)")
  assert.match(await execute('run','#iq-output'),/Middle omitted/)
  const numbers=(await download(p,'#iq-log')).buffer.toString().trim().split('\n')
  assert.equal(numbers.length,13000)
  assert(numbers.every((n,i)=>String(i)===n))
  await p.fill('[data-field=code]',"print('x' * 4000002)")
  assert.match(await execute('run','#iq-output'),/Output truncated/)
  assert((await download(p,'#iq-log')).buffer.toString().includes('INCOMPLETE OUTPUT'))
  await p.fill('[data-field=code]','print(42)')
  assert(await p.isDisabled('#iq-log'))
  for(const [project,name] of [['R','study'],['C','pans']]){
    await p.click('[data-project="'+project+'"]')
    await p.waitForSelector('[data-project="'+project+'"][aria-current]')
    assert.equal(await p.inputValue('[data-field=code]'),project==='C'?'print(42)':'')
    const script=records?await readFile(resolve(records,name+'.py'),'utf8'):'print("'+name+'")'
    const expected=records?await readFile(resolve(records,'../checks/expected-'+name+'.txt'),'utf8'):name
    if(project==='R')await p.check('[data-field=load]')
    await p.fill('[data-field=code]',script.replace(/^\uFEFF/,''))
    const response=await execute('run','#iq-output')
    assert(response.includes('Run finished'),response.slice(0,320))
    const normalize=s=>s.replace(/^\uFEFF/,'').replaceAll('\r','').trim()
    const actual=normalize((await download(p,'#iq-log')).buffer.toString())
    const lines=normalize(expected)
    assert(actual===lines,name+' output differs at '+Array.from(lines).findIndex((v,i)=>actual[i]!==v))
    const exported=JSON.parse((await download(p,'#iq-download')).buffer)
    assert.equal(normalize(exported.lastOutput.slice(exported.lastOutput.indexOf('\n')+1)),actual)
    if(actual.length>24000)assert(response.includes('Middle omitted'))
    assert.equal(exported.fields.load,project==='R')
    await p.reload()
    assert.equal(await p.inputValue('[data-field=code]'),exported.fields.code)
    console.log(project,name,'matched',actual.split('\n').length,'lines')
  }
  await p.click('[data-project=R]')
  await p.waitForSelector('[data-project=R][aria-current]')
  assert(await p.isChecked('[data-field=load]'))
  assert(!(await p.inputValue('[data-field=code]')).includes('print(42)'))
  assert.deepEqual(errors,[])
  console.log('Passed demo runs, exercise checks, local work, CSV, stop and restart',records?'with student records':'using synthetic notes')
}finally{await browser.close();server?.close()}
