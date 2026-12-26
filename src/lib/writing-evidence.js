const key='mc:evidence:v1'

// For personal data we can check arithmetic only. X counts towards the denominator.
export function checkCounts({source,total,hit,x,context,notice,metric,left,right},cells){
 if(source==='pair')return [metric,left,right].every(v=>v?.trim())?'':'補上指標與兩行算式。 · Include the measure and both calculations.'
 if(source==='own'&&(!context.trim()||!notice.trim()))return '補上試算來源、目標和通知時間或固定條件。 · Add a source, target and notice rule or fixed condition.'
 if(![total,hit,x].every(v=>/^\d+$/.test(v)&&Number.isSafeInteger(+v))||+total<1)
  return '全部測試至少一次。三欄填整數，沒有無解就填 0。 · Use whole counts, at least one trial and 0 if no trial failed.'
 if(source!=='own'){
  if(+total!==cells.length)
   return '分母是這張表的全部格子。T、P 各有七天，X 和 * 都算。 · Count both seven-day rows, including X and *.'
  if(+x!==cells.filter(d=>d==='X').length)
   return '重數 X。無解沒有完工日，也不能填成延誤 0 天。 · Recount X. A failed trial has no finish date. Do not count it as zero delay.'
  if(+hit!==cells.filter(d=>d==='0').length)
   return '只數 0 和 0*。再看通知時間，若停用當朝才知，還能回到較早的日子印圖嗎？ · Count 0 and 0*. With same-day notice, can you print on an earlier day?'
 }
 if(+hit>+total-+x)return '達標與無解互不重疊，兩者合計不能超過總數。 · Hits and failures are separate and cannot exceed the total together.'
 return ''
}

function countsLine({source,total,hit,x}){
 if(source==='pair')return '三欄已填。請同伴重算兩行，網頁沒有判斷算式或英文。 · Fields complete. Recheck both calculations. Maths and writing have not been graded.'
 const other=total-hit-x
 const prefix=source==='own'?'只核對加總，請自行查證來源。 · Arithmetic only. Verify your data.':'展板試算 · Calendar lab'
 return prefix+'\n達標 '+hit+' / '+total+'，有解未達標 '+other+'，無解 '+x+'。\nMet target '+hit+' / '+total+' · Feasible but missed '+other+' · No plan '+x
}

