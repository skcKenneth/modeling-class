import {mountRerun} from './writing-rerun.js'

function download(name,content,type='application/json'){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}))
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
function say(el,text,error=false){
  el.textContent=text
  el.toggleAttribute('data-problem',error)
}

// Make an inert image copy. The only SVG here is the site's own graph, never file input.
async function raster(file){
  if(file.size>8*1024*1024)throw Error()
  const img=new Image()
  const url=URL.createObjectURL(file)
  try{
    img.src=url
    await img.decode()
    const w=img.naturalWidth,h=img.naturalHeight
    if(!w||!h||w*h>36000000)throw Error()
    const s=Math.min(file.type==='image/svg+xml'?2:1,2000/Math.max(w,h))
    const canvas=document.createElement('canvas')
    canvas.width=Math.max(1,Math.round(w*s))
    canvas.height=Math.max(1,Math.round(h*s))
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
    return file.type==='image/jpeg'?canvas.toDataURL('image/jpeg',.93):canvas.toDataURL()
  }finally{URL.revokeObjectURL(url)}
}

const printable='body{max-width:42em;margin:2em auto;padding:0 1em;color:#1c2d39;overflow-wrap:anywhere;font:12pt/1.55 Georgia,serif}h1,h2{line-height:1.3;break-after:avoid}h1{font-size:20pt}h2{font-size:15pt}p,pre{white-space:pre-wrap}figure{margin:1.5em auto;break-inside:avoid}img{display:block;max-width:100%;max-height:115mm;margin:auto}figcaption{margin:.5em 0}cite{display:block;font-style:normal}@media print{body{margin:0 auto;padding:0}}'
export function mountPaperTools($,redraw,setDirty){
  mountRerun($,say,download)
  function openPanel(){
    if(location.hash==='#wr-worked'&&$('worked'))$('paper-editor').open=$('worked').open=true
    if(location.hash==='#wr-paper-editor')$('paper-editor').open=true
    if(location.hash==='#wr-rerun')$('rerun').open=true
  }
  openPanel()
  window.addEventListener('hashchange',openPanel)
  const paper=$('article'),preview=$('reading'),list=$('image-list')
  let images=[],busy=false
  const used=()=>images.reduce((n,image)=>n+image.src.length,0)
  const changed=()=>{
    setDirty(!!(images.length||paper.value))
    say($('file-status'),'')
    redraw()
  }
  const taskMessage=()=>say($('image-status'),'圖表更新後，請核對文中的數值和來源。 · Check the numbers and source against the new image.')
  async function insert(file,index){
    if(busy)return
    const chart=$('figures').querySelector('[data-chart-preview] svg')
    if(!file&&!chart)return say($('image-status'),'請先展開「用自己的數據畫圖」，填資料再按畫圖。 · Draw your chart first.',true)
    busy=true
    say($('image-status'),'正在處理… · Processing…')
    try{
      if(file&&!['image/png','image/jpeg'].includes(file.type))throw Error()
      const src=await raster(file||new Blob([new XMLSerializer().serializeToString(chart)],{type:'image/svg+xml'}))
      if(used()+src.length-(images[index]?.src.length||0)>16000000){
        say($('image-status'),'圖檔合計過大，請先縮小圖片。 · Reduce the combined image size.',true)
        return
      }
      if(images[index])images[index].src=src
      else images.push({src,caption:'',source:''})
      buildCards()
      changed()
      taskMessage()
      list.children[index].querySelector('[data-caption]').focus()
    }catch{
      say($('image-status'),'未能載入。請試較小的 PNG 或 JPEG 圖片。 · Try a smaller PNG or JPEG.',true)
    }finally{busy=false}
  }
  function fromFile(input,index){
    const file=input.files[0]
    input.value=''
    if(file)insert(file,index)
  }
  $('picture').onchange=e=>fromFile(e.target,images.length)
  $('insert-chart').onclick=()=>insert(null,images.length)
  const example=$('example')
  if(example)example.onclick=async()=>{
    if(busy)return
    const form=$('figures').querySelector('[data-chart] form')
    if(images.length||paper.value||[...form.querySelectorAll('input,textarea')].some(el=>el.value)){
      return say($('example-status'),'保留原稿。請另開新分頁試用。 · Existing work kept. Try in a new tab.',true)
    }
    const d=example.dataset
    form.closest('details').open=true
    form.elements.kind.value='bars'
    for(const key of ['rows','x','y'])form.elements[key].value=d[key]
    form.requestSubmit()
    await insert(null,0)
    if(!images.length)return
    if(!paper.value)paper.value=d.text
    images[0].caption=d.legend
    images[0].source=d.origin
    buildCards()
    changed()
    preview.scrollIntoView({block:'start'})
  }
  function buildCards(){
    list.replaceChildren()
    images.forEach((entry,index)=>{
      const card=$('image-card').content.cloneNode(true)
      const q=s=>card.querySelector(s)
      q('legend').textContent='Figure '+(index+1)
      q('img').src=entry.src
      for(const key of ['caption','source']){
        const field=q('[data-'+key+']')
        field.value=entry[key]
        field.oninput=()=>{entry[key]=field.value;changed()}
      }
      q('[data-replace]').onclick=()=>insert(null,index)
      q('[data-replace-file]').onchange=e=>fromFile(e.target,index)
      q('[data-remove]').hidden=index!==images.length-1
      q('[data-remove]').onclick=()=>{
        if(busy||!confirm('移除最後一張圖和圖說？ · Remove the last image and its caption?'))return
        images.pop()
        buildCards()
        changed()
        say($('image-status'),'請檢查正文有沒有多餘的圖號。 · Check for obsolete references.')
      }
      list.append(card)
    })
  }
  function illustrate(){
    const problems=[]
    const paragraphs=[...preview.querySelectorAll('p')]
    const refs=new Map()
    for(const p of paragraphs)for(const match of p.textContent.matchAll(/\bFigure\s+(\d+)\b/gi)){
      const i=Number(match[1])
      if(!refs.has(i))refs.set(i,p)
    }
    for(const i of refs.keys())if(i<1||i>images.length)problems.push('Figure '+i+' 缺圖 · Image missing')
    const lastFigure=new Map()
    images.forEach(({src,caption,source},index)=>{
      const number=index+1,ref=refs.get(number)
      if(!ref)problems.push('請在正文段落提及 Figure '+number+' · Mention Figure '+number+' in a paragraph')
      if(!caption.trim()||!source.trim())problems.push('Figure '+number+' 請填圖說和來源 · Complete caption and source')
      const figure=document.createElement('figure')
      figure.className='wr-paper-figure'
      const img=document.createElement('img')
      img.src=src
      img.alt=caption.trim()
      const title=document.createElement('figcaption'),cite=document.createElement('cite')
      title.textContent='Figure '+number+'. '+caption.trim()
      cite.textContent='Source: '+source.trim()
      title.append(cite)
      figure.append(img,title)
      if(ref){(lastFigure.get(ref)||ref).after(figure);lastFigure.set(ref,figure)}
      else preview.append(figure)
    })
    if(paper.value.includes('[…]'))problems.push('請替換 […] · Replace every […]')
    if(!paper.value.trim()&&images.length)problems.push('先填正文 · Write the manuscript first')
    say($('figure-status'),problems.join('\n')||(images.length?'圖號和欄位齊備。請另核對圖中數值和來源。 · Check the values and sources yourself.':''),!!problems.length)
    $('print').disabled=$('html').disabled=!paper.value.trim()||!!problems.length
    $('backup-paper').disabled=!paper.value&&!images.length
  }
  $('html').onclick=()=>{
    if(busy)return
    // Only the generated text nodes and raster images are included, never private notes or forms.
    const doc=document.implementation.createHTMLDocument('Manuscript')
    doc.documentElement.lang='en'
    const meta=doc.createElement('meta')
    meta.charset='utf-8'
    const viewport=doc.createElement('meta')
    viewport.name='viewport'
    viewport.content='width=device-width,initial-scale=1'
    const css=doc.createElement('style')
    css.textContent=printable
    doc.head.prepend(meta,viewport,css)
    doc.body.append(...preview.cloneNode(true).childNodes)
    download('paper.html','<!doctype html>\n'+doc.documentElement.outerHTML,'text/html')
  }
  $('backup-paper').onclick=()=>{
    if(busy)return
    const body=JSON.stringify({format:'illustrated-paper/1',text:paper.value,images})
    if(new Blob([body]).size>24000000)return say($('file-status'),'內容過大，請先分段儲存。 · Split the manuscript before saving.',true)
    download('editable-paper.json',body)
    setDirty(false)
    say($('file-status'),'已要求下載，請確認檔案已儲存。 · Check the downloaded file.')
  }
  $('open-paper').onchange=async function(){
    const file=this.files[0]
    this.value=''
    if(!file||busy)return
    const empty=()=>!images.length&&!paper.value
    const occupied=()=>say($('file-status'),'已保留現稿。請在新分頁的空白編輯器重開圖文稿。 · Open in a new tab with an empty editor.',true)
    if(!empty())return occupied()
    busy=true
    try{
      if(file.size>24000000)throw Error()
      const data=JSON.parse(await file.text())
      if(data?.format!=='illustrated-paper/1'||typeof data.text!=='string'||!Array.isArray(data.images)||data.images.length>500)throw Error()
      const incoming=[]
      for(const row of data.images){
        if(typeof row.caption!=='string'||row.caption.length>900||typeof row.source!=='string'||row.source.length>450||
            typeof row.src!=='string'||!/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(row.src))throw Error()
        const img=new Image()
        img.src=row.src
        await img.decode()
        if(Math.max(img.naturalWidth,img.naturalHeight)>2000)throw Error()
        incoming.push({caption:row.caption,source:row.source,src:row.src})
      }
      if(!empty())return occupied()
      images=incoming
      paper.value=data.text
      buildCards()
      redraw()
      setDirty(false)
      say($('file-status'),'已載入檔案，分章稿維持原狀。 · Loaded. Section drafts are unchanged.')
    }catch{
      say($('file-status'),'未能開啟，請使用本編輯器的圖文稿 JSON。 · Choose a valid editable paper JSON.',true)
    }finally{busy=false}
  }
  illustrate()
  return {illustrate,hasImages:()=>!!images.length}
}
