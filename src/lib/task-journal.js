// A task owns its own DOM node, even when moved between the reader and lab.
// The projector receives only the public lesson text.
export function journal({code,save,stale}){
 const q=s=>document.querySelector(s), selector=q('#task-selector')
 if(!selector)return null
 const initialCode=code.value, workspace=q('#lab-task')
 const tasks=[...document.querySelectorAll('[data-task]')].map(card=>{
   const id=card.dataset.task, slot=q('[data-slot="'+id+'"]')
   slot.append(card)
   return {card,slot,id,core:['now','later','capstone'].includes(card.dataset.type),
     fields:[...card.querySelectorAll('[data-probe]')],checkedValues:false,previous:false,
     state:card.querySelector('[data-review-state]'),feedback:card.querySelector('[data-probe-msg]'),
     initial:card.querySelector('[data-attempt="initial"]'),revision:card.querySelector('[data-attempt="revision"]'),
     mark:card.querySelector('[data-attempt="complete"]'),hint:card.querySelector('.task-hint'),
     button:card.querySelector('.task-lab'),usedHint:false}
 })
 const ids=['',...tasks.map(t=>t.id)]
 const programs=new Map()
 let selected='', mode='read'
 function progress(){
   const required=tasks.filter(t=>t.core)
   const checked=required.filter(t=>t.mark.checked).length
   const value=checked+' / '+required.length+'　已完成自查紀錄，不代表評分 · Self-reviews recorded, not graded'
   if(q('#progress').textContent!==value)q('#progress').textContent=value
 }
 function move(){
   for(const t of tasks){
     const current=t.id===selected&&mode==='lab'
     const target=current?workspace:t.slot
     if(t.card.parentElement!==target)target.append(t.card)
     t.button.hidden=current
   }
   q('#lab-example').hidden=!!selected
   q('#backups').hidden=mode==='present'
 }
 function select(id,persist=true){
   if(!ids.includes(id))return
   if(selected!==id){
     programs.set(selected,code.value)
     selected=id
     code.value=programs.get(id)??initialCode
     stale()
   }
   selector.value=selected
   move()
   if(persist)save()
 }
 selector.onchange=()=>select(selector.value)
 function fits(field){
   const raw=field.value.normalize('NFKC').trim()
   return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw)&&Math.abs(Number(raw)-Number(field.dataset.probe))<1e-8
 }
 function validate(t){
   const reason=!t.initial.value.trim()?'先在上方寫初稿。 · Write your first attempt above.':
     t.fields.length&&!t.checkedValues?'打開「對照課後版，再修訂」核對數字。 · Open Compare and revise to check the numbers.':
     !t.revision.value.trim()?'打開對照欄，記下改動或驗算。 · Record a change or a check under Compare and revise.':''
   t.mark.disabled=!!reason
   if(reason)t.mark.checked=false
   const prefix=t.previous?'已保留舊自評，請補核對紀錄。 · Previous self-mark retained. Add evidence. ':''
   const text=prefix+(reason||'文字由你自行覆核。 · Review your own written reasoning.')
   if(t.state.textContent!==text)t.state.textContent=text
 }
 function reviewNumbers(t){
   for(const field of t.fields)field.setAttribute('aria-invalid',String(!fits(field)))
   const wrong=t.fields.find(f=>!fits(f))
   t.checkedValues=!wrong
   t.feedback.textContent=wrong?wrong.value.trim()?wrong.dataset.advice:'請填入數值。 · Enter the missing value.':
      '數字相符。請再解釋理由。 · Values match. Explain why.'
   return wrong
 }
 for(const t of tasks){
   t.button.addEventListener('click',()=>select(t.id))
   t.card.querySelector('[data-verify]')?.addEventListener('click',()=>{
     const wrong=reviewNumbers(t)
     validate(t);progress();save();wrong?.focus()
   })
   for(const field of [t.initial,t.revision,t.mark,...t.fields])field.addEventListener('input',()=>{
     if(field!==t.mark)t.mark.checked=false
     if(t.mark.checked)t.previous=false
     if(t.fields.includes(field)){
       t.checkedValues=false;t.feedback.textContent=''
       for(const input of t.fields)input.removeAttribute('aria-invalid')
     }
     validate(t);progress();save()
   })
   t.hint.addEventListener('toggle',()=>{if(t.hint.open){t.usedHint=true;save()}})
   validate(t)
 }
 progress()
 return {
   display(next){mode=next;move()},
   snapshot(){
     programs.set(selected,code.value)
     return {selected,programs:Object.fromEntries(programs),tasks:Object.fromEntries(tasks.map(t=>[t.id,{
       initial:t.initial.value,revision:t.revision.value,complete:t.mark.checked,usedHint:t.usedHint,
       calculations:t.fields.map(f=>f.value),checkedValues:t.checkedValues,previous:t.previous
     }]))}
   },
   restore(data){
     if(!data||!ids.includes(data.selected)||!data.programs||!data.tasks)throw Error('Invalid task backup')
     for(const [key,program] of Object.entries(data.programs))if(!ids.includes(key)||typeof program!=='string')throw Error('Invalid program')
     for(const t of tasks){
       const entry=data.tasks[t.id]
       if(!entry||typeof entry.initial!=='string'||typeof entry.revision!=='string'||typeof entry.complete!=='boolean'||typeof entry.usedHint!=='boolean')throw Error('Invalid task')
     }
     programs.clear()
     for(const [key,program] of Object.entries(data.programs))programs.set(key,program)
     for(const t of tasks){
       const entry=data.tasks[t.id]
       t.initial.value=entry.initial;t.revision.value=entry.revision;t.mark.checked=entry.complete
       t.usedHint=entry.usedHint;t.hint.open=false
       t.previous=!!entry.previous
       t.fields.forEach((f,i)=>{
         const v=entry.calculations?.[i]
         f.value=typeof v==='string'?v.slice(0,32):''
         f.removeAttribute('aria-invalid')
       })
       t.checkedValues=false
       if(t.feedback)t.feedback.textContent=''
       if(t.fields.length&&entry.checkedValues)reviewNumbers(t)
       validate(t)
       if(entry.complete&&!t.mark.checked){t.previous=true;validate(t)}
     }
     selected=data.selected;selector.value=selected
     move();progress()
   },
   report(){
     return tasks.map(t=>'## '+t.id+' '+(t.mark.checked?'[x]':'[ ]')+'\n\n'+
       (t.card.querySelector(q('.lesson')?.dataset.track==='first'?'[data-first-only] .pair':'[data-full-lesson] .pair')??t.card.querySelector('.pair')).textContent+'\n\n'+t.initial.value+'\n\n'+
       (t.usedHint?'已查看提示 · Hint opened\n\n':'')+
       (t.previous?'舊自評 · Previous self-mark\n\n':'')+
       t.fields.map(f=>f.parentElement.textContent.trim()+' '+f.value+'\n\n').join('')+t.revision.value+
       (programs.has(t.id)?'\n\n~~~python\n'+programs.get(t.id)+'\n~~~':'')).join('\n\n')
   }
 }
}
