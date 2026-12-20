import template from '../../components/projection/phase.html?raw'
import paths from '../../components/projection/phase-paths.js?raw'
import runtime from '../../components/projection/phase-runtime.js?raw'
import demos from '../../data/phase-scenes.json'
import {sample} from '../../components/projection/phase-paths.js'
import assert from 'node:assert/strict'
export function GET(){
  assert.equal(new Set(demos.map(d=>d[0])).size,8)
  for(const scene of demos){
    assert.equal(scene[9].length,6)
    assert(scene[9].every(([zh,en])=>/[一-鿿]/.test(zh)&&/[a-z]/.test(en)))
    for(const i of [0,1,2])assert(sample(scene,i,...scene[7]).rows.length>1)
  }
  const text=template.replace('@@scenes',()=>JSON.stringify(demos).replaceAll('<','\\u003c'))
    .replace('@@paths',()=>paths).replace('@@runtime',()=>runtime)
  return new Response(text,{headers:{'Content-Type':'text/html; charset=utf-8'}})
}
