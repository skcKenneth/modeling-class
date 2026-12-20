// All payoffs are classroom examples. Keep this function self-contained for the offline HTML.
export function strategyBoard(root,stopDeck=()=>{}){
 const modal=root.querySelector('#strategy-room')
 const page=modal.tagName!=='DIALOG'
 const q=s=>modal.querySelector(s), all=s=>[...modal.querySelectorAll(s)]
 const pair=(z,e)=>z+'<span lang="en">'+e+'</span>'
 const n=x=>String(+x.toFixed(5)).replace('-','−')
 const options=(items,attr)=>items.map((s,i)=>'<button data-'+attr+'="'+i+'">'+s+'</button>').join('')
 const pressed=(attr,k)=>all('[data-'+attr+']').forEach((v,i)=>v.setAttribute('aria-pressed',String(i===k)))
 const tracks=['saddle','mix','sequence','nature']
 const buttons=['純策略 · Pure','混合 · Mix','規律 · Pattern','自然 · Nature']
 const titles=[
 ['雙方都願意留下嗎？','Would both players stay?'],
 ['隨機選路能保住多少分？','What can randomising guarantee?'],
 ['各走一半，對手還猜得到嗎？','Half on each route. Still predictable?'],
 ['天氣有策略嗎？','Does the weather have a strategy?']]
 const intro=[
 ['尋寶隊選上路或下路，守方同時選左或右。格內是尋寶隊得分。尋寶隊要高分，守方要低分。','The searcher picks a route as the guard chooses a side. Cells show the searcher’s score. The searcher wants more, the guard less.'],
 ['守左或右時，上路得 (3, −1)，下路得 (−2, 2)。雙方獨立抽籤，對手看不到本輪結果。','Against left or right, upper pays (3, −1) and lower (−2, 2). Players draw independently without seeing each other’s draw.'],
 ['守方第一輪守右。之後每次都猜尋寶隊會換路，猜上路便守右，猜下路便守左。','The guard starts on the right and then predicts a switch every round. A predicted upper route means guarding right, a lower route means guarding left.'],
 ['八個同樣大小的攤位先選位置。當天全場天氣相同。分數可相加，沒有額外搬遷成本。','Place eight equal stands before the weather is known. They share the same weather. Scores add and there are no relocation costs.']]
 const token=(s,i,label)=>'<button data-'+s+'="'+i+'">'+label+'</button>'
 const parts=(caption,en,key,max,step,value)=>'<label class="sg-range"><span>'+caption+' · '+en+' <b data-out="'+key+'"></b></span><input data-input="'+key+'" type="range" min="0" max="'+max+'" step="'+step+'" value="'+value+'"></label>'
 const card=(z,e,v)=>'<div><b>'+n(v)+'</b>'+pair(z,e)+'</div>'
 const line=(z,e)=>'<p>'+pair(z,e)+'</p>'
 const cellName=(i,en)=>en?['Upper left','Upper right','Lower left','Lower right'][i]:['上左','上右','下左','下右'][i]
 const chart='<svg class="sg-chart" viewBox="0 0 465 292" role="img"></svg>'
 const actions='<div class="sg-controls"><button data-once>下一步 · Step →</button><button data-play>▶ 播放 · Play</button><button data-back>重來 · Replay</button></div>'
 modal.innerHTML=`<div class="sg-bar">
  <strong>${pair('尋寶攻防','Route and guard')}</strong>
  <button data-reset-game>還原 · Reset</button>
  <button data-finish>${page?'全螢幕 · Fullscreen':'返回 · Back'}</button>
 </div>
 <nav class="sg-options" aria-label="示範 · Activities">${buttons.map((s,i)=>'<button id="'+tracks[i]+'" data-game="'+i+'">0'+(i+1)+'　'+s+'</button>').join('')}</nav>
 <div class="sg-body">
 <h2></h2>
 <div class="sg-stage" data-station-game="0">
  <div>
   <div class="sg-controls">${options(['尋寶 · Hunt','單一 · One','平手 · Ties'],'matrix')}</div>
   <div class="sg-matrix">
    <small>得分<br>Score</small><span>守左<br>Left</span><span>守右<br>Right</span>
    <span>上路<br>Upper</span>${token('square',0,'')}${token('square',1,'')}
    <span>下路<br>Lower</span>${token('square',2,'')}${token('square',3,'')}
    <div class="sg-marker" aria-hidden="true"></div>
   </div>
   <label class="sg-drop"><input type="checkbox" data-weak> 暫去左列 · Hide the left column</label>
   ${actions}
  </div>
  <div>
   ${line(...intro[0])}
   <div class="sg-signal" role="status" data-move></div>
   <div class="sg-history" data-history></div>
   ${line('點選任意格，找出只換一方就能改善的走法。每一步只換一方。','Pick any cell. Look for a player who can improve by switching alone. Move one player at a time.')}
  </div>
 </div>
 <div class="sg-stage" data-station-game="1">
  <div>
   <div class="sg-controls">${options(['尋寶隊 p · Searcher','守方 q · Guard'],'axis')}</div>
   ${chart}
   <div class="sg-key"></div>
   <div class="sg-controls"><button data-scan>▶ 掃描 · Sweep</button><button data-cross>找交點 · Intersection</button></div>
  </div>
  <div>
   ${line(...intro[1])}
   ${parts('上路概率','Upper','upper',16,1,4)}
   ${parts('守左概率','Left','left',16,1,10)}
   <div class="sg-cards" data-range></div>
   <div class="sg-signal" role="status" data-gap></div>
  </div>
 </div>
 <div class="sg-stage" data-station-game="2">
  <div>
   <div class="sg-controls">${options(['交替 · Alternate','成對 · Pairs','另一列 · Another'],'order')}</div>
   <div class="sg-rounds" role="group" aria-label="八輪記錄 · Eight rounds"></div>
   ${actions}
   <div class="sg-signal" data-turn role="status"></div>
  </div>
  <div>
   ${line(...intro[2])}
   <div class="sg-cards" data-sequence></div>
   ${line('每列都有四次上路、四次下路。預測哪列最吃虧。每輪先說守方會揀哪邊，再揭曉。','Each sequence has four upper and four lower routes. Predict which will fare worst. Before each reveal, name the side the guard will choose.')}
  </div>
 </div>
 <div class="sg-stage" data-station-game="3">
  <div>
   <div class="sg-controls">${options(['義賣 · Fair','雨具 · Rain gear'],'contract')}</div>
   <div class="sg-booths" role="img"></div>
   <strong data-per-stand></strong>
   <div class="sg-climate"></div>
   <div class="sg-controls"><button data-floor>保底最高 · Best floor</button><button data-mean>平均最高 · Best mean</button></div>
  </div>
  <div>
   ${line(...intro[3])}
   <div data-deal></div>
   ${parts('露天攤位','Outdoor stands','stands',8,1,4)}
   ${parts('下雨概率','Rain','rain',100,10,30)}
   <div class="sg-cards" data-weather></div>
   <div class="sg-signal" data-advice role="status"></div>
  </div>
 </div>
 <details class="sg-proof"><summary>逐步推導與追問 · Derivation and follow-up</summary><div data-working></div></details>
 </div>`
 let topic=0,mat=0,cell=0,axis=0,turn=0,order=0,contract=0,timer=0,trail=[0]
 const matrix=[[3,-1,-2,2],[3,1,0,-2],[4,4,4,1]]
 const cols=['左 · Left','右 · Right'], rows=['上 · Upper','下 · Lower']
 const sequences=[[0,1,0,1,0,1,0,1],[0,0,1,1,0,0,1,1],[1,0,0,1,0,1,1,0]]
 const pick=key=>q('[data-input="'+key+'"]')
 const active=()=>q('[data-station-game="'+topic+'"]')
 function set(key,value,display){
  pick(key).value=value
  q('[data-out="'+key+'"]').textContent=display
  pick(key).setAttribute('aria-valuetext',display)
 }
 function working(...pairs){q('[data-working]').innerHTML=pairs.map(a=>line(...a)).join('')}
 function stop(){
  clearInterval(timer);timer=0
  all('[data-play]').forEach(b=>b.textContent='▶ 播放 · Play')
  q('[data-scan]').textContent='▶ 掃描 · Sweep'
 }
 function best(i){
  const a=matrix[mat]
  if(a[i^2]>a[i])return i^2
  if(!q('[data-weak]').checked&&a[i^1]<a[i])return i^1
  return i
 }
 function pure(){
  const a=matrix[mat],drop=q('[data-weak]').checked
  q('.sg-drop').hidden=mat!==2
  pressed('matrix',mat)
  const fixed=[0,1,2,3].filter(i=>(!drop||i%2)&&best(i)===i)
  const next=best(cell)
  const cycle=trail.indexOf(cell)<trail.length-1
  const end=cycle||next===cell
  all('[data-square]').forEach((b,i)=>{
   b.disabled=drop&&i%2===0
   b.textContent=b.disabled?'—':n(a[i])
   b.setAttribute('aria-label',cellName(i,false)+' · '+cellName(i,true)+' '+b.textContent)
   b.setAttribute('aria-pressed',String(i===cell))
  })
  const marker=q('.sg-marker')
  marker.style.transform='translate('+(cell%2*100)+'%,'+Math.floor(cell/2)*100+'%)'
  const vertical=(cell^next)===2
  q('[data-move]').innerHTML=next===cell?pair(cellName(cell,false)+' 是鞍點。任一方單獨轉換都不會改善。',cellName(cell,true)+' is a saddle. Neither player can improve alone.'):
    cycle?pair('回到起點。這個迴圈走過全部四格，每格都可改善。','Back at the start. This loop visits all four cells, each with an improving move.'):
    pair(cellName(cell,false)+'　'+(vertical?'尋寶隊換路可加分':'守方換邊可壓低得分')+'。下一格由 '+n(a[cell])+' 變為 '+n(a[next])+'。',cellName(cell,true)+'. '+(vertical?'Change route to raise':'Change side to lower')+' the score from '+n(a[cell])+' to '+n(a[next])+'.')
  q('[data-history]').innerHTML=trail.map(i=>'<b>'+cellName(i,false)+' '+n(a[i])+'<span lang="en">'+cellName(i,true)+'</span></b>').join('<i>→</i>')
  active().querySelector('[data-once]').disabled=end
  active().querySelector('[data-play]').disabled=end
  if(end)stop()
  const low=[0,2].map(i=>drop?a[i+1]:Math.min(a[i],a[i+1]))
  const high=(drop?[1]:[0,1]).map(i=>Math.max(a[i],a[i+2]))
  const lower=Math.max(...low),upper=Math.min(...high)
  const both=low.join(', ')+') = '+lower+',   U = min('+high.join(', ')+') = '+upper
  working(['先逐行取最低分，再逐列取最高分。行方能保住的下界與守方能壓至的上界是 L = max('+both+'。','Take each row minimum and each column maximum. The lower and upper bounds are L = max('+both+'.'],
   ['鞍點既是本行最低，也是本列最高。'+(fixed.length?'符合條件的格為 '+fixed.map(i=>cellName(i,false)).join('、')+'。':'兩界不同，沒有純策略鞍點。'),'A saddle is a row minimum and a column maximum. '+(fixed.length?'Matching cells are '+fixed.map(i=>cellName(i,true)).join(', ')+'.':'Different bounds rule out a pure saddle.')],
   mat===2?['守方選右永不比選左差，有時更好。移去左列後，值仍是 4，但上左這個原有均衡也消失。還原後檢查兩個平手。','Right is never worse for the guard and is sometimes better. Dropping left keeps the value 4 but removes the upper-left equilibrium. Restore the column to see both ties.']:
    ['若兩方都能改善，示範先讓尋寶隊走。逐格試一次，誰先改會影響鞍點的定義嗎？','When both players can improve, the searcher moves first in this demonstration. Check every cell. Does move order affect the definition of a saddle?'])
 }
 function chartBasis(){
  const raw=axis?[[0,-1,1,3],[0,2,1,-2]]:[[0,-2,1,3],[0,2,1,-1]]
  const x=t=>50+380*t,y=v=>171-41*v
  const path=(u,v,w,z)=>'M'+x(u)+' '+y(v)+'L'+x(w)+' '+y(z)
  const pivot=axis?3/8:1/2
  q('.sg-chart').innerHTML=
   [-2,-1,0,1,2,3].map(v=>'<path class="'+(v===0?'zero':'rule')+'" d="'+path(0,v,1,v)+'"/><text text-anchor="end" x="38" y="'+(y(v)+6)+'">'+n(v)+'</text>').join('')+
   [0,1,2,3,4].map(i=>'<text text-anchor="middle" x="'+x(i/4)+'" y="279">'+i*25+'%</text>').join('')+
   '<text x="430" y="22" text-anchor="end">得分 · Score</text><text x="50" y="22">'+(axis?'守左概率 q · Guard left':'上路概率 p · Upper route')+'</text>'+
   raw.map((r,i)=>'<path class="fn fn'+i+'" d="'+path(...r)+'"/>').join('')+
   '<path class="envelope" d="'+path(0,axis?2:-2,pivot,.5)+path(pivot,.5,1,axis?3:-1)+'"/>'+
   '<g data-cursor><path d="M0 40V255"/><circle r="8"/><rect x="-7" width="14" height="14"/></g>'
 }
 function mix(){
  const a=+pick('upper').value, b=+pick('left').value,p=a/16,g=b/16
  set('upper',a,a+'/16 = '+n(p*100)+'%')
  set('left',b,b+'/16 = '+n(g*100)+'%')
  const left=5*p-2,right=2-3*p,upper=4*g-1,lower=2-4*g
  const low=Math.min(left,right),high=Math.max(upper,lower)
  const mean=g*left+(1-g)*right
  const v=axis?[upper,lower]:[left,right]
  const label=axis?rows:cols
  pressed('axis',axis)
  const chart=q('.sg-chart')
  const cursor=q('[data-cursor]')
  cursor.style.transform='translateX('+(50+380*(axis?g:p))+'px)'
  cursor.querySelector('circle').style.transform='translateY('+(171-41*v[0])+'px)'
  cursor.querySelector('rect').style.transform='translateY('+(164-41*v[1])+'px)'
  const desc=label[0]+' '+n(v[0])+', '+label[1]+' '+n(v[1])
  chart.setAttribute('aria-label',desc+' · '+(axis?'上界 Upper bound '+n(high):'下界 Lower bound '+n(low)))
  q('.sg-key').innerHTML='<b>● '+label[0]+'　'+n(v[0])+'</b><b>■ '+label[1]+'　'+n(v[1])+'</b>'+
   '<span>━ '+(axis?'較高者 · Higher':'較低者 · Lower')+'</span>'
  q('[data-range]').innerHTML=card('保底','Floor',low)+card('期望','Mean',mean)+card('上界','Ceiling',high)
  q('[data-gap]').innerHTML=low===high?
   pair('兩界在 0.5 分相合。任何一方單獨改策略都不會改善期望。','The bounds meet at 0.5. Neither player can improve the expectation alone.'):
   pair('兩界相差 '+n(high-low)+' 分。'+(axis?'守方要壓低較高一條線。':'尋寶隊要抬高較低一條線。'),'The gap is '+n(high-low)+'. '+(axis?'The guard minimises the higher line.':'The searcher maximises the lower line.'))
  working(
   ['守左時期望 3p − 2(1 − p) = 5p − 2。守右時為 −p + 2(1 − p) = 2 − 3p。兩線一升一降，較低者在交點 p = 1/2 達到最高。','Against left the mean is 3p − 2(1 − p) = 5p − 2. Against right it is −p + 2(1 − p) = 2 − 3p. The rising and falling lines make the lower one highest at p = 1/2.'],
   ['若守左概率為 q，上路得 4q − 1，下路得 2 − 4q。較高者在 q = 3/8 達到最低。對手任意混合都只是兩數的加權平均。','If the guard goes left with probability q, upper pays 4q − 1 and lower pays 2 − 4q. Their maximum is lowest at q = 3/8. A mixed reply is a weighted average of the two numbers.'],
   ['當前期望為 q × ('+n(left)+') + (1 − q) × ('+n(right)+') = '+n(mean)+'。平均保證不代表每輪都拿到 0.5 分。試固定 p = 1/2，只改 q。','The current mean is q × ('+n(left)+') + (1 − q) × ('+n(right)+') = '+n(mean)+'. A mean guarantee need not hold for one play. Fix p = 1/2 and vary only q.'])
 }
 function pattern(){
  const seq=sequences[order]
  pressed('order',order)
  const trials=seq.map((r,i)=>{
   const guess=i?1-seq[i-1]:0
   const col=1-guess
   return {r,col,correct:r===guess,score:matrix[0][2*r+col]}
  })
  const seen=trials.slice(0,turn)
  const hits=seen.filter(t=>t.correct).length
  const total=seen.reduce((s,t)=>s+t.score,0)
  q('.sg-rounds').innerHTML=trials.map((t,i)=>'<div class="'+(i<turn?'sg-open ':'')+(i===turn-1?'sg-now':'')+'"><small>第 '+(i+1)+' 輪 · '+(i+1)+'</small>'+
   (i<turn?'<b>'+rows[t.r]+'</b><span>'+cols[t.col]+'</span><strong>'+n(t.score)+'</strong>':'<strong>?</strong>')+'</div>').join('')
  q('[data-sequence]').innerHTML=card('已揭','Revealed',turn)+card('猜中','Correct',hits)+card('總分','Total',total)

  q('[data-turn]').innerHTML=turn===8?
   pair('每輪平均 '+n(total/8)+' 分。換一列，再比較。','Mean '+n(total/8)+' per play. Change the sequence to compare.'):
   pair('第 '+(turn+1)+' 輪。根據規則及過去的走法，守方會守哪邊？先寫下來再揭曉。','Round '+(turn+1)+'. Predict the guard’s side using the rule and past moves. Write it down before revealing.')
  active().querySelector('[data-once]').disabled=turn===8
  active().querySelector('[data-play]').disabled=turn===8
  if(turn===8)stop()
  working(
   ['這三列是預先編排的例子。猜中上路得 −1，猜中下路得 −2，猜錯時上路得 3、下路得 2。所有分數都從尋寶隊角度記錄。','These are prearranged sequences. Correct predictions yield −1 on upper and −2 on lower. Misses yield 3 on upper and 2 on lower. All are searcher scores.'],
   ['交替那列每次都被猜中，平均 (−1 − 2)/2 = −1.5。若每輪獨立用公平硬幣選路，已知過去也不改變下一輪上路概率。','Every alternating move is predicted, giving (−1 − 2)/2 = −1.5. With an independent fair coin each round, the past does not change the next upper probability.'],
   ['對這位只看過去的守方，用公平硬幣時守左期望 (3 − 2)/2 = 0.5，守右也是 (−1 + 2)/2 = 0.5。八輪剛好各走四次，足以證明獨立嗎？','Against this history-based guard, a fresh fair coin gives (3 − 2)/2 = 0.5 against left and (−1 + 2)/2 = 0.5 against right. Do four of each route in eight plays prove independence?'])
 }
 const terms=[[[100,-50],[40,40]],[[12,0],[4,8]]]
 function scores(k){
  const p=+pick('rain').value
  const [outside,inside]=terms[contract]
  const [dry,wet]=outside.map((v,i)=>(k*v+(8-k)*inside[i])/8)
  return {k,dry,wet,floor:Math.min(dry,wet),mean:((100-p)*dry+p*wet)/100}
 }
 function optimal(key){
  const grid=Array.from({length:9},(_,i)=>scores(i)[key])
  return grid.map((v,i)=>v===Math.max(...grid)?i:-1).filter(i=>i>=0)
 }
 function nature(){
  const k=+pick('stands').value,p=+pick('rain').value
  set('stands',k,k+' / 8')
  set('rain',p,p+'%')
  pressed('contract',contract)
  const {dry,wet,floor,mean}=scores(k)
  q('[data-deal]').innerHTML=contract?
   pair('每攤淨分（晴、雨）為露天 (12, 0)、室內 (4, 8)。','Per stand (dry, wet) outside scores (12, 0), inside (4, 8).'):
   pair('每攤淨收益（晴、雨）為露天 (100, −50)、室內 (40, 40) 元。','Per stand (dry, wet) outside earns (100, −50), inside (40, 40) dollars.')
  q('.sg-booths').setAttribute('aria-label','露天 · Outside '+k+'　室內 · Inside '+(8-k))
  all('.sg-booths b').forEach((b,i)=>{b.classList.toggle('sg-out',i<k);b.innerHTML=i<k?'露<br>O':'室<br>I'})
  q('[data-per-stand]').textContent=contract?'每攤平均分 · Score per stand':'每攤平均淨收益（元） · Net earnings per stand ($)'
  const climate=q('.sg-climate')
  const origin=contract?0:100/3,span=contract?12:150
  climate.style.setProperty('--base',origin+'%')
  all('.sg-climate div').forEach((node,i)=>{
   const v=i?wet:dry
   const bar=node.querySelector('i')
   bar.style.left=(origin+100*Math.min(0,v)/span)+'%'
   bar.style.width=100*Math.abs(v)/span+'%'
   bar.classList.toggle('debit',v<0)
   node.querySelector('strong').textContent=n(v)
  })
  const f=optimal('floor'),m=optimal('mean')
  const show=(sol,en)=>sol.length===9?(en?'all':'全部'):sol.join(', ')
  q('[data-weather]').innerHTML=card('每攤保底','Floor',floor)+card('每攤期望','Mean',mean)
  q('[data-advice]').innerHTML=pair('最佳露天攤數　按保底 '+show(f,false)+'，按期望 '+show(m,false)+'。','Best outdoor counts by floor '+show(f,true)+', by mean '+show(m,true)+'.')
  const [o,i]=terms[contract]
  working(
   ['每攤平均晴天為 ('+k+' × '+o[0]+' + '+(8-k)+' × '+i[0]+') ÷ 8 = '+dry+'，雨天為 ('+k+' × ('+o[1]+') + '+(8-k)+' × '+i[1]+') ÷ 8 = '+wet+'。','Per stand, dry gives ('+k+' × '+o[0]+' + '+(8-k)+' × '+i[0]+') ÷ 8 = '+dry+'. Wet gives ('+k+' × ('+o[1]+') + '+(8-k)+' × '+i[1]+') ÷ 8 = '+wet+'.'],
   ['取兩值較小者，當作兩種天氣都要防備的保底。即使預報為 0% 或 100%，這裏仍用兩種天氣做壓力測試。期望則為 ('+(100-p)+' × '+dry+' + '+p+' × ('+wet+')) ÷ 100 = '+mean+'。','The smaller outcome is a floor across both weather scenarios. This stress test retains both even with a 0% or 100% forecast. The mean is ('+(100-p)+' × '+dry+' + '+p+' × ('+wet+')) ÷ 100 = '+mean+'.'],
   contract?['若 k 個攤位在露天，晴天每攤 4 + k，雨天 8 − k。在 k = 2 相等，較小者最高為 6。若只能放一個攤位，抽籤和實際分配有何不同？','With k outdoors, dry pays 4 + k per stand and wet pays 8 − k. They meet at k = 2 with best floor 6. How would a lottery over one stand differ from an actual split?']:
   ['這裏的最壞天氣代表你採用的防備範圍。天氣沒有看過你的選擇。若預報可信，為甚麼期望準則可能給另一個答案？','The worst weather describes the scenarios you protect against. Weather does not observe the choice. Why might a reliable forecast favour a different decision?'])
 }
 function draw(){[pure,mix,pattern,nature][topic]()}
 function show(k){
  stop()
  topic=k
  pressed('game',topic)
  all('[data-station-game]').forEach((s,i)=>s.hidden=i!==k)
  q('h2').innerHTML=pair(...titles[k])
  q('details').open=false
  if(k===1)chartBasis()
  draw()
 }
 function begin(){
  stop()
  cell=q('[data-weak]').checked?1:0
  trail=[cell]
  turn=0
  draw()
 }
 function advance(){
  if(topic===0){cell=best(cell);trail.push(cell)}
  if(topic===2)turn=Math.min(8,turn+1)
  draw()
 }
 function choose(i){
  stop()
  axis=i
  chartBasis()
  mix()
 }
 function sweep(){
  if(timer){stop();return}
  const key=pick(axis?'left':'upper')
  key.value=0
  mix()
  q('[data-scan]').textContent='Ⅱ 暫停 · Pause'
  timer=setInterval(()=>{
   key.value=+key.value+1
   mix()
   if(+key.value>=16)stop()
  },450)
 }
 function restore(){
  mat=0;order=0;axis=0;contract=0
  q('[data-weak]').checked=false
  all('[data-input]').forEach(r=>r.value=r.defaultValue)
  cell=0;trail=[0];turn=0
  show(topic)
 }
 q('.sg-booths').innerHTML='<b></b>'.repeat(8)
 q('.sg-climate').innerHTML=['晴 · Dry','雨 · Wet'].map(s=>'<div>'+s+'<span><i></i></span><strong></strong></div>').join('')
 all('[data-game]').forEach((b,i)=>b.onclick=()=>show(i))
 all('[data-matrix]').forEach((b,i)=>b.onclick=()=>{mat=i;q('[data-weak]').checked=false;begin()})
 all('[data-square]').forEach((b,i)=>b.onclick=()=>{stop();cell=i;trail=[i];pure()})
 all('[data-order]').forEach((b,i)=>b.onclick=()=>{order=i;begin()})
 q('[data-weak]').onchange=begin
 all('[data-once]').forEach(b=>b.onclick=()=>{stop();advance()})
 all('[data-back]').forEach(b=>b.onclick=begin)
 all('[data-play]').forEach(b=>b.onclick=()=>{
  if(timer){stop();return}
  b.textContent='Ⅱ 暫停 · Pause'
  timer=setInterval(advance,1450)
 })
 all('[data-axis]').forEach((b,i)=>b.onclick=()=>choose(i))
 all('[data-input]').forEach((r,i)=>r.oninput=()=>{
  stop()
  if(topic===1&&axis!==i)choose(i)
  else draw()
 })
 q('[data-scan]').onclick=sweep
 q('[data-cross]').onclick=()=>{
  stop();pick(axis?'left':'upper').value=axis?6:8;mix()
 }
 all('[data-contract]').forEach((b,i)=>b.onclick=()=>{contract=i;nature()})
 for(const key of ['floor','mean'])q('[data-'+key+']').onclick=()=>{
  const list=optimal(key)
  const k=+pick('stands').value
  pick('stands').value=list.includes(k)?list[(list.indexOf(k)+1)%list.length]:list[0]
  nature()
 }
 q('[data-reset-game]').onclick=restore
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 if(page){
  const wide=q('[data-finish]')
  wide.hidden=!document.fullscreenEnabled
  wide.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
  document.onfullscreenchange=()=>wide.textContent=document.fullscreenElement?'退出 · Exit':'全螢幕 · Fullscreen'
  const linked=()=>show(Math.max(0,tracks.indexOf(location.hash.slice(1))))
  window.addEventListener('hashchange',linked)
  linked()
 }else{
  modal.onclose=()=>{stop();root.append(modal)}
  modal.addEventListener('keydown',e=>e.stopPropagation())
  q('[data-finish]').onclick=()=>modal.close()
  document.querySelectorAll('[data-strategy]').forEach(b=>b.onclick=()=>{
   stopDeck()
   if(!root.contains(b))b.after(modal)
   show(root.dataset.unit==='11.1'?3:0)
   modal.showModal()
   modal.scrollTop=0
  })
 }
}
