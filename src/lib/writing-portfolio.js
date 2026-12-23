// Explicit local opt-in. Never copy draft text or feedback into a download.
const $=id=>document.getElementById('wr-'+id)
const area=document.getElementById('portfolio')
const rows=[...area.querySelectorAll('[data-part]')]
const kind=$('kind'), title=$('title'), preview=$('selected')
const initial=new URL(location.href).searchParams.get('case')
if([...kind.options].some(option=>option.value===initial))kind.value=initial
const records=new Map()
function selection(){
  const snippets=[]
  for(const row of rows){
    if(!row.querySelector('input').checked)continue
    const key=row.querySelector('select').value
    snippets.push(records.get(key).body)
  }
  preview.textContent=snippets.join('\n\n')
  $('collect').disabled=!snippets.length
}
function render(){
  rows.forEach(row=>row.querySelector('input').checked=false)
  const ref=[...records.values()].find(d=>d.name===title.value)
  for(const row of rows){
    const unit=row.dataset.part, link=row.querySelector('a')
    const picker=row.querySelector('select'), choose=row.querySelector('input')
    picker.replaceChildren()
    for(const [key,data] of records){
      if(data.unit!==unit||data.name!==title.value)continue
      const label=data.body?(data.body.includes('[…]')?'待填 · Fill gaps':'已修訂 · Revision'):'待修訂 · Needs revision'
      const version=data.version==='main'?'原稿 · Main':'副本 · Copy '+(picker.length+1)
      picker.add(new Option(label+' / '+version+' / '+new Date(data.saved).toLocaleString(),key))
    }
    picker.disabled=!picker.length
    if(!picker.length)picker.add(new Option('未有同題稿 · No matching draft',''))
    picker.onchange=()=>{
      const record=records.get(picker.value)
      choose.checked=false
      choose.disabled=!record?.body||record.body.includes('[…]')
      const params=new URLSearchParams({case:kind.value})
      if(!record&&ref)params.set('for',ref.unit+':'+ref.version)
      if(record&&record.version!=='main')params.set('v',record.version)
      link.href=link.pathname+'?'+params+'#practice'
      selection()
    }
    choose.onchange=selection
    picker.onchange()
  }
}
function load(){
  records.clear()
  const previous=title.value
  const names=new Set()
  let unreadable=0,blocked=false
  try{
    for(const key of Object.keys(localStorage).sort()){
      const [,unit,group,version='main']=/^mc:writing:v1:([CR]\d\d):([a-z]+)(?::(v[a-z0-9-]+))?$/.exec(key)||[]
      if(!unit||unit[0]!==area.dataset.track||group!==kind.value)continue
      try{
        const data=JSON.parse(localStorage.getItem(key))
        if(data.schema!==1||data.caseId!==group||data.unit!==unit||data.version!==version||
           !Number.isFinite(Date.parse(data.saved)))throw Error()
        const name=data.fields.title.trim(),body=data.fields.revision.trim()
        if(name.length>100||!rows.some(row=>row.dataset.part===unit))throw Error()
        records.set(key,{unit,name,body,version,saved:data.saved})
        names.add(name)
      }catch{unreadable++}
    }
  }catch{blocked=true}
  title.replaceChildren()
  for(const name of names)title.add(new Option(name||'未命名，請先核對選題 · Untitled, check topic',name))
  if(!names.size)title.add(new Option('未有專題稿 · No drafts',''))
  if(names.has(previous))title.value=previous
  $('notice').textContent=blocked?'無法讀取儲存空間，請用私人備份。 · Storage unavailable. Use your backups.':
    unreadable?'部分稿件無法讀取，已保留原檔。 · Some records could not be read. Originals were preserved.':
    !names.size?'先按下方課號開啟專題練習。 · Choose a lesson below to start a project draft.':
    '只有完成替換 […] 的修訂稿可供選擇。 · Fill in all […] before selecting a revision.'
  render()
}
function toggle(open){
  $('collection').hidden=!open
  $('reveal').setAttribute('aria-expanded',String(open))
  $('reveal').textContent=open?'收起稿件 · Hide drafts':'查看本機稿件 · Show local drafts'
  if(open)load()
  else{
    records.clear()
    title.replaceChildren()
    preview.textContent=''
    rows.forEach(row=>row.querySelector('input').checked=false)
  }
}
$('reveal').disabled=false
$('reveal').onclick=()=>toggle($('collection').hidden)
$('reload').onclick=kind.onchange=load
title.onchange=render
$('collect').onclick=()=>{
  if(!preview.textContent)return
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([preview.textContent],{type:'text/plain;charset=utf-8'}))
  link.download=area.dataset.track+'-passages.txt'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),20000)
}
window.addEventListener('pagehide',()=>toggle(false))
window.addEventListener('storage',event=>{
  if(!$('collection').hidden&&(!event.key||event.key.startsWith('mc:writing:v1:')))load()
})
