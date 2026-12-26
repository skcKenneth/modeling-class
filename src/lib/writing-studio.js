// One exercise per unit. Entry points share the same key, cases and copies do not.
const $ = id => document.getElementById('wr-'+id)
const root = document.getElementById('practice')
const {unit, primary} = root.dataset
const params = new URL(location.href).searchParams
const cases = $('case'), versions = $('version'), status = $('status')
const fields = [...root.querySelectorAll('[data-save]')]
const prefix = 'mc:writing:v1:'+unit+':'
const cache = new Map(), pending = new Set(), edited = new Set()
const hasOption = (el,v) => [...el.options].some(o=>o.value===v)
const field = name => fields.find(f=>f.dataset.save===name)
const values = () => Object.fromEntries(fields.map(f=>[f.dataset.save,f.type==='checkbox'?f.checked:f.value]))
const empty = values()
let key, blocked = false, invalid = false
const snapshot = () => ({schema:1,unit,caseId:cases.value,version:versions.value,fields:values(),saved:new Date().toISOString()})

function valid(data) {
  if (!data || data.schema!==1 || data.unit!==unit || !hasOption(cases,data.caseId)
      || !data.fields || typeof data.saved!=='string' || !Number.isFinite(Date.parse(data.saved))) return false
  return fields.every(f=>{
    const v=data.fields[f.dataset.save]
    if(v===undefined&&(['choice','edit'].includes(f.dataset.save)||f.hasAttribute('data-note')||f.hasAttribute('data-transfer-check')))return true
    if(f.dataset.save==='choice')return ['','A','B'].includes(v)
    if(f.type==='checkbox') return typeof v==='boolean'
    if(typeof v!=='string') return false
    if(f.tagName==='SELECT') return hasOption(f,v)
    return f.maxLength<0 || v.length<=f.maxLength
  })
}

