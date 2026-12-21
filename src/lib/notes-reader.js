import {getDocument,GlobalWorkerOptions} from 'pdfjs-dist'
import figures from './notes-figures.json'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import {draw,hit,annotated,readInk,writeInk,hasUnsaved,olderRevisions,validateBackup} from './notes-ink.js'
GlobalWorkerOptions.workerSrc=workerUrl

const $=id=>document.getElementById(id)
const all=selector=>[...document.querySelectorAll(selector)]
const base=document.body.dataset.base, root=base+'notes-files/'
const desk=$('desk'),paper=$('paper'),viewer=$('viewer'),ink=$('ink'),ctx=ink.getContext('2d')
const query=new URLSearchParams(location.search)
const compact=matchMedia('(max-width:1060px)')
let manifest,items,doc,lang=query.get('lang')==='en'?'en':'zh'
let current=1,zoom=1,pageWidth=595,opening=0,drawing=0,renderTask,timer,searchId=0
let tool='pan',color='#1f469f',marker='#ffca15',active=null,frame=0
let student,saveId=0
const words=(zh,en)=>lang==='zh'?zh:en
const local=pair=>pair[lang==='zh'?0:1]
const unit=() => doc?.refs[current-1]?.item ?? doc?.item
const key=()=>doc?.refs[current-1]?.id
const strokes=()=>doc?.records.get(key())||[]
const edition=()=>doc?.private?'teacher':$('edition').value
const label=()=>doc?.private?words('教師版 · 本機','Instructor · local'): $('edition').selectedOptions[0].textContent
const titles=all('[data-en]').map(el=>[el,el.textContent])
function translate(){
 document.documentElement.lang=lang==='zh'?'zh-Hant':'en'
 $('lang').value=lang
 for(const [el,zh] of titles)el.textContent=words(zh,el.dataset.en)
 $('filter').placeholder=words('搜尋課號或標題','Filter by number or title')
}
function showMenu(open){
 desk.classList.toggle('menu',open)
 $('menu').setAttribute('aria-expanded',String(open))
 if(open)$('lessons').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'})
}
function message(value){
 $('message').textContent=value
 $('message').hidden=!value
 paper.hidden=!!value
}
function status(ok=true){
 $('saved').textContent=ok?words('已儲存於本機','Saved locally'):words('未儲存，請備份','Not saved · back up')
 $('saved').classList.toggle('error',!ok)
}
function report(zh='',en='',error=false){
 $('report').textContent=words(zh,en)
 $('report').classList.toggle('error',error)
}
function element(type,text){
 const el=document.createElement(type);el.textContent=text;return el
}
function lessonList(){
 if(!manifest)return
 const filter=$('filter').value.trim().toLowerCase()
 const list=$('lessons');list.replaceChildren()
 let previous
 for(const item of manifest.items){
  if(item.course!==$('course').value|| (doc?.private&&!doc.start.has(item.id)))continue
  if(![item.number,item.id,...item.title].join(' ').toLowerCase().includes(filter))continue
  if(previous!==item.chapter){
   list.append(element('p',words('第 '+item.chapter+' 章','Chapter '+item.chapter)))
   previous=item.chapter
  }
  const b=element('button','')
  b.dataset.lesson=item.id
  b.append(element('b',item.number),element('span',local(item.title)))
  const jump=(offset=0)=>{
   if(compact.matches)showMenu(false)
   if(doc?.start.has(item.id))go(doc.start.get(item.id)+offset)
   else if(!doc?.private)openPublic(item,{offset})
  }
  b.onclick=()=>jump()
  const page=figures[item.id]
  if(String(manifest.rev)==='3'&&Number.isInteger(page)){
   const row=element('div','')
   row.className='lessonRow'
   const f=element('button',words('圖解','Figure'))
   f.dataset.figure=item.id
   f.title=words('本節第 '+page+' 頁','Lesson page '+page)
   f.setAttribute('aria-label',item.number+' '+f.textContent+' · '+f.title)
   f.onclick=()=>jump(page-1)
   row.append(b,f)
   list.append(row)
  }else list.append(b)
 }
 if(!list.children.length)list.append(element('p',words('找不到課節','No results')))
 mark()
}
function mark(){
 const id=unit()?.id
 for(const button of all('[data-lesson]'))button.setAttribute('aria-current',String(button.dataset.lesson===id))
 for(const button of all('[data-figure]')){
  const k=button.dataset.figure
  button.classList.toggle('onFigure',Boolean(doc&&k===id&&current===doc.start.get(k)+figures[k]-1))
 }
}
function catalog(){
 $('course').replaceChildren(...Object.entries(manifest.courses).map(([id,title])=>new Option(local(title),id)))
 $('course').value=doc.item.course
 $('filter').value=''
 lessonList()
 $('lessons').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'})
}
function navigate(){
 const u=unit()
 $('title').textContent=(doc.private?label()+'　':'')+u.number+'　'+local(u.title)
 $('title').title=$('title').textContent
 $('courseLink').href=base+u.route.replace(/^\/?(modeling-class\/)?/,'')
 $('place').textContent=label()+'　/　'+local(manifest.courses[u.course])+'　/　'+u.number
 $('page').value=current
 $('page').max=$('total').textContent=doc.pdf.numPages
 $('prev').disabled=current<=1&&!adjacent(-1)
 $('next').disabled=current>=doc.pdf.numPages&&!adjacent(1)
 mark()
 // No instructor file information ever enters the address bar or history.
 if(!doc.private){
  const state={id:u.id,lang,edition:edition(),volume:$('volume').value,page:String(current)}
  history.replaceState(null,'','?'+new URLSearchParams(state))
  student={item:u,...state}
 }
}

