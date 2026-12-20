// Interactive blackboard figures. t runs from the opening picture (0) to the check (3).
import {line,rect,dot,path,txt,arrow,lerp,phase,poly} from './ink.mjs'

const ink='var(--ink)', tone='var(--tone)', pale='var(--wash)', accent='var(--mark)', grid='var(--line)'
const step=(zh,en,math)=>({text:[zh,en],math})
const sum=(a,f)=>a.map(f).join('')
const list=n=>Array.from({length:n},(_,i)=>i)
const fade=(k,body)=>k<=0?'':'<g opacity="'+Math.min(k,1)+'">'+body+'</g>'
const fmt=(x,d=2)=>String(+x.toFixed(d)).replace('-','−')
const ring=(x,y,r=6,c=tone)=>dot(x,y,r+2,'white')+dot(x,y,r,c)
const points=(a,c=tone)=>sum(a,p=>ring(...p,5,c))
const sub=(x,y,s)=>txt(x,y,s,15,ink,'start',500)
const label=(x,y,s,color=ink,size=18)=>txt(x,y,s,size,color,'middle',650)
const cross=(x,y,r,c=accent)=>line(x-r,y-r,x+r,y+r,c,3)+line(x-r,y+r,x+r,y-r,c,3)
const cell=(x,y,w,title,value,color=ink)=>rect(x,y,w,66,pale,8)+txt(x+w/2,y+22,title,15,ink)+label(x+w/2,y+49,value,color,21)
function axes(xm,ym,xs,ys,yname,xname,right=289){
  const x=a=>50+a*(right-50)/xm, y=b=>254-196*b/ym
  const base=sub(23,34,yname)
    +sum(ys,b=>line(50,y(b),right,y(b),grid,1)+txt(39,y(b)+5,b,15,ink,'end'))
    +sum(xs,a=>line(x(a),58,x(a),254,grid,1)+txt(x(a),279,a,15,ink))
    +line(50,52,50,254,ink,1.65)+line(50,254,right+6,254,ink,1.65)
    +txt(right-3,34,xname,15,ink,'end')
  return {x,y,base,p:(u,v)=>[x(u),y(v)]}
}
const prices=[[1,3],[2,7],[3,8]]
const couriers=()=>axes(3.2,10,[0,1,2,3],[2,4,6,8,10],'元 · fee','km')
const formula=(x,y,s,c)=>label(x,y,s,c,17)
export default {
  '6.1':{
    title:['每公里的價錢一樣嗎？','Is the price per kilometre constant?'],
    steps:[
      step('標出三張收據。先問哪些點能落在同一條直線上。','Plot the three receipts. Which points could lie on one straight line?','(1,3),\\ (2,7),\\ (3,8)'),
      step('從原點連到第一點。每公里三元，走三公里便多報一元。','Join the origin to the first point. At three per kilometre, the last quote is one too high.','\\hat y=3x'),
      step('改連第一與第三點。路程多兩公里，收費多五元，斜率隨之改變。','Connect the first and third points. Two extra kilometres cost five more. Read the new slope.','b=(8-3)/(3-1)=2.5'),
      step('新線穿過兩端，卻仍低估中間一單。起步費能解釋所有差異嗎？','The new line passes through both ends but underquotes the middle trip. Is a base fee enough?','7-(0.5+2.5\\cdot2)=1.5')
    ],
    draw(t){
      const {base,x,y,p}=couriers(),a=phase(t,0),b=phase(t,1),c=phase(t,2)
      const fee=u=>.5*b+(3-.5*b)*u
      return base+line(...p(0,fee(0)),...p(3.15*a,fee(3.15*a)),tone,3)
        +fade(b*.55,line(...p(0,0),...p(3,9),ink,1.6,'5 5'))
        +fade(a*(1-b),line(...p(3,8),...p(3,9),accent,5))
        +fade(c,line(...p(2,7),...p(2,7-1.5*c),accent,5)+ring(...p(2,7-1.5*c),4,accent))
        +points(prices.map(z=>p(...z)))
        +cell(316,38,144,'路程 · km','1, 2, 3')
        +cell(316,119,144,'實收 · Fees','3, 7, 8')
        +fade(a,cell(316,200,144,'預測 · Quote',t<2?'ŷ(3) = '+fmt(fee(3)):'ŷ(2) = 5.5',tone))
    }
  },
  '6.2':{
    title:['固定斜率，移動報價線','Slide the line with its slope fixed'],
    steps:[
      step('沿用三張收據，固定斜率為 2.5。豎線長度量度每單偏差。','Keep the slope at 2.5 for the three receipts. Each vertical gap measures one error.','e_i=y_i-(a+2.5x_i)'),
      step('把截距升至半元。兩端吻合，但中間的誤差仍有 1.5 元。','Raise the intercept to 0.5. Both ends fit, yet the middle error is still 1.5.','S=0^2+1.5^2+0^2=2.25'),
      step('截距改為一元。三個誤差相加是零，平方和卻是 1.5。','At intercept 1 the three errors sum to zero, while their squared sum is 1.5.','(-0.5)^2+1^2+(-0.5)^2=1.5'),
      step('再往上移半元。每個誤差減去同一數，交叉項相消，平方和回升。','Lift the line by another 0.5. The cross terms cancel, so the squared sum rises again.','S(1+h)=1.5+3h^2')
    ],
    draw(t){
      const {base,p}=couriers(),a=t/2
      const r=prices.map(([u,v])=>v-a-2.5*u),s=r.reduce((v,z)=>v+z*z,0)
      return base+line(...p(0,a),...p(3.15,a+7.875),tone,3)
        +sum(prices,([u,v])=>line(...p(u,v),...p(u,a+2.5*u),accent,5))
        +points(prices.map(z=>p(...z)))
        +cell(316,24,144,'截距 · a',fmt(a),tone)
        +sub(321,119,'殘差 · Errors')
        +sum(r,(e,i)=>txt(324,144+23*i,'e'+['₁','₂','₃'][i]+' = '+fmt(e),17,ink,'start',600))
        +cell(316,214,144,'平方和 · SSE',fmt(s),accent)
    }
  },
  '6.3':{
    title:['穿過三點，卻要把水抽走？','A curve that would drain the tank'],
    steps:[
      step('水只進不出。第 1 及第 2 小時的累計量剛好相同。','Water only enters. The cumulative readings at hours 1 and 2 are identical.','V(0)=0,\\ V(1)=V(2)=4'),
      step('連接相鄰讀數。兩端都是四升，期間不能少於或超過四升。','Join consecutive readings. Between the equal endpoints the volume must stay at four litres.','4\\le V(1.5)\\le4'),
      step('嘗試另一條穿過三點的曲線。它在一個半小時升至四升半。','Try another curve through all three points. It reaches 4.5 litres after an hour and a half.','p(t)=6t-2t^2'),
      step('沿曲線走到末點，水量要下降半升。用只進不出的條件淘汰它。','Follow the curve to the end. It loses half a litre, contradicting the inlet-only condition.','p(2)-p(1.5)=-0.5')
    ],
    draw(t){
      const {base,p}=axes(2.1,5,[0,1,1.5,2],[1,2,3,4,5],'升 · L','小時 · h')
      const a=phase(t,0),b=phase(t,1),c=phase(t,2),f=u=>6*u-2*u*u
      const curve=(lo,hi,n)=>list(n+1).map(i=>{const u=lerp(lo,hi,i/n);return p(u,f(u))})
      const u=1.5+c*.5
      return base+poly([p(0,0),p(Math.min(1,2*a),4*Math.min(1,2*a)),p(2*a,4*Math.min(1,2*a))],tone,3)
        +fade(b,poly(curve(0,1.5*b,48),accent,3)+poly(curve(1.5,2,18),accent,1.7,'none','4 4'))
        +fade(c,poly(curve(1.5,u,16),accent,4))
        +points([p(0,0),p(1,4),p(2,4)])+fade(b,ring(...p(1.5*b+.5*c,f(1.5*b+.5*c)),5,accent))
        +cell(313,38,148,'末次 · End','4 L')
        +fade(a,cell(313,119,148,'直線 · Linear','4 L',tone))
        +fade(b,cell(313,200,148,'曲線 · Curve',fmt(f(1.5*b+.5*c))+' L',accent))
    }
  },
  '6.4':{
    title:['先寫下預測，再打開新收據','Freeze predictions before revealing receipts'],
    steps:[
      step('用前三張訓練。保留 4 和 5 公里的金額，先約定按平均絕對誤差比較。','Train on three receipts. Hide the last two amounts. Agree to compare mean absolute error.','\\mathrm{MAE}=(|e_4|+|e_5|)/2'),
      step('沿兩條候選線延伸。先寫好兩組預測，再查看金額。','Extend both candidate lines. Record both pairs of predictions before checking the new fees.','A=3x,\\quad B=1+2.5x'),
      step('兩張收據分別是 12、13 元。甲線在第一張剛好命中，另一張高估兩元。','The fees are 12 and 13. Line A hits the first and overshoots the second by two.','\\mathrm{MAE}_A=(0+2)/2=1'),
      step('乙線的兩次偏差較均衡。它在這兩單勝出，仍需更多新收據。','B spreads the error across both trips. It wins on this pair. Test it on more new receipts.','\\mathrm{MAE}_B=(1+0.5)/2=0.75')
    ],
    draw(t){
      const {base,p,x,y}=axes(5.25,16,[0,1,2,3,4,5],[4,8,12,16],'元 · fee','km')
      const a=phase(t,0),b=phase(t,1),c=phase(t,2),end=3+2*a
      return rect(x(3.5),58,x(5.25)-x(3.5),196,pale,0)+base
        +line(...p(0,0),...p(end,3*end),tone,3)
        +line(...p(0,1),...p(end,1+2.5*end),accent,3,'6 4')
        +points(prices.map(z=>p(...z)))+fade(b,points([p(4,12),p(5,13)],ink))
        +fade(b*(1-c),line(x(5),y(13),x(5),y(15),tone,5))
        +fade(c,line(x(4),y(12),x(4),y(11),accent,5)+line(x(5),y(13),x(5),y(13.5),accent,5))
        +label(388,37,'4 km    /    5 km',ink,16)
        +line(317,66,344,66,tone,3)+sub(354,71,'A · 3x')
        +fade(a,formula(388,98,'12    /    15',tone))
        +line(317,127,344,127,accent,3,'6 4')+sub(354,132,'B · 1 + 2.5x')
        +fade(a,formula(388,159,'11    /    13.5',accent))
        +cell(315,183,145,'實收 · Fees',b===1?'12    /    13':'?    /    ?')
    }
  },
  '7.1':{
    title:['同一批日子，換一個分母','Same days, different denominators'],
    steps:[
      step('每張卡代表一天，圓點表示當日加開室內場。先從全部日子抽一張。','Each card is a day. A dot marks an extra indoor session. Draw from all twenty days.','P(E)=7/20'),
      step('收到下雨消息，只在首八張卡中抽。共同有雨及加場的日子有六天。','After news of rain, consider only the first eight cards. Six rainy days had extra sessions.','P(E\\mid R)=6/8'),
      step('改為已知加場。只留下有圓點的卡，問當中有多少天下雨。','Now condition on an extra session. Keep only dotted cards and count the rainy ones.','P(R\\mid E)=6/7'),
      step('若已知無雨，改看餘下十二天。先讀條件，才選擇分母。','If the day was dry, use the other twelve. Read the condition before choosing a denominator.','P(E\\mid R^c)=1/12')
    ],
    draw(t){
      const states=[i=>true,i=>i<8,i=>i<6||i===8,i=>i>=8]
      const j=Math.min(2,Math.floor(t)),k=t-j
      const cards=sum(list(20),i=>{
        const h=lerp(+states[j](i),+states[j+1](i),k),r=i%4,s=Math.floor(i/4)
        const X=33+r*49,Y=51+s*42+(s>=2?30:0)
        return fade(.18+.82*h,rect(X,Y,39,34,i<8?pale:'white',6,tone)
          +(i<6||i===8 ? dot(X+19.5,Y+17,8,accent):line(X+14,Y+17,X+25,Y+17,tone,2)))
      })
      const chips=[['全部 · All','7 / 20'],['雨天 · Rain','6 / 8'],['加場 · Extra','6 / 7'],['無雨 · Dry','1 / 12']]
      return sub(34,36,'有雨 · Rain  (8)')+sub(34,151,'無雨 · Dry  (12)')+cards
        +dot(287,32,7,accent)+sub(302,37,'有加場 · Extra')
        +rect(253,54+56*t,206,49,pale,8)
        +sum(chips,([title,value],i)=>sub(263,84+i*56,title)+label(418,85+i*56,t>=i?value:'?',ink,17))
    }
  },
  '7.2':{
    title:['八種到場情況會一樣常見嗎？','Are eight attendance patterns equally likely?'],
    steps:[
      step('三人獨立決定是否到場。每列是一種情況，實心表示到場。','Three people independently attend or stay away. Each row is one pattern. Solid dots attend.','2\\times2\\times2=8'),
      step('每人到場機會一半，八列等可能。有兩席時，只有最末一列會超額。','Each attends with probability one half. All rows are equally likely. Just the last exceeds two seats.','P(N>2)=(1/2)^3=1/8'),
      step('把每人的到場概率提高到四分之三。觀察不同列的機會如何改變。','Raise each attendance probability to three quarters. Watch the row probabilities change.','P(N=3)=(3/4)^3=27/64'),
      step('保留同一張到場表，加到三席。三人全到仍有可能，卻不會超額。','Keep these attendance patterns but add a third seat. All three can arrive without overflow.','P(N>3)=0')
    ],
    draw(t){
      const a=phase(t,0),b=phase(t,1),c=phase(t,2),q=.5+.25*b
      return label(82,36,'A    B    C',ink,16)+label(256,36,'概率 · Probability',ink,16)
        +label(413,36,'人數 · N',ink,16)
        +fade(a*(1-c),rect(19,235,441,27,pale,6))
        +sum(list(8),i=>{
          const bits=[4,2,1].map(m=>i&m?1:0),n=bits.reduce((u,v)=>u+v,0)
          const prob=q**n*(1-q)**(3-n),y=63+i*26.5
          return sum(bits,(h,k)=>dot(52+30*k,y,7,tone)+(h?'':dot(52+30*k,y,5,'white')))
            +fade(a,rect(144,y-6,144,12,pale,2)+rect(144,y-6,332*prob,12,i===7?accent:tone,2)
              +txt(305,y+5,fmt(100*prob,1)+'%',15,ink,'start'))
            +label(413,y+6,n,ink,17)
        })
        +sub(29,287,'p = '+fmt(q))+fade(a,sub(154,287,'座位 · Seats  '+(c>=.5?3:2)))
        +fade(a*Math.abs(1-2*c),label(410,287,c<.5?'3 > 2':'3 = 3',c<.5?accent:tone,17))
    }
  },
  '7.3':{
    title:['兩支咪，共用一個擴音器','Two microphones, one amplifier'],
    steps:[
      step('兩支咪各有九成機會正常，擴音器有 95%。先假設三者獨立。','Each microphone works with probability 0.9 and the amplifier with 0.95. Assume independence.','P(A)=P(B)=0.9'),
      step('單人廣播只須一支咪。先扣除兩支都壞的機會，再計共用擴音器。','One working mic suffices for a solo. Exclude joint mic failure, then account for the amplifier.','0.95(1-0.1^2)=0.9405'),
      step('即使兩支咪都正常，共用擴音器一壞，兩條路徑都不能送出聲音。','Even with both mics working, failure of the shared amplifier silences both paths.','P(\\text{output})\\le0.95'),
      step('對談要求兩支咪同時正常。保留相同硬件，重新計算成功機會。','A duet requires both microphones. Keep the hardware and recompute the success probability.','0.95(0.9)^2=0.7695')
    ],
    draw(t){
      const a=phase(t,0),b=phase(t,1),c=phase(t,2),mute=b-c,broken=a-b
      return sum([80,184],(y,i)=>{
        const off=i?broken:0
        return line(114,y,175,y,grid,4)+line(175,y,175,132,grid,4)
          +fade(1-off,line(114,y,175,y,tone,3)+line(175,y,175,132,tone,3))
          +rect(25,y-28,90,56,pale,10)+label(70,y-6,i?'B':'A')+txt(70,y+19,'0.90',16)
          +fade(off,cross(143,y,10))+fade(1-off,dot(120+47*((t*.95)%1),y,5,accent))
      })+sub(25,35,'咪 · Mics')+arrow(175,132,227,132,tone,3)
        +rect(232,94,107,76,pale,10)+label(285,124,'擴音 · Amp',ink,15)+label(285,151,'0.95')
        +fade(mute,cross(212,112,10))
        +fade(1-mute,arrow(340,132,399,132,tone,3)+dot(345+44*((t*.95)%1),132,5,accent))
        +path('M401 124 H411 L424 112 V152 L411 140 H401 Z',ink,2,ink)
        +fade(1-mute,path('M431 120 Q441 132 431 144 M438 112 Q456 132 438 152',tone,3))
        +fade(mute,cross(438,132,11))+label(410,185,'輸出 · Out',ink,15)
        +rect(24,236,432,50,pale,8)
        +label(240,267,['獨立 · Independent','一支即可 · Either mic','共用故障 · Shared failure','兩支同用 · Both mics'][Math.round(t)],ink,17)
    }
  },
  '7.4':{
    title:['服務總長相同，誰要等？','Same total service, different waits'],
    steps:[
      step('三人每隔兩分鐘到達。每次服務剛好兩分鐘，下一人來時櫃台已空。','Customers arrive two minutes apart. With two-minute services each finds the counter free.','A=(0,2,4),\\quad S=(2,2,2)'),
      step('把首位服務延長至四分鐘，後兩位各縮至一分鐘。總工作量仍是六分鐘。','Give the first service four minutes and the others one each. The total stays at six.','4+1+1=6'),
      step('每人要等到自己到達及前一人離開，才可開始。量出兩段等候。','Service starts only after arrival and the previous departure. Measure both waiting gaps.','B_i=\\max(A_i,D_{i-1})'),
      step('把三人的等候時間相加再平均。相同平均服務長度藏起了先後次序。','Average the waits. The same mean service time can hide a different sequence.','\\bar W=(0+2+1)/3=1\\text{ min}')
    ],
    draw(t){
      const a=phase(t,0),b=phase(t,1),c=phase(t,2),x=m=>65+61*m
      return rect(30,21,23,13,tone,3)+sub(62,34,'服務 · Service')
        +rect(206,21,23,13,accent,3)+sub(238,34,'等候 · Wait')+sub(389,34,'min')
        +sum(list(7),i=>line(x(i),62,x(i),229,grid,1)+txt(x(i),249,i,15))
        +sum([0,2,4],(u,i)=>{
          const v=[0,2+2*a,4+a][i],end=[2+2*a,4+a,6][i],Y=90+i*54
          return label(34,Y+6,'ABC'[i])
            +rect(x(v),Y-13,x(end)-x(v),26,tone,3)
            +fade(.55+.45*b,rect(x(u),Y-13,x(v)-x(u),26,accent,3))
            +line(x(u),Y-18,x(u),Y+18,ink,2)
            +fade(b,txt(x(u)+7,Y-19,'+'+fmt(v-u),15,ink,'start',650))
        })+fade(c,label(240,284,'平均等候 · Mean wait    1 min',ink,18))
    }
  },
  '7.5':{
    title:['不等寬的流量區間','Flow samples at uneven intervals'],
    steps:[
      step('流量每分鐘以升計。先標出三次讀數，兩段時間分別長兩分鐘和三分鐘。','Plot the flow in litres per minute. The intervals last two and three minutes.','(0,1),\\ (2,3),\\ (5,4)'),
      step('假設流量沒有下降。用左端的較小流量鋪滿各段，得到下界。','Assume nondecreasing flow. Fill each interval at the left rate to find a lower bound.','L=2(1)+3(3)=11\\text{ L}'),
      step('換成每段右端的較大流量。同一段時間，長方形面積變大。','Use the larger right endpoint of each interval. The rectangles grow over the same widths.','U=2(3)+3(4)=18\\text{ L}'),
      step('若每段流量沿直線變化，取兩邊高度的平均，兩個梯形共得 14.5 升。','With linear change on each interval, average its two heights. Both trapezoids total 14.5 L.','T=(11+18)/2=14.5\\text{ L}')
    ],
    draw(t){
      const {base,p}=axes(5.25,4.5,[0,2,5],[1,2,3,4],'流量 · L/min','min')
      const a=phase(t,0),b=phase(t,1),c=phase(t,2)
      return base+sum([[0,2,1,3],[2,5,3,4]],([x,z,lo,hi])=>{
        const left=a*lerp(lo,hi,b-c),right=a*lerp(lo,hi,b)
        return poly([p(x,0),p(x,left),p(z,right),p(z,0),p(x,0)],tone,2,pale)
          +fade(c,line(...p(x,lo),...p(z,hi),accent,4))
      })+points([p(0,1),p(2,3),p(5,4)],ink)
        +cell(315,33,145,'時間 · Widths','2 + 3 min')
        +fade(a,cell(315,114,145,'下界 · Lower','11 L',tone))
        +fade(b,cell(315,195,145,'上界 · Upper','18 L',accent))
    }
  },
  '8.1':{
    title:['二十票能代表整所學校嗎？','Do twenty votes represent the whole school?'],
    steps:[
      step('低年級和高年級各問十人。兩組贊成率分別是四成及八成。','Ask ten students per age group. The support rates are 40% and 80%.','p_J=4/10,\\quad p_S=8/10'),
      step('直接合併二十票，等於讓每組各佔一半。色塊長度代表各組的貢獻。','Pooling votes gives each group half the weight. Coloured lengths show their contributions.','0.5(0.4)+0.5(0.8)=0.60'),
      step('全校低年級佔七成。拉闊低年級的份額，保留兩組原來的贊成率。','Juniors make up 70% of the school. Widen their share while keeping both support rates fixed.','0.7(0.4)+0.3(0.8)=0.52'),
      step('兩種估計相差八個百分點。若只問圖書館用戶，加權仍可能有偏差。','The estimates differ by eight percentage points. Polling only library users may still introduce bias.','60\\%-52\\%=8\\text{ pp}')
    ],
    draw(t){
      const a=phase(t,0),b=phase(t,1),c=phase(t,2),j=.5+.2*b
      const l=31,w=418
      return sum([4,8],(yes,i)=>{
        const y=34+i*40,color=i?accent:tone
        return sub(29,y+6,i?'高 · S':'低 · J')+sum(list(10),k=>rect(97+27*k,y-10,21,21,k<yes?color:pale,5))
          +label(411,y+6,yes+' / 10',ink,17)
      })+fade(a,
        label(l+w*j/2,123,'J  '+fmt(j*100)+'%',ink,16)
        +label(l+w*(j+(1-j)/2),123,'S  '+fmt(100*(1-j))+'%',ink,16)
        +rect(l,135,w,35,pale,3)
        +rect(l,135,w*j*.4,35,tone,3)+rect(l+w*j,135,w*(1-j)*.8,35,accent,3)
        +line(l+w*j,131,l+w*j,174,ink,2)
        +sub(31,202,'加權贊成率 · Weighted support')
        +rect(l,215,w,23,pale,4)
        +rect(l,215,w*j*.4,23,tone,3)+rect(l+w*j*.4,215,w*(1-j)*.8,23,accent,3)
        +label(240,275,fmt(40*j)+'%  +  '+fmt(80*(1-j))+'%  =  '+fmt(40*j+80*(1-j))+'%',ink,20))
        +fade(c,line(l+w*.6,205,l+w*.6,246,ink,2,'4 3')+txt(l+w*.6+8,201,'60%',15,ink,'start'))
    }
  },
  '8.2':{
    title:['兩條下降線，一條上升線','Two falling lines, one rising line'],
    steps:[
      step('橫軸是練習小時，縱軸是完成分鐘。甲、乙兩班分別做簡題和難題。','Plot hours practised against minutes needed. Class A gets easy tasks and B gets harder ones.','A:(1,12),(2,10)'),
      step('分班連點。兩班內，練習多一小時的同學都少用兩分鐘。','Join points within each class. In each pair, one extra hour goes with two fewer minutes.','b_A=b_B=-2'),
      step('改連兩班平均點。相差兩小時及十二分鐘，這條線反而上升。','Connect the class means. They differ by two hours and twelve minutes, so this line rises.','(23-11)/(3.5-1.5)=6'),
      step('用四人重擬合，斜率也為正。兩班時數沒有重疊，小心混入題目難度。','The four-point fit also rises. Practice times do not overlap, so task difficulty can confound it.','b_{\\rm all}=22/5=4.4')
    ],
    draw(t){
      const {base,p}=axes(4.45,30,[1,2,3,4],[5,10,15,20,25,30],'分鐘 · min','小時 · h')
      const a=phase(t,0),b=phase(t,1),c=phase(t,2)
      const A=p(1.5,11),B=p(3.5,23),last=1+3*c
      return base+line(...p(1,12),...p(1+a,12-2*a),tone,3)+line(...p(3,24),...p(3+a,24-2*a),accent,3)
        +fade(b*(1-.7*c),line(...A,...p(1.5+2*b,11+12*b),ink,2,'5 4')
          +dot(...A,4,ink)+dot(...B,4,ink))
        +fade(c,line(...p(1,10.4),...p(last,6+4.4*last),ink,3))
        +points([p(1,12),p(2,10)],tone)+points([p(3,24),p(4,22)],accent)
        +ring(329,58,5,tone)+sub(343,64,'甲 · A')
        +ring(329,91,5,accent)+sub(343,97,'乙 · B')
        +fade(a,cell(314,118,146,'班內 · Within','−2',ink))
        +fade(b,cell(314,200,146,c>.5?'合併 · Pooled':'平均點 · Means',c>.5?'+4.4':'+6',ink))
    }
  },
  '8.3':{
    title:['漏掉一本書的代價','The cost of missing one book'],
    steps:[
      step('六本書按損耗分數排列。第 3 及第 6 本確實要修，先標明這兩本。','Order six books by damage score. Mark books 3 and 6 as the ones that require repair.','R=\\{3,6\\}'),
      step('先送檢四分或以上的書。三本送檢，一本命中，另外兩本白送。','Send scores of four and above. Of three inspections, one is necessary and two are unnecessary.','TP=1,\\quad FP=2,\\quad FN=1'),
      step('漏送一本罰五分，白送一本罰一分。把兩種損失分開計算。','A missed repair costs five points and an unnecessary check costs one. Count them separately.','L=5(1)+1(2)=7'),
      step('把門檻降到三分，多查一本便找齊兩本。白送數目沒有增加。','Lower the cutoff to three. One more check catches both damaged books without adding false alarms.','L=5(0)+1(2)=2')
    ],
    draw(t){
      const a=phase(t,0),b=phase(t,1),c=phase(t,2),edge=240-69*c
      return sub(32,35,'損耗分數 · Damage score')+dot(325,30,6,accent)+sub(339,36,'要修 · Repair')
        +fade(a,rect(edge,61,447-edge,119,pale,6)+line(edge,55,edge,188,tone,2,'5 4'))
        +sum(list(6),i=>{
          const x=67+69*i,damaged=i===2||i===5
          return rect(x-23,79,46,70,'white',5,ink)+line(x-15,80,x-15,147,grid,2)
            +label(x+3,119,i+1)+ (damaged?dot(x+3,135,6,accent):'')
        })+fade(a,label((447+edge)/2,174,'送檢 · Inspect',ink,15))
        +fade(b,cell(29,211,132,'漏送 · FN',c===1?'0':'1',accent)
          +cell(174,211,132,'白送 · FP','2')
          +cell(319,211,132,'損失 · Loss',c===1?'2':'7',tone))
    }
  },
  '8.4':{
    title:['選電池時，續航佔多少？','How much should battery life count?'],
    steps:[
      step('暫不限制預算。把續航與省錢分數各縮放至零到一，兩項都是愈高愈好。','Set the budget aside. Scale life and savings to zero through one, with higher always better.','S=wL+(1-w)C'),
      step('先只計省錢，再逐漸提高續航權重。丙一開始最高，之後與乙打和。','Start with savings alone. Raise the weight on life until the initial winner C ties with B.','1-w=2/3-w/6'),
      step('兩項各佔一半。乙的得分高過甲和丙，這次應選乙。','With equal weights, B scores higher than A or C. This time choose B.','S_B=7/12>1/2'),
      step('再提高續航權重，甲會追上乙。兩個交點圈出乙至少並列第一的範圍。','Raise the life weight until A catches B. The crossings bound the interval where B is a winner.','2/5\\le w\\le4/7')
    ],
    draw(t){
      const {base,p,x,y}=axes(1,1,[0,.5,1],[.5,1],'總分 · Score','w')
      const a=phase(t,0),b=phase(t,1),c=phase(t,2),w=.4*a+.1*b+c/14
      const f=[u=>u,u=>2/3-u/6,u=>1-u],colors=[tone,ink,accent]
      return rect(x(.4),58,(x(4/7)-x(.4))*c,196,pale,0)+base
        +sum(f,(v,i)=>line(...p(0,v(0)),...p(1,v(1)),colors[i],2.6,i===2?'5 4':''))
        +line(x(w),y(0),x(w),y(1),ink,1.5,'3 4')
        +sum(f,(v,i)=>ring(...p(w,v(w)),4,colors[i]))
        +cell(316,35,143,'續航 · Weight',fmt(w,3))
        +sum(f,(v,i)=>line(317,134+42*i,338,134+42*i,colors[i],3,i===2?'5 4':'')
          +txt(348,140+42*i,'ABC'[i]+'   '+fmt(v(w),3),17,ink,'start',600))
    }
  },
  '9.1':{
    title:['五張工單，四個時段','Five orders for four slots'],
    steps:[
      step('曲奇最多兩批，每批賺三元。蛋糕最多三批，每批賺兩元。每批佔一小時。','At most two cookie batches earn three each. Up to three cake batches earn two each. Each takes an hour.','x\\le2,\\quad y\\le3'),
      step('把兩組的工單都排進時間表。最後一批跨過焗爐的四小時上限。','Schedule both groups at their limits. The last batch runs beyond the four available hours.','2+3=5>4'),
      step('先拿走一批曲奇，留下三批蛋糕。焗爐剛好用滿，淨賺九元。','Remove one cookie order and keep all three cakes. Four hours are full and profit is nine.','3(1)+2(3)=9'),
      step('改拿走一批蛋糕，保留兩批曲奇。同樣四小時，多賺一元。','Instead drop one cake and keep both cookie orders. The same four hours earn one more.','3(2)+2(2)=10')
    ],
    draw(t){
      const a=phase(t,0),b=phase(t,1),c=phase(t,2)
      const ticket=(x,y,cookie)=>rect(x-34,y-24,68,48,cookie?tone:accent,6)
        +label(x,y+6,cookie?'X · 3':'Y · 2','#fff',16)
      return sub(32,35,'X　曲奇 · Cookies')+sub(238,35,'Y　蛋糕 · Cakes')
        +sum(list(4),i=>rect(34+83*i,166,77,67,pale,6)+label(72+83*i,258,i+1+' h',ink,16))
        +line(365,149,365,239,accent,2.5,'4 4')
        +sum(list(5),i=>{
          const lift=i===1?b-c:i===4?c:0
          const shift=i>=2?b-c:0
          return ticket(72+83*(i-shift),82+117*(a-lift),i<2)
        })
        +fade(a*(1-b),cross(405,149,8))
        +fade(b,label(242,285,c>.5?'2X + 2Y':'1X + 3Y',ink,17))
    }
  },
  '9.2':{
    title:['把等利潤線推至最後接觸','Slide the profit line to its last contact'],
    steps:[
      step('曲奇和蛋糕分別最多做兩批和三批。先畫出兩個上限容許的長方形。','Cookies are capped at two batches and cakes at three. Draw the rectangle these caps allow.','0\\le x\\le2,\\quad0\\le y\\le3'),
      step('加入四小時的限制。右上角被截去，斜邊兩端成為新頂點。','Impose four available hours. Cut off the upper corner to form two new vertices.','x+y\\le4'),
      step('沿斜邊看兩種分配。把一批蛋糕換成一批曲奇，利潤多一元。','Compare the ends of the sloping edge. Swapping one cake batch for one cookie batch earns one more.','P(1,3)=9,\\ P(2,2)=10'),
      step('把等利潤線向外推。兩倍工時上限再加曲奇上限，剛好證明十元是上界。','Push the line out. Twice the time bound plus the cookie bound proves that ten is the ceiling.','3x+2y=2(x+y)+x\\le10')
    ],
    draw(t){
      const {base,p}=axes(3.75,3.75,[0,1,2,3],[1,2,3],'蛋糕 · Cakes','曲奇 · Cookies')
      const a=phase(t,0),b=phase(t,1),c=phase(t,2),value=6+3*b+c
      const vertices=[p(0,0),p(2,0),p(2,3-a),p(2-a,3),p(0,3)]
      const left=Math.max(0,(value-7.5)/3),right=value/3
      return base+poly([...vertices,vertices[0]],tone,2.5,pale)
        +fade(a,line(...p(1.25-a,3.75),...p(3.75,1.25-a),tone,2,'5 4'))
        +points(vertices)
        +fade(b,line(...p(left,(value-3*left)/2),...p(right,0),accent,3))
        +fade(b,ring(...p(b+c,3-c),6,accent))
        +cell(317,36,143,'上限 · Caps','2, 3')
        +fade(a,cell(317,119,143,'工時 · Hours','4'))
        +fade(b,cell(317,202,143,'利潤 · Profit',fmt(value),accent))
    }
  },
  '9.3':{
    title:['最快的隊員應跑哪一棒？','Which leg suits the fastest runner?'],
    steps:[
      step('每人只跑一棒。甲兩棒都較快，可是不能同時佔兩個位置。','Each runner runs one leg. A is faster on both but cannot take both places.','A=(10,11),\\ B=(12,16)'),
      step('先把第一棒交給最快的甲。乙要跑第二棒，兩棒共二十六秒。','Give the opening leg to A, the fastest starter. B runs second, for a total of 26 seconds.','10+16=26\\text{ s}'),
      step('把兩人對調。第一棒慢兩秒，第二棒卻快了五秒。','Swap assignments. The first leg loses two seconds but the second saves five.','12+11=23\\text{ s}'),
      step('第一棒只有兩種選法，第二棒跟着確定。兩種都試過，交換後快了三秒。','Two choices for the first leg fix the second. Both plans have been tested. The swap saves three seconds.','26-23=3\\text{ s}')
    ],
    draw(t){
      const a=phase(t,0),b=phase(t,1),c=phase(t,2)
      return label(111,35,'選手 · Runners',ink,16)+label(385,35,'棒次 · Legs',ink,16)
        +sum([79,168],(y,i)=>{
          const color=i?accent:tone,other=247-y
          const dest=lerp(y,other,b)
          return rect(23,y-30,165,60,pale,8)
            +label(106,y+6,i?'B   12 / 16 s':'A   10 / 11 s',ink,17)
            +rect(343,y-30,104,60,pale,8)
            +label(395,y+6,i?'II':'I',ink,20)
            +fade(a,arrow(194,y,194+143*a,lerp(y,dest,a),color,3))
        })
        +fade(a,cell(24,218,133,'AB','26 s'))
        +fade(b,cell(173,218,133,'BA','23 s',tone))
        +fade(c,cell(322,218,133,'節省 · Saved','3 s',accent))
    }
  },
  '9.4':{
    title:['最快的路能送完六箱嗎？','Can the fastest route carry six boxes?'],
    steps:[
      step('箭上兩數分別是分鐘和每天可運的箱數。走上路經甲，下路經乙。','Edge labels give minutes and boxes per day. A is on the upper route and B on the lower.','S\\to A\\to T,\\ S\\to B\\to T'),
      step('只送一箱，經甲只需兩分鐘。經乙則要五分鐘。','One box reaches T in two minutes via A. The trip via B takes five minutes.','1+1=2<2+3=5'),
      step('改問一天能送多少。經甲的路最多兩箱，尚有四箱要另找出路。','Now count boxes per day. A carries at most two, leaving four boxes for the other route.','f_A\\le2,\\quad f_B\\le4'),
      step('甲送兩箱、乙送四箱。兩段出發路的容量全用盡，再沒有額外出口。','Send two via A and four via B. Both outgoing routes at S are full. There is no extra exit.','f_A+f_B\\le2+4=6')
    ],
    draw(t){
      const a=phase(t,0),b=phase(t,1),c=phase(t,2)
      const routes=sum([67,204],(y,i)=>{
        const col=i?accent:tone,dy=y-135
        const point=u=>[50+380*u,135+dy*(1-Math.abs(2*u-1))]
        const edges=arrow(...point(.059),...point(.437),col,2.4)+arrow(...point(.563),...point(.941),col,2.4)
        const labels=label(128,i?211:72,i?'2 / 4':'1 / 2',ink,16)+label(352,i?211:72,i?'3 / 4':'1 / 2',ink,16)
        const tokens=sum(i?[c,c,c,c]:[a,b],(k,j)=>{
          const [x0,y0]=point(k*[.83,.67,.33,.17][j])
          return fade(k*4,rect(x0-6,y0-6,12,12,col,2,'white'))
        })
        return edges+labels+tokens+dot(240,y,20,pale)+label(240,y+6,i?'B':'A')
      })
      return sub(24,32,'分鐘 / 每日箱數 · min / boxes per day')+routes
        +dot(50,135,21,pale)+label(50,141,'S')+dot(430,135,21,pale)+label(430,141,'T')
        +fade(a,rect(39,244,402,44,pale,8)+formula(240,272,t<2?'A   2 min       B   5 min':c===1?'A   2    +    B   4    =    6':'A   2  /  6',ink))
    }
  },
  '9.5':{
    title:['再買一小時，還值得嗎？','Is another oven hour still worthwhile?'],
    steps:[
      step('先做收益較高的兩批曲奇，再做蛋糕。三小時能賺八元。','Make the two higher-paying cookie batches first, then cakes. Three hours earn eight.','V(3)=2(3)+2=8'),
      step('四小時可再做一批蛋糕。把各工時上限下的最佳利潤逐點連起。','At four hours add one cake batch. Connect the best profit at each time budget.','V(4)=10'),
      step('第五小時帶來兩元新收入，扣除一元半租金，仍可多賺半元。','Hour five brings in two more. After a rental charge of 1.5 the net gain is half a unit.','V(5)-V(4)-1.5=0.5'),
      step('第六小時沒有材料再用。收入保持十二元，額外租金令淨收益下降。','No ingredients remain for hour six. Returns stay at twelve while the extra rent reduces net profit.','V(6)-V(5)-1.5=-1.5')
    ],
    draw(t){
      const {base,p,x,y}=axes(6.3,13,[0,2,3,4,5,6],[3,6,8,10,12],'收益 · Return','工時 · h')
      const end=3+t,v=h=>h<=2?3*h:Math.min(12,6+2*(h-2)),a=phase(t,1),b=phase(t,2)
      const corners=[0,2,3,4,5,6].filter(h=>h<=end).map(h=>p(h,v(h)))
      return base+poly([...corners,p(end,v(end))],tone,3)+points(corners)
        +line(x(end),254,x(end),y(v(end)),ink,1.5,'3 4')+ring(...p(end,v(end)),6,accent)
        +cell(317,37,144,'收益 · Return',fmt(v(end)))
        +fade(a,cell(317,120,144,'第 5 h · Net','+0.5',tone))
        +fade(b,cell(317,203,144,'第 6 h · Net','−1.5',accent))
    }
  }
}
