// Keep navigation separate from lesson answers, paper drafts and handwritten pages.
const key='mc:resume:v2'
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function write(k,value){try{localStorage.setItem(k,JSON.stringify(value))}catch{/* Local storage is optional. */}}
export function initNavigation(){
 const base=document.body.dataset.base, path=location.pathname.slice(base.length)
 const params=new URLSearchParams(location.search)
 const control=document.getElementById('display-language')
 function language(value){
  if(!['zh','en','both'].includes(value))value='both'
  control.value=value
  document.documentElement.dataset.display=value
  document.documentElement.lang=value==='en'?'en':'zh-Hant'
 }
 language(params.get('display')||read('mc:display'))
 control.onchange=()=>{
  language(control.value)
  write('mc:display',control.value)
  if(params.has('display')){
   const u=new URL(location.href)
   u.searchParams.set('display',control.value)
   history.replaceState(history.state,'',u)
  }
 }
 // The generic class/study labels stay bilingual. Only switch matched translations.
 const back=document.getElementById('course-back')
 const id=params.get('fromUnit')
 const unit=path.match(/^core\/unit\/(\d+\.\d+)\/$/)?.[1]
 const advanced=/^(courses|advanced)\//.test(path)
 const lesson=document.querySelector('.lesson')
 const first=params.get('track')==='first'
 const temporary=['from','fromUnit','back','review'].some(k=>params.has(k))
 const isPaper=/^core\/papers\/[a-z0-9]+\/$/.test(path)
 if(id&&/^\d{1,2}\.\d$/.test(id)&&advanced){
  back.hidden=false
  back.href=base+'core/unit/'+id+'/?track=course&mode=study'
  back.textContent='↩ 返回共同課程 · Back to lesson '+id
 }
 // Keep the exact point of departure for the tab even inside an advanced branch.
 const returnKey='mc:detour'
 if(unit){
  document.addEventListener('click',e=>{
   const a=e.target.closest('a[href]')
   if(!a||!a.pathname.startsWith(base+'courses/'))return
   try{sessionStorage.setItem(returnKey,JSON.stringify({id:unit,url:location.pathname+location.search+location.hash}))}catch{}
  },true)
 }else if(advanced){
  try{
   const origin=JSON.parse(sessionStorage.getItem(returnKey))
   if(origin&&(!id||origin.id===id)&&/^\d{1,2}\.\d$/.test(origin.id)&&origin.url.startsWith(base+'core/unit/'+origin.id+'/')){
    back.hidden=false
    back.href=origin.url
    back.textContent='↩ 返回共同課程 · Back to lesson '+origin.id
   }
  }catch{}
 }else{try{sessionStorage.removeItem(returnKey)}catch{}}
 const home=document.querySelector('#resume')
 const valid=relative=>/^(?:core\/(?:unit\/\d+\.\d+|inquiry\/[pmg]\d+|papers\/[a-z0-9]+|start|transfer)|writing\/solo\/[a-z0-9-]+|courses\/[a-z0-9./-]+)\/$/.test(relative)&&!relative.includes('..')
 if(home){
  const saved=read(key)
  if(saved&&typeof saved.path==='string'&&saved.path.startsWith(base)){
   const u=new URL(saved.path,location.origin)
   const relative=u.pathname.slice(base.length)
   if(u.origin===location.origin&&u.pathname.startsWith(base)&&(valid(relative)||/^core\/maths\/[bdclp]\d{2}\/$/.test(relative))){
    home.href=u.href
    home.textContent='繼續學習 · Resume →'
    document.getElementById('entry-copy').textContent=saved.title
   }
  }
 }

 if(!valid(path)||temporary||(advanced&&!back.hidden)||(!lesson&&!isPaper&&!first&&path!=='core/start/'))return
 function remember(el){
  if(lesson?.dataset.lessonMode==='class'||new URLSearchParams(location.search).get('mode')==='class'||el.closest('#present'))return
  const u=new URL(location.href)
  for(const k of [...u.searchParams.keys()])if(!['track','mode','case','step'].includes(k))u.searchParams.delete(k)
  const section=el.closest('[data-task][id],#predict,#example,#check,#independent,[id^="concept-"],section[id],article[id],li[id]')
  if(section&&!el.closest('#lab'))u.hash=section.id
  if(el.closest('#lab'))u.hash='lab'
  const title=document.title.replace(/ · 數學建模班$/,'')
  write(key,{path:u.pathname+u.search+u.hash,title})
  if(lesson)write('mc:v1:last',{title,path:u.pathname})
  if(unit)write('mc:foundation:last',{title,path:u.pathname})
 }
 document.querySelector('main').addEventListener('input',e=>{
  if(e.isTrusted&&e.target.matches('textarea,input:not([type=search]),[contenteditable]'))remember(e.target)
 })
 document.querySelector('main').addEventListener('click',e=>{
  if(!e.isTrusted)return
  const a=e.target.closest('a[href^="#"],[data-mode="lab"],[data-verify],#run')
  if(!a)return
  if(a.hash&&document.getElementById(a.hash.slice(1))){
   const target=document.getElementById(a.hash.slice(1))
   if(target.closest('#present'))return
   setTimeout(()=>remember(target),0)
  }else if(!a.hash)setTimeout(()=>remember(a),0)
 })
}
