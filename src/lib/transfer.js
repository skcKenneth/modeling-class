const slider = document.querySelector('#retake')
function compare(){
  const risk=slider.valueAsNumber
  const count=12*risk/100
  const decision=count===7.5?'打和 · Tie':count<7.5?'A 較少 · Fewer in A':'B 較少 · Fewer in B'
  document.querySelector('#retake-read').textContent='A　12 × '+risk+'% = '+count+'　／　B　7.5　·　'+decision
  slider.setAttribute('aria-valuetext',risk+'%')
}
slider.addEventListener('input',compare)
compare()
document.querySelector('[data-print]').addEventListener('click',()=>window.print())

for(const section of document.querySelectorAll('.tr-brief')){
  const el=attr=>section.querySelector('[data-'+attr+']')
  const fields=[...section.querySelectorAll('textarea')]
  const first=fields.slice(0,3)
  const hints=[...section.querySelectorAll('[data-step]')]
  const key='mc:transfer:v1:'+section.dataset.version
  const message=(attr,value)=>{el(attr).textContent=value}
  let locked=false,level=0,tested=false,blocked=false,initialHints=0
  const probe=el('probe')
  const snapshot=()=>({
    notes:Object.fromEntries(fields.map(f=>[f.dataset.note,f.value])),
    locked,level,initialHints,probe:probe.value,tested
  })
  const warn=()=>message('save','未能儲存，離開前請下載紀錄。 · Unable to save. Download before leaving.')
  function save(){
    try{
      if(blocked)return warn()
      localStorage.setItem(key,JSON.stringify(snapshot()))
      message('save','已儲存在此瀏覽器 · Saved locally')
    }catch{warn()}
  }
  function render(){
    for(const f of first)f.readOnly=locked
    el('original').hidden=locked
    el('gate').hidden=locked
    el('lock').hidden=locked
    el('copy').hidden=!locked
    el('review').hidden=!locked
    if(locked)message('phase','已保留初稿。請到第二步。 · First attempt kept. Continue to step 2.')
    hints.forEach((h,i)=>h.hidden=i>=level)
    el('hint').hidden=level>=hints.length||(!locked&&level>=1)
    if(level)message('hint','下一個提示 · Next hint')
    el('anchor').hidden=!tested
    if(tested)showResult()
  }
  function showResult(){
    const match=probe.valueAsNumber===Number(probe.dataset.expected)
    message('probe-message',match?
      '這一行吻合。請展開對照，自評整個方法。 · This line matches. Open the comparison to review your reasoning.':
      '這一行有差異。可重算或展開對照。 · This line differs. Retry or open the comparison.')
    el('retry').hidden=match
  }
  try{
    const raw=localStorage.getItem(key)
    if(raw!==null){
      const record=JSON.parse(raw)
      if(!fields.every(f=>typeof record.notes?.[f.dataset.note]==='string')
        ||!Number.isInteger(record.level)||record.level<0||record.level>hints.length
        ||typeof record.locked!=='boolean'||typeof record.probe!=='string'
        ||typeof record.tested!=='boolean'||![0,1].includes(record.initialHints))throw new Error()
      fields.forEach(f=>f.value=record.notes[f.dataset.note])
      locked=record.locked
      initialHints=record.initialHints
      level=record.level
      probe.value=record.probe
      tested=record.tested&&locked&&Number.isFinite(probe.valueAsNumber)
      message('save','已重開本機紀錄 · Local draft restored')
    }
  }catch{blocked=true;warn()}
  render()
  section.addEventListener('input',event=>{
    if(event.target.dataset.note==='english')message('copy-status','')
    if(event.target===probe){
      tested=false
      message('probe-message','')
      el('retry').hidden=true
      el('anchor').hidden=true
    }
    save()
  })
  el('hint').onclick=()=>{
    level++
    render()
    save()
  }
  el('lock').onclick=()=>{
    const missing=first.find(f=>!f.value.trim())
    if(missing){
      message('phase','請先填齊初稿的三格。 · Complete all three fields first.')
      missing.focus()
      return
    }
    initialHints=level
    locked=true
    render()
    save()
    probe.focus()
  }
  el('test').onclick=()=>{
    if(!Number.isFinite(probe.valueAsNumber)){
      message('probe-message','請填一個數。 · Enter one number.')
      probe.focus()
      return
    }
    tested=true
    showResult()
    el('anchor').hidden=false
    save()
  }
  el('copy').onclick=async()=>{
    const q=fields.find(f=>f.dataset.note==='english')
    if(!q.value.trim()){
      message('copy-status','請先寫英文問題。 · Write your question first.')
      q.focus()
      return
    }
    try{
      await navigator.clipboard.writeText(q.value)
      message('copy-status','已複製 · Copied')
    }catch{
      q.focus()
      q.select()
      message('copy-status','請手動複製選取文字 · Copy the selected text')
    }
  }
  el('download').onclick=()=>{
    const lines=[section.dataset.brief+'　'+section.dataset.version,location.origin+location.pathname+'#'+section.id,
      '模擬數據 · Simulated data',locked?'已保留初稿 · First attempt kept':'草稿 · In progress',
      '提示次數（初稿前／全部） · Hints (before saving / total)　'+(locked?initialHints:level)+' / '+level]
    const append=f=>lines.push('',f.parentElement.textContent.trim(),f.value||'—')
    first.forEach(append)
    if(locked){
      lines.push('',probe.parentElement.textContent.trim(),probe.value||'—',tested?el('probe-message').textContent:'未核對 · Unchecked')
      fields.slice(3).forEach(append)
    }
    const href=URL.createObjectURL(new Blob(['\uFEFF',lines.join('\n')],{type:'text/plain;charset=utf-8'}))
    const a=document.createElement('a')
    a.href=href
    a.download='model-'+section.dataset.version+'.txt'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(href),30000)
  }
}
