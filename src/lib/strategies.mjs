// Worked examples preceding independent practice. Standalone, usable without a network.
const style=`<style>
  .strategy-desk{background:#f3f8f7;border:1px solid #afcfc2;padding:clamp(.65rem,2vw,1.4rem);margin:1rem 0;color:#203f47;border-radius:13px;line-height:1.45;font-size:1rem}
  .strategy-desk *{box-sizing:border-box}
  .strategy-desk span[lang=en]{font-size:.9em;display:block;color:inherit;line-height:1.45;margin-top:.14em}
  .strategy-desk .sd-title{display:block;margin-bottom:.6em;font-size:1.1em}
  .strategy-desk .sd-tools{display:flex;flex-wrap:wrap;gap:.45rem;margin:.7em 0}
  .strategy-desk button{background:white;font:600 .93em/1.36 system-ui,sans-serif;color:#22434c;cursor:pointer;border:1px solid #83ae9e;border-radius:7px;padding:.6em .85em;min-height:42px}
  .strategy-desk button:hover:enabled{box-shadow:inset 0 0 0 2px #43665b}
  .strategy-desk button:is([aria-pressed=true],[data-main]){background:#3f685f;color:white}
  .strategy-desk button:disabled{cursor:default;opacity:.48}
  .strategy-desk :is(button,input):focus-visible{outline:3px solid #69558d;outline-offset:2px}
  .strategy-desk [hidden]{display:none!important}
  .strategy-desk .sd-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(.3em,1.5vw,1em);margin:1.1em 0}
  .strategy-desk .sd-grid>div{background:white;border:1px solid #bed4cf;text-align:center;border-radius:11px;padding:.55em .15em;font-size:clamp(.78rem,2.6vw,1rem);font-weight:620}
  .strategy-desk .sd-grid>div.current{outline:3px solid #675081}
  .strategy-desk .sd-grid>div.won{outline:3px solid #3b7361;background:#dbefe9}
  .strategy-desk .sd-grid strong{display:block;font-size:clamp(1.7rem,4vw,3rem);line-height:1.5;font-variant-numeric:tabular-nums}
  .strategy-desk .sd-grid .gone{background:#dfe7e7;color:#5a6e71}
  .strategy-desk .sd-grid .gone strong{text-decoration:line-through}
  .strategy-desk .sd-hint{background:#e6e1ef;border-left:4px solid #776198;color:#362551;padding:.68em .85em;border-radius:5px;margin:.6em 0}
  .strategy-desk .sd-working{background:white;padding:.8em;margin-top:.75em;border-radius:8px}
  .strategy-desk .sd-working>div+div{border-top:1px solid #afcfc2;margin-top:.65em;padding-top:.65em}
  .strategy-desk table{border-collapse:separate;border-spacing:.2em;width:100%;font-size:clamp(.85rem,2.5vw,1.1rem);margin:.7em 0;table-layout:fixed}
  .strategy-desk :is(th,td){padding:.55em .18em;background:white;color:#173d42;text-align:center;border:none;border-radius:5px;font-variant-numeric:tabular-nums}
  .strategy-desk th{background:#deebe8}
  .strategy-desk td.boundary{outline:2px solid #73618d;outline-offset:-2px;font-weight:720}
  .strategy-desk tr.chosen :is(td:last-child,th){background:#396b60;color:white}
  .strategy-desk label[for=optimism]{display:block;font-weight:600}
  .strategy-desk input[type=range]{width:100%;height:32px;accent-color:#5b4679;padding:0}
  .strategy-desk .sd-scale{position:relative;margin:.6em 0;border:1px solid #c0d8d1;border-radius:9px;padding:.45em .68em;background:white}
  .strategy-desk .sd-lane{display:grid;grid-template-columns:1em 1fr 3.5em;align-items:center;gap:.5em;line-height:1.7;font-size:.92em}
  .strategy-desk .sd-lane>span{display:block;background:#e6efed;border-radius:4px;height:.72em}
  .strategy-desk .sd-lane i{display:block;transform-origin:0 50%;height:100%;background:#756399;border-radius:4px}
  .strategy-desk .sd-lane.win i{background:#286657}
  .strategy-desk .sd-lane.win:before{content:"";position:absolute;left:0;width:4px;background:#286657;height:1.25em}
  .strategy-desk .sd-lane output{text-align:right;font:600 1em/1.2 system-ui;font-variant-numeric:tabular-nums}
  @media(prefers-reduced-motion:no-preference){.strategy-desk .sd-lane i{transition:transform .29s ease-out}.strategy-desk .sd-working>div:last-child{animation:sdLift .28s ease-out}}
  @keyframes sdLift{from{opacity:.5;transform:translateY(.45em)}to{opacity:1;transform:translateY(0)}}
  @media(prefers-reduced-motion:no-preference){.strategy-desk .sd-grid .current strong,.strategy-desk .sd-grid .won strong,.strategy-desk tr.chosen td:last-child{animation:sdLift .45s ease-out}}
  @media(max-width:480px){.strategy-desk .sd-tools button{flex:1 1 42%;padding:.55em .3em}.strategy-desk .sd-grid{gap:.48em}}
</style>`
const bi=(zh,en)=>zh+'<span lang="en">'+en+'</span>'

