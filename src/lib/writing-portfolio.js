// Explicit local opt-in. Never copy draft text or feedback into a download.
import {mountPaperTools} from './writing-paper-tools.js'
const $=id=>document.getElementById('wr-'+id)
const area=document.getElementById('portfolio')
if(area){
const rows=[...area.querySelectorAll('[data-part]')]
const kind=$('kind'), title=$('title'), preview=$('selected')
const initial=new URL(location.href).searchParams.get('case')
if([...kind.options].some(option=>option.value===initial))kind.value=initial
function updatePlan(){
  const attachment=area.querySelector('[data-sections="C19"] b')
  if(attachment)attachment.textContent=kind.value==='other'?'Required attachment':'Memo'
  area.querySelectorAll('[data-sections] a,.wr-row[id]').forEach(link=>{
    link.href=link.pathname+'?case='+kind.value
  })
  document.querySelectorAll('a.wr-row[id]').forEach(link=>link.href=link.pathname+'?case='+kind.value)
}
if(initial===kind.value)updatePlan()
kind.addEventListener('change',updatePlan)
const records=new Map()
function selectedNotes(){
  return rows.filter(r=>r.querySelector('input').checked).map(r=>records.get(r.querySelector('select').value)).filter(d=>d?.note.trim())
}
$('notes').onclick=()=>{
  const notes=selectedNotes()
  if(!notes.length)return
  const link=document.createElement('a')
  const body=notes.map(d=>[d.unit,d.name,d.saved,d.note].join('\n')).join('\n\n')
  link.href=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}))
  link.download=area.dataset.track+'-private-notes.txt'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),20000)
}
function selection(){
  $('notes').disabled=!selectedNotes().length
  const snippets=[]
  for(const row of rows){
    if(!row.querySelector('input').checked)continue
    const key=row.querySelector('select').value
    snippets.push(records.get(key).body)
  }
  preview.textContent=snippets.join('\n\n')
  $('collect').disabled=!snippets.length
  $('compose').disabled=!snippets.length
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
        records.set(key,{unit,name,body,version,saved:data.saved,note:typeof data.fields.note==='string'?data.fields.note:''})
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
const article=$('article'), message=$('writing-status')
let unsaved=false
const tools=$('figures')&&mountPaperTools($,draw,dirty=>{unsaved=dirty})
function draw(){
  const text=article.value.trim()
  $('print').disabled=$('manuscript').disabled=!text
  $('reading').replaceChildren()
  message.textContent=''
  for(const block of text.split(/(```[^\n]*\n[\s\S]*?\n```)|\n\s*\n/)){
    if(!block?.trim())continue
    const piece=block.trim()
    const type=piece.startsWith('# ')?'h1':piece.startsWith('## ')?'h2':piece.startsWith('```')||piece.startsWith('|')?'pre':'p'
    const node=document.createElement(type)
    node.textContent=type==='pre'?piece.replace(/^```[^\n]*\n|\n```$/g,''):piece.replace(/^#{1,2} +/,'')
    $('reading').append(node)
  }
  tools?.illustrate()
}
article.oninput=()=>{unsaved=!!article.value||!!tools?.hasImages();draw()}
$('compose').onclick=()=>{
  $('paper-editor').open=true
  if(article.value.trim()||tools?.hasImages()){
    message.textContent='請先下載並清空現有全文。 · Save and clear this manuscript first.'
  }else{
    const parts=[]
    for(const section of area.querySelectorAll('[data-sections]')){
      const chosen=section.dataset.sections.split(' ').map(id=>rows.find(r=>r.dataset.part===id)).filter(r=>r.querySelector('input').checked)
      if(!chosen.length)continue
      parts.push('## '+section.querySelector('b').textContent,...chosen.map(r=>records.get(r.querySelector('select').value).body))
    }
    article.value=parts.join('\n\n')
    article.oninput()
  }
  article.focus()
}
$('manuscript').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([article.value],{type:'text/markdown;charset=utf-8'}))
  a.download=area.dataset.track+'-manuscript.md'
  a.click()
  if(!tools?.hasImages())unsaved=false
  setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
$('print').onclick=()=>{
  const copy=$('reading').cloneNode(true)
  copy.id='wr-printed'
  document.body.append(copy)
  document.body.classList.add('wr-printing')
  try{window.print()}finally{copy.remove();document.body.classList.remove('wr-printing')}
}
window.addEventListener('beforeunload',e=>{
  if(unsaved){e.preventDefault();e.returnValue=true}
})
window.addEventListener('pagehide',()=>{toggle(false);$('paper-editor').open=false})
window.addEventListener('storage',event=>{
  if(!$('collection').hidden&&(!event.key||event.key.startsWith('mc:writing:v1:')))load()
})
}
