const $=id=>document.getElementById(id)
const demos=JSON.parse($('scenarios').textContent)
const state=demos.map(s=>({level:s[6],x:s[7][0],y:s[7][1],pos:null,pin:null,stage:0,notes:'',field:true}))
const alternate=[[1,2],[1,0],[2,0],[2,0],[2,1],[0.5,0.8],[1,1.6],[0,1]]
const labels=[['引入','Ask'],['探索','Explore'],['理論','Theory'],['簡證','Proof'],['例題','Example'],['練習','Practice']]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const fmt=(n,d=3)=>n==null?'—':String(+n.toFixed(d)).replace('-','−')
const fix=n=>n.toFixed(2)
const pair=(node,zh,en)=>{const s=document.createElement('span');s.className='en';s.lang='en';s.textContent=en;node.replaceChildren(zh,' ',s)}
const axis=(x,y,u,v,cls='grid')=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" class="'+cls+'"/>'
const txt=(x,y,t,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+t+'</text>'
const dot=(x,y,r=5,c='#20586d',s='#fff')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="2"/>'
const curve=(d,c,w=2,pattern='none')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+pattern+'" stroke-linecap="round" stroke-linejoin="round"/>'
const link=(x,y,u,v,c,w=1.6,dash='none')=>curve('M'+x+' '+y+'L'+u+' '+v,c,w,dash)
const ink='#783455',blue='#185870'
let idx,S,L,R,A,G,H,raf=0
function stop(){
 cancelAnimationFrame(raf);raf=0
 $('play').textContent=reduced.matches?'分段 · Advance':'播放 · Play'
}
function trace(run,last,X,Y,c,w=2.6,pattern='none'){
 let d=''
 for(let i=0;i<=last;i++){
  const row=run.rows[i]
  d+=(i?'L':'M')+fix(X(row))+' '+fix(Y(row))
 }
 return curve(d,c,w,pattern)
}
function arrow(x,y,v,length,colour,w=1.3){
 if(!v||Math.hypot(...v)<1e-11)return ''
 const f=Math.atan2(-v[1],v[0]),cs=Math.cos(f),sn=Math.sin(f),end=x+length*cs,top=y+length*sn
 const tip=length*.33
 return curve('M'+x+' '+y+'L'+end+' '+top+'l'+(-tip*cs-tip*sn*.62)+' '+(-tip*sn+tip*cs*.62)+'M'+end+' '+top+'l'+(-tip*cs+tip*sn*.62)+' '+(-tip*sn-tip*cs*.62),colour,w)
}
function planeGrid(){
 const fig=$('plane'),W=fig.clientWidth,h=fig.clientHeight
 if(!W||!h)return
 const width=Math.min(h-58,W-72),k0=(W-width)/2,j0=(h-width)/2-3
 const {lo,hi,key,q}=R
 const X=x=>k0+width*(x-lo)/(hi-lo),Y=y=>j0+width*(hi-y)/(hi-lo)
 G={X,Y,k0,j0,width}
 fig.setAttribute('viewBox','0 0 '+W+' '+h)
 let bg=''
 for(let j=lo;j<=hi;j++){
  const cls=j===0?'axis':'grid'
  bg+=axis(X(j),Y(lo),X(j),Y(hi),cls)+axis(X(lo),Y(j),X(hi),Y(j),cls)
  bg+=txt(X(j),Y(lo)+24,fmt(j))+txt(X(lo)-13,Y(j)+4,fmt(j),'end')
 }
 bg+=txt(X(hi)+17,Y(0)+4,'x')+txt(X(0),Y(hi)-5,'y')
 if(L.field){
  const n=W>520&&h>430?16:12
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const x=lo+(i+.5)*(hi-lo)/n,y=lo+(j+.5)*(hi-lo)/n
   const v=velocity(key,q,x,y)
   if(!v||Math.hypot(...v)<1e-10)continue
   const f=width/n*.55,r=f/(2*Math.hypot(...v))
   bg+=arrow(X(x)-r*v[0],Y(y)+r*v[1],v,f,'#7997a5')
  }
 }
 const guide=(x,y,u,v,colour='#4d6a7b')=>link(X(x),Y(y),X(u),Y(v),colour,2.2,'6 5')
 const point=(x,y)=>curve('M'+X(x)+' '+Y(y)+'m-6 0 6 -6 6 6 -6 6 Z','#183c47',2)
 if(key==='still')bg+=guide(q,lo,q,hi,'#7c3d5c')+point(0,0)
 else if(key==='axes')bg+=guide(0,lo,0,hi,'#a64529')+guide(lo,0,hi,0,'#a64529')
 else if(key==='cycle')bg+=guide(1,lo,1,hi)+guide(lo,1,hi,1)+point(1,1)+point(0,0)
 else if(key==='compete'){
  bg+=guide(0,1/q,1,0,ink)+guide(0,1,1/q,0,blue)+point(0,0)+point(0,1)+point(1,0)
  if(q!==1)bg+=point(1/(1+q),1/(1+q))
 }else bg+=point(0,0)
 if(key==='euler'){
   bg+='<circle cx="'+X(0)+'" cy="'+Y(0)+'" r="'+width*Math.hypot(L.x,L.y)/8+'" fill="none" stroke="#82888d" stroke-width="2" stroke-dasharray="4 4" clip-path="url(#box)"/>'
 }
 if(A)bg+=trace(A,L.pin.pos,r=>X(r[1]),r=>Y(r[2]),'#5b6571',3,'6 5')+dot(X(A.x0),Y(A.y0),4,'white','#5b6571')
 fig.innerHTML='<defs><clipPath id="box"><rect x="'+k0+'" y="'+j0+'" width="'+width+'" height="'+width+'"/></clipPath></defs>'+bg+'<g id="motion"></g>'
}
function timeGrid(){
 const fig=$('times'),w=fig.clientWidth,h=fig.clientHeight
 const left=32,right=w-16,top=12,bottom=h-27
 const T=R.reason==='excluded'?R.cutoff:R.reason==='frame'?Math.min(S[8],Math.max(R.dt,R.rows.at(-1)[0]+R.dt)):S[8]
 const tick=Math.min(4,w<400?2:4)
 const X=t=>left+t/T*(right-left),Y=y=>bottom-(y-R.lo)/(R.hi-R.lo)*(bottom-top)
 H={X,Y,T,left,right,top,bottom}
 fig.setAttribute('viewBox','0 0 '+w+' '+h)
 let bg=''
 for(let i=0;i<=tick;i++){
  const t=T*i/tick
  bg+=axis(X(t),top,X(t),bottom)+txt(X(t),bottom+18,fmt(t,5),i===tick?'end':i===0?'start':'middle')
 }
 for(let j=R.lo;j<=R.hi;j+=R.lo===0?1:2)bg+=axis(left,Y(j),right,Y(j),j===0?'axis':'grid')+txt(left-6,Y(j)+4,fmt(j),'end')
 fig.innerHTML=bg+'<g id="signals"></g>'
}
function paint(){
 if(!G||!H)return
 const {X,Y}=G,row=R.rows[L.pos], [t,x,y,dx,dy,v]=row
 let path=trace(R,L.pos,r=>X(r[1]),r=>Y(r[2]),ink,3.4)
 if(R.key==='euler')for(const r of R.rows.slice(0,L.pos+1))path+=dot(X(r[1]),Y(r[2]),3.6,ink)
 const len=G.width*.082
 const hereX=X(x),hereY=Y(y)
 const norm=Math.hypot(dx,dy)
 const reach=norm>0?Math.max(0,Math.min(len,...[[hereX,dx], [hereY,-dy]].map(([p,d],j)=>{
   const a=j?G.j0:G.k0
   return Math.abs(d)<1e-12?len:((d>0?a+G.width-p:p-a)+8)*norm/Math.abs(d)
 }))):0
 path+=arrow(hereX,hereY,[dx,dy],reach,blue,2.6)
 path+=dot(X(L.x),Y(L.y),7.5,'white',ink)+dot(hereX,hereY,5.8)
 $('motion').innerHTML=path
 const {X:u,Y:z,top,bottom}=H
 $('signals').innerHTML=trace(R,L.pos,r=>u(r[0]),r=>z(r[1]),ink)+trace(R,L.pos,r=>u(r[0]),r=>z(r[2]),blue,2.4,'6 4')+
  link(u(t),top,u(t),bottom,'#677881',1.3,'2 4')+dot(u(t),z(x),4.5,ink)+dot(u(t),z(y),4.5,blue)
 const label=quantity(R.key,R.q,x,y)[0]
 const values=[['t',fmt(t,5)],['x',fmt(x)],['y',fmt(y)],[label,fmt(v,4)]]
 $('readings').innerHTML=values.map(([k,a])=>'<span>'+k+'<output>'+a+'</output></span>').join('')
 $('scrub').value=L.pos;$('scrub').setAttribute('aria-valuetext',values.flat().join(' '))
 $('single').disabled=$('last').disabled=L.pos===R.rows.length-1
 $('home').disabled=L.pos===0
 $('play').disabled=R.rows.length===1
 $('pin').disabled=L.pos===0
 $('plane').setAttribute('aria-label','相圖 · Phase plane '+values.flat().join(' '))
}
function setup(){
 const {q,key,reason,method}=R
 const [lo,hi]=domain(key)
 ;['x','y'].forEach(k=>{
   const el=$(k+'0');el.min=lo;el.max=hi;el.value=L[k];$(k+k).textContent=fmt(L[k])
 })
 $('par').textContent=S[4]+' ='
 for(let i=0;i<3;i++){
   $('k'+i).textContent=fmt(S[5][i]);$('k'+i).setAttribute('aria-pressed',L.level===i)
 }
 $('vectors').setAttribute('aria-pressed',L.field)
 $('clear').disabled=!A
 $('keepNote').textContent=A?'A　('+fmt(A.x0)+', '+fmt(A.y0)+')　'+S[4]+' = '+fmt(A.q)+'　t = '+fmt(A.rows[L.pin.pos][0],5):''
 $('method').textContent=method==='Exact'?'解析 · Exact':method==='RK4'?'近似 · RK4':'近似 · Euler'
 $('scrub').max=R.rows.length-1
 const end=R.rows.at(-1)[0]
 const note=reason==='frame'?['軌跡會離開畫框。最後可見取樣 t = '+fmt(end,5)+'。','The path exits the frame. Last visible sample at t = '+fmt(end,5)+'.']:
 reason==='excluded'?['方程在 t = '+fmt(R.cutoff,5)+' 失去定義，這個時刻不包括在內。','The equation is undefined at t = '+fmt(R.cutoff,5)+'. This endpoint is excluded.']:
 ['時間範圍 0 至 '+S[8]+'。','Time window 0 to '+S[8]+'.']
 $('limit').textContent=note.join(' ')
 planeGrid();timeGrid();paint()
}
function setPosition(j){
 stop();L.pos=Math.max(0,Math.min(R.rows.length-1,j));paint()
}
function selectStage(i){
 stop();L.stage=i
 Array.from($('steps').children).forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
 $('prev').disabled=i===0;$('next').disabled=i===5;$('place').textContent=(i+1)+' / 6'
 pair($('cue'),...S[9][i])
}
function loadLesson(n){
 stop();idx=n;S=demos[n];L=state[n]
 R=sample(S,L.level,L.x,L.y)
 A=L.pin?sample(S,L.pin.level,L.pin.x,L.pin.y):null
 if(L.pos==null)L.pos=Math.min(Math.round(1.2/R.dt),Math.floor((R.rows.length-1)*.6))
 $('model').value=n;$('notes').value=L.notes
 $('equations').replaceChildren(...S[3].split(/ {3,}/).map(text=>{
   const span=document.createElement('span');span.textContent=text;return span
 }))
 $('feedback').textContent=''
 selectStage(L.stage);setup()
}
function change(x,y,level=L.level){
 stop()
 const run=sample(S,level,x,y)
 if(!run){
  $('feedback').textContent='坐標軸不在定義域，保留原來的起點。 · Axes excluded. The last valid start is kept.'
  $('x0').value=L.x;$('y0').value=L.y
  return
 }
 const time=R.rows[L.pos][0]
 $('feedback').textContent=''
 Object.assign(L,{x,y,level,pos:Math.min(run.rows.length-1,Math.round(time/run.dt))})
 R=run;setup()
}
function tick(){
 if(raf){stop();return}
 const end=R.rows.length-1
 if(reduced.matches){setPosition(L.pos>=end?0:L.pos+Math.max(1,Math.round(end/15)));return}
 if(L.pos>=end)L.pos=0
 const start=L.pos,t0=performance.now(),ms=Math.max(2800,Math.min(14000,R.rows.at(-1)[0]*1050))
 $('play').textContent='暫停 · Pause'
 function frame(now){
   const next=Math.min(end,start+Math.floor(Math.max(now-t0,0)*end/ms))
   if(next!==L.pos||next===0){L.pos=next;paint()}
   if(next>=end)stop();else raf=requestAnimationFrame(frame)
 }
 raf=requestAnimationFrame(frame)
}

