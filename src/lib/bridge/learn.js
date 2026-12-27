import {rows,map,maths} from './map.mjs'

const prefix='mc:maths:v1:'
function read(key){
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
function write(key,value){
 try{localStorage.setItem(key,JSON.stringify(value))}
 catch{document.querySelector('#math-notice').textContent='本機無法保存，請另抄筆記。 · Storage unavailable. Copy your notes.'}
}
function state(id){
 const value=read(prefix+id)
 return value && typeof value==='object' ? value : {}
}
function complete(id){
 return [0,1,2].every(i=>state(id).checks?.[i]===true)
}
const all=rows.slice(10).map(([id])=>id)
function safeReturn(raw,base){
 if(!raw||raw.length>3800)return
 try{
  const target=new URL(raw,location.origin)
  if(target.origin!==location.origin||!target.pathname.startsWith(base))return
  const path=target.pathname.slice(base.length)
  if(/^core\/unit\/\d{1,2}\.\d\/$/.test(path)||path===maths()||rows.some(([id])=>maths(id)===path))return target
 }catch{}
}
export function initMaths(){
 const root=document.querySelector('[data-maths]')
 if(!root)return
 const find=q=>root.querySelector(q),each=(q,fn)=>root.querySelectorAll(q).forEach(fn)
 const base=document.body.dataset.base, id=root.dataset.lesson
 const params=new URLSearchParams(location.search),back=safeReturn(params.get('back'),base)
 let mode=params.get('mode')==='class'?'class':'study'
 const data=state(id)
 const views={study:{},class:{}}
 const code=find('#math-code')
 let classCode=code?.defaultValue
 let stop=()=>{}
 const route=path=>new URL(base+path,location.origin)
 const save=()=>write(prefix+id,data)
 function remember(el){
  if(id)views[mode].step=el.closest('section[id]')?.id
  if(!id||mode!=='study'||back)return
  const anchor=el.closest('section[id]')?.id||'predict'
  const item={path:base+maths(id)+'?mode=study#'+anchor,title:document.title.split(' · 數學建模班')[0]}
  write('mc:resume:v2',item)
  write(prefix+'last',{id,anchor})
 }
 const nextId=()=>all.slice(map[id]?.index>=10?map[id].index-9:0).find(k=>!complete(k))||all.find(k=>k!==id&&!complete(k))
 const label=k=>k.toUpperCase()+'　'+map[k].title.join(' · ')
 const linkText=(a,k,prefix='')=>{
  a.href=route(k?maths(k):'core/unit/6.1/?track=course')
  a.textContent=prefix+(k?label(k):'6.1　模型一 · Model 1')+' →'
 }
 function updateNext(){
  const advance=find('#advance')
  if(!advance)return
  advance.hidden=!!back
  if(back)return
  if(mode==='class'){
   linkText(advance,id.startsWith('b')?'d01':rows[map[id].index+1]?.[0])
  }else{
   const target=nextId()
   if(!complete(id)&&!target){advance.href=route(maths());advance.textContent='檢查進度 · Review progress →'}
   else linkText(advance,target)
  }
  applyMode(advance)
 }
 function applyMode(a){
  const url=new URL(a.href)
  url.searchParams.set('mode',mode)
  if(back&&url.pathname.startsWith(base+maths()))url.searchParams.set('back',back.pathname+back.search+back.hash)
  a.href=url
 }
 function directory(){
  const start=find('#math-next')
  const study=mode==='study'
  const saved=read(prefix+'last')
  const resume=study&&saved&&Object.hasOwn(map,saved.id)&&!complete(saved.id)
  const target=study?resume?saved.id:all.find(k=>!complete(k)):'d01'
  linkText(start,target,resume?'繼續 · Resume　':'')
  if(resume&&['predict','derive','python','apply','retest'].includes(saved.anchor))start.hash=saved.anchor
  const n=all.filter(complete).length
  find('#tally').textContent='已自評 · Self-checked　'+n+' / '+all.length
  each('[data-item]',a=>{
   const done=study&&complete(a.dataset.item)
   a.querySelector('.flag').textContent=done?'✓':'→'
   a.classList.toggle('is-checked',done)
  })
 }
 function show(v){
  mode=v
  root.dataset.view=v
  each('form[data-quick]',form=>{
   form.reset()
   form.querySelector('[data-good]').hidden=true
   form.querySelector('[data-again]').hidden=true
  })
  each('[data-view]',button=>button.setAttribute('aria-pressed',String(button.dataset.view===v)))
  if(code){
   stop()
   code.value=v==='class'?classCode:data.code??code.defaultValue
   find('#math-result').hidden=true
   each('details[data-reveal]',d=>d.open=views[v].folds?.includes(d)??false)
   updateNext()
  }else directory()
  each('[data-go],[data-maths-home]',applyMode)
 }
 each('[data-view]',button=>button.onclick=()=>{
  if(button.dataset.view===mode)return
  views[mode].folds=[...root.querySelectorAll('details[data-reveal][open]')]
  const dest=new URL(location.href)
  dest.searchParams.set('mode',button.dataset.view)
  if(id)dest.hash=views[button.dataset.view].step||'title'
  history.replaceState(history.state,'',dest)
  show(button.dataset.view)
  if(id)document.getElementById(dest.hash.slice(1))?.scrollIntoView()
 })
 if(back){
  each('[data-back]',a=>{
   a.href=back.href
   a.textContent='↩ 返回原題 · Return to '+(back.pathname.split('/').at(-2)||'lesson').toUpperCase()
   a.hidden=false
  })
 }
 each('[data-detour]',a=>{
  function setReturn(){
   const dest=new URL(a.href)
   const origin=new URL(location.href)
   const active=a.closest('form[data-quick]')?.querySelector('input')?.id || a.closest('section[id]')?.id
   if(active)origin.hash=active
   dest.searchParams.set('back',origin.pathname+origin.search+origin.hash)
   dest.searchParams.set('mode',mode)
   a.href=dest
  }
  a.addEventListener('click',setReturn)
  a.addEventListener('contextmenu',setReturn)
 })
 function revealHash(){
  const target=document.getElementById(location.hash.slice(1))
  if(!target)return
  const check=target.closest('#diagnose')?.querySelector('details')
  const fold=target.id==='retest'?target.querySelector('details'):check
  if(fold){fold.open=true;target.scrollIntoView({block:'center'})}
 }
 each('form[data-quick]',form=>{
  const field=form.querySelector('input')
  const good=form.querySelector('[data-good]'),again=form.querySelector('[data-again]')
  form.onsubmit=e=>{
   e.preventDefault()
   const value=field.value.normalize('NFKC').replace('−','-').trim()
   const ok=/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(value)&&Number(value)===Number(form.dataset.result)
   good.hidden=!ok
   again.hidden=ok
  }
  field.oninput=()=>{good.hidden=true;again.hidden=true}
 })
 window.addEventListener('hashchange',revealHash)
 requestAnimationFrame(revealHash)
 if(!id){
  const search=find('#math-filter'),groups=[...root.querySelectorAll('.m-group')]
  let previous
  search.oninput=()=>{
   const q=search.value.trim().toLowerCase()
   if(q&&!previous)previous=groups.map(g=>g.open)
   let total=0
   each('[data-item]',a=>{
    a.hidden=!a.dataset.search.toLowerCase().includes(q)
    if(!a.hidden)total++
   })
   groups.forEach((g,i)=>{
    g.hidden=!g.querySelector('[data-item]:not([hidden])')
    if(previous)g.open=q?!g.hidden:previous[i]
   })
   if(!q)previous=null
   each('.m-section',s=>s.hidden=!s.querySelector('.m-group:not([hidden])'))
   find('#matches').textContent=q?(total?total+' 項 · topics':'沒有相符課題 · No match'):''
  }
  each('.m-index a,a[href="#b"]',link=>link.addEventListener('click',()=>{search.value='';search.oninput()}))
  function focusRow(){
   const row=document.getElementById(location.hash.slice(1))
   if(!row?.dataset.item)return
   row.closest('details').open=true
   row.scrollIntoView({block:'center'})
  }
  window.addEventListener('hashchange',focusRow)
  window.addEventListener('pageshow',e=>{if(e.persisted)show(mode);focusRow()})
  show(mode)
  return
 }
 each('[data-draft]',el=>{
  el.value=data[el.dataset.draft]??''
  el.oninput=()=>{
   if(mode!=='study')return
   data[el.dataset.draft]=el.value
   save()
   remember(el)
  }
 })
 function mark(){
  const done=[0,1,2].every(i=>data.checks?.[i]===true)
  find('#marked').textContent=done?'✓ 自評完成 · Self-check complete':'未掌握的部分可重試 · Revisit any gaps'
  updateNext()
 }
 each('[data-check]',box=>{
  box.checked=!!data.checks?.[box.dataset.check]
  box.onchange=()=>{
   data.checks??={}
   data.checks[box.dataset.check]=box.checked
   save()
   mark()
   remember(box)
  }
 })
 each('.stepbar a,.jump',a=>a.addEventListener('click',()=>remember(document.getElementById(a.hash.slice(1)))))
 each('summary',s=>s.addEventListener('click',()=>remember(s)))
 code.oninput=()=>{
  if(mode==='study'){data.code=code.value;save();remember(code)}
  else classCode=code.value
 }
 const run=find('#math-run'),cancel=find('#math-stop'),output=find('#math-result')
 let worker,timer
 function finish(message){
  clearTimeout(timer)
  run.disabled=false
  cancel.hidden=true
  output.textContent=message
  output.hidden=false
 }
 stop=()=>{
  worker?.terminate()
  worker=null
  finish('已停止 · Stopped')
 }
 cancel.onclick=stop
 run.onclick=()=>{
  remember(code)
  run.disabled=true
  cancel.hidden=false
  output.hidden=false
  output.textContent='正在執行，首次載入需時 · Preparing Python…'
  timer=setTimeout(()=>{stop();finish('執行逾時，檢查迴圈或重試。 · Timed out. Check loops or retry.')},60000)
  try{
   worker??=new Worker(base+'python-worker.mjs',{type:'module'})
   worker.onmessage=({data:r})=>{
    if(r.loading)stop()
    finish([r.out,r.error,r.truncated?'輸出已截短 · Output truncated':''].filter(Boolean).join('\n')||'沒有輸出，試用 print · No output. Try print.')
   }
   worker.onerror=()=>{stop();finish('載入失敗，可下載筆記本重跑。 · Cannot load Python. Download the notebook to run locally.')}
   worker.postMessage(code.value)
  }catch(err){stop();finish(String(err))}
 }
 const reset=find('#math-reset')
 let restore=null
 reset.onclick=()=>{
  if(run.disabled)stop()
  const original=code.defaultValue
  if(restore!==null){code.value=restore;restore=null}
  else if(code.value!==original){restore=code.value;code.value=original}
  reset.textContent=restore===null?'↺ 原例 · Original':'↶ 還原修改 · Undo'
  code.oninput()
  output.hidden=true
 }
 each('button[data-view]',btn=>btn.addEventListener('click',()=>{
  restore=null
  reset.textContent='↺ 原例 · Original'
 }))
 mark()
 show(mode)
 views[mode].step=document.getElementById(location.hash.slice(1))?.closest('section[id]')?.id
 window.addEventListener('pagehide',()=>worker?.terminate())
 window.addEventListener('pageshow',e=>{if(e.persisted){worker=null;run.disabled=false;cancel.hidden=true}})
}
