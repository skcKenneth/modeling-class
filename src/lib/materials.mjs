// Generated from the live course inventories. Keep the two numbering systems distinct.
import {readFileSync} from 'node:fs'
import {url,base,legacy,lessons} from './course.mjs'
import {handouts,unitPath,byUnit} from './foundation.mjs'
import {groups,practicePath,kinds} from './practice.mjs'
import {route,inquiryLink} from './inquiry.mjs'
import {chapterList,packLink,soloLink,unitLink} from './writing.mjs'
import {pathBooks} from '../data/study-path.mjs'
import {paperCatalogue} from './papers.mjs'
const notes=JSON.parse(readFileSync('public/notes-files/index.json','utf8'))
export const sections={start:['自學及比賽','Independent work & contests'],core:notes.courses.core,iq:['建模實作','Modeling practice'],problems:['課本改編題','Textbook practice'],C:['比賽論文','Competition writing'],R:['科研論文','Research writing'],opt:notes.courses.opt,ode:notes.courses.ode,ds:notes.courses.ds,nm:notes.courses.nm,pde:notes.courses.pde,reading:['講座、補充及原有基礎','Lectures & earlier lessons'],workshop:['原有工坊及實驗','Workshops & labs']}
const rows=[]
sections.papers=['正式歷屆真題','Official past problems']
const plain=s=>s.replaceAll('$','').replace(/\s+/g,' ').trim()
const brief=(s,n)=>s.length>n?s.slice(0,n).trim()+'…':s
function add(section,id,title,href,extra=[],tags=[],note=''){
 if(!sections[section]||!href.startsWith(base)||!title[0]||!title[1])throw Error('Catalogue '+section+' '+id)
 const item={section,id,title:title.map(plain),href,extra,tags:plain(tags.join(' '))}
 if(note)item.note=note
 rows.push(item)
}
for(const b of pathBooks)add('start',b.key,b.name,url(b.open[0]),[['學生分冊 PDF',url(b.extract)],[b.next[1]+' · '+b.next[2],url(b.next[0])]],b.need)
for(const [id,z,e,path] of [
 ['first','建模自學路線','First project','core/start/#path'],['trial','陌生題練習','Unseen problems','core/transfer/'],['sky','校園觀星日','Stargazing Day','library/#stargazing'],['lab','停工、期限與重新排程','Disruption and scheduling','core/calendar/'],['IMMC','由真題到交卷','From brief to submission','core/contest/'],['case','五科共用案例 · 沖洗','Flushing challenge','cases/flushing/'],['draft','比較兩個方案的英文修訂','Write a comparison','writing/?evidence=pair#evidence'],['books','按書找課','Book index','core/books/'],['practice','專題實驗室','Project lab','core/inquiry/#work'],['notes','各科上堂版與課後版講義','Class and review notes','notes/'],['contest-paper','比賽論文編輯器','Competition paper editor','writing/solo/competition/?case=other#wr-paper-editor'],['research-paper','科研論文編輯器','Research paper editor','writing/solo/research/?case=new#wr-paper-editor']
])add('start',id,[z,e],url(path))
for(const t of notes.items){
 const core=t.course==='core'
 const v=core?byUnit[t.number]:lessons.find(l=>l.route===t.route)
 if(!v||v.title[0]!==t.title[0])throw Error('Unmatched note '+t.id)
 const docs=core?handouts(t.number):[]
 const extra=docs.map(doc=>[doc.label.join(' · '),doc.href])
 const sub=v.sub?.flatMap(s=>[s.id,...s.title])||[]
 add(t.course,t.number,t.title,url(t.route),extra,[t.id,...sub,...(v.lead||[]),'手寫講義 notes 課後 上堂',core?'beamer python ipynb 投影片':''],t.id)
 if(core)rows.at(-1).resources=docs.map(({role,step,version,lang,optional,href})=>({role,step,version,lang,optional,href}))
}
for(const [i,t] of route.entries()){
 add('iq',t.id,t.title,inquiryLink(t.id),[['基礎 · Unit '+t.unit,unitPath(t.unit)],['實作冊 · PDF p. '+(2+2*i),url('inquiry/practice-book.pdf#page='+(2+2*i))]],[...t.goal,...t.practice,t.id[0]==='P'?'python 程式':''])
}
for(const c of chapterList)for(const t of c.units){
 add(t.id[0],t.id,t.title,unitLink(t.id),[['自修 · Practice',soloLink(t.id)],['章投影片 · Slides',packLink(c.code,'beamer')],['章講義 · Notes',packLink(c.code,'notes')]],[c.code,...c.title,...t.aim,'英文 寫作 投影片 beamer 講義'])
}
for(const l of lessons.filter(x=>x.book||x.group==='core')){
 add('reading',l.id,l.title,url(l.route),[],[...l.lead,...l.sub.flatMap(s=>[s.id,...s.title]),l.book?'原版 講義 投影片 slides notes':''])
}
for(const l of legacy)add('workshop',l.id,[l.zh,l.en],url(l.zhPath),[['English',url(l.enPath)]])
for(const [id,z,e] of [
 ['mixing-tank','混合槽','Mixing tank'],['population-inference','種群資料推斷','Population inference'],['sir-dynamics','SIR 傳播模型','SIR dynamics'],['agent-simulation','代理人模擬','Agent simulation'],['resource-allocation','資源分配','Resource allocation'],['diffusion','擴散','Diffusion']
]){
 const path='teaching/modeling-workshop/'+id+'/'
 const extra=[['English',url('legacy/'+path)],['核對 · Check',url('library/#workshops')]]
 if(id==='population-inference')extra.push(['雙模型表 · CSV',url('resources/modeling-workshop/population-inference/comparison.csv')],['重算 · Guide',url('resources/modeling-workshop/population-inference/comparison.txt')])
 add('workshop','lab-'+id,[z+'實驗',e+' lab'],url('legacy/zh/'+path),extra,['python jupyter 程式'])
}
for(const t of groups){
 const links=[['基礎 · Unit '+t.unit,unitPath(t.unit)]]
 if(t.notebook)links.push(['導學 · Jupyter',t.notebook])
 add('problems',t.id,t.prompt.map((s,i)=>brief(plain(s),i?114:44)),practicePath(t),links,[kinds[t.type],t.unit,t.notebook?'python jupyter ipynb 實驗':'',...t.parts.map(x=>x.id)])
 if(t.parts.length)rows.at(-1).parts=t.parts.map(x=>x.id)
}
for(const row of rows)if(row.resources)row.tags+=' '+row.extra.map(x=>x[0]).join(' ')
for(const p of paperCatalogue)add('papers',p.id,p.title,p.href,[],['真題 past paper'])
export const catalogue=rows
export const sectionCounts=Object.fromEntries(Object.keys(sections).map(k=>[k,rows.filter(t=>t.section===k).length]))
