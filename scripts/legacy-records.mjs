// Only synthetic drafts in a fresh context. Set CHECK_DRAFTS=1 on legacy-browser.mjs.
// This stage executes the six original Python demos via their pinned public CDN.
import {execFileSync} from 'node:child_process'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const utf8 = 'utf8'
const marker = slug => 'Synthetic migration QA: ' + slug
const link = slug => '/teaching/modeling-workshop/' + slug + '/'
const contentType = {html:'text/html; charset=utf-8',js:'text/javascript',mjs:'text/javascript',
  json:'application/json',css:'text/css',svg:'image/svg+xml',png:'image/png',woff2:'font/woff2'}
async function download(page,selector) {
  const [item] = await Promise.all([page.waitForEvent('download'),page.locator(selector).click()])
  const buffer = await readFile(await item.path())
  return {buffer, name:item.suggestedFilename(), mimeType:'application/json', json:JSON.parse(buffer)}
}
async function confirm(page) {
  return download(page,'[data-confirm-dialog] [value="confirm"]')
}
async function ready(page) {
  await page.waitForSelector('[data-init]:enabled', {state:'attached'})
}
export async function checkDrafts({browser, course, hub, host, manifest}) {
  const revision = manifest.source.match(/\/tree\/([a-f0-9]{40})\//)[1]
  const folder = resolve(course,'resources/modeling-workshop')
  const slugs = JSON.parse(await readFile(resolve(folder,'manifest.json'))).slugs
  const context = await browser.newContext({viewport:{width:1330,height:900},acceptDownloads:true})
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  const faults = []
  page.on('pageerror',e=>faults.push(String(e)))
  page.on('requestfailed',r=>{if(!r.failure().errorText.includes('ERR_ABORTED'))console.log('Network',r.url(),r.failure().errorText)})
  const source = new Map()
  const drafts = new Map()
  const data = key => page.locator('[data-'+key+']')
  const answer = page.locator('[data-answer="observe"]')
  const code = data('code')
  const showReference = async () => {
    if(!await data('use-reference').isVisible()) await page.locator('details:has([data-use-reference]) > summary').click()
  }
  const report = []
  // Reproduce old paths without copying the blog or consulting its working tree.
  await page.route(host+'/**',async route=>{
    const path = new URL(route.request().url()).pathname
    const key = 'public'+path+(path.endsWith('/')?'index.html':'')
    assert(/^public\/[\w./-]+$/.test(key) && !key.includes('..'))
    if(!source.has(key)) source.set(key,execFileSync('git',['-C',resolve(hub,'..'),'show',revision+':'+key],{maxBuffer:2**22}))
    await route.fulfill({body:source.get(key),contentType:contentType[key.split('.').pop()]||'application/octet-stream'})
  })
  for(const slug of slugs) {
    await page.goto(host+link(slug))
    await ready(page)
    await answer.fill(marker(slug))
    const modified = (await code.inputValue())+'\n# '+marker(slug)+'\n'
    await code.fill(modified)
    const exportFile = await download(page,'[data-export="json"]')
    assert.equal(exportFile.json.answers.observe,marker(slug))
    assert.equal(exportFile.json.code,modified)
    drafts.set(slug,exportFile)
    console.log('Saved original draft',slug)
  }
  await page.unrouteAll({behavior:'wait'})
  for(const slug of slugs) {
    const previous = drafts.get(slug)
    const old = '/zh'+link(slug)
    await page.goto(host+old,{waitUntil:'commit'})
    await page.waitForURL(host+manifest.redirects[old])
    await ready(page)
    assert.equal(await answer.inputValue(),marker(slug))
    assert.equal(await code.inputValue(),previous.json.code)
    await data('reset-code').click()
    assert.notEqual(await code.inputValue(),previous.json.code)
    await showReference()
    await data('restore-code').click()
    assert.equal(await code.inputValue(),previous.json.code)
    await data('reset-lesson').click()
    const backup = await confirm(page)
    assert.equal(backup.json.answers.observe,marker(slug))
    await page.waitForFunction(()=>!document.querySelector('[data-answer="observe"]').value)
    const {name,buffer,mimeType}=previous
    await data('import').setInputFiles({name,buffer,mimeType})
    await confirm(page)
    await page.waitForFunction(()=>document.querySelector('[data-answer="observe"]').value.length>0)
    assert.equal(await answer.inputValue(),marker(slug))
    assert.equal(await code.inputValue(),previous.json.code)
    assert(await data('run').isDisabled())
    await showReference()
    await data('use-reference').click()
    const ref = JSON.parse(await readFile(resolve(folder,slug,'exercise.json'),utf8)).reference
    assert.equal(await code.inputValue(),ref)
    await data('restore-code').click()
    assert.equal(await code.inputValue(),previous.json.code)
    await data('use-reference').click()
    console.log('Draft retained, JSON restore and code restore OK',slug)
    if(process.env.WORKSHOP_OFFLINE==='1') continue
    await data('init').click()
    await page.waitForFunction(()=> !document.querySelector('[data-run]').disabled ||
      !document.querySelector('[data-init]').disabled,undefined,{timeout:180000})
    if(await data('run').isDisabled()) throw Error('Python init: '+await data('console').textContent())
    await data('run').click()
    await page.waitForFunction(()=> !document.querySelector('[data-compare]').disabled ||
      !document.querySelector('[data-init]').disabled || !document.querySelector('[data-run]').disabled,
      undefined,{timeout:40000})
    if(await data('compare').isDisabled()) throw Error('Python run: '+await data('console').textContent())
    await data('compare').click()
    await page.waitForSelector('[data-compare-dialog][open]')
    await page.keyboard.press('Escape')
    const result = (await download(page,'[data-export="json"]')).json.lastRun.result
    const baseline = JSON.parse(await readFile(resolve(folder,slug,'baseline.json')))
    assert.equal(result.slug,slug)
    assert.deepEqual(result.params,baseline.params)
    assert.equal(result.seed,baseline.seed)
    assert.deepEqual(result.checks.map(x=>x.passed),baseline.checks.map(x=>x.passed))
    assert.deepEqual(Object.keys(result.metrics).sort(),Object.keys(baseline.metrics).sort())
    let delta=0
    for(const [key,val] of Object.entries(result.metrics)) {
      const target=baseline.metrics[key]
      if(typeof val!=='number') assert.equal(val,target)
      else delta=Math.max(delta,Math.abs(val-target)/Math.max(1,Math.abs(target)))
    }
    report.push({slug,checks:result.checks.length,metrics:Object.keys(result.metrics).length,delta})
    console.log(JSON.stringify(report.at(-1)))
    await page.reload()
    await ready(page)
    assert.equal(await answer.inputValue(),marker(slug))
    assert.equal(await code.inputValue(),ref)
    await data('reset-lesson').click()
    await confirm(page)
    await data('import').setInputFiles({name,buffer,mimeType})
    await confirm(page)
    await page.waitForFunction(()=>document.querySelector('[data-answer="observe"]').value.length>0)
    assert.equal(await code.inputValue(),previous.json.code)
  }
  await context.close()
  assert.deepEqual(faults,[])
  for(const {slug,delta} of report) assert(delta<1e-5,slug+' differs from the original baseline')
  console.log('Synthetic same-origin records verified:',slugs.length,'Python runs verified:',report.length)
}

