import {checkpoint} from './study-check.js'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const service=$('#service'), split=$('#split')
function showQueue(){
 const two=split.getAttribute('aria-pressed')==='true', speed=service.valueAsNumber
 const served=Math.min(12,3*speed),waiting=12-served
 $('.jr-slots').classList.toggle('two',two)
 all('[data-person]').forEach((dot,i)=>dot.classList.toggle('served',i<served))
 $('#service-read').textContent=String(speed)
 split.textContent=two?'合成一隊 · Merge lines':'分成兩隊 · Split the line'
 $('#waiting').textContent='已取 '+served+'，仍等 '+waiting+'。最長一隊 '+Math.ceil(waiting/(two?2:1))+' 人。 · Served '+served+', waiting '+waiting+', longest line '+Math.ceil(waiting/(two?2:1))+'.'
}
service.addEventListener('input',showQueue)
$('#predict').onclick=()=>{$('#queue').hidden=false;$('#predict').hidden=true;service.focus({preventScroll:true})}
split.onclick=()=>{split.setAttribute('aria-pressed',String(split.getAttribute('aria-pressed')!=='true'));showQueue()}
showQueue()
function jump(){
 const target=document.getElementById(location.hash.slice(1))
 if(target?.matches('.jr-path li')){
  const log=target.querySelector('[data-jr]')?.closest('details')
  if(log)log.open=true
 }
 if(target?.matches('.jr-bridge')){
   target.open=true
   requestAnimationFrame(()=>target.scrollIntoView({block:'start'}))
 }
}
window.addEventListener('hashchange',jump)
jump()
const storage='mc:junior:v1', fields=all('[data-jr]')
const failed=()=>{$('#jr-save').textContent='未能儲存，請下載 · Save a copy'}
function progress(){
 let done=0
 for(const row of all('.jr-path li')){
  const ok=!!row.querySelector('textarea').value.trim()
  row.classList.toggle('recorded',ok)
  if(ok)done++
 }
 $('#jr-count').textContent=done+' / 6　有紀錄 · Recorded'
 $('.jr-status progress').value=done
 const resume=$('#jr-return')
 const step=all('.jr-path li').findIndex(r=>!r.classList.contains('recorded'))+1
 resume.hidden=!done
 resume.href=step?'#step-'+step:'#checkpoint'
 resume.textContent=step?'第 '+step+' 步尚未記錄 · Next blank step '+step+' →':'已有六筆紀錄，自己再試 · Try the independent check →'
}
function persist(){
 progress()
 try{localStorage.setItem(storage,JSON.stringify(Object.fromEntries(fields.map(f=>[f.dataset.jr,f.value]))))}
 catch{failed()}
}
try{
 const data=JSON.parse(localStorage.getItem(storage)||'{}')
 for(const f of fields)if(typeof data?.[f.dataset.jr]==='string')f.value=data[f.dataset.jr].slice(0,f.maxLength)
}catch{failed()}
progress()
checkpoint()
for(const f of fields)f.addEventListener('input',persist)
for(const trial of all('.jr-try')){
 const input=trial.querySelector('input'),out=trial.querySelector('output'),reason=trial.querySelector('.jr-reason')
 const run=()=>{
   const user=input.value.normalize('NFKC').trim()
   const ok=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(user)
   const hit=ok&&Math.abs(Number(input.dataset.number)-Number(user))<1e-8
   out.textContent=!ok?'請只填阿拉伯數字，可用小數。 · Enter a number without units.':
    hit?'數值相符。打開推理，檢查單位。 · Matches. Compare reasoning and units.':
    '未相符。對照第一個不同的步驟，再試一次。 · Find the first difference and retry.'
   out.dataset.result=hit?'match':'retry'
   input.setAttribute('aria-invalid',String(!hit))
   reason.hidden=!ok
 }
 trial.querySelector('button').onclick=run
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)run()}
 input.oninput=()=>{out.textContent='';input.removeAttribute('aria-invalid');reason.open=false;reason.hidden=true}
}
for(const btn of all('[data-log]'))btn.onclick=()=>{
 const lines=['我的建模紀錄 · My modeling journal',location.origin+location.pathname]
 for(const f of fields){
   const name=f.closest('li')?.querySelector('h3')||f.closest('.jr-bridge')?.querySelector('summary')||$('#checkpoint h2')
   const label=f.labels[0]
   lines.push('',name.textContent.trim(),label.textContent.trim(),f.value||'—')
 }
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}))
 link.download='modeling-journal.txt';link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
