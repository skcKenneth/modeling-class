import books from '../data/handouts.json' with {type:'json'}
import {url} from './course.mjs'

export const collections=[
 ['數學先修','Maths foundations'],['建模基礎','Modeling foundations'],
 ['歷屆賽題','Past problems'],['英文寫作與範文','Writing and annotated papers'],
 ['探究與程式實作','Inquiry and programming'],['複習講義與實驗','Review and workshops'],
 ['最優化','Optimization'],['常微分方程建模','Differential equations'],
 ['動力系統','Dynamical systems'],['數值方法與誤差分析','Numerical methods'],
 ['空間建模與偏微分方程','Spatial modeling and PDEs'],['研究專題','Research projects']
].map((title,i)=>{
 const id=String(i+1).padStart(2,'0')
 return {id,title,books:books.filter(b=>b.group===id)}
})
export const bookUrl=b=>url('handouts/'+b.group+'/'+b.id+'.pdf')
const jumps=new Map()
for(const book of books){
 if(book.id==='c14-exercises')continue
 for(const [code,page] of book.lessons){
  const key=book.group==='01'?'maths-'+code:code
  if(jumps.has(key))throw Error('Duplicate lesson in print catalogue: '+key)
  jumps.set(key,{href:bookUrl(book)+'#page='+page,page})
 }
}
export const pageFor=key=>jumps.get(key)
