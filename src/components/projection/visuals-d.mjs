import {line,rect,dot,path,txt,arrow,lerp,phase,poly} from './ink.mjs'

const ink='var(--ink)',tone='var(--tone)',mark='var(--mark)',wash='var(--wash)',rule='var(--line)'
const step=(zh,en,math)=>({text:[zh,en],math})
const fade=(opacity,content)=>'<g opacity="'+phase(opacity)+'">'+content+'</g>'
const drawMany=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('')
const strong=(x,y,s,color=ink,size=19,anchor='middle')=>txt(x,y,s,size,color,anchor,700)
const f=(x,n=2)=>String(Number(x.toFixed(n))).replace('-','−')
const signed=(x,n=2)=>(x>0?'+':'')+f(x,n)
const square=(x,y,c,r=6)=>rect(x-r,y-r,2*r,2*r,c,1)
function rangeBar(a,b,y,c){
  return line(a,y,b,y,c,3)+line(a,y-6,a,y+6,c,2)+line(b,y-6,b,y+6,c,2)
}
function fish(x,y,c){
  return '<g transform="translate('+x+' '+y+')">'+
    path('M-9 0 Q1 -12 14 0 Q1 12 -9 0 L-15 5 L-15 -5 Z',c,1,c)+dot(7,-1,1.7,'white')+'</g>'
}

