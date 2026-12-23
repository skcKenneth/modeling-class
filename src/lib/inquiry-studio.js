import exercises from '../data/inquiry/python.json'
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
const controls=[find('run'),find('test'),find('try')].filter(Boolean)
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
 const example=mode==='try', test=mode==='test'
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
  const source=example?find('example').textContent:await script()
  if(request!==generation)return
  worker??=new Worker(document.body.dataset.base+'python-worker.mjs'+(saveLog?'?output=project':''),{type:'module'})
  worker.onmessage=({data})=>{
   const observation=data.out||''
   const problem=data.error?.includes('AssertionError')?'一個例子未通過。核對預期值、邊界及單位。 · A check failed. Review expectations, boundaries and units.':
    data.error?.includes('IndentationError')?'核對每層四個空格。 · Check indentation.':
    data.error?.includes('NameError')?'先定義變數，核對大小寫。 · Define names before use.':
    data.error?.includes('ZeroDivisionError')?'先列印分母。若沒有有效樣本，記下未能計算的原因。 · Print the denominator. Explain missing results for empty samples.':
    data.error?.includes('IndexError')?'先列印長度。首項是 0，末項是長度減 1。 · Print the length. Indices start at 0 and end at length minus one.':
    data.error?.includes('ValueError')?'先列印原文字，核對標題行、分隔符和缺值記號。 · Inspect the original text, header, separator and missing codes.':
    data.error?.includes('SyntaxError')?'核對括號、引號及條件或迴圈行末的冒號。 · Check brackets, quotes and colons after conditions or loops.':'核對錯誤行。 · Check the failing line.'
   const verdict=data.error?problem+'\n'+data.error:data.truncated?'輸出超限，只保存開頭，請分批執行 · Output truncated. Split into smaller runs.\n[輸出不完整 · INCOMPLETE OUTPUT]':test?'指定測試通過 · Selected tests passed':'執行完成 · Run finished'
   finish(verdict+'\n'+observation,!!data.error)
  }
  worker.onerror=()=>finish('載入失敗，請重新執行或下載程式。 · Load failed. Retry or download.',true)
  worker.postMessage(source+(test?'\n'+tests+'\n':''))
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
