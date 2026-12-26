// Day 1 is bit 0. Input order specifies the tie break, not the order of work.
const lines=s=>s.trim().split(/\r?\n/).filter(s=>s.trim()).map(s=>s.trim().split(/\s+/))
const check=(ok,z,e)=>{if(!ok)throw Error(z+' · '+e)}
const id=/^[A-Za-z][A-Za-z0-9]{0,11}$/
const nat=(s,min,max)=>/^\d+$/.test(s)&&Number(s)>=min&&Number(s)<=max
const span=(start,len)=>((1<<len)-1)<<(start-1)

export function calendar(horizon,rows,days){
 check(nat(horizon,1,14),'期限填 1 至 14 的整數','Use 1–14 whole days')
 const end=+horizon, resources=[], masks=[], tasks=[], names=[]
 for (const [r,...list] of lines(days)){
  check(id.test(r)&&!resources.includes(r)&&list.length>0,'資源要有不同英數代號及日子','Give each resource a unique code and dates')
  let mask=0
  if(list.join(' ')==='*')mask=span(1,end)
  else for(const d of list){
   check(nat(d,1,14)&&!(mask&span(+d,1)),r+' 日期要在 1 至 14，不重複','Use distinct dates from 1 to 14')
   mask|=span(+d,1)
  }
  resources.push(r)
  masks.push(mask & span(1,end))
 }
 check(resources.length>=1&&resources.length<=12,'資源限 1 至 12 行','List 1–12 resources')
 for(const row of lines(rows)){
  const [name,duration,needs,depends,gap]=row
  check(row.length===5&&id.test(name)&&!names.includes(name)&&nat(duration,1,14)&&nat(gap,0,14),
   '每行五欄，代號不可重複，日數 1 至 14，等待 0 至 14','Use five fields, unique job codes, 1–14 days and 0–14 waiting days')
  const refs=(s,known)=>{
   const ids=s.split('+').map(k=>known.indexOf(k))
   check(!ids.includes(-1)&&new Set(ids).size===ids.length,name+' 有未知或重複代號，先列前置工作','Check names and duplicates. Put prerequisites first')
   return ids
  }
  const after=depends==='-'?[]:refs(depends,names)
  check(after.length||+gap===0,name+' 沒有前置，等待填 0','Use zero wait without a prerequisite')
  tasks.push({name,len:+duration,needs:refs(needs,resources),after,gap:+gap})
  names.push(name)
 }
 check(tasks.length>0&&tasks.length<=8,'工作限 1 至 8 行','List 1–8 jobs')
 const used=new Set(tasks.flatMap(t=>t.needs))
 check(used.size===resources.length,'有資源未分給任何工作','Assign every listed resource to a job')
 return {end,tasks,resources,masks}
}
export function solve(model,change=null,limit=400000){
 const {end,tasks,resources,masks}=model
 const free=masks.slice(), starts=[], finishes=[]
 let count=0,earliest=0,finish=null,moves=null,choice=null,trials=0,cut=false
 let today=1,original
 if(change){
  const {resource,start,length,notice,plan}=change, index=resources.indexOf(resource)
  check(index>=0&&nat(start,1,end)&&nat(length,1,end)&&+start+(+length)-1<=end&&nat(notice,1,+start),
   '消息日要早於或等於停用首日，整段要在期限內','Notice must be on or before the loss, entirely within the calendar')
  original=plan
  today=+notice
  free[index]&=~span(+start,+length)
 }
 function search(i,last,changed){
  if(i===tasks.length){
   count++
   if(finish===null||last<finish){finish=last;earliest=0;moves=Infinity}
   if(last===finish){
    earliest++
    if(changed<moves){moves=changed;choice=starts.slice()}
   }
   return
  }
  const t=tasks[i]
  const old=original?.[i], locked=old<today
  const lo=Math.max(locked?old:today,...t.after.map(j=>finishes[j]+1+t.gap))
  const hi=Math.min(end-t.len+1,locked?old:end)
  for(let s=lo;s<=hi;s++){
   if(++trials>limit){cut=true;return}
   const mask=span(s,t.len)
   if(!t.needs.every(r=>(free[r]&mask)===mask))continue
   starts[i]=s
   finishes[i]=s+t.len-1
   for(const r of t.needs)free[r]^=mask
   search(i+1,Math.max(last,finishes[i]),changed+Number(old!=null&&old!==s))
   for(const r of t.needs)free[r]^=mask
   if(cut)return
  }
 }
 search(0,0,0)
 if(cut)return {status:'limit',trials}
 return {status:count?'ok':'none',count,earliest,finish,moves,choice,trials}
}
// Sweep always keeps the same calendar, notice policy and duration for each item.
export function sweep(model,base,length,late=false,budget=2200000){
 const k=+length
 check(base.status==='ok'&&nat(length,1,model.end),'先核對原表及停用日數','Check the baseline and duration')
 const rows=[],cases=[],bins=new Array(model.end-base.finish+1).fill(0)
 let failures=0,alreadyOff=0
 for(const resource of model.resources){
  let delay=null,worst=[],impossible=[],examined=0
  for(let start=1;start<=model.end-k+1;start++){
   const r=solve(model,{resource,start,length:k,notice:late?start:1,plan:base.choice},Math.min(400000,budget))
   budget-=r.trials
   if(r.status==='limit')return {status:'limit'}
   examined++
   const off=!(model.masks[model.resources.indexOf(resource)]&span(start,k))
   if(off)alreadyOff++
   cases.push({resource,start,off,finish:r.finish,delay:r.finish===null?null:r.finish-base.finish,moves:r.moves,choice:r.choice})
   if(r.status==='none'){impossible.push(start);failures++}
   else{
    const d=r.finish-base.finish
    bins[d]++
    if(delay===null||d>delay){delay=d;worst=[]}
    if(d===delay)worst.push(start)
   }
  }
  rows.push({resource,delay,worst,impossible,examined})
 }
 return {status:'ok',rows,cases,bins,failures,alreadyOff}
}

// An extra workday uses the original resources. Rebuild the calendar from day one.
export function extend(model,base,budget=2200000){
 check(base.status==='ok','要先有原表','A baseline is required')
 const rows=[]
 for(const job of model.tasks){
  const tasks=model.tasks.map(t=>t===job?{...t,len:t.len+1}:t)
  const r=solve({...model,tasks},null,Math.min(400000,budget))
  if(r.status==='limit')return {status:'limit'}
  budget-=r.trials
  rows.push({job:job.name,length:job.len+1,finish:r.finish,delay:r.finish===null?null:r.finish-base.finish,choice:r.choice})
 }
 return {status:'ok',rows}
}
