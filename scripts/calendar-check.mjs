import assert from 'node:assert/strict'
import {calendar,solve,sweep,extend} from '../src/lib/calendar-lab.mjs'
const tasks='A 2 T - 0\nB 1 T+P - 0\nC 1 T A+B 0', days='T *\nP 2 4 6'
const model=calendar(7,tasks,days)
const b=solve(model)
assert.deepEqual([b.finish,b.choice,b.count,b.earliest],[5,[1,4,5],17,3])
assert.equal(solve(model,null,1).status,'limit')
assert.equal(sweep(model,b,1,true,2).status,'limit')
assert.equal(extend(model,b,1).status,'limit')
assert.equal(extend(model,b).rows[1].delay,null)
for(const late of [true,false]){
 const s=sweep(model,b,1,late)
 assert.equal(s.alreadyOff,4)
 assert.equal(s.cases.length,14)
 assert.equal(s.bins.reduce((a,v)=>a+v,0)+s.failures,14)
 assert.equal(s.cases.filter(r=>r.delay===null).length,late?1:0)
}
const repair=(notice,resource='P',start=4)=>solve(model,{resource,notice,start,length:1,plan:b.choice})
assert.equal(repair(1).finish,5)
assert.deepEqual(repair(3).choice,[1,6,7])
assert.equal(repair(3).moves,2)
assert.equal(repair(2,'T',2).status,'none')
assert.throws(()=>repair(5))
assert.deepEqual(sweep(model,b,1).rows.map(r=>r.delay),[2,0])
assert.deepEqual(sweep(model,b,1,true).rows[0].impossible,[2])
assert.equal(solve(calendar(4,tasks,days)).status,'none')
assert.equal(solve(calendar(4,tasks.split('\n').slice(0,2).join('\n'),days)).count,3)
assert.equal(solve(calendar(4,'W 3 T - 0','T 1 3 4')).status,'none')
assert.equal(solve(calendar(6,'A 2 T - 0\nB 3 S - 0\nC 1 T A+B 1','T *\nS *')).finish,5)
for(const [j,d] of [['W 0 T - 0','T *'],['W 1 T Q 0','T *'],['W 1 T - 1','T *'],['W 1 T - 0','T 0'],['W 1 T+T - 0','T *'],['A 1 T - 0','T *\nP *']])assert.throws(()=>calendar(4,j,d))
// A small independent triple loop catches loss of early dates and prefix mistakes.
let tests=0
for(let end=4;end<=10;end++){
 const m=calendar(end,tasks,days), orig=solve(m)
 const rows=[]
 for(let a=1;a<end;a++)for(const p of [2,4,6])for(let c=1;c<=end;c++)
  if(a+1<c&&p<c&&p!==a&&p!==a+1)rows.push([a,p,c])
 assert.equal(orig.count,rows.length)
 if(!rows.length)continue
 for(let k=1;k<=end;k++)for(let s=1;s+k-1<=end;s++)for(const r of ['T','P'])for(let n=1;n<=s;n++){
  const ok=rows.filter(([a,p,c])=>(r==='P'?[p]:[a,a+1,p,c]).every(d=>d<s||d>=s+k)
    &&[a,p,c].every((d,i)=>orig.choice[i]<n?d===orig.choice[i]:d>=n))
  const x=solve(m,{notice:n,resource:r,start:s,length:k,plan:orig.choice})
  assert.equal(x.count,ok.length)
  if(ok.length){
   const finish=Math.min(...ok.map(row=>row[2]))
   const shortest=ok.filter(row=>row[2]===finish)
   const changes=row=>row.filter((d,i)=>d!==orig.choice[i]).length
   assert.deepEqual([x.finish,x.earliest,x.moves],[finish,shortest.length,Math.min(...shortest.map(changes))])
   assert.ok(shortest.some(row=>row.join()===x.choice.join()&&changes(row)===x.moves))
  }else assert.equal(x.finish,null)
  tests++
 }
}
console.log('Passed calendar enumeration, errors, ties and',tests,'independent disruption comparisons')
