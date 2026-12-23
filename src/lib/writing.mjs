import {readFileSync} from 'node:fs'
import {url} from './course.mjs'

const read = name => JSON.parse(readFileSync('src/data/writing/'+name+'.json','utf8').replace(/^\uFEFF/,''))
export const steps={...read('competition-steps'),...read('research-steps')}
export const milestones=read('milestones')
export const exhibits=read('exhibits')
export const models=read('paper-examples')
export const paperLink=key=>url('writing/paper/'+(key==='C'?'competition':'research')+'/')
export const samplePdf=key=>url('writing/'+(key==='C'?'competition':'research')+'-example.pdf')
export const dataset=key=>url('writing/data/'+(key==='C'?'planetarium':'energy-v1')+'.csv')
export const contexts = read('context')
export const papers = read('readings')
export const connections = read('links')
export const sources = Object.fromEntries(connections.map(c=>[c.id,c]))
export const syllabus = read('chapters')
export const units = [...read('competition'), ...read('research')].sort((a,b)=>a.id.localeCompare(b.id))
export const lookup = Object.fromEntries(units.map(u=>[u.id,u]))
export const tracks = [
 {key:'C',slug:'competition',title:['建模比賽論文','Competition papers'],entry:'C01',objective:['從第一句英文開始，分章互評，再合寫一篇團隊論文。','Practise each section in English, exchange feedback and write one paper as a team.']},
 {key:'R',slug:'research',title:['科研與學術論文','Research articles'],entry:'R01',objective:['把賽題延伸成研究，或另選專題。用可核對的證據完成英文論文。','Extend a competition problem or choose a new topic. Write a research article supported by verifiable evidence.']}
]
export const unitLink = id => url('writing/'+id.toLowerCase()+'/')
export const fromCore = (id,core) => unitLink(id)+'?case='+core+'&from='+core+'#practice'
export const chapterOf = id => id[0] + Math.ceil(Number(id.slice(1))/4)
export const chapterList = syllabus.map((title,i)=>{
 const track=tracks[Number(i>=6)]
 const code=track.key+(1+i%6)
 return {code,title,track,checkpoint:milestones[i],units:units.filter(u=>chapterOf(u.id)===code)}
})
export const packLink=(code,kind)=>url('writing/packs/'+code+'-'+kind+(kind==='source'?'.zip':'.pdf'))
export const templates=slug=>[
 ['Word · DOCX',slug+'.docx'],['Overleaf · ZIP',slug+'-overleaf.zip'],['預覽 · PDF',slug+'.pdf']
].map(([label,file])=>({label,href:url('writing/templates/'+file)}))
export const workshops={C01:1,C04:4,C05:1,C06:4,C12:3,C13:5,C14:3,C18:2,C20:4,C21:1,C22:5,C23:2,R16:3,R17:4,R18:5,R20:2}