export default {
  '12.1':{
    title:['漁獲相同，魚量相同嗎？','Does equal catch mean equal stock?'],
    steps:[
      step('模擬一季出海 16 船日，魚量乘捕獲比例和船日，得到漁獲。','Simulate 16 boat-days. Multiply stock by the daily catch fraction and effort.','C=qEN'),
      step('存量加倍，每船日捕獲比例減半，漁獲有變嗎？','Double the stock and halve the fraction caught per boat-day. Does catch change?','300(0.005)(16)=24'),
      step('再試 450 噸。比例降至原來三分之一，漁獲仍相同。','Try 450 tonnes. One third of the original catch fraction gives the same catch.','450(0.01/3)(16)=24'),
      step('四組假設都吻合。要分辨魚量，還要查船具或獨立調查。','Four assumptions fit. Check gear records or an independent survey to distinguish stock levels.','C/E=1.5')
    ],
    draw(t){
      const k=1+t,stock=150*k,eff=16
      let s=strong(24,36,'存量 · Stock N',ink,17,'start')+strong(451,36,f(stock,0)+' t',tone,22,'end')
      s+=rect(22,56,436,134,wash,12)
      for(let i=0;i<24;i++){
        const y=79+29*Math.floor(i/6),x=58+71*(i%6)+6*Math.sin(t*2+i*.9)
        s+=fade(k*6-i,fish(x,y,tone))
      }
      s+=txt(98,223,'比例 · Fraction',15)+txt(242,223,'船日 · Effort',15)+txt(383,223,'漁獲 · Catch',15)
      s+=strong(98,265,(t===2?'⅓':f(1/k,3))+'%',tone,22)+strong(176,265,'×')+strong(242,265,eff)+
        txt(304,263,'× N =',16,ink)+strong(383,265,'24 t',mark,24)
      return s
    }
  },
  '12.2':{
    title:['把最後兩年留作核對','Hold out the last two years'],
    steps:[
      step('原表一格寫「43 825」。核對市場和年份後按一筆噸數錄入。','The source cell reads “43 825”. Confirm the market and year, then enter one value in tonnes.','43\\,825\\ \\mathrm{t}'),
      step('依年份整理。以 2020 年市場吞吐量固定預測往後兩年。','Sort by year. Fix both forecasts at the 2020 market throughput.','\\hat y_{21}=\\hat y_{22}=39520'),
      step('揭開 2021 年，實測比固定基準高 330 噸。','Reveal 2021. Throughput is 330 tonnes above the fixed baseline.','39850-39520=330'),
      step('2022 年低 3848 噸。兩次取絕對值再平均。','In 2022 it is 3848 tonnes below. Average the two absolute errors.','(330+3848)/2=2089')
    ],
    draw(t){
      const vals=[43825,42710,39520,39850,35672],x=i=>68+89*i,y=a=>232-(a-35000)*.018
      let s=txt(24,33,'市場 · Market (t)',16,ink,'start')+
        fade(t, line(265,27,297,27,mark,3,'6 5')+txt(308,33,'基準 · Baseline',15,ink,'start'))
      s+=rect(287,50,173,196,wash,7)
      for(let i=0;i<5;i++){
        s+=line(x(i),58,x(i),245,rule,1)+txt(x(i),276,2018+i,16)
      }
      s+=line(40,245,455,245,ink,1.5)
      const base=y(vals[2])
      if(t>2/3)s+=line(x(2),base,x(2)+178*phase(3*t,2),base,mark,2.5,'6 5')
      const progress=2*phase(1.5*t)+phase(t,1)+phase(t,2)
      vals.forEach((v,i)=>{
        const a=phase(progress-i+1),u=x(i),h=y(v)
        if(i&&a>0) s+=poly([[x(i-1),y(vals[i-1])],[lerp(x(i-1),u,a),lerp(y(vals[i-1]),h,a)]],tone,3)
        if(i>2&&a>0) s+=line(u,base,u,lerp(base,h,a),mark,3)
        s+=fade(a,dot(u,h,5,tone)+strong(u,h+(i===4?19:-13),v,tone,16))
      })
      return s+fade(phase(t,1),strong(x(3),base+26,'+330',mark,16))+
        fade(phase(t,2),strong(x(4),base-14,'−3848',mark,16))
    }
  },
  '12.3':{
    title:['同一起點，兩個捕撈規則','One starting stock, two harvest rules'],
    steps:[
      step('模擬魚量 40 噸時，增長率與兩種捕撈速率都等於每年 16 噸。','At 40 tonnes, simulated growth and both harvest rates equal 16 tonnes per year.','G(40)=16=0.4(40)'),
      step('只把起始魚量降至 36 噸。按相同增長式重算。','Lower only the starting stock to 36 tonnes. Recalculate growth with the same law.','G=0.5N(1-N/200)'),
      step('固定配額取 16，超過增長。按比例只取 14.4，低於增長。','The quota of 16 exceeds growth. Proportional harvest takes only 14.4, below growth.','14.4<14.76<16'),
      step('乘四分之一年。第一步的兩個模擬魚量已向相反方向移動。','Multiply by a quarter year. The simulated stocks already move in opposite directions.','35.69<36<36.09')
    ],
    draw(t){
      const N=40-4*phase(t),g=.5*N*(1-N/200),p=.4*N,b=v=>32+24*v
      let s=strong(24,36,'N = '+f(N,1)+' t',tone,21,'start')+txt(453,35,'速率 · Rate (t/year)',16,ink,'end')
      ;[[g,'自然增長 · Growth',tone],[16,'定額 · Quota',ink],[p,'按比例 · Proportional',mark]].forEach(([v,label,c],i)=>{
        const y=64+i*57
        s+=txt(32,y,label,16,ink,'start')+strong(444,y,f(v),c,18,'end')
        s+=rect(32,y+10,408,12,wash,4)+rect(32,y+10,b(v)-32,12,c,4)
      })
      s+=fade(phase(t,1),line(b(g),68,b(g),206,tone,2,'4 5'))
      const dt=.25*phase(t,2)
      for(let i=0;i<2;i++){
        const val=36+dt*(g-(i?p:16)),x=i?353:127
        s+=fade(phase(t,1),txt(x,241,i?'按比例 · Proportional':'定額 · Quota',15)+
          strong(x,276,f(val,2)+' t',i?mark:ink,21)+
          arrow(x-81,268,x-81,268+(i?-16:16)*phase(t,2),i?mark:ink,3))
      }
      return s
    }
  },
  '13.1':{
    title:['量度誤差會改變排名嗎？','Could measurement error flip the ranking?'],
    steps:[
      step('兩個模型估重 43 和 49 公斤。用同一次讀數比較距離。','Two models estimate 43 and 49 kg. Compare both distances to the same reading.','A=43,\\quad B=49'),
      step('模擬讀數為 45 公斤，甲偏 2 公斤，乙偏 4 公斤。','At a simulated reading of 45 kg, A misses by 2 kg and B by 4 kg.','|45-43|<|45-49|'),
      step('讀數移到兩預測的中點，絕對誤差相同。','Move to the midpoint of the predictions. Both absolute errors are equal.','(43+49)/2=46'),
      step('若讀數可差兩公斤，47 也可能成立。這時乙較近。','With two kg of uncertainty, 47 is possible. B is then closer.','|47-49|<|47-43|')
    ],
    draw(t){
      const x=v=>45+(v-42)*48,y=45+phase(t,1)+phase(t,2)
      let s=txt(25,37,'讀數 · Reading (kg)',17,ink,'start')+strong(450,37,f(y,1),ink,23,'end')
      s+=fade(phase(t,2),rect(x(43),80,x(47)-x(43),104,wash,5))
      s+=line(x(42),137,x(50),137,ink,2)
      for(let v=42;v<=50;v++) s+=line(x(v),132,x(v),143,ink,2)+txt(x(v),166,v)
      s+=dot(x(43),137,8,tone)+strong(x(43),76,'A',tone)+square(x(49),137,mark,7)+strong(x(49),76,'B',mark)
      s+=arrow(x(y),71,x(y),129,ink,2.5)+fade(t,rangeBar(x(43),x(y),109,tone)+rangeBar(x(y),x(49),109,mark))
      s+=txt(25,210,'絕對誤差 · Absolute error (kg)',16,ink,'start')
      for(let i=0;i<2;i++){
        const gap=Math.abs(y-(i?49:43)),c=i?mark:tone,h=234+37*i
        s+=strong(43,h+7,i?'B':'A',c)+rect(74,h-7,320,14,wash,5)+rect(74,h-7,80*gap*phase(t),14,c,5)
        s+=fade(t,strong(425,h+7,f(gap,1),c))
      }
      return s
    }
  },
  '13.2':{
    title:['讓圖說能追到原始列','Trace a caption to a data row'],
    steps:[
      step('模擬貨箱數。先畫零線，標明數量和日期。','Plot a zero line for the simulated crate counts. Label the quantity and day.','e=y-\\hat y'),
      step('首兩天實際箱數都比預測多，殘差在零線上方。','Actual counts exceed forecasts on both first days. Residuals lie above zero.','14-12=2,\\quad17-16=1'),
      step('第三天預測 15 箱，實際 12 箱。負號表示高估。','On day 3 the forecast is 15 crates and the count is 12. Negative means overprediction.','12-15=-3'),
      step('第四天少估 6 箱，幅度最大。圖說要交代日期、方向和單位。','Day 4 has the largest miss, 6 crates too low. Give day, direction and unit in the caption.','22-16=6')
    ],
    draw(t){
      const zero=175,y=v=>zero-19*v
      let s=txt(24,35,'殘差 · Residual (箱 / crates)',16,ink,'start')+txt(20,286,'日 · Day',15,ink,'start')
      for (const v of [-3,0,3,6]) s+=line(64,y(v),453,y(v),v?rule:ink,v?1:2,v?'4 4':'')+txt(45,y(v)+6,f(v),16)
      ;[2,1,-3,6].forEach((e,i)=>{
        const a=i<2?phase(2*t,i):phase(t,i-1),h=y(e*a),x=108+94*i,c=e>0?tone:mark
        s+=rect(x-25,Math.min(zero,h),50,Math.abs(zero-h),c,3)
        s+=txt(x,286,i+1,16)+fade(a,strong(x,h+(e>0?-8:21),signed(e),c,18))
      })
      return s
    }
  },
  '13.3':{
    title:['先配對識別碼再比較','Match IDs before comparing rows'],
    steps:[
      step('兩份模擬輸出按不同順序排列。按行比較，三行都不相同。','The two simulated outputs have different orders. Comparing by row flags all three.','(14,18,22)\\ne(22,14,18)'),
      step('先檢查每份都有 A、B、C，各只出現一次。','Check that each file contains A, B and C exactly once.','n_A=n_B=n_C=1'),
      step('按識別碼重排重跑結果，保留數字和識別碼的配對。','Reorder the replay by ID, moving each value with its label.','(C,A,B)\\to(A,B,C)'),
      step('逐項相減都為零。這只核對了本次輸出，公式仍要另查。','All differences vanish. This checks the replayed values. The formula needs a separate test.','(14,18,22)-(14,18,22)=(0,0,0)')
    ],
    draw(t){
      const y=i=>89+72*i,k=phase(t,1)
      let s=strong(94,40,'原稿 · Original',ink,16)+strong(366,40,'重跑 · Replay',ink,16)
      function row(x,h,i,c){
        return rect(x-62,h-23,124,46,wash,8,rule)+dot(x-34,h,15,c)+
          strong(x-34,h+6,'ABC'[i],'white',16)+strong(x+19,h+7,14+4*i,ink,21)
      }
      for(let i=0;i<3;i++){
        const h=lerp(y((i+1)%3),y(i),k),c=i===2?mark:tone,x=366-(i===2?137:0)*Math.min(1,k*8,(1-k)*8)
        s+=fade(phase(t),line(158,y(i),x-64,h,c,2,'5 5'))
        s+=row(94,y(i),i,c)
        // C takes a separate lane while A and B move up.
        s+=row(x,h,i,c)
        s+=fade(phase(t,2),rect(199,y(i)-17,62,34,'white',8,rule)+strong(230,y(i)+6,'Δ 0',tone,17))
      }
      return s
    }
  },
  '14.1':{
    title:['改變選題權重，誰會勝出？','How does the weight change the choice?'],
    steps:[
      step('兩題都通過硬限制。資料與核對評分分別是甲 (4,2)、乙 (2,5)。','Both options pass the constraints. Data and checking scores are A (4,2) and B (2,5).','S=wD+(1-w)V'),
      step('資料權重為 0.7。讀取同一條垂線上的兩個分數。','Give data a weight of 0.7. Read both scores on the same vertical line.','A=3.4,\\quad B=2.9'),
      step('把權重移回交點。兩個得分式相等，便是換位的門檻。','Move to the crossing. The choice switches where the two score formulas agree.','2+2w=5-3w'),
      step('資料權重低於 0.6 時乙勝出。評分依據會影響選題。','Below 0.6, B wins. The evidence for the weight matters when choosing a topic.','w=0.4:\\quad2.8<3.8')
    ],
    draw(t){
      const w=.7*phase(t)-.1*phase(t,1)-.2*phase(t,2)
      const x=a=>54+380*a,y=v=>237-50*(v-1.5),A=2+2*w,B=5-3*w
      let s=strong(20,35,'w = '+f(w,2),ink,18,'start')+
        dot(215,28,6,tone)+strong(231,35,'A  '+f(A,2),tone,18,'start')+
        square(348,28,mark)+strong(364,35,'B  '+f(B,2),mark,18,'start')
      for(let v=2;v<=5;v++)s+=line(54,y(v),434,y(v),rule,1)+txt(31,y(v)+6,v,15)
      s+=line(54,237,434,237,ink,2)+line(54,61,54,237,ink,2)
      for(let i=0;i<=5;i++)s+=txt(x(i/5),256,f(i/5),15)
      s+=txt(245,287,'資料權重 · Data weight',16)
      s+=line(x(0),y(2),x(1),y(4),tone,3)+line(x(0),y(5),x(1),y(2),mark,3,'9 5')
      s+=line(x(w),61,x(w),237,ink,1.6,'4 4')+square(x(w),y(B),mark,8)+dot(x(w),y(A),6,tone)
      return s
    }
  },
  '14.2':{
    title:['三人輪換，誰覆核誰？','Three roles and a review cycle'],
    steps:[
      step('第一輪甲建模、乙編程、丙寫作。先各自保存初稿。','In round one A models, B codes and C writes. Each keeps an original draft.','(M,P,W)=(A,B,C)'),
      step('第二輪換位。甲交出模型，自己轉去寫作。','Rotate in round two. A hands over the model and moves to writing.','(M,P,W)=(B,C,A)'),
      step('第三輪甲編程，三人都主責過每一項。','In round three A codes. Everyone has led each role once.','(M,P,W)=(C,A,B)'),
      step('沿箭頭查誰覆核這份工作。程式主責核模型，寫作核程式，建模核文字。','Follow work to its reviewer. Code checks model, writing checks code, and model checks writing.','M\\to P\\to W\\to M')
    ],
    draw(t){
      const center=(a,r=82)=>[240+r*Math.cos(a),145+r*Math.sin(a)]
      const angle=i=>-Math.PI/2+2*Math.PI*i/3
      let s=strong(240,33,'建模 · Model',ink,17)+strong(365,245,'程式 · Code',ink,17)+strong(115,245,'寫作 · Write',ink,17)
      s+=dot(240,145,83,rule)+dot(240,145,81,'white')
      const r=1+Math.min(2,t)
      s+=strong(240,142,'輪次',ink,15)+strong(240,165,'Round '+Math.round(r),ink,16)
      for(let i=0;i<3;i++){
        const [a,b]=center(angle(i)), [c,d]=center(angle(i+1)), k=phase(t,2)
        s+=dot(a,b,28,wash)
        const P=[lerp(a,c,.23),lerp(b,d,.23)],Q=[lerp(a,c,.77),lerp(b,d,.77)]
        s+=fade(k,arrow(...P,lerp(P[0],Q[0],k),lerp(P[1],Q[1],k),tone,2.6))
      }
      for(let i=0;i<3;i++){
        const [x,y]=center(angle(i-Math.min(t,2)))
        s+=dot(x,y,21,i?ink:mark)+strong(x,y+7,'ABC'[i],'white',21)
      }
      return s+fade(phase(t,2),txt(240,284,'工作交給覆核者 · Work goes to reviewer',16,tone))
    }
  },
  '14.3':{
    title:['同樣八立方米，為何剩水不同？','Same eight cubic metres, different reserves'],
    steps:[
      step('兩箱容量同為 5，起初各有 2 立方米。來水 6，需求 4。','Each tank holds 5 m³ and starts with 2 m³. Inflow is 6 and demand is 4.','2+6=8'),
      step('左箱先排走溢水。右箱邊收水邊供應，只有餘量入箱。','Left spills before supply. Right sends water directly to users and stores the rest.','\\max(2+6-5,0)=3'),
      step('左箱再供應 4。兩邊實際供水相同，期末相差 3。','Now serve 4 from the left tank. Both deliver the same amount, but storage differs by 3.','5-4=1,\\quad 8-4=4'),
      step('兩份水帳都平衡。重跑時要交代水管先後次序。','Both balances close. A replay needs the order of the flows.','3+4+1=0+4+4')
    ],
    draw(t){
      const r=phase(t),supply=phase(t,1),show=phase(t,2)
      let s=txt(240,34,'來水 · Inflow  '+f(6*r,1)+' m³',17,ink)
      for(let i=0;i<2;i++){
        const x=125+230*i,c=i?mark:tone,spill=i?0:Math.max(6*r-3,0)
        const out=4*(i?r:supply),stock=2+6*r-out-spill,y=201-stock*19
        s+=strong(x,65,i?'旁通 · Bypass':'先溢 · Spill first',ink,16)
        s+=rect(x-63,106,126,95,wash,0)+rect(x-63,y,126,stock*19,c,0)
        s+=poly([[x-64,103],[x-64,202],[x+64,202],[x+64,103]],ink,2.5)
        s+=line(x-64,106,x+64,106,ink,1.4,'5 4')
        s+=fade(4*r*(1-r),arrow(x,75,x,101,c,4))
        s+=fade(phase(spill)*phase(2-t),path('M'+(x-63)+' 106 q-20 -7 -20 10 v29',tone,3)+arrow(x-83,142,x-83,158,tone,3))
        const flow=i?r:supply
        s+=fade(4*flow*(1-flow),arrow(x+67,i?87:181,x+93,i?87:181,c,4))
        s+=txt(x+73,112,'5',15,ink,'start')
        s+=rect(x-35,148,70,31,'white',5)+strong(x,170,f(stock,1),ink,19)
        s+=txt(x,229,'溢出 · Spill  '+f(spill,1),16)+txt(x,253,'實供 · Served  '+f(out,1),16)
        s+=fade(show,strong(x,284,i?'0 + 4 + 4 = 8':'3 + 4 + 1 = 8',c,18))
      }
      return s
    }
  },
  '15.1':{
    title:['平均同分，就能任選嗎？','Does a tie make either plan safe?'],
    steps:[
      step('模擬觀星夜有 8 或 14 人到場，機會相同。甲有 10 席，乙有 12 席。','The stargazing night draws 8 or 14 people with equal chance. A seats 10 and B seats 12.','P(8)=P(14)=1/2'),
      step('低需求兩組都能接待。每人得一分，乙另扣一分。','Both serve all eight at low demand. Each guest earns a point and B pays a one-point fee.','A=8,\\quad B=8-1=7'),
      step('高需求下甲有 4 人落空，乙有 2 人。兩情境平均得分相同。','At high demand A turns away 4 and B turns away 2. Their mean scores tie.','(8+10)/2=(7+11)/2=9'),
      step('每種情境最多容許兩人落空。只剩乙能通過。','Allow at most two unserved guests in every scenario. Only B passes.','4>2,\\quad 2\\le2')
    ],
    draw(t){
      const n=8+6*phase(t,1),check=phase(t,2)
      let s=txt(24,36,'到場 · Guests',17,ink,'start')+strong(175,36,Math.round(n),ink,21)+
        rect(275,22,15,15,wash,3,ink)+txt(302,36,'座位 · Seat',16,ink,'start')
      for(let i=0;i<2;i++){
        const cap=10+i*2,h=99+i*101
        s+=strong(27,h-24,(i?'B':'A')+'  /  '+cap,ink,17,'start')
        s+=drawMany(14,j=>{
          const x=40+30*j
          let out=j<cap?rect(x-12,h-12,24,24,wash,4,ink):''
          const symbol=j<cap?dot(x,h,8,tone):line(x-7,h-7,x+7,h+7,mark,3)+line(x-7,h+7,x+7,h-7,mark,3)
          return out+fade(phase(n-j)*phase(t),symbol)
        })
        s+=fade(phase(t),txt(28,h+39,'得分 · Score  '+(Math.min(cap,Math.round(n))-i),16,ink,'start'))
        s+=fade(phase(t,1),strong(448,h+39,'落空 · Missed  '+Math.max(0,Math.round(n)-cap),mark,16,'end'))
      }
      s+=fade(check,rect(31,254,418*check,34,wash,6)+strong(240,278,'B     2 ≤ 2',tone,19))
      return s
    }
  },
  '15.2':{
    title:['用兩個算法核對總等候','Check total waiting two ways'],
    steps:[
      step('模擬每格先到達再服務兩人。首格三人到達，第三人要等。','Arrivals precede service for two people per slot. Three arrive in slot 0, so one must wait.','Q_0=3-2=1'),
      step('第 1 格來兩人。上一格餘下一人，因此服務後仍餘一人。','Two arrive in slot 1. Add one carried over and serve two. One remains.','Q_1=1+2-2=1'),
      step('第 2 格只來一人。兩人都獲服務，隊伍清空。','One person arrives in slot 2. Both people are served and the queue clears.','Q_2=1+1-2=0'),
      step('第 3、5 號各等一格。逐人等候和服務後隊長的總和相同。','People 3 and 5 each wait one slot. Their total matches the sum of post-service queue lengths.','1+1=1+1+0=2')
    ],
    draw(t){
      const transfer=phase(t,2)
      let s=txt(94,38,'時段 · Slot',16)+txt(235,38,'服務 · Served',16)+txt(391,38,'留隊 · Queued',16)
      for(let i=0;i<3;i++){
        const h=84+i*65,show=phase(t-i+1)
        s+=fade(show,rect(25,h-25,430,50,wash,9)+strong(94,h+7,i)+
          line(147,h-18,147,h+18,rule,2)+line(317,h-18,317,h+18,rule,2))
      }
      for(let j=1;j<=6;j++){
        const slot=Math.floor((j-1)/2),wait=j===3||j===5
        const born=slot-Number(wait),a=phase(t-slot+1),h=84+slot*65
        const x=wait?lerp(391,204,a):j%2?204:264,y=wait?lerp(h-65,h,a):h
        s+=fade((j===4||j===6)?phase((t-born+.18)/.18):phase(t-born+1),dot(x,y,17,wait?mark:tone)+strong(x,y+6,j,'white',17))
        if(wait)s+=fade(phase(2*a-.45),txt(391,h-59,'Q = 1',17,ink))
        if(wait)s+=fade(transfer,arrow(x-45,h,x-22,h,mark,2.5))
      }
      return s+fade(phase(t,1),txt(391,220,'Q = 0',17,ink))+
        fade(transfer,strong(240,280,'總等候 · Total wait   2 人格 / person-slots',ink,17))
    }
  },
  '15.3':{
    title:['哪個誤差足以推翻建議？','How much error can reverse the decision?'],
    steps:[
      step('清理時間越短越好。模擬甲 18 分鐘、乙 24 分鐘。','Shorter cleanup wins. Simulated times are 18 minutes for A and 24 for B.','24-18=6'),
      step('各可差兩分鐘。取最慢的甲和最快的乙，仍差兩分鐘。','Allow two minutes either way. Compare the slowest A with the fastest B.','22-20=2'),
      step('各可差三分鐘時，兩個區間在 21 分鐘相遇，不能保證甲嚴格較快。','With three minutes of error the ranges meet at 21. A strict lead is no longer guaranteed.','6-2(3)=0'),
      step('若容許各差四分鐘且可同時取反向誤差，乙可以快兩分鐘。','If both errors can reach opposite extremes of four minutes, B can be two minutes faster.','(24-4)-(18+4)=-2')
    ],
    draw(t){
      const h=2*phase(t)+phase(t,1)+phase(t,2),x=v=>43+(v-14)*28
      let s=strong(28,38,'± '+f(h,1)+' min',ink,19,'start')+txt(449,38,'清理時間 · Time (min)',16,ink,'end')
      for(let i=0;i<=7;i++){
        const a=14+i*2
        s+=line(x(a),66,x(a),218,rule,1)+txt(x(a),238,a,15)
      }
      for(let i=0;i<2;i++){
        const m=i?24:18,y=107+i*75,c=i?mark:tone,end=i?24-h:18+h
        s+=rect(x(m-h),y-10,56*h,20,wash,4)+rangeBar(x(m-h),x(m+h),y,c)
        s+=i?square(x(m),y,c):dot(x(m),y,6,c)
        s+=line(x(end),y-21,x(end),y+21,c,3)
        s+=strong(x(end),y-25,(i?'B  ':'A  ')+f(end,1),c,17)
      }
      return s+strong(240,281,'最小差 · Minimum B − A   '+signed(6-2*h,1)+' min',ink,18)
    }
  }
}
