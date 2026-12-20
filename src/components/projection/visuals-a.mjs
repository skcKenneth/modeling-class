import {line,rect,dot,path,txt,arrow,lerp,phase,poly} from './ink.mjs'

// The same t drives geometry and measurement. Discrete records change only
// when a token arrives, a time slot closes or a trial has been selected.
const K='var(--ink)', T='var(--tone)', W='var(--wash)', M='var(--mark)', G='var(--line)'
const step=(zh,en,math)=>({text:[zh,en],math})
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const fade=(a,s)=>a<=0?'':a>=1?s:'<g opacity="'+a+'">'+s+'</g>'
const ramp=(t,...values)=>{
  const i=Math.min(values.length-2,Math.floor(t))
  return lerp(values[i],values[i+1],phase(t,i))
}
const trace=(n,fn)=>Array.from({length:n+1},(_,k)=>fn(k/n))
const f=(v,d=1)=>Number(v.toFixed(d)).toString()
const left=(x,y,s,size=16,color=K,w=550)=>txt(x,y,s,size,color,'start',w)
const right=(x,y,s,size=16,color=K,w=550)=>txt(x,y,s,size,color,'end',w)
const strong=(x,y,s,size=18,c=T)=>txt(x,y,s,size,c,'middle',700)
const tally=(x,y,s,c=T)=>rect(x-28,y-23,56,34,W,7)+strong(x,y,s,19,c)
const rule=y=>line(20,y,460,y,G,1.5)
const clamp=u=>Math.min(1,Math.max(0,u))
const smooth=u=>clamp(u)**2*(3-2*clamp(u))

// At the lunch counter only one serving position is ever in use.
function lunch(t,y,rows) {
  const served=Math.floor(t)
  const wait=12-served
  let s=left(22,y,rows===1?'一行 · Single line':'兩行 · Alternating lines',17)
    +right(458,y,'等候 · Waiting  '+wait,16,T,700)
  const mid=y+55
  s+=rect(400,mid-34,57,68,W,8)+line(391,mid-37,391,mid+37,G,1.5,'4 4')
  s+=path('M411 '+(mid-4)+' h35 q-2 15 -17.5 15 q-15.5 0 -17.5 -15',T,2.5)
    +line(420,mid+15,437,mid+15,T,2.5)
    +times(3,i=>line(419+10*i,mid-18,419+10*i,mid-11,T,2))
  for(let i=0;i<rows;i++) {
    const cy=mid+(rows===1?0:i*37-18.5)
    s+=line(25,cy,374,cy,G,1.5,'3 6')
  }
  for(let i=served;i<12;i++){
    const j=i%rows
    const p=phase(t,i)
    const moved=timesServed(t,j,rows)
    const x=354-(Math.floor(i/rows)-moved)*(rows===1?28:50)
    const cy=mid+(rows===1?0:j*37-18.5)
    const x0=i===served?354:x
    s+=fade(1-smooth(4*p-3),dot(lerp(x0,428,smooth(1.3*p)),lerp(cy,mid,smooth(p)),10,i%2?M:T))
  }
  return s
}
function timesServed(t,j,rows) {
  let n=0
  for(let i=j;i<3;i+=rows)n+=smooth(1.5*(t-i)-.5)
  return n
}

