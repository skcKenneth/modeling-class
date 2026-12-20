const $=id=>document.getElementById(id)
const examples=JSON.parse($('examples').textContent)
const fresh=s=>({level:s[7],values:s[8].slice(),pos:s[0]==='balance'?3:0,stage:0,shown:false,notes:''})
const states=examples.map(fresh)
const labels=['引入 · Ask','探索 · Explore','理論 · Theory','簡證 · Proof','例題 · Example','練習 · Practice']
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),snap=v=>Math.round(v*10)/10
const fmt=(x,n=3)=>String(+x.toFixed(n)).replace('-','−')
const ink='var(--ink)',alt='var(--alt)',thin='#8298ac'
const reach=(a,b,n=120)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
const text=(x,y,t,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+t+'</text>'
const line=(x,y,X,Y,c=thin,w=1,d='none')=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+d+'"/>'
const marker=(x,y,c=ink,r=4,h=false)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(h?'white':c)+'" stroke="'+c+'" stroke-width="2"/>'
const box=(x,y,c=alt,r=4)=>'<rect x="'+(x-r)+'" y="'+(y-r)+'" width="'+(2*r)+'" height="'+(2*r)+'" fill="'+c+'"/>'
const writePair=(node,zh,en)=>{const second=document.createElement('span');second.lang='en';second.className='en';second.textContent=en;node.replaceChildren(zh,second)}
let index,scene,S,M,anim=0,moveA,moveB
const shortNames=['雙尺 · Rulers','配平 · Balance','單擺 · Swing','阻力 · Drag','圓管 · Pipe','明渠 · Channel']
const narrow=matchMedia('(max-width:1199px)')
function nameOptions(){
 examples.forEach(([,unit,zh,en],i)=>{
   const el=$('scene').options[i]
   el.text=unit+'　'+(narrow.matches?shortNames[i]:zh+' · '+en)
   el.title=zh+' · '+en
 })
}
const setting=level=>scene[0]==='balance'?scene[6][level]+' · '+['Force','Energy','Time'][level]:scene[6][level]
const describe=s=>[scene[5]+' = '+setting(s.level),...knobs[scene[0]].map(([k],i)=>k+' = '+fmt(s.values[i]))].join('　')
let reference
function showReference(){
 const pinned=S.pin
 $('backToPin').disabled=$('unpin').disabled=$('delta').hidden=!pinned
 reference=pinned?experiment(scene,pinned).at(pinned.pos):null
 if(pinned&&scene[0]==='units')reference.push(100*scene[6][pinned.level])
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

const sup=x=>String(x).split('').map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹⁻'['0123456789-'.indexOf(c)]).join('')
const patch=(x,y,w,h,col,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+col+'"/>'
const round=(v,n=4)=>Number(v.toFixed(n))
const readout=(values,labels)=>{
 $('readings').innerHTML=labels.map((l,i)=>'<span><b>'+l+'</b>　<output>'+fmt(values[i],4)+'</output></span>').join('')
 if(reference&&$('compare').open){
   $('differences').innerHTML=labels.map((l,i)=>{
     const diff=round(values[i]-reference[i])
     return '<tr><th scope="row">'+l+'</th><td>'+fmt(reference[i],4)+'</td><td>'+fmt(values[i],4)+'</td><td>'+(diff>0?'+':'')+fmt(diff,4)+'</td></tr>'
   }).join('')
 }
}
const pair=(h,k,u,v)=>{
 $('aLabel').textContent=h;$('aKey').textContent=k
 $('bLabel').textContent=u;$('bKey').textContent=v
}
function render(){
 const {key,q,at,last,real,ghost}=M,i=S.pos,show=S.shown,[x,y,z]=S.values
 const vals=at(i),[t,p,r]=vals
 const svg=$('a'),W=svg.clientWidth,H=svg.clientHeight
 if(W<60||H<60)return
 const l=24,R=W-24,w=R-l,mid=H/2
 let pic='',note
 svg.setAttribute('viewBox','0 0 '+W+' '+H)
 if(key==='units'){
   const X=u=>l+w*u/15,xx=X(p)
   const top=mid-41,bottom=mid+41
   for(let m=0;m<=15;m++){
     const x0=X(m),major=m%5===0
     pic+=line(x0,top,x0,top-(major?14:7),ink,1.5)+line(x0,bottom,x0,bottom+(major?14:7),alt,1.5)
     if(major)pic+=text(x0,top-21,m)+text(x0,bottom+31,100*m)
   }
   pic+=text(l,19,'m','start')+text(l,H-7,'cm','start')+line(l,top,R,top,ink,2)+line(l,bottom,R,bottom,alt,2)
   pic+=patch(l,mid+9,xx-l,4,alt)+line(l,mid+13,R,mid+13,thin,2)+line(xx,top,xx,bottom,alt,2,'3 3')
   pic+=patch(xx-19,mid-13,38,16,ink,4)+patch(xx-12,mid-22,21,10,ink,3)+patch(xx-8,mid-20,12,6,'white',1)
   for(const a of [-11,11]){
     const phi=p*w/105
     pic+=marker(xx+a,mid+6,ink,6)+line(xx+a,mid+6,xx+a+5*Math.sin(phi),mid+6+5*Math.cos(phi),'white',2)
   }
   if(show)pic+=text(W/2,19,fmt(p)+' m = '+fmt(100*p)+' cm')
   const b=graph('b',0,12,0,15,[0,3,6,9,12],[0,3,6,9,12,15],'t','d (m)')
   b.finish(b.curve(v=>v*q)+b.cross(t,p),marker(b.X(t),b.Y(p),ink,5))
   pair('同一個位置 · One position','上尺以米計，下尺以厘米計 · m above, cm below','路程與時間 · Distance over time','斜率是速率 · Slope gives speed in m/s')
   note=['兩條尺共用一條標線。'+fmt(t)+' 秒後，兩個讀數相差 100 倍，位置相同。','After '+fmt(t)+' s the rulers share one marker. Multiply metres by 100 to get centimetres.']
   readout([...vals,q*100],['t (s)','d (m)','d (cm)','v (cm/s)'])
   moveA=a=>seek((a-l)*15/w/q*20);moveB=a=>seek(b.U(a)*20)
 }else if(key==='balance'){
   const v=vals.slice(1),goal=targets[S.level],names=['M','L','T']
   const X=j=>l+w*(j+.5)/3,YY=k=>32+k*(H-65)/4
   pic+=text(l,17,'×','start')
   for(let j=0;j<3;j++){
     const xx=X(j)
     pic+=text(xx,17,names[j])
     const e=[x,y,z][j],coeff=[['m',x,0,0],['v',0,y,-y],['r',0,z,0]][j]
     const yy=YY(j+.5)
     if(j<i)pic+=patch(4,YY(j),W-8,YY(1)-YY(0)-3,'var(--pale)',4)
     pic+=text(10,yy+4,coeff[0]+sup(e),'start')
     for(let k=0;k<3;k++)pic+=text(X(k),yy+4,fmt(coeff[k+1]))
   }
   pic+=line(4,YY(3),W-4,YY(3),thin)+text(10,YY(3.5)+4,'Σ','start')+text(W/2,H-7,'M'+sup(v[0])+' L'+sup(v[1])+' T'+sup(v[2]))
   for(let j=0;j<3;j++)pic+=text(X(j),YY(3.5)+4,fmt(v[j]))
   const b=graph('b',-4,4,0,4,[-4,-2,0,2,4],[],'p','指數 · Exponent')
   let dots='',bars=''
   for(let j=0;j<3;j++){
     const yy=b.Y(3-j)
     bars+=line(b.X(-4),yy,b.X(4),yy)+line(b.X(0),yy,b.X(v[j]),yy,ink,4)
     dots+=text(25,yy+5,names[j])+marker(b.X(goal[j]),yy,alt,10,true)+marker(b.X(v[j]),yy,ink,5)
   }
   b.finish(bars,dots)
   const [m,d,s]=goal
   pair('各因子的貢獻 · Powers by factor','著色行已計入下方總和 · Tinted rows count toward Σ','與目標比較 · Compare exponents','圓點為總和，圓圈為目標 · Dot for sum, ring for target')
   note=['配平時 (a, b, c) = ('+[m,-s,d+s].join(', ')+')。先看時間欄，再用長度欄。','A match uses (a, b, c) = ('+[m,-s,d+s].join(', ')+'). Solve time before length.']
   readout([i,...v],['累積 · Steps','M','L','T'])
   moveA=(a,b)=>seek(Math.floor((b-32)*4/(H-65))+1)
   moveB=(a,b0)=>{
    const j=clamp(Math.round(3-b.V(b0)),0,2),p=Math.round(b.U(a))
    setArg([0,2,1][j],[p,p-y,-p][j])
   }
 }else if(key==='swing'||key==='drag'){
   const swing=key==='swing',end=last/50
   const origin=W/2,top=25,L=Math.min((W-48)/2,H-60)
   const point=th=>[origin+L*Math.sin(th),top+L*Math.cos(th)]
   const arc=reach(-1.4,1.4,100).map(v=>point(v).join(',')).join(' ')
   pic+='<polyline points="'+arc+'" stroke="'+thin+'" fill="none" stroke-dasharray="4 4"/>'
   pic+=line(origin-22,top-5,origin+22,top-5,ink,5)+line(origin,top,origin,top+L+6,thin,1,'4 3')
   pic+=line(origin,top,...point(x),thin,1.5,'3 5')
   pic+=line(origin,top,...point(r),alt,2.3,'6 4')+marker(...point(r),alt,12,true)
   pic+=line(origin,top,...point(p),ink,3)+marker(...point(p),ink,7.4)+marker(origin,top,ink,3)
   pic+=text(origin,H-7,'θ₀ = '+fmt(x)+' rad')
   const b=graph('b',0,end,-1.5,1.5,swing?[0,1,2,3,4,5,6]:[0,4,8,12,16],[-1.5,-1,0,1,1.5],swing?'t':'u','θ (rad)')
   const len=show?last:i
   const trace=d=>d.rows.slice(0,len+1).map(([tt,v])=>[tt,v])
   const lines=b.poly(trace(real))+b.poly(trace(ghost),alt,'6 4',2)
   let points=line(b.X(t),b.t,b.X(t),b.b,thin,1.4,'4 4')+marker(b.X(t),b.Y(r),alt,7,true)+marker(b.X(t),b.Y(p),ink,3)
   const [T,peak]=real.peaks[0],[T0]=ghost.peaks[0]
   if(show){
     for(const [time,angle] of real.peaks)if(time<=end)points+=box(b.X(time),b.Y(angle),ink)
   }
   b.finish(lines,points)
   pair('從靜止放手 · Release from rest','拖球改初角，繩長按畫面縮放 · Drag to set angle. Rod fitted to view.',swing?'偏角與秒數 · Angle over time':'無量綱時間 · Scaled time',swing?'實線為正弦方程，虛線為近似 · Sine law, dashed linear':'實線為選定阻力，虛線為無阻力 · Selected drag, dashed free')
   note=swing?['第一圈用時 '+fmt(T,4)+' 秒。小角近似為 '+fmt(T0,4)+' 秒，低估 '+fmt(100*(1-T0/T),2)+'%。','First return in '+fmt(T,4)+' s. The linear estimate '+fmt(T0,4)+' s is low by '+fmt(100*(1-T0/T),2)+'%.']:['首次返回 u ≈ '+fmt(T)+'。峰值約 '+fmt(peak)+' 弧度，擺幅減少 '+fmt(100*(1-peak/x),2)+'%。','First return near u = '+fmt(T)+'. Peak angle '+fmt(peak)+' radians. Amplitude loss '+fmt(100*(1-peak/x),2)+'%.']
   readout(vals,[swing?'t (s)':'u','θ (rad)',swing?'近似 · Linear':'自由 · Free','dθ/du','能量 · E'])
   moveA=(a,b0)=>setArg(0,Math.atan2(Math.abs(a-origin),Math.max(0,b0-top)))
   moveB=a=>seek(b.U(a)*50)

 }else{
   const pipe=key==='pipe',T=i/50
   for(let j=0;j<2;j++){
     const cy=H*(j?.74:.25),height=(H*.25)/(j?q:1),v=j?x:1,c=j?alt:ink
     const top=cy-height/2
     pic+=text(l,cy-H*.16,(j?'模型 · Model　':'原型 · Original　')+'× '+fmt(v),'start')
     pic+=patch(l,top,w,height,j?'var(--soft)':'var(--pale)')+line(l,top,R,top,c,pipe?3:1,pipe?'none':'5 3')+line(l,top+height,R,top+height,c,3)
     const lanes=pipe?[-.77,-.4,0,.4,.77]:[-.5,.5]
     for(const h of lanes){
       const speed=v*(pipe?2*(1-h*h):1)
       for(let k=0;k<6;k++){
         const a=(k/6+speed*T/9+.008)%1
         const px=l+a*w,py=cy+height*h/2
         pic+=line(Math.max(l,px-7),py,px,py,c,1.5)+marker(px,py,c,Math.min(2.6,height/14))
       }
     }
   }
   moveA=(a,b0)=>seek((a-l)/w*last)
   if(pipe){
     const b=graph('b',.5,3.5,0,11,(W<310?[.5,1.5,2.5,3.5]:[.5,1,2,3,3.5]),[1,3,5,7,9,11],'a','倍率 · Ratio')
     let lines=b.curve(a=>a/q)+b.curve(a=>a*q,.5,3.5,alt,'6 4')
     lines+=line(b.l,b.Y(1),b.r,b.Y(1),thin,1.5,'2 2')+line(b.X(x),b.b,b.X(x),b.t,thin)
     b.finish(lines,marker(b.X(x),b.Y(p),ink,6,true)+box(b.X(x),b.Y(r),alt,3)+(show?box(b.X(q),b.Y(1),ink,4):''))
     moveB=a=>setArg(0,b.U(a))
     note=['雷諾數配對要求 a = '+q+'。此處的壓降比是 '+q*q+'。','Match Reynolds numbers with a = '+q+'. The pressure ratio is then '+q*q+'.']
     readout(vals,['a','Reₘ/Re','Δpₘ/Δp'])
   }else{
     const b=graph('b',.2,4,0,4,[.2,1,2,3,4],[],'a','配對位置 · Match at ratio 1')
     const roots=matches(key,q)
     let dots='',bars=''
     for(let j=0;j<3;j++){
       const yy=b.Y(3-j)
       bars+=line(b.l,yy,b.r,yy,thin,2)
       dots+=text(35,yy+5,['Fr²','Re','We'][j],'end')+marker(b.X(roots[j]),yy,alt,10,true)+marker(b.X(x),yy,ink,4)
       if(show)dots+=text(b.X(roots[j]),yy-15,fmt(roots[j]),j===1&&q===4?'end':'middle')
     }
     b.finish(bars,dots)
     moveB=(a,y)=>{
       const j=clamp(Math.round(3-b.V(y)),0,2)
       setArg(0,Math.abs(b.X(roots[j])-a)<13?roots[j]:b.U(a))
     }
     note=['依次配對所需的速度比約為 '+roots.map(v=>fmt(v)).join('、')+'。只有 n = 1 時三者相同。','Matching speed ratios are approximately '+roots.map(v=>fmt(v)).join(', ')+'. They agree only for n = 1.']
     readout(vals,['a','Fr²ₘ/Fr²','Reₘ/Re','Weₘ/We'])
   }
   pair(pipe?'流體微粒 · Tracers':'明渠側視 · Side view','同一速度尺，橫向截取 · Same speed scale, cropped view',pipe?'流動與壓降 · Flow and drop':'三個目標 · Three targets',pipe?'實線為 Re 比，虛線為壓降比 · Re, dashed pressure':'圓點為現值，點圓圈試配 · Dot for a, tap a ring to try')
 }
 svg.innerHTML=pic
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
 if(M.key==='balance')S.pos=3
 if(M.key==='swing'||M.key==='drag')S.pos=0
 update()
}
const aims=['fr','re','we']
aims.forEach((id,j)=>$(id).onclick=()=>setArg(0,matches(M.key,M.q)[j]))
function matchFeedback(){
 $('match').hidden=M.key!=='channel'
 if($('match').hidden)return
 const [a]=S.values,roots=matches(M.key,M.q)
 const j=roots.findIndex(v=>Math.abs(v-a)<.0005)
 if(j<0){
   writePair($('residual'),'選一組比較，或拖動圖上的圓點。','Choose a group or drag the dot in the plot.')
 }else if(roots[j]===a){
   writePair($('residual'),M.q===1?'三組都剛好等於 1。':'此組剛好等於 1。',M.q===1?'All three ratios equal 1.':'This ratio equals 1 exactly.')
 }else{
   const value=ratios('channel',M.q,a)[j]
   const info='a ≈ '+fmt(roots[j],7)+' → '+fmt(a)+'　'+$(aims[j]).textContent+' ≈ '+fmt(value,7)
   writePair($('residual'),info+'。滑桿每格 0.001，倍率相差約 '+fmt(Math.abs(1-value)*100,4)+'%。','The slider rounds a to the nearest 0.001. The ratio differs from 1 by about '+fmt(Math.abs(1-value)*100,4)+'%.')
 }
}
function update(){
 stop()
 M=experiment(scene,S)
 const key=M.key
 $('scrub').max=M.last
 $('travel').textContent=key==='drag'?'u':key==='balance'?'×':key==='pipe'||key==='channel'?'▷':'t (s)'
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
 matchFeedback();seek(S.pos)
}
function cue(i){
 S.stage=i
 Array.from($('tabs').children).forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
 writePair($('cue'),...scene[9][i])
}
function activate(i){
 index=i;scene=examples[i];S=states[i]
 document.body.className=scene[1]==='2.1'?'gold':scene[1]==='10.5'?'berry':''
 $('scene').selectedIndex=i
 $('equation').textContent=scene[4];$('par').textContent=scene[5]+' ='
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
$('show').onclick=()=>{S.shown=!S.shown;render()}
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
 svg.onpointerdown=e=>{if(e.isPrimary&&e.button===0){svg.setPointerCapture(e.pointerId);move(e)}}
 svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))move(e)}
}
$('play').onclick=()=>{
 if(anim){stop();return}
 if(S.pos===M.last)seek(0)
 if(motion.matches){seek(S.pos+1);return}
 const start=performance.now(),from=S.pos,last=M.last,speed=M.key==='balance'?1/1100:last/(M.key==='units'?12000:M.key==='drag'?10000:6000)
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
 const flow=['pipe','channel'].includes(M.key)
 const [arg,lo,hi,step]=knobs[M.key][0]||[]
 const headers=['scene','setting',...(flow?[]:knobs[M.key].map(s=>s[0])),...M.columns]
 const n=flow?Math.round((hi-lo)/step):M.last
 const rows=Array.from({length:n+1},(_,i)=>[M.key,M.q,...(flow?[]:S.values),...M.at(i,lo+i*step).map(v=>+v.toPrecision(12))])
 save('\ufeff'+[headers,...rows].map(r=>r.join(',')).join('\r\n'),M.key+'-'+S.level+'.csv','text/csv')
}
const format='scale-14-v1',keys=examples.map(s=>s[0])
$('save').onclick=()=>{stop();save(JSON.stringify({format,index,keys,states},null,2),'Scale-progress.json','application/json')}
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
