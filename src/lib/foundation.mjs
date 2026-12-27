import {existsSync, readFileSync, readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {url,byId} from './course.mjs'
const data = p => JSON.parse(readFileSync('src/data/'+p,'utf8').replace(/^\uFEFF/,''))
export const {chapters,refs,old}=data('foundation-map.json')
export const stages=[
  ['建模入門','First steps','用一張圖和一段短程式說明你的決定。','Explain a decision with one figure and a short program.'],
  ['系統化建模方法','Methods','從問題選擇方法，推導、實作，再用另一種方法核對。','Choose a method, derive it, implement it and check it independently.'],
  ['綜合建模實戰','Independent investigation','用真實資料分章寫作，互評並修訂。個人全文選修。','Write and revise sections using real data and peer review. An individual paper is optional.'],
  ['競賽訓練','Contest practice','交換角色、合寫論文，為整個方案答辯。','Rotate roles, write together and defend the team’s recommendation.']
]
export const units=chapters.flatMap(c=>c.units.map(u=>({...u,chapter:c.id,stage:c.stage})))
const files=existsSync('src/data/foundation') ? readdirSync('src/data/foundation').filter(f=>/^\d\d\.json$/.test(f)).sort() : []
export const content=files.flatMap(f=>data('foundation/'+f))
export const byUnit=Object.fromEntries(content.map(l=>[l.id,l]))
export const available=units.filter(u=>byUnit[u.id])
// Class, self-study and library share these additions. Preserve the old bundles.
const activities={
 '9.2':[{role:'notebook',step:'check',label:['木工核對','Workshop check'],ext:'IPYNB',file:'workshop.ipynb',folder:'activities/9.2/'}]
}
export function handouts(id){
 const root='foundation/'+id+'/',manifest='public/'+root+'pack.json'
 if(!existsSync(manifest))return []
 const pack=JSON.parse(readFileSync(manifest,'utf8'))
 return [
  {role:'slides',step:'present',label:['課堂投影片','Beamer'],ext:'PDF',pages:pack.pages.beamer,file:'beamer-'+id+'.pdf'},
  {role:'lecture',step:'example',label:['大學式講義','Lecture Notes'],ext:'PDF',pages:pack.pages['lecture-notes'],file:'lecture-notes-'+id+'.pdf'},
  {role:'notebook',step:'lab',label:['導學實驗','Jupyter Notebook'],ext:'IPYNB',file:'guided-'+id+'.ipynb'},
  {role:'source',step:'lab',label:['可編輯原檔','LaTeX + Python'],ext:'ZIP',file:'latex-'+id+'.zip'},
  ...(activities[id]??[])
 ].map(doc=>{
   const path=(doc.folder??root)+doc.file
   const version=pack.files[doc.file]??createHash('sha256').update(readFileSync('public/'+path)).digest('hex')
   return {...doc,unit:id,lang:'bilingual',optional:true,version,href:url(path)}
 })
}
export const unitPath=id=>url('core/unit/'+id+'/')
export const keyFor=id=>'foundation-'+id
export const anchor=id=>byUnit[id]?unitPath(id):url('core/#unit-'+id)
export const sources={G:'Giordano, Fox & Horton · 5e',J:'姜啟源、謝金星、葉俊 · Jiang, Xie & Ye · 5e'}
export const taskNames={now:['即時練習','Try it'],later:['延後變式','Revisit'],repair:['補底','Extra support'],stretch:['挑戰','Stretch'],capstone:['單元綜合題','Unit challenge']}
export function tasks(l){
 const entries=type=>l.concepts.map((c,i)=>({id:l.id+'-'+(i+1)+'-'+type,type,n:i+1,...c[type]}))
 return [...entries('now'),...entries('later'),{id:l.id+'-capstone',type:'capstone',...l.capstone},...entries('repair'),...entries('stretch')]
}
export const legacyItems=id=>Object.keys(old).filter(k=>old[k].includes(id)).map(k=>byId[k]?
 {name:byId[k].title.join(' · '),href:url(byId[k].route)}:
 {name:'工坊 · '+k,href:url('legacy/zh/teaching/modeling-workshop/'+k+'/'),en:url('legacy/teaching/modeling-workshop/'+k+'/')})
