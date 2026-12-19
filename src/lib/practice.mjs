import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {url} from './course.mjs'
import {byUnit} from './foundation.mjs'

const dir='src/data/practice'
const tasks=readdirSync(dir).filter(p=>p.endsWith('.json')).sort()
 .flatMap(p=>JSON.parse(readFileSync(dir+'/'+p,'utf8')))
const all=new Map(tasks.map(t=>[t.id,t]))
const parts=new Map()
export const kinds={practice:'練習 · Practice',open:'開放題 · Open problem',comprehensive:'綜合題 · Synthesis'}
if(all.size!==tasks.length)throw Error('Duplicate practice identifiers')
for(const t of tasks){
 if(!/^(G5|J)-[a-zA-Z0-9._-]+$/.test(t.id)||!byUnit[t.unit]||!Object.hasOwn(kinds,t.type)||
   Object.keys(t).sort().join()!=='hint,id,parent,prompt,type,unit'||
   [t.prompt,t.hint].some(pair=>pair.length!==2||pair.some(s=>typeof s!=='string'||!s.trim())))
   throw Error('Invalid exercise '+t.id)
 if(t.parent){
   if(all.get(t.parent)?.unit!==t.unit)throw Error('Missing parent '+t.id)
   if(!parts.has(t.parent))parts.set(t.parent,[])
   parts.get(t.parent).push(t)
 }
}
export function descendants(t){return (parts.get(t.id)||[]).flatMap(child=>[child,...descendants(child)])}
// Keep exercises before projects in each section, independent of authoring batches.
const order=new Intl.Collator('en',{numeric:true})
const bookKey=t=>t.id.replace('-J-','-Z-')
export const groups=tasks.filter(t=>!t.parent)
 .sort((a,b)=>order.compare(bookKey(a),bookKey(b)))
 .map(t=>{
   const file='foundation/practice/'+t.id+'.ipynb'
   return {...t,parts:descendants(t),notebook:existsSync('public/'+file)?url(file):null}
 })
if(groups.reduce((n,t)=>n+1+t.parts.length,0)!==tasks.length)throw Error('Detached practice components')
export const practicePath=t=>url('core/practice/'+t.id+'/')
export const practiceUnit=id=>url('core/practice/?unit='+encodeURIComponent(id))
export function practicePrefix(book,section){
 const key=section.split('.').map(s=>/^\d+$/.test(s)?s.padStart(2,'0'):s).join('.')
 return book==='J'?'J-'+key+'-':'G5-'+section+'-'
}
export const practiceBook=(book,section)=>url('core/practice/?q='+encodeURIComponent(practicePrefix(book,section)))
export const relatedGroups=(book,section)=>groups.filter(t=>t.id.startsWith(practicePrefix(book,section)))
export const trainingChapters=[...new Set(groups.flatMap(t=>{
 const match=t.id.match(/^J-(\d+)\.T-/)
 return match?[Number(match[1])]:[]
}))].sort((a,b)=>a-b)
