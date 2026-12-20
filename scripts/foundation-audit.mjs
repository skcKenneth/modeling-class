import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
import {refs,old,units,chapters,available,content,tasks,keyFor,byUnit,unitPath,legacyItems} from '../src/lib/foundation.mjs'
import {byId,colors,base} from '../src/lib/course.mjs'
import {groups,chaptersOnly,chapterParts,practicePath,practiceBook,relatedGroups,trainingChapters} from '../src/lib/practice.mjs'

const sizes={G:[4,5,4,4,5,3,6,5,4,7,7,5,4,5,5],J:[8,10,9,8,10,9,8,9,8,6]}
const distinct=(xs,label)=>assert.equal(new Set(xs).size,xs.length,'Duplicate '+label)
export async function checkFoundation({get,pair,py,record}){
 const ids=units.map(u=>u.id)
 assert.equal(chapters.length,15)
 assert.deepEqual([1,2,3,4].map(i=>units.filter(u=>u.stage===i).length),[9,37,6,6])
 assert.equal(new Set(colors.map(c=>c[2])).size,chapters.length)
 distinct(ids,'unit')
 for(const ch of chapters){
   pair(ch.title,'chapter '+ch.id)
   ch.units.forEach((u,i)=>{assert.equal(u.id,ch.id+'.'+(i+1));pair(u.title,u.id)})
 }
 const expected=Object.entries(sizes).flatMap(([k,size])=>size.flatMap((s,i)=>Array.from({length:s},(_,j)=>k+(i+1)+'.'+(j+1))))
 assert.deepEqual(refs.map(r=>r.book+r.section).sort(),expected.sort())
 for(const r of refs){assert(ids.includes(r.unit));pair(r.title,r.book+r.section)}
 assert.equal(refs.filter(x=>!x.extension).length,100)
 assert.equal(Object.keys(old).length,41)
 for(const [k,dest] of Object.entries(old)){
   assert(dest.length>0&&dest.every(id=>ids.includes(id)),k)
   if(!byId[k]){
     for(const lang of ['','zh/'])get('legacy/'+lang+'teaching/modeling-workshop/'+k+'/index.html')
   }
 }
 assert.equal(content.length,available.length,'Unknown or duplicate foundation unit')
 const intro='foundation/start/guided-start.ipynb'
 assert(get('core/index.html').includes(base+intro))
 const starter=readFileSync('dist/'+intro)
 assert.equal(hash(starter),JSON.parse(get('foundation/start/notebook.json')).sha256)
 assert(JSON.parse(starter).cells.every(c=>!c.outputs?.length))
 assert.equal(get('core/books/index.html').match(/data-book=/g)?.length,158)
 const taskIds=[],prompts=[],totals={units:0,examples:0,regular:0,extra:0,capstones:0,snippets:0}
 for(const unit of available){
   const l=byUnit[unit.id],id=keyFor(unit.id)
   assert(!byId[id])
   const path=unitPath(unit.id)
   const html=get(path.slice(base.length)+'index.html')
   assert(html.includes('data-id="'+id+'"'))
   for(const mode of ['present','read','lab'])assert(html.includes('id="'+mode+'"'),id+' '+mode)
   assert(!/"(teacher|solution|solutions|answer|answers|answerKey|private)"\s*:/i.test(JSON.stringify(l)),id)
   for(const v of [l.title,l.lead,l.explore,...l.theory,...l.proof,...(l.extension||[]),l.lab,l.check])pair(v,id)
   const dir='foundation/'+l.id+'/'
   const pack=JSON.parse(get(dir+'pack.json'))
   assert.equal(pack.unit,l.id)
   assert.equal(hash(JSON.stringify(l)),pack.source,'Recompile out-of-date teaching pack '+id)
   const nbFile=dir+'guided-'+l.id+'.ipynb'
   const nbData=readFileSync('dist/'+nbFile)
   const nb=JSON.parse(nbData), report=JSON.parse(get(dir+'notebook.json'))
   assert(html.includes('href="'+base+nbFile+'"')&&html.includes('data-down="ipynb"'),id+' notebook downloads')
   assert.equal(hash(nbData),report.sha256,id+' changed after kernel validation')
   assert.equal(nb.nbformat,4)
   assert.equal(nb.metadata.modeling.unit,l.id)
   assert.equal(nb.cells.length,report.cells)
   distinct(nb.cells.map(c=>c.id),id+' cell identifier')
   const code=nb.cells.filter(c=>c.cell_type==='code')
   assert.equal(code.length,report.executed)
   assert(code.every(c=>c.outputs.length===0&&c.execution_count===null),id+' student copy must open clean')
   assert.equal(code.find(c=>c.id==='reference-code').source.join('').trim(),l.code.trim())
   const experiment=JSON.parse(readFileSync('scripts/notebooks/'+String(unit.chapter).padStart(2,'0')+'.json','utf8').replace(/^\uFEFF/,''))[l.id]
   for(const [tag,k] of [['inputs','control'],['calculation','compute']])
     assert.equal(code.find(c=>c.id===tag).source.join('').trim(),experiment[k].trim())
   const textByCell=Object.fromEntries(nb.cells.map(c=>[c.id,c.source.join('')]))
   for(const [tag,k] of [['prediction','predict'],['parameters','change'],['reference-reading','baseline'],['rule','bridge'],['transfer','challenge'],['interpretation','interpret'],['pitfall','pitfall']]){
     if(!experiment[k]&&k==='bridge')continue
     assert(experiment[k].every(s=>textByCell[tag].includes(s)),id+' stale lab guidance '+k)
   }
   if(/["']xy["']/.test(l.code))assert(textByCell.reference.includes('xy 1 4'),id+' missing coordinate guide')
   assert(!/(teacher|answerKey|solution|modeling-class-ops|[A-Za-z]:\\\\Users\\\\)/i.test(JSON.stringify(nb.metadata)),id+' notebook privacy')
   for(const doc of ['beamer-'+l.id+'.pdf','lecture-notes-'+l.id+'.pdf','latex-'+l.id+'.zip']){
     assert(html.includes('href="'+base+dir+doc+'"'),id+' missing download '+doc)
     const data=readFileSync('dist/'+dir+doc)
     assert.equal(hash(data),pack.files[doc],doc)
     assert(data.subarray(0,5).toString().startsWith(doc.endsWith('.pdf')?'%PDF-':'PK'),doc)
   }
   assert(l.concepts.length&&l.theory.length&&l.proof.length,id)
   for(const c of l.concepts){pair(c.name,id);pair(c.example,id)}
   const items=tasks(l)
   for(const task of items){
     pair(task.prompt,task.id);pair(task.hint,task.id)
     taskIds.push(task.id);prompts.push(task.prompt[0].trim())
     assert(html.includes('data-task="'+task.id+'"')&&html.includes('data-slot="'+task.id+'"'),task.id)
   }
   const regular=items.filter(t=>['now','later','capstone'].includes(t.type)).length
   assert.equal(regular,2*l.concepts.length+1,id)
   totals.units++;totals.examples+=l.concepts.length;totals.regular+=regular;totals.extra+=items.length-regular;totals.capstones++
   const ns=py.toPy({__name__:'__main__'}),lines=[]
   py.setStdout({batched:s=>lines.push(s)})
   try {const r=await py.runPythonAsync(l.code,{globals:ns});r?.destroy?.();assert(lines.length,id+' empty output');totals.snippets++}
   finally{ns.destroy()}
   record.push({id,path,chapter:unit.chapter,sub:[],tasks:items.map(t=>t.id)})
 }
 distinct(taskIds,'task ID');distinct(prompts,'practice prompt')
 const bank=get('core/practice/index.html')
 const bankIds=[]
 const bookIndex=get('core/books/index.html')
 const sourceLinks=[...refs,...trainingChapters.map(n=>({book:'J',section:n+'.T'}))]
 const indexed=new Set()
 for(const {book,section} of sourceLinks){
   const related=relatedGroups(book,section)
   if(!related.length)continue
   assert(bookIndex.includes('href="'+practiceBook(book,section)+'"'),book+' '+section+' missing practice link')
   for(const t of related)indexed.add(t.id)
 }
 for(const t of groups){
   if(/^(?:G5-\d+\.|J-)/.test(t.id))assert(indexed.has(t.id),t.id+' not in book index')
   assert(bank.includes('href="'+practicePath(t)+'"'),t.id+' missing from practice list')
   const doc=get('core/practice/'+t.id+'/index.html')
   assert(doc.includes('href="'+unitPath(t.unit)+'"'),t.id+' lesson link')
   for(const question of [t,...t.parts]){
     pair(question.prompt,question.id)
     pair(question.hint,question.id)
     bankIds.push(question.id)
     assert(doc.includes('data-entry="'+question.id+'"'),question.id)
   }
 }
 distinct([...bankIds,...taskIds],'student exercise ID')
 totals.textbookProblems=groups.length
 totals.textbookParts=bankIds.length-groups.length
 totals.chapterProblems=chaptersOnly.length
 totals.chapterParts=chapterParts
 totals.chapterNotebooks=1+totals.units+chaptersOnly.filter(t=>t.notebook).length
 assert.deepEqual([totals.chapterProblems,totals.chapterParts,totals.chapterNotebooks],[970,651,253])
 assert.equal(indexed.size,chaptersOnly.length)
 assert(archiveCount(bank,'main')===totals.chapterProblems&&archiveCount(bank,'archive')===groups.length-totals.chapterProblems)
 function archiveCount(html,scope){return html.split('data-collection="'+scope+'"').length-1}
 assert.equal(hash(get('core/arrivals.html')),hash(readFileSync('public/core/arrivals.html')))
 console.log('Foundation checks',totals)
 return {...totals,planned:ids.length,sourceSections:refs.length,legacyLinks:Object.keys(old).length}
}
