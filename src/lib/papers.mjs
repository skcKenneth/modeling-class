// IDs stay stable and reveal no subject. Never put method tags in a blind link.
import {url} from './course.mjs'
import {papers} from '../data/past-papers.mjs'
export {papers}
export const paperLink = id => url('core/papers/'+id+'/')
export const selectPaper = (key,stage='solo') => papers.find(p=>p.key===key && p.stage===stage)
export const paperPath = (key,stage='solo') => paperLink(selectPaper(key,stage).id)
export const paperCatalogue = papers
 .filter(p=>p.stage==='solo')
 .map(({id,key})=>({
  id,href:paperLink(id),
  title:(key==='team'?['三人限時真題','Timed team paper']:key==='report'?['英文短報告','Short report']:['獨立真題','Independent paper'])
    .map(t=>t+' · '+id.toUpperCase())
 })).sort((a,b)=>a.id.localeCompare(b.id))
