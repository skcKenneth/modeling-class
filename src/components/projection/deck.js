import diagrams from './index.mjs'
import { dispatchLab } from './network.js'
import { strategyBoard } from './strategy.js'
import { dynamicsRoom } from './dynamics.js'
import { cooperationBoard } from './cooperate.js'
import { decisionLab } from './decisions.js'

export function classroom(root, go) {
 const get=q=>root.querySelector(q)
 const slides=[...root.querySelectorAll('.slides article')]
 const jumps=[...root.querySelectorAll('[data-take]')]
 const figure=get('.diagram'), svg=get('.scene'), scrub=get('#timeline'), play=get('#play')
 const board=get('.board'),writing=get('.writing'),pen=get('#pen'),undo=get('#undo'),mask=get('#mask')
 const demo=diagrams[root.dataset.unit]
 if(get('#dispatch')) dispatchLab(root,()=>stop())
 if(get('#strategy-room')) strategyBoard(root,()=>stop())
 if(get('#dynamics')) dynamicsRoom(root,()=>stop())
 if(get('#cooperate')) cooperationBoard(root,()=>stop())
 if(get('#decisions')) decisionLab(root,()=>stop())
 const first=slides.findIndex(s=>s.dataset.key==='0')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let index=0, time=0, raf, auto=false, following=false, stroke=null, visible=true
 const pages=new Map()
 const unfold=get('#unfold')
 const recall=get('#recall')
 let resume
 recall.onclick=()=>{
   if(resume){
     const target=resume
     resume=null
     go(target.index)
     reveal(target.step)
   }else{
     resume={index,step}
     go(first)
   }
 }
 let step=1,total=1
 function reveal(k){
   step=Math.min(total,Math.max(1,k))
   const slide=slides[index]
   for(const row of slide.querySelectorAll('[data-row]')){
     const wasHidden=row.classList.contains('pending')
     const hidden=+row.dataset.row>=step
     row.classList.toggle('pending',hidden)
     row.classList.toggle('latest',+row.dataset.row===step-1&&step<total)
     if(wasHidden&&!hidden&&!reduce.matches)row.animate([{opacity:0},{opacity:1}],{duration:360})
   }
   slide.querySelector('.equation')?.classList.toggle('pending',step<total)
   unfold.hidden=total<2
   unfold.textContent=step<total?'全段 · All  '+step+'/'+total:'逐句 · Build'
 }
 unfold.onclick=()=>reveal(step<total?total:1)
 function advance(delta){
   if(!visible){cover(false);return true}
   if((delta>0&&step<total)||(delta<0&&step>1)){reveal(step+delta);return true}
   return false
 }
 const draw=t=>{
  time=Math.max(0,Math.min(t,3))
  svg.innerHTML=demo.draw(time)
  scrub.value=String(time)
  const key=Math.round(time)
  scrub.setAttribute('aria-valuetext',(key+1)+' / 4 · '+demo.steps[key].text.join(' '))
 }
 function stop(){
   cancelAnimationFrame(raf)
   auto=false
   play.textContent=time>=3?'↺ 重播 · Replay':'▶ 演示 · Play'
   play.setAttribute('aria-pressed','false')
 }
 function follow(t){
   const target=first+Math.round(t)
   if(index!==target){
    following=true
    go(target)
    following=false
   }
   draw(t)
 }
 function start(rewind){
   stop()
   togglePen(false)
   cover(false)
   if(rewind||time>=3)follow(0)
   else follow(time)
   auto=true
   play.textContent='Ⅱ 暫停 · Pause'
   play.setAttribute('aria-pressed','true')
   let base=performance.now(),from=time
   // Every observation rests at an exact value before the next transition.
   function frame(now){
    if(root.hidden||document.hidden){stop();return}
    const next=Math.min(3,Math.floor(from)+1)
    const elapsed=now-base
    const progress=Math.max(0,Math.min(1,(elapsed-3100)/1500))
    if(progress>0){
     const k=reduce.matches?Math.floor(progress):progress*progress*(3-2*progress)
     if(k>0)follow(from+(next-from)*k)
    }
    if(progress===1){
      if(next===3){stop();return}
      from=next
      base=now
    }
    raf=requestAnimationFrame(frame)
   }
   raf=requestAnimationFrame(frame)
 }
 function tween(to){
   const a=time,b=performance.now()
   if(Math.abs(a-to)<.01||reduce.matches||root.hidden){draw(to);stop();return}
   const frame=now=>{
     const p=Math.min(1,Math.max(0,(now-b)/890))
     draw(a+(to-a)*(p*p*(3-2*p)))
     if(p<1)raf=requestAnimationFrame(frame)
     else stop()
   }
   raf=requestAnimationFrame(frame)
 }
 function cover(on){
   visible=!on
   board.classList.toggle('covered',on)
   mask.textContent=on?'揭示 · Reveal':'遮蓋 · Cover'
   mask.setAttribute('aria-pressed',String(on))
   if(on)stop()
 }
 function togglePen(on){
   pen.setAttribute('aria-pressed',String(on))
   writing.classList.toggle('active',on)
   stroke=null
   if(on){stop();cover(false)}
 }
 function paint(){
   const list=pages.get(index)||[]
   const w=board.clientWidth,h=board.clientHeight
   writing.innerHTML=list.map(points=>{
    const d=points.map(([x,y],i)=>(i?'L':'M')+(x*w).toFixed(2)+' '+(y*h).toFixed(2)).join(' ')
    return '<path d="'+d+' l.01 .01"/>'
   }).join('')
   undo.disabled=!list.length
 }
 function mark(e){
   const box=writing.getBoundingClientRect()
   stroke.push([(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height])
   paint()
 }
 writing.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   writing.setPointerCapture(e.pointerId)
   if(!pages.has(index))pages.set(index,[])
   pages.get(index).push(stroke=[])
   mark(e)
 }
 writing.onpointermove=e=>{if(stroke&&e.isPrimary)mark(e)}
 writing.onlostpointercapture=()=>{stroke=null}
 pen.onclick=()=>togglePen(!writing.classList.contains('active'))
 undo.onclick=()=>{pages.get(index)?.pop();paint()}
 mask.onclick=()=>cover(visible)
 get('#jump').onchange=e=>go(Number(e.target.value))
 jumps.forEach(btn=>btn.onclick=()=>go(Number(btn.dataset.take)))
 play.onclick=()=>auto?stop():start(false)
 get('#rewind').onclick=()=>start(true)
 scrub.oninput=()=>{stop();cover(false);follow(Number(scrub.value));stop()}
 scrub.onchange=()=>{stop();follow(Math.round(time));stop()}
 scrub.onkeydown=e=>{
   if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault()
    stop()
    follow(Math.min(3,Math.max(0,Math.round(time)+(['ArrowLeft','ArrowDown'].includes(e.key)?-1:1))))
    stop()
   }
 }
 new ResizeObserver(paint).observe(board)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 document.addEventListener('keydown',e=>{
   if(document.querySelector('#dispatch[open],#decisions[open],#strategy-room[open],#cooperate[open],#dynamics[open]'))return
   if(root.hidden||e.ctrlKey||e.altKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return
   if(e.key.toLowerCase()==='p')pen.click()
   if(e.key.toLowerCase()==='r'&&!figure.hidden)start(true)
   if(e.key.toLowerCase()==='b')mask.click()
   if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:slides.length-1)}
 })
 document.addEventListener('fullscreenchange',()=>{
   get('#full span').textContent=document.fullscreenElement?'退出 · Exit':'全螢幕 · Fullscreen'
 })
 function update(i){
   const current=slides[i]
   index=i
   total=Math.max(1,current.querySelectorAll('.build>div:first-child [data-row]').length)
   reveal(1)
   get('#jump').value=String(i)
   get('progress').value=i+1
   jumps.forEach((b,j)=>b.setAttribute('aria-current',String(j===Number(current.dataset.stage))))
   figure.hidden=!current.hasAttribute('data-scene')
   if(figure.hidden)resume=null
   recall.hidden=!resume&&!figure.hidden
   recall.textContent=resume?'↩ 返回 · Back '+(resume.index+1):'圖解 · Diagram'
   board.classList.toggle('visual',!figure.hidden)
   root.classList.toggle('is-step',current.hasAttribute('data-key'))
   if(!following){
     stop()
     cover(false)
     togglePen(false)
     if(!figure.hidden)tween(+current.dataset.scene)
     if(root.scrollTop>0)root.scrollTop=0
     current.querySelectorAll('details').forEach(d=>d.open=false)
     if(!reduce.matches&&!root.hidden){
       const nodes=current.querySelectorAll('.eyebrow,h2,.pair>div,.equation')
       nodes.forEach((node,k)=>node.animate([{opacity:.12,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:280,delay:k*65,easing:'ease-out',fill:'backwards'}))
     }
   }
   paint()
 }
 return {update,advance,leave:()=>{stop();togglePen(false);cover(false)}}
}