export function stoppingTable(){
  return `<aside class="strategy-desk">${style}
   <b class="sd-title">${bi('示範　手上這張卡要留下嗎？','Worked example · Would you keep this card?')}</b>
   ${bi('每抽一次，等機會得到 0、4 或 8 分。各次獨立，只可取停下時的一張。換卡後不能反悔，第三張必須收下。','Each independent draw gives 0, 4 or 8 with equal probability. Keep only the card you stop on. Passed cards cannot be reclaimed. You must take the third.')}
   <div class="sd-grid">${[1,2,3].map(n=>`<div data-card="${n}">第 ${n} 張<strong>?</strong><span lang="en">Draw ${n}</span></div>`).join('')}</div>
   <div class="sd-tools"><button data-main data-keep>收下 · Keep</button><button data-draw>換卡 · Draw again</button><button data-replay>同一輪再試 · Replay</button><button data-new>新一輪 · New round</button></div>
   <div class="sd-hint" role="status"></div>
   ${bi('先試兩種選擇。「同一輪再試」會重用同一列卡，方便比較。新一輪會重新抽取。','Try two choices. Replay uses the same sequence so you can compare. New round draws a fresh sequence.')}
   <div class="sd-tools"><button data-show aria-expanded="false">由尾倒推 · Work backward</button></div>
   <div class="sd-working" hidden></div>
   <script>(${runStop.toString()})(document.currentScript.parentElement)</script>
  </aside>`
}
function runStop(el) {
  const q=s=>el.querySelector(s)
  const pair=(zh,en)=>zh+'<span lang="en">'+en+'</span>'
  let hand=[],index=0,closed=false,previous=null,level=0
  function draw(){
    el.querySelectorAll('[data-card]').forEach((c,i)=>{
      c.className=i<index?'gone':i===index?(closed?'won':'current'):''
      c.querySelector('strong').textContent=i>index?'?':hand[i]
    })
    q('[data-keep]').disabled=closed
    q('[data-draw]').disabled=closed
    const prior=previous===null?'':pair('同一輪上次取了 '+previous+' 分。','Previous attempt this round scored '+previous+'.')
    q('.sd-hint').innerHTML=(closed?
      pair((index===2?'第三張必收。':'已收下。')+'本次得 '+hand[index]+' 分。',(index===2?'Final card required. ':'Kept. ')+'Score '+hand[index]+'.'):
      pair('還可以換 '+(2-index)+' 次。放棄 '+hand[index]+' 分值得嗎？','Draws left '+(2-index)+'. Would you give up '+hand[index]+' points?'))+prior
  }
  function begin(fresh){
    if(fresh){
      hand=Array.from({length:3},()=>4*Math.floor(Math.random()*3))
      previous=null
    }else if(closed)previous=hand[index]
    index=0
    closed=false
    draw()
  }
  q('[data-keep]').onclick=()=>{closed=true;draw();q('[data-replay]').focus({preventScroll:true})}
  q('[data-draw]').onclick=()=>{index++;closed=index===2;draw();if(closed)q('[data-replay]').focus({preventScroll:true})}
  q('[data-new]').onclick=()=>begin(true)
  q('[data-replay]').onclick=()=>begin(false)
  q('[data-show]').onclick=()=>{
    level=(level+1)%4
    const lines=[
      pair('第三張必須取，未揭開之前平均 (0 + 4 + 8) ÷ 3 = 4。','Before the compulsory third card, the mean is (0 + 4 + 8) ÷ 3 = 4.'),
      pair('第二張與 4 比較。0 就換，4 平手，8 收下。未揭第二張時的期望是 (4 + 4 + 8) ÷ 3 = 16/3。','On draw two compare with 4. Pass on 0, tie at 4 and keep 8. Before draw two the value is (4 + 4 + 8) ÷ 3 = 16/3.'),
      pair('第一張與 16/3 比較，只收 8。開始前的期望是 (16/3 + 16/3 + 8) ÷ 3 = 56/9。這是多輪平均，單輪不會剛好得這個分數。','Compare the first card with 16/3. Keep only 8. Initial expected score is (16/3 + 16/3 + 8) ÷ 3 = 56/9. This long-run mean is not a possible single score.')
    ]
    const box=q('.sd-working')
    box.innerHTML=lines.slice(0,level).map(line=>'<div>'+line+'</div>').join('')
    box.hidden=!level
    q('[data-show]').setAttribute('aria-expanded',String(!!level))
    q('[data-show]').textContent=['由尾倒推 · Work backward','再推一步 · Draw 2','回到開頭 · Draw 1','收起 · Hide'][level]
  }
  begin(true)
}

