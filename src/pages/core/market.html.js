import template from '../../components/projection/market.html?raw'
import model from '../../components/projection/market-model.js?raw'
import runtime from '../../components/projection/market-runtime.js?raw'
import scenes from '../../data/market.json'
import {experiment,knobs} from '../../components/projection/market-model.js'
import assert from 'node:assert/strict'
export function GET(){
  assert.deepEqual(scenes.map(s=>s[0]),Object.keys(knobs))
  for(const scene of scenes){
    assert.equal(scene[9].length,6)
    assert(scene[9].every(([zh,en])=>/[一-鿿]/.test(zh)&&/[a-z]/.test(en)))
    assert.equal(scene[8].length,knobs[scene[0]].length)
    for(const level of [0,1,2]){
      const m=experiment(scene,{level,values:scene[8]})
      for(let i=0;i<=m.last;i++)assert(m.at(i).every(Number.isFinite))
    }
  }
  const text=template.replace('@@data',()=>JSON.stringify(scenes).replaceAll('<','\\u003c'))
    .replace('@@model',()=>model).replace('@@runtime',()=>runtime)
  return new Response(text,{headers:{'Content-Type':'text/html; charset=utf-8'}})
}