function keyFor(item,volume){
 if(volume==='chapter')return item.course+'-ch'+item.chapter
 if(volume==='book')return item.course+'-book'
 return item.id
}
function pageRefs(id,language,role,count){
 const store=language+'-'+(role==='teacher'?'class':role)
 const start=new Map(),refs=[]
 let volume
 for(const item of manifest.items){
  const match=['lesson','chapter','book'].find(v=>keyFor(item,v)===id)
  if(!match)continue
  volume=match
  start.set(item.id,refs.length+1)
  const n=item.pages[store]
  if(!Number.isInteger(n)||n<1)throw Error('layout')
  for(let i=1;i<=n;i++)refs.push({id:item.id+':'+i,item})
 }
 if(!refs.length||refs.length>count||volume==='lesson'&&refs.length!==count)throw Error('layout')
 const item=refs[0].item
 for(let i=1;refs.length<count;i++)refs.push({id:id+':index:'+i,item:refs.at(-1).item})
 return {refs,start,item,volume}
}
function resetPage(){
 finish()
 drawing++
 renderTask?.cancel()
 renderTask=null
 $('links').replaceChildren()
 $('results').replaceChildren()
 $('count').textContent=''
 $('term').value=''
 searchId++
 if(doc){
  doc.pdf.loadingTask.destroy().catch(()=>{})
  doc=null
 }
 for(const canvas of [$('pdf'),ink])canvas.width=1
 $('saved').textContent=''
 $('place').textContent=''
 $('filename').textContent=''
 $('download').removeAttribute('href')
 $('download').hidden=true
 $('title').textContent=words('手寫講義','Lecture notes')
 $('title').removeAttribute('title')
 $('archive').hidden=true
 $('paper').removeAttribute('data-page')
 $('lessons').replaceChildren()
 message(words('正在打開講義…','Opening notes…'))
}
function mode(privateFile){
 desk.classList.toggle('private',privateFile)
 for(const id of ['lang','volume','edition','courseLink'])$(id).hidden=privateFile
 $('course').disabled=privateFile
 $('student').hidden=!privateFile
}
// Only the public catalogue and public PDFs use this path. Never send local files.
async function fetchNotes(path,options={},token){
 for(const delay of [600,1600,0]){
  if(token!==undefined&&token!==opening)throw Error('superseded')
  let response
  try{response=await fetch(path,options)}
  catch(err){
   if(!delay||!(err instanceof TypeError))throw err
   await new Promise(resolve=>setTimeout(resolve,delay))
   continue
  }
  if(response.ok)return response
  const retry=response.headers.get('Retry-After')
  const wait=retry===null?delay:/^\d+$/.test(retry)?1000*Number(retry):Date.parse(retry)-Date.now()
  if(!delay||![408,502,503,504].includes(response.status)||!Number.isFinite(wait)||wait>5000){
   throw Error('HTTP '+response.status)
  }
  await response.body?.cancel()
  await new Promise(resolve=>setTimeout(resolve,Math.max(delay,wait)))
 }
}
async function openPublic(item,options={}){
 if(!item)return
 const version=$('lang').value+'-'+$('edition').value
 const id=keyFor(item,$('volume').value)
 await load({path:root+version+'/'+id+'.pdf',item,id,version,...options})
}
async function load(request){
 const token=++opening
 resetPage()
 mode(!!request.file)
 if(!request.file)lang=$('lang').value
 translate()
 let pdf,task
 try{
  let bytes
  if(request.file)bytes=new Uint8Array(await request.file.arrayBuffer())
  else{
   const response=await fetchNotes(request.path,{},token)
   bytes=new Uint8Array(await response.arrayBuffer())
  }
  if(token!==opening)return
  task=getDocument({data:bytes.slice(),isEvalSupported:false,enableXfa:false,useWasm:false})
  pdf=await task.promise
  const {info}=await pdf.getMetadata()
  const [tag,language,role,id,rev]=String(info.Subject||'').split('|')
  if(tag!=='mcnotes'||!['zh','en'].includes(language)||String(manifest.rev)!==rev||
    (request.file?role!=='teacher':id!==request.id||language+'-'+role!==request.version))throw Error('edition')
  const map=pageRefs(id,language,role,pdf.numPages)
  const prefix=[map.item.course,language,role].join('|')
  const scope=prefix+'|'+rev
  const {records,failed}=await readInk(scope)
  if(token!==opening){task.destroy().catch(()=>{});return}
  lang=language
  translate()
  doc={...map,id,pdf,bytes,records,failed,scope,prefix,rev,private:!!request.file,path:request.path,undo:[],redo:[]}
  $('volume').value=doc.volume
  $('archive').hidden=true
  olderRevisions(prefix,rev).then(revs=>{
   if(token===opening){doc.older=revs;$('archive').hidden=!revs.length}
  }).catch(()=>{})
  status(!failed)
  const remembered=request.file&&student?.lang===language&&student.edition==='class'&&
   keyFor(student.item,student.volume)===id?Number(student.page):0
  const start=doc.start.get(request.item?.id)||1
  const page=request.absolute||remembered||Math.min(start+(request.offset||0),pdf.numPages)
  go(page)
  catalog()
 }catch(error){
  if(task&&task!==doc?.pdf.loadingTask)task.destroy().catch(()=>{})
  if(token!==opening)return
  console.warn('Lecture reader',String(error))
  message(request.file?words('請選擇本修訂版的教師講義，或切回學生版。','Choose a matching instructor PDF or return to student view.'):
   words('暫時無法打開這份講義。請重新整理或選擇其他課節。','Cannot load these notes. Refresh or choose another lesson.'))
  if(!request.file){
   $('course').replaceChildren(...Object.entries(manifest.courses).map(([id,title])=>new Option(local(title),id)))
   $('course').value=request.item.course
   lessonList()
  }
 }
}
function returnToClass(){
 if(doc?.private){
  const item=unit()
  $('lang').value=lang
  $('edition').value='class'
  $('volume').value=doc.volume
  openPublic(item,{absolute:current})
  return
 }
 const {lang:language='zh',edition:role='class',volume='lesson',item=manifest.items[0],page='1'}=student||{}
 $('lang').value=language
 $('edition').value=role
 $('volume').value=volume
 openPublic(item,{absolute:Number(page)})
}
function go(number){
 if(!doc)return
 finish()
 current=Math.max(1,Math.min(doc.pdf.numPages,Math.round(Number(number)||1)))
 doc.undo=[];doc.redo=[]
 navigate()
 buttons()
 paint(true)
}
function adjacent(direction){
 if(doc.private||doc.volume==='book')return
 const ends=[...doc.start.keys()]
 const i=manifest.items.indexOf(items.get(direction>0?ends.at(-1):ends[0]))
 const item=manifest.items[i+direction]
 if(item?.course===doc.item.course)return item
}
function step(direction){
 if(!doc)return
 const target=current+direction
 if(target>=1&&target<=doc.pdf.numPages){go(target);return}
 openPublic(adjacent(direction),{absolute:direction<0?Number.MAX_SAFE_INTEGER:1})
}
async function links(page,view,token){
 const refs=await page.getAnnotations()
 for(const annotation of refs){
  if(!annotation.dest||!annotation.rect||token!==drawing)continue
  const dest=typeof annotation.dest==='string'?await doc.pdf.getDestination(annotation.dest):annotation.dest
  if(!dest||token!==drawing)continue
  const target=Number.isInteger(dest[0])?dest[0]:await doc.pdf.getPageIndex(dest[0])
  if(token!==drawing)return
  const [x1,y1,x2,y2]=view.convertToViewportRectangle(annotation.rect)
  const b=element('button','')
  b.title=words('跳至第 '+(target+1)+' 頁','Go to page '+(target+1))
  b.setAttribute('aria-label',b.title)
  Object.assign(b.style,{left:100*Math.min(x1,x2)/view.width+'%',top:100*Math.min(y1,y2)/view.height+'%',
   width:100*Math.abs(x1-x2)/view.width+'%',height:100*Math.abs(y1-y2)/view.height+'%'})
  b.onclick=()=>go(target+1)
  $('links').append(b)
 }
}
async function paint(top=false){
 if(!doc)return
 const token=++drawing
 finish()
 renderTask?.cancel()
 $('paper').removeAttribute('data-page')
 if(top)message(words('載入頁面…','Loading page…'))
 try{
  const page=await doc.pdf.getPage(current)
  if(token!==drawing)return
  const view=page.getViewport({scale:1})
  const available=viewer.clientWidth-2*parseFloat(getComputedStyle(viewer).paddingLeft)
  const width=Math.max(180,Math.min(1000,available)*zoom),height=width*view.height/view.width
  const dpr=Math.min(Math.max(devicePixelRatio,1.6),Math.sqrt(11000000/(width*height)))
  const bitmap=document.createElement('canvas')
  bitmap.id='pdf'
  bitmap.width=Math.ceil(width*dpr)
  bitmap.height=Math.ceil(height*dpr)
  const viewport=page.getViewport({scale:bitmap.width/view.width})
  const task=renderTask=page.render({canvas:bitmap,viewport})
  await task.promise
  if(token!==drawing)return
  finish()
  const fraction=viewer.scrollTop/(paper.clientHeight||1)
  pageWidth=view.width
  paper.style.width=width+'px'
  paper.style.height=height+'px'
  $('pdf').replaceWith(bitmap)
  $('links').replaceChildren()
  ink.width=bitmap.width;ink.height=bitmap.height
  redraw()
  message('')
  paper.dataset.page=current
  viewer.scrollTop=top?0:fraction*height
  if(top)viewer.scrollLeft=0
  links(page,view,token).catch(()=>{})
 }catch(error){
  if(token===drawing&&error.name!=='RenderingCancelledException')message(words('無法顯示這頁。請試試原版 PDF。','Could not display this page. Try the original PDF.'))
 }
}
function setZoom(value){
 zoom=Math.max(.5,Math.min(3,value))
 $('fit').textContent=Math.round(zoom*100)+'%'
 paint()
}
function buttons(){
 $('undo').disabled=!doc?.undo.length
 $('redo').disabled=!doc?.redo.length
 paper.dataset.tool=tool
 for(const button of all('[data-tool]')){
  if(!['undo','redo'].includes(button.id))button.setAttribute('aria-pressed',String(tool===button.id))
 }
 for(const button of all('[data-ink]'))button.setAttribute('aria-pressed',String(button.dataset.ink===(tool==='highlight'?marker:color)))
}
function redraw(){
 ctx.clearRect(0,0,ink.width,ink.height)
 for(const stroke of strokes())draw(ctx,stroke,pageWidth)
 if(active?.stroke)draw(ctx,active.stroke,pageWidth)
}
function refreshInk(){
 if(frame)return
 frame=requestAnimationFrame(()=>{frame=0;redraw()})
}
function save(changes){
 const state=doc,id=++saveId
 $('saved').textContent=words('儲存中…','Saving…')
 writeInk(doc.scope,changes).then(ok=>{
  if(state!==doc||id!==saveId)return
  state.failed=!ok
  status(ok)
 })
}
function commit(next,undo,redo){
 undo.push(strokes())
 if(undo.length>80)undo.shift()
 if(redo)redo.length=0
 doc.records.set(key(),next)
 refreshInk()
 save([[key(),next]])
 buttons()
}
function record(e){
 if(!active||e.pointerId!==active.id)return
 const {width:w,height:h,left,top}=ink.getBoundingClientRect()
 const limit=n=>Math.max(0,Math.min(1,n))
 const point=[limit((e.clientX-left)/w),limit((e.clientY-top)/h)]
 if(active.stroke){
  const prev=active.stroke.points.at(-1)
  if(prev&&Math.hypot((point[0]-prev[0])*w,(point[1]-prev[1])*h)<.65)return
  active.stroke.points.push(point)
 }else{
  const next=strokes().filter(s=>!hit(s,point,w,h,pageWidth))
  if(next.length!==strokes().length)doc.records.set(key(),next)
 }
 refreshInk()
}
function finish(e){
 if(!active||e&&active.id!==e.pointerId)return
 if(e?.type==='pointerup')record(e)
 const {stroke,before}=active
 active=null
 const next=stroke?[...before,stroke]:strokes()
 if(before===next)return
 doc.records.set(key(),before)
 commit(next,doc.undo,doc.redo)
}
ink.onpointerdown=e=>{
 if(active||!doc||tool==='pan'||e.button!==0||!paper.dataset.page)return
 e.preventDefault()
 ink.setPointerCapture(e.pointerId)
 const high=tool==='highlight'
 const stroke=tool==='erase'?null:{color:high?marker:color,width:Number($('weight').value)*(high?7:1),marker:high,points:[]}
 active={id:e.pointerId,stroke,before:strokes()}
 record(e)
}
ink.onpointermove=e=>{
 if(!active||active.id!==e.pointerId)return
 const events=e.getCoalescedEvents?.()
 if(events?.length)for(const point of events)record(point)
 else record(e)
}
ink.onpointerup=ink.onpointercancel=ink.onlostpointercapture=finish
ink.oncontextmenu=e=>e.preventDefault()
for(const b of all('[data-tool]'))b.onclick=()=>{
 finish()
 if(b.id==='undo'&&doc?.undo.length)commit(doc.undo.pop(),doc.redo)
 else if(b.id==='redo'&&doc?.redo.length)commit(doc.redo.pop(),doc.undo)
 else if(b.id!=='undo'&&b.id!=='redo')tool=b.id
 buttons()
}
for(const b of all('[data-ink]'))b.onclick=()=>{
 finish()
 if(tool==='highlight')marker=b.dataset.ink
 else{color=b.dataset.ink;tool='pen'}
 buttons()
}

