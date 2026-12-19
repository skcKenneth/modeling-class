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
   const value=checked+' / '+required.length+'　已自行核對 · Checked by you'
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
 for(const t of tasks){
   t.button.addEventListener('click',()=>select(t.id))
   for(const field of [t.initial,t.revision,t.mark])field.addEventListener('input',()=>{progress();save()})
   t.hint.addEventListener('toggle',()=>{if(t.hint.open){t.usedHint=true;save()}})
 }
 progress()
 return {
   display(next){mode=next;move()},
   snapshot(){
     programs.set(selected,code.value)
     return {selected,programs:Object.fromEntries(programs),tasks:Object.fromEntries(tasks.map(t=>[t.id,{
       initial:t.initial.value,revision:t.revision.value,complete:t.mark.checked,usedHint:t.usedHint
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
     }
     selected=data.selected;selector.value=selected
     move();progress()
   },
   report(){
     return tasks.map(t=>'## '+t.id+' '+(t.mark.checked?'[x]':'[ ]')+'\n\n'+
       t.card.querySelector('.pair').textContent+'\n\n'+t.initial.value+'\n\n'+
       (t.usedHint?'已查看提示 · Hint opened\n\n':'')+t.revision.value+
       (programs.has(t.id)?'\n\n~~~python\n'+programs.get(t.id)+'\n~~~':'')).join('\n\n')
   }
 }
}
