export async function initMaterials(){
 const by=id=>document.getElementById('mat-'+id)
 const root=document.getElementById('catalogue')
 if(!root)return
 const {base,src}=root.dataset
 const q=by('q'),area=by('area'),notes=by('notes'),status=by('count'),results=by('results')
 const tidy=s=>s.normalize('NFKC').toLowerCase().trim()
 const labels=Object.fromEntries(Array.from(area.options,o=>[o.value,o.textContent.replace(/ \(\d+\)$/,'')]))
 function element(tag,text){
  const el=document.createElement(tag);el.textContent=text
  return el
 }
 function link(text,path){
  const a=element('a',text);a.href=path
  return a
 }
 const params=new URLSearchParams(location.search)
 const purpose=by('purpose')
 if([...purpose.options].some(o=>o.value===params.get('use')))purpose.value=params.get('use')
 function supports(t){
  const use=purpose.value
  if(!use)return true
  if(use==='notes')return !!t.note
  if(use==='papers'||use==='practice')return t.section===(use==='papers'?'papers':'problems')
  return t.resources?.some(d=>d.role===use)||t.extra.some(([label,path])=>
   (use==='notebook'&&path.endsWith('.ipynb'))||(use==='slides'&&label.includes('Slides'))||
   (use==='lecture'&&label.includes('講義')))
 }
 q.value=(params.get('q')||'').slice(0,100)
 if(Object.hasOwn(labels,params.get('subject')))area.value=params.get('subject')
 if(Array.from(notes.options).some(o=>o.value===params.get('notes')))notes.value=params.get('notes')
 const size=6
 let data,rows,page=0
 function show(){
  const [lang,edition]=notes.value.split('-')
  const start=page*size
  const chunk=rows.slice(start,start+size)
  status.textContent=rows.length?(start+1)+'–'+(start+chunk.length)+' / '+rows.length+' 個項目 · entries':'未找到。試試取消科目限制，或用較短的課名。 · Clear the subject or shorten your search.'
  results.replaceChildren()
  for(const t of chunk){
   const el=element('article','')
   const tag=element('div',t.id)
   tag.append(element('small',labels[t.section]))
   const part=t.parts?.find(id=>tidy(q.value)===tidy(id))
   const main=link(t.title[0],t.href+(part?'#'+part:''))
   if(part)tag.append(element('small',part))
   const en=element('small',t.title[1])
   en.lang='en';main.append(en)
   const tools=element('div','')
   if(t.note){
    const path=base+'notes/?id='+t.note+'&edition='+edition+'&lang='+lang
    tools.append(link(notes.selectedOptions[0].textContent+' ↗',path),link('PDF ↓',base+'notes-files/'+notes.value+'/'+t.note+'.pdf'))
   }
   if(t.section==='core')tools.append(link('上堂 · Class',t.href+'?mode=class'),link('自學 · Study',t.href+'?mode=study'))
   for(const [label,path] of t.extra){
    const doc=t.resources?.find(d=>d.href===path)
    const a=link(label,path)
    if(doc){
     a.dataset.version=doc.version
     a.title='版本 · Version '+doc.version.slice(0,12)
     if(purpose.value&&purpose.value!==doc.role)continue
    }
    tools.append(a)
   }
   el.append(tag,main,tools)
   results.append(el)
  }
  by('nav').hidden=rows.length<=size
  by('nav').querySelector('span').textContent=(page+1)+' / '+Math.ceil(rows.length/size)
  by('prev').disabled=page===0
  by('next').disabled=start+size>=rows.length
 }
 function search(){
  if(!data)return
  page=0
  const key=tidy(q.value)
  const words=key.split(/\s+/)
  const score=t=>!key?0:tidy(t.id)===key||tidy(t.note||'')===key?0:t.title.some(v=>tidy(v).includes(key))?1:2
  rows=data.filter(t=>(!area.value||area.value===t.section)&&supports(t)&&words.every(w=>t.terms.includes(w)))
  if(key)rows.sort((a,b)=>score(a)-score(b))
  show()
 }
 for(const [name,change] of [['prev',-1],['next',1]])by(name).onclick=()=>{
  page+=change;show()
  status.tabIndex=-1;status.focus({preventScroll:true});status.scrollIntoView({block:'start'})
 }
 q.oninput=area.onchange=purpose.onchange=search
 notes.onchange=()=>{if(rows)show()}
 by('controls').onsubmit=e=>{e.preventDefault();search()}
 by('controls').onreset=e=>{e.preventDefault();purpose.value=q.value=area.value='';notes.selectedIndex=0;search();q.focus()}
 for(const b of by('picks').querySelectorAll('button'))b.onclick=()=>{
  purpose.value='';area.value=b.dataset.group;q.value=b.dataset.word;search()
  status.scrollIntoView({block:'nearest'})
 }
 try{
  const response=await fetch(src)
  if(!response.ok)throw Error('Unable to read catalogue')
  data=await response.json()
  for(const t of data)t.terms=tidy([t.id,...t.title,labels[t.section],t.tags].join(' '))
  search()
 }catch{
  status.textContent='目錄暫時未能載入。請用下方的分科連結。 · Use the subject links below while the index is unavailable.'
 }
}
