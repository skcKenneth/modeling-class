import {journal} from './task-journal.js'
import {plotExperiment} from './elective-plot.js'
import {explainPython} from './python-feedback.mjs'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const {id,flavor}=$('.lesson').dataset, code=$('#code'),original=code.value, param=$('#p'),notes=all('.note'),checks=all('[data-check]'),run=$('#run'),stop=$('#stop'),result=$('#result'),chart=$('#chart'),slider=$('#slider'),sides=$('#sides')
const key='mc:v1:'+id, routes=JSON.parse($('#routes').textContent),from=new URLSearchParams(location.search).get('from')
if(Object.hasOwn(routes,from)){const a=$('#return');a.href=routes[from]+'#example';a.hidden=false;a.textContent='↩ 返回 · Return '+from}
let timeout,worker,slide=0,mode,valid=true
const work=journal({code,save,stale})
const slides=all('#present article')
let deck
if($('#present.chalk'))import('../components/projection/deck.js').then(({classroom})=>{
 deck=classroom($('#present'),show)
 deck.update(slide)
})
function show(i){
 slide=Math.max(0,Math.min(i,slides.length-1))
 slides.forEach((s,j)=>s.hidden=slide!==j)
 $('#number').textContent=(slide+1)+' / '+slides.length
 $('#earlier').disabled=!slide;$('#later').disabled=slide===slides.length-1
 deck?.update(slide)
}
function choose(m,scroll=true){
 if(!['read','present','lab'].includes(m))m='read'
 mode=m
 if(m!=='present')deck?.leave()
 work?.display(m)
 all('.panel').forEach(s=>s.hidden=s.id!==m)
 all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===m)))
 if($('#viz'))$('#'+m+'viz').append($('#viz'))
 if(scroll){history.replaceState(null,'','#'+m);$('.tabs').scrollIntoView({block:'start'})}
}
all('[data-mode],[data-switch]').forEach(b=>b.onclick=()=>choose(b.dataset.mode||b.dataset.switch))
function advance(direction){if(!deck?.advance(direction))show(slide+direction)}
$('#earlier').onclick=()=>advance(-1)
$('#later').onclick=()=>advance(1)
$('#full').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else try{await $('#present').requestFullscreen()}catch{$('#present').classList.toggle('big')}}
document.addEventListener('keydown',e=>{
 if(document.querySelector('#dispatch[open],#decisions[open],#strategy-room[open],#cooperate[open],#dynamics[open]'))return
 if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)||mode!=='present')return
 if(e.key==='Escape')$('#present').classList.remove('big')
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();advance(e.key==='ArrowRight'?1:-1)}
})
function snapshot(){return {format:'modeling-class/1',id,code:code.value,notes:notes.map(n=>n.value),checks:checks.map(c=>c.checked),p:param?.value,sides:sides?.value,work:work?.snapshot()}}
function save(){try{localStorage.setItem(key,JSON.stringify(snapshot()));$('#save').textContent='已儲存 · Saved'}catch{$('#save').textContent='請下載備份 · Download a backup'}}
function finish(kill=true){
 clearTimeout(timeout)
 if(kill){worker?.terminate();worker=null}
 stop.disabled=true;run.disabled=!valid
}
function stale(){if(!stop.disabled)finish();result.textContent='輸入已更改，請重跑 · Input changed. Run again.';chart.hidden=true}
function paramValue(){
 return param.tagName==='SELECT'?(param.value?Number(param.value):NaN):param.valueAsNumber
}
function draw(){
 if(!param)return
 let p=paramValue()
 const river=flavor==='river', lp=flavor==='lp',P=river?200:20,m=sides?.value==='3'?1:2
 valid=Number.isFinite(p)&&(!slider||lp||(p>0&&p<P/2))
 run.disabled=!valid||!stop.disabled
 if(!slider)return
 slider.value=p
 let d=$('#diagram'),o=$('#values')
 if(!valid){d.innerHTML='';o.textContent='兩邊必須為正數。 Both dimensions must be positive.';return}
 let svg='<path d="M24 10V155H325" stroke="currentColor" fill="none"/>'
 if(lp){
 const V=[[0,0],[2,0],[2,2],[1,3],[0,3]],points=V.map(([x,y])=>[24+x*70,155-y*42])
 const scores=V.map(([x,y])=>p*x+2*y),best=Math.max(...scores)
 svg+='<polygon points="'+points.join(' ')+'" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>'
 points.forEach(([x,y],i)=>{let win=Math.abs(scores[i]-best)<1e-8;svg+='<circle cx="'+x+'" cy="'+y+'" r="'+(win?6:3)+'" fill="'+(win?'var(--ink)':'var(--second)')+'"/><text x="'+(x+9)+'" y="'+(y-6)+'">('+V[i]+')</text>'})
 if(p===2)svg+='<path d="M94 29L164 71" stroke="var(--ink)" stroke-width="5"/>'
 if(p===0)svg+='<path d="M24 29L94 29" stroke="var(--ink)" stroke-width="5"/>'
 o.textContent='最高收益 · Maximum profit = '+best+'\n'+V.filter((v,i)=>scores[i]===best).map(v=>'('+v+')').join(' ↔ ')+([0,2].includes(p)?'\n整段同值 · Tied along the edge':'')
 }else{
 const x=(P-2*p)/m,A=x*p,scale=130/Math.max(x,p),round=x=>+x.toFixed(4)
 if(river)svg+='<path d="M24 155Q106 '+(m===1?26:-103)+' 188 155" fill="none" stroke="var(--second)" stroke-dasharray="4 3"/><text x="117" y="28">3 · 5000</text><text x="117" y="88">4 · 2500</text>'
 svg+='<path d="M24 155Q106 '+(river&&m===2?26:-103)+' 188 155" fill="none" stroke="var(--ink)" stroke-width="2.5"/><circle cx="'+(24+164*p/(P/2))+'" cy="'+(155-129*A/(P*P/(river?8:16)))+'" r="5" fill="var(--ink)"/><text x="30" y="17">A (m²)</text><text x="123" y="174">'+(river?'y':'w')+' (m)</text>'
 const w=x*scale*.88,h=p*scale*.88
 svg+='<rect x="207" y="25" width="'+w+'" height="'+h+'" stroke="var(--ink)" fill="var(--paper)" stroke-width="2"/><text x="207" y="18">'+round(x)+' m</text><text x="207" y="'+(44+h)+'">'+round(p)+' m</text>'
 if(m===1)svg+='<path d="M205 25h'+(w+4)+'" stroke="#4786ac" stroke-width="5"/>'
 o.textContent='寬 · Width '+p+' m\n長 · Length '+round(x)+' m\n面積 · Area '+round(A)+' m²'
 }
 d.innerHTML=svg
}
const matcher=/^p\s*=\s*([-+.\deE]+)[ \t]*(?:#.*)?$/m
function update(){
 stale();draw()
 if(param&&Number.isFinite(paramValue())){
 if(matcher.test(code.value))code.value=code.value.replace(matcher,'p = '+param.value)
 else code.value='p = '+param.value+'\n'+code.value
 if(sides)code.value=code.value.replace(/^sides = [34]$/m,'sides = '+sides.value)
 }
 save()
}
function sync(){
 if(param){let match=code.value.match(matcher);if(match)param.value=match[1]}
 if(sides)sides.value=code.value.match(/^sides = ([34])$/m)?.[1]||'3'
 draw()
}
if(slider)slider.oninput=()=>{param.value=slider.value;update()}
if(param)param.oninput=update
if(sides)sides.onchange=update
code.oninput=()=>{stale();sync();save()}
$('#reset').onclick=()=>{code.value=original;code.oninput()}
notes.concat(checks).forEach(n=>n.oninput=save)
function restore(s){
 if(!s||s.id!==id||s.format!=='modeling-class/1'||typeof s.code!=='string'||!Array.isArray(s.notes)||!Array.isArray(s.checks))throw Error()
 work?.restore(s.work)
 code.value=s.code
 notes.forEach((n,i)=>n.value=s.notes[i]||'');checks.forEach((c,i)=>c.checked=s.checks[i]===true)
 stale();sync()
}
try{
 const last=JSON.stringify({title:id+' '+$('h1').firstChild.textContent,path:location.pathname})
 localStorage.setItem('mc:v1:last',last)
 if(work)localStorage.setItem('mc:foundation:last',last)
 if(localStorage.getItem(key))restore(JSON.parse(localStorage.getItem(key)))
}catch{$('#save').textContent='請檢查本機儲存或備份 · Check local storage or your backup'}
$('#upload').onchange=async e=>{const f=e.target.files[0];if(!f)return
 try{if(f.size>2000000)throw Error();const s=JSON.parse(await f.text());if(s.id!==id)throw Error()
 if(confirm('取代本課草稿？ Replace this lesson draft?')){restore(s);save()}}
 catch{$('#save').textContent='請用同一課的備份 · Use a backup from this lesson'}e.target.value=''}
if($('#claim'))$('#claim').onchange=e=>$('#feedback').textContent=({a:'只有一天的模擬。 Only one day was simulated.',b:'(8 − 6) / 8 = 25%　留意適用範圍。 Keep the scope.'})[e.target.value]||''
function plot(text){
 if(flavor==='elective')return plotExperiment(chart,text)
 const xy=text.split('\n').filter(l=>l.startsWith('xy ')).map(l=>l.split(' ').slice(1).map(Number)).filter(a=>a.length===2&&a.every(Number.isFinite)).slice(0,500)
 if(xy.length<2)return
 const xl=xy.map(a=>a[0]),yl=xy.map(a=>a[1]),X=Math.max(...xl),Y=Math.max(...yl),x=Math.min(...xl),y=Math.min(...yl)
 const pts=xy.map(([a,b])=>[55+396*(a-x)/(X-x||1),164-138*(b-y)/(Y-y||1)])
 chart.innerHTML='<svg viewBox="0 0 500 205" role="img" aria-label="數據圖 Data plot"><path d="M55 14V164H472" stroke="currentColor" fill="none"/><polyline points="'+pts.join(' ')+'" stroke="var(--ink)" fill="none" stroke-width="2"/>'+pts.map(([u,v])=>'<circle cx="'+u+'" cy="'+v+'" r="3" fill="var(--ink)"/>').join('')+'<text x="8" y="25">'+(+Y.toPrecision(3))+'</text><text x="8" y="159">'+(+y.toPrecision(3))+'</text><text x="53" y="187">'+x+'</text><text x="445" y="187">'+X+'</text></svg><p>數據點 · Data (x, y)</p>';chart.hidden=false
}
const retry='重試執行或下載程式。 Retry or download the code.'
run.onclick=()=>{
 if(!valid)return
 save();chart.hidden=true;stop.disabled=false;run.disabled=true;result.textContent='正在載入及執行 · Loading and running Python…'
 try{
 worker??=new Worker(document.body.dataset.base+'python-worker.mjs',{type:'module'})
 worker.onmessage=({data})=>{
  finish(!!data.error)
  const text=data.out||''
  if(data.error){
   result.textContent='執行失敗 · Run failed\n'+explainPython(data.error,code.value)+'\n'+retry+(text?'\n\n中斷前的輸出 · Output before the error\n'+text:'')
   return
  }
  result.textContent='本次輸出 · Current output\n'+(text||'沒有文字輸出。用 print(2 + 3) 試印一個值，再印出你的變數。 · No text output. Try print(2 + 3), then print your variable.')
  plot(text)
}
 worker.onerror=e=>{finish();result.textContent='載入失敗 · Load failed. '+retry}
 timeout=setTimeout(()=>{finish();result.textContent='已逾時 · Timed out. '+retry},90000)
 worker.postMessage(code.value)
 }catch{finish();result.textContent=retry}
}
stop.onclick=()=>{finish();result.textContent='已停止 · Stopped'}
all('[data-down]').forEach(b=>b.onclick=()=>{
 const ext=b.dataset.down
 const lines=s=>s.match(/.*\n|.+$/g)||[]
 const md='# '+id+' '+$('h1').innerText+'\n\n'+notes.map(n=>'## '+n.parentNode.firstChild.textContent+'\n\n'+n.value).join('\n\n')+(work?'\n\n'+work.report():'')
 const file=({py:code.value,json:JSON.stringify(snapshot(),null,2),md:md+'\n\n~~~python\n'+code.value+'\n~~~\n',ipynb:JSON.stringify({nbformat:4,nbformat_minor:5,metadata:{kernelspec:{name:'python3',language:'python',display_name:'Python 3'}},cells:[{cell_type:'markdown',id:'journal',metadata:{},source:lines(md)},{cell_type:'code',id:'model',execution_count:null,metadata:{},outputs:[],source:lines(code.value)}]},null,2)})[ext]
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([file],{type:'application/octet-stream'}));a.download='model-'+id+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
})
sync();show(0);choose(location.hash.slice(1),false)
// A link to the same lesson can switch the mode without a new page load.
window.addEventListener('hashchange',()=>{
 const dest=location.hash.slice(1)
 if(['read','present','lab'].includes(dest)||!dest){
  choose(dest||'read',false)
  if(dest) $('.tabs').scrollIntoView({block:'start'})
 }else if(mode!=='read'&&document.getElementById(dest)?.closest('#read')){
  choose('read',false)
  document.getElementById(dest).scrollIntoView({block:'start'})
 }
})
if(work){
 // The exercise starts in a template area and moves into the reading panel.
 const anchor=document.getElementById(location.hash.slice(1))
 if(anchor?.matches('[data-task]')&&anchor.closest('#read')){
  const fold=anchor.closest('details')
  if(fold)fold.open=true
  requestAnimationFrame(()=>anchor.scrollIntoView({block:'start'}))
 }
 const params=new URLSearchParams(location.search)
 const source=params.get('back'), task=params.get('review')
 const card=all('[data-type="later"]').find(el=>el.dataset.task===task)
 const target=routes['foundation-'+source]
 if(card&&target){
  const resume=document.createElement('a')
  resume.href=target+'#revisit'
  resume.textContent='↩ 返回第 '+source+' 課 · Back to lesson '+source
  card.append(resume)
  if(location.hash==='#task-'+task)requestAnimationFrame(()=>card.scrollIntoView({block:'start'}))
 }
}
