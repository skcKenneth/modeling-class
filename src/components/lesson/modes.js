// Only the view changes. The journal retains the original task nodes and keys.
export function lessonModes({choose,routes}){
 const root=document.querySelector('.lesson.foundation')
 if(!root)return
 const one=s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)]
 const {id,firstTask}=root.dataset
 const params=new URLSearchParams(location.search)
 const track=params.get('track')==='first'&&firstTask?'first':params.get('track')==='course'?'course':'chapter'
 const from=params.get('from')
 let mode=track!=='first'&&params.get('mode')==='class'?'class':'study'
 const position={class:'lesson',study:'lesson'}
 if(mode==='class'&&location.hash.startsWith('#task-'))position.study=location.hash.slice(1)
 const safeStep=step=>/^(?:predict|read|lesson|example|present|lab|independent|writing|check|fieldwork|revisit|advanced-simplex|task-[0-9.]+-(?:capstone|[0-9]+-(?:now|later|repair|stretch))|concept-\d+)$/.test(step)
 const here=()=>location.hash.slice(1)
 const makeURL=(path,step)=>{
  const dest=new URL(path,location.href)
  if(track!=='chapter')dest.searchParams.set('track',track)
  if(params.has('mode')||mode==='class')dest.searchParams.set('mode',mode)
  if(step)dest.hash=step
  return dest
 }
 root.dataset.track=track
 if(track==='first'){
  // Move only the existing slot. The exercise can still travel to the lab.
  one('#first-work').append(one('[data-slot="'+firstTask+'"]'))
 }
 const back=one('#return')
 if(Object.hasOwn(routes,from)&&from.startsWith('foundation-')&&params.has('step')){
  const source=from.slice('foundation-'.length)
  back.textContent='↩ 返回 '+source+' · Return to '+source
  back.hidden=false
  one('.adjacent').hidden=true
  one('[data-return-next]').hidden=false
 }

 function update(){
  root.dataset.lessonMode=mode
  all('[data-lesson-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lessonView===mode)))
  for(const a of all('[data-review-unit]')){
   const link=makeURL(a.href)
   link.searchParams.set('from',id)
   link.searchParams.set('step',safeStep(here())?here():'lesson')
   a.href=link
  }
  if(!one('[data-return-next]').hidden){
   const step=safeStep(params.get('step'))?params.get('step'):'example'
   back.href=makeURL(routes[from],step)
   const next=one('[data-return-next]')
   next.href=back.href
   next.textContent=back.textContent
  }
  for(const a of all('[data-chapter-next],[data-course-next]')){
   if(!a.pathname.includes('/core/unit/')&&!a.pathname.includes('/core/maths/'))continue
   const link=new URL(a.href)
   link.searchParams.set('mode',mode)
   a.href=link
  }
  for(const a of all('[data-step]')){
   if(a.dataset.step===here())a.setAttribute('aria-current','step')
   else a.removeAttribute('aria-current')
  }
 }
 function goTo(step){
  choose(['lab','present'].includes(step)?step:'read',false)
  const a=document.getElementById(step)
  for(let fold=a?.closest('details');fold;fold=fold.parentElement?.closest('details'))fold.open=true
  if(a){
   const target=a.classList.contains('panel')?one('.tabs'):a
   target.scrollIntoView({block:'start'})
  }
 }

 all('[data-lesson-view]').forEach(button=>button.addEventListener('click',()=>{
  if(button.dataset.lessonView===mode)return
  position[mode]=safeStep(here())?here():'lesson'
  mode=button.dataset.lessonView
  const next=new URL(location.href)
  params.set('mode',mode)
  next.searchParams.set('mode',mode)
  next.hash=position[mode]
  history.replaceState(history.state,'',next)
  update()
  goTo(position[mode])
  window.dispatchEvent(new CustomEvent('lesson-mode',{detail:{mode,track,id}}))
 }))
 one('[data-copy]').addEventListener('click',async()=>{
  const share=new URL(location.pathname,location.origin)
  share.searchParams.set('mode','class')
  share.hash=one('[data-assign]').hash
  const status=one('[data-copied]')
  try{
   await navigator.clipboard.writeText(share.href)
   status.textContent='已複製題目連結 · Task link copied'
  }catch{status.textContent=share.href}
 })
 window.addEventListener('hashchange',()=>{
  update()
  if(here()==='advanced-simplex'||here()==='concept-2')goTo(here())
 })
 root.addEventListener('click',e=>{
  if(e.target.closest('[data-mode],[data-switch]'))update()
 })
 update()
 const initial=here()
 if(track==='first'&&initial!=='task-'+firstTask){
  choose('read',false)
  if(initial)history.replaceState(history.state,'','#task-'+firstTask)
 }else if(safeStep(initial))requestAnimationFrame(()=>goTo(initial))
}
