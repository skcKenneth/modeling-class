const $=id=>document.getElementById(id)
const examples=JSON.parse($('examples').textContent)
const fresh=s=>({level:s[7],values:s[8].slice(),pos:[0,40,40,8,60,0][examples.indexOf(s)],stage:0,shown:false,notes:''})
const states=examples.map(fresh)
const labels=['引入 · Ask','探索 · Explore','理論 · Theory','簡證 · Proof','例題 · Example','練習 · Practice']
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const fmt=(x,n=3)=>String(Math.abs(x)<.0001&&Math.abs(x)>1e-12?+x.toPrecision(3):+x.toFixed(n)).replace('-','−')
const ink='var(--ink)',alt='var(--alt)',thin='#8298ac'
const reach=(a,b,n=120)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
const text=(x,y,t,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+t+'</text>'
const line=(x,y,X,Y,c=thin,w=1,d='none')=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+d+'"/>'
const marker=(x,y,c=ink,r=4,h=false)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(h?'white':c)+'" stroke="'+c+'" stroke-width="2"/>'
const box=(x,y,c=alt,r=4)=>'<rect x="'+(x-r)+'" y="'+(y-r)+'" width="'+(2*r)+'" height="'+(2*r)+'" fill="'+c+'"/>'
const writePair=(node,zh,en)=>{const second=document.createElement('span');second.lang='en';second.className='en';second.textContent=en;node.replaceChildren(zh,second)}
let index,scene,S,M,anim=0,moveA,moveB
const shortNames=['協作 · Teams','利潤 · Profit','平坦 · Flat','整包 · Packs','收費 · Levy','移位 · Shifts']
const narrow=matchMedia('(max-width:1199px)')
function nameOptions(){
 examples.forEach(([,unit,zh,en],i)=>{
   const el=$('scene').options[i]
   el.text=unit+'　'+(narrow.matches?shortNames[i]:zh+' · '+en)
   el.title=zh+' · '+en
 })
}
const setting=level=>scene[6][level]
const describe=s=>[scene[5]+' = '+setting(s.level),...knobs[scene[0]].map(([k],i)=>k+' = '+fmt(s.values[i]))].join('　')
let reference
function showReference(){
 const pinned=S.pin
 $('backToPin').disabled=$('unpin').disabled=$('delta').hidden=!pinned
 reference=pinned?experiment(scene,pinned).at(pinned.pos):null
 $('baseline').textContent=pinned?'已固定 · Pinned　'+describe(pinned):'先定格，再拖動圖或滑桿。 · Pin the current reading, then drag a plot or slider.'
}
$('pin').onclick=()=>{
 stop()
 S.pin={level:S.level,values:S.values.slice(),pos:S.pos}
 showReference();render()
}
$('backToPin').onclick=()=>{
 if(!S.pin)return
 S.level=S.pin.level;S.pos=S.pin.pos;S.values=S.pin.values.slice()
 update()
}
$('unpin').onclick=()=>{delete S.pin;showReference();render()}
$('compare').ontoggle=()=>{if($('compare').open)render()}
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

const round=(v,n=4)=>Number(v.toFixed(n))
const readout=(values,labels)=>{
 $('readings').innerHTML=labels.map((l,i)=>'<span><b>'+l+'</b>　<output>'+fmt(values[i],4)+'</output></span>').join('')
 if(reference&&$('compare').open){
   $('differences').innerHTML=labels.map((l,i)=>{
     const diff=Number((values[i]-reference[i]).toFixed(12))
     return '<tr><th scope="row">'+l+'</th><td>'+fmt(reference[i],4)+'</td><td>'+fmt(values[i],4)+'</td><td>'+(diff>0?'+':'')+fmt(diff,4)+'</td></tr>'
   }).join('')
 }
}
const pair=(h,k,u,v)=>{
 $('aLabel').textContent=h;$('aKey').textContent=k
 $('bLabel').textContent=u;$('bKey').textContent=v
}
let marginal=false
$('changePlot').onclick=()=>{stop();marginal=!marginal;render()}
const dot=(g,x,y,...args)=>marker(g.X(x),g.Y(y),...args)
const gap=(g,t,a,b)=>line(g.X(t),g.Y(a),g.X(t),g.Y(b),alt,5)
const atTick=(g,fac=1,offset=0)=>x=>seek(g.U(x)*fac+offset)
const cursor=(g,t)=>line(g.X(t),g.t,g.X(t),g.b,thin,1.6,'3 3')
function render(){
 if(!M||$('a').clientWidth<60||$('b').clientWidth<60)return
 const {key,q,at,last}=M,i=S.pos,show=S.shown,[x,y]=S.values
 const vals=at(i),[t,p,r,s,u,v]=vals
 let note
 if(key==='feedback'){
   const {a,b,rows}=M
   const A=graph('a',0,30,0,30,[0,10,20,30],[0,10,20,30],'A','B (h)',true)
   const B=graph('b',0,12,0,30,[0,3,6,9,12],[0,10,20,30],'n','h')
   const path=rows.slice(0,i+1)
   A.finish(A.curve(z=>(z-3)/q)+A.curve(z=>4+x*z,0,30,alt,'7 4')+A.poly(path,'#687783','3 3',2),
    path.slice(0,-1).map(([j,k])=>dot(A,j,k,ink,2.2,true)).join('')+dot(A,p,r)+(show?A.pin(a,b):''))
   B.finish(B.poly(path.map(([j],n)=>[n,j]))+B.poly(path.map(([,k],n)=>[n,k]),alt,'7 3')+cursor(B,t)+
    (show?B.curve(()=>a,0,last,ink,'2 5',1.5)+B.curve(()=>b,0,last,alt,'2 5',1.5):''),
    dot(B,t,p,ink,5,true)+box(B.X(t),B.Y(r),alt,3))
   moveA=(h,k)=>{
     const distances=rows.map(([j,z])=>Math.hypot(j-A.U(h),z-A.V(k)))
     seek(distances.indexOf(Math.min(...distances)))
   }
   moveB=atTick(B)
   pair('不變條件 · Fixed conditions','實線 A，虛線 B。拖至路徑上的點。 · Solid A, dashed B. Drag to a state.',
    '每週工時 · Hours per week','圓點 A，方點 B。拖動週數。 · Circle A, square B. Drag the week.')
   readout(vals,['週 Week','A (h)','B (h)','最大偏差 Max error (h)'])
   note=['交點為 ('+fmt(a)+', '+fmt(b)+') 小時。再過兩週，各自的偏差會變成目前的 '+fmt(q*x)+' 倍。',
    'Both teams stay fixed at ('+fmt(a)+', '+fmt(b)+') hours. Two more weeks multiply each deviation by '+fmt(q*x)+'.']
 }else if(key==='profit'){
   const {R,C,P,MC,low,high,best}=M,ticks=[0,2,4,6,8,10]
   const A=graph('a',0,10,0,170,ticks,[0,50,100,150],'q','R, C')
   const B=marginal?graph('b',0,10,0,32,ticks,[0,10,20,30],'q','MR, MC'):
     graph('b',0,10,-110,30,ticks,[-100,-75,-50,-25,0,25],'q','P')
   const tangent=(value,slope,c)=>A.curve(z=>value+(z-t)*slope,t-1.25,t+1.25,c,'none',4.6)
   A.finish(A.curve(R)+A.curve(C,0,10,alt,'7 4')+cursor(A,t)+gap(A,t,p,r)+tangent(p,q,ink)+tangent(r,v,alt),
     dot(A,t,p)+dot(A,t,r,alt,5,true))
   const right=marginal?B.curve(()=>q)+B.curve(MC,0,10,alt,'7 4')+gap(B,t,q,v):B.curve(P)
   B.finish(right+cursor(B,t)+(show?cursor(B,low)+cursor(B,high):''),
     (show?[low,high].map(z=>dot(B,z,marginal?q:P(z),alt,6,true)).join(''):'')+
     (marginal?dot(B,t,q)+box(B.X(t),B.Y(v),alt,3):dot(B,t,s)))
   moveA=atTick(A,20);moveB=atTick(B,20)
   $('changePlot').setAttribute('aria-pressed',marginal)
   $('changePlot').textContent=marginal?'返回利潤 · Show profit':'顯示邊際曲線 · Show marginal curves'
   pair('收入與成本 · Revenue and cost','實線 R，虛線 C，粗線表示切線。 · Solid R, dashed C, thick tangents.',
    marginal?'邊際值 · Marginal values':'利潤 · Profit',
    marginal?'實線 MR，虛線 MC。 · Solid MR, dashed MC.':'比較兩個端點及轉折處。 · Check endpoints and turning points.')
   readout(vals,['產量 q','收入 R','成本 C','利潤 P','MR','MC'])
   note=['斜率在 '+fmt(low)+' 及 '+fmt(high)+' 相等。依次為局部谷底、高峰。比較兩端及兩處後，在 q = '+fmt(best)+' 取得最高利潤 '+fmt(P(best))+'。',
    'Equal slopes at '+fmt(low)+' and '+fmt(high)+' give a local minimum and maximum respectively. Comparing both with the endpoints gives the highest profit '+fmt(P(best))+' at q = '+fmt(best)+'.']
 }else if(key==='flat'){
   const A=graph('a',-1,1,-1.1,1.1,[-1,-.5,0,.5,1],[-1,0,1],'x','g')
   const B=graph('b',.1,1,-.1,2.2,[.1,.3,.5,.7,1],[0,1,2],'h','K')
   A.finish(A.curve(M.value)+A.poly([[-t,p],[0,0],[t,r]],alt,'6 4')+cursor(A,0),
     dot(A,-t,p,alt)+dot(A,0,0)+dot(A,t,r,alt))
   B.finish(B.curve(M.bend)+cursor(B,t),dot(B,t,u))
   moveA=h=>seek(Math.abs(A.U(h))*100-10);moveB=atTick(B,100,-10)
   pair('兩側的割線 · Secants','拖動任一邊。虛線連到原點。 · Drag either side. Dashes lead to zero.',
    '斜率變化 · Slope change','縮短步長 h，比較 K。 · Reduce the step h and compare K.')
   readout(vals,['步長 h','g(−h)','g(h)','中央斜率 Central slope','K'])
   note=q===3?['左負右正，穿過原點。兩側抵消使 K = 0。','The curve crosses zero. Opposite signs cancel, so K = 0.']:
    ['兩側都比原點高。當 h 趨向零，K 趨向 '+(q===2?'2':'0')+'。','Both sides lie above zero. As h tends to zero, K approaches '+(q===2?'2':'0')+'.']
 }else if(key==='batch'){
   const {net,slope}=M
   const A=graph('a',0,19,-70,165,[0,5,10,15,19],[-50,0,50,100,150],'q','N')
   const B=graph('b',0,14,-90,120,[0,4,8,12,14],[-80,-40,0,40,80,120],'q','ΔN')
   A.finish(A.curve(net)+A.poly([[t,r],[p,r+u]],alt,'7 4')+cursor(A,t)+gap(A,p,s,r+u),
    dot(A,t,r)+dot(A,p,s)+dot(A,p,r+u,alt,5,true))
   B.finish(B.curve(z=>q*slope(z),0,last,alt,'7 4')+B.curve(z=>net(z+q)-net(z))+cursor(B,t),
     dot(B,t,u,alt,5,true)+dot(B,t,v))
   moveA=atTick(A);moveB=atTick(B)
   pair('一包的終點 · End of a pack','起點 0 至 14，終點可至 19。 · Start at 0–14, finish by 19.',
    '淨增量 · Net gain','實線為實際值，虛線為估計。 · Solid actual, dashed estimate.')
   readout(vals,['起點 q','終點 q+h','原值 Before','新值 After','斜率估計 Estimate','實際 Actual'])
   note=['估計 '+fmt(u)+'，實際 '+fmt(v)+'。高估 '+fmt(q*q)+'，剛好是包裝大小的平方。',
    'The estimate is '+fmt(u)+' and the gain is '+fmt(v)+'. The excess '+fmt(q*q)+' is the square of the pack size.']
 }else if(key==='levy'){
   const {D,C}=M
   const A=graph('a',4,12,0,40,[4,6,8,10,12],[0,10,20,30,40],'q','p')
   const B=graph('b',-6,6,-6,6,[-6,-3,0,3,6],[-6,-3,0,3,6],'τ','Δp')
   A.finish(A.curve(D)+A.curve(C,4,12,alt,'7 4')+A.curve(z=>C(z)+t,4,12,alt,'2 5',1.8)+gap(A,p,r,s),
    dot(A,p,r,ink,5,true)+box(A.X(p),A.Y(s),alt,3))
   B.finish(B.curve(z=>q*z/(q+x))+B.curve(z=>x*z/(q+x),-6,6,alt,'7 4')+cursor(B,t),
    dot(B,t,u,ink,5,true)+box(B.X(t),B.Y(v),alt,3))
   moveA=h=>seek(60+10*(8-A.U(h))*(q+x));moveB=atTick(B,10,60)
   pair('同量兩價 · Two prices','實線 D，虛線 S，點線 S + τ。 · Solid D, dashed S, dotted S + τ.',
    '每件負擔 · Burden per item',q===x?'兩方負擔重疊。試改 b。 · Equal burdens overlap. Change b.':'圓點為買方，方點為賣方。 · Circle buyer, square seller.')
   readout(vals,['收費 τ','成交量 q','買價 Buyer','實收 Seller','買方負擔 Buyer burden','賣方負擔 Seller burden'])
   note=['相對原價 20，買方多付 '+fmt(u)+'，賣方少收 '+fmt(v)+'。兩者之和是 '+fmt(t)+'。負值表示得益。',
    'From the initial price of 20, the buyer pays '+fmt(u)+' more and the seller receives '+fmt(v)+' less. Together they give '+fmt(t)+'. Negative burdens are gains.']
 }else{
   const {D,C}=M
   const A=graph('a',0,10,0,30,[0,2,4,6,8,10],[0,10,20,30],'q','p')
   const B=graph('b',0,1,2,10,[0,.25,.5,.75,1],[2,4,6,8,10],'t','q')
   const free=z=>(15+z*(q-x))/3
   const kink=q===x?0:clamp((3*y-15)/(q-x),0,1)
   A.finish(A.curve(z=>D(z,t))+A.curve(z=>C(z,t),0,10,alt,'7 4')+cursor(A,y)+gap(A,r,s,u),
     dot(A,p,D(p,t),alt,6,true)+dot(A,r,s)+box(A.X(r),A.Y(u),alt,3))
   B.finish(B.curve(()=>y,0,1,thin,'2 4',2)+B.poly([0,kink,1].map(z=>[z,Math.min(y,free(z))]))+
     B.curve(free,0,1,alt,'6 5',2)+cursor(B,t),dot(B,t,p,alt,6,true)+dot(B,t,r))
   moveA=h=>setArg(1,A.U(h));moveB=atTick(B,100)
   pair('供應上限 · Supply cap','拖動直線 K。實線 D，虛線 S。 · Drag K. Solid D, dashed S.',
    '成交量 · Quantity sold',free(1)<=y?'試 u = 6、v = 0、K = 6。 · Try u = 6, v = 0, K = 6.':'拖動 t。空心為無上限，實心為實際。 · Drag t. Hollow free, filled actual.')
   readout(vals,['進度 t','無上限 Free','實際 Sold','售價 Price','供應要價 Ask','租值 Rent'])
   note=['無上限交點在 q = '+fmt(p)+'。上限為 '+fmt(y)+'，每件稀缺租值為 3 × max(0, q₀ − K) ≈ '+fmt(v)+'。',
    'The unrestricted market clears at q = '+fmt(p)+'. With cap '+fmt(y)+', rent per item is 3 × max(0, q₀ − K) ≈ '+fmt(v)+'.']
 }
 writePair($('explain'),...note);$('explain').hidden=!show
 $('scrub').value=i
 $('scrub').setAttribute('aria-valuetext',$('readings').textContent)
 $('prev').disabled=i===0;$('next').disabled=i===M.last
 $('show').setAttribute('aria-pressed',show)
 $('show').textContent=show?'隱藏 · Hide':'揭示 · Reveal'
}
function stop(){
 cancelAnimationFrame(anim);anim=0
 $('play').textContent=motion.matches?'單步 · Step':'播放 · Play'
}
function seek(n){
 S.pos=clamp(Math.round(n),0,M.last);render()
}
function setArg(j,v){
 const [label,lo,hi,step]=knobs[M.key][j]
 S.values[j]=round(clamp(lo+Math.round((v-lo)/step)*step,lo,hi),5)
 update()
}
function update(){
 stop()
 M=experiment(scene,S)
 const key=M.key
 $('scrub').max=M.last
 $('travel').textContent=M.axis
 for(const [j,c] of ['x','y','z'].entries()){
   const knob=knobs[key][j];$(c+'Row').hidden=!knob
   if(!knob)continue
   const [label,min,max,step]=knob
   $(c+'l').textContent=label
   Object.assign($(c+'s'),{min,max,step,value:S.values[j]})
   $(c+'v').textContent=fmt(S.values[j])
 }
 scene[6].forEach((v,j)=>{
   $('q'+j).textContent=setting(j)
   $('q'+j).setAttribute('aria-pressed',S.level===j)
 })
 $('profitTools').hidden=M.key!=='profit';seek(S.pos)
}
function cue(i){
 S.stage=i
 Array.from($('tabs').children).forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
 writePair($('cue'),...scene[9][i])
}
function activate(i){
 index=i;scene=examples[i];S=states[i]
 document.body.className=scene[1]==='10.2'?'berry':'gold'
 $('scene').selectedIndex=i
 $('equation').replaceChildren(...scene[4].split(/　+/).map(part=>{
   const term=document.createElement('span');term.textContent=part;return term
 }))
 $('par').textContent=scene[5]+' ='
 $('notes').value=S.notes
 $('message').textContent=''
 $('help').textContent='拖圖或移動滑桿。聚焦滑桿後可按方向鍵。 · Drag a plot or use arrow keys on a slider.'
 writePair($('title'),scene[2],scene[3]);showReference();cue(S.stage);update()
}
examples.forEach(([key,unit,zh,en])=>$('scene').add(new Option(unit+'　'+zh+' · '+en,key)))
nameOptions();narrow.addEventListener('change',nameOptions)
labels.forEach((name,i)=>{
 const button=document.createElement('button')
 button.textContent=name
 button.onclick=()=>{stop();cue(i)}
 $('tabs').append(button)
})
$('scene').onchange=()=>activate($('scene').selectedIndex)
$('reset').onclick=()=>{states[index]={...fresh(scene),notes:S.notes,stage:S.stage};activate(index)}
$('show').onclick=()=>{
 S.shown=!S.shown;render()
 if(S.shown)$('explain').scrollIntoView({block:'nearest',behavior:motion.matches?'instant':'smooth'})
}
$('notes').oninput=()=>{S.notes=$('notes').value}
for(let i=0;i<3;i++)$('q'+i).onclick=()=>{S.level=i;update()}
$('home').onclick=()=>{stop();seek(0)}
$('prev').onclick=()=>{stop();seek(S.pos-1)}
$('next').onclick=()=>{stop();seek(S.pos+1)}
$('scrub').oninput=e=>{stop();seek(+e.target.value)}

for(const [j,c] of ['x','y','z'].entries())$(c+'s').oninput=e=>setArg(j,+e.target.value)
for(const id of ['a','b']){
 const svg=$(id)
 function move(e){
   stop()
   const rect=svg.getBoundingClientRect()
   const f=id==='a'?moveA:moveB
   f(e.clientX-rect.left,e.clientY-rect.top)
 }
 svg.addEventListener('market-drag',e=>{
   const {x,y}=e.detail||{}
   if(Number.isFinite(x)&&Number.isFinite(y)){
     stop();(id==='a'?moveA:moveB)(x,y)
   }
 })
 svg.onpointerdown=e=>{if(e.isPrimary&&e.button===0){svg.setPointerCapture(e.pointerId);move(e)}}
 svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))move(e)}
}
$('play').onclick=()=>{
 if(anim){stop();return}
 if(S.pos===M.last)seek(0)
 if(motion.matches){seek(S.pos+1);return}
 const start=performance.now(),from=S.pos,last=M.last,speed=last/(M.key==='feedback'?9600:9000)
 $('play').textContent='暫停 · Pause'
 function frame(now){
   const next=from+Math.floor(Math.max(0,now-start)*speed)
   if(next>S.pos)seek(next)
   if(S.pos<last)anim=requestAnimationFrame(frame)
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
 const headers=['scene','setting',...knobs[M.key].map(s=>s[0]),...M.columns]
 const rows=Array.from({length:M.last+1},(_,i)=>[M.key,M.q,...S.values,...M.at(i).map(v=>+v.toPrecision(12))])
 save('\ufeff'+[headers,...rows].map(r=>r.join(',')).join('\r\n'),M.key+'-'+S.level+'.csv','text/csv')
}
const format='market-15-v1',keys=examples.map(s=>s[0])
$('save').onclick=()=>{stop();save(JSON.stringify({format,index,keys,states},null,2),'Market-progress.json','application/json')}
$('upload').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 stop()
 try{
   if(file.size>240000)throw Error()
   const data=JSON.parse(await file.text())
   const within=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
   if(data.format!==format||!within(data.index,5)||JSON.stringify(data.keys)!==JSON.stringify(keys)||!Array.isArray(data.states)||data.states.length!==6)throw Error()
   const position=({level,values,pos},i)=>{
     if(!within(level,2))throw Error()
     const limits=knobs[keys[i]]
     if(!Array.isArray(values)||values.length!==limits.length)throw Error()
     values.forEach((v,k)=>{
       const [,lo,hi,step]=limits[k]
       if(!Number.isFinite(v)||v<lo||v>hi||Math.abs((v-lo)/step-Math.round((v-lo)/step))>1e-7)throw Error()
     })
     if(!within(pos,experiment(examples[i],{level,values}).last))throw Error()
     return {level,values,pos}
   }
   const next=data.states.map((state,i)=>{
     const {stage,shown,notes,pin}=state
     if(!within(stage,5)||typeof shown!=='boolean'||typeof notes!=='string'||notes.length>5600)throw Error()
     return {...position(state,i),stage,shown,notes,pin:pin===undefined?undefined:position(pin,i)}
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
