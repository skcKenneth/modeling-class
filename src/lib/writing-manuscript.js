// This subset augments the existing plain-text renderer. Never evaluate student markup.
const node=(name,text='')=>{
  const el=document.createElement(name)
  el.textContent=text
  return el
}
function linkSources(p){
  const text=p.textContent,markup=document.createDocumentFragment()
  let offset=0
  for(const match of text.matchAll(/\bhttps?:\/\/[^\s<>"']+/g)){
    const href=match[0].replace(/[.,;:!?]+$/,'')
    try{new URL(href)}catch{continue}
    const a=node('a',href)
    a.href=href
    a.rel='noopener noreferrer'
    a.target='_blank'
    markup.append(text.slice(offset,match.index),a)
    offset=match.index+href.length
  }
  if(offset)p.replaceChildren(markup,text.slice(offset))
}
function makeTable(block,index,problems){
  const lines=block.textContent.trim().split('\n').map(l=>l.trim())
  if(lines.length<2||!/^\|\s*:?-{2}/.test(lines[1]))return
  const [head,rule,...rows]=lines.map(line=>line.replace(/^\||\|$/g,'').split('|').map(s=>s.trim()))
  const caption=block.previousElementSibling
  const titled=caption?.tagName==='P'&&/^Table\s+\d+\s*[.:—-]/i.test(caption.textContent)
  const title=titled?caption.textContent:'Table '+index
  if(!rows.length||head.length!==rule.length||head.some(s=>!s)||!rule.every(s=>/^:?-{2,}:?$/.test(s))||rows.some(r=>r.length!==head.length)){
    problems.push(title.split(/[.:]/)[0].slice(0,80)+' 請補列名、分隔行和數據，逐行核對欄數。 · Check headers, separator and cell counts on every row.')
    return
  }
  const table=node('table'),header=table.createTHead().insertRow(),body=table.createTBody()
  const box=node('div')
  box.className='wm-grid'
  for(const text of head){
    const th=node('th',text)
    th.scope='col'
    header.append(th)
  }
  for(const line of rows){
    const tr=body.insertRow()
    for(const text of line)tr.insertCell().textContent=text
  }
  if(titled){
    table.createCaption().textContent=title
    if(caption.classList.contains('wm-new'))box.classList.add('wm-new')
    caption.remove()
  }
  box.append(table)
  block.replaceWith(box)
}
function buildContents(article,marker,issues){
  const pages=marker.textContent.slice(9,-1).trim()
  const labels=pages?pages.split(',').map(t=>t.trim()):[]
  const headings=[...article.querySelectorAll('h2')].filter(el=>el.compareDocumentPosition(marker)&Node.DOCUMENT_POSITION_PRECEDING)
  const section=node('div')
  section.className='wm-contents'
  section.append(node('h2','Contents'))
  if(!headings.length)issues.push('目錄之後要有 ## 節標題。 · Add ## section headings after the contents.')
  if(labels.length&&(labels.length!==headings.length||labels.some((v,i)=>!/^[1-9]\d{0,3}$/.test(v)||(i>0&&Number(v)<Number(labels[i-1]))))){
    issues.push('目錄要有 '+headings.length+' 個依次排列的頁碼，例如 [contents 3,4]。不填頁碼可用 [contents]。 · Enter '+headings.length+' page numbers in order, or use [contents].')
  }
  headings.forEach((el,i)=>{
    el.id='wm-section-'+(i+1)
    const a=node('a')
    a.href='#'+el.id
    a.append(node('span',el.textContent))
    if(labels[i])a.append(node('span',labels[i]))
    section.append(a)
  })
  if(marker.classList.contains('wm-new'))section.classList.add('wm-new')
  marker.replaceWith(section)
}
export function mountManuscript($,paper,preview,say){
  const guide=$('structure')
  const nav=$('nav-paper'),sections=$('go-section'),gap=$('next-gap')
  paper.closest('label').before(guide,nav,$('structure-status'))
  preview.classList.add('wm-sheet')
  const style=node('style',manuscriptStyle)
  document.head.append(style)
  function jump(start,length=0){
    paper.focus()
    paper.setSelectionRange(start,start+length)
  }
  sections.onchange=()=>{
    if(!sections.value)return
    jump(Number(sections.value))
    sections.selectedIndex=0
  }
  gap.onclick=()=>{
    const next=paper.value.indexOf('[…]',paper.selectionEnd)
    const index=next<0?paper.value.indexOf('[…]'):next
    if(index>=0)jump(index,3)
  }
  $('save-copy').onclick=()=>$('backup-paper').click()
  function write(text,start,end){
    paper.setRangeText(text,start,end,'end')
    paper.dispatchEvent(new Event('input',{bubbles:true}))
    const at=text.indexOf('[…]')
    if(at>=0)paper.setSelectionRange(start+at,start+at+3)
    paper.focus()
    say($('block-status'),'已加入，請按題目改寫。 · Inserted. Adapt to the brief.')
  }
  $('insert-outline').onclick=()=>{
    if(paper.value)return say($('block-status'),'已保留現稿。空白稿才可加入骨架。 · Your text is safe. The outline requires an empty draft.',true)
    write($('insert-outline').dataset.text,0,0)
  }
  for(const btn of guide.querySelectorAll('[data-block]')){
    btn.onclick=()=>{
      const pos=paper.selectionEnd
      const before=paper.value.slice(0,pos),after=paper.value.slice(pos)
      const left=before&&!before.endsWith('\n\n')?'\n\n':''
      const right=after.startsWith('\n\n')?'':'\n\n'
      let text=btn.dataset.block
      if(text.startsWith('Table 1.')){
        const nums=[...paper.value.matchAll(/^Table\s+(\d+)\./gmi)].map(m=>Number(m[1]))
        text=text.replace('Table 1.','Table '+(Math.max(0,...nums)+1)+'.')
      }
      write(left+text+right,pos,pos)
    }
  }
  return ()=>{
    const issues=[]
    let pending=false,marker=null,breaks=0,count=0
    for(let block of [...preview.children]){
      const text=block.textContent
      if(block.tagName==='P'&&/^\[page\]$/i.test(text)){
        pending=!!block.previousElementSibling
        block.remove()
        continue
      }
      if(block.tagName==='P'&&text.startsWith('### ')){
        const sub=node('h3',text.slice(4))
        block.replaceWith(sub)
        block=sub
      }
      if(pending){block.classList.add('wm-new');pending=false;breaks++}
      if(block.tagName==='P'&&/^\[contents(?:\s+[^\n]*)?\]$/i.test(text)){
        if(marker)issues.push('只保留一個 [contents]。 · Use one [contents] block.')
        else marker=block
      }else if(block.tagName==='P')linkSources(block)
      else if(block.tagName==='PRE'&&text.startsWith('|'))makeTable(block,++count,issues)
    }
    if(marker)buildContents(preview,marker,issues)
    const headings=preview.querySelectorAll(':scope > h2').length
    const tables=preview.querySelectorAll('table').length
    const gaps=paper.value.split('[…]').length-1
    nav.hidden=!headings&&!gaps&&!tables&&paper.value.length<700
    if(!nav.hidden){
      gap.hidden=!gaps
      sections.replaceChildren(new Option('選擇章節 · Choose section',''),new Option('開始 · Start','0'))
      for(const m of paper.value.matchAll(/^#{2,3} +(.+)$/gm))sections.add(new Option(m[1].slice(0,90),m.index))
      sections.add(new Option('末段 · End',paper.value.length))
    }
    const counts=[headings+' 節 · sections',tables+' 表 · tables',breaks+' 手動分頁 · page breaks',gaps+' 待填 · gaps']
    let report=headings||tables||breaks||gaps||marker?counts.join('　'):''
    if(issues.length)report+='\n'+issues.join('\n')
    say($('structure-status'),report,!!issues.length)
    return issues
  }
}

export const manuscriptStyle=`
.wm-sheet{color:#1c2d39;font:12pt/1.45 Georgia,"Times New Roman",serif;overflow-wrap:anywhere}
.wm-sheet :is(h1,h2,h3){font-family:Georgia,"Times New Roman",serif;font-weight:bold;color:#172f40;line-height:1.2;letter-spacing:0;break-after:avoid}
.wm-sheet h1{font-size:21pt;margin:0 0 .7em}
.wm-sheet h2{font-size:15pt;margin:1em 0 .45em}
.wm-sheet h3{font-size:13pt;margin:.9em 0 .35em}
.wm-sheet :is(p,pre){white-space:pre-wrap;orphans:3;widows:3;margin:.58em 0}
.wm-sheet pre{font:12pt/1.35 monospace;word-break:break-word}
.wm-sheet figure{margin:1em auto;break-inside:avoid}
.wm-sheet figure img{display:block;width:auto;max-width:100%;max-height:108mm;margin:auto;object-fit:contain}
.wm-sheet figcaption{font:12pt/1.35 Georgia,"Times New Roman",serif;margin-top:.42em}
.wm-sheet cite{display:block;font-style:normal}
.wm-sheet a{color:#125956;text-decoration:underline;text-underline-offset:.12em}
.wm-sheet .wm-grid{margin:.85em 0}
.wm-sheet table{margin:0;width:100%;font:12pt/1.3 Georgia,"Times New Roman",serif;border-collapse:collapse;font-variant-numeric:tabular-nums}
.wm-sheet caption{font-weight:bold;text-align:left;padding-bottom:.4em;break-after:avoid}
.wm-sheet tr{break-inside:avoid}
.wm-sheet th,.wm-sheet td{padding:.33em .5em;text-align:left;border-bottom:1px solid #b7c3c4;vertical-align:top;white-space:normal;overflow-wrap:anywhere}
.wm-sheet th{border-block:1pt solid #254d57;color:#193e47;font-weight:bold}
.wm-sheet .wm-contents a{display:flex;justify-content:space-between;gap:1em;align-items:baseline;color:inherit;text-decoration:none;border-bottom:1px dotted #8c9c9b;padding:.43em 0;break-inside:avoid}
.wm-sheet .wm-contents a:hover{text-decoration:underline}
.wm-sheet .wm-contents span+span{font-variant-numeric:tabular-nums}
@media screen{
 .wm-sheet .wm-grid{overflow-x:auto}
 .wm-sheet table{min-width:24rem}
 .wm-sheet .wm-new:before{content:"Page break";display:block;margin:1.7rem 0 1.2rem;padding-top:.3rem;border-top:1px dashed #849397;color:#586766;font:italic .86rem Georgia,serif}
}
@page contest-paper{
 size:A4;
 margin:18mm 20mm 20mm;
 @bottom-center{content:counter(page)" / "counter(pages);font:12pt Georgia,"Times New Roman",serif;color:#344852}
}
@media print{
 body.wm-sheet,#wr-printed.wm-sheet{page:contest-paper;margin:0;padding:0;max-width:none}
 body.wr-printing #wr-printed.wm-sheet p,body.wr-printing #wr-printed.wm-sheet figcaption{font:12pt/1.45 Georgia,"Times New Roman",serif}
 body.wr-printing #wr-printed.wm-sheet pre{font:12pt/1.35 monospace;break-inside:auto}
 .wm-sheet .wm-new{break-before:page;margin-top:0}
 .wm-sheet .wm-new>h2{margin-top:0}
 .wm-sheet a{color:inherit;text-decoration:none}
 .wm-sheet thead{display:table-header-group}
}`
