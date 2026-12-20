import {line,rect,dot,path,txt,arrow,lerp,phase,poly} from './ink.mjs'

const T='var(--tone)',M='var(--mark)',I='var(--ink)',W='var(--wash)',L='var(--line)'
const seq=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('')
const sample=(n,fn)=>Array.from({length:n+1},(_,k)=>fn(k/n))
const between=(t,...v)=>lerp(v[Math.min(2,Math.floor(t))],v[Math.min(3,Math.floor(t)+1)],phase(t,Math.min(2,Math.floor(t))))
const fig=(zh,en,data,draw)=>({title:[zh,en],steps:data.map(([a,b,math])=>({text:[a,b],math})),draw})
const axes=(ylabel,xlabel)=>arrow(52,257,448,257,I)+arrow(52,257,52,40,I)+txt(60,30,ylabel)+txt(441,282,xlabel,15,I,'end')
const meter=(x,y,n,color,label)=>rect(x,y,160,20,W)+rect(x,y,n*1.6,20,color)+txt(x,y-8,label,16,I,'start',650)
const pair=(x,y,r,c)=>dot(x,y,r,'white')+dot(x,y,r-2,c)
export default {
 '10.1':fig('從割線走到切線','From a secant to a tangent',[
  ['兩車同時走完九米。直線和拋物線的末速也相同嗎？','Both carts travel nine metres in three seconds. Are their final speeds equal?','s_1=3t,\\quad s_2=t^2'],
  ['從第三秒往回取一秒，拋物線上兩點相差五米。','Look back one second. The two points on the parabola differ by five metres.','(9-4)/1=5'],
  ['縮短至半秒，割線斜率又增加了。','Halve the time window. The secant slope increases again.','(9-6.25)/0.5=5.5'],
  ['回看零點一秒得 5.9。再縮短，末速趨向每秒六米。','A tenth of a second gives 5.9. Shrink the window further and the speed tends to 6 m/s.','\\lim_{h\\to0^+}(6-h)=6']
 ],t=>{
   const h=between(t,3,1,.5,.1),x=u=>52+113*u,y=s=>257-21*s
   return axes('s (m)','t (s)')+line(x(0),y(0),x(3),y(9),I,2,'6 6')+poly(sample(64,k=>[x(k*3),y((k*3)**2)]),T,4)
     +line(x(3-h),y((3-h)**2),x(3-h),y(9),L,2,'5 5')+line(x(3-h),y(9),x(3),y(9),L,2,'5 5')
     +line(x(3-Math.min(3,9/(6-h))),y(Math.max(0,9-3*(6-h))),x(3.18),y(9+.18*(6-h)),M,3)
     +pair(x(3-h),y((3-h)**2),8,M)+pair(x(3),y(9),7,I)+txt(x(3),280,'3')+txt(32,y(9)+6,'9')
     +txt(78,62,'Δt = '+h.toFixed(2)+' s',17,I,'start')+txt(78,89,'Δs / Δt = '+(6-h).toFixed(2),17,M,'start',650)
 }),
 '10.2':fig('兩個價格追向同一水平','Two prices, one equilibrium',[
  ['價格二十元時，需求比供應多三十。哪個方向會縮小差距？','At a price of 20, demand exceeds supply by 30. Which way should the price move?','D-S=90-3P'],
  ['以調節係數三分之一示範，二十元向上走，四十元向下走。','Take adjustment coefficient one third. A price of 20 rises and one of 40 falls.',"P'=30-P"],
  ['價格離三十元越近，每一刻的變化便越慢。','The closer the price is to 30, the slower it moves.',"z=P-30,\\quad z'=-z"],
  ['偏差逐步縮小，兩條曲線從各自一方接近平衡。','The deviations shrink. The curves approach equilibrium from opposite sides.','P=30\\pm10e^{-t}']
 ],t=>{
   const x=u=>52+118*u,y=p=>152-(p-30)*8
   return axes('P','t')+line(52,152,442,152,I,2,'6 6')+txt(29,157,'30')+txt(29,77,'40')+txt(29,237,'20')
    +seq(7,i=>seq(5,j=>{const a=x(i/2),b=y(20+j*5),d=400/118*(j-2);return line(a-10,b-d,a+10,b+d,L,2)}))
    +[-1,1].map((s,i)=>{const f=u=>y(30+s*10*Math.exp(-u)),c=i?T:M
      return poly(sample(60,k=>[x(k*t),f(k*t)]),c,4)+pair(x(t),f(t),6,c)}).join('')
    +txt(246,30,'t = '+t.toFixed(2)+'     |P − 30| = '+(10*Math.exp(-t)).toFixed(2),17)
 }),
 '10.3':fig('水量不變，色素正在減少','Constant volume, fading dye',[
  ['缸中有二十升水和十克色素。清水流入，混合液等速流出。','Start with 20 litres and 10 grams of dye. Clear inflow balances mixed outflow.','C(0)=10/20=0.5'],
  ['每分鐘流走兩升。初刻流走一克色素，之後速率會下降。','Two litres leave per minute. Initially one gram of dye leaves per minute, then less.',"m'=-2(m/20)"],
  ['當色素只餘五克，流走速率也減半。','With five grams left the outflow carries dye at half its initial rate.','2(5/20)=0.5'],
  ['看水位和顏色。固定體積下，色素按相同比例衰減。','Watch the level and the tint. At fixed volume the same fraction of dye decays per equal interval.','m(t)=10e^{-t/10}']
 ],t=>{
   const m=10*2**(-t/2)
   return rect(92,110,188,133,W)+ '<g opacity="'+m/12+'">'+rect(92,110,188,133,T)+'</g>'
     +path('M90 72 V245 H282 V72',I,4)+line(92,110,280,110,T,2)
     +arrow(134,33,134,98,T,4)+txt(152,50,'2 L/min',16,T,'start')
     +arrow(282,213,406,213,M,4)+txt(350,200,'2 L/min',16,M)
     +rect(122,145,128,64,'white')+txt(186,171,'20 L',20)+txt(186,195,m.toFixed(2)+' g',17,I,'middle',650)
     +txt(371,121,'流出 · Out',16)+txt(371,149,(m/10).toFixed(2)+' g/min',19,M)
     +txt(240,283,'t = '+(t*5*Math.log(2)).toFixed(2)+' min',17)
 }),
 '10.4':fig('同一杯熱飲，換一個步長','One hot drink, different step sizes',[
  ['飲品八十度，室溫二十度，起初每分鐘下降十二度。','A drink starts at 80 °C in a 20 °C room. Its initial rate is −12 °C per minute.',"T'=-0.2(T-20)"],
  ['把初速沿用六分鐘，估計值跌穿室溫。哪個假設失效？','Keep that slope for six minutes. The estimate crosses room temperature. What went wrong?','80-12(6)=8'],
  ['改為每兩分鐘重算斜率，偏離室溫的差距每次乘 0.6。','Recompute every two minutes. Each step multiplies the gap from room temperature by 0.6.','20+60(0.6)^3=32.96'],
  ['每分鐘重算一次。末值更接近精確曲線，但仍有誤差。','Recompute every minute. The endpoint is closer to the exact curve, with some error left.','20+60(0.8)^6\\approx35.73']
 ],t=>{
   const x=u=>52+59*u,y=v=>254-2.4*v
   const trace=(h,p,c)=>{let s='',a=80
     for(let i=0;i<6/h;i++){
       const k=phase(p*6/h,i),b=a-.2*h*(a-20)
       if(k>0)s+=line(x(i*h),y(a),x((i+k)*h),y(lerp(a,b,k)),c,3)+dot(x((i+k)*h),y(lerp(a,b,k)),4,c)
       a=b
     }
     return s
   }
   return axes('°C','min')+line(52,y(20),427,y(20),I,1.5,'6 5')+txt(28,y(20)+6,20)+txt(28,y(80)+6,80)
    +poly(sample(60,k=>[x(6*k),y(20+60*Math.exp(-1.2*k))]),I,2,'none','4 4')
    +trace(6,phase(t,0),M)+trace(2,phase(t,1),T)+trace(1,phase(t,2),I)+txt(x(6),281,'6')
    +txt(310,51,'h = '+[6,6,2,1][Math.ceil(t)]+' min',18,I,'middle',650)+dot(x(0),y(80),5,T)
 }),
 '10.5':fig('兩館人流，一個總數','Two halls, one total',[
  ['初刻甲館八十人、乙館二十人。每小時流出率各為本館人數的一半。','Halls A and B start at 80 and 20. Each sends half its current count per hour.','x(0)=80,\\ y(0)=20'],
  ['先看兩支箭頭。甲館的流出正是乙館的流入。','Follow both arrows. Each departure from A is an arrival in B.',"x'+y'=0"],
  ['相減後，大館和小館的人數差按指數衰減。','Subtract the equations. The difference in hall populations decays exponentially.','x-y=60e^{-t}'],
  ['兩館都逐漸接近五十。小數描述連續模型的平均人數。','Both approach 50. Fractions represent average counts in this continuous model.','x=50+30e^{-t}']
 ],t=>{
   const a=50+30*Math.exp(-t),b=100-a
   return meter(38,73,a,T,'甲 A   '+a.toFixed(1))+meter(282,73,b,M,'乙 B   '+b.toFixed(1))
     +arrow(132,160,348,160,T,2+a/14)+txt(240,143,(a/2).toFixed(1)+' / h',17,T)
     +arrow(348,201,132,201,M,2+b/14)+txt(240,231,(b/2).toFixed(1)+' / h',17,M)
     +txt(240,280,'t = '+t.toFixed(2)+' h      x + y = 100',18,I,'middle',650)
 }),
 '11.1':fig('平均收益與最大損失','Average payoff and worst loss',[
  ['想像十個等可能日子。七天晴，三天雨。','Picture ten equally likely days. Seven are dry and three are wet.','P(\\mathrm{rain})=3/10'],
  ['露天遇晴賺一百，遇雨虧五十。十天的淨收益是五百五十。','Outdoors gains 100 when dry and loses 50 in rain. The ten-day total is 550.','7(100)-3(50)=550'],
  ['室內每次賺四十。只看平均，露天多十五元。','Indoors earns 40 each time. On average, outdoors earns 15 more.','550/10-40=15'],
  ['若單次只能虧三十，露天會超出承受能力。先篩選可行方案。','A loss limit of 30 excludes the outdoor option. Check feasibility before comparing averages.','-50 < -30']
 ],t=>{
   const y=n=>180-1.2*n
   return line(50,180,452,180,I)+txt(33,186,0)+seq(10,j=>{
     const n=(j<7?100:-50)*phase(t,0),x=59+39*j
     return rect(x,Math.min(180,y(n)),26,Math.abs(n)*1.2,j<7?T:M,2)
   })+txt(188,39,'晴 · Dry   × 7',17,T)+txt(389,39,'雨 · Wet   × 3',17,M)
    +txt(49,65,'100',15,I,'end')+txt(49,246,'−50',15,I,'end')
    +'<g opacity="'+phase(t,1)+'">'+line(50,132,450,132,I,2,'6 5')+rect(225,117,122,26,'white')+txt(286,136,'室內 · In   40',16)+'</g>'
    +'<g opacity="'+phase(t,2)+'">'+line(50,216,450,216,M,2,'4 4')+txt(180,239,'上限 · Limit   −30',16,M)+'</g>'
    +txt(240,287,'日子 · Days',16)
 }),
 '11.2':fig('有警告的日子中有多少下雨？','How often does a warning mean rain?',[
  ['一百天之中有三十天下雨，七十天晴。','Of one hundred days, thirty are wet and seventy are dry.','30+70=100'],
  ['雨天有八成收到警告。先找出真正下雨又有警告的日子。','Warnings occur on 80% of wet days. Count the true warnings first.','30(0.8)=24'],
  ['晴天有兩成誤報。記得把這十四天也放入分母。','There are false alarms on 20% of dry days. These fourteen also belong in the denominator.','70(0.2)=14'],
  ['現在只看有警告的三十八天，當中二十四天下雨。','Restrict the sample to the 38 days with warnings. Of these, 24 are wet.','P(R\\mid W)=24/38\\approx0.632']
 ],t=>{
   return seq(100,j=>{
     const rain=j<30,k=rain?j:j-30,count=rain?24:14
     const a=phase(t,rain?0:1),b=phase(t,2),c=rain?T:M
     const pos=rain?k:24+k
     const x=lerp(38+j%10*21,62+pos%8*21,k<count?b:0),y=lerp(58+Math.floor(j/10)*21,111+Math.floor(pos/8)*21,k<count?b:0)
     return '<g opacity="'+(k<count?1:1-b)+'">'+dot(x,y,8,c)+(k<count?dot(x,y,4*a,'white'):'')+'</g>'
   })+txt(132,29,'日子 · Days',17)+txt(344,77,'雨 · Wet   30',18,T)+txt(344,112,'晴 · Dry   70',18,M)
      +txt(344,176,'警告 · Warnings',16)+txt(344,211,(t>0?Math.round(24*phase(t,0)):'—')+' + '+(t>1?Math.round(14*phase(t,1)):'—'),24,I,'middle',650)
      +dot(138,279,8,I)+dot(138,279,4,'white')+txt(155,285,'有警告 · Warning',16,I,'start')
 }),
 '11.3':fig('八席為甚麼變成九席？','How did eight seats become nine?',[
  ['三個社團共一百人，要分八席。先按人數計算比例。','Three clubs with 100 members share eight seats. Start with membership shares.','46+32+22=100'],
  ['把比例乘以八，得到每個社團的理想配額。','Multiply each share by eight to get its exact quota.','(3.68,\\ 2.56,\\ 1.76)'],
  ['分別四捨五入，總數超出一席。','Rounding each separately produces one extra seat.','4+3+2=9'],
  ['若按最大餘數法，先分六席，再把兩席給小數部分最大的兩會。','Under largest remainders allocate six seats first, then award two to the largest fractions.','(3,2,1)+(1,0,1)=(4,2,2)']
 ],t=>{
   const q=[3.68,2.56,1.76],v=q.map((k,j)=>between(t,0,k,Math.round(k),[4,2,2][j]))
   return seq(3,j=>{const y=40+75*j,w=v[j]*70
     return txt(25,y+26,'ABC'[j],19,I,'start',650)+rect(68,y,280,38,W)+rect(68,y,w,38,j===1?M:T)
      +seq(3,k=>line(138+70*k,y,138+70*k,y+38,'white',2))
      +line(68+q[j]*70,y-5,68+q[j]*70,y+43,I,2,'4 3')
      +txt(400,y+26,t===0?[46,32,22][j]+'%':v[j].toFixed(2),19)
   })+txt(240,280,t===0?'待分配 · Available    8':'已分配 · Allocated    '+v.reduce((x,y)=>x+y).toFixed(2),18,I,'middle',650)
 }),
 '11.4':fig('兩條期望線的交點','Where the expected payoffs meet',[
  ['上路機會為零時，只走下路。守左得負二，守右得二。','With zero chance of taking the upper path, the payoffs against left and right are −2 and 2.','p=0:\\quad(-2,2)'],
  ['把上路機會增加。守左時，期望值由負二向三移動。','Increase the upper-path probability. Against left, the expected payoff rises from −2 to 3.','3p-2(1-p)=5p-2'],
  ['守右時，期望值由二降至負一。每次比較兩條線中較低的一條。','Against right, the payoff drops from 2 to −1. Compare the lower of the two lines.','-p+2(1-p)=2-3p'],
  ['令兩式相等。最低期望得益在交點達到最大。','Equate the two lines. Their lower envelope reaches its maximum at the crossing.','p=1/2,\\quad v=1/2']
 ],t=>{
   const x=k=>62+353*k,y=v=>173-36*v,p=between(t,0,.3,1,.5)
   return axes('得益 · Payoff','p')+line(52,y(0),445,y(0),L)+txt(30,y(0)+5,0)
     +txt(30,y(3)+5,3)+txt(30,y(-2)+5,'−2')+txt(62,280,'0')+txt(415,280,'1')
     +line(x(0),y(-2),x(1),y(3),T,3)+line(x(0),y(2),x(1),y(-1),M,3)
     +line(x(p),52,x(p),257,I,1.5,'5 5')+pair(x(p),y(5*p-2),8,T)+pair(x(p),y(2-3*p),8,M)
     +txt(200,30,'左 · L',16,T)+txt(290,30,'右 · R',16,M)+txt(391,30,'p = '+p.toFixed(2),16)
     +'<g opacity="'+phase(t,2)+'">'+poly([[x(0),y(-2)],[x(.5),y(.5)],[x(1),y(-1)]],I,4,'none','5 4')+'</g>'
 }),
 '11.5':fig('個人省時，大家也省時嗎？','Does a personal shortcut save everyone time?',[
  ['兩組都走遠路，各花八分鐘。先把兩組時間加起來。','Both groups take the long route, eight minutes each. Add the two travel times.','8+8=16'],
  ['甲單獨轉走近路，只用三分鐘。總時間減少了五分鐘。','A alone switches to the shortcut and needs three minutes. Total time falls by five.','3+8=11'],
  ['乙也轉入近路。乙自己快了一分鐘，甲卻慢了四分鐘。','B follows. B saves a minute but A now needs four extra minutes.','7+7=14'],
  ['兩組都走近路時，誰也不願單方面改道。比較總時間較短的分流方案。','Neither group wants to leave the shared shortcut alone. Compare splitting the routes instead.','14-11=3']
 ],t=>{
   const a=between(t,8,3,7,3),b=between(t,8,8,7,8)
   return seq(2,j=>{
     const y=67+84*j,value=j?b:a,c=j?M:T
     return txt(35,y+24,j?'B':'A',19,I,'start',700)+rect(73,y,320,38,W)+rect(73,y,value*40,38,c)
       +seq(7,k=>line(113+k*40,y,113+k*40,y+38,'white',2))+txt(428,y+26,value.toFixed(1),17)
   })+txt(233,35,'時間 · Time (min)',17)+txt(240,255,'合計 · Total     '+(a+b).toFixed(1)+' min',21,I,'middle',650)
     +(t>2?'<g opacity="'+phase(t,2)+'">'+line(353,54,353,202,I,2,'4 5')
       +txt(240,284,'原方案 · Previous    7 + 7 = 14 min',16,I)+'</g>':'')
 })
}
