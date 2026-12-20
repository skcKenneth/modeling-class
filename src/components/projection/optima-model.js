// One state supplies the crosshair, both plots, numeric readings and data export.
export function geometry(scene,level){
 const [key,,,,,,levels]=scene,q=levels[level]
 const lo=key==='batch'?1:key==='stock'?10:0
 const hi=key==='stock'?60:key==='budget'?q:['descent','saddle'].includes(key)?10:12
 const cost=(x,y=0)=>{
   if(key==='batch')return x+q/x
   if(key==='jump')return (x-4)**2+12-(x>=7?q:0)
   if(key==='descent')return (x-6)**2+2*(y-5)**2
   if(key==='saddle')return (x-5)**2-q*(y-5)**2
   if(key==='budget')return (x-8)**2+2*(y-6)**2
   if(key==='stock')return (60-x)*((6-q)*x-90)/180
   throw Error('Unknown example')
 }
 const at=x=>cost(x,key==='budget'?q-x:0)
 const g=x=>x*(60-x)/180
 const row=(x,y)=>key==='stock'?[x,1+90/x,7-q,g(x),cost(x)]:key==='batch'?[x,x,q/x,cost(x)]:key==='jump'?[x,(x-4)**2+12,x>=7?q:0,cost(x)]:[x,y,cost(x,y)]
 const titles={stock:['x','c','p−τ','g','π'],batch:['x','x (wait)','a/x','C'],jump:['x','Base','Discount','C'],descent:['x','y','F'],saddle:['x','y','F'],budget:['x','y','F']}[key]
 const headings={batch:['連續成本 · Continuous cost','整批成本 · Integer batches'],jump:['合約成本 · Contract cost','候選位置 · Candidates'],descent:['等高線 · Contours','每步誤差 · Error by step'],saddle:['等高線 · Contours','兩個截面 · Two slices'],budget:['時間分配 · Allocation','可行成本 · Feasible cost'],stock:['每批點數 · Credits per batch','每月供應及盈餘 · Supply and surplus']}[key]
 return {key,q,lo,hi,cost,at,g,row,titles,headings}
}
export function route(m,x,y){
 const n=10
 if(m.key==='descent'){
   const trail=[]
   for(let i=0;i<=n;i++){
     trail.push([x,y])
     const dx=2*(x-6),dy=4*(y-5)
     x-=m.q*dx;y-=m.q*dy
   }
   return trail
 }
 return Array.from({length:(m.hi-m.lo)*10+1},(_,i)=>{
   const a=m.lo+i/10
   return [a,m.key==='budget'?Math.round((m.q-a)*10)/10:m.key==='saddle'?y:0]
 })
}
