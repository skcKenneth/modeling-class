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
// Hide only the measured outcomes during prediction. Keep all inputs visible.
// The measurements are student data, independent of hints and teacher solutions.
// [calibration rows, test rows, columns, predicted columns at the right].
const reservedRows={
 'G5-2.1-P-12':[3,1], 'G5-2.1-P-17':[4,3],
 'G5-2.3-P-07':[3,2], 'G5-2.3-P-09':[3,4],
 'G5-2.4-P-02':[1,3], 'G5-2.5-J-01':[2,2],
 'G5-3.1-P-05':[4,2,2],
 'G5-3.4-P-04':[4,2,2],
 'G5-4.1-P-11':[10,2,2], 'G5-4.1-J-01':[15,3,2],
 'G5-4.2-P-04':[14,3,2],
 'G5-4.3-P-04':[7,1,2], 'G5-4.3-P-09':[5,1,2], 'G5-4.3-P-12':[8,3,4,3],
 'G5-4.4-P-04':[8,3,2], 'G5-4.4-P-05':[12,1,2],
 'G5-4.4-J-01':[4,3,2], 'G5-4.4-J-02':[23,3,2],
 // The three independent calibration tables live in parts a, b and c.
 'G5-3.2-P-02':[0,3,2]
}
function splitObservations(t){
 if(t.id==='J-10.T-Q01'){
   // Each round records the beam action followed by the screen action.
   const round=/[WN][CS]/g
   const [holdout,english]=t.prompt.map(line=>line.match(round)||[])
   if(holdout.length!==4||holdout.join()!==english.join())throw Error('Check game log '+t.id)
   const prompt=t.prompt.map(line=>line.replace(round,'□□'))
   const checkObservation=[
     '按次序逐輪比對雙方行動，再按表重算得分。分開記錄行動相符和得分相符的次數。',
     'Compare the actions in order, then recompute the scores from the table. Count action matches and score matches separately.'
   ]
   return {...t,prompt,holdout,checkObservation}
 }
 if(!reservedRows[t.id])return t
 const [train,n,columns=3,targets=1]=reservedRows[t.id]
 const value=String.raw`\d+(?:\.\d+)?`
 const row=new RegExp('\\('+Array(columns).fill(value).join(',')+'\\)','g')
 const all=t.prompt.map(s=>s.match(row)||[])
 if(all[0].length!==n+train||all[0].join()!==all[1].join())throw Error('Check observation pairs '+t.id)
 const holdout=all[0].slice(-n)
 const prompt=t.prompt.map(s=>{
   let index=0
   return s.replace(row,full=>{
     if(++index<=train)return full
     const fields=full.slice(1,-1).split(',')
     return '('+fields.fill('?',columns-targets).join(',')+')'
   })
 })
 const checkObservation=t.unit.startsWith('6.')
   ? ['逐列以實際值減預測值求殘差。保留原來的預測，在修訂欄解釋偏差。','Subtract the prediction from the observation in each row. Keep the original forecasts and explain the residuals in your revision.']
   : ['逐列用預測值減去實際值。保留原來的預測，在修訂欄解釋誤差。','Subtract each observation from the corresponding prediction. Keep your original forecasts and explain the errors in your revision.']
 return {...t,prompt,holdout,checkObservation}
}
// Keep exercises before projects in each section, independent of authoring batches.
const order=new Intl.Collator('en',{numeric:true})
const bookKey=t=>t.id.replace('-J-','-Z-')
export const groups=tasks.filter(t=>!t.parent)
 .sort((a,b)=>order.compare(bookKey(a),bookKey(b)))
 .map(t=>{
   const file='foundation/practice/'+t.id+'.ipynb'
   const entry={...splitObservations(t),parts:descendants(t),notebook:null}
   if(!existsSync('public/'+file))return entry
   const doc=JSON.parse(readFileSync('public/'+file,'utf8'))
   const meta=doc.metadata.modeling
   const code=doc.cells.filter(c=>c.cell_type==='code')
   const src=doc.cells[0].source
   const title=(Array.isArray(src)?src.join(''):src).match(/^# (.+)\r?\n### (.+)$/m)
   if(meta?.unit!==t.unit||meta.exercise!==t.id||!title||!code.length||
      code.some(c=>c.execution_count!==null||c.outputs?.length!==0))
     throw Error('Check notebook title, unit, exercise and outputs for '+t.id)
   return {...entry,notebook:url(file),labTitle:title.slice(1)}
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
