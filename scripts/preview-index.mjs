import {lessons,link} from '../src/lib/course.mjs'
import {available,byUnit,unitPath} from '../src/lib/foundation.mjs'
function catalogue(lang){
 const k=lang==='zh'?0:1
 const item=(lesson,path)=>[path,lesson.id+' · '+lesson.title[k],lesson.lead[k].replaceAll('$',''),'course']
 return [...lessons.map(l=>item(l,link(l.id))),...available.map(u=>item(byUnit[u.id],unitPath(u.id)))]
}
import {mkdirSync,existsSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const site='modeling-class'
export function previewIndex(revision){
 for(const lang of ['zh','en']){
  const rows=catalogue(lang)
  assert(rows.length>0 && new Set(rows.map(r=>r[0])).size===rows.length,'Missing or duplicate search records')
  for(const [path,title,summary] of rows){
   assert(path.startsWith('/'+site+'/') && !path.includes('..') && title?.trim() && summary?.trim(),path)
   assert(existsSync('dist/'+path.slice(site.length+2)+'index.html'),path)
  }
  const dir='dist/'+(lang==='zh'?'zh/':'')+'search/'
  mkdirSync(dir,{recursive:true})
  writeFileSync(dir+'preview.json',JSON.stringify({schema:1,site,lang,revision,rows}))
 }
}
