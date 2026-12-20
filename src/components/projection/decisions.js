// Two existing classroom examples. All cohorts and amounts are simulated.
export function decisionLab(root,stopDeck) {
  const modal=root.querySelector('#decisions')
  const q=s=>modal.querySelector(s)
  const all=s=>modal.querySelectorAll(s)
  const start={'7.1':0,'11.1':1,'11.2':2}[root.dataset.unit]??0
  const bi=(zh,en)=>zh+'<span lang="en">'+en+'</span>'
  const amount=n=>Number(n.toFixed(2)).toString().replace('-','−')
  const rate=(n,d)=>d?amount(100*n/d)+'%':'—'
  const label=(zh,en,x)=>'<span>'+zh+' · '+en+'</span><b>'+x+'</b>'
  const range=(id,zh,en,max,step,value)=>`<label class="choice-range">
    <span>${zh} · ${en} <b data-val="${id}"></b></span>
    <input type="range" data-n="${id}" min="0" max="${max}" step="${step}" value="${value}"></label>`
  const choices=['條件 · Given','場地 · Venue','預報 · Forecast']
  const roll=['雨天加場 · Wet + extra','雨天不加 · Wet only','無雨加場 · Dry + extra','無雨不加 · Dry only']
  const count0=[6,2,1,11]
  const prompts=[
    ['活動要加場的日子中，有幾多天下雨？','Among days needing extra space, how often did it rain?'],
    ['如果一定要先訂場，應該揀邊度？','Which venue would you book before knowing the weather?'],
    ['先收預報，再決定場地。最多值得付幾多？','See the forecast before booking. What is it worth?']
  ]
  const tabs=choices.map((c,i)=>`<button data-topic="${i}">0${i+1}　${c}</button>`).join('')
  const filters=['所有日子 · All','只看雨天 · Wet','只看加場 · Extra','只看無雨 · Dry']
  const controls=(items,key)=>items.map((v,i)=>`<button data-${key}="${i}">${v}</button>`).join('')
  const cashNote=bi('晴天露天賺 100 元，雨天蝕 50 元。室內無論天氣都賺 40 元。','Outside earns $100 if dry and loses $50 in rain. Indoors earns $40 in either state.')
  const node=(name,x,y,w,h)=>`<g data-node="${name}" transform="translate(${x},${y})"><rect width="${w}" height="${h}" x="${-w/2}" y="${-h/2}" rx="10"/><text y="-5"></text><text y="19"></text></g>`
  modal.innerHTML=`
   <div class="choice-bar"><strong id="decision-title">校園活動 · Campus events</strong><button data-reset>還原 · Reset</button><button data-exit>返回 · Return ×</button></div>
   <div class="choice-tabs">${tabs}</div>
   <div class="choice-wrap">
    <div class="choice-question"></div>
    <div class="choice-grid">
     <div>
      <div data-topic-panel="0">
       <div class="choice-filters">${controls(filters,'filter')}</div>
       <div class="choice-dots" role="img"></div>
       <div class="choice-caption">${bi('每格代表一天。雨滴代表落雨，「＋」代表需要加場。灰格不計入分母。','Each tile is one day. A drop marks rain and + means extra space. Grey tiles are excluded from the denominator.')}</div>
      </div>
      <div data-topic-panel="1">
       <div class="choice-key"><b>━ 露天 · Outside</b><b>┅ 室內 · Indoors</b></div>
       <svg class="choice-plot" viewBox="0 0 580 320" role="img" aria-label="雨天概率和期望收益 · Rain probability and expected gain">
        ${[-50,0,40,100].map(v=>`<path d="M66 ${190-1.5*v}H540" class="gridline"/><text x="55" y="${196-1.5*v}" text-anchor="end">${v}</text>`).join('')}
        ${[0,20,40,60,80,100].map(v=>`<text x="${66+v*4.74}" y="293" text-anchor="middle">${v}%</text>`).join('')}
        <text x="64" y="21">$　期望 · Expected</text>
        <path d="M66 130H540" class="flat"/><path d="M66 40L540 265" class="risk"/>
        <path d="M255.6 130V266" class="breakpoint"/><circle cx="255.6" cy="130" r="7" class="tie"/>
        <g data-trace><path d="M0 32V265" class="cursor"/><rect x="-7" y="123" width="14" height="14" class="safe"/><circle data-moving r="8" class="current"/></g>
       </svg>
       <div class="choice-caption">${bi('橫軸是雨天概率。拖動滑桿，觀察圓點與方點在哪裏重疊。','The horizontal axis is rain probability. Slide to find where the circle meets the square.')}</div>
      </div>
      <div data-topic-panel="2">
       <div class="choice-key"><b>100 天 · Days</b><b data-step></b></div>
       <svg class="choice-tree" viewBox="0 0 600 304" role="img" aria-label="由預報到天氣的四個分支 · Four branches from forecast to weather">
         <g data-connect="1"><path d="M120 152C166 152 145 77 201 77"/><path d="M120 152C166 152 145 227 201 227"/></g>
         <g data-connect="2"><path d="M361 77C394 77 399 37 441 37"/><path d="M361 77C394 77 399 111 441 111"/><path d="M361 227C394 227 399 191 441 191"/><path d="M361 227C394 227 399 265 441 265"/></g>
         ${node('all',64,152,112,72)}${node('warn',281,77,160,66)}${node('quiet',281,227,160,66)}
         ${['wr','wd','qr','qd'].map((k,i)=>node(k,518,[37,111,191,265][i],154,62)).join('')}
       </svg>
       <div class="choice-flow"><button data-prev>← 上一步 · Back</button><button data-play>▶ 播放 · Play</button><button data-next>下一步 · Next →</button></div>
       <div class="choice-caption" data-story aria-live="polite"></div>
      </div>
     </div>
     <div class="choice-panel">
       <div data-topic-panel="0">
         <div class="choice-counts">${roll.map((name,i)=>`<div>${name}<div class="choice-pm"><button data-down-day="${i}" aria-label="減少 · Reduce ${name}">−</button><b data-count="${i}"></b><button data-up-day="${i}" aria-label="增加 · Add ${name}">＋</button></div></div>`).join('')}</div>
         <button data-double>天數加倍 · Double the counts</button>
       </div>
       <div data-weather>
        <div class="choice-caption">${cashNote}</div>
        ${range('rain','雨天概率','Rain',100,10,30)}
        <div data-topic-panel="1"><label class="choice-cap"><input type="checkbox" data-cap> 最多蝕 30 元 · Limit losses to $30</label></div>
        <div data-topic-panel="2">
          ${range('hit','雨天發警告','Alert if wet',100,10,80)}
          ${range('false','晴天發警告','Alert if dry',100,10,20)}
          ${range('fee','預報費','Forecast fee',50,.2,10)}
        </div>
       </div>
       <div class="choice-result" aria-live="polite"></div>
     </div>
    </div>
    <div class="choice-why"><button data-why aria-expanded="false">睇推導 · Show working</button><div data-math hidden></div></div>
   </div>`
  let topic=start,filter=2,counts=count0.slice(),step=0,timer=null
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const state=k=>Number(q('[data-n="'+k+'"]').value)
  const status=(zh,en)=>'<div class="choice-verdict">'+bi(zh,en)+'</div>'
  const result=(zh,en,x)=>'<div class="choice-pair">'+label(zh,en,x)+'</div>'
  const on=(key,i)=>all('[data-'+key+']').forEach(btn=>btn.setAttribute('aria-pressed',String(Number(btn.dataset[key])===i)))
  function days(){
    const [a,b,c,d]=counts
    const ask=[
      ['所有日子中，有幾多日需要加場？','How often did we need extra space overall?'],
      ['落雨的日子中，有幾多日需要加場？','Among rainy days, how often did we need extra space?'],
      prompts[0],
      ['無雨的日子中，有幾多日需要加場？','Among dry days, how often did we need extra space?']
    ]
    q('.choice-question').innerHTML=bi(...ask[filter])
    const n=a+b+c+d
    const sets=[[0,1,2,3],[0,1],[0,2],[2,3]][filter]
    const den=sets.reduce((sum,k)=>sum+counts[k],0)
    const num=filter===3?c:filter===0?a+c:a
    const title=['加場 · Extra','加場｜雨 · Extra given wet','雨｜加場 · Wet given extra','加場｜晴 · Extra given dry'][filter]
    const tiles=q('.choice-dots')
    if(tiles.dataset.counts!==counts.join(',')){
      tiles.dataset.counts=counts.join(',')
      tiles.innerHTML=counts.map((m,k)=>Array.from({length:m},()=>`<i data-event="${k}" title="${roll[k]}">${k<2?'<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M12 1Q22 14 22 18A10 10 0 0 1 2 18Q2 14 12 1Z"/></svg>':'☀'}${k%2?'':'<b>+</b>'}</i>`).join('')).join('')||'0'
    }
    tiles.classList.toggle('many',n>28)
    tiles.setAttribute('aria-label',roll.map((v,i)=>v+' '+counts[i]).join(', '))
    all('[data-event]').forEach(t=>t.classList.toggle('excluded',!sets.includes(+t.dataset.event)))
    on('filter',filter)
    counts.forEach((v,i)=>{
      q('[data-count="'+i+'"]').textContent=v
      q('[data-down-day="'+i+'"]').disabled=!v
      q('[data-up-day="'+i+'"]').disabled=n>=50
    })
    q('[data-double]').disabled=n>25||!n
    q('.choice-result').innerHTML=result('樣本','Days',n)+result('保留','Kept',den)+
      (den?status(title,num+' / '+den+' = '+rate(num,den)):status('條件中沒有日子，比例未定義。','No days qualify. This ratio is undefined.'))
    q('[data-math]').innerHTML=bi('先選分母，再數其中符合要求的日子。加場的雨天一共 '+a+' 日。雨天內加場的比例為 '+rate(a,a+b)+'，加場日內下雨的比例為 '+rate(a,a+c)+'。破折號表示分母為零。','Select the denominator first. On '+a+' days it rained and extra space was needed. Extra given rain is '+rate(a,a+b)+'. Rain given extra is '+rate(a,a+c)+'. A dash indicates a zero denominator.')
  }
  function venue(){
    const p=state('rain'),out=100-1.5*p, cap=q('[data-cap]').checked
    const ban=cap&&p>0
    q('[data-trace]').setAttribute('transform','translate('+(66+4.74*p)+' 0)')
    q('[data-moving]').setAttribute('cy',190-1.5*out)
    q('.choice-plot').classList.toggle('blocked',ban)
    q('.choice-result').innerHTML=result('露天期望','Outside','$'+amount(out))+result('室內期望','Indoors','$40')+
     (ban?status('有機會蝕 50 元，露天超出限額。選室內。','The possible $50 loss exceeds the cap. Choose indoors.'):
     out===40?status('兩個場地期望相同。','Both venues tie in expectation.'):
     out>40?status('露天期望較高。','Outside has the higher expectation.'):status('室內期望較高。','Indoors has the higher expectation.'))
    const prob=p/100
    const work='100 × (1 − '+prob+') − 50 × '+prob+' = '+amount(out)
    const regrets='90p = '+amount(.9*p)+'　·　60(1 − p) = '+amount(.6*(100-p))
    q('[data-math]').innerHTML=bi('設雨天概率為 p。露天期望為 '+work+' 元。令 100 − 150p = 40，得 p = 0.4。忽略限額時，露天與室內的期望後悔分別為 '+regrets+' 元。虧損限額只考慮概率大於零的情境。','Let p be the chance of rain. Expected outdoor gain in dollars is '+work+'. Setting 100 − 150p = 40 gives p = 0.4. Without the cap, expected regrets in dollars outside and indoors are '+regrets+', respectively. The cap only considers outcomes with positive probability.')
  }
  function forecast(){
    const wet=state('rain'),dry=100-wet,fee=state('fee')
    // Day counts are integers on this 10 percentage point grid.
    const wr=wet*state('hit')/100,wd=dry*state('false')/100
    const choose=(w,d)=>{
      const n=w+d, a=100*d-50*w, b=40*n
      return {n,w,d,a,b,value:Math.max(a,b),name:!n?'—':a>b?'露天 Out':a<b?'室內 In':'平手 Tie'}
    }
    const first=choose(wr,wd),second=choose(wet-wr,dry-wd),base=choose(wet,dry)
    const free=first.value+second.value, added=free-base.value, cost=Math.round(fee*100)
    const text=(k,a,b,visible=true)=>{
      const g=q('[data-node="'+k+'"]')
      g.classList.toggle('dim',!visible)
      g.querySelector('text').textContent=a
      g.lastChild.textContent=visible?b:'?'
    }
    text('all',step<4?'共 · Total':'每日 · Day',step<4?'100':'$'+amount(free/100))
    for(const [k,title,br] of [['warn','警告 · Alert',first],['quiet','無警告 · No alert',second]]){
      text(k,title,br.n+(step>=3?'  '+br.name:''),step>=1)
      q('[data-node="'+k+'"]').classList.toggle('preferred',step>=3&&br.n>0)
      q('[data-node="'+k+'"]').classList.toggle('empty',step>=1&&!br.n)
    }
    for(const [k,s,v] of [['wr','雨 · Wet',wr],['wd','晴 · Dry',wd],['qr','雨 · Wet',wet-wr],['qd','晴 · Dry',dry-wd]]){
      text(k,s,v,step>=2)
    }
    for(const [i,values] of [[1,[first.n,second.n]],[2,[wr,wd,wet-wr,dry-wd]]]){
      const holder=q('[data-connect="'+i+'"]')
      holder.classList.toggle('dim',step<i)
      holder.querySelectorAll('path').forEach((p,j)=>{
        p.style.strokeWidth=step<i?2:2+values[j]*.1
        p.classList.toggle('empty',step>=i&&!values[j])
        p.classList.toggle('carry',step===i||step===5-i)
        p.classList.toggle('reverse',step>2)
      })
    }
    const leaves=bi('警告組有雨 '+wr+' 天、無雨 '+wd+' 天。無警告組有雨 '+(wet-wr)+' 天、無雨 '+(dry-wd)+' 天。','Alert group (wet, dry) = ('+wr+', '+wd+'). No alert group (wet, dry) = ('+(wet-wr)+', '+(dry-wd)+').')
    q('.choice-tree').setAttribute('aria-label','預報分組 · Forecast groups'+(step>=2?' '+leaves.replace(/<[^>]+>/g,' '):''))
    q('[data-step]').textContent=(step+1)+' / 5'
    q('[data-prev]').disabled=!step
    q('[data-next]').disabled=step===4
    const story=[
      ['先估預報會否改變決定。這裏假設可以承擔虧損。','Predict whether the forecast changes the choice. Losses are allowed here.'],
      ['把 100 個模擬日按有、無警告分開。','Group 100 simulated days by the signal received.'],
      ['有警告時的雨率為 '+rate(first.w,first.n)+'，無警告時為 '+rate(second.w,second.n)+'。沒有日子的分支用「—」表示。','Rain rates are '+rate(first.w,first.n)+' on alert and '+rate(second.w,second.n)+' on days without an alert. A dash marks an empty branch.'],
      ['在每組選期望較高的場地，雨率高於 40% 就揀室內。','Choose within each group. Indoors wins above a 40% rain probability.'],
      ['把每個分支的最佳總收益加起來，再除以 100。根節點顯示未扣費的每日平均。','Add the best branch totals and divide by 100. The root shows the daily mean before the fee.']
    ]
    const action=(b,en)=>!b.n?'—':b.a===b.b?(en?'tie':'平手'):b.a>b.b?(en?'outside':'露天'):(en?'inside':'室內')
    const gain=amount((added-cost)/100)
    const summary=bi('警告 '+first.n+' 天，'+action(first,false)+'。無警告 '+second.n+' 天，'+action(second,false)+'。相對不買，扣費後每日增益為 '+gain+' 元。','Alert on '+first.n+' '+(first.n===1?'day':'days')+', '+action(first,true)+'. No alert on '+second.n+' '+(second.n===1?'day':'days')+', '+action(second,true)+'. Daily gain over no forecast after the fee is '+gain+' dollars.')
    q('[data-story]').innerHTML=bi(...story[step])+(step===2?leaves:step===4?summary:'')
    q('.choice-result').innerHTML=result('無預報','No forecast','$'+amount(base.value/100))+
      result('有預報，未扣費','Before fee',step===4?'$'+amount(free/100):'?')+
      result('最多願付','Value',step===4?'$'+amount(added/100):'?')+
      (step!==4?status('先預測，再逐步揭開。','Predict, then step through.'):
       added===cost?status('扣費後打和。','A tie after the fee.'):
       added>cost?status('買預報。淨增 '+amount((added-cost)/100)+' 元。','Buy it. Net gain $'+amount((added-cost)/100)+'.'):
       status('不買。購買會少 '+amount((cost-added)/100)+' 元。','Skip it. Buying costs $'+amount((cost-added)/100)+' in net value.'))
    const branch=(name,br)=>'<div>'+name+'　'+(br.n?'max(100 × '+br.d+' − 50 × '+br.w+', 40 × '+br.n+') = '+br.value:'0')+'</div>'
    const net='('+first.value+' + '+second.value+') ÷ 100 − '+fee+' = '+amount((free-cost)/100)
    q('[data-math]').innerHTML=leaves+branch('警告 · Alert',first)+branch('無警告 · No alert',second)+
      bi('先按收到的訊息各自選場地，才把總收益相加。沒有日子的分支貢獻為零。除以 100 後只扣一次預報費，每日淨額為 '+net+' 元。','Choose a venue for each observed signal before adding the totals. Empty branches contribute zero. Divide by 100 and subtract the fee once. Daily net gain in dollars is '+net+'.')
  }
  function stop(){
    clearInterval(timer)
    timer=null
    q('[data-play]').textContent=step===4?'↺ 重播 · Replay':'▶ 播放 · Play'
  }
  function draw(){
    on('topic',topic)
    all('[data-topic-panel]').forEach(e=>e.hidden=Number(e.dataset.topicPanel)!==topic)
    q('[data-weather]').hidden=topic===0
    q('.choice-question').innerHTML=bi(...prompts[topic])
    for(const k of ['rain','hit','false','fee'])q('[data-val="'+k+'"]').textContent=k==='fee'?'$'+state(k):state(k)+'%'
    if(topic===0)days()
    if(topic===1)venue()
    if(topic===2)forecast()
    if(!timer)stop()
  }
  function hideWork(){
    q('[data-why]').setAttribute('aria-expanded','false')
    q('[data-math]').hidden=true
  }
  all('[data-topic]').forEach(btn=>btn.onclick=()=>{
    stop();hideWork();topic=+btn.dataset.topic;draw()
  })
  all('[data-filter]').forEach(btn=>btn.onclick=()=>{filter=+btn.dataset.filter;draw()})
  all('[data-down-day]').forEach((btn,i)=>btn.onclick=()=>{counts[i]--;draw()})
  all('[data-up-day]').forEach((btn,i)=>btn.onclick=()=>{counts[i]++;draw()})
  q('[data-double]').onclick=()=>{counts=counts.map(v=>v*2);draw()}
  all('input').forEach(input=>input.oninput=()=>{stop();draw()})
  q('[data-prev]').onclick=()=>{stop();hideWork();step--;draw()}
  q('[data-next]').onclick=()=>{stop();step++;draw()}
  q('[data-play]').onclick=()=>{
    if(timer){stop();return}
    if(step===4){step=0;hideWork();draw()}
    q('[data-play]').textContent='Ⅱ 暫停 · Pause'
    timer=setInterval(()=>{
      if(step<4)step++
      if(step===4)stop()
      draw()
    },reduced.matches?3500:3000)
  }
  q('[data-reset]').onclick=()=>{
    stop();hideWork();step=0;counts=count0.slice();filter=2
    all('[data-n]').forEach(el=>el.value=el.defaultValue)
    q('[data-cap]').checked=false
    draw()
  }
  q('[data-why]').onclick=()=>{
    const box=q('[data-math]')
    if(!box.hidden){hideWork();return}
    stop()
    if(topic===2){step=4;draw()}
    box.hidden=false
    q('[data-why]').setAttribute('aria-expanded','true')
    box.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'})
  }
  q('[data-exit]').onclick=()=>modal.close()
  modal.onclose=()=>{stop();root.append(modal)}
  modal.addEventListener('keydown',e=>e.stopPropagation())
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  document.querySelectorAll('[data-decision]').forEach(btn=>btn.onclick=()=>{
    stopDeck()
    if(!root.contains(btn))btn.after(modal)
    draw()
    modal.showModal()
    modal.scrollTop=0
  })
}
