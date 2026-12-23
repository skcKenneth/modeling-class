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
export const soloLink=id=>url('writing/solo/'+id.toLowerCase()+'/')
export const soloBook=key=>soloLink(key==='C'?'competition':'research')
export const outlines={
 C:[['Summary','C18'],['Question and constraints','C01 C05 C08'],['Evidence and assumptions','C02 C03 C06'],['Model','C09 C10 C11'],['Results and checks','C04 C07 C12 C13 C14'],['Sensitivity and limits','C15 C16'],['Recommendation','C17'],['Memo','C19'],['Rerun instructions','C22'],['Editorial records','C20 C21 C23 C24']],
 R:[['Question and motivation','R01 R19'],['Related work','R06 R07 R08'],['Design and data','R02 R03 R11'],['Methods and checks','R09 R10 R12 R17'],['Results','R13 R18'],['Discussion and limitations','R14 R15'],['Full draft and abstract','R20'],['Evidence log','R04 R05 R16'],['Submission practice and review','R21 R22 R23 R24']]
}
