import {readFileSync} from 'node:fs'
import {url} from './course.mjs'
const read=name=>JSON.parse(readFileSync('src/data/inquiry/'+name+'.json','utf8').replace(/^\uFEFF/,''))
export const readings=read('briefs')
export const groups=[
  ['起步與幾何','Getting started','P1 P2 M1 M2 M3'],
  ['取樣和決策','Sampling and decisions','P3 M4 M5'],
  ['資料與程式','Data and code','P4 P5 M6 P6 P7'],
  ['獨立研究','Investigation','G1 G2 G3 G4 G5 G6']
]
const items=[...read('math'),...read('python'),...read('research')]
export const route=groups.flatMap(([, ,ids])=>ids.split(' ')).map(id=>items.find(t=>t.id===id))
export const inquiryLink=id=>url('core/inquiry/'+(id?id.toLowerCase()+'/':''))
export const forUnit=unit=>route.filter(t=>t.unit===unit)
export const forWriting=id=>route.filter(t=>t.writing.includes(id))