export default {
  '1.1':{
    title:['兩條隊，一個窗口','Two lines, one counter'],
    steps:[
      step('十二人同時到達。兩種排法都只開一個窗口，每分鐘派一份飯。','Twelve students arrive together. Both layouts share the same rate of one meal per minute.','12=6+6'),
      step('第一分鐘，兩種排法各派出一份。分隊後最長一行只剩六人。','After a minute each layout serves one student. The longer of the two lines has six left.','11=5+6'),
      step('第二分鐘輪到另一行。兩行都變短了，等候總數又如何？','Take the next student from the other line. Both lines are shorter. How many still wait?','10=5+5'),
      step('第三分鐘後各有九人等候。要提早吃飯，還須改變供餐速度。','Nine still wait in either layout. Serving everyone sooner requires a faster counter.','12-3=4+5=9')
    ],
    draw(t){
      return lunch(t,35,1)+rule(140)+lunch(t,172,2)
        +strong(240,288,'已取飯 · Served   '+Math.floor(t)+' / 12',16,K)
    }
  },
  '1.2':{
    title:['三條限制，逐項核對','Three constraints, one at a time'],
    steps:[
      step('先拿三包甲。每包有五張卡紙、兩張貼紙，售十二元。','Start with three A packs. Each contains five cards and two stickers and costs 12.','(x,y)=(3,0)'),
      step('加一包乙，多兩張卡紙和五張貼紙。離貼紙下限還有多少？','One B pack adds two cards and five stickers. How far are we from the sticker minimum?','3(2)+5=11<12'),
      step('再加一包乙。兩項物資都足夠，總費用也在六十元以內。','One more B meets both needs. The total is also within the budget of 60.','3(12)+2(10)=56'),
      step('把一包甲換成乙，費用少兩元。卡紙和貼紙仍然足夠嗎？','Swap one A for a B to save two. Check the card and sticker minima again.','(x,y)=(2,3),\\ C=54')
    ],
    draw(t){
      const a=ramp(t,3,3,3,2),b=t
      let s=left(21,37,'甲 · A',17,T)
        +times(3,i=>fade(a-i,rect(86+32*i,18,25,24,T,4)))
        +left(262,37,'乙 · B',17,M)
        +times(3,i=>fade(b-i,rect(333+32*i,18,25,24,M,4)))
      const rows=[['卡紙 · Cards',5*a+2*b,15,22],['貼紙 · Stickers',2*a+5*b,12,22],['費用 · Cost',12*a+10*b,60,66]]
      rows.forEach(([name,val,bound,max],i)=>{
        const y=83+78*i,edge=22+427*bound/max
        const ok=i<2?val>=bound:val<=bound
        s+=left(22,y,name)+right(450,y,Math.round(val)+(i<2?'    /    min  ':'    /    max  ')+bound,17,ok?T:M,700)
          +rect(22,y+12,427,17,W,4)+rect(22,y+12,427*val/max,17,ok?T:M,4)
          +line(edge,y+5,edge,y+36,K,2.5)
      })
      return s
    }
  },
  '1.3':{
    title:['同來十二人，完成時間相同嗎？','Twelve borrowers, same finish time?'],
    steps:[
      step('每分鐘最多借出四本。甲班一開始已到齊，乙班第三分鐘才到。','The desk lends up to four books per minute. Class A arrives at the start, B in minute three.','12\\div4=3'),
      step('第一分鐘甲班借走四本。乙班還未到，空出的名額不能留到下一分鐘。','A borrows four books in minute one. B has not arrived. Unused slots cannot be saved.','12-4=8'),
      step('第二分鐘後，甲班還有四人在等。乙班前兩分鐘都沒有借書。','After minute two, four from A still wait. B has borrowed no books so far.','12-2(4)=4'),
      step('第三分鐘乙班才借到四本，尚餘八人。總容量足夠仍可能來不及。','B borrows four in minute three and eight remain. Total capacity alone cannot ensure a finish.','12-4=8')
    ],
    draw(t){
      let s=left(22,36,'分鐘 · Minute')
      for(let i=0;i<3;i++)s+=strong(181+106*i,36,String(i+1),19,K)
      for(let j=0;j<2;j++){
        const y=62+j*119,still=j?(t<=2?'—':String(12-4*Math.floor(t-2))):String(12-4*Math.floor(t))
        s+=left(23,y+25,j?'乙班 · B':'甲班 · A',18)
        for(let i=0;i<3;i++){
          const x=141+i*106, p=phase(t,i)
          const empty=j&&i<2
          s+=rect(x,y,80,45,W,7)
          if(empty)s+=fade(p,line(x+15,y+34,x+65,y+11,M,2.5))
          else s+=times(4,k=>fade(smooth(4*p-k),rect(x+9+16*k,y+12,12,22,T,2)))
        }
        s+=left(23,y+84,'等候 · Waiting',15)+right(433,y+85,still,18,K,650)
        const leftCount=j?(t<=2?0:12-4*phase(t,2)):12-4*t
        s+=times(12,i=>fade(leftCount-i,dot(171+i*19,y+78,6,j?M:T)))
        if(!j)s+=rule(164)
      }
      return s
    }
  },

  '2.1':{
    title:['把長和闊分開放大','Scale the sides separately'],
    steps:[
      step('一格是一平方厘米。先數出原圖三列、兩行共有幾格。','One square is one square centimetre. Count three columns and two rows.','A=3\\times2=6\\;\\mathrm{cm}^2'),
      step('先把長放大一倍，闊保持不變。每一行都多出三格。','Double the length alone. Each row gains three squares.','A=6\\times2=12\\;\\mathrm{cm}^2'),
      step('再把闊放大一倍。現在可拼出四幅原圖，面積變成四倍。','Double the width as well. The new rectangle fits four originals, quadrupling area.','A=6\\times4=24\\;\\mathrm{cm}^2'),
      step('沿外框走一圈。周界由十增至二十厘米，買飾帶和買顏料的倍數不同。','Trace the outline. The perimeter rises from 10 to 20 cm. Trim and paint scale differently.','P=2(6+4)=20\\;\\mathrm{cm}')
    ],
    draw(t){
      const cols=ramp(t,3,6,6,6),rows=ramp(t,2,2,4,4),u=42
      const x=46,y=242-u*rows,w=u*cols,h=u*rows
      let s=left(30,36,'每格 · Each square   1 cm²',16)
        +rect(x,y,w,h,W,0)+rect(x,158,3*u,2*u,T,0)
      for(let i=1;i<cols;i++)s+=line(x+i*u,y,x+i*u,242,'white',2)
      for(let i=1;i<rows;i++)s+=line(x,242-i*u,x+w,242-i*u,'white',2)
      s+=rect(x,y,w,h,'none',0,T)+txt(x+w/2,271,f(cols)+' cm',16)
        +txt(26,y+h/2+5,f(rows),16)
      const points=[[x,y],[x+w,y],[x+w,242],[x,242],[x,y]]
      let d=2*(w+h)*phase(t,2)
      for(let i=0;i<4;i++){
        const [x1,y1]=points[i],[x2,y2]=points[i+1]
        const len=i%2===0?w:h,p=clamp(d/len)
        if(p>0)s+=line(x1,y1,lerp(x1,x2,p),lerp(y1,y2,p),M,5)
        d-=len
      }
      return s+txt(388,106,'面積 · Area')+strong(388,138,f(cols*rows)+' cm²',22)
        +txt(388,197,'周界 · Perimeter',15)+strong(388,229,f(2*(cols+rows))+' cm',22,M)
    }
  },
  '2.2':{
    title:['收銀機看不見的需求','Demand hidden by the till'],
    steps:[
      step('每次試驗都從八份午餐開始。外框代表可供應的八個位置。','Each trial starts with eight lunches. The outlined cells show all eight available portions.','S=8'),
      step('只有五人購買。售出量等於需求，另有三份剩貨。','Only five people buy lunch. Sales match demand and three portions remain.','\\min(8,5)=5'),
      step('八人購買，剛好售罄。先猜下一次需求再增加，實售會怎樣。','Eight people buy lunch and stock runs out exactly. Predict sales if demand rises again.','\\min(8,8)=8'),
      step('十一人想買，收銀機仍只記下八份。要知道欠供，還須記錄未買到的人。','Eleven want lunch but the till still shows eight. Record unmet requests to measure the shortage.','11-\\min(8,11)=3')
    ],
    draw(t){
      const d=ramp(t,0,5,8,11),n=Math.round(d)
      let s=left(23,38,'需求 · Demand',18)+right(455,38,String(n),20,K,700)
      for(let i=0;i<11;i++){
        const x=44+i*39
        const p=smooth(d-i)
        s+=fade(p,dot(x,74,9,i<8?T:M)+rect(x-13,87,26,18,i<8?T:M,8))
        if(i<8)s+=rect(x-15,128,30,33,W,5,T)+fade(p,rect(x-12,131,24,27,T,3))
        else s+=fade(p,line(x-9,136,x+9,154,M,3)+line(x-9,154,x+9,136,M,3))
      }
      s+=line(336,58,336,179,G,2,'4 4')+line(29,178,332,178,T,2)
        +txt(180,200,'備貨 · Stock  8',16)+rule(215)
      return s+['實售 · Sold','剩貨 · Left','欠供 · Unmet'].map((v,i)=>
        txt(82+158*i,245,v,16)+strong(82+158*i,281,String([Math.min(n,8),Math.max(8-n,0),Math.max(n-8,0)][i]),24,i===2?M:T)
      ).join('')
    }
  },
  '2.3':{
    title:['相同總量，兩條時間線','Same total, different timelines'],
    steps:[
      step('兩組各有九人，每分鐘先到達再服務。每格最多服務三人。','Nine people in each trial. Arrivals precede service. Each minute can serve at most three.','q_0=0,\\ c=3'),
      step('第一分鐘，甲只來一人，乙來三人。兩隊都清空，甲卻有兩個名額空置。','A receives one and B three in minute one. Both queues clear, leaving two unused places for A.','q_1^{A}=\\max(0,1-3)=0'),
      step('第二分鐘，甲再來兩人。前兩分鐘共空置三個名額，不能存到下一輪。','Two more arrive in A. Three service places have gone unused so far and cannot be carried over.','(3-1)+(3-2)=3'),
      step('最後甲一次來六人，三人要等。乙每分鐘來三人，完全清空。','Six arrive together in A at the end. Three wait. B clears with three arrivals each minute.','q_3^A=3,\\quad q_3^B=0')
    ],
    draw(t){
      let s=left(22,36,'分鐘 · Minute',15)
      for(let i=0;i<3;i++)s+=strong(173+109*i,36,String(i+1),18,K)
      const arrivals=[[1,2,6],[3,3,3]]
      arrivals.forEach((arr,j)=>{
        const base=136+110*j
        s+=left(22,base-32,j?'乙 · B':'甲 · A',18)+line(120,base,450,base,G,1.5)
        for(let i=0;i<3;i++){
          const p=phase(t,i),x=173+109*i
          for(let k=0;k<3;k++)s+=rect(x-30,base-14*(k+1),60,11,W,2,G)
          for(let k=0;k<arr[i];k++) {
            const a=smooth(p*arr[i]-k)
            s+=fade(a,rect(x-30,base-14*(k+1)-8*(1-a),60,11,k<3?T:M,2))
          }
          s+=fade(p,txt(x,base+19,'+'+arr[i],15))
        }
      })
      return s+rect(31,280,15,10,T,2)+left(54,291,'已服務 · Served',15)
        +rect(244,280,15,10,M,2)+left(267,291,'仍等候 · Waiting',15)
    }
  },

  '3.1':{
    title:['零秒和空白分別代表甚麼？','Zero seconds or missing?'],
    steps:[
      step('四張計時卡有三筆數值。先指出哪一筆確實是零，哪一筆沒有記錄。','Three of four cards contain a number. Which is a measured zero and which has no reading?','0\\;\\mathrm{s}\\ne\\text{missing}'),
      step('把一分鐘換成六十秒，三筆已知時間才可以直接相加。','Convert one minute to sixty seconds before adding the three known waits.','0+60+120=180\\;\\mathrm{s}'),
      step('只計有記錄的三人，用三作分母。移動平均線，看看它穿過哪張卡。','Use three as the denominator for recorded waits. Which card does the mean line cross?','180/3=60\\;\\mathrm{s}'),
      step('若漏記的一人等了零至一百八十秒，四人平均便落在陰影範圍內。','If the missing wait is between 0 and 180 seconds, the mean for all four lies in the shaded band.','45\\le (180+x)/4\\le90')
    ],
    draw(t){
      const v=phase(t,0),m=phase(t,1),r=phase(t,2),X=s=>162+s*1.54
      let s=left(24,35,'W1',18,K,700)+right(453,35,'秒 · Seconds',16,T)
      const y=[69,112,155,198]
      y.forEach((cy,i)=>{
        const x=X([0,60,0,120][i])
        s+=left(25,cy+6,['0 s',v<.5?'1 min':'60 s','?', '120 s'][i],17,i===2?M:K,650)
          +line(97,cy,445,cy,G,1,'3 4')
        if(i===2)s+=fade(1-r,txt(205,cy+5,'漏記 · Missing',15,M))
          +fade(r,line(X(0),cy,X(180*r),cy,M,4,'6 4')+dot(X(180*r),cy,5,M))
        else s+=fade(i===1?v:1,line(X(0),cy,x,cy,T,4)+dot(x,cy,7,T))
      })
      s+=fade(m,line(X(60),52,X(60),52+160*m,K,2,'4 4'))
        +line(X(0),224,X(180),224,K,1.5)
        +times(4,i=>txt(X(60*i),246,String(60*i),14))
      const a=X(60-15*r),b=X(60+30*r)
      s+=fade(m,left(23,284,r>.5?'四人 · All four':'三人 · Known',15)
        +rect(a,267,b-a,22,W,3)+line(a,278,b,278,M,4)+dot(a,278,4,M)+dot(b,278,4,M)
        +left(b+14,284,r>.5?'45–90 s':'60 s',16,K,700))
      return s
    }
  },
  '3.2':{
    title:['同一價格，兩種基準','One price, two baselines'],
    steps:[
      step('依時間先後排出去年同月、上月和本月三個價格。','Place the prices in order for a year ago, last month and this month.','20,\\quad24,\\quad22'),
      step('從去年同月的二十元出發，本月增加兩元。以二十作分母。','Relative to 20 a year ago, this month costs two more. Divide by 20.','(22-20)/20=10\\%'),
      step('從上月的二十四元出發，本月減少兩元。以二十四作分母。','Relative to 24 last month, this month costs two less. Divide by 24.','(22-24)/24\\approx-8.33\\%'),
      step('兩次都用本月的二十二元作終點。報告百分比時，須寫清楚比較期。','Both comparisons end at 22. Name the reference period whenever reporting a percentage.','20(1.1)=24(11/12)=22')
    ],
    draw(t){
      let s=''
      const xs=[86,240,395],ys=[165,69,117]
      for(let i=0;i<3;i++){
        s+=line(xs[i],ys[i],xs[i],194,G,2,'4 5')
          +dot(xs[i],ys[i],7,[T,M,K][i])
          +strong(xs[i],ys[i]-14,['20','24','22'][i],20,[T,M,K][i])
          +txt(xs[i],214,['去年同月','上月','本月'][i],15)
          +txt(xs[i],235,['A year ago','Last month','This month'][i],15)
      }
      s+=line(31,194,447,194,G,2)
      const a=phase(t,0),b=phase(t,1),r=phase(t,2)
      s+=fade(a,line(86,165,86+309*a,165,T,2,'5 4')+arrow(395,165,395,165-39*a,T,2.5))
        +fade(b,line(240,69,240+181*b,69,M,2,'5 4')+arrow(421,69,421,69+48*b,M,2.5))
        +fade(r,line(55,117,448,117,K,1.7,'4 4'))
      s+=fade(a,rect(25,252,201,37,W,5)+strong(125,277,'20 → 22    +10%',17))
        +fade(b,rect(250,252,204,37,W,5)+strong(352,277,'24 → 22   −8.33%',17,M))
      return s
    }
  },
  '3.3':{
    title:['把誤差逐日拆開','Unpack the errors by day'],
    steps:[
      step('每天預測借出十本。把四天的觀察點標在同一條預測線旁。','Ten loans are predicted each day. Plot the four observations against that line.','y=(8,12,9,11)'),
      step('箭嘴由預測指向觀察。向上代表預測偏低，向下代表偏高。','Arrows point from forecast to observation. Up means an underestimate, down an overestimate.','e=y-10=(-2,2,-1,1)'),
      step('正誤差共三本，負誤差合計負三本。平均剛好為零。','Positive errors sum to three books and negative errors to minus three. Their mean is zero.','\\bar e=(-3+3)/4=0'),
      step('把箭嘴長度相加再平均。方向消失了，每天的偏差仍保留下來。','Average the arrow lengths. The direction disappears, but each day’s miss still counts.','\\mathrm{MAE}=(2+2+1+1)/4=1.5')
    ],
    draw(t){
      const p=phase(t,0),q=phase(t,1),r=phase(t,2)
      let s=left(24,34,r>.5?'偏差大小 · Magnitude':p<.5?'借書量 · Books':'殘差 · Residuals',16)
        +right(452,34,r>.5?'|e|': 'ŷ = 10',18,T,700)
        +line(55,142,445,142,K,1.8,'5 4')
        +txt(32,148,r>.5?'0':'10',15)
      const e=[-2,2,-1,1]
      for(let i=0;i<4;i++){
        const x=105+98*i,a=e[i],c=a>0?T:M,delta=-32*lerp(a,Math.abs(a),r)
        if(p>0&&Math.abs(delta)>11)s+=fade(p,arrow(x,142,x,142+p*(delta-Math.sign(delta)*8),c,3))
        s+=dot(x,142+delta,6,c)
          +txt(x,142+delta+(delta<0?-13:23),p<.5?String(10+a):r>.5?String(Math.abs(a)):(a>0?'+':'')+a,16,c,'middle',700)
          +txt(x,252,'D'+(i+1),15)
      }
      return s+fade(q,rule(265)+strong(240,287,r>.5?'(2 + 2 + 1 + 1) ÷ 4 = 1.5':'(−3 + 3) ÷ 4 = 0',17,K))
    }
  },

  '4.1':{
    title:['補水先後會改變漏水量嗎？','Does the refill order affect leakage?'],
    steps:[
      step('兩缸各有四十升。每天漏一成，另補五升。觀察漏水時缸內有多少水。','Each tank starts with 40 litres. It loses 10% and gains 5 litres daily. Watch the level at each leak.','A_0=B_0=40'),
      step('甲先漏去四升。乙先補五升，稍後便會按四十五升計算漏水量。','A first loses four litres. B adds five, so its leak will be calculated on 45 litres.','0.9(40)=36,\\ 40+5=45'),
      step('甲補水後有四十一升。乙補入的水也漏去一成，所以少了半升。','A refills to 41 litres. B also loses a tenth of the refill, leaving it half a litre below A.','36+5-0.9(45)=0.5'),
      step('沿用各自的次序再做一天。昨日差額留下九成，今天又相差半升。','Repeat each order for another day. Nine tenths of the old gap remain, plus another half litre.','0.9(0.5)+0.5=0.95')
    ],
    draw(t){
      const k=t<=2?t:2+(t-2)*2
      const a=ramp(k,40,36,41,36.9,41.9),b=ramp(k,40,45,40.5,45.5,40.95)
      let s=''
      for(let i=0;i<2;i++){
        const x=65+i*214,v=i?b:a,c=i?M:T,top=222-v*3.4
        s+=strong(x+68,34,i?'乙 · B':'甲 · A',18,c)
          +txt(x+68,59,i?'先補 · Refill first':'先漏 · Leak first',15)
          +rect(x,top,136,222-top,W,0)
          +line(x,top,x+136,top,c,3.5)
          +poly([[x,70],[x,222],[x+136,222],[x+136,70]],K,2.4)
          +times(5,j=>line(x,222-34*j,x+11,222-34*j,K,1.7))
          +line(x+12,86,x+136,86,K,1.2,'3 5')
          +strong(x+68,161,f(v,2)+' L',22,K)
      }
      return s+txt(240,91,'40 L',15)
        +fade(phase(t,1),rect(44,243,392,44,W,7)+strong(240,271,'A − B  =  '+f(a-b,2)+' L',18,K))
    }
  },
  '4.2':{
    title:['兩個水位一起靠近平衡','Two levels approach equilibrium'],
    steps:[
      step('甲缸十升，乙缸七十升。各漏去兩成再補八升，哪個水位會保持不變？','Start at 10 and 70 litres. Lose 20%, then add 8 litres. Which level would stay unchanged?','0.2L=8\\Rightarrow L=40'),
      step('一天後，兩缸與四十升的距離都由三十降至二十四升。','After one day the distance from 40 drops from 30 to 24 litres in both tanks.','(10,70)\\mapsto(16,64)'),
      step('第二天各自再縮短兩成。用水位減去四十，就得到有方向的偏差。','On day two both gaps shrink by another fifth. Subtract 40 to track signed deviations.','x_{n+1}-40=0.8(x_n-40)'),
      step('十天後兩缸仍有差距。每一步都乘零點八，所以只會逐漸靠近。','The levels still differ after ten days. Repeated multiplication by 0.8 keeps narrowing the gap.','60(0.8)^{10}\\approx6.44')
    ],
    draw(t){
      const day=ramp(t,0,1,2,10),X=d=>57+30*d,Y=v=>245-v*2.63
      let s=left(24,33,'水量 · Litres',16)+right(455,33,'日 · Day   '+Math.floor(day),16,K)
        +line(57,49,57,245,K,1.6)+line(57,245,357,245,K,1.6)
      for(const v of [0,10,40,70])s+=right(46,Y(v)+5,String(v),14)
      for(const v of [0,1,2,4,6,8,10])s+=txt(X(v),265,String(v),14)
      s+=line(57,Y(40),357,Y(40),K,1.5,'5 5')
      for(let i=0;i<2;i++){
        const level=d=>40+(i?30:-30)*.8**d,c=i?M:T
        const whole=Math.floor(day),points=[]
        for(let j=0;j<=whole;j++)points.push([X(j),Y(level(j))])
        const curr=lerp(level(whole),level(whole+1),day-whole)
        s+=poly([...points,[X(day),Y(curr)]],c,3)
          +points.map(([x,y])=>dot(x,y,4,c)).join('')+dot(X(day),Y(curr),6,c)
          +right(453,i?87:214,f(level(whole),2)+' L',17,c,700)
      }
      return s+txt(240,288,'天數 · Days',15)
    }
  },
  '4.3':{
    title:['先分流，再同步更新','Split first, then update together'],
    steps:[
      step('甲站三十輛，乙站六十輛。每一點代表六輛車，先標記出發站。','A starts with 30 bicycles and B with 60. Each dot represents six bikes in the origin colour.','30+60=90'),
      step('甲站兩成外借到乙站，乙站四成轉到甲站。先把轉站的車移出原站。','A sends 20% to B. B sends 40% to A. Separate both outgoing flows using the initial counts.','0.2(30)=6,\\ 0.4(60)=24'),
      step('兩批車同時出發。留在原站的車，甲站有二十四輛，乙站有三十六輛。','Both streams move at once. A keeps 24 bicycles at home while B keeps 36.','30-6=24,\\ 60-24=36'),
      step('各站把留下和到達的車相加。再核對有沒有重複計算同一輛車。','At each station add the stayers and arrivals. Check that no bicycle was counted twice.','(24+24)+(36+6)=90')
    ],
    draw(t){
      let s=left(24,35,'單車 · Bikes',16)+right(454,35,'● = 6',17,K,700)
      for(let i=0;i<2;i++){
        const x=i?329:22,c=i?M:T
        s+=rect(x,57,129,184,W,10)
          +strong(x+64,85,i?'乙 · B':'甲 · A',18,c)
      }
      s+=fade(phase(t,0),arrow(163,113,317,113,T,2.4)+strong(240,97,'6',17,T)
        +arrow(317,208,163,208,M,2.4)+strong(240,233,'24',17,M))
      const pos=(i,b)=>{
        if(!b)return [48+(i%4)*26,120+Math.floor(i/4)*39]
        if(i<6)return [380+(i%3)*26,117+Math.floor(i/3)*38]
        return [[350,117],[350,155],[350,195],[376,195]][i-6]
      }
      for(let b=0;b<2;b++){
        const stay=b?6:4,all=b?10:5
        for(let i=0;i<all;i++){
          const [x0,y0]=pos(i,b),c=b?M:T
          if(i<stay){s+=dot(x0,y0,9,c);continue}
          const j=i-stay
          const [x1,y1]=pos(j+(b?4:6),!b)
          const ax=b?233+j*24:179,ay=b?184:136,bx=b?169+j*24:301
          s+=dot(ramp(t,x0,ax,bx,x1),ramp(t,y0,ay,ay,y1),9,c)
        }
      }
      const totals=t===3?[48,42]:t<1?[30,60]:[24,36]
      return s+strong(86,276,String(totals[0]),24,T)+strong(393,276,String(totals[1]),24,M)
        +txt(240,276,t<1?'起點 · Start':t<3?'留站 · Stayers':'翌日 · Next day',15)
    }
  },
  '4.4':{
    title:['把收據拆成兩種單價','Recover the sales mix'],
    steps:[
      step('三十件商品，單價三元或五元。先把全部塗成三元那一款。','Thirty items sell for three or five each. Start by colouring them all as three-unit items.','30(3)=90'),
      step('把一件轉成五元款，件數不變，收入增加兩元。','Switch one item to the higher price. The count stays fixed and revenue rises by two.','29(3)+5=92'),
      step('實收一百一十四元，比全售三元多二十四元。計算要轉多少件。','The receipt shows 114, which is 24 more than the starting total. How many items must switch?','(114-90)/(5-3)=12'),
      step('用件數和收入分別驗算。若單價相同，每次交換會增加多少收入？','Check both quantity and revenue. How much would a swap add if the two prices were equal?','18(3)+12(5)=114')
    ],
    draw(t){
      const n=ramp(t,0,1,12,12),r=phase(t,2),b=Math.round(n)
      let s=left(24,35,'件數 · Items   30',16)+right(456,35,'收據 · Receipt   114',16)
      for(let i=0;i<30;i++){
        const p=smooth(n-i),cost=i<b?5:3
        const col=Math.floor(i/3)
        const x=46+col*43,yy=78+(i%3)*45
        const target=cost===5?46+col*37:252+(col-4)*37
        const cx=lerp(x,target,r),half=lerp(17,15,r)
        s+=rect(cx-half,yy-16,2*half,32,W,5,T)
          +fade(p,rect(cx-half,yy-16,2*half,32,'white',5,M))
          +strong(cx,yy+6,String(cost),16,cost===5?M:K)
      }
      return s+fade(r,line(210,61,210,213,G,2,'4 4'))
        +strong(110,211,b+' × 5',18,M)+strong(348,211,(30-b)+' × 3',18,T)
        +rule(230)+strong(240,271,'收入 · Revenue    '+(90+2*b),21,K)
    }
  },

  '5.1':{
    title:['禮盒的面和體積','Gift box surface and volume'],
    steps:[
      step('邊長五厘米的立方盒，先用一個小盒作容量單位。','Start with a cube of side 5 cm. Use that small box as one unit of capacity.','5^3=125\\;\\mathrm{cm}^3'),
      step('邊長變成十厘米。想像沿每個方向都可以排兩個原來的小盒。','Double the side to 10 cm. Imagine placing two of the original boxes along each direction.','k=10/5=2'),
      step('每一面都分成四塊原大的正方形。六個面所需紙張也變成四倍。','Each face holds four original squares. The paper required for all six faces quadruples.','6(10)^2=4(150)=600'),
      step('一層放四盒，疊兩層才填滿。忽略摺邊時，紙張倍數只有容量倍數的一半。','Two layers of four boxes fill the cube. Ignoring folds, paper scales by four and volume by eight.','2^3=8,\\quad V=1000\\;\\mathrm{cm}^3')
    ],
    draw(t){
      const k=1+phase(t,0),u=61*k,gap=29*phase(t,2)
      const X=(a,b)=>46+a*u+b*u*.52,Y=(b,c)=>256-b*u*.4-c*u
      const P=(a,b,c,g=0)=>[X(a,b),Y(b,c)-g]
      let s=''
      const face=(points,fill)=>poly([...points,points[0]],T,2,fill)
      for(let j=0;j<(t>2?2:1);j++){
        const bottom=t>2?j*.5:0,top=t>2?bottom+.5:1
        const p=(a,b,c)=>P(a,b,c,j*gap)
        s+=face([p(0,0,bottom),p(1,0,bottom),p(1,0,top),p(0,0,top)],W)
          +fade(.75,face([p(1,0,bottom),p(1,1,bottom),p(1,1,top),p(1,0,top)],T))
          +face([p(0,0,top),p(1,0,top),p(1,1,top),p(0,1,top)],'white')
        const grid=phase(t,1)
        if(grid>0){
          s+=line(...p(.5,0,bottom),...p(.5,0,bottom+(top-bottom)*grid),T,1.8)
            +line(...p(1,.5,bottom),...p(1,.5,bottom+(top-bottom)*grid),'white',2)
            +line(...p(0,.5,top),...p(grid,.5,top),T,1.8)
            +line(...p(.5,0,top),...p(.5,grid,top),T,1.8)
          if(t<=2)s+=line(...p(0,0,.5),...p(grid,0,.5),T,1.8)
            +line(...p(1,0,.5),...p(1,grid,.5),'white',2)
        }
      }
      return s+txt(46+u/2,283,f(5*k)+' cm',16)+txt(365,78,'用紙 · Paper',16)
        +strong(365,108,f(150*k*k,0)+' cm²',21)
        +txt(365,183,'容量 · Volume',16)
        +strong(365,214,f(125*k**3,0)+' cm³',21,M)
    }
  },
  '5.2':{
    title:['讓割線靠近切線','From secant to tangent'],
    steps:[
      step('在拋物線上由橫座標二走到三。斜率是縱向差除以橫向差。','Move from 2 to 3 along the parabola. Divide the vertical difference by the horizontal one.','h=1,\\quad (9-4)/1=5'),
      step('由右側靠近，橫向差只剩零點一。先展開平方，約去非零的步長。','Approach from the right with a step of 0.1. Expand the square and cancel the nonzero step.','\\frac{(2+h)^2-4}{h}=4+h'),
      step('換到左側，兩個差值都變負。斜率從四的另一邊靠近。','Try the left side. Both differences become negative. The slope approaches four from below.','h=-0.1,\\quad 4+h=3.9'),
      step('點重合時不能再直接相除。用兩側斜率的共同極限畫切線。','At coincidence the quotient is undefined. Draw the tangent using the common two-sided limit.','\\lim_{h\\to0}(4+h)=4')
    ],
    draw(t){
      const h=ramp(t,1,.1,-.1,0),X=x=>58+101*x,Y=y=>241-y*18.5
      const a=2+h,m=4+h,c=t===3?T:M
      const x0=2-4/m,x1=2+6.8/m
      let s=arrow(58,241,430,241,K,1.8)+arrow(58,241,58,34,K,1.8)
        +txt(443,247,'x',17)+txt(36,41,'y',17)
        +left(79,49,'y = x²',19,T,700)
      for(const x of [1,2,3])s+=txt(X(x),263,String(x),15)
      for(const y of [4,9])s+=right(48,Y(y)+5,String(y),15)
      s+=line(X(2),Y(4),X(2),Y(0),G,1.8,'5 4')+line(X(0),Y(4),X(2),Y(4),G,1.8,'5 4')
        +poly(trace(75,k=>[X(3.38*k),Y((3.38*k)**2)]),T,3.4)
        +line(X(x0),Y(0),X(x1),Y(10.8),c,2.6,'7 5')
        +poly([[X(2),Y(4)],[X(a),Y(4)],[X(a),Y(a*a)]],K,1.6)
        +dot(X(2),Y(4),6,K)
      if(Math.abs(h)>1e-8)s+=dot(X(a),Y(a*a),6,M)
      const limiting=Math.abs(h)<1e-8
      return s+left(64,288,'h = '+f(h,3),16,K)
        +right(437,288,(limiting?'極限 · Limit   ':'斜率 · Slope   ')+f(m,3),17,c,700)
    }
  },
  '5.3':{
    title:['改變最低訂量','Move the order minimum'],
    steps:[
      step('每次訂十千克。把每年運費和儲存費相加，畫出不同訂量的總費用。','Start at 10 kg per order. Add annual delivery and storage costs to plot each order size.','C(10)=800/10+2(10)=100'),
      step('移到二十千克，兩項費用剛好相等。再增加訂量會怎樣？','At 20 kg the two cost terms coincide. What happens if we order even more?','C(20)=40+40=80'),
      step('把最低訂量改成三十千克。即使二十千克費用最低，也不能再選。','Raise the minimum to 30 kg. The lowest point at 20 kg is no longer available.','30\\le Q\\le60'),
      step('新範圍內費用隨訂量增加。選左端三十千克，反查此處的導數符號。','Cost increases throughout the new interval. Choose 30 kg and check the derivative sign there.','C(30)=260/3\\approx86.67')
    ],
    draw(t){
      const X=q=>58+(q-10)*7.42,C=q=>800/q+2*q,Y=c=>231-(c-70)*2.8
      const min=10+20*phase(t,1),q=ramp(t,10,20,20,30)
      const rejected=q<min
      let s=left(26,35,'年費 · Annual cost',16)+right(452,35,'Q ≥ '+f(min)+' kg',16,T,650)
        +rect(X(min),50,X(60)-X(min),181,W,0)
      for(const cost of [80,100,120]){
        s+=line(58,Y(cost),429,Y(cost),G,1.5,'4 5')+right(48,Y(cost)+5,String(cost),14)
      }
      s+=line(58,231,58,50,K,1.8)+line(58,231,429,231,K,1.8)
      for(let x=10;x<=60;x+=10)s+=txt(X(x),252,String(x),15)
      s+=poly(trace(100,u=>[X(10+50*u),Y(C(10+50*u))]),M,2.2,'none','4 4')
        +poly(trace(100,u=>[X(min+(60-min)*u),Y(C(min+(60-min)*u))]),T,3.3)
        +line(X(min),50,X(min),231,T,1.9)
        +dot(X(q),Y(C(q)),7,rejected?M:K)
      if(rejected)s+=line(X(q)-10,Y(C(q))-10,X(q)+10,Y(C(q))+10,K,2.4)
        +line(X(q)-10,Y(C(q))+10,X(q)+10,Y(C(q))-10,K,2.4)
      return s+strong(240,285,'Q = '+f(q)+' kg       C = '+f(C(q),2),18,K)
    }
  },

  '5.4':{
    title:['沿成本地圖走一步','One step across a cost map'],
    steps:[
      step('兩台都設為一。每格表示一組速度的成本，先定位左下角。','Set both workstations to one. Each cell gives the cost for one pair of speeds. Start at lower left.','f(1,1)=1+1+2=4'),
      step('只把甲由一加到二，乙保持一。沿同一行讀出增加的成本。','Raise A from one to two while B stays at one. Read the cost change along the bottom row.','f(2,1)-f(1,1)=8-4=4'),
      step('把甲調回一，乙改為三。在頂行重做同一個比較。','Reset A to one and set B to three. Prepare to repeat the comparison on the top row.','f(1,3)=1+3+18=22'),
      step('這次多花六。橫移一格會使交叉項增加乙的設定值，所以兩行增幅不同。','The increase is now six. A one-step move adds B’s setting to the cross term, so the rows differ.','f(2,y)-f(1,y)=3+y')
    ],
    draw(t){
      const X=x=>83+80*(x-1),Y=y=>213-71*(y-1)
      let s=txt(28,35,'y',18,T)+txt(291,273,'x',18,T)
      for(let i=1;i<=3;i++){
        s+=txt(X(i),273,String(i),16)+txt(28,Y(i)+6,String(i),16)
        for(let j=1;j<=3;j++){
          const v=i*i+i*j+2*j*j,x=X(i),y=Y(j)
          s+=rect(x-36,y-31,72,62,W,5)
            +rect(x-27,y+17,54*v/36,4,T,2)
            +strong(x,y+5,String(v),19,K)
        }
      }
      const x=ramp(t,1,2,1,2),y=ramp(t,1,1,3,3)
      s+=rect(X(x)-38,Y(y)-33,76,66,'none',8,M)
        +line(X(x)-27,Y(y)-29,X(x)+27,Y(y)-29,M,4)
      s+=txt(376,57,'成本 · Cost',16)
        +strong(376,87,'x² + xy + 2y²',18,K)
      for(let i=0;i<2;i++){
        const p=phase(t,i*2),base=i?199:130
        s+=left(312,base,'y = '+(1+2*i),16)
          +fade(p,right(448,base,'+'+(4+2*i),18,M,700))
          +rect(312,base+14,136,12,W,3)+rect(312,base+14,136*p*(4+2*i)/6,12,M,3)
      }
      return s
    }
  },
  '5.5':{
    title:['同一容量，改變罐形','Reshape a can at fixed volume'],
    steps:[
      step('密封罐的半徑可由二至五厘米。固定容量後，選定半徑就決定了高度。','The sealed can has radius 2 to 5 cm. With volume fixed, choosing the radius sets its height.','\\pi r^2 h=54\\pi,\\ h=54/r^2'),
      step('半徑增至三，罐變矮。用兩塊圓面加側面，計算總面積。','At radius three the can is shorter. Add both circular ends and the curved surface.','S/\\pi=2r^2+108/r'),
      step('移到另一端半徑五。兩個圓面變大，總面積反而增加。','Move to the other endpoint, radius five. The two ends grow and total area rises.','S(5)/\\pi=50+21.6=71.6'),
      step('回到半徑三。導數在這裏由負轉正，比較兩端也確認用料最少。','Return to radius three. The derivative changes from negative to positive. Compare both endpoints too.','4r-108/r^2=0\\Rightarrow r=3')
    ],
    draw(t){
      const r=ramp(t,2,3,5,3),h=54/r**2,S=x=>2*x*x+108/x
      const w=13*r,base=226,top=base-h*13,d=.24*w,cx=103
      const ellipse=y=>'M'+(cx-w)+' '+y+' a'+w+' '+d+' 0 1 0 '+2*w+' 0 a'+w+' '+d+' 0 1 0 '+(-2*w)+' 0'
      let s=path('M'+(cx-w)+' '+top+' V'+base+' a'+w+' '+d+' 0 0 0 '+2*w+' 0 V'+top,T,2,W)
        +path(ellipse(top),T,2,'white')
        +line(cx,top,cx+w,top,M,2.6)+dot(cx,top,3,K)
        +line(cx+w+11,top,cx+w+11,base,M,1.6)
        +left(cx+w+17,(top+base)/2+5,'h',16,M)
        +txt(cx+w*.5,top-d-7,'r',16,M)
        +txt(cx,275,'h = '+f(h,2)+' cm',16)
      const X=x=>253+61*(x-2),Y=y=>226-(y-50)*7
      s+=left(227,42,'面積 · Area   S / π',16)
        +line(X(2),56,X(2),226,K,1.6)+line(X(2),226,449,226,K,1.6)
      for(const v of [54,62,70])s+=right(241,Y(v)+5,String(v),14)+line(X(2),Y(v),X(5),Y(v),G,1.3,'4 4')
      for(const v of [2,3,4,5])s+=txt(X(v),246,String(v),15)
      return s+poly(trace(70,u=>[X(2+3*u),Y(S(2+3*u))]),T,3)
        +(t>2?line(X(3)-51*phase(t,2),Y(54),X(3)+51*phase(t,2),Y(54),M,2.6):'')
        +line(X(r),226,X(r),Y(S(r)),M,1.8,'5 4')+dot(X(r),Y(S(r)),7,M)
        +txt(341,275,'r = '+f(r,2)+' cm',16)
    }
  }
}
