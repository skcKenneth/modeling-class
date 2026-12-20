import template from '../../components/projection/optima.html?raw'
import model from '../../components/projection/optima-model.js?raw'
import runtime from '../../components/projection/optima-runtime.js?raw'
import demos from '../../data/optima.json'
import {geometry,route} from '../../components/projection/optima-model.js'
import assert from 'node:assert/strict'
export function GET(){
  assert.equal(new Set(demos.map(d=>d[0])).size,6)
  for(const scene of demos){
    assert.equal(scene[9].length,6)
    assert(scene[9].every(([zh,en])=>/[一-鿿]/.test(zh)&&/[a-z]/.test(en)))
    for(const i of [0,1,2]){
      const m=geometry(scene,i)
      assert(route(m,...scene[8]).every(p=>m.row(...p).every(Number.isFinite)))
    }
  }
  const text=template.replace('@@data',()=>JSON.stringify(demos).replaceAll('<','\\u003c'))
    .replace('@@model',()=>model).replace('@@runtime',()=>runtime)
  return new Response(text,{headers:{'Content-Type':'text/html; charset=utf-8'}})
}
