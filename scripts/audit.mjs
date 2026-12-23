import {previewIndex} from './preview-index.mjs'
import {readFileSync as read,writeFileSync as write,statSync,existsSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {lessons,collections,base,index,colors,books,fmt,link,opt} from '../src/lib/course.mjs'
import {loadPyodide} from 'pyodide'
import {resolve,sep} from 'node:path'
import {checkWriting} from './writing/audit.mjs'
import {checkFoundation} from './foundation-audit.mjs'
import {route as inquiry, readings as sources} from '../src/lib/inquiry.mjs'
import {checkElectives,checkExperiment} from './elective-audit.mjs'
const files=readdirSync('dist',{recursive:true}).filter(f=>statSync('dist/'+f).isFile()).map(f=>f.replaceAll('\\','/'))
const all=new Set(files),html=files.filter(f=>f.endsWith('/index.html')||f==='index.html')
const cover=new Set(),ids=new Set(),urls=new Set(),record=[],texts=new Map()
const origin='https://skckenneth.github.io'
const count=filter=>[...cover].filter(id=>filter.test(id)).length
const get=path=>{if(!texts.has(path))texts.set(path,read('dist/'+path,'utf8'));return texts.get(path)}
let bilingual=0,refs=0
const pair=(x,id)=>{
 assert(Array.isArray(x)&&x.length===2&&x.every(t=>typeof t==='string'&&t.trim().length>0),id)
 for(const t of x){assert.equal((t.match(/\$/g)||[]).length%2,0,id+' unmatched $');fmt(t)}
 bilingual++
}
const urlset=html.map(x=>origin+base+x.replace(/index\.html$/,'')).sort()
for(const file of files){
 // Only the existing public bilingual classroom guide may use this archived pathname.
 const guide=/^legacy\/(?:zh\/)?teaching\/classroom-packs\/mixing-tank\/teacher\/index\.html$/.test(file)
 assert(guide||!/teacher|[.]env|answer[-_]key|engineering.optimization.*pdf/i.test(file),'Excluded artifact '+file)
 if(file.endsWith('.html')&&!file.startsWith('legacy/')){
  const text=get(file)
  assert(!/C:[/\\]Users|modeling-class-ops|教師專用|教師詳解|獨立題答案|katex-error/.test(text),file)
  for(const m of text.matchAll(/\s(?:href|src)="([^"]+)"/g)){
    if(!m[1].startsWith(base)&&!m[1].startsWith('#'))continue
    const u=new URL(m[1],origin+base+file)
    let dest=decodeURI(u.pathname.slice(base.length));if(dest.endsWith('/')||!dest)dest+='index.html'
    assert(all.has(dest),file+' -> '+dest)
    if(u.hash&&dest.endsWith('.html'))assert(get(dest).includes('id="'+u.hash.slice(1)+'"'),file+' -> '+u.hash)
    refs++
  }
 }
}
for(const l of lessons){
 assert(!ids.has(l.id)&&!urls.has(l.route),l.id);ids.add(l.id);urls.add(l.route)
 for(const field of ['answer','answers','solution','solutions','teacher','key'])assert(!(field in l),l.id+' private')
 for(const x of [l.title,l.lead,...l.steps,l.example,l.exercise,l.hint,...(l.checks||[])])pair(x,l.id)
 assert(l.steps.length>=2,l.id)
 if(l.section)cover.add(l.id)
 const body=get(l.route+'index.html')
 for(const id of ['lab','present','read','code','run','result'])assert(body.includes('id="'+id+'"'),l.id+' '+id)
 for(const s of l.sub){
  assert(index[s.id]&&s.id.startsWith(l.id+'.')&&!cover.has(s.id)&&body.includes('id="s-'+s.id+'"'),s.id)
  cover.add(s.id);pair(s.title,s.id);pair(s.text,s.id);pair(s.depth,s.id)
 }
 if(l.book)for(const d of Object.values(l.book.documents)){
  assert.equal(createHash('sha256').update(read('dist/resources/mathematical-modeling-lecture-materials/'+d.file)).digest('hex'),d.sha256)
 }
 assert(body.includes('data-down="ipynb"')&&body.includes('data-mode="lab"'))
 record.push({id:l.id,path:link(l.id),chapter:l.chapter,sub:l.sub.map(s=>s.id),pages:l.section?[l.section.page,l.section.pdf]:undefined,...(l.elective?{track:l.group,slot:l.slot+1}:{})})
}
const electives=checkElectives(get,pair)
for(const id of Object.keys(index)){
 if(/^(\d+|B|C)$|[.](references|problems)$/.test(id))continue
 assert(cover.has(id),'Missing '+id)
}
for(const b of books)assert(ids.has(b.id),b.id)
assert.equal(collections.core.length,8);assert.equal(collections[0].length,8)
assert.equal(new Set(colors.map(c=>c[2])).size,15)
assert.equal(count(/^\d+\.\d+$/),146);assert.equal(count(/^\d+\.\d+\.\d+$/),160)
assert.equal(count(/^\d+\.review$/),14)
assert.equal(collections.appendix.length,11)
const uniquePaths=new Map(lessons.map(l=>[l.id,link(l.id)]))
const mixed=[{id:'sample:2',route:'demo/2/'},...lessons.toReversed()]
for(const l of mixed.slice(1))assert.equal(base+l.route,uniquePaths.get(l.id))
const engine=JSON.parse(read('dist/engine/origin.json'))
assert(engine.cached,'Missing numpy wheel')
const py=await loadPyodide({indexURL:resolve('dist/engine')+sep})
await py.loadPackage('numpy')
let snippets=0
for(const l of lessons){
 if(l.elective&&l.slot!==2) continue // One experiment is shared by all three lessons of a chapter.
 const ns=py.toPy({__name__:'__main__'});let lines=[]
 py.setStdout({batched:s=>lines.push(s)})
 try{const r=await py.runPythonAsync(l.code,{globals:ns});r?.destroy?.();assert(lines.length,l.id+' no text output');if(l.elective)checkExperiment(l,lines);snippets++}
 catch(e){console.error(l.id,String(e));process.exit(1)}
 finally{ns.destroy()}
}
write('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urlset.map(u=>'<url><loc>'+u+'</loc></url>').join('\n')+'\n</urlset>')
const foundation=await checkFoundation({get,pair,py,record})
const counts={lessons:record.length,core:collections.core.length,units:books.length,prep:collections[0].length,sections:146,subsections:160,reviews:14,appendix:collections.appendix.length,bilingual,refs,snippets:snippets+foundation.snippets,pages:html.length,foundation}
counts.electives=electives
counts.writing=await checkWriting({get})
assert.equal(new Set(inquiry.map(t=>t.id)).size,19)
for(const t of inquiry){
 const page=get('core/inquiry/'+t.id.toLowerCase()+'/index.html')
 assert(page.includes('data-task="'+t.id+'"'),t.id)
 assert(get('core/unit/'+t.unit+'/index.html').includes('id="fieldwork"'),t.unit)
 for(const value of [t.title,t.goal,t.practice,t.check,...t.steps,t.example])pair(value,t.id)
 assert(t.frame&&t.steps.length>=5,t.id)
 if(t.id.startsWith('P'))assert(t.tests&&t.code&&t.starter&&page.includes('id="iq-test"'),t.id)
}
for(const source of sources)for(const value of [source.title,...source.body])pair(value,source.id)
assert(get('core/inquiry/index.html').includes('id="iq-log"'))
const monthly=get('inquiry/observations.csv').trim().split(/\r?\n/).slice(1)
assert.equal(monthly.length,360)
assert.equal(new Set(monthly.map(s=>s.split(',').slice(0,2).join(','))).size,360)
for(const row of monthly){
 const [site,month,days,values]=row.split(',')
 assert.equal(values.split(' ').length,Number(days),site+' '+month)
}
assert.equal(read('dist/inquiry/practice-book.pdf').subarray(0,4).toString(),'%PDF')
counts.inquiry={labs:inquiry.length,readings:sources.length,stationMonths:monthly.length}
counts.bilingual=bilingual
previewIndex(process.env.GITHUB_SHA||'local')
write('dist/release.json',JSON.stringify({revision:process.env.GITHUB_SHA||'local',counts,lessons:record},null,2))
console.log('Release checks passed',counts)
