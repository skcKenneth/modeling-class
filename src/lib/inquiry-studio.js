import exercises from '../data/inquiry/python.json'
import {explainPython, loopCheck, ribbonCopy} from './python-feedback.mjs'
const find=id=>document.getElementById('iq-'+id)
const panel=document.querySelector('[data-task]')
const project=new URLSearchParams(location.search).get('project')==='R'?'R':'C'
const unit=panel.dataset.task==='project'&&project==='R'?'project-research':panel.dataset.task
const tab=panel.querySelector('[data-project="'+project+'"]')
if(tab){
 tab.setAttribute('aria-current','page')
 tab.classList.add('btn')
 tab.textContent+=' ✓'
}
const key='mc:inquiry:1:'+unit, status=find('status'), output=find('output')
const fields=[...panel.querySelectorAll('[data-field]')]
const record=()=>Object.fromEntries(fields.map(f=>[f.dataset.field,f.type==='checkbox'?f.checked:f.value]))
const code=panel.querySelector('[data-field=code]')
const saveLog=find('log')
if(saveLog)saveLog.onclick=()=>download(log.slice(log.indexOf('\n')+1),'output.txt','text/plain;charset=utf-8')
let worker, timer, active, generation=0, log='', conflict=false
function download(content,name,type){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([content],{type}))
 a.download=(unit==='project'?'project-contest':unit)+'-'+name
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function message(s){status.textContent=s}
function save(){
 if(conflict)return
 try{
  localStorage.setItem(key,JSON.stringify(record()))
  message('已存在這部裝置 · Saved locally')
 }catch{message('儲存失敗，請立即下載 · Unsaved. Download now.')}
}
try{
 const saved=localStorage.getItem(key)
 if(saved){
  const obj=JSON.parse(saved)
  if(!fields.every(f=>typeof obj[f.dataset.field]===(f.type==='checkbox'?'boolean':'string')))throw Error()
  fields.forEach(f=>f[f.type==='checkbox'?'checked':'value']=obj[f.dataset.field])
  message('已還原本課 · Restored')
 }
}catch{conflict=true; message('未能讀取舊稿，請下載新稿 · Cannot restore. Download this draft.')}
window.addEventListener('storage',e=>{
 if(e.key===key||e.key===null){conflict=true; message('另一頁的紀錄有變，暫停儲存。請先下載。 · Changed elsewhere. Saving paused. Download now.')}
})
panel.oninput=e=>{
 if(['code','load'].includes(e.target.dataset.field)){
  if(active)stop(true)
  log=''
  if(saveLog)saveLog.disabled=true
  output.textContent='內容已改，請重跑 · Edited. Run again.'
 }
 save()
}
find('download').onclick=()=>download(JSON.stringify({unit,fields:record(),lastOutput:log,date:new Date().toISOString()},null,2),'record.json','application/json')
const tests=exercises.find(t=>t.id===unit)?.tests
const controls=['run','test','try','loop','transfer'].map(find).filter(Boolean)
function stop(kill){
 generation++
 clearTimeout(timer)
 if(kill){worker?.terminate();worker=undefined}
 active=null
 controls.forEach(b=>b.disabled=false)
 find('stop').disabled=true
}
let observations
async function script(){
 const {load,code}=record()
 if(!load)return code
 if(!observations){
  const r=await fetch(document.body.dataset.base+'inquiry/observations.csv')
  if(!r.ok)throw Error('CSV '+r.status)
  const text=await r.text()
  if(!text.startsWith('site,month,days,values')||text.trim().split('\n').length!==361)throw Error('CSV')
  observations=text
 }
 return 'OBS = '+JSON.stringify(observations)+'\n'+code
}
async function run(mode){
 if(active)return
 const example=mode==='try', transfer=mode==='transfer', single=mode==='loop'
 const test=mode==='test'||transfer||single
 const target=example?find('demo'):output
 const request=++generation
 active=target
 controls.forEach(b=>b.disabled=true)
 find('stop').disabled=false
 target.hidden=false
 target.textContent='載入 Python 並執行中… · Starting Python and running…'
 if(!example){
  log=''
  if(saveLog)saveLog.disabled=true
 }
 function finish(text,kill){
  if(request!==generation)return
  target.textContent=saveLog&&text.length>24000?text.slice(0,3000)+'\n… 中段省略，請下載輸出 · Middle omitted. Download to inspect …\n'+text.slice(-10000):text
  if(saveLog)saveLog.disabled=kill
  if(!example)log=text
  stop(kill)
 }
 timer=setTimeout(()=>finish('時間已到。先縮小輸入再試。 · Timed out. Try smaller inputs.',true),90000)
 try{
  let source=example?find('example').textContent:await script()
  if(request!==generation)return
  if(transfer){
   source=ribbonCopy(source)
   if(!source){
    finish('找不到唯一一行 ribbon = 52。請在你的程式把 ribbon 改為 20，再按「核對練習」。 · This needs one ribbon = 52 line. Set ribbon to 20 yourself and press “Test my code”.',false)
    return
   }
  }
  const checks=single?loopCheck:transfer?'assert ribbon == 20, "核對副本只改 ribbon 為 20。 · Check that the copy uses ribbon = 20."\n'+tests:tests
  const input=example?source:transfer?source:code.value
  const prelude=panel.querySelector('[data-field=load]')?.checked?1:0
  worker??=new Worker(document.body.dataset.base+'python-worker.mjs'+(saveLog?'?output=project':''),{type:'module'})
  worker.onmessage=({data})=>{
   const observation=data.out||''
   const verdict=data.error?explainPython(data.error,input,{unit,prelude}):
    data.truncated?'輸出超限，只保存開頭，請分批執行 · Output truncated. Split into smaller runs.\n[輸出不完整 · INCOMPLETE OUTPUT]':
    single?'單環長度正確。再填 count 和 left，印出兩個值，按「核對練習」。 · One ring checked. Fill in count and left, print both and press “Test my code”.':
    test?(transfer?'20 cm 副本 · Copy\n':'')+'指定測試通過 · Selected tests passed'+(unit==='P1'&&!observation.trim()?'\n尚欠輸出。加上 print(count, left)。 · Add print(count, left) to show the results.':''):
    !observation.trim()&&!saveLog?'沒有文字輸出。# 後的文字不會執行。加一行 print(2 + 3) 再試。 · No output. Python skips text after #. Try a new line with print(2 + 3).':
    '執行完成 · Run finished'
   finish(verdict+'\n'+observation,!!data.error)
  }
  worker.onerror=()=>finish('載入失敗，請重新執行或下載程式。 · Load failed. Retry or download.',true)
  worker.postMessage(source+(test?'\n'+checks+'\n':''))
 }catch{finish('未能載入，請重試。 · Could not load. Try again.',true)}
}
if(code){
 for(const button of controls)button.onclick=()=>run(button.id.slice(3))
 find('stop').onclick=()=>{if(active)active.textContent='已停止 · Stopped';stop(true)}
 find('python').onclick=async()=>{
  try{download(await script(),'work.py','text/plain;charset=utf-8')}
  catch{message('未能下載資料，請重試 · Cannot load observations. Try again.')}
 }
}
