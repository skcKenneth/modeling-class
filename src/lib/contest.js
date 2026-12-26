import {compareHistory,repeatCase,comparePlans} from './decision-lab.mjs'
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const fields=all('.ct [data-entry]'),key='mc:contest:v1',sample=new Map(fields.map(f=>[f.id,f.value]))
const val=k=>$('#ct-'+k).value
const status=$('#ct-state')
const fmt=n=>Number(n.toFixed(6)).toString(),pct=p=>fmt(100*p)+'%'
function node(tag,text){const a=document.createElement(tag);a.textContent=text;return a}
function line(box,text){box.append(node('p',text))}
function table(box,heading,rows){
 const panel=node('div',''),t=node('table',''),head=t.createTHead().insertRow(),body=t.createTBody()
 panel.className='ct-table';panel.tabIndex=0
 for(const h of heading){const cell=node('th',h);cell.scope='col';head.append(cell)}
 for(const row of rows){
  const tr=body.insertRow()
  row.forEach(v=>tr.insertCell().textContent=v)
 }
 panel.append(t);box.append(panel)
}
const names=['全期 · All','近期 · Recent','固定 · Fixed']
let lastHistory=null
function solve(id){
 const box=$('#'+id+' .ct-result')
 const pin=$('#'+id+' [data-pin]')
 pin.disabled=true
 box.replaceChildren()
 box.classList.remove('ct-error')
 if(id==='rows'){lastHistory=null;$('#ct-bring').disabled=true}
 try{
  if(id==='rows'){
   const r=compareHistory(val('raw'),val('unit'),val('hold'),val('window'),val('fixed')),c=r.counts
   line(box,'採用 · Included '+r.n+' ('+r.first+'–'+r.last+')　排除 · Excluded '+(r.omit.join(', ')||'—'))
   if(r.gaps.length)line(box,'時段有缺口，請核對。回望期只計採用的行。 · Gaps before '+r.gaps.join(', ')+'. Check omissions. Lookback uses eligible rows only.')
   const target=val('unit'),label=target==='any'?'A 或 B · Either or both':target
   const selected='本次選擇 · Selected target '+label+'　'+c[target]+'/'+r.n+' ('+pct(c[target]/r.n)+')'
   box.append(node('strong',selected))
   line(box,'核對全表 · All rows　A '+c.A+' + B '+c.B+' − 同時 · Both '+c.both+' = 至少一項 · Union '+c.any+'　總標記 · Flags '+c.sum)
   table(box,['方法 · Rule','平均平方誤差 · Mean squared error','下一期 · Next'],r.models.map((m,i)=>[names[i],fmt(m.score),pct(m.next)]))
   line(box,'下一期使用測試結束後的全部可用資料。固定猜測不變。各分數用未四捨五入的數計算。 · Next uses the updated history, with the fixed guess unchanged. Scores use unrounded predictions.')
   const d=node('details','');d.append(node('summary','逐行核對預測 · Check each forecast'))
   table(d,['期 · ID','實際 · Actual','全期 · All','近期 · Recent','固定 · Fixed'],r.trace.map(t=>[t.id,t.actual,pct(t.full),pct(t.short),pct(t.base)]))
   box.append(d)
   lastHistory={count:c[target],base:r.n,selected}
   $('#ct-bring').disabled=false
  }else if(id==='chance'){
   const r=repeatCase(Object.fromEntries(['base','hits','loss','times','extra','cash','fee'].map(k=>[k,val(k)])))
   line(box,'每期 · Per trial '+pct(r.p)+'　平均等候 · Mean wait '+(r.wait===null?'沒有有限估計 · No finite estimate':fmt(r.wait)))
   line(box,'平均成本 · Mean '+fmt(r.mean)+(r.locked?'　沿用原定額 · Original fee ':'　加額 · Extra '+fmt(r.extra)+'　定額 · Fee ')+fmt(r.quote))
   line(box,'預期發生次數 · Expected count '+fmt(r.expectedHits)+'　至少一次 · At least one '+pct(r.once))
   line(box,'合計定額減按次平均總支出 · Total fees minus expected variable costs '+fmt(r.diff)+(r.diff<0?'　定額較低 · Fee costs less':r.diff>0?'　按次較低 · Variable costs less':'　相同 · Equal'))
   line(box,'每期上限檢查 · Within cap per trial　定額 · Fee '+(r.fixedOK?'✓':'✗')+'　按次最壞 · Peak variable '+(r.variableOK?'✓':'✗'))
   if(!r.p||r.p===1)line(box,'樣本比例到達端點，換一個非極端比例再試。 · The sample rate is at an endpoint. Test an interior rate as well.')
   if(!r.fixedOK&&!r.variableOK)line(box,'兩者都超出上限。先改條件。 · Neither fits. Change the terms before proceeding.')
  }else{
   const r=comparePlans(val('groups'),val('limit'))
   line(box,(r.pruned?'逐組剔除較差方案，不統計總數 · Dominated plans removed, counts unavailable':'組合 · Checked '+r.checks+'　可行 · Feasible '+r.allowed)+'　最低所需上限 · Minimum cap '+fmt(r.minimum))
   table(box,['方案 · Plan','平均 · Mean','最壞 · Peak'],[['全付定額 · All fixed',fmt(r.allFixed),fmt(r.allFixed)],['全按次 · All variable',fmt(r.allMean),fmt(r.allMax)],...(r.best?[['所選 · Selected',fmt(r.best.mean),fmt(r.best.max)]]:[])])
   if(!r.best){line(box,'沒有可行組合。重新議定條件，不要硬選最便宜的。 · No feasible plan. Renegotiate before choosing.');pin.disabled=false;return}
   table(box,['組 · Group','按次 · Variable','定額 · Fixed','每件按次期望 · Mean per variable item'],r.groups.map((g,i)=>[g.name,r.best.choices[i],g.count-r.best.choices[i],fmt(g.mean)]))
   if(!r.pruned)line(box,'同一最低平均的組合數 · Plans with this minimum mean '+r.ties)
  }
  pin.disabled=false
 }catch(e){box.classList.add('ct-error');line(box,e.message)}
}
const savedRuns={}
function store(){
 try{localStorage.setItem(key,JSON.stringify({...Object.fromEntries(fields.map(f=>[f.id,f.value])),savedRuns}));status.textContent='已存本機，下次重新計算。 · Saved here. Recalculate on return.'}
 catch{status.textContent='未能儲存，請下載紀錄。 · Unable to save. Download notes.'}
}
try{
 const saved=JSON.parse(localStorage.getItem(key)||'{}')
 for(const k of ['rows','choice','chance'])if(typeof saved?.savedRuns?.[k]==='string')savedRuns[k]=saved.savedRuns[k].slice(0,150000)
 fields.forEach(f=>{const v=saved?.[f.id];if(typeof v==='string'&&v.length<=Math.max(50,f.maxLength)&&(!f.options||[...f.options].some(o=>o.value===v)))f.value=v})
}catch{status.textContent='無法讀取紀錄，請另存。 · Cannot read notes. Download a copy.'}
function stale(f){
 if(f.classList.contains('ct-record')||f.id.startsWith('ct-note-'))return
 const block=f.closest('section'),box=block.querySelector('.ct-result')
 if(box)block.querySelector('[data-pin]').disabled=true
 if(box&&box.childElementCount)box.textContent='已改資料，請再算。 · Inputs changed. Run again.'
 if(block.id==='rows'){lastHistory=null;$('#ct-bring').disabled=true;if($('#ct-moved').textContent){$('#ct-moved').textContent='原表已改，請重新帶入。 · History changed. Import again.';$('#chance .ct-result').replaceChildren();$('#chance [data-pin]').disabled=true}}
 if(['ct-base','ct-hits'].includes(f.id))$('#ct-moved').textContent=''
}
fields.forEach(f=>f.addEventListener('input',()=>{stale(f);store()}))
function feeMode(){$('#ct-extra').disabled=val('fee').trim()!==''}
$('#ct-fee').addEventListener('input',feeMode)
feeMode()
all('[data-calc]').forEach(b=>b.onclick=()=>solve(b.dataset.calc))
for(const panel of all('.ct-compare')){
 const part=panel.closest('section'),id=part.id,d=panel.querySelector('details')
 const load=()=>{d.hidden=!savedRuns[id];panel.querySelector('pre').textContent=savedRuns[id]||''}
 load()
 panel.querySelector('[data-pin]').onclick=()=>{
  if(savedRuns[id]&&!confirm('取代上次試算？ · Replace the previous comparison?'))return
  const entries=fields.filter(f=>part.contains(f)&&!f.id.startsWith('ct-note-')).map(f=>f.id.slice(3)+' = '+(f.tagName==='SELECT'?f.selectedOptions[0].textContent:f.value))
  const results=[...part.querySelectorAll('.ct-result strong,.ct-result p,.ct-result tr')].map(r=>r.cells?Array.from(r.cells,c=>c.textContent).join(' | '):r.textContent)
  savedRuns[id]=[...entries,...results].join('\n')
  load();store()
 }
 panel.querySelector('[data-unpin]').onclick=()=>{delete savedRuns[id];load();store()}
}
all('[data-sample]').forEach(b=>b.onclick=()=>{
 if(!confirm('替換本步數據？會保留文字筆記。 · Replace this step’s inputs? Written notes will stay.'))return
 const parent=b.closest('section')
 for(const f of fields.filter(f=>parent.contains(f)&&!f.id.startsWith('ct-note-'))){f.value=sample.get(f.id);stale(f)}
 parent.querySelector('.ct-result').replaceChildren()
 feeMode()
 store()
})
$('#ct-bring').onclick=()=>{
 if(!lastHistory)return
 for(const [key,v] of [['base',lastHistory.base],['hits',lastHistory.count]]){const f=$('#ct-'+key);f.value=v;stale(f)}
 $('#ct-moved').textContent=lastHistory.selected+'　只帶入次數，請另填成本等條件。 · Counts only. Set costs and other inputs.'
 store();solve('chance')
}
all('[data-ct-export]').forEach(b=>b.onclick=()=>{
 const rows=['建模紀錄 · Contest workshop',location.origin+location.pathname,'各項假設和資料由使用者輸入。 · User supplied inputs and assumptions.']
 for(const s of all('.ct-section')){
  rows.push('',s.querySelector('h2').innerText)
  for(const f of fields.filter(f=>s.contains(f))){
   const title=f.closest('label').cloneNode(true);title.querySelectorAll('input,textarea,select').forEach(q=>q.remove())
   rows.push([title.childNodes[0]?.textContent,title.querySelector('small')?.textContent].filter(Boolean).join(' · ').trim(),f.tagName==='SELECT'?f.selectedOptions[0].textContent:f.value)
  }
  const result=s.querySelector('.ct-result')
  if(savedRuns[s.id])rows.push('保留的試算 · Saved comparison',savedRuns[s.id],'目前試算 · Current run')
  if(result){
   const copy=result.cloneNode(true)
   for(const t of copy.querySelectorAll('table'))t.replaceWith('\n'+Array.from(t.rows,row=>[...row.cells].map(c=>c.textContent).join('\t')).join('\n')+'\n')
   rows.push(...[...copy.children].map(c=>c.textContent),copy.childElementCount?'':copy.textContent||'尚未計算 · Not calculated')
  }
 }
 const a=node('a','');a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/plain;charset=utf-8'}));a.download='contest-record.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
})
