// Shared by the lesson dialog and the portable single-file classroom.
export function dynamicsRoom(root,stopDeck=()=>{}){
 const room=root.querySelector('#dynamics')
 const standalone=room.tagName!=='DIALOG'
 const q=s=>room.querySelector(s),all=s=>[...room.querySelectorAll(s)]
 const keys=['rate','brake','field','mix','euler','flow']
 const names=['割線 · Secant','制動 · Braking','方向場 · Field','混合 · Mixing','步長 · Euler','流動 · Flow']
 const titles=[
  ['同樣三秒走九米，到終點時一樣快嗎？','Nine metres in three seconds. Same final speed?'],
  ['速度加倍，還要多滑多遠？','Double the speed. How much farther does the cart glide?'],
  ['從哪一邊出發，會改變結局嗎？','Does the starting side change the outcome?'],
  ['一直注入色素，甚麼量會減半？','What halves when dye keeps entering?'],
  ['一大步會走過頭嗎？','Can one large step overshoot?'],
  ['兩館總人數固定，每館都不變嗎？','A constant total. Does each hall stay the same?']
 ]
 const intro=[
  ['兩輛模擬小車分別走 s = 3t 和 s = t²。固定 A 在第 3 秒。拖動 B 或調整滑桿。下方兩車同時顯示 B 時刻的位置。','Two carts follow s = 3t and s = t². A stays at 3 s. Drag B or use the slider. Both carts show their positions at B’s time.'],
  ['在模擬軌道上，小車初速為 v，速度每秒減少 a，停下即止。改動初速，再把圖中的三角形與行程對照。','In a simulation the cart starts at v and loses a speed units per second until it stops. Change v and compare the triangle with the distance.'],
  ['短線顯示當地斜率。上下拖動可調初值。先從藍色虛線上下各試一次，再從線上出發。觀察軌跡是否靠近該水平。','Short strokes show local slopes. Drag vertically to set the start. Try starting above and below the dashed blue line, then on it. Does the trajectory approach that level?'],
  ['缸內原有 10 克色素，水量不變且即時混勻。每分鐘帶走現有色素的速率為 0.1M 克，另以固定速率 u 補入。','A well-mixed tank starts with 10 g of dye at constant volume. Dye leaves at 0.1M grams per minute and enters at a constant rate u.'],
  ['模擬水溫從 80°C 開始，室溫為 20°C。每步都用起點的降溫速度走一條直線。逐步畫出來，再縮短步長。','A simulated cup starts at 80°C in a 20°C room. Follow the starting slope along a straight line for each step. Trace the steps, then shorten them.'],
  ['兩展館共有 100 人。每小時由各館流往另一館的速率為該館人數的一半。這裏以連續數值表示平均人數。','Two halls hold 100 people. Each sends half its current count per hour to the other. The curves represent continuous average counts.']
 ]
 const pair=(z,e)=>z+'<span lang="en">'+e+'</span>'
 const button=(key,label)=>'<button type="button" data-'+key+'>'+label+'</button>'
 const group=(key,labels)=>'<div class="dy-select">'+labels.map((s,i)=>button(key+'="'+i+'"',s)).join('')+'</div>'
 const range=(key,label,max,step=1,min=0)=>'<label class="dy-range">'+label+'<output></output><input data-knob="'+key+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'"></label>'
 const controls=[
  group('choice',['較早 · Earlier','較後 · Later'])+range('gap','時間間隔 · |h|',300,1,1),
  group('choice',['a = 1','a = 2','a = 4'])+range('speed','初速 · v',12,1,1),
  group('choice',['回到平衡 · Return','門檻 · Threshold'])+range('initial','初值 · Start',80)+range('elapsed','時間 · t',100),
  group('choice',['u = 0','u = 1','u = 2'])+range('mixTime','時間 · t',400,0.01),
  group('choice',['1','2','3','6','12','24'])+range('step','已走步數 · Step',1),
  range('people','甲館起點 · Initial A',100)+range('hour','小時 · h',50)
 ]
 const targets=['約減半 · ≈ Half','6 ↔ 12','落在虛線 · On the line','半程 · Halfway','走到終點 · Finish','兩館互換 · Swap']
 const prompts=[
  ['選另一側再試。兩邊真的會逼近同一數值嗎？','Try the opposite side. Do both limits agree?'],
  ['改用另一次減速設定，比較相同初速下的行程。','Hold the initial speed fixed and change the deceleration.'],
  ['把初值由 19 改成 21。哪一種模型對這個微小改動最敏感？','Move the start from 19 to 21. Which model responds more sharply?'],
  ['若初始就有 20 克，哪個流入量會讓它保持不變？','If you started at 20 g, which inflow would keep it constant?'],
  ['先估計走 12 步與 24 步的終點誤差比，再實測。','Predict the ratio of final errors for 12 and 24 steps, then test it.'],
  ['總數和兩館人數之差，哪個會固定？哪個會衰減？','Which stays constant and which decays, the sum or the difference?']
 ]
 room.innerHTML='<header><strong>連續變化　·　Dynamics</strong>'+button('reset-dy','重設 · Reset')+button('exit-dy',standalone?'全屏 · Full':'返回 · Back')+'</header><nav aria-label="模型 · Models">'+names.map((s,i)=>'<button type="button" id="'+keys[i]+'" data-topic="'+i+'">'+s+'</button>').join('')+'</nav><div class="dy-body"><h2></h2><div class="dy-grid"><div class="dy-figure"><svg viewBox="0 0 560 344" role="img"></svg><div class="dy-legend"></div><div class="dy-select">'+button('sweep','播放 · Play')+button('focus-dy','')+'</div></div><div class="dy-input"><p></p><div class="dy-settings"></div><div class="dy-data"></div><div class="dy-note"></div></div></div><details><summary>展開推導與變式 · Derive and explore</summary><div class="dy-proof"></div></details></div>'
 let topic=0,choice=0,raf=0,last=0
 const graph=q('svg')
 const pretty=(n,d=3)=>String(+n.toFixed(d)).replace('-','−')
 const scale=(x,a,b)=>Math.max(a,Math.min(b,x))
 const knob=k=>q('[data-knob="'+k+'"]')
 const set=(k,v)=>{knob(k).value=v}
 const read=(k,format=pretty)=>{
  const el=knob(k),x=Number(el.value),s=format(x)
  el.previousElementSibling.value=s
  el.setAttribute('aria-valuetext',s)
  return x
 }
 const mark=(attr,k)=>all('[data-'+attr+']').forEach((b,i)=>b.setAttribute('aria-pressed',String(k===i)))
 const path=(pts,cls)=>'<path class="'+cls+'" d="M'+pts.map(a=>a.map(x=>x.toFixed(2)).join(' ')).join('L')+'"/>'
 const curve=(fn,cls,a=0,b=1,N=120)=>path(Array.from({length:N+1},(_,i)=>fn(a+(b-a)*i/N)),cls)
 const line=(x,y,X,Y,cls='tick')=>path([[x,y],[X,Y]],cls)
 const dot=(x,y,cls='berry',r=6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="'+cls+'"/>'
 const txt=(x,y,s,anchor='middle',cls='')=>'<text class="'+cls+'" x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+s+'</text>'
 const rect=(x,y,w,h,cls)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" class="'+cls+'"/>'
 const axes=(max,lo,hi,xt,yt,xlab,ylab)=>{
  const X=t=>54+474*t/max,Y=v=>254-210*(v-lo)/(hi-lo)
  let s=txt(10,23,ylab,'start','axis')+txt(543,23,xlab,'end','axis')
  for(const y of yt)s+=line(54,Y(y),528,Y(y))+txt(44,Y(y)+6,pretty(y),'end')
  for(const x of xt)s+=line(X(x),44,X(x),254)+txt(X(x),277,pretty(x))
  return {X,Y,s}
 }
 const legend=(a,b)=>{q('.dy-legend').innerHTML='<span>● '+a+'</span><span>▰ '+b+'</span>'}
 const render=(s,stats,note,math,zh,en)=>{
  graph.innerHTML=s
  graph.setAttribute('aria-label',titles[topic].join(' ')+' '+stats.map(([k,v])=>k+' '+v).join(', '))
  q('.dy-data').innerHTML=stats.map(([k,v])=>'<div><b>'+v+'</b>'+k+'</div>').join('')
  q('.dy-note').innerHTML=pair(...note)
  q('.dy-proof').innerHTML='<div class="dy-formula">'+math+'</div><p>'+pair(zh,en)+'</p><p>'+pair(...prompts[topic])+'</p>'
 }
 function rate(){
  const h=(choice?1:-1)*read('gap',n=>pretty(n/100,2)+' s')/100
  const t=3+h,m=6+h
  const {X,Y,s}=axes(6,0,36,[0,1,2,3,4,5,6],[0,9,18,27,36],'時間 · t (s)','路程 · s (m)')
  const tang=x=>9+6*(x-3),sec=x=>9+m*(x-3)
  let g=s+curve(x=>[X(x),Y(x*x)],'berry',0,6)+line(X(0),Y(0),X(6),Y(18),'blue thin')+
   line(X(1.5),Y(0),X(6),Y(27),'tangent')+line(X(3-9/m),Y(0),X(6),Y(sec(6)),'ink')+
   line(X(t),Y(t*t),X(t),Y(9),'help')+line(X(t),Y(9),X(3),Y(9),'help')+
   dot(X(3),Y(9),'ink',8)+dot(X(t),Y(t*t),'berry',6)+txt(X(3),Y(9)+25,'A')+
   txt(X(t)+(t>5.6?-15:15),Math.max(37,Y(t*t)-29),'B','middle','halo')
  // A common track for the two carts. Their locations use the same clock and distance scale.
  for(const [k,pos,cls] of [[0,t*t,'berry'],[1,3*t,'blue']]){
   const x=54+474*pos/36,y=299+29*k
   g+=line(54,y,528,y,'track')+txt(42,y+6,k?'3t':'t²','end')+rect(x-13,y-9,26,13,cls)+dot(x-8,y+6,'ink',4)+dot(x+8,y+6,'ink',4)
  }
  legend('曲線 · t²','等速 · 3t')
  render(g,[['間隔 · h',pretty(h,2)+' s'],['斜率 · Slope',pretty(m,2)+' m/s'],['距離誤差 · m',pretty(Math.abs(t*t-tang(t)),4)]],
   ['黑線連 A、B。藍虛線在 A 相切。等速車每秒走 3 米，曲線車在 A 的瞬時速度是 6 米每秒。','Black joins A to B. The dashed blue tangent at A has slope 6 m/s. The other cart always travels at 3 m/s.'],
   '[(3 + h)² − 9] / h = 6 + h　(h ≠ 0)',
   '兩點的時間差不可為零。先約去 h，再讓它從兩側趨近零。割線斜率都趨近 6。用 9 + 6h 估算路程，少算了 h² 米。滑桿間隔取至 0.01 秒。',
   'The time gap must be nonzero. Cancel h first. As h approaches zero from either side the slope tends to 6. The estimate 9 + 6h falls short by h² metres. The slider rounds gaps to 0.01 s.')
 }
 function brake(){
  const v=read('speed'),a=[1,2,4][choice],T=v/a,D=v*T/2
  const {X,Y,s}=axes(12,0,12,[0,2,4,6,8,10,12],[0,3,6,9,12],'時間 · t (s)','速度 · v (u/s)')
  let g=s+path([[X(0),Y(0)],[X(0),Y(v)],[X(T),Y(0)],[X(0),Y(0)]],'area')+line(X(0),Y(v),X(T),Y(0),'berry')+line(X(T),Y(0),X(12),Y(0),'blue')+dot(X(T),Y(0),'blue')
  for(const [j,b] of [[0,v/2],[1,v]]){
   const y=298+j*28,d=b*b/(2*a)
   g+=txt(44,y+6,pretty(b),'end')+rect(54,y-8,400*d/72,16,j?'berry':'blue')+txt(534,y+6,pretty(d)+' u','end','bartext')
  }
  legend('全速 · v','半速 · v/2')
  render(g,[['減速 · a',a+' u/s²'],['停止 · Time',pretty(T)+' s'],['行程 · Distance',pretty(D)+' u']],
   ['速度圖下的三角形面積就是行程。下方兩條色帶用同一比例。u 是遊戲距離單位。','The triangle under the speed graph gives the distance. The bars share a scale. One u is a simulated distance unit.'],
   'T = v/a　　 d = vT/2 = v²/(2a)',
   '速度均勻下降到零，所以這段時間的平均速度是初速的一半。減速強度不變，初速加倍時，時間和平均速度都加倍，行程變為四倍。模型不包括反應時間。',
   'Uniform deceleration gives a mean speed of v/2. At fixed a, doubling v doubles both time and mean speed, quadrupling distance. Reaction time is excluded.')
 }
 function field(){
  const u=read('initial'),t=read('elapsed',v=>pretty(v/10))/10,level=choice?20:30
  const f=y=>choice? y*(1-y/60)*(y/20-1)/3 : .6*(30-y)
  const {X,Y,s}=axes(10,0,80,[0,2,4,6,8,10],[0,20,40,60,80],'時間 · t','狀態 · y')
  let g=s
  for(let y=0;y<=80;y+=8)for(let x=.5;x<10;x++){
   const angle=Math.atan2(-f(y)*210/80,47.4),dx=Math.cos(angle)*11,dy=Math.sin(angle)*11
   g+=line(X(x)-dx,Y(y)-dy,X(x)+dx,Y(y)+dy,'stroke')
  }
  g+=line(X(0),Y(level),X(10),Y(level),'limit')
  if(choice)g+=line(X(0),Y(60),X(10),Y(60),'help')+line(X(0),Y(0),X(10),Y(0),'help')
  const pts=[[X(0),Y(u)]]
  let y=u
  // Fourth-order Runge–Kutta, ten substeps per displayed tenth of a time unit.
  for(let j=1;j<=Math.round(t*100);j++){
   const a=f(y),b=f(y+.005*a),c=f(y+.005*b),d=f(y+.01*c)
   y+=(a+2*b+2*c+d)/600
   if(j%5===0)pts.push([X(j/100),Y(y)])
  }
  g+=path(pts,'berry')+dot(X(t),Y(y))+dot(X(0),Y(u),'ink',4)
  const fx=x=>54+x*474/80
  g+=txt(16,315,'y','start')+line(54,308,528,308,'track')
  for(const k of choice?[0,20,60]:[30])g+=dot(fx(k),308,'blue',5)+txt(fx(k),338,String(k))
  for(const k of choice?[10,40,70]:[15,55])g+=txt(fx(k),316,f(k)>0?'→':'←','middle','arrow')
  g+=dot(fx(y),308,'berry',4)
  legend('軌跡 · Path','平衡 · Balance')
  render(g,[['初始 · f(y₀)',pretty(f(u))],['當前 · y(t)',pretty(y)],['速率 · f(y)',pretty(f(y))]],
   choice?['從左到右，20 的兩邊箭頭向外，60 的兩邊向內。上圖是小步數值近似，下圖是狀態軸。','Arrows point away from 20 and towards 60. The upper trajectory uses small numerical steps. The lower line is the state axis.']:
   ['斜率只看當前狀態。沿同一高度讀一整行短線。下方箭頭表示狀態增減，時間不會倒行。','Slope depends only on the state. Read across any horizontal row. The arrows below show changes in state. Time still runs forward.'],
   choice?'dy/dt = y(1 − y/60)(y/20 − 1)/3':'dy/dt = 0.6(30 − y)',
   choice?'令右端等於零，得到 0、20、60。非負範圍中，逐段代入 10、40、70，符號依次為負、正、負。剛好在 20 就停留於 20。':'設偏差為 y − 30。當偏差為正，斜率為負，反之亦然。代入可驗證 y = 30 + (y₀ − 30) exp(−0.6t)。這是報價模型取 p = 0.2 的連續情況。',
   choice?'Set the rate to zero to obtain 0, 20 and 60. Test 10, 40 and 70. The signs are negative, positive and negative. A start exactly at 20 stays there.':'A positive gap above 30 gives a negative slope and conversely. Check y = 30 + (y₀ − 30) exp(−0.6t) by substitution. This is the continuous price model with p = 0.2.')
 }
 function mix(){
  const t=read('mixTime',n=>pretty(n/10)+' min')/10,u=choice,L=10*u,M=x=>L+(10-L)*Math.exp(-.1*x)
  const {X,Y,s}=axes(40,0,20,[0,10,20,30,40],[0,5,10,15,20],'時間 · t (min)','質量 · M (g)')
  let g=s+line(X(0),Y(L),X(40),Y(L),'limit')+curve(x=>[X(x),Y(M(x))],'berry',0,40)+dot(X(t),Y(M(t)))
  g+=rect(54,301,474,20,'pale')+rect(54,301,474*M(t)/20,20,'berry')+line(X(2*L),294,X(2*L),328,'ink')
  legend('色素 · Dye','極限 · Limit')
  render(g,[['流入 · g/min',String(u)],['質量 · g',pretty(M(t))],['偏差 · Gap',pretty(M(t)-L)]],
   u===1?['流入剛好補足流失。質量不變，偏差一直是零。','Inflow exactly balances removal. The amount is constant and the gap stays zero.']:
   ['偏差每隔約 6.93 分鐘縮小一半。試比較停止注入和持續注入。','The gap halves about every 6.93 minutes. Compare stopping the feed with keeping it on.'],
   'M′ = u − 0.1M　　 M(t) = 10u + (10 − 10u) exp(−0.1t)',
   '在平衡處，流入與流出相等。減去平衡質量 10u，偏差的變化率就是偏差的 −0.1 倍。解 exp(−0.1t) = 1/2 得 t = 10 ln 2。',
   'At equilibrium inflow equals outflow. Subtract 10u and the gap changes at −0.1 times itself. Solve exp(−0.1t) = 1/2 to get t = 10 ln 2.')
 }
 const counts=[1,2,3,6,12,24]
 function euler(){
  const N=counts[choice],h=6/N
  knob('step').max=N
  const j=read('step'),t=j*h,exact=x=>20+60*Math.exp(-.2*x)
  const {X,Y,s}=axes(6,0,80,[0,1,2,3,4,5,6],[0,20,40,60,80],'時間 · t (min)','水溫 · T (°C)')
  let g=s+line(54,Y(20),528,Y(20),'limit')+curve(x=>[X(x),Y(exact(x))],'blue',0,6)
  let v=80
  for(let k=1;k<=j;k++){
   const next=v-h*.2*(v-20)
   g+=line(X((k-1)*h),Y(v),X(k*h),Y(next),'berry')+dot(X(k*h),Y(next),'berry',N>12?3:5)
   v=next
  }
  if(j<N)g+=line(X(t),Y(v),X(t+h),Y(v-.2*h*(v-20)),'help')
  g+=dot(X(t),Y(exact(t)),'blue',5)+dot(X(t),Y(v),'berry',4)
  g+=txt(54,317,'h = '+pretty(h)+' min','start','axis')+txt(528,317,'t = '+pretty(t)+' min','end','axis')
  legend('近似 · Euler','解析 · Exact')
  render(g,[['估算 · °C',pretty(v)],['真值 · °C',pretty(exact(t))],['誤差 · |Δ|',pretty(Math.abs(v-exact(t)))]],
   v<20?['一步跨過室溫。這是離散計算的誤差。選兩步，觀察折線會否仍穿過虛線。','One step overshoots room temperature. This is a numerical error. Try two steps and check the dashed line again.']:
   ['選總步數，再拖動進度。每次用剛算出的水溫更新斜率。虛線為室溫 20°C。','Choose a step count and scrub the path. Each slope uses the latest estimate. The dashed line marks 20°C.'],
   'Tₙ₊₁ − 20 = (1 − 0.2h)(Tₙ − 20)',
   '每一步把溫差乘以 1 − 0.2h。當 h > 5，因子為負，溫差會變號。解析解的溫差 60 exp(−0.2t) 卻一直為正。只在同一時刻比較兩個解。',
   'Each step multiplies the gap by 1 − 0.2h. For h > 5 the sign flips, while the exact gap 60 exp(−0.2t) stays positive. Compare at the same time.')
 }
 function flow(){
  const u=read('people'),t=read('hour',v=>pretty(v/10)+' h')/10,A=x=>50+(u-50)*Math.exp(-x)
  const {X,Y,s}=axes(5,0,100,[0,1,2,3,4,5],[0,25,50,75,100],'時間 · t (h)','人數 · Count')
  let g=s+line(54,Y(50),528,Y(50),'help')+curve(x=>[X(x),Y(A(x))],'berry',0,5)+curve(x=>[X(x),Y(100-A(x))],'blue fine',0,5)
  g+=dot(X(t),Y(A(t)))+dot(X(t),Y(100-A(t)),'blue',4)
  const a=A(t),b=100-a
  g+=rect(54,300,4.74*a,22,'berry')+rect(54+4.74*a,300,4.74*b,22,'blue')
  legend('甲館 · A','乙館 · B')
  render(g,[['甲 · A',pretty(a)],['乙 · B',pretty(b)],['合計 · Total','100']],
   ['色帶的總長度保持不變。當兩館各有 50 人，雙向流量相同，仍然有人進出。','The total bar length stays fixed. With 50 in each hall, the two flows balance and people still move.'],
   'A′ = (B − A)/2　　 B′ = (A − B)/2',
   '相加得 (A+B)′ = 0，相減得 (A−B)′ = −(A−B)。所以總數守恆，而人數之差等於初始差乘以 exp(−t)。',
   'Adding gives (A+B)′ = 0. Subtraction gives (A−B)′ = −(A−B). The total stays fixed and the initial difference is multiplied by exp(−t).')
 }
 const primary=()=>knob(['gap','speed','elapsed','mixTime','step','hour'][topic])
 const defaults=[{gap:100},{speed:6},{initial:40,elapsed:50},{mixTime:100},{step:1},{people:80,hour:10}]
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 function paint(){
  mark('choice',choice)
  ;[rate,brake,field,mix,euler,flow][topic]()
  q('[data-focus-dy]').disabled=topic===0&&+primary().value<=1
 }
 function stop(){
  cancelAnimationFrame(raf);raf=0
  q('[data-sweep]').textContent=topic===0?'靠近 · Approach':'播放 · Play'
 }
 function show(i){
  topic=i;choice=[0,1,0,2,0,0][i]
  stop();mark('topic',i)
  q('h2').innerHTML=pair(...titles[i])
  q('.dy-input p').innerHTML=pair(...intro[i])
  q('.dy-settings').innerHTML=(i===4?'<small>總步數 · Total steps</small>':'')+controls[i]
  q('details').open=false
  q('[data-focus-dy]').textContent=targets[i]
  q('[data-sweep]').hidden=media.matches
  graph.classList.toggle('drag',[0,2,3,4,5].includes(i))
  for(const [k,v] of Object.entries(defaults[i]))set(k,v)
  all('[data-choice]').forEach((b,j)=>b.onclick=()=>{
   stop()
   if(topic===4){const relative=+knob('step').value/counts[choice];knob('step').max=counts[j];set('step',Math.round(relative*counts[j]))}
   choice=j;paint()
  })
  all('input').forEach(el=>el.oninput=()=>{stop();paint()})
  paint()
 }
 q('[data-focus-dy]').onclick=()=>{
  stop()
  const input=primary()
  if(topic===0)set('gap',Math.max(1,Math.round(+input.value/2)))
  if(topic===1)set('speed',+input.value===12?6:12)
  if(topic===2)set('initial',choice?20:30)
  if(topic===3)set('mixTime',100*Math.log(2))
  if(topic===4)set('step',counts[choice])
  if(topic===5)set('people',100-Number(knob('people').value))
  paint()
 }
 q('[data-sweep]').onclick=()=>{
  if(raf){stop();return}
  const input=primary(),dir=topic===0?-1:1
  if(+input.value===(dir<0?+input.min:+input.max))input.value=dir<0?input.max:input.min
  const start=+input.value,end=dir>0?+input.max:+input.min
  const duration=topic===4?Math.max(1100,(end-start)*480):4800
  last=performance.now()
  function advance(now){
   const f=scale((now-last)/duration,0,1)
   const a=topic===0?Math.pow(1-f,2):1-f
   input.value=topic===4?Math.floor(start+(end-start)*f):Math.round(start*a+end*(1-a))
   paint()
   if(f>=1||+input.value===end)stop()
   else raf=requestAnimationFrame(advance)
  }
  q('[data-sweep]').textContent='暫停 · Pause'
  raf=requestAnimationFrame(advance)
 }
 function drag(e){
  stop()
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(graph.getScreenCTM().inverse())
  const f=scale((pt.x-54)/474,0,1)
  if(topic===0){
   if(f!==.5)choice=f>.5?1:0
   set('gap',Math.max(1,Math.round(Math.abs(600*f-300))))
  }else if(topic===2)set('initial',Math.round(scale((254-pt.y)/210,0,1)*80))
  else primary().value=Math.round(f*Number(primary().max))
  paint()
 }
 graph.onpointerdown=e=>{if(topic===1)return;e.preventDefault();graph.setPointerCapture(e.pointerId);drag(e)}
 graph.onpointermove=e=>{if(graph.hasPointerCapture(e.pointerId))drag(e)}
 all('[data-topic]').forEach((b,i)=>b.onclick=()=>{
  if(standalone)history.replaceState(null,'','#'+keys[i])
  show(i)
 })
 q('[data-reset-dy]').onclick=()=>show(topic)
 const close=q('[data-exit-dy]')
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 if(standalone){
  close.hidden=!document.fullscreenEnabled
  close.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
  document.onfullscreenchange=()=>close.textContent=document.fullscreenElement?'退出 · Exit':'全屏 · Full'
  const route=()=>{show(Math.max(0,keys.indexOf(location.hash.slice(1))));window.scrollTo(0,0)}
  window.addEventListener('hashchange',route);route()
 }else{
  room.onclose=()=>{stop();root.append(room)}
  room.addEventListener('keydown',e=>e.stopPropagation())
  close.onclick=()=>room.close()
  document.querySelectorAll('[data-dynamics]').forEach(b=>b.onclick=()=>{
   stopDeck()
   if(!root.contains(b))b.after(room)
   show({'10.1':0,'10.2':2,'10.3':3,'10.4':4,'10.5':5}[root.dataset.unit]??0)
   room.showModal();room.scrollTop=0
  })
 }
}
