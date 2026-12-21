import {readFileSync,existsSync} from 'node:fs'
import katex from 'katex'
import {electiveLessons} from './electives.mjs'
function data(name) {const file='src/data/'+name+'.json';return existsSync(file)?JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,'').replace(/[\uE000-\uF8FF]/g,'')):[]}
export const base='/modeling-class/', url=s=>base+s.replace(/^\/+/,'')
export const index=data('rao-index'),colors=data('colors'), books=data('books'),legacy=data('legacy')
export const opt='courses/optimization/'
export function palette(n){
 const [tone,muted,second,light,paper]=colors[n][2].split(' ').map(x=>'#'+x)
 const ink='rgb('+tone.slice(1).match(/../g).map(x=>Math.round(parseInt(x,16)*0.64)).join(',')+')'
 return '--ink:'+ink+';--tone:'+tone+';--muted:'+muted+';--second:'+second+';--light:'+light+';--paper:'+paper
}
export function fmt(t){return String(t).split(/\$([^$]+)\$/g).map((s,i)=>i%2?katex.renderToString(s,{strict:'ignore',trust:false}):s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')).join('')}
export const names={core:['建模基礎','Modeling basics'],lecture:['建模講座','Modeling'],supplementary:['數學補充','Mathematics'],writing:['論文寫作','Writing'],appendix:['附錄','Appendices']}
export const lessons=[...data('core'),...data('lectures'),...data('units'),...data('prep'),...data('rao-first'),...data('rao-last'),...data('appendix'),...electiveLessons]
export const byId=Object.fromEntries(lessons.map(x=>[x.id,x]))
const expansions={...data('first-depth'),...data('middle-depth'),...data('last-depth')}
const supports=['','supplementary-01 supplementary-02 supplementary-03','supplementary-09','supplementary-04 supplementary-05 supplementary-06','supplementary-07','supplementary-10','supplementary-08','lecture-09','core-03 supplementary-06']
const more=['','lecture-01 writing-01','lecture-02 supplementary-02','0.8 lecture-05','lecture-03 writing-03','lecture-04 lecture-06','lecture-07 lecture-03 writing-03','writing-01 writing-02 writing-04 writing-05','writing-05 writing-02']
const needs=['','2 1','3 5','2 1','2','3 8','5 2','5 3','1 5','8 1','2 8','6 4','7 4','8 6','8 5']
for (const l of lessons) {
 if(l.elective)continue
 for(const s of l.sub)s.depth=expansions[s.id]
 const part=l.id.split(/[.-]/)[0],i=parseInt(l.id.split(/[.-]/)[1])
 l.book=books.find(b=>b.id===l.id)
 l.group=names[part]?part:/^[ABC]$/.test(part)?'appendix':part
 l.chapter=names[l.group]?({core:0,lecture:1,supplementary:2,writing:5,appendix:14})[l.group]:Number(part)
 l.route=(l.book?'library/':part==='core'?'core/':opt)+l.id+'/'
 l.section=index[l.id]
 l.label=names[l.group]||colors[l.chapter].slice(3,5)
 l.related=(part==='core'?more[i]:part==='0'?supports[i]+(i===2?' 1.4':''):l.book?lessons.filter(x=>x.id.startsWith('0.')&&supports[Number(x.id.slice(2))].includes(l.id)).map(x=>x.id).join(' ')+({'lecture-06':' 3.4','lecture-10':' 2.2','lecture-08':' 9.1','lecture-04':' 5.1'}[l.id]||''):l.group==='appendix'?'0.2 0.8':(l.id==='1.5'?'4 2':needs[part]).split(' ').map(n=>'0.'+n).join(' ')).trim().split(' ').filter(x=>byId[x])
}
export const link=id=>url(byId[id]?.route||opt)
export const collections=Object.fromEntries([...Object.keys(names),...colors.map((_,i)=>String(i))].map(k=>[k,lessons.filter(x=>x.group===k)]))
export const pages=lessons.map(x=>({params:{route:x.route.slice(0,-1)},props:{id:x.id}}))

