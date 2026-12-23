import {units, steps, soloLink} from '../../../lib/writing.mjs'
export function GET(){
 const rows=units.map(u=>({id:u.id,url:soloLink(u.id),title:u.title,text:[...u.task,...steps[u.id].build]}))
 return new Response(JSON.stringify(rows),{headers:{'Content-Type':'application/json; charset=utf-8'}})
}
