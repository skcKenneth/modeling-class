import {map,rows} from '../../../lib/bridge/map.mjs'
import {getLesson} from '../../../lib/bridge/content.mjs'
export function getStaticPaths(){return rows.map(([id])=>({params:{id}}))}
export function GET({params:{id}}){
 const l=getLesson(id)
 const note=(...lines)=>({cell_type:'markdown',metadata:{},source:[lines.flat().join('\n\n')]})
 const code=source=>({cell_type:'code',metadata:{},execution_count:null,outputs:[],source:[source]})
 return new Response(JSON.stringify({
  nbformat:4,nbformat_minor:4,metadata:{kernelspec:{name:'python3',display_name:'Python 3',language:'python'}},
  cells:[note('# '+id.toUpperCase()+' · '+map[id].title.join(' / '),l.ask,'先預測並手算 · Predict and calculate by hand first.'),
    code('# My prediction / 我的預測'),note(l.idea,l.work),code(l.code),note(l.change),code(l.code),
    note('## 新情境 · Independent task',l.try),code('# Method, checks, limitations / 方法、覆核與限制')]
 },null,2),{headers:{'Content-Type':'application/x-ipynb+json'}})
}
