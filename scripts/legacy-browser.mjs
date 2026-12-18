// node scripts/legacy-browser.mjs <hub/dist> [course/dist | public]
// Uses the existing Playwright Chromium install, or set CHROMIUM_PATH.
import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {readFile, stat} from 'node:fs/promises'
import {resolve, sep, extname} from 'node:path'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
const root = fileURLToPath(new URL('../', import.meta.url))
const hub = resolve(process.argv[2])
const course = resolve(process.argv[3] || root + 'public')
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
const problems = []
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH}).catch(e=>{server.close();throw e})
try {
  const desktop = Object.entries(manifest.redirects)
  const mobile = Object.entries(manifest.redirects)
  async function test(width) {
    const page = await browser.newPage({viewport:{width,height:870}})
    page.setDefaultTimeout(15000)
    page.on('pageerror',e=>problems.push([page.url(),String(e)]))
    page.on('response',r=>{if(r.status()>=400)problems.push([r.status(),r.url()])})
    const pending = width < 800 ? mobile : desktop
    while (pending.length) {
      const [src,dst] = pending.shift()
      await page.goto(host+src+'?seed=11&session=ignore#main', {waitUntil:'commit'})
      await page.waitForURL(url=>url.pathname===dst, {waitUntil:'load'})
      const url = new URL(page.url())
      assert.equal(url.searchParams.get('seed'),'11')
      assert(!url.searchParams.has('session'))
      assert.equal(url.hash,'#main')
      if(dst===base){
        assert.equal(await page.locator('main#main .hero').count(),1)
        await page.goto(host+src,{waitUntil:'commit'})
        await page.waitForURL(host+base,{waitUntil:'load'})
        await page.goto(host+src+'#learning-map',{waitUntil:'commit'})
        await page.waitForURL(host+base+'legacy'+src+'#learning-map',{waitUntil:'load'})
        assert.equal(await page.locator('#learning-map').count(),1)
      }
      assert.equal(await page.locator('.mc-archive a').getAttribute('href'),base)
      const wide = await page.evaluate(()=>document.documentElement.scrollWidth - innerWidth)
      if(wide>2) problems.push([src,'overflow '+wide+' at '+width])
      if(/\/modeling-workshop\/[^/]+\/$/.test(src) && !src.endsWith('/sources/')){
        await page.waitForSelector('[data-init]:enabled', {state:'attached'})
        const tab = page.locator('[data-tab-button="code"]')
        if(await tab.isVisible()) await tab.click()
        await page.locator('[data-enable-editor]').click()
        await page.waitForSelector('.cm-editor',{state:'attached'})
      } else if(/\/(model-laboratory|frontier-model-studio)\/$/.test(src)){
        const input = page.locator('input[type="range"]').first()
        const value = await input.inputValue()
        await input.press('ArrowRight')
        assert.notEqual(await input.inputValue(),value)
      }
      if(width>800 && src.endsWith('/modeling-workshop/')){
        const alt = src.startsWith('/zh/') ? src.slice(3) : '/zh' + src
        await page.locator('[data-language-switch]').click()
        await page.waitForURL(url=>url.pathname===base+'legacy'+alt)
      }
    }
    await page.close()
  }
  await Promise.all([test(390),test(1280),test(390),test(1280)])
  for(const width of [390,1280]){
    const page=await browser.newPage({viewport:{width,height:870}})
    for(const lang of ['','zh/']){
      for(const route of ['','search/']){
        await page.goto(host+'/'+lang+route)
        if(!route)assert.equal(await page.locator('#modelling .kc-entry').getAttribute('href'),base)
        if(await page.locator('.kc-toggle').isVisible())await page.click('.kc-toggle')
        await page.locator('#primary-nav a').filter({hasText:/Mathematical modelling|數學建模/}).click()
        await page.waitForURL(host+base)
        assert.equal(await page.locator('main .hero').count(),1)
      }
      for(const suffix of ['#modeling-workshop','?audience=modeling','?audience=modelling']){
        await page.goto(host+'/'+lang+'teaching/'+suffix,{waitUntil:'commit'})
        await page.waitForURL(host+base)
      }
    }
    await page.close()
  }
  assert.deepEqual(problems,[])
  console.log('All 92 legacy redirects loaded twice. Language, query, anchor, workshop editor and slider checks passed.')
  if (process.env.CHECK_DRAFTS==='1') {
    const {checkDrafts} = await import('./legacy-records.mjs')
    await checkDrafts({root, browser, course, hub, host, manifest})
  }
} finally { await browser.close(); server.close() }

