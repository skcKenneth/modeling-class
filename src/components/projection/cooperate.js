// Shared by the course dialog and the single-file classroom. All scores are simulated.
export function cooperationBoard(root,stopDeck=()=>{}){
 const room=root.querySelector('#cooperate')
 const page=room.tagName!=='DIALOG'
 const q=s=>room.querySelector(s),all=s=>Array.from(room.querySelectorAll(s))
 const n=x=>String(+x.toFixed(5)).replace('-','−')
 const pct=x=>n(100*x)+'%'
 const duo=(z,e)=>z+'<span lang="en">'+e+'</span>'
 const pair=(z,e)=>'<p>'+duo(z,e)+'</p>'
 const action=(key,label)=>'<button type="button" data-'+key+'>'+label+'</button>'
 const choices=(key,items)=>'<div class="co-keys">'+items.map((label,i)=>action(key+'="'+i+'"',label)).join('')+'</div>'
 const control=(key,title,step)=>'<label class="co-range"><span>'+title+'<output></output></span><input type="range" min="0" max="100" step="'+step+'" data-val="'+key+'"></label>'
 const chart='<svg viewBox="0 0 440 276" role="img"></svg>'
 const keys=['promise','venue','signal','deal']
 const titles=[
  ['一句承諾能改變選擇嗎？','Can a promise change the outcome?'],
  ['去東堂的機會相同，就會碰面嗎？','Same chance of choosing East. Will they meet?'],
  ['越容易看清合作，越好嗎？','Does clearer evidence of cooperation always help?'],
  ['一場談判，兩份增益','One agreement, two gains']
 ]
 const starts=[
  pair('A、B 兩社可自用物資或共享。A 選行，B 選欄，各自爭取高分。先按一格預測結果。','Two clubs can keep materials or share. A picks a row, B a column. Each wants a higher score. Pick a cell to predict the outcome.')+
  choices('rule',['同時 · Together','口頭 · Verbal','約束 · Binding'])+'<div data-protocol></div>',
  pair('兩隊去東堂 E 或西堂 W。共同抽一張票，或各自抽票。兩隊各自抽到 E 的機會都是 p。','The teams use East (E) or West (W). Draw one shared ticket or draw separately. Each team has probability p of drawing E.')+
  choices('draw',['各自抽 · Separate','共用一票 · Shared'])+control('east','選東堂 · East',10),
  pair('上一輪兩隊都合作。今輪須依規則行動。認出對方上輪合作就合作，否則拒絕。辨認事件彼此獨立。','Both cooperated last round. Each must cooperate this round exactly when it recognises the other’s past cooperation. Recognition events are independent.')+
  choices('link',['同一概率 · Equal','分開調 · Separate'])+control('p','A 認出 B · A sees B',5)+control('r','B 認出 A · B sees A',5),
  pair('共用場地可選四個時段方案，也可按比例輪替。分數差有意義，雙方須至少取得各自的原有分數。','Choose among four venue plans or time-share them. Score differences are meaningful. Each party requires at least its fallback score.')+
  choices('base',['原有 · Base (3, 3)','A 較強 · A (4, 2)','B 較強 · B (3, 5)'])+control('x','方案給 A · A’s score',1)
 ]
 const panel=i=>'<div class="co-grid" data-show="'+i+'"><div class="co-left" data-drawing>'+
  (i===0?'<div class="co-board"></div><div data-route></div>':chart)+
  '<div class="co-key"></div><div class="co-keys">'+
  (i===0?action('next','揭曉一步 · Step')+action('again','重播 · Replay'):
  action('run','掃描 · Sweep')+action('target',['','各半 · Half','同達基準 · Base','最佳分配 · Best'][i]))+
  '</div></div><div class="co-right">'+starts[i]+'<div class="co-metrics"></div><div class="co-feedback" role="status"></div></div></div>'
 room.innerHTML='<div class="co-top"><strong>'+duo('合作與談判','Cooperation')+'</strong>'+
  action('clear-case','重設 · Reset')+action('close-co',page?'全屏 · Full':'返回 · Back')+'</div>'+
  '<nav aria-label="課堂示範 · Activities">'+['01　承諾 · Promise','02　相約 · Meeting','03　辨認 · Signal','04　談判 · Bargain'].map((label,i)=>'<button data-part="'+i+'" id="'+keys[i]+'">'+label+'</button>').join('')+'</nav>'+
  '<div class="co-space"><h2></h2>'+keys.map((_,i)=>panel(i)).join('')+
  '<details><summary>看推導與延伸問題 · Derive and explore</summary><div data-proof></div></details></div>'
 let topic=0,rule=0,turn=0,prediction=-1,draw=0,link=0,base=0,timer=0
 const active=()=>q('[data-show="'+topic+'"]')
 const field=s=>active().querySelector(s)
 const write=(s,html)=>{field(s).innerHTML=html}
 const mark=(name,i)=>all('[data-'+name+']').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
 const stats=(...values)=>write('.co-metrics',values.map(([z,e,v])=>'<div><b>'+v+'</b>'+duo(z,e)+'</div>').join(''))
 const note=(...args)=>write('.co-feedback',pair(...args))
 const proof=(...rows)=>{q('[data-proof]').innerHTML=rows.map(a=>pair(...a)).join('')}
 const slider=key=>q('[data-val="'+key+'"]')
 function read(key,format=pct){
  const f=slider(key),v=+f.value/100
  const s=format(v)
  f.previousElementSibling.querySelector('output').value=s
  f.setAttribute('aria-valuetext',s)
  return v
 }
 const set=(key,t)=>slider(key).value=t
 const text=(x,y,s,a='middle',cl='')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" class="'+cl+'">'+s+'</text>'
 const line=(x,y,X,Y,cl='grid')=>'<path class="'+cl+'" d="M'+x+' '+y+'L'+X+' '+Y+'"/>'
 const dot=(x,y,cl='first',r=7)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="'+cl+'"/>'
 function image(desc,s){
  const svg=field('svg')
  svg.setAttribute('aria-label',desc)
  svg.innerHTML=s
 }
 const table=[[3,3],[8,1],[1,8],[6,6]]
 q('.co-board').innerHTML='<span>A ↓　 B →</span><b>自用<br>Keep</b><b>共享<br>Share</b>'+[0,1].map(k=>'<b>'+(k?'共享<br>Share':'自用<br>Keep')+'</b>'+[0,1].map(j=>{
  const i=k*2+j
  return '<button data-guess="'+i+'"><b>'+table[i][0]+'</b><span>'+table[i][1]+'</span></button>'
 }).join('')).join('')
 function promise(){
  mark('rule',rule)
  mark('guess',prediction)
  const locked=rule===2
  const end=locked?3:0
  const rules=[
   ['雙方各自落筆，同時揭曉。誰有理由單獨改選？','Choose privately and reveal together. Who would switch alone?'],
   ['A 說「你共享，我就共享」。B 先選，A 看見後仍可自由改選。','A promises to match sharing. B chooses first. A can still change its mind after seeing B.'],
   ['A 先鎖定規則。B 共享時 A 共享，否則 A 自用。B 看見規則才選。','A commits to share exactly when B shares. B sees the enforceable rule before choosing.']
  ]
  write('[data-protocol]',pair(...rules[rule]))
  const hints=[
   [['固定 B，先只比較青色的 A 分。','Hold B fixed. Compare only the green A scores.'],
    ['B 自用時，A 自用得 3，勝過 1。B 共享時，A 自用得 8，勝過 6。','A prefers keeping in both columns. It gets 3 over 1 and 8 over 6.'],
    ['固定 A 看紫色的 B 分。B 也總是自用較好。','Now hold A fixed. The purple scores show B also prefers keeping.']],
   [['先倒過來想。B 假如共享，A 最後怎樣選？','Work backwards. If B shares, what does A choose last?'],
    ['若 B 共享，A 有 8 分可取，口頭承諾只帶來 6 分。','If B shares, A can take 8 by keeping and only 6 by honouring the promise.'],
    ['若 B 自用，A 也自用。B 預見這兩種回應，比較 3 和 1。','A also keeps after B keeps. B anticipates both responses and compares 3 with 1.']],
   [['規則只容許兩個結果。先找出它們。','Only two cells obey the rule. Identify them.'],
    ['若 B 自用，A 也自用，B 得 3。','When B keeps, A keeps too. B gets 3.'],
    ['若 B 共享，A 也共享。B 得 6。規則須可執行。','If B shares, so does A. B gets 6. The rule must be enforceable.']]
  ]
  all('[data-guess]').forEach((b,i)=>{
   b.classList.toggle('co-visible',turn===3?i===end:turn===1?([0,1,0][rule]===i||!rule&&i===1):turn===2&&(rule?i===0||i===(locked?3:1):i===0||i===2))
   b.classList.toggle('co-dim',turn>0&&locked&&(i===1||i===2))
  })
  field('[data-next]').disabled=turn===3
  write('[data-route]',[1,2,3].map((x,i)=>'<span class="'+(turn>=x?'co-lit':'')+'">'+(rule?[locked?'規則 · Rule':'回應 · Reply','B 比較 · B compares','結果 · Result']:['比較 A · A','比較 B · B','結果 · Result'])[i]+'</span>').join(''))
  write('.co-key','<b>● A　行 · Row</b><b>● B　欄 · Column</b>')
  const cell=i=>'('+table[i].join(', ')+')'
  stats(['預測','Prediction',prediction===-1?'?':cell(prediction)],['得分','Outcome',turn===3?cell(end):'…'])
  if(turn<3)note(...hints[rule][turn])
  else note((prediction===-1?'':prediction===end?'符合預測。':'再看最佳回應。')+(locked?'雙方共享，各得 6。此時 A 不能臨時取走 8 分。':'雙方自用，各得 3。你能找到令兩人同時更好的格子嗎？'),
   (prediction===-1?'':prediction===end?'Prediction matched. ':'Recheck best replies. ')+(locked?'Both share for 6 each. A cannot switch at the end to earn 8.':'Both keep for 3 each. Which cell improves both scores?'))
  proof(['在原來同時行動的規則下，兩方自用都是嚴格優勢策略。雙方共享雖然各多 3 分，每人都能單獨再多取 2 分。','Keeping strictly dominates in the simultaneous game. Sharing together raises each score by 3, yet either can gain 2 by switching alone.'],
   ['口頭約定沒有改動 A 在最後一步可選的行動。強制配對則移去兩個不一致的結果，B 會選 6 分的分支。','Verbal promises leave the final options unchanged. Binding matching removes the two mismatches. B selects the branch paying 6.'],
   ['若只有 A 在簽約時支付固定費用，什麼費用令 A 剛好無差異？先比較 6 減費用和 3。','If only A pays a flat fee on signing, what fee leaves A indifferent? Compare 6 minus the fee with 3.'])
 }
 function venue(){
  mark('draw',draw)
  const p=read('east'),t=Math.round(10*p)
  const probs=draw?[p,0,0,1-p]:[p*p,p*(1-p),p*(1-p),(1-p)*(1-p)]
  const pay=[[8,4],[1,0],[0,1],[4,8]],names=['EE','EW','WE','WW']
  const avg=k=>n(probs.reduce((s,w,i)=>s+w*pay[i][k],0))
  let s=text(24,21,draw?'共用一票 · One draw':'A ↓　B →','start')+text(281,21,'配對 · Pair','start')
  for(let a=0;a<10;a++)for(let b=0;b<10;b++){
   const k=draw?(a<t?0:3):2*(a>=t)+(b>=t)
   s+=tile(26+23*b,35+a*23,k)
  }
  function tile(x,y,k){
   if(k===0)return dot(x+10,y+10,'first',9)
   if(k===3)return '<rect class="second" x="'+(x+2)+'" y="'+(y+2)+'" width="16" height="16" rx="3"/>'
   return line(x+4,y+4,x+16,y+16,'miss')+line(x+4,y+16,x+16,y+4,'miss')
  }
  names.forEach((name,i)=>{
   const y=39+56*i
   s+=tile(278,y,i)+text(310,y+16,name,'start')+text(428,y+16,pct(probs[i]),'end')+text(310,y+39,'('+pay[i].join(', ')+')','start','mini')
  })
  image(names.map((v,i)=>v+' '+pct(probs[i])).join(', '),s)
  write('.co-key',duo('100 個等可能格。× 表示錯過。','100 equally likely cells. Crosses mark misses.'))
  stats(['相遇','Meet',pct(probs[0]+probs[3])],['A 期望','A mean',avg(0)],['B 期望','B mean',avg(1)])
  note(...(draw?['同一張票決定兩人去哪裏。沒有錯過，兩隊仍可各自偏愛不同的場地。','The same ticket sends both teams to one hall. They never miss, yet may favour different venues.']:
   ['行標 A 的票，欄標 B 的票。獨立抽取時，兩種錯過方式各佔 '+pct(p*(1-p))+'。','Rows represent A’s tickets and columns B’s. Under independence each mismatch has probability '+pct(p*(1-p))+'.']))
  proof(['得分依次為 (A,B)。東堂相遇得 (8,4)，西堂相遇得 (4,8)。錯過時 EW 得 (1,0)，WE 得 (0,1)。兩隊同到東堂或同到西堂，都沒有人願意獨自離開。','Payoffs are ordered (A,B). Meeting in East gives (8,4) and in West gives (4,8). The mismatches EW and WE pay (1,0) and (0,1). Neither team wants to leave either meeting alone.'],
   ['獨立抽票時，相遇概率 p² + (1 − p)² = 2(p − 1/2)² + 1/2。兩隊各有一半機會選東堂時，相遇機會最低。','Separate draws give a meeting probability of p² + (1 − p)² = 2(p − 1/2)² + 1/2. This is smallest when both teams use p = 1/2.'],
   ['共用一票時相遇概率 p + (1 − p) = 1。固定 p = 1/2，比較兩隊的期望。再問誰希望 p 大一點。','Sharing a ticket gives p + (1 − p) = 1. At p = 1/2 compare both means, then identify who would like a larger p.'])
 }
 function signal(){
  mark('link',link)
  const p=read('p')
  if(!link)set('r',p*100)
  slider('r').disabled=!link
  const r=read('r')
  const first=(x,y)=>8-8*x+4*y+5*x*y
  const score=(t,i)=>i?first(link?r:t,t):first(t,link?r:t)
  const a=score(p,0),b=score(p,1),x=t=>44+372*t,y=s=>232-17*s
  let s=text(40,18,'期望 · Mean','start')+text(417,18,'基準 · Base 8','end')
  for(const v of [0,4,8,12])s+=line(x(0),y(v),x(1),y(v),v===8?'baseline':'grid')+text(30,y(v)+5,v,'end')
  for(let i=0;i<=5;i++)s+=text(x(i/5),256,i*20+'%')
  for(let i=0;i<2;i++){
   const d=Array.from({length:101},(_,j)=>(j?'L':'M')+x(j/100)+' '+y(score(j/100,i))).join('')
   s+='<path class="curve c'+i+'" d="'+d+'"/>'
  }
  s+=line(x(p),28,x(p),232,'guide')+'<rect class="second" x="'+(x(p)-8)+'" y="'+(y(b)-8)+'" width="16" height="16"/>'+dot(x(p),y(a),'first',6)
  image('A '+n(a)+' B '+n(b)+' p '+pct(p)+' q '+pct(r),s)
  write('.co-key','<b>● A</b><b>■ B</b><span>'+(link?'橫軸 · p':'橫軸 · p = q')+'</span>')
  stats(['A 期望','A mean',n(a)],['B 期望','B mean',n(b)],['同合作','Both',pct(p*r)])
  const d=v=>Math.abs(v-8)<1e-9?'＝':v>8?'＞':'＜'
  note('與雙方都不合作相比，A '+d(a)+' 8，B '+d(b)+' 8。'+(link?'只改 p，看看誰得益。':'兩條曲線重合。找出另一個期望為 8 的點。'),
   'Against mutual refusal, A '+d(a)+' 8 and B '+d(b)+' 8. '+(link?'Vary p alone. Who benefits?':'The traces coincide. Find both places where the mean is 8.'))
  proof(['同合作各得 9，皆拒絕各得 8。只有一人合作時，合作者得 0，另一人得 12。A 認出 B 的概率為 p，反向為 q。','Cooperating together pays 9 each, mutual refusal pays 8 each. A lone cooperator receives 0 and the other receives 12. A recognises B with probability p, and B recognises A with q.'],
   ['A 的期望是 9pq + 0p(1 − q) + 12(1 − p)q + 8(1 − p)(1 − q) = 8 − 8p + 4q + 5pq。交換 p 與 q 就得到 B 的期望。','Weighting the four outcomes gives A the mean 8 − 8p + 4q + 5pq. Exchange p and q for B.'],
   ['當雙方獨立辨認且 p = q，期望減去 8 是 p(5p − 4)。所以超過 80% 才嚴格勝過基準。這只分析指定規則的第二輪。','With independent recognition and p = q, the gain over 8 is p(5p − 4). Only above 80% does the rule beat the baseline. This describes the second round under the stated rule.'])
 }
 const floors=[[3,3],[4,2],[3,5]]
 function bargain(){
  mark('base',base)
  const [u,v]=floors[base]
  const x=read('x',f=>n(10*f))*10,y=10-x
  const feasible=x>=Math.max(u,2)-1e-9&&y>=v-1e-9
  const X=x=>43+x*36,Y=y=>234-y*25
  let s=text(20,18,'B')+text(425,239,'A')
  for(let i=0;i<=10;i+=2)s+=line(X(i),Y(0),X(i),Y(8))+text(X(i),257,i)
  for(let i=0;i<=8;i+=2)s+=line(X(0),Y(i),X(10),Y(i))+text(30,Y(i)+5,i,'end')
  s+='<polygon class="co-hull" points="'+[[0,6],[2,8],[10,0],[2,1]].map(([a,b])=>X(a)+','+Y(b)).join(' ')+'"/>'
  s+=line(X(2),Y(8),X(10),Y(0),'guide')+line(X(u),Y(10-u),X(10-v),Y(v),'edge')
  if(feasible)s+='<rect class="co-area" x="'+X(u)+'" y="'+Y(y)+'" width="'+Math.max(0,36*(x-u))+'" height="'+Math.max(0,25*(y-v))+'"/>'
  s+=line(X(u),Y(0),X(u),Y(8),'baseline')+line(X(0),Y(v),X(10),Y(v),'baseline')
  for(const [a,b] of [[0,6],[2,8],[10,0],[2,1]])s+=dot(X(a),Y(b),'node',5)
  s+='<rect class="second" x="'+(X(u)-7)+'" y="'+(Y(v)-7)+'" width="14" height="14"/>'
  s+=dot(X(x),Y(y),feasible?'first':'outside',8)
  image('A '+n(x)+' B '+n(y)+' · '+(feasible?n((x-u)*(y-v)):'不可接受 · Outside'),s)
  write('.co-key','<b>● 方案 · Plan</b><b>■ 原有 · Fallback</b><span>━ 雙方接受 · Acceptable</span>')
  stats(['A 增益','Gain A',n(x-u)],['B 增益','Gain B',n(y-v)],['乘積','Product',feasible?n((x-u)*(y-v)):'—'])
  const at=feasible&&Math.abs(x-u-y+v)<1e-8
  if(!feasible)note('方案 ('+n(x)+', '+n(y)+') 令一方低於原有得分。把圓點移回粗線。','The plan ('+n(x)+', '+n(y)+') falls below a fallback. Move the dot onto the bold segment.')
  else note('方案 ('+n(x)+', '+n(y)+')。'+(at?'兩人增益相等，乘積最大。':'拖動圓點，讓增益矩形的面積最大。'),'Plan ('+n(x)+', '+n(y)+'). '+(at?'Equal gains give the largest product.':'Drag the dot to maximise the area of the gains rectangle.'))
  proof(['四個方案是 (0,6)、(2,8)、(10,0)、(2,1)。共用抽籤或輪替產生凸多邊形。每個方案的總分都不超過 10。','The four options are (0,6), (2,8), (10,0) and (2,1). A shared lottery or time-sharing yields their convex polygon. Every option has total at most 10.'],
   ['對本頁各組原有分數，A、B 得分之和為 10 的線段可供兩人接受。若 A 得 x，B 得 10 − x。可行段是 '+u+' ≤ x ≤ '+(10-v)+'。','For each fallback here, part of the line with total 10 is acceptable. At score x for A, B gets 10 − x. Both accept when '+u+' ≤ x ≤ '+(10-v)+'.'],
   ['兩人增益 g、h 滿足 4gh = (g + h)² − (g − h)²。總增益最多是 '+(10-u-v)+'。把它平分便能達到最大乘積。若分數只有名次，這種比較還有意義嗎？','Gains g and h satisfy 4gh = (g + h)² − (g − h)². The largest total gain is '+(10-u-v)+'. Splitting it equally attains the product bound. What if scores only rank outcomes?'])
 }
 const primary=()=>['','east','p','x'][topic]
 function paint(){[promise,venue,signal,bargain][topic]()}
 function stop(){
  if(timer){
   clearInterval(timer)
   timer=0
   field('[data-run]').textContent='掃描 · Sweep'
   field('.co-feedback').setAttribute('aria-live','polite')
  }
 }
 function sweep(){
  if(timer){stop();return}
  const key=primary(),f=slider(key)
  set(key,+f.min);paint()
  field('[data-run]').textContent='暫停 · Pause'
  field('.co-feedback').setAttribute('aria-live','off')
  timer=setInterval(()=>{
   f.stepUp();paint()
   if(+f.value>=+f.max)stop()
  },[0,390,210,61][topic])
 }
 function show(i){
  stop()
  topic=i
  all('[data-show]').forEach((el,j)=>el.hidden=i!==j)
  mark('part',i)
  q('h2').innerHTML=duo(...titles[i])
  q('details').open=false
  field('[data-run]')?.toggleAttribute('hidden',matchMedia('(prefers-reduced-motion: reduce)').matches)
  paint()
 }
 function clear(){
  stop()
  if(topic===0){turn=rule=0;prediction=-1}
  if(topic===1){draw=0;set('east',50)}
  if(topic===2){link=0;set('p',40)}
  if(topic===3){base=0;set('x',40)}
  show(topic)
 }
 set('east',50);set('p',40);set('x',40);slider('x').min='20'
 all('[data-part]').forEach((el,i)=>el.onclick=()=>{
  if(page)history.replaceState(null,'','#'+keys[i])
  show(i)
 })
 all('[data-guess]').forEach((el,i)=>el.onclick=()=>{prediction=i;turn=0;promise()})
 all('[data-rule]').forEach((el,i)=>el.onclick=()=>{rule=i;turn=0;prediction=-1;promise()})
 q('[data-next]').onclick=()=>{turn=Math.min(3,turn+1);promise()}
 q('[data-again]').onclick=()=>{turn=0;promise()}
 for(const [attr,setter] of [['draw',i=>draw=i],['link',i=>link=i],['base',i=>base=i]]){
  all('[data-'+attr+']').forEach((el,i)=>el.onclick=()=>{stop();setter(i);paint()})
 }
 all('input').forEach(el=>el.oninput=()=>{stop();paint()})
 all('[data-run]').forEach(b=>b.onclick=sweep)
 all('[data-target]').forEach(b=>b.onclick=()=>{
  stop()
  const [u,v]=floors[base]
  if(topic===2)link=0
  set(primary(),[0,50,80,5*(10+u-v)][topic]);paint()
 })
 for(const [index,svg] of all('svg').entries()){
  if(index===0)continue
  function drag(e){
   stop()
   const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
   set(primary(),index===1?5*Math.round(20*(pos.x-44)/372):Math.round((pos.x-43)/3.6))
   paint()
  }
  svg.onpointerdown=e=>{e.preventDefault();svg.setPointerCapture(e.pointerId);drag(e)}
  svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))drag(e)}
 }
 q('[data-clear-case]').onclick=clear
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 const close=q('[data-close-co]')
 if(page){
  close.hidden=!document.fullscreenEnabled
  close.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
  document.onfullscreenchange=()=>close.textContent=document.fullscreenElement?'退出 · Exit':'全屏 · Full'
  const route=()=>{show(Math.max(0,keys.indexOf(location.hash.slice(1))));window.scrollTo(0,0)}
  window.addEventListener('hashchange',route);route()
 }else{
  room.onclose=()=>{stop();root.append(room)}
  room.addEventListener('keydown',e=>e.stopPropagation())
  close.onclick=()=>room.close()
  document.querySelectorAll('[data-coop]').forEach(b=>b.onclick=()=>{
   stopDeck()
   if(!root.contains(b))b.after(room)
   show(root.dataset.unit==='11.4'?2:0)
   room.showModal()
   room.scrollTop=0
  })
 }
}
