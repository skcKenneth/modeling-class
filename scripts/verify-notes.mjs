/** Validate exactly the published student inventory. Run with --live to compare
 * the deployed PDFs to the built copies, including their hashes, after Pages deploys. */
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, relative } from 'node:path'
import { base } from '../src/lib/course.mjs'

const root = 'dist/notes-files/'
const live = process.argv.includes('--live')
const site = 'https://skckenneth.github.io' + base
const digest = data => createHash('sha256').update(data).digest('hex')
const catalog = JSON.parse(readFileSync(root+'index.json'))
const list = JSON.parse(readFileSync(root+'files.json'))
const figurePages = JSON.parse(readFileSync('src/lib/notes-figures.json'))
assert.equal(String(catalog.rev),'3','Expected revision 3 of the illustrated notes')
const versions = ['zh-class','zh-study','en-class','en-study']
const ids = new Set(), chapters = new Set(), books = new Set()
const probes = new Map()
const assertMatch = (name, bytes) => {
  const item = list[name]
  assert(item, name)
  assert(bytes.subarray(0,5).equals(Buffer.from('%PDF-')), name)
  assert.equal(bytes.length, item.bytes, name)
  assert.equal(digest(bytes),item.sha256,name)
}
for (const {id,course,chapter,route,pages} of catalog.items) {
  assert(!ids.has(id) && catalog.courses[course] && id.startsWith(course+'-'), id)
  assert(/^[a-z0-9A-Z.-]+$/.test(id))
  ids.add(id)
  chapters.add(course+'-ch'+chapter)
  books.add(course+'-book')
  const html=readFileSync('dist/'+route+'index.html','utf8')
  const link=base+'notes/?id='+id
  assert(html.includes(link),link)
  probes.set(route,link)
  assert.deepEqual(Object.keys(pages).sort(),[...versions].sort())
  assert(Number.isInteger(figurePages[id]) && figurePages[id]>0, 'Missing figure page for '+id)
  for(const name of versions){
    assert.equal(pages[name],list[name+'/'+id+'.pdf']?.pages,id)
    assert(figurePages[id]<=pages[name], 'Figure outside '+name+' '+id)
  }
}
assert.deepEqual([ids.size,chapters.size,books.size],[401,85,6])
assert.deepEqual(Object.keys(figurePages).sort(),[...ids].sort())
const pdfs=versions.flatMap(v=>[...ids,...chapters,...books].map(id=>v+'/'+id+'.pdf'))
assert.equal(pdfs.length,1968)
assert.deepEqual(Object.keys(list).sort(),[...pdfs].sort())
const builtFiles = readdirSync(root,{recursive:true,withFileTypes:true})
  .filter(x=>x.isFile())
  .map(x=>relative(root,join(x.parentPath,x.name)).replaceAll('\\','/'))
assert.deepEqual(builtFiles.sort(),[...pdfs,'files.json','index.json'].sort())
for(const file of pdfs) assertMatch(file,readFileSync(root+file))
console.log('Verified 401 course links and 1,968 local student PDFs including 85 chapter sets.')
if(live){
  const jobs=[...probes.keys(), 'notes/', 'notes-files/index.json','notes-files/files.json',...pdfs.map(f=>'notes-files/'+f)]
  const failures=[]
  let next=0,done=0,total=0
  async function worker(){
    while(next<jobs.length){
      const key=jobs[next++]
      for(let attempt=0;attempt<4;attempt++){
        try{
          const r=await fetch(site+key,{signal:AbortSignal.timeout(45000)})
          if(!r.ok)throw Error('HTTP '+r.status)
          const bytes=Buffer.from(await r.arrayBuffer())
          if(key.endsWith('.pdf'))assertMatch(key.slice(12),bytes)
          else if(key.endsWith('.json'))assert.equal(digest(bytes),digest(readFileSync('dist/'+key)))
          else assert(bytes.toString('utf8').includes(probes.get(key) || 'id="paper"'),key)
          total+=bytes.length
          break
        }catch(err){
          if(attempt===3)failures.push([key,String(err).slice(0,180)])
          else await new Promise(resolve=>setTimeout(resolve,950*2**attempt))
        }
      }
      if(++done%250===0)console.log({done,total,failed:failures.length})
    }
  }
  await Promise.all(Array.from({length:7},worker))
  console.log(JSON.stringify({done,total,failures:failures.slice(0,50)}))
  assert.equal(failures.length,0)
}
