// Keep blind attempts in a separate per-paper namespace. Nothing is submitted.
const root=document.querySelector('[data-paper]')
const {paper:id,kind}=root.dataset
const key='mc:paper:v1:'+id, team=kind==='team'
const q=s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)]
const controls=all('[data-field]'), prompts=controls.slice(0,3)
const params=new URL(location.href)
let state={id,values:{}}, raw=null, blocked=false, mode, timer
const message=(zh,en)=>zh+' · '+en
function pair(node,[zh,en]){
 const part=(lang,text)=>Object.assign(document.createElement('span'),{lang,textContent:text})
 node.replaceChildren(part('zh-Hant',zh),part('en',en))
}
function valid(x){
 return x?.id===id && x.values && typeof x.values==='object' && !Array.isArray(x.values)
  && Object.entries(x.values).every(([field,value])=>typeof value==='string'&&controls.some(c=>c.dataset.field===field&&value.length<=c.maxLength))
  && (!x.first || prompts.every(c=>x.values[c.dataset.field]?.trim()))
  && (!x.hint || x.first) && (!x.finish||Number.isFinite(Date.parse(x.finish)))
  && (!x.start || (Number.isSafeInteger(x.start)&&Number.isSafeInteger(x.end)&&x.end>x.start&&x.end<=8640000000000000))
}
function failed(){
 blocked=true
 q('#pp-save-state').textContent=message('本機儲存不可用，或其他分頁已有修改。請先下載本頁備份，原資料未被覆蓋。','Storage unavailable or another tab changed this paper. Download a backup. Existing records have not been overwritten.')
}
try{
 raw=localStorage.getItem(key)
 if(raw!==null){
  const copy=JSON.parse(raw)
  if(!valid(copy))throw Error('Unrecognized draft')
  state=copy
 }
}catch{failed()}
function save(){
 if(blocked)return
 try{
  if(localStorage.getItem(key)!==raw)return failed()
  const text=JSON.stringify(state)
  localStorage.setItem(key,text)
  raw=text
  q('#pp-save-state').textContent=message('已存本機','Saved on this device')
 }catch{failed()}
}
function showMode(next){
 mode=next==='class'?'class':'study'
 const project=mode==='class'
 all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===mode)))
 all('.pp-private').forEach(n=>n.hidden=project)
 all('.pp-project').forEach(n=>n.hidden=!project)
 q('#pp-continue')?.toggleAttribute('hidden',project||!q('#pp-continue').href)
}
function updateURL(){
 const current=new URL(location.href)
 current.searchParams.set('mode',mode)
 history.replaceState(null,'',current)
}
all('[data-view]').forEach(b=>b.onclick=()=>{showMode(b.dataset.view);updateURL()})
showMode(params.searchParams.get('mode'))
function status(){
 const notes=[]
 if(state.seen)notes.push(message('已見題，這次作重練','Seen before. Review attempt.'))
 if(state.hint)notes.push(message('已開啟提示','Hint opened'))
 q('#pp-status').textContent=notes.join('　')
}
all('[data-seen]').forEach(b=>b.onclick=()=>{state.seen=true;save();status()})
for(const c of controls)c.oninput=()=>{
 state.values[c.dataset.field]=c.value
 save()
}
async function get(which){
 const r=await fetch(document.body.dataset.base+'core/papers/'+which+'/'+id+'.json')
 if(!r.ok)throw Error('Failed to read '+which)
 return r.json()
}
let review
async function reviewPage(showHint){
 if(!state.first||kind==='demo')return
 const hint=q('#pp-hint')
 try{
  review??=await get('review')
  const link=q('#pp-continue')
  link.href=review.next.href
  link.hidden=mode==='class'
  if(showHint){
   pair(q('#pp-hint-text'),review.check)
   q('#pp-hint-text').hidden=false
   hint.hidden=true
   state.hint=true
   save()
   status()
  }
  q('#pp-error').textContent=''
 }catch{
  hint.hidden=false
  q('#pp-error').textContent=message('核對頁未能載入，請重新連線再試。','Could not load the check. Reconnect and retry.')
 }
}
function restore(){
 if(state.first)q('#pp-source').hidden=false
 controls.forEach(c=>c.value=state.values[c.dataset.field]||'')
 prompts.forEach(c=>c.readOnly=!!state.first)
 q('#pp-freeze').hidden=!!state.first
 q('#pp-tools').hidden=!state.first
 if(team)q('#pp-claims').hidden=!state.first
 q('#pp-hint').hidden=!state.first||kind==='demo'||!!state.hint
 q('#pp-frozen').textContent=state.first?message('已保留初稿，可在下方另寫修訂','First draft kept. Write your revision below.')+' · '+state.first:''
 status()
 if(state.first)reviewPage(state.hint)
 if(team&&state.finish){
  controls.forEach(c=>c.readOnly=true)
  q('#pp-freeze').hidden=true
  q('#pp-hint').hidden=true
  q('#pp-frozen').textContent+=message('　完賽稿已鎖定，請下載備份。','Finished copy locked. Save a backup.')
 }
}
q('#pp-freeze').onclick=()=>{
 const missing=prompts.find(c=>!c.value.trim())
 if(missing){
  q('#pp-error').textContent=message('請先完成上面三項。','Complete all three prompts first.')
  missing.focus()
  return
 }
 q('#pp-error').textContent=''
 state.first=new Date().toISOString()
 save()
 restore()
}
q('#pp-hint').onclick=()=>reviewPage(true)
function handoff(){
 const meta={...state}
 delete meta.values
 delete meta.finishCopy
 return [JSON.stringify(meta,null,2),...controls.map(c=>[c.parentNode.querySelector('[lang=en]').textContent,c.value].join('\n'))].join('\n\n')
}
all('[data-download]').forEach(b=>b.onclick=()=>{
 const ext=b.dataset.download, json=ext==='json'
 const blob=new Blob([json?JSON.stringify(state,null,2):handoff()],{type:json?'application/json':'text/plain;charset=utf-8'})
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob)
 a.download='paper-'+id+'-'+Date.now()+'.'+ext
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
})
q('#pp-import').onchange=async event=>{
 const input=event.target, file=input.files[0]
 input.value=''
 if(!file)return
 try{
  if(file.size>4_000_000)throw Error()
  const copy=JSON.parse(await file.text())
  if(!valid(copy)||(team&&!copy.start))throw Error()
  if(Object.values(state.values).some(Boolean)||state.first||state.start||state.seen||blocked)throw Error()
  state=copy
  save()
  restore()
  if(team)openBrief()
 }catch{q('#pp-save-state').textContent=message('只能把同題有效備份還原到空白頁。','Restore a valid backup for this paper on a blank page only.')}
}
function tick(){
 const seconds=Math.ceil((state.end-Date.now())/1000)
 const partial=state.finish&&(!state.first||controls.some(c=>!state.values[c.dataset.field]?.trim()))
 const label=state.finish?message('個人完賽','Finished locally')+' '+state.finish+(partial?' · 有未完成項目 / Incomplete':'')+(Date.parse(state.finish)>state.end?' · 逾時 / Late':''):
  seconds>0?message('尚餘','Remaining')+' '+Math.floor(seconds/60)+'m '+seconds%60+'s':message('時限已到，請記錄未完成項目。','Time is up. Record any gaps.')
 q('#pp-clock').textContent=label+' · '+message('截止','Due')+' '+new Date(state.end).toLocaleString()
 if(state.finish||seconds<=0)clearInterval(timer)
}
async function openBrief(){
 q('#pp-start').hidden=true
 showDeadline(state.end)
 q('#pp-alert').textContent=''
 clearInterval(timer)
 timer=setInterval(tick,1000)
 tick()
 try{
  const brief=await get('brief')
  for(const field of ['title','scope','data','delivery'])pair(q('#pp-'+field),brief[field])
  q('#pp-source').href=brief.source
  const records=q('#pp-records')
  records.hidden=!brief.records?.length
  if(!records.hidden){
   const list=records.querySelector('ul')
   list.replaceChildren()
   for(const [zh,en,href] of brief.records){
    const item=document.createElement('li'),link=document.createElement('a')
    link.href=href
    link.target='_blank'
    link.rel='noopener noreferrer'
    pair(link,[zh,en])
    item.append(link)
    list.append(item)
   }
  }
  q('#pp-source').textContent='原題 · '+brief.ref+' ↗'
  q('#pp-work').hidden=false
  q('#pp-retry').hidden=true
  q('#pp-finish').disabled=!!state.finish
 }catch{
  q('#pp-alert').textContent=message('開題失敗。時鐘仍在運行，請重試。','Brief unavailable. Clock still running. Retry.')
  q('#pp-retry').hidden=false
 }
}
const incoming=params.searchParams.get('due')
function showDeadline(end){
 q('#pp-share').hidden=!end
 if(!end)return
 const link=new URL(location.pathname,location.origin)
 link.searchParams.set('due',String(end))
 q('#pp-team-link').value=link.href
 const time=new Date(end)
 q('#pp-deadline').textContent=message('全隊截止','Team deadline')+'  '+time.toISOString()+' · '+time.toLocaleString()
 q('#pp-copied').textContent=''
 if(state.start&&incoming!==null&&Number(incoming)!==end)
  q('#pp-conflict').textContent=message('這個連結與已存場次的期限不同。保留原場次，另用空白瀏覽器開新場。','This link and your saved trial have different deadlines. Your original clock stays in place. Use a fresh profile for another trial.')
}
restore()
if(team){
 const saveArea=q('#pp-save')
 // A saved trial can be restored before starting any new clock.
 q('#pp-work').after(saveArea)
 const form=q('#pp-start')
 const {timing,due,minutes}=form.elements
 const maxSpan=43200*60000
 function syncClock(){
  const fixed=timing.value==='deadline'
  q('#pp-length').hidden=minutes.disabled=fixed
  q('#pp-fixed').hidden=due.disabled=!fixed
  due.required=fixed
  const end=fixed?Date.parse(due.value):null
  const now=Date.now()
  const ok=!fixed||(end>now&&end-now<=maxSpan)
  q('#pp-conflict').textContent=ok?'':message('請填寫未來 30 日內的截止時間。已過期的場次不能重新計時。','Set a deadline in the next 30 days. Expired trials cannot restart.')
  showDeadline(ok?end:null)
  return ok
 }
 if(incoming!==null){
  timing.value='deadline'
  const time=new Date(Number(incoming))
  if(/^\d{13}$/.test(incoming))due.value=new Date(time.getTime()-time.getTimezoneOffset()*60000).toISOString().slice(0,23)
  due.step='any'
 }
 timing.onchange=due.oninput=syncClock
 q('#pp-copy').onclick=async()=>{
  const input=q('#pp-team-link')
  try{
   await navigator.clipboard.writeText(input.value)
   q('#pp-copied').textContent=message('已複製','Copied')
  }catch{input.select();q('#pp-copied').textContent=message('請複製選取的連結','Copy the selected link')}
 }
 if(!state.start)syncClock()
 form.onsubmit=e=>{
  e.preventDefault()
  if(state.start||!syncClock())return
  const start=Date.now(),length=Number(minutes.value)
  const end=timing.value==='deadline'?Date.parse(due.value):start+length*60000
  if(end<=start||!Number.isFinite(end)||end-start>maxSpan)return
  state.start=start
  state.end=end
  save()
  openBrief()
 }
 q('#pp-finish').disabled=!state.start||!!state.finish
 q('#pp-finish').onclick=()=>{
  if(!state.start||state.finish)return
  const gaps=controls.filter(c=>!c.value.trim())
  const missing=gaps.map(c=>c.parentNode.querySelector('[lang=zh-Hant]').textContent+' / '+c.parentNode.querySelector('[lang=en]').textContent)
  if(!state.first)missing.unshift(message('尚未保留初稿','First draft not kept'))
  const warning=missing.length?[message('未完成項目','Incomplete items'),...missing,message('取消可補填，確定則按未完成鎖定。','Cancel to complete them or confirm to lock as incomplete.')].join('\n')+'\n\n':''
  if(!window.confirm(warning+message('鎖定個人紀錄？草稿將轉為唯讀。','Lock this individual record? Your draft will become read-only.'))){
   gaps[0]?.focus()
   return
  }
  state.incomplete=gaps.map(c=>c.dataset.field)
  if(!state.first)state.incomplete.unshift('first')
  state.finish=new Date().toISOString()
  state.finishCopy={...state.values}
  save()
  restore()
  tick()
  q('#pp-finish').disabled=true
 }
 q('#pp-retry').onclick=openBrief
 if(state.start)openBrief()
}