function read(k) {
  if(cache.has(k)) return cache.get(k)
  try {
    const raw = localStorage.getItem(k)
    if(raw===null) return null
    try {
      const d=JSON.parse(raw)
      if(valid(d)&&k===recordKey(d.caseId,d.version)) return d
    } catch {}
    return false
  } catch { blocked=true; return null }
}
function recordKey(id,v) { return prefix+id+(v==='main'?'':':'+v) }
function notify(msg,warn=false) {
  status.textContent=msg
  status.classList.toggle('wr-warn',warn)
  if(warn) $('backups').open=true
}
function unsaved() {
  notify('未能儲存，請立即下載備份。 · Unsaved. Download a backup now.',true)
}
function count(s) {return (s.trim().match(/\S+/g)||[]).length+' 詞 · words'}
const projectChecks = [...root.querySelectorAll('[data-project-check]')]
projectChecks.forEach((box,i)=>box.oninput=()=>{
  field('check'+i).checked=box.checked
  save()
})
function refresh() {
  projectChecks.forEach((box,i)=>box.checked=field('check'+i).checked)
  $('starter').disabled=!!field('draft').value
  $('unfilled').hidden=!field('draft').value.includes('[…]')
  $('first').textContent=count(field('draft').value)
  $('final').textContent=count(field('revision').value)
  $('copy-first').disabled=!field('draft').value.trim()||!!field('revision').value
  $('handoff').hidden=true
  $('message').textContent=''
}
function save(updateLast=true) {
  refresh()
  const record = snapshot()
  cache.set(key,record)
  edited.add(key)
  if(invalid||blocked){pending.add(key);unsaved();return}
  try {
    localStorage.setItem(key,JSON.stringify(record))
    pending.delete(key)
    const {caseId,version}=record
    if(updateLast) localStorage.setItem('mc:writing:last',JSON.stringify({unit,caseId,version}))
    notify('已儲存在此瀏覽器 · Saved locally')
  } catch {pending.add(key);unsaved()}
}
function switchTo(caseId,version='main') {
  if($('keywords')){
    $('keywords').value=''
    $('keywords').oninput()
  }
  cases.value=hasOption(cases,caseId)?caseId:primary
  const stem=prefix+cases.value+':'
  const keys=new Set(cache.keys())
  try {Object.keys(localStorage).forEach(k=>keys.add(k))} catch {blocked=true}
  versions.replaceChildren(new Option('原稿 · Main','main'))
  for(const k of [...keys].sort()){
    if(!k.startsWith(stem)) continue
    const id=k.slice(stem.length)
    if(!/^v[a-z0-9-]+$/.test(id)) continue
    const record=read(k)
    if(record) versions.add(new Option('副本 · '+(record.fields.title||'Copy')+' · '+new Date(record.saved).toLocaleString()+' / '+versions.length,id))
  }
  versions.value=hasOption(versions,version)?version:'main'
  key=recordKey(cases.value,versions.value)
  const record=read(key)
  invalid=record===false
  const data=record?record.fields:empty
  for(const f of fields) f[f.type==='checkbox'?'checked':'value']=data[f.dataset.save]??empty[f.dataset.save]
  for(const option of choices)option.setAttribute('aria-pressed',String(field('choice').value===(option.dataset.option==='0'?'A':'B')))
  $('verdict').textContent=''
  if($('explain'))$('explain').hidden=true
  refresh()
  if(invalid) notify('原檔無法讀取，會保留原檔。請另開一稿。 · Unreadable record preserved. Start a new draft.',true)
  else if(blocked||pending.has(key)) unsaved()
  else notify(record?'已還原 · Restored':'尚未動筆 · Ready')
  root.querySelectorAll('[data-core]').forEach(el=>el.hidden=el.dataset.core!==cases.value)
  const isProject=['extend','new','results','team','other'].includes(cases.value)
  if($('to-paper')){
    const link=new URL($('to-paper').href)
    link.searchParams.set('case',cases.value==='other'?'other':'team')
    $('to-paper').href=link.href
  }
  $('personal').hidden=!isProject
  $('lesson-frame').hidden=isProject
  const alternate=cases.value==='other'
  const original=alternate||cases.value==='new'||cases.value==='results'
  $('topic-frame').hidden=!isProject||alternate
  document.querySelectorAll('[data-default-project]').forEach(el=>el.hidden=alternate)
  document.querySelectorAll('[data-alternate-project]').forEach(el=>el.hidden=!alternate)
  document.querySelectorAll('[data-demo-input]').forEach(el=>el.hidden=original)
  $('notebook').hidden=!isProject
  if($('other')){
    $('other').hidden=!alternate
    $('other-frame').hidden=!alternate
  }
  $('class-checks').hidden=isProject
  $('project-checks').hidden=!isProject
  root.querySelector('[data-prompt]').hidden=cases.value!==primary
  if($('adapt'))$('adapt').hidden=cases.value===primary
  document.querySelectorAll('[data-sibling],.wr-side,[data-folder]').forEach(a=>{
    const dest=new URL(a.href)
    if(isProject&&(a.hasAttribute('data-folder')||dest.pathname.split('/').at(-2)[0]===unit[0].toLowerCase())) dest.searchParams.set('case',cases.value)
    else dest.searchParams.delete('case')
    if(dest.searchParams.has('case')&&!a.hasAttribute('data-folder'))dest.searchParams.set('for',unit+':'+versions.value)
    else dest.searchParams.delete('for')
    a.href=dest.href
  })
  const solo=document.querySelector('[data-solo]')
  if(solo){
    const target=new URL(solo.href)
    target.searchParams.set('case',cases.value)
    target.searchParams.set('v',versions.value)
    solo.href=target.href
  }
  const url=new URL(location.href)
  url.searchParams.delete('for')
  url.searchParams.set('case',cases.value)
  if(versions.value==='main') url.searchParams.delete('v')
  else url.searchParams.set('v',versions.value)
  history.replaceState(history.state,'',url)
}
function createVersion(caseId,data,updateLast=true) {
  const id='v'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8)
  cache.set(recordKey(caseId,id),{schema:1,unit,caseId,version:id,fields:data,saved:new Date().toISOString()})
  switchTo(caseId,id)
  save(updateLast)
}
const from=[...root.querySelectorAll('[data-core]')].find(node=>node.dataset.core===params.get('from'))
if(from) document.querySelectorAll('[data-back]').forEach(a=>{
  a.href=from.querySelector('a').href
  a.textContent='← 返回建模 · Back to '+from.dataset.core
})
const quiz=document.querySelector('.wr-quiz')
const choices=[...quiz.querySelectorAll('[data-option]')]
for(const option of choices){
  option.disabled=false
  option.onclick=()=>{
    choices.forEach(b=>b.setAttribute('aria-pressed',String(b===option)))
    field('choice').value=option.dataset.option==='0'?'A':'B'
    save()
    if(!quiz.hasAttribute('data-key')){
      $('verdict').textContent='已記下選擇，請解釋理由。 · Choice recorded. Explain your reasoning.'
      return
    }
    const right=option.dataset.option===quiz.dataset.key
    $('verdict').textContent=right?'選對了，試用自己的話解釋。 · Correct. Explain why in your own words.':'看看理由，再選一次。 · Read the explanation and try again.'
    $('explain').hidden=false
  }
}
$('starter').onclick=()=>{
  const draft=field('draft')
  if(draft.value)return
  draft.value=$(cases.value==='other'?'other-frame':$('topic-frame').hidden?'lesson-frame':'topic-frame').querySelector('blockquote').textContent
  save()
  const i=draft.value.indexOf('[…]')
  draft.focus()
  if(i>=0)draft.setSelectionRange(i,i+3)
}
document.querySelectorAll('[data-project]').forEach(b=>b.onclick=()=>{
  if(cases.value!==b.dataset.project)switchTo(b.dataset.project)
  root.scrollIntoView()
  field('title').focus({preventScroll:true})
})
cases.onchange=()=>switchTo(cases.value)
versions.onchange=()=>switchTo(cases.value,versions.value)
$('new').onclick=()=>{createVersion(cases.value,empty);field('title').focus()}
$('copy-first').onclick=()=>{if(!field('revision').value){field('revision').value=field('draft').value;save()}}
fields.forEach(f=>f.addEventListener('input',()=>save()))
if($('keywords'))$('keywords').oninput=()=>{
  const query=$('keywords').value.trim()
  for(const [id,base] of [['scholar','https://scholar.google.com/scholar'],['crossref','https://search.crossref.org/']]){
    const link=new URL(base)
    if(query)link.searchParams.set('q',query)
    $(id).href=link.href
  }
}
switchTo(params.get('case'),params.get('v'))
// Follow an existing local project without putting a private title into the URL.
// When another topic already occupies the main slot, preserve it and use a copy.
function followProject(){
  const hint=params.get('for')
  if(!hint||$('personal').hidden||params.has('v')||blocked)return
  const match=/^([CR]\d\d):(main|v[a-z0-9-]+)$/.exec(hint)
  if(!match||match[1][0]!==unit[0])return
  const [,id,version]=match
  const source='mc:writing:v1:'+id+':'+cases.value+(version==='main'?'':':'+version)
  let title
  try{
    const data=JSON.parse(localStorage.getItem(source))
    if(data.schema!==1||data.unit!==id||data.caseId!==cases.value||data.version!==version)return
    title=data.fields.title.trim()
  }catch{return}
  if(title.length>field('title').maxLength)return
  if(!invalid&&field('title').value.trim()===title)return
  for(const v of versions.options){
    const record=read(recordKey(cases.value,v.value))
    if(record&&record.fields.title.trim()===title){switchTo(cases.value,v.value);return}
  }
  if(read(key)===null){
    field('title').value=title
    notify('同一專題，動筆後自動儲存。 · Same project. Start writing to save.')
  }else{
    createVersion(cases.value,{...empty,title},false)
    if(!pending.has(key))notify('已另開同題副本，原稿保留。 · New project copy. Original preserved.')
  }
}
followProject()
$('loading').hidden=true
$('editor').hidden=false
if(location.hash==='#wr-first-draft')requestAnimationFrame(()=>$('first-draft').scrollIntoView({block:'start'}))
window.addEventListener('beforeunload',event=>{
  if(pending.size){event.preventDefault();event.returnValue=true}
})
window.addEventListener('storage',event=>{
  if(event.key!==null&&!event.key.startsWith(prefix))return
  if(event.key===null){
    for(const k of cache.keys())if(!pending.has(k))cache.delete(k)
  }else if(!pending.has(event.key)) cache.delete(event.key)
  if(event.key!==key&&event.key!==null)return
  if(!event.newValue){
    // A clear/remove in another tab must never silently write private data back.
    if(edited.has(key)){
      cache.set(key,snapshot())
      pending.add(key)
      unsaved()
    }else switchTo(cases.value,versions.value)
    return
  }
  if(pending.has(key)){unsaved();return}
  const incoming=read(key)
  if(!incoming||JSON.stringify(incoming.fields)===JSON.stringify(values()))return
  if(edited.delete(key)){
    createVersion(cases.value,values(),false)
    if(!pending.has(key))notify('另一分頁改動了原稿，這裏已另存副本。 · Another tab changed the draft. Saved this copy separately.')
  }else{
    switchTo(cases.value,versions.value)
    notify('原稿已在另一分頁更新。 · Updated from another tab.')
  }
})
function download(text,type,name) {
  const href=URL.createObjectURL(new Blob([text],{type}))
  const a=document.createElement('a')
  a.href=href
  a.download=unit+'-'+cases.value+'-'+versions.value+'-'+name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(href),20000)
}
$('export').onclick=()=>download(JSON.stringify(snapshot(),null,2),'application/json','private.json')
let proposed
$('import').onchange=async function(){
  const file=this.files[0]
  this.value=''
  $('confirm').hidden=true
  proposed=null
  if(!file)return
  try{
    const data=JSON.parse((await file.text()).replace(/^\uFEFF/,''))
    if(!valid(data))throw new Error()
    proposed=data
    $('preview').textContent=[unit,data.caseId,new Date(data.saved).toLocaleString(),data.fields.title,
      '初稿 · Draft '+data.fields.draft.slice(0,120),'修訂 · Revision '+data.fields.revision.slice(0,120)].join('\n')
    $('confirm').hidden=false
  }catch{
    $('preview').textContent='無法匯入。請選擇 '+unit+' 的有效備份。 · Choose a valid backup for '+unit+'.'
  }
}
$('confirm').onclick=()=>{
  if(!proposed)return
  createVersion(proposed.caseId,proposed.fields)
  $('confirm').hidden=true
  $('preview').textContent='已開啟副本，原稿保留。 · Opened a copy and kept the original.'
  proposed=null
}
$('prepare').onclick=()=>{
  const el=field('revision')
  const body=(el.selectionStart===el.selectionEnd?el.value:el.value.slice(el.selectionStart,el.selectionEnd)).trim()
  $('handoff').hidden=true
  if(!body){$('message').textContent='請先寫修訂稿。 · Write a revision first.';return}
  if(body.includes('[…]')){$('message').textContent='先填好 […]。 · Fill in […] before sharing.';return}
  const text=[body]
  for(const [name,label] of [['source','Source'],['conditions','Conditions']]){
    const value=field(name).value.trim()
    if(value)text.push(label+'\n'+value)
  }
  $('message').textContent=''
  $('text').textContent=text.join('\n\n')
  $('handoff').hidden=false
}
$('download').onclick=()=>download($('text').textContent,'text/plain;charset=utf-8','team.txt')
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('text').textContent);$('message').textContent='已複製 · Copied'}
  catch{$('message').textContent='請選取文字複製，或下載 TXT。 · Select the preview to copy or download TXT.'}
}

// Only the published lesson is shown. Student work is never projected.
const dialog=$('project')
if(dialog){
const slides=[...dialog.querySelectorAll('[data-slide]')]
let pos=0
function show(n){
  pos=Math.max(0,Math.min(slides.length-1,n))
  slides.forEach((s,i)=>s.hidden=i!==pos)
  dialog.querySelector('output').textContent=(pos+1)+' / '+slides.length
  dialog.querySelector('[data-prev]').disabled=!pos
  dialog.querySelector('[data-next]').disabled=pos===slides.length-1
  dialog.querySelector('.wr-stage').scrollTop=0
}
document.querySelector('[data-present]').disabled=false
document.querySelector('[data-present]').onclick=()=>{show(0);dialog.showModal()}
dialog.querySelector('[data-close]').onclick=()=>dialog.close()
dialog.querySelector('[data-prev]').onclick=()=>show(pos-1)
dialog.querySelector('[data-next]').onclick=()=>show(pos+1)
dialog.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='PageDown')show(pos+1)
  if(e.key==='ArrowLeft'||e.key==='PageUp')show(pos-1)
})
}
