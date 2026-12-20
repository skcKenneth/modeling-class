// A fresh classroom example. The left-to-right lanes cross without a junction.
export function dispatchLab(root, stopDeck) {
  const dial = root.querySelector('#dispatch')
  const point = {A:[45,185],B:[196,55],C:[196,315],D:[464,55],E:[464,315],F:[615,185]}
  // Minutes, daily limit, position of label along the lane.
  const edge = {AB:[2,4,.48], AC:[3,5,.48], BD:[5,4,.5], BE:[1,1,.29],
    CD:[2,3,.29], CE:[4,4,.5], DF:[1,5,.52], EF:[2,4,.52]}
  const names = Object.keys(edge)
  const interpolate = (k,t) => point[k[0]].map((a,i)=>a+(point[k[1]][i]-a)*t)
  const lanes = path => [...path.slice(1)].map((to,i)=>path[i]+to)
  const duration = path => lanes(path).reduce((n,k)=>n+edge[k][0],0)
  const ceiling = edge.AB[1]+edge.AC[1]
  let path='A', log=[], mode=0, trip, raf, paused=false
  const q = sel => dial.querySelector(sel)
  const svg = (k,[x,y]) => `<g data-stop="${k}" transform="translate(${x} ${y})"><circle r="32"/><text y="9">${k}</text></g>`
  dial.innerHTML=`
   <div class="dispatch-head"><strong id="dispatch-title">校園速遞　<span lang="en">Campus deliveries</span></strong><button data-close>返回 · Return ×</button></div>
   <div class="dispatch-body">
    <div>
     <div class="dispatch-toggle"><button data-layer="0">路程時間 · Minutes</button><button data-layer="1">今日餘額 · Crates left</button></div>
     <svg viewBox="0 0 660 370" class="dispatch-map" role="img" aria-label="由左至右沿箭咀選路，交叉處不能轉線 · Follow arrows from left to right. No turns at the crossing.">
       ${names.map(k=>`<g data-lane="${k}"><path d="M${point[k[0]]} L${point[k[1]]}"/><path class="arrow" transform="translate(${interpolate(k,.75).join(' ')}) rotate(${Math.atan2(point[k[1]][1]-point[k[0]][1],point[k[1]][0]-point[k[0]][0])*180/Math.PI})" d="M-10 -10 L9 0 L-10 10Z"/></g>`).join('')}
       ${names.map(k=>`<g transform="translate(${interpolate(k,edge[k][2]).join(' ')})" data-value="${k}"><rect x="-22" y="-19" width="44" height="38" rx="8"/><text y="9"/></g>`).join('')}
       ${Object.entries(point).map(([k,p])=>svg(k,p)).join('')}
       <g class="parcel" visibility="hidden"><rect x="-19" y="-19" width="38" height="38" rx="8"/><text y="8"/></g>
     </svg>
     <div class="dispatch-status" role="status" aria-live="polite"></div>
     <div class="dispatch-explain">揀一條由 A 到 F 的單程路。交叉處沒有站。車程逐段相加，每段每天可運的箱數各有限額。<span lang="en">Pick a one-way route from A to F. Lines cross without a stop. Add travel times. Each lane has its own daily quota in crates.</span></div>
    </div>
    <div class="dispatch-panel">
     <div class="dispatch-total"><div>已送達 · Delivered <b data-total></b></div><div class="dispatch-meter" aria-hidden="true">${'<i></i>'.repeat(ceiling)}</div></div>
     <div class="dispatch-readout"><b data-path></b><div data-calc></div><div data-limit></div></div>
     <div class="dispatch-next">下一站 · Next stop</div>
     <div class="dispatch-pick">${[...'BCDEF'].map(k=>`<button data-pick="${k}">${k}</button>`).join('')}<button data-back aria-label="退一站 · Back one stop">←</button></div>
     <div class="dispatch-actions"><button data-send>送一箱 · Send 1</button><button data-load>盡量運 · Fill</button><button data-pause hidden></button><button data-skip hidden>到站 · Finish</button></div>
     <div class="dispatch-history"></div>
     <div class="dispatch-actions"><button data-undo>撤回上批 · Undo</button><button data-clear>重來 · Reset</button></div>
    </div>
   </div>
   <div class="dispatch-foot">先試最快送到一箱，再試一天送到最多箱。為甚麼畫面上的 9 是上界？試用 A 的兩條出口解釋，再用運送紀錄證明能否達到。<span lang="en">Minimise the time for one crate. Then maximise daily deliveries. Why is 9 an upper bound? Explain using both exits from A, then test whether you can attain it.</span></div>`
  const say = (zh,en)=>{ q('.dispatch-status').innerHTML=zh+'<span lang="en">'+en+'</span>' }
  const remain = k=>edge[k][1]-log.reduce((s,t)=>s+(t.path.includes(k)?t.n:0),0)
  const bottleneck = p=>Math.min(...lanes(p).map(remain))
  const routes=['ABDF','ABEF','ACDF','ACEF']
  const viable = p=>routes.some(r=>r.startsWith(p)&&bottleneck(r)>0)
  const render = ()=>{
    const busy=!!trip, keys=lanes(path), cap=bottleneck(path), end=path.endsWith('F')
    const total=log.reduce((s,t)=>s+t.n,0)
    for(const k of names){
      const g=q('[data-lane="'+k+'"]'), label=q('[data-value="'+k+'"]')
      g.classList.toggle('chosen',keys.includes(k))
      g.classList.toggle('spent',remain(k)===0)
      label.querySelector('text').textContent=mode?remain(k):edge[k][0]
      label.classList.toggle('zero',!remain(k)&&!!mode)
    }
    for(const k of Object.keys(point)){
      const g=q('[data-stop="'+k+'"]'), btn=q('[data-pick="'+k+'"]')
      g.classList.toggle('visited',path.includes(k))
      if(btn){
        btn.disabled=busy||!edge[path.at(-1)+k]
        g.classList.toggle('possible',!btn.disabled)
        const next=path.at(-1)+k
        btn.setAttribute('aria-label',btn.disabled?k:k+' · '+edge[next][0]+' 分鐘 / min · '+remain(next)+' 箱 / crates')
      }
    }
    dial.querySelectorAll('[data-layer]').forEach(btn=>btn.setAttribute('aria-pressed',String(+btn.dataset.layer===mode)))
    q('[data-total]').textContent=total+' / '+ceiling
    dial.querySelectorAll('.dispatch-meter i').forEach((bar,i)=>bar.classList.toggle('done',i<total))
    q('[data-path]').textContent=[...path].join(' → ')
    q('[data-calc]').textContent='時間 · Time   '+(keys.length>1?keys.map(k=>edge[k][0]).join(' + ')+' = ':'')+duration(path)+' min'
    q('[data-limit]').textContent='可運 · Load   '+(keys.length?'min('+keys.map(remain).join(', ')+') = '+cap:'—')
    q('[data-back]').disabled=busy||!keys.length
    q('[data-undo]').disabled=busy||!log.length
    for (const key of ['send','load']){
      const btn=q('[data-'+key+']')
      btn.hidden=busy
      btn.disabled=!end||cap===0
    }
    q('[data-pause]').hidden=q('[data-skip]').hidden=!busy
    q('[data-pause]').textContent=paused?'繼續 · Resume':'暫停 · Pause'
    q('.dispatch-history').innerHTML=log.map(t=>`<div><b>${[...t.path].join(' → ')}</b>　${duration(t.path)} min　· ${t.n} 箱 / crates</div>`).join('')
    q('.dispatch-history').scrollTop=q('.dispatch-history').scrollHeight
    if(busy) say('貨物到達 F 才會扣減沿途餘額。','Quotas update on arrival at F.')
    else if(total===ceiling) say('兩條出口都用盡了，已達上界。','Both exits are full. The upper bound is attained.')
    else if(!viable('A')) say('還未達上界，試撤回一批，改走另一條路。','Below the bound with no route left. Undo a batch and reroute.')
    else if(!cap) say('沿途有一段餘額為零。退一站再試。','One lane has no quota left. Step back and try again.')
    else if(end) say('最少餘額決定這一批最多可以送幾箱。','The smallest remaining quota limits this batch.')
    else if(!viable(path)) say('前面沒有可用的路。試退一站。','All onward routes are full. Step back.')
    else if(log.length&&!keys.length) say('上批已送達。選下一條路，比較餘額。','Batch delivered. Compare the remaining quotas and choose again.')
    else say('按圖上的站或字母鍵，沿箭咀前進。','Follow the arrows using the map or the letter buttons.')
    if(dial.open && (!dial.contains(document.activeElement)||document.activeElement.disabled||document.activeElement.hidden)){
      const target=busy?'[data-pause]':end?(cap?'[data-send]':'[data-back]'):'[data-pick]:enabled'
      q(target).focus({preventScroll:true})
    }
  }
  const parcel=q('.parcel')
  function finish(){
    cancelAnimationFrame(raf)
    parcel.setAttribute('visibility','hidden')
    if(trip) log.push({path,n:trip.n})
    trip=null
    path='A'
    paused=false
    mode=1
    render()
  }
  function draw(now){
    if(!trip||paused)return
    trip.elapsed+=Math.max(0,now-(trip.last??now))/320
    trip.last=now
    let t=trip.elapsed
    for(const k of lanes(path)){
      if(t<edge[k][0]){
        parcel.setAttribute('transform','translate('+interpolate(k,t/edge[k][0]).join(' ')+')')
        raf=requestAnimationFrame(draw)
        return
      }
      t-=edge[k][0]
    }
    finish()
  }
  function dispatch(n){
    trip={n,elapsed:0}
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
    parcel.querySelector('text').textContent=n
    parcel.setAttribute('visibility','visible')
    render()
    draw(performance.now())
  }
  dial.querySelectorAll('[data-pick]').forEach(btn=>btn.onclick=()=>{path+=btn.dataset.pick;render()})
  dial.querySelectorAll('[data-layer]').forEach(btn=>btn.onclick=()=>{mode=+btn.dataset.layer;render()})
  q('.dispatch-map').onclick=e=>{
    const k=e.target.closest('[data-stop]')?.dataset.stop
    if(trip)return
    if(k&&edge[path.at(-1)+k]) q('[data-pick="'+k+'"]').click()
    else if(k) say('只可以沿箭咀走到相鄰的站。','Move to an adjacent stop in the arrow direction.')
    else say('只有字母標示的站可以轉線。','Transfers are possible only at lettered stops.')
  }
  q('[data-send]').onclick=()=>dispatch(1)
  q('[data-load]').onclick=()=>dispatch(bottleneck(path))
  q('[data-back]').onclick=()=>{path=path.slice(0,-1);render()}
  q('[data-undo]').onclick=()=>{path=log.pop().path;render()}
  q('[data-clear]').onclick=()=>{log=[];trip=null;finish();mode=0;render()}
  q('[data-skip]').onclick=finish
  q('[data-pause]').onclick=()=>{
    paused=!paused
    cancelAnimationFrame(raf)
    if(!paused){trip.last=null;draw(performance.now())}
    render()
  }
  q('[data-close]').onclick=()=>dial.close()
  dial.addEventListener('keydown',e=>{
    e.stopPropagation()
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
    if(/^[b-f]$/i.test(e.key))q('[data-pick="'+e.key.toUpperCase()+'"]').click()
    if(e.key==='Backspace'){e.preventDefault();q('[data-back]').click()}
  })
  dial.onclose=()=>{
    if(trip&&!paused)q('[data-pause]').click()
    root.append(dial)
  }
  for(const open of document.querySelectorAll('[data-network]'))open.onclick=()=>{
    stopDeck()
    if(!root.contains(open))open.after(dial)
    render()
    dial.showModal()
    dial.scrollTop=0
  }
}