function download(name,content,type){
 const link=element('a','')
 link.href=URL.createObjectURL(new Blob([content],{type}))
 link.download=name;link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
function subset(state=doc){
 return new Map(state.refs.filter(r=>state.records.get(r.id)?.length).map(r=>[r.id,state.records.get(r.id)]))
}
function backup(records=subset(),scope=doc.scope){
 if(!records.size){report('本冊未有筆跡。','No handwriting in this volume.');return}
 const name=[scope.replaceAll('|','-'),doc.id,Date.now()].join('-')
 download(name+'.json',JSON.stringify({format:'mc-ink/1',scope,pages:[...records]}),'application/json')
 report('已建立筆跡備份。','Ink backup prepared.')
}
$('files').onclick=()=>{
 finish()
 report()
 const enabled=!!doc
 $('filename').textContent=doc?$('title').textContent+' · '+label()+' · '+$('volume').selectedOptions[0].textContent:''
 $('download').hidden=!doc?.path
 if(doc?.path)$('download').href=doc.path
 for(const id of ['export','backup','import'])$(id).disabled=!enabled
 $('filebox').showModal()
}
for(const b of all('[data-close]'))b.onclick=()=>b.closest('dialog').close()
$('backup').onclick=()=>backup()
$('archive').onclick=async()=>{
 try{
  for(const rev of doc.older){
   const scope=doc.prefix+'|'+rev
   const {records}=await readInk(scope)
   backup(records,scope)
  }
  report('舊版筆跡已分開匯出，請保留相應的舊版講義。','Previous inks exported separately. Keep the original editions.')
 }catch{report('無法讀取舊版筆跡。','Cannot recover older ink.',true)}
}
$('local').onclick=()=>$('pick').click()
$('pick').onchange=e=>{
 const file=e.target.files[0]
 if(!file)return
 e.target.value=''
 $('filebox').close()
 load({file})
}
$('import').onclick=()=>$('restore').click()
$('restore').onchange=async e=>{
 const file=e.target.files[0]
 if(!file||!doc)return
 e.target.value=''
 const state=doc
 try{
  const data=JSON.parse(await file.text())
  if(state!==doc)return
  const restored=validateBackup(data,doc.scope,new Set(doc.refs.map(r=>r.id)))
  const overlap=[...restored.keys()].filter(id=>doc.records.get(id)?.length)
  if(overlap.length){
   const ids=overlap.slice(0,6).join(', ')+(overlap.length>6?'…':'')
   if(!confirm(words('以下頁面已有筆跡：','Pages with handwriting: ')+ids+
     words('。確定先另存原稿，再用匯入版本取代？取消可保留原稿。',' Save a copy and replace these pages? Cancel to keep local ink.')))return
   backup()
  }
  const ok=await writeInk(state.scope,restored,{importing:true})
  if(state!==doc)return
  if(!ok){
   report('未能儲存。原有筆跡已保留，請檢查本機空間。','Storage unavailable. Existing ink was kept. Check device space.',true)
   return
  }
  for(const [id,value] of restored)doc.records.set(id,value)
  doc.undo=[];doc.redo=[];buttons();redraw()
  status(ok)
  report('已匯入 '+restored.size+' 頁筆跡。','Restored '+restored.size+' pages.')
 }catch{
  report('無法匯入。請用原科目、語言、版本及修訂，打開包含所有備份頁面的分冊。原筆跡已保留。',
   'Check the file, course, language, edition, revision and volume. Open a book containing all backed-up pages. Existing ink was kept.',true)
 }
}
$('export').onclick=async()=>{
 const state=doc
 if(!state)return
 if(state.private&&!confirm(words('這份 PDF 包含教師內容，只供私人使用。繼續匯出？','This PDF contains private instructor content. Export it for personal use?')))return
 try{
  $('export').disabled=true
  report('正在整理手寫 PDF…','Preparing your PDF…')
  const bytes=await annotated(doc.bytes,doc.refs.map(r=>r.id),subset())
  if(state!==doc)return
  download([doc.id,lang,edition(),'ink.pdf'].join('-'),bytes,'application/pdf')
  report('已建立手寫 PDF。要逐筆修改，請另存可編輯備份。','PDF prepared. Also save an ink backup to edit the strokes later.')
 }catch{
  if(state===doc)report('匯出失敗，請先備份筆跡，再試較短分冊。','Export failed. Back up your ink and try a shorter volume.',true)
 }finally{$('export').disabled=false}
}

$('find').onclick=()=>{
 if(!doc)return
 $('findbox').showModal();$('term').focus()
}
$('findbox').onclose=()=>searchId++
$('query').onsubmit=async e=>{
 e.preventDefault()
 const token=++searchId
 const term=$('term').value.toLowerCase().replace(/\s/g,'')
 if(!term||!doc)return
 $('results').replaceChildren()
 let hits=0
 try{
  for(let n=1;n<=doc.pdf.numPages;n++){
   if(token!==searchId)return
   $('count').textContent=words('搜尋中 ','Searching ')+n+' / '+doc.pdf.numPages
   const page=await doc.pdf.getPage(n)
   const text=(await page.getTextContent()).items.map(i=>i.str||'').join('').replace(/\s/g,'')
   if(token!==searchId)return
   const at=text.toLowerCase().indexOf(term)
   if(at<0)continue
   const result=element('button','')
   result.append(element('b',words('頁 ','p. ')+n+'　'),document.createTextNode(text.slice(Math.max(0,at-14),at+term.length+25)))
   result.onclick=()=>{$('findbox').close();go(n)}
   $('results').append(result)
   hits++
  }
  $('count').textContent=hits+words(' 頁符合',' pages found')
 }catch{if(token===searchId)$('count').textContent=words('未能完成搜尋。','Search interrupted.')}
}
$('student').onclick=returnToClass
$('course').onchange=()=>{ $('filter').value='';lessonList() }
$('filter').oninput=lessonList
$('menu').onclick=()=>showMenu(!desk.classList.contains('menu'))
$('closeMenu').onclick=()=>showMenu(false)
$('screen').onclick=async()=>{
 if(desk.classList.contains('project')){desk.classList.remove('project');return}
 if(document.fullscreenElement){await document.exitFullscreen();return}
 try{await desk.requestFullscreen()}catch{desk.classList.add('project')}
}
$('out').onclick=()=>setZoom(zoom-.25)
$('in').onclick=()=>setZoom(zoom+.25)
$('fit').onclick=()=>setZoom(1)
$('prev').onclick=()=>step(-1)
$('next').onclick=()=>step(1)
$('page').onchange=()=>go($('page').value)
$('page').onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
for(const id of ['volume','edition','lang'])$(id).onchange=()=>{
 const item=unit()||student?.item||manifest?.items[0]
 const offset=doc&&id==='volume'&&key()?.startsWith(item.id+':')?current-doc.start.get(item.id):0
 openPublic(item,{offset})
}
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.target.matches('input,select'))return
 if(e.ctrlKey||e.metaKey){
  if(e.key==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click()}
  if(e.key==='f'){e.preventDefault();$('find').click()}
  return
 }
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
 if(e.key==='Escape'){showMenu(false);desk.classList.remove('project')}
})
compact.onchange=()=>showMenu(!compact.matches)
new ResizeObserver(()=>{
 clearTimeout(timer)
 timer=setTimeout(()=>{if(doc)paint()},140)
}).observe(viewer)
window.addEventListener('beforeunload',e=>{
 finish()
 if(hasUnsaved()){e.preventDefault();e.returnValue=true}
})
window.addEventListener('pagehide',()=>{
 if(doc?.private){resetPage();mode(false)}
})
window.addEventListener('pageshow',e=>{if(e.persisted&&!doc&&manifest)returnToClass()})
async function boot(){
 translate()
 showMenu(!compact.matches)
 buttons()
 const res=await fetchNotes(root+'index.json',{cache:'no-cache'})
 manifest=await res.json()
 items=new Map(manifest.items.map(item=>[item.id,item]))
 const item=items.get(query.get('id'))||manifest.items[0]
 $('edition').value=query.get('edition')==='study'?'study':'class'
 $('volume').value=['chapter','book'].includes(query.get('volume'))?query.get('volume'):'lesson'
 await openPublic(item,{absolute:Number(query.get('page'))})
}
boot().catch(()=>message('無法載入目錄。請檢查網絡，再重新整理。 · Check your connection and reload the catalogue.'))
