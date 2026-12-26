import {calendar,solve,sweep} from './calendar-lab.mjs'

export function mount(){
 const el=k=>document.getElementById('cal-'+k)
 const val=k=>el(k).value
 const make=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n}
 function table(root,columns,rows){
  const box=make('div',''), t=make('table','')
  box.className='ct-table'
  box.tabIndex=0
  box.setAttribute('aria-label',columns.join(' / '))
  const header=t.createTHead().insertRow()
  for(const label of columns)header.append(make('th',label))
  const body=t.createTBody()
  for(const row of rows){
   const tr=body.insertRow()
   row.forEach((v,i)=>tr.append(make(i?'td':'th',String(v))))
  }
  box.append(t);root.append(box)
 }
 const pairs=[...document.querySelectorAll('[data-pair]')]
 for(const btn of pairs)btn.onclick=()=>{
  btn.ariaPressed=String(btn.ariaPressed!=='true')
  el('hint').replaceChildren()
 }
 el('check').onclick=()=>{
  for(const btn of pairs){
   const [a,b]=btn.dataset.pair.split(',').map(Number)
   const bad=b>4||a===b||a+1===b
   if(bad!==(btn.ariaPressed==='true')){
    el('hint').textContent='('+a+', '+b+') '+(b>4?'最後一天是 D4。 · The calendar ends on D4.':bad?'A 用了 D'+a+'、D'+(a+1)+'。 · A occupies these two dates.':'兩件事都在期限內，哪一天重疊？ · Both fit. Is there any overlap?')
    return
   }
  }
  el('hint').textContent='三格都對，加入 C 再試。 · Three pairs survive. Now add C.'
 }

 let model,base,record
 const lock=()=>{el('save').disabled=true}
 const clear=key=>{el(key).replaceChildren();el(key).classList.remove('ct-error')}
 function invalidate(){
  for(const k of ['base','new','risk'])clear(k)
  model=base=record=null
  el('item').replaceChildren()
  lock()
 }
 const setup=()=>{if(!base||base.status!=='ok')throw Error('請先核對可行原表。 · Check a feasible baseline first.')}
 function act(button,dest,fn){
  el(button).onclick=()=>{
   clear(dest)
   try{fn(el(dest))}catch(err){el(dest).textContent=err.message;el(dest).classList.add('ct-error')}
  }
 }
 function display(root,r,notice){
  if(r.status==='limit')throw Error('未排完，縮短期限或減少工作再試。 · Search limit reached. Shorten the horizon or reduce jobs. No verdict.')
  if(r.status==='none')throw Error('本規則下無解。檢查期限、連續日、先後及已鎖定工作。 · No plan under these rules. Check the deadline, consecutive days, prerequisites and locked jobs.')
  const summary='可行表 Plans '+r.count+'　最早 Finish D'+r.finish+'　同樣快 Tied '+r.earliest
  root.append(make('p',summary))
  if(notice)root.append(make('p','延誤 Delay '+(r.finish-base.finish)+' 天 days　改期 Changed starts '+r.moves))
  const names=Array.from({length:model.end},(_,i)=>'D'+(i+1))
  table(root,['工作 Job',...names],model.tasks.map(({name,len},i)=>{
   const start=r.choice[i]
   return [name,...names.map((_,j)=>j+1>=start&&j<start+len?'●':'·')]
  }))
  if(notice)table(root,['工作 Job','原日 Old','新日 New','狀態 Status'],model.tasks.map(({name},i)=>[name,base.choice[i],r.choice[i],base.choice[i]<notice?'鎖定 Locked':base.choice[i]===r.choice[i]?'保留 Kept':'改期 Moved']))
 }
 el('inputs').oninput=invalidate
 el('shock').oninput=()=>{clear('new');clear('risk');lock();if(record){delete record.repair;delete record.comparison}}
 el('policy').onchange=()=>{clear('risk');lock()}
 act('run','base',root=>{
  const old=val('item')
  invalidate()
  model=calendar(val('end'),val('jobs'),val('days'))
  for(const item of model.resources)el('item').add(new Option(item,item))
  if(model.resources.includes(old))el('item').value=old
  else if(model.resources.includes('P'))el('item').value='P'
  base=solve(model)
  display(root,base)
  record={deadline:model.end,jobs:val('jobs'),available:val('days'),order:model.tasks.map(t=>t.name),base}
 })
 el('reset').onclick=()=>{
  invalidate()
  for(const k of ['jobs','days','end','from','news','k'])el(k).value=el(k).defaultValue
  el('policy').selectedIndex=0
  el('run').click()
 }
 act('fix','new',root=>{
  setup()
  const shock={resource:val('item'),start:+val('from'),length:+val('k'),notice:+val('news'),plan:base.choice}
  const result=solve(model,shock)
  record.repair={shock,result}
  display(root,result,shock.notice)
 })
 act('compare','risk',root=>{
  setup()
  lock()
  const k=val('k'),late=val('policy')==='late',s=sweep(model,base,k,late)
  if(s.status!=='ok')throw Error('未試完全部情境，請縮小規模。 · Incomplete comparison. Use fewer jobs or days.')
  root.append(make('p','試驗次數 Trials　'+s.rows.length+' × '+s.rows[0].examined+' = '+s.rows.length*s.rows[0].examined))
  table(root,['資源 Item','最長可行延誤 Worst feasible (days)','對應停用首日 Starts','無解首日 Infeasible starts'],s.rows.map(r=>[r.resource,r.delay??'—',r.worst.join(', ')||'—',r.impossible.join(', ')||'—']))
  if(s.rows.some(r=>r.impossible.length))root.append(make('p','有無解日子。決策前先處理這些日期，不能單靠最大可行延誤排名。 · Address failures before ranking by feasible delays.'))
  record.comparison={duration:+k,notice:late?'first lost day':'day 1',rows:s.rows}
  el('save').disabled=false
 })
 el('save').onclick=()=>{
  const f=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}))
  const a=document.createElement('a');a.href=f;a.download='calendar-trials.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(f),1500)
 }
}
