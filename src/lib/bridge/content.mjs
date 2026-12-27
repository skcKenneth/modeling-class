import b from './b.mjs'
import d from './d.mjs'
import c from './c.mjs'
import l from './l.mjs'
import p from './p.mjs'
import {rows} from './map.mjs'

const bank={b,d,c,l,p}
for(const [key,list] of Object.entries(bank)){
 if(list.length!==rows.filter(([id])=>id.startsWith(key)).length)throw Error('Check lesson count for '+key)
}
export function getLesson(id){
 const record=bank[id[0]][Number(id.slice(1))-1]
 const lesson={code:record.code}
 for(const field of ['ask','idea','hint','work','pitfall','change','try','answer']){
  const pair=record[field].split('|')
  if(pair.length!==2||pair.some(s=>!s.trim()))throw Error(id+' '+field)
  lesson[field]=pair
 }
 return lesson
}
