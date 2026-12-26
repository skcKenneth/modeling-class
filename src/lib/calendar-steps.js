export const pairCode=last=>`last = ${last}
for a in range(1, last):
    for b in [2, 4, 6]:
        if b > last:
            continue
        if b in [a, a + 1]:
            continue
        print(a, b)`

export const assemblyLines=`        for c in range(max(a + 1, b) + 1, last + 1):
            print(a, b, c)`

// Teaching trace for this fixed example. No Python is interpreted on this page.
export const printerDays=[2,4,6]
export function tracePairs(last){
 const steps=[], pairs=[]
 function step(line,a,b,zh,en,mark=''){
  steps.push({line,a,b,zh,en,mark})
 }
 step(1,null,null,`把最後一天定為 D${last}，當天仍可工作。`,`Set the deadline to D${last}. Work is allowed on that day.`)
 for(let a=1;a<last;a++){
  step(2,a,null,`range(1, ${last}) 到 ${last-1} 就停。A 佔 D${a}、D${a+1}。`,`range(1, ${last}) stops at ${last-1}. A takes D${a} and D${a+1}.`)
  for(const b of printerDays){
   step(3,a,b,`固定 a，試印機日 D${b}。先猜這格會否印出。`,`Keep a fixed. Try printer day D${b}. Will this pair print?`)
   if(b>last){
    step(4,a,b,`D${b} 超出 D${last}，要跳過。`,`D${b} is past D${last}. Skip this pair.`)
    step(5,a,b,'越界。回第 3 行找下一個 b。','Past the deadline. Return to line 3 for the next b.','×')
    continue
   }
   step(4,a,b,`D${b} 沒有超出 D${last}。略過第 5 行，再查人手。`,`D${b} is within D${last}. Skip line 5 and check the crew.`)
   if(b===a||b===a+1){
    step(6,a,b,`A 佔 D${a}、D${a+1}。B 在 D${b} 也要全組 T。`,`A uses D${a} and D${a+1}. B needs the same team T on D${b}.`)
    step(7,a,b,'人手撞期。跳過這格，回第 3 行。','Team clash. Skip this pair and return to line 3.','T')
    continue
   }
   step(6,a,b,`D${b} 不在 A 用的 D${a}、D${a+1} 之內。略過第 7 行。`,`D${b} is outside A’s dates D${a} and D${a+1}. Skip line 7.`)
   step(8,a,b,`印出 ${a} ${b}，然後回第 3 行。`,`Print ${a} ${b}, then return to line 3.`,'✓')
   pairs.push([a,b])
  }
  step(3,a,null,'三個印機日都試過了，回第 2 行找下一個 a。','All three printer dates checked. Return to line 2 for the next a.')
 }
 step(2,null,null,`再遲一天開始，A 就做不完。試完了，數一數 ✓。`,'One day later and A would overrun. Finished. Count the ticks.')
 return {steps,pairs}
}

export function mountCalendarSteps(){
 const root=document.getElementById('code')
 const el=id=>root.querySelector('#cal-'+id)
 const last=el('step-last'), guess=el('step-guess'), result=el('step-result')
 const source=el('python'), grid=el('step-grid').tBodies[0]
 const reveal=()=>{if(location.hash==='#code')root.open=true}
 window.addEventListener('hashchange',reveal)
 document.querySelector('a[href="#code"]')?.addEventListener('click',()=>{root.open=true})
 reveal()

 let steps,pairs,cursor,lines
 function bilingual(box,zh,en){
  const small=document.createElement('small')
  small.lang='en'
  small.textContent=en
  box.replaceChildren(zh,small)
 }
 function draw(i){
  cursor=i
  const {line,a,b,zh,en}=steps[i]
  lines.forEach((span,k)=>span.classList.toggle('on-line',k+1===line))
  for(const row of grid.rows){
   for(const cell of row.querySelectorAll('td')){
    cell.textContent='·'
    cell.removeAttribute('aria-current')
   }
  }
  for(const s of steps.slice(0,i+1)){
   if(!s.b)continue
   const cell=grid.rows[s.a-1].cells[printerDays.indexOf(s.b)+1]
   if(s.mark)cell.textContent=s.mark
   if(s===steps[i])cell.setAttribute('aria-current','step')
  }
  const point=[a&&'a = '+a,b&&'b = '+b].filter(Boolean).join(', ')
  const prefix=point?' · '+point+'　':'　'
  bilingual(el('step-hint'),'第 '+line+' 行'+prefix+zh,'Line '+line+prefix+en)
  el('step-back').disabled=i===0
  el('step-next').disabled=el('step-cell').disabled=i===steps.length-1
 }
 function reset(){
  const deadline=Number(last.value)
  const trace=tracePairs(deadline)
  steps=trace.steps
  pairs=trace.pairs
  source.replaceChildren()
  lines=pairCode(deadline).split('\n').map((code,i)=>{
   const span=document.createElement('span')
   span.dataset.line=i+1
   span.textContent=code
   if(i)source.append('\n')
   source.append(span)
   return span
  })
  grid.replaceChildren()
  for(let a=1;a<deadline;a++){
   const row=grid.insertRow(), head=document.createElement('th')
   head.scope='row'
   head.textContent='D'+a
   row.append(head)
   for(const _ of printerDays)row.insertCell()
  }
  guess.value=''
  result.replaceChildren()
  el('copy-note').replaceChildren()
  draw(0)
 }
 el('step-next').onclick=()=>draw(cursor+1)
 el('step-back').onclick=()=>draw(cursor-1)
 el('step-reset').onclick=()=>draw(0)
 el('step-cell').onclick=()=>{
  const next=steps.findIndex((s,i)=>i>cursor&&s.line===3&&s.b)
  draw(next<0?steps.length-1:next)
 }
 last.onchange=reset
 guess.oninput=()=>result.replaceChildren()
 el('guess').onsubmit=event=>{
  event.preventDefault()
  const n=guess.valueAsNumber, deadline=Number(last.value)
  if(!Number.isSafeInteger(n)||n<0||n>grid.rows.length*printerDays.length){
   bilingual(result,'先填一個可能的格數，由 0 到表格的總格數。','Predict a whole number from zero to the number of cells.')
   guess.focus()
   return
  }
  const fit=printerDays.filter(b=>b<=deadline).map(b=>'D'+b).join(', ')
  const plans=pairs.map(([a,b])=>`(${a}, ${b})`).join(' ')
  const match=n===pairs.length
  bilingual(result,
   `D${deadline}　預測 ${n} 格，實際 ${pairs.length} 格。${match?'吻合！':'再查不同的格。'} A 最遲 D${deadline-1} 開始，B 只能用 ${fit}，還要避開 A 的兩天。`,
   `D${deadline}　Predicted ${n}, found ${pairs.length}. ${match?'A match!':'Check where the marks differ.'} A starts by D${deadline-1}. B must use ${fit} and avoid both A days.`)
  if(plans)result.append(plans)
  draw(steps.length-1)
 }
 el('step-copy').onclick=async()=>{
  const program=source.textContent
  try{
   await navigator.clipboard.writeText(program)
   if(program===source.textContent)el('copy-note').textContent='已複製 · Copied'
  }catch{
   window.getSelection()?.selectAllChildren(source)
   el('copy-note').textContent='請用裝置的複製功能 · Use your device’s Copy command.'
  }
 }
 reset()
}
