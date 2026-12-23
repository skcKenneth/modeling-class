import assert from 'node:assert/strict'
import {units} from '../../src/lib/writing.mjs'

// Isolated from the graded lesson route. Only synthetic work enters the browser.
export async function independent({pageFor,go,fit,download,shot}){
 const routes=['competition','research',...units.map(u=>u.id.toLowerCase())]
 await Promise.all([375,1366].map(async width=>{
   const page=await pageFor(width,812)
   for(const route of routes){
     await go(page,'writing/solo/'+route+'/')
     await fit(page)
     assert.equal(await page.locator('#wr-compare,#wr-explain,#wr-project,[data-key],.wr-part,a[href*="/writing/paper/"],a[href*="/writing/trial/"]').count(),0)
     if(route.length===3){
       await page.waitForSelector('#wr-editor:visible')
       await page.click('[data-option="0"]')
       assert.match(await page.textContent('#wr-verdict'),/Choice recorded/)
       await page.evaluate(()=>document.querySelectorAll('details').forEach(el=>el.open=true))
       await fit(page)
       if(route==='c13'&&width===375)await shot(page,'solo-c13-phone')
     }else{
       await page.click('#wr-reveal')
       await fit(page)
       assert.equal(await page.locator('[data-part]').count(),24)
     }
   }
   await page.close()
 }))
 const p=await pageFor()
 await go(p,'writing/solo/r05/')
 const search=p.locator('[data-search-source]')
 await search.locator('input').fill('no-matching-study-999')
 await search.locator('button[data-find]').click()
 await p.waitForFunction(()=>document.querySelector('[data-search-source] output').textContent.includes('0 / 48'))
 await search.locator('input').fill('REBOOK')
 await search.locator('button[data-find]').click()
 await search.locator('li').first().waitFor()
 const log=(await download(p,'[data-log]')).buffer.toString()
 assert(log.includes('no-matching-study-999')&&log.includes('REBOOK')&&log.includes('0 results')&&log.includes('C11'))
 await search.scrollIntoViewIfNeeded()
 await shot(p,'course-search')
 await go(p,'writing/solo/c01/')
 await p.click('[data-option="1"]')
 await p.fill('[data-save=edit]','My original sentence.')
 await p.fill('[data-save=draft]','PRIVATE old draft')
 await p.reload()
 assert.equal(await p.inputValue('[data-save=edit]'),'My original sentence.')
 assert.equal(await p.getAttribute('[data-option="1"]','aria-pressed'),'true')
 await p.click('#wr-backups summary')
 const record=JSON.parse((await download(p,'#wr-export')).buffer)
 delete record.fields.choice
 delete record.fields.edit
 await p.setInputFiles('#wr-import',{name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(record))})
 await p.click('#wr-confirm')
 assert.equal(await p.inputValue('[data-save=draft]'),'PRIVATE old draft')
 assert.equal(await p.inputValue('[data-save=edit]'),'')
 await p.click('[data-project=team]')
 await p.fill('[data-save=title]','Synthetic title')
 await p.fill('[data-save=revision]','My question.')
 await p.fill('[data-save=feedback]','PRIVATE comments')
 await p.locator('[data-sibling]').last().click()
 await p.waitForSelector('#wr-editor:visible')
 assert.equal(await p.inputValue('[data-save=title]'),'Synthetic title')
 await p.fill('[data-save=revision]','Evidence.')
 await go(p,'writing/solo/c18/?case=team')
 await p.fill('[data-save=title]','Synthetic title')
 await p.fill('[data-save=revision]','My summary.')
 await p.locator('[data-folder]').first().click()
 await p.click('#wr-reveal')
 await p.selectOption('#wr-title','Synthetic title')
 await p.locator('[data-part] input:enabled').evaluateAll(els=>els.forEach(b=>b.click()))
 await p.click('#wr-compose')
 const text=await p.inputValue('#wr-article')
 assert.match(text,/## Summary[\s\S]*My summary\.[\s\S]*My question\.[\s\S]*Evidence\./)
 assert.doesNotMatch(text,/PRIVATE|Synthetic title/)
 await p.fill('#wr-article','# Test paper\n\n'+text+'\n\n<em>Literal text</em>')
 assert.equal(await p.locator('#wr-reading em').count(),0)
 await p.click('#wr-compose')
 assert.match(await p.textContent('#wr-writing-status'),/clear/)
 const md=(await download(p,'#wr-manuscript')).buffer.toString()
 assert.equal(md,await p.inputValue('#wr-article'))
 await p.emulateMedia({media:'print'})
 const result=await p.evaluate(()=>{
  let printed
  window.print=()=>{printed=document.body.innerText}
  document.querySelector('#wr-print').click()
  return printed
 })
 assert(result.includes('Test paper')&&result.includes('My summary.')&&!/PRIVATE|My project drafts/.test(result))
 await p.emulateMedia({media:'screen'})
 await p.close()
 console.log('Independent mode OK. 50 routes at both widths, search, private backups, previous schema, project transfer, manuscript order and print isolation.')
}