export function mountEvidence(){
 const get=id=>document.getElementById('ev-'+id)
 const box=document.getElementById('evidence')
 const fields=[...box.querySelectorAll('[data-ev]')]
 const tables=[...box.querySelectorAll('[data-run]')]
 const log=get('log'), mode=get('mode'), choice=get('case')
 const blank=()=>({source:'late',locked:false})
 let records=[blank()], index=0, canStore=true
 const unsaved=()=>{
  get('save').textContent='本分頁無法暫存，離開前請下載私人紀錄。 · Unsaved. Download private notes before leaving.'
 }
 try{
  const raw=sessionStorage.getItem(key)
  if(raw){
   const saved=JSON.parse(raw)
   if(!Array.isArray(saved.records)||!Number.isInteger(saved.index)||!saved.records[saved.index]||
    !saved.records.every(r=>r&&['late','early','own','pair'].includes(r.source)&&typeof r.locked==='boolean'))
    throw Error('Unknown record format')
   records=saved.records
   index=saved.index
  }
 }catch{canStore=false;unsaved()}

 const read=()=>Object.fromEntries(fields.map(el=>[el.dataset.ev,el.value]))
 function save(){
  Object.assign(records[index],read())
  if(!canStore)return
  try{sessionStorage.setItem(key,JSON.stringify({records,index}))}
  catch{canStore=false;unsaved()}
 }
 function showTable(){
  const own=choice.value==='own',pair=choice.value==='pair'
  get('own').hidden=!own
  get('lab').hidden=own||pair
  get('pair').hidden=get('compare-prompt').hidden=!pair
  get('trials').hidden=get('count-prompt').hidden=pair
  get('check').textContent=pair?'檢查欄位 · Check fields':'核對次數 · Check counts'
  tables.forEach(t=>t.hidden=t.dataset.run!==choice.value)
 }
 const cells=()=>[...box.querySelectorAll('[data-run]:not([hidden]) td')].map(td=>td.dataset.delay)
 function check(){
  const data=read()
  const error=checkCounts(data,cells())
  get('count').textContent=error||countsLine(data)
  return !error
 }
 function showStage(){
  const {locked}=records[index]
  get('data').disabled=locked
  get('draft').readOnly=locked
  get('lock').hidden=locked
  get('check').hidden=locked
  get('review').hidden=!locked
  if(locked)check()
 }
 function restore(){
  log.replaceChildren(...records.map((r,i)=>new Option((i+1)+' · '+(r.locked?'覆核 Review':'初稿 Draft'),i)))
  log.value=String(index)
  fields.forEach(el=>el.value=records[index][el.dataset.ev]||'')
  for(const id of ['count','warning','result'])get(id).textContent=''
  showTable()
  showStage()
 }
 get('new').onclick=()=>{
  records.push(blank())
  index=records.length-1
  restore()
  save()
  choice.focus()
 }
 log.onchange=()=>{
  index=Number(log.value)
  restore()
  save()
 }
 for(const field of fields){
  field.addEventListener(field.tagName==='SELECT'?'change':'input',()=>{
   if(field===choice)showTable()
   if(get('data').contains(field))get('count').textContent=''
   get('warning').textContent=''
   get('result').textContent=''
   save()
  })
 }
 get('check').onclick=check
 get('lock').onclick=()=>{
  if(!check()){
   get('warning').textContent='先回到第 1 步核對。 · Check step 1 first.'
   get('count').scrollIntoView({block:'center'})
   return
  }
  if(!get('draft').value.trim()){
   get('warning').textContent='請先獨立寫初稿。 · Draft your sentences first.'
   get('draft').focus()
   return
  }
  records[index].locked=true
  save()
  restore()
  mode.focus()
 }
 get('copy').onclick=async()=>{
  const message=get('result')
  const gap=['mode','question','revision','reason'].find(id=>!get(id).value.trim())
  if(gap){
   message.textContent='請填覆核方式、質疑、修訂稿和理由。 · Record review type, challenge, revision and reason.'
   get(gap).focus()
   return
  }
  const revision=get('revision')
  try{
   await navigator.clipboard.writeText(revision.value)
   message.textContent='已複製修訂稿。 · Revision copied.'
  }catch{
   revision.select()
   message.textContent='請手動複製選取的修訂稿。 · Copy the selected revision manually.'
  }
 }
 get('export').onclick=()=>{
  const data=read()
  const lines=['私人練習紀錄 · Private writing notes',choice.selectedOptions[0].textContent]
  if(data.source==='pair')lines.push('來源與指標 · Source and measure',data.metric,'第一方案 · First option',data.left,'第二方案 · Second option',data.right)
  else if(data.source==='own')lines.push('來源與目標 · Source and target',data.context,'通知或條件 · Notice or condition',data.notice)
  else lines.push('展板 · Calendar lab · D5 target, D7 deadline · one resource lost for one day',
   'D1–D7 · 延誤日數 · Days late · X 無解 / no plan · * 原已停用 / already off',
   ...[...box.querySelectorAll('[data-run]:not([hidden]) tbody tr')].map(row=>[...row.cells].map(c=>c.textContent).join(' ')))
  const error=checkCounts(data,cells())
  if(data.source!=='pair')lines.push('全部 / 達標 / 無解 · Total / met target / no plan', [data.total,data.hit,data.x].join(' / '))
  lines.push(error||countsLine(data),'','英文初稿 · First draft',data.draft,'',mode.selectedOptions[0].textContent,
   '質疑 · Challenge',data.question,'','英文修訂稿 · Revision',data.revision,'','修訂理由 · Reason',data.reason)
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}))
  a.download='private-writing-'+(index+1)+'.txt'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 if(new URLSearchParams(location.search).get('evidence')==='pair'&&records[index].source!=='pair'){
  if(records[index].locked||Object.entries(records[index]).some(([k,v])=>k!=='source'&&v)){
   records.push(blank())
   index=records.length-1
  }
  records[index].source='pair'
 }
 restore()
 get('sheet').disabled=log.disabled=get('new').disabled=false
 const openTarget=()=>{if(location.hash==='#evidence')box.open=true}
 window.addEventListener('hashchange',openTarget)
 document.querySelector('a[href="#evidence"]')?.addEventListener('click',()=>box.open=true)
 openTarget()
}
