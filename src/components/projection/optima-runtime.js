const $=id=>document.getElementById(id)
const examples=JSON.parse($('examples').textContent)
const fresh=s=>({level:s[7],x:s[8][0],y:s[8][1],pos:0,stage:0,shown:false,notes:''})
const states=examples.map(fresh)
const labels=['引入 · Ask','探索 · Explore','理論 · Theory','簡證 · Proof','例題 · Example','練習 · Practice']
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),snap=v=>Math.round(v*10)/10
const fmt=(x,n=3)=>String(+x.toFixed(n)).replace('-','−')
const precise=v=>v!==0&&Math.abs(v)<.0005?v.toExponential(3):fmt(v,6)
const ink='var(--ink)',alt='var(--alt)',thin='#8298ac'
const reach=(a,b,n=120)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
const text=(x,y,t,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+t+'</text>'
const line=(x,y,X,Y,c=thin,w=1,d='none')=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+d+'"/>'
const marker=(x,y,c=ink,r=4,h=false)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(h?'white':c)+'" stroke="'+c+'" stroke-width="2"/>'
const box=(x,y,c=alt,r=4)=>'<rect x="'+(x-r)+'" y="'+(y-r)+'" width="'+(2*r)+'" height="'+(2*r)+'" fill="'+c+'"/>'
const writePair=(node,zh,en)=>{const second=document.createElement('span');second.lang='en';second.className='en';second.textContent=en;node.replaceChildren(zh,second)}
let index,scene,S,M,trail,current,anim=0,A,B
function graph(id,x1,x2,y1,y2,xt,yt,xlabel,ylabel,square=false){
 const svg=$(id),W=svg.clientWidth,H=svg.clientHeight
 const size=Math.min(W-76,H-66)
 const l=square?(W-size)/2+7:44,r=square?l+size:W-22,t=square?(H-size)/2-3:18,b=square?t+size:H-34
 const X=x=>l+(x-x1)/(x2-x1)*(r-l),Y=y=>b-(y-y1)/(y2-y1)*(b-t)
 const U=x=>clamp(x1+(x-l)/(r-l)*(x2-x1),x1,x2),V=y=>clamp(y1+(b-y)/(b-t)*(y2-y1),y1,y2)
 const poly=(pts,c=ink,d='none',w=2.6)=>'<polyline points="'+pts.map(([x,y])=>X(x).toFixed(2)+','+Y(y).toFixed(2)).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+d+'"/>'
 const curve=(fn,a=x1,z=x2,c=ink,d='none',w=2.6)=>poly(reach(a,z).map(x=>[x,fn(x)]),c,d,w)
 let grid='<defs><clipPath id="cut'+id+'"><rect x="'+l+'" y="'+t+'" width="'+(r-l)+'" height="'+(b-t)+'"/></clipPath></defs>'
 for(const v of xt){
  grid+=line(X(v),t,X(v),b,'#dde4e9')+text(X(v),b+21,fmt(v),v===x1?'start':v===x2?'end':'middle')
 }
 for(const v of yt){
  grid+=line(l,Y(v),r,Y(v),v===0?thin:'#dde4e9')+text(l-6,Y(v)+5,fmt(v),'end')
 }
 grid+=text(r+12,b+2,xlabel)+text(l+4,14,ylabel,'start')
 svg.setAttribute('viewBox','0 0 '+W+' '+H)
 const finish=(lines,points='')=>{svg.innerHTML=grid+'<g clip-path="url(#cut'+id+')">'+lines+'</g>'+points}
 const pin=(x,y)=>line(X(x),b,X(x),Y(y),alt,1.5,'3 3')+marker(X(x),Y(y),alt,5.7,true)
 const cross=(x,y)=>line(X(x),t,X(x),b,alt,1.4,'4 4')+line(l,Y(y),r,Y(y),alt,1.4,'4 4')
 return {X,Y,U,V,l,r,t,b,curve,poly,finish,pin,cross}
}
function render(){
 const {key,q,cost,at,g}=M,[x,y]=trail[current],show=S.shown
 let a='',b='',pa='',pb='',note,leg
 if(key==='batch'){
  const ticks=[1,3,5,7,9,12],high=q===48?50:q===30?32:24
  A=graph('a',1,12,0,high,ticks,reach(0,high,4),'x','C')
  B=graph('b',1,12,0,high,ticks,reach(0,high,4),'n','C')
  const ints=reach(1,12,11),min=Math.min(...ints.map(at))
  a=A.curve(at)
  pa=A.pin(x,at(x))
  const sel=Math.round(x)
  for(const n of ints){
   b+=line(B.X(n),B.b,B.X(n),B.Y(at(n)),thin,2)
   pb+=marker(B.X(n),B.Y(at(n)),ink,3)
   if(show&&Math.abs(at(n)-min)<1e-9)pb+=box(B.X(n),B.Y(at(n)),alt,5)
  }
  pb+='<circle cx="'+B.X(sel)+'" cy="'+B.Y(at(sel))+'" r="8.5" fill="none" stroke="'+alt+'" stroke-width="2"/>'
  if(show)pa+=box(A.X(Math.sqrt(q)),A.Y(2*Math.sqrt(q)))
  leg=['拖動選擇批量 · Drag to choose x','圓圈為最接近的整數 · Ring marks nearest integer']
  const best=ints.filter(n=>Math.abs(at(n)-min)<1e-9).join(', ')
  note=['連續量下界 '+fmt(2*Math.sqrt(q))+'。整數最優批量 '+best+'，成本 '+fmt(min)+'。','Continuous lower bound '+fmt(2*Math.sqrt(q))+'. Best integer size '+best+' at cost '+fmt(min)+'.']
 }else if(key==='jump'){
  A=graph('a',0,12,0,80,[0,2,4,7,10,12],[0,20,40,60,80],'x','C')
  B=graph('b',3,8,0,24,[3,4,5,6,7,8],[0,6,12,18,24],'x','C')
  for(const view of [A,B]){
    const end=view===A?12:8,start=view===A?0:3
    const path=view.curve(t=>(t-4)**2+12,start,7)+view.curve(at,7,end,alt)
    let marks=marker(view.X(7),view.Y(21),ink,5,true)+box(view.X(7),view.Y(21-q))
    if(show)marks+=box(view.X(4),view.Y(12),ink,5)
    if(x>=start&&x<=end)marks=view.pin(x,at(x))+marks
    if(view===A){a=path;pa=marks}else{b=path;pb=marks}
  }
  leg=['空心點不包括在左段 · Open endpoint excluded','局部放大 3–8 小時 · Detail from 3 to 8 hours']
  note=['4 小時為 12 點，7 小時為 '+(21-q)+' 點。'+(q===9?'兩者同為最低。':(q<9?4:7)+' 小時較低。'),'Cost at 4 is 12 and at 7 is '+(21-q)+'. '+(q===9?'Both attain the minimum.':(q<9?4:7)+' hours costs less.')]
 }else if(key==='stock'){
  const xt=[10,20,30,40,50,60],c=t=>1+90/t,L=90/(6-q),P=(60+L)/2
  A=graph('a',10,60,0,12,xt,[0,3,6,9,12],'x','c, p−τ')
  B=graph('b',10,60,-20,20,xt,[-20,-10,0,10,20],'x','g, π')
  a=A.curve(c)+A.curve(()=>7-q,10,60,alt,'7 4')
  b=B.curve(g)+B.curve(at,10,60,alt,'7 4')
  pa=A.pin(x,c(x))+box(A.X(x),A.Y(7-q))
  pb=line(B.X(x),B.t,B.X(x),B.b,thin,1.6,'4 4')+marker(B.X(x),B.Y(g(x)),ink,5,true)+box(B.X(x),B.Y(at(x)))
  if(show){
    pa+=marker(A.X(L),A.Y(7-q),ink,4)
    pb+=marker(B.X(30),B.Y(g(30)),ink,4)+box(B.X(P),B.Y(at(P)),alt,5)
  }
  leg=['實線成本，虛線淨單價 · Cost, dashed net price','實線批數，虛線點數 · Batches, dashed credits']
  note=['門檻 '+fmt(L)+'，最大供應 30，最大盈餘 '+fmt(P)+'。比較的是三個位置。','Entry at '+fmt(L)+', most supply at 30 and greatest surplus at '+fmt(P)+'. Compare stock positions.']
 }else{
  const budget=key==='budget',saddle=key==='saddle'
  const high=budget?12:10,xt=budget?[0,3,6,9,12]:[0,2,4,6,8,10]
  A=graph('a',0,high,0,high,xt,xt,'x','y',true)
  if(!saddle){
   const cx=budget?8:6,cy=budget?6:5
   for(const v of [2,6,12,20,32,48,72,100])a+=A.poly(reach(0,Math.PI*2,144).map(t=>[cx+Math.sqrt(v)*Math.cos(t),cy+Math.sqrt(v/2)*Math.sin(t)]),'#8197ad','none',1.3)
   a+=marker(A.X(cx),A.Y(cy),ink,3)
  }
  if(budget){
    const xx=(2*q-4)/3
    B=graph('b',0,q,0,144,reach(0,q,3),[0,36,72,108,144],'x','F')
    a+=A.poly([[0,q],[q,0]],ink)
    b=B.curve(at)
    pa=A.pin(x,y);pb=B.pin(x,cost(x,y))
    if(show){
     const v=at(xx)
     a+=A.poly(reach(0,Math.PI*2,144).map(t=>[8+Math.sqrt(v)*Math.cos(t),6+Math.sqrt(v/2)*Math.sin(t)]),alt,'6 4',2)
     pa+=box(A.X(xx),A.Y(q-xx));pb+=box(B.X(xx),B.Y(v))
    }
    leg=['粗線滿足時數限制 · Bold line is feasible','左圖粗線上的成本 · Costs along the bold line']
    note=['連續最小值 '+fmt(at(xx))+'，分配 ('+fmt(xx)+', '+fmt(q-xx)+')。虛線為相切的等高線。','Continuous minimum '+fmt(at(xx))+' at ('+fmt(xx)+', '+fmt(q-xx)+'). Dashed contour is tangent.']
  }else if(saddle){
    B=graph('b',0,10,-50,30,xt,[-50,-30,-10,0,10,30],'s','F')
    for(const v of [1,4,9,16,25])for(const sign of [-1,1]){
     a+=A.poly(reach(0,10).map(t=>[5+sign*Math.sqrt(v+q*(t-5)**2),t]),ink,'none',1.3)
     a+=A.poly(reach(0,10).map(t=>[t,5+sign*Math.sqrt((v+(t-5)**2)/q)]),alt,'5 4',1.3)
    }
    a+=A.cross(x,y)
    if(show)for(const sign of [-1,1])a+=A.poly([[0,5-sign*5/Math.sqrt(q)],[10,5+sign*5/Math.sqrt(q)]],'#1d5460','3 2',2.2)
    pa=marker(A.X(x),A.Y(y),ink,5,true)
    b=B.curve(s=>cost(s,y))+B.curve(s=>cost(x,s),0,10,alt,'6 4')
    pb=marker(B.X(x),B.Y(cost(x,y)),ink,6,true)+box(B.X(y),B.Y(cost(x,y)),alt,3)
    leg=['實線為正，虛線為負 · Solid positive, dashed negative','實線變 x，虛線變 y · Vary x, dashed varies y']
    note=['中心 (5, 5) 是鞍點。新增的兩條點線滿足 F = 0。','The center (5, 5) is a saddle. The two added dotted lines have F = 0.']
  }else{
    B=graph('b',0,10,0,90,xt,[0,20,40,60,80],'n','F')
    a+=A.poly(trail.slice(0,current+1))
    pa=box(A.X(S.x),A.Y(S.y),ink)+marker(A.X(x),A.Y(y),alt,5.5,true)
    b=B.poly(trail.slice(0,current+1).map(([u,v],i)=>[i,cost(u,v)]))
    for(let i=0;i<=current;i++)pb+=marker(B.X(i),B.Y(cost(...trail[i])),ink,2)
    pb+=B.pin(current,cost(x,y))
    if(show&&current<10)a+=A.poly([[x,y],trail[current+1]],alt,'4 3',2)
    leg=['方塊為起點 · Square marks the start','點按步數回看 · Tap a step to seek']
    note=['每一步兩個偏差各乘 '+fmt(1-2*q)+' 和 '+fmt(1-4*q)+'。十步後 F ≈ '+precise(cost(...trail[10]))+'。','Offset factors per step are '+fmt(1-2*q)+' and '+fmt(1-4*q)+'. After ten steps F ≈ '+precise(cost(...trail[10]))+'.']
  }
 }
 A.finish(a,pa);B.finish(b,pb)
 $('aKey').textContent=leg[0];$('bKey').textContent=leg[1]
 writePair($('explain'),...note);$('explain').hidden=!show
 const labels={jump:['x','原價 Base','折扣 Cut','C'],batch:['x','等候 Wait','a/x','C']}
 const nums=M.row(x,y)
 $('readings').innerHTML=(key==='descent'?'<span>n　<output>'+current+'</output></span>':'')+nums.map((v,i)=>'<span><b>'+(labels[key]||M.titles)[i]+'</b>　<output>'+(v!==0&&Math.abs(v)<.0005?v.toExponential(2):fmt(v))+'</output></span>').join('')
 $('scrub').value=current
 $('scrub').setAttribute('aria-valuetext',$('readings').textContent)
 $('prev').disabled=current===0
 $('next').disabled=current===trail.length-1
 $('show').setAttribute('aria-pressed',show)
 $('show').textContent=show?'隱藏 · Hide':'揭示 · Reveal'
}


function stop(){
 cancelAnimationFrame(anim);anim=0
 $('play').textContent=motion.matches?'單步 · Step':'播放 · Play'
}
function seek(n){
 current=clamp(Math.round(n),0,trail.length-1)
 if(M.key==='descent')S.pos=current
 else S.x=trail[current][0]
 render()
}
function update(){
 stop()
 M=geometry(scene,S.level)
 const step=M.key==='descent'
 S.x=clamp(snap(S.x),M.lo,M.hi)
 trail=route(M,S.x,S.y)
 const [a,b]=M.headings
 $('aLabel').textContent=a;$('bLabel').textContent=b
 $('travel').textContent=step?'n':'x'
 $('scrub').max=trail.length-1
 $('startRow').hidden=!step;$('yRow').hidden=!step&&M.key!=='saddle'
 $('yl').textContent=step?'y₀':'y'
 $('xs').value=S.x;$('ys').value=S.y
 scene[6].forEach((v,i)=>{
   $('q'+i).textContent=v
   $('q'+i).setAttribute('aria-pressed',S.level===i)
 })
 seek(step?S.pos:(S.x-M.lo)*10)
}
function cue(i){
 S.stage=i
 Array.from($('tabs').children).forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
 writePair($('cue'),...scene[9][i])
}
function activate(i){
 index=i;scene=examples[i];S=states[i]
 document.body.classList.toggle('violet',scene[0]==='stock')
 $('scene').selectedIndex=i
 $('equation').textContent=scene[4];$('par').textContent=scene[5]+' ='
 $('notes').value=S.notes
 $('message').textContent=''
 $('help').textContent='拖圖或移動下方滑桿。聚焦滑桿後可按方向鍵。 · Drag a plot or use arrow keys on a slider.'
 cue(S.stage);update()
}
examples.forEach(([key,unit,zh,en])=>$('scene').add(new Option(unit+'　'+zh+' · '+en,key)))
labels.forEach((name,i)=>{
 const button=document.createElement('button')
 button.textContent=name
 button.onclick=()=>{stop();cue(i)}
 $('tabs').append(button)
})
$('scene').onchange=()=>activate($('scene').selectedIndex)
$('reset').onclick=()=>{states[index]={...fresh(scene),notes:S.notes,stage:S.stage};activate(index)}
$('show').onclick=()=>{S.shown=!S.shown;render()}
$('notes').oninput=()=>{S.notes=$('notes').value}
for(let i=0;i<3;i++)$('q'+i).onclick=()=>{S.level=i;update()}
$('home').onclick=()=>{stop();seek(0)}
$('prev').onclick=()=>{stop();seek(current-1)}
$('next').onclick=()=>{stop();seek(current+1)}
$('scrub').oninput=e=>{stop();seek(+e.target.value)}
for(const c of ['x','y'])$(c+'s').oninput=e=>{S[c]=+e.target.value;S.pos=0;update()}
for(const id of ['a','b']){
 const svg=$(id)
 function move(e){
   stop()
   const left=id==='a',map=left?A:B,bounds=svg.getBoundingClientRect()
   const x=map.U(e.clientX-bounds.left)
   if(left&&(M.key==='saddle'||M.key==='descent')){
     S.x=snap(x);S.y=snap(map.V(e.clientY-bounds.top));S.pos=0;update()
   }else if(M.key==='descent')seek(x)
   else seek(((M.key==='batch'&&!left?Math.round(x):x)-M.lo)*10)
 }
 svg.onpointerdown=e=>{if(e.isPrimary&&e.button===0){svg.setPointerCapture(e.pointerId);move(e)}}
 svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))move(e)}
}
$('play').onclick=()=>{
 if(anim){stop();return}
 if(current===trail.length-1)seek(0)
 if(motion.matches){seek(current+1);return}
 const start=performance.now(),from=current,last=trail.length-1,speed=M.key==='descent'?1/880:last/11000
 $('play').textContent='暫停 · Pause'
 function frame(now){
   const next=from+Math.floor(Math.max(0,now-start)*speed)
   if(next>current)seek(next)
   if(current<last)anim=requestAnimationFrame(frame)
   else stop()
 }
 anim=requestAnimationFrame(frame)
}
motion.addEventListener('change',stop)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{$('message').textContent='此瀏覽器未能全屏顯示。 · Fullscreen unavailable.'}
}
document.addEventListener('fullscreenchange',()=>$('full').textContent=document.fullscreenElement?'退出 · Exit':'全屏 · Full')
function save(text,name,type){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));link.download=name;link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),15000)
}
$('csv').onclick=()=>{
 stop()
 const cols=['scene',scene[5],'step',...M.titles]
 const rows=trail.map(([x,y],i)=>[M.key,M.q,i,...M.row(x,y).map(v=>+v.toPrecision(13))])
 save('\ufeff'+[cols,...rows].map(r=>r.join(',')).join('\r\n'),M.key+'-'+M.q+'.csv','text/csv')
}
const format='optima-13-v1',keys=examples.map(s=>s[0])
$('save').onclick=()=>{stop();save(JSON.stringify({format,index,keys,states},null,2),'Optima-progress.json','application/json')}
$('upload').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 stop()
 try{
   if(file.size>240000)throw Error()
   const data=JSON.parse(await file.text())
   const within=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
   if(data.format!==format||!within(data.index,5)||JSON.stringify(data.keys)!==JSON.stringify(keys)||!Array.isArray(data.states)||data.states.length!==6)throw Error()
   const next=data.states.map(({level,x,y,pos,stage,shown,notes},i)=>{
     if(!within(level,2)||!within(stage,5)||typeof shown!=='boolean'||typeof notes!=='string'||notes.length>5600)throw Error()
     const m=geometry(examples[i],level)
     if(!Number.isFinite(x)||x<m.lo||x>m.hi||snap(x)!==x||!Number.isFinite(y)||y<0||y>10||snap(y)!==y||!within(pos,m.key==='descent'?10:0))throw Error()
     return {level,x,y,pos,stage,shown,notes}
   })
   if(states.some((s,i)=>s.notes&&s.notes!==next[i].notes)&&!confirm('取代本頁現有筆記？ · Replace your current notes?'))return
   states.splice(0,6,...next);activate(data.index)
   $('message').textContent='已還原六組進度。 · All six scenarios restored.'
 }catch{$('message').textContent='檔案不符，現有進度已保留。 · Invalid file. Current work kept.'}
}
const wanted=new URLSearchParams(location.search||location.hash.slice(1)).get('scene')
activate(Math.max(0,keys.indexOf(wanted)))
const observer=new ResizeObserver(()=>render())
observer.observe($('a'));observer.observe($('b'))
window.addEventListener('beforeprint',render)