export function criteriaTable(){
  return `<aside class="strategy-desk">${style}
   <b class="sd-title">${bi('示範　同一張分數表，為何有不同選擇？','Worked example · Why does the choice change?')}</b>
   ${bi('展覽可選快閃攤 A、室內攤 B 或巡迴攤 C。人流可能少、中或多，概率未知。各格為淨分，越高越好。先挑一個你能接受的最壞分數。','Choose a pop-up A, indoor stand B or mobile stand C. Traffic may be low, medium or high, with unknown probabilities. Higher net scores are better. Pick a worst score you could accept.')}
   <div class="sd-tools">${['等權 · Laplace','保底 · Maximin','最好 · Maximax','樂觀 · Hurwicz','後悔 · Regret'].map((s,i)=>`<button data-rule="${i}">${s}</button>`).join('')}</div>
   <div data-blend hidden><label for="optimism">樂觀係數 · Optimism <b data-weight></b></label><input type="range" min="0" max="100" value="50" id="optimism"></div>
   <div class="sd-hint" data-rule-text></div>
   <table aria-label="模擬攤位分數 · Simulated stand scores"><thead><tr><th>攤位<span lang="en">Stand</span></th><th>少<span lang="en">Low</span></th><th>中<span lang="en">Mid</span></th><th>多<span lang="en">High</span></th><th data-column></th></tr></thead><tbody></tbody></table>
   <div class="sd-scale" aria-hidden="true">${['A','B','C'].map(s=>`<div class="sd-lane"><b>${s}</b><span><i></i></span><output></output></div>`).join('')}</div>
   <div class="sd-hint" data-recommend role="status"></div>
   ${bi('紫框標示各行用來計分的數字。各橫棒共用 0 至 18 分的刻度。試找出兩個並列最佳的方案，再改動樂觀係數。','Outlines identify the entries used for each row. All bars use the same 0–18 scale. Try to find a tie for first place, then change the optimism level.')}
   <div class="sd-tools"><button data-more aria-expanded="false">逐行核算 · Check the rows</button></div>
   <div class="sd-working" hidden></div>
   <script>(${runCriteria.toString()})(document.currentScript.parentElement)</script>
  </aside>`
}
function runCriteria(el) {
  const matrix=[[0,9,18],[8,8,8],[5,12,10]]
  let rule=0
  const q=s=>el.querySelector(s), buttons=[...el.querySelectorAll('[data-rule]')]
  const pair=(zh,en)=>zh+'<span lang="en">'+en+'</span>'
  const fmt=n=>String(+n.toFixed(2))
  const upper=matrix[0].map((_,j)=>Math.max(...matrix.map(row=>row[j])))
  function render(){
    const percent=+q('#optimism').value
    q('[data-weight]').textContent=percent+'%'
    q('[data-blend]').hidden=rule!==3
    buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===rule)))
    const regret=rule===4
    q('[data-rule-text]').innerHTML=[
      pair('假設三種人流等可能，選平均淨分最高的一行。','Assume equal probabilities. Pick the highest mean score.'),
      pair('只看每行最低分，選當中最高者。','Compare the row minima. Pick the largest.'),
      pair('只看每行最高分，選當中最高者。','Compare the row maxima. Pick the largest.'),
      pair('把樂觀係數乘最高分，餘下權重乘最低分，選加權結果最高者。','Weight the maximum by optimism and the minimum by the remaining weight. Maximise the sum.'),
      pair('已切換到後悔表。每欄最佳原分減去該格原分，取每行最大差距，選差距最小者。','Now showing regrets. Subtract each score from its column maximum. Minimise the largest gap in each row.')
    ][rule]
    q('[data-column]').innerHTML=regret?pair('最大','Worst'):pair('評分','Score')
    const working=[]
    const rows=matrix.map((a,i)=>{
      const values=regret?a.map((v,j)=>upper[j]-v):a
      const lo=Math.min(...values),hi=Math.max(...values)
      const score=[values.reduce((n,v)=>n+v,0)/3,lo,hi,(percent*hi+(100-percent)*lo)/100,hi][rule]
      const used=v=>[true,v===lo,v===hi,(v===lo&&percent<100)||(v===hi&&percent>0),v===hi][rule]
      const name='ABC'[i]
      const exp=['('+values.join(' + ')+') ÷ 3','min('+values.join(', ')+')','max('+values.join(', ')+')',
       percent+'% × '+hi+' + '+(100-percent)+'% × '+lo,'max('+a.map((v,j)=>upper[j]+' − '+v).join(', ')+')'][rule]
      working.push('<div><b>'+name+'</b>　'+exp+' = '+fmt(score)+'</div>')
      return {name,score,html:'<th scope="row">'+name+'</th>'+values.map(v=>'<td class="'+(used(v)?'boundary':'')+'">'+v+'</td>').join('')+'<td>'+fmt(score)+'</td>'}
    })
    const best=(regret?Math.min:Math.max)(...rows.map(r=>r.score))
    el.querySelectorAll('.sd-lane').forEach((lane,i)=>{
      const n=rows[i].score
      lane.querySelector('i').style.transform='scaleX('+(n/18)+')'
      lane.querySelector('output').textContent=fmt(n)
      lane.classList.toggle('win',n===best)
    })
    const names=rows.filter(r=>r.score===best).map(r=>r.name).join(' / ')
    q('tbody').innerHTML=rows.map(r=>'<tr class="'+(r.score===best?'chosen':'')+'">'+r.html+'</tr>').join('')
    q('[data-recommend]').innerHTML=pair('選擇 '+names+'　'+(regret?'最小最大後悔 ':'最高評分 ')+fmt(best),'Choose '+names+'. '+(regret?'Lowest worst regret ':'Top score ')+fmt(best)+'.')
    q('.sd-working').innerHTML=working.join('')
  }
  buttons.forEach((btn,i)=>btn.onclick=()=>{rule=i;render()})
  q('#optimism').oninput=render
  q('[data-more]').onclick=()=>{
    const box=q('.sd-working')
    box.hidden=!box.hidden
    q('[data-more]').setAttribute('aria-expanded',String(!box.hidden))
  }
  render()
}