function bindCanvas(id,fn){
 const node=$(id)
 let pointer=null
 const act=e=>{
   const r=node.getBoundingClientRect()
   fn(e.clientX-r.left,e.clientY-r.top)
 }
 node.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   pointer=e.pointerId;node.setPointerCapture(pointer);act(e)
 }
 node.onpointermove=e=>{if(e.pointerId===pointer&&e.buttons)act(e)}
 node.onlostpointercapture=()=>{pointer=null}
}
bindCanvas('plane',(a,b)=>{
 const {k0,j0,width}=G
 if(a<k0-6||a>k0+width+6||b<j0-6||b>j0+width+6)return
 const val=s=>Math.round(10*(R.lo+(R.hi-R.lo)*Math.min(1,Math.max(0,s/width))))/10
 change(val(a-k0),val(j0+width-b))
})
bindCanvas('times',(x,y)=>setPosition(Math.round(H.T/R.dt*(x-H.left)/(H.right-H.left))))
$('model').onchange=e=>loadLesson(Number(e.target.value))
$('prev').onclick=()=>selectStage(L.stage-1)
$('next').onclick=()=>selectStage(L.stage+1)
$('scrub').oninput=e=>setPosition(Number(e.target.value))
$('x0').oninput=e=>change(Number(e.target.value),L.y)
$('y0').oninput=e=>change(L.x,Number(e.target.value))
for(const k of ['x','y'])$(k+'0').onkeydown=e=>{
 if(R.key!=='axes')return
 const d=['ArrowUp','ArrowRight'].includes(e.key)?1:['ArrowDown','ArrowLeft'].includes(e.key)?-1:0
 if(d&&L[k]===-d/10){
  e.preventDefault()
  change(k==='x'?d/10:L.x,k==='y'?d/10:L.y)
  $('feedback').textContent='略過零點，這是一條新軌跡。 · Skipped zero. This is a new trajectory.'
 }
}
$('home').onclick=()=>setPosition(0)
$('last').onclick=()=>setPosition(R.rows.length-1)
$('single').onclick=()=>setPosition(L.pos+1)
$('play').onclick=tick
$('vectors').onclick=()=>{L.field=!L.field;setup()}
$('pin').onclick=()=>{stop();L.pin={x:L.x,y:L.y,level:L.level,pos:L.pos};A=R;setup()}
$('clear').onclick=()=>{L.pin=null;A=null;setup()}
$('restart').onclick=()=>{
 Object.assign(L,{x:S[7][0],y:S[7][1],level:S[6],field:true,stage:0,pin:null,pos:0})
 loadLesson(idx)
}
$('preset').onclick=()=>{
 const [x,y]=alternate[idx]
 change(...(L.x===x&&L.y===y?S[7]:[x,y]))
}
$('notes').oninput=e=>L.notes=e.target.value
for(let j=0;j<3;j++)$('k'+j).onclick=()=>change(L.x,L.y,j)
demos.forEach((s,i)=>$('model').add(new Option(('0'+(i+1)).slice(-2)+'　'+s[1]+' · '+s[2],i)))
labels.forEach(([zh,en],i)=>{
 const b=document.createElement('button')
 b.innerHTML=(i+1)+' '+zh+' <span lang="en">'+en+'</span>'
 b.onclick=()=>selectStage(i);$('steps').append(b)
})
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{$('feedback').textContent='請使用瀏覽器全屏 · Use browser fullscreen'}
}
document.onfullscreenchange=()=>$('full').textContent=document.fullscreenElement?'離開 · Exit':'全屏 · Full'
document.onvisibilitychange=()=>{if(document.hidden)stop()}
reduced.onchange=stop
function download(text,type,name){
 const a=document.createElement('a'),href=URL.createObjectURL(new Blob(['\uFEFF',text],{type}))
 a.href=href;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),30000)
}
$('data').onclick=()=>{
 const metric=quantity(R.key,R.q,L.x,L.y)[0]
 const grid=[['method',S[4],'t','x','y','dx_dt','dy_dt',metric]]
 for(const row of R.rows.slice(0,L.pos+1))grid.push([R.method,R.q,...row])
 download(grid.map(r=>r.join(',')).join('\r\n'),'text/csv','Phase-'+R.key+'.csv')
 $('notice').textContent='已匯出截至游標位置的 '+(grid.length-1)+' 個取樣。 · Exported '+(grid.length-1)+' samples up to the cursor.'
}
$('save').onclick=()=>{
 stop()
 download(JSON.stringify({tag:'phase-10.5-v1',ids:demos.map(s=>s[0]),idx,state}),'application/json','Phase-10.5.json')
 $('notice').textContent='已匯出八組設定、保留軌跡及筆記。 · Eight setups, saved paths and notes exported.'
}
$('restore').onclick=()=>$('upload').click()
function valid(n,count){return Number.isInteger(n)&&n>=0&&n<count}
function readStart(item,i,allowNull){
 const {level,x,y,pos}=item
 if(!valid(level,3)||![x,y].every(v=>Number.isFinite(v)&&Math.abs(v*10-Math.round(v*10))<1e-8))throw Error()
 const check=sample(demos[i],level,x,y)
 if(!check||(!valid(pos,check.rows.length)&&!(allowNull&&pos===null)))throw Error()
 return {level,x,y,pos}
}
$('upload').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 e.target.value=''
 try{
   const file=JSON.parse((await f.text()).replace(/^\uFEFF/,''))
   if(file.tag!=='phase-10.5-v1'||!valid(file.idx,demos.length)||!Array.isArray(file.state)||file.state.length!==demos.length
     ||JSON.stringify(file.ids)!==JSON.stringify(demos.map(s=>s[0])))throw Error()
   const next=file.state.map((o,i)=>{
     const {stage,notes,field,pin}=o
     if(!valid(stage,6)||typeof field!=='boolean'||typeof notes!=='string'||notes.length>6000)throw Error()
     return {...readStart(o,i,true),stage,notes,field,pin:pin===null?null:readStart(pin,i,false)}
   })
   if(state.some(o=>o.pin||o.notes)){$('notice').textContent='已保留現有筆記及軌跡。請另開空白頁還原。 · Notes or pinned paths kept. Restore in a fresh tab.';return}
   state.splice(0,state.length,...next)
   loadLesson(file.idx)
   $('notice').textContent='已還原 · Restored'
 }catch{$('notice').textContent='檔案不符。保留現有進度。 · File mismatch. Current work kept.'}
}
const initial=new URLSearchParams(location.search).get('model')
loadLesson(Math.max(0,demos.findIndex(s=>s[0]===initial)))
const resize=new ResizeObserver(()=>{planeGrid();timeGrid();paint()})
resize.observe($('plane'));resize.observe($('times'))
