import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import template from '../../components/projection/sketch.html?raw'
import samples from '../../data/sketch-117.json'
import {groups} from '../../lib/practice.mjs'

// Bind each trace to the exact student exercise and notebook that produced it.
export function GET(){
  const ids=new Set()
  const data=samples.map(({notebookHash,...q})=>{
    const task=groups.find(t=>t.id===q.id)
    assert(task?.notebook && task.unit==='10.3' && !ids.has(q.id))
    ids.add(q.id)
    assert(q.x.every((x,i)=>Number.isFinite(x)&&(!i||x>q.x[i-1])))
    assert(q.levels.length===3 && q.y.length===3 && q.stages.length===6)
    assert(q.y.every(a=>a.length===q.x.length && a.every(n=>n===null||Number.isFinite(n))))
    assert(!q.ref||q.ref.length===q.x.length)
    const raw=readFileSync('public/foundation/practice/'+q.id+'.ipynb')
    assert.equal(createHash('sha256').update(raw).digest('hex'),notebookHash,
      'Refresh the recorded demonstration and all three runs for '+q.id)
    const book=JSON.parse(raw)
    assert.equal(book.metadata.modeling.exercise,q.id)
    assert(book.cells.every(c=>!c.outputs?.length && c.execution_count==null))
    return {...q,ipynb:raw.toString('base64')}
  })
  assert.equal(ids.size,7)
  const json=JSON.stringify(data).replaceAll('<','\\u003c')
  return new Response(template.replace('__DATA__',()=>json),{headers:{'Content-Type':'text/html; charset=utf-8'}})
}
