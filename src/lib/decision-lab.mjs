// Plain arithmetic shared by the studio and the downloadable practice sheets.
const fail=(z,e)=>{throw Error(z+' · '+e)}
const lines=s=>s.trim().split(/\r?\n/).map((line,i)=>({n:i+1,v:line.trim().split(/[,，\t]/).map(x=>x.trim())})).filter(row=>row.v.join('')!=='')
function number(x,lo,hi,label,integer=false){
 if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(String(x))||+x<lo||+x>hi||integer&&!Number.isInteger(+x))
  fail(label+' 請填 '+lo+' 至 '+hi+(integer?' 之間的整數':' 之間的數值'),label+' requires '+(integer?'an integer':'a number')+' from '+lo+' to '+hi)
 return Number(x)
}
export function historyRows(text){
 const list=lines(text)
 if(list.length>600)fail('最多 600 行','Use 600 rows or fewer')
 const ids=new Set(),rows=[],omit=[]
 for(const {v,n} of list){
  if(n===1&&v.join(',').toLowerCase()==='period,use,a,b')continue
  const [id,t,a,b]=v
  if(v.length!==4||!/^\d{1,6}$/.test(id)||!['0','1'].includes(t))
   fail('第 '+n+' 行應為時段、用否、A、B 四欄，用否填 0 或 1','Row '+n+' needs period,use,A,B with use 0 or 1')
  if(ids.has(+id))fail('第 '+n+' 行時段重複，先查原表','Duplicate period on row '+n+'. Check the source')
  ids.add(+id)
  if(t==='0'){omit.push(+id);continue}
  if(![a,b].every(v=>['0','1'].includes(v)))
   fail('第 '+n+' 行的標記不明。查原表，不能當零。要剔除整期，將第二欄改成 0 並記錄原因','Unknown flag on row '+n+'. Check the source. Do not count it as zero. To exclude the period, mark use 0 and record why')
  rows.push({id:+id,A:+a,B:+b,any:Math.max(+a,+b),both:+a*+b,sum:+a + +b})
 }
 if(!rows.length)fail('沒有可用的時段','No eligible periods')
 rows.sort((a,b)=>a.id-b.id)
 const gaps=rows.filter((r,i)=>i&&r.id!==rows[i-1].id+1).map(r=>r.id)
 return {rows,omit,gaps}
}
const total=(rows,key)=>rows.reduce((s,r)=>s+r[key],0)
export function compareHistory(text,key,holdout,window,fixed){
 const {rows,omit,gaps}=historyRows(text)
 const n=rows.length
 if(n<2)fail('至少要兩期可用資料，才能用前期預測後期','Use at least two eligible periods to test a forecast')
 if(!['A','B','any'].includes(key))fail('選擇判定方式','Choose a trigger')
 const h=number(holdout,1,n-1,'留後期數 / Test periods',true)
 const k=number(window,1,n-h,'回望期數 / Lookback',true)
 const base=number(fixed,0,100,'固定百分比 / Fixed %')/100
 const trace=[]
 for(let i=n-h;i<n;i++){
  const old=rows.slice(0,i),recent=old.slice(-k)
  trace.push({id:rows[i].id,actual:rows[i][key],full:total(old,key)/i,short:total(recent,key)/k,base})
 }
 const models=['full','short','base'].map((m,i)=>({key:m,score:trace.reduce((v,t)=>v+(t[m]-t.actual)**2,0)/h,
  next:[total(rows,key)/n,total(rows.slice(-k),key)/k,base][i]}))
 return {n,omit,gaps,first:rows[0].id,last:rows.at(-1).id,counts:Object.fromEntries(['A','B','both','any','sum'].map(m=>[m,total(rows,m)])),trace,models}
}
export function repeatCase(values){
 const n=number(values.base,1,1000000,'總次數 / Total',true)
 const x=number(values.hits,0,n,'發生次數 / Hits',true)
 const cost=number(values.loss,0,1e8,'單次代價 / Cost')
 const times=number(values.times,1,1000,'未來次數 / Repeats',true)
 const markup=number(values.extra,0,1000,'加幅 / Uplift')/100
 const limit=number(values.cash,0,1e10,'單期上限 / Limit')
 const p=x/n,mean=p*cost,locked=String(values.fee??'').trim()!==''
 const quote=locked?number(String(values.fee).trim(),0,1e10,'原定額 / Original fee'):mean*(1+markup)
 return {p,wait:p?1/p:null,mean,quote,locked,extra:quote-mean,expectedHits:p*times,once:1-(1-p)**times,
  diff:(quote-mean)*times,fixedOK:quote<=limit+1e-8,variableOK:cost<=limit}
}
export function comparePlans(text,cash){
 const limit=number(cash,0,1e10,'總上限 / Limit')
 const groups=[],ids=new Set()
 let checks=1
 for(const {n,v} of lines(text)){
  if(n===1&&v.join(',').toLowerCase()==='group,count,max,rate,fee')continue
  if(v.length!==5||!v[0]||v[0].length>16||ids.has(v[0]))fail('第 '+n+' 行要有五欄，組名不可重複，最多 16 字','Row '+n+' needs five columns and a unique group name up to 16 characters')
  const [name,c,b,p,f]=v
  ids.add(name)
  const a='第 '+n+' 行 / Row '+n+' '
  const count=number(c,1,100,a+'數量 / Count',true)
  const max=number(b,0,1e6,a+'最大 / Maximum')
  const rate=number(p,0,100,a+'概率 / %')/100
  const fee=number(f,0,1e6,a+'定額 / Fee')
  groups.push({name,count,max,rate,fee,mean:max*rate})
  checks*=count+1
 }
 if(!groups.length)fail('請加入資料','Enter at least one group')
 let best=null,ties=0,allowed=0,minimum=Infinity,allFixed=0,allMax=0,allMean=0
 const choices=groups.map(()=>0)
 for(const g of groups){allFixed+=g.count*g.fee;allMax+=g.count*g.max;allMean+=g.count*g.mean}
 if(checks>250000){
  minimum=groups.reduce((s,g)=>s+Math.min(g.fee,g.max)*g.count,0)
  best=minimum<=limit+1e-7?extendPlans(groups,limit):null
  return {groups,pruned:true,minimum,best,allFixed,allMax,allMean}
 }
 function visit(i,mean,max){
  if(i===groups.length){
   minimum=Math.min(minimum,max)
   if(max>limit+1e-7)return
   allowed++
   if(best&&mean>best.mean+1e-7)return
   if(!best||mean<best.mean-1e-7){ties=1}
   else{ties++;if(max>=best.max-1e-7)return}
   best={mean,max,choices:[...choices]}
   return
  }
  const g=groups[i]
  for(let u=0;u<=g.count;u++){
   choices[i]=u
   visit(i+1,mean+u*g.mean+(g.count-u)*g.fee,max+u*g.max+(g.count-u)*g.fee)
  }
 }
 visit(0,0,0)
 return {groups,checks,allowed,minimum,best,ties,allFixed,allMax,allMean}
}

// A cheaper prefix that also needs no more cash stays preferable after any
// identical suffix. This removes dominated choices, so counts are not reported.
function extendPlans(groups,limit){
 let front=[{mean:0,max:0,choices:[]}],work=0
 for(const g of groups){
  const size=front.length*(g.count+1)
  work+=size
  if(size>50000||work>350000)fail('保留的方案仍太多。請參閱「項目各有不同」的逐行檢查法','Too many remaining plans. See the row check under “Different items”')
  const next=[]
  for(const old of front)for(let u=0;u<=g.count;u++){
   const fees=(g.count-u)*g.fee,max=old.max+u*g.max+fees
   if(max<=limit+1e-7)next.push({max,mean:old.mean+u*g.mean+fees,old,u})
  }
  next.sort((a,b)=>a.max-b.max||a.mean-b.mean)
  front=[]
  let least=Infinity
  for(const x of next)if(x.mean<least-1e-9){
   front.push({mean:x.mean,max:x.max,choices:[...x.old.choices,x.u]})
   least=x.mean
  }
 }
 return front.at(-1)??null
}
