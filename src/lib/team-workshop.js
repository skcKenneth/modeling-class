import {places,day,instant,lookup,roster,offset,sessions,attendance} from './world-clock.mjs'
const $=k=>document.getElementById('tc-'+k),v=k=>$(k).value.trim()
function el(tag,text=''){const n=document.createElement(tag);n.textContent=text;return n}
function table(box,headers,rows){
 const wrap=el('div'),t=el('table'),h=t.createTHead().insertRow(),b=t.createTBody()
 wrap.className='ct-table';wrap.tabIndex=0
 for(const s of headers){const c=el('th',s);c.scope='col';h.append(c)}
 for(const row of rows){const tr=b.insertRow();for(const s of row)tr.insertCell().textContent=s}
 wrap.append(t);box.append(wrap)
}
function save(name,data,type='text/plain'){
 const a=el('a'),link=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}))
 a.download=name;a.href=link;a.click();setTimeout(()=>URL.revokeObjectURL(link),4000)
}
function csv(name,rows){
 const safe=x=>'"'+String(x).replaceAll('"','""')+'"'
 save(name,'\ufeff'+rows.map(r=>r.map(safe).join(',')).join('\r\n'),'text/csv')
}
function guard(id,fn){
 const box=$(id);box.replaceChildren();box.classList.remove('ct-error')
 try{fn(box)}catch(e){box.textContent=e.message;box.classList.add('ct-error')}
}
const fields=['title','version','person','goal','method','row','doubt']
const required='請填好各欄 · Complete every field'
$('save').onclick=()=>guard('msg',out=>{
 const data=Object.fromEntries(fields.map(k=>[k,v(k)]))
 if(fields.some(k=>!data[k]))throw Error(required)
 save('proposal-'+data.person+'.json',JSON.stringify({format:'mc-idea-1',...data},null,2),'application/json')
 out.textContent='請在下載資料夾確認檔案。 · Check your downloads.'
})
let ideas=[],attempt=0
const verdict=['other','rule','open','duty-A','duty-B','duty-C']
$('join').onchange=async()=>{
 const files=Array.from($('join').files),turn=++attempt
 $('join').value=''
 if(!files.length)return
 if(ideas.length&&verdict.some(k=>v(k))&&!confirm('新提案會清除未下載的決定。繼續？ · Replace the current decision?'))return
 $('ruling').hidden=true;ideas=[];verdict.forEach(k=>$(k).value='')
 $('verdict').textContent='';$('cards').replaceChildren()
 try{
  if(files.length!==3||files.some(f=>f.size>40000))throw Error('請同時選三份小型提案 · Choose three small proposal files at once')
  const cards=await Promise.all(files.map(async f=>JSON.parse(await f.text())))
  if(turn!==attempt)return
  for(const card of cards)if(card?.format!=='mc-idea-1'||fields.some(k=>typeof card[k]!=='string'||!card[k].trim()||card[k].length>$(k).maxLength&&k!=='person')||!/^[ABC]$/.test(card.person))throw Error(required)
  cards.sort((a,b)=>a.person.localeCompare(b.person))
  if(cards.map(c=>c.person).join('')!=='ABC')throw Error('代號重複，請集齊 A、B、C · Use A, B and C exactly once')
  if(cards.some(c=>c.title!==cards[0].title||c.version!==cards[0].version))throw Error('題名或版本不一致，先核對題本 · Different project or version')
  ideas=cards.map(c=>Object.fromEntries(fields.map(k=>[k,c[k]])))
  $('cards').append(el('strong',ideas[0].title+' · '+ideas[0].version))
  table($('cards'),['提案 · Idea','A','B','C'],['問題 · Goal','方法 · Method','手算 · Trial','反例 · Challenge'].map((z,j)=>[z,...ideas.map(c=>c[fields[3+j]])]))
  $('ruling').hidden=false
 }catch(e){if(turn===attempt)$('cards').textContent=e instanceof SyntaxError?'檔案格式不符 · Invalid JSON':e.message}
}
$('minutes').onclick=()=>guard('verdict',out=>{
 if(ideas.length!==3||verdict.some(k=>!v(k)))throw Error(required)
 const labels=['基準和替代 · Alternatives','選擇 · Decision','異議 · Open questions','A','B','C']
 const notes=[ideas[0].title+' · '+ideas[0].version,...ideas.map(c=>fields.slice(2).map(k=>k+' — '+c[k]).join('\n')),...verdict.map((k,i)=>labels[i]+'\n'+v(k)),'代號未經身分核實 · Identities unverified']
 save('team-minutes.txt',notes.join('\n\n'))
 out.textContent='請檢查紀錄。 · Check the file.'
})
for(const k of fields)$(k).oninput=()=>$('msg').textContent=''
for(const k of verdict)$(k).oninput=()=>$('verdict').textContent=''
for(const name of places){const opt=el('option');opt.value=name;$('list').append(opt)}
function find(add){guard('city',out=>{
 const q=lookup(v('find')),r=instant(q,day(v('date')))
 out.textContent=[q.id,offset(r.offset),r.date,r.time].join('  ·  ')
 if(add){
  $('people').value=[v('people'),v('find')+',1'].filter(Boolean).join('\n')
  invalidate(true)
 }
})}
$('lookup').onclick=()=>find(false);$('add').onclick=()=>find(true)
$('find').oninput=()=>$('city').textContent=''
let data=[],trace=[],saved=''
function invalidate(rosterChanged){
 const changed='輸入有變，請重算。 · Inputs changed. Recalculate.'
 if(rosterChanged){
  data=[];$('export').disabled=true
  if($('result').textContent)$('result').textContent=changed
 }
 trace=[];$('pin').disabled=true;$('trace').disabled=true;$('report').disabled=true
 if($('scores').textContent)$('scores').textContent=changed
}
for(const k of ['date','people','count','hosts','from','until','times'])$(k).oninput=()=>{
 if(k==='date')$('city').textContent=''
 invalidate(['date','people','count'].includes(k))
}
function readRoster(){
 const rows=roster(v('people'),v('count'),v('date'))
 const dates=rows[0].days.map((_,i)=>new Date(day(v('date'))+86400000*i).toISOString().slice(0,10))
 guard('result',out=>{
  out.append(el('strong',rows.length+' 個地點 · places　'+v('count')+' 人 · people　12:00 UTC'))
  table(out,['地點 · Place','人數 · Count','時區 · Region',...dates],rows.map(r=>[r.place,r.count,r.zone,...r.days.map(d=>offset(d.offset))]))
  if(rows.some(r=>r.changed))out.append(el('p','期間有轉鐘，計算要看實際時刻。 · A clock changes. Use the exact event times.'))
 })
 data=[['Place','People','Zone','Sample_UTC_date','Sample_UTC_time','Sample_home_date','Sample_home_time','Offset_minutes','Offset_hours'],...rows.flatMap(r=>r.days.map((d,i)=>[r.place,r.count,r.zone,dates[i],'12:00',d.date,d.time,d.offset,d.offset/60]))]
 $('export').disabled=false
 return rows
}
$('run').onclick=()=>guard('result',()=>readRoster())
$('export').onclick=()=>csv('clock-roster.csv',data)
$('homes').onclick=()=>guard('result',()=>{$('hosts').value=readRoster().map(r=>r.place).join('\n');invalidate(false)})
$('compare').onclick=()=>guard('scores',out=>{
 const rows=readRoster()
 const result=sessions(rows,v('date'),v('hosts'),v('times'),v('from'),v('until'))
 const top=result[0].trace.length*Number(v('count'))
 const headings=['地點 · Host','第 1 天 · Day 1','第 2 天 · Day 2','第 3 天 · Day 3','合計 · Total','單次最少（人） · Session min','個人最少（節） · Personal min','從未符合（人） · Never','每節都符合（人） · All checks','哪裡最少 · Least included']
 const sums=result.map(r=>[r.label,...r.daily,r.total,r.min,Math.min(...r.seen),r.missed,rows.reduce((s,x,i)=>s+(r.seen[i]===r.trace.length?x.count:0),0),rows.filter((_,i)=>r.seen[i]===Math.min(...r.seen)).map(x=>x.place).join(', ')])
 const info=v('date')+' × 3　'+v('times')+'　['+v('from')+', '+v('until')+')　上限 · Possible '+top
 out.append(el('strong',info));table(out,headings,sums)
 const best=Math.max(...result.map(r=>r.total)),leaders=result.filter(r=>r.total===best)
 const note=el('p','總數最高 · Highest total '+best+'/'+top+'　'+leaders.map(r=>r.label).join(' / '))
 if(leaders.some(r=>r.missed))note.append(el('small','至少一個最高分地點有人一次也不符合。打開下表核對。 · At least one leading site leaves someone out every time. Inspect the rows below.'))
 note.className='tc-warn';out.append(note)
 const inclusive=result.filter(r=>!r.missed)
 const peak=Math.max(...inclusive.map(r=>r.total))
 const joint=inclusive.filter(r=>r.total===peak).map(r=>r.label)
 const fair=joint.length?'若每人至少一次，最高總數 · Best total if everyone matches at least once　'+peak+'/'+top+'　'+joint.join(' / '):'若每人至少一次，這批方案全不合適。 · No listed plan gives everyone at least one match.'
 out.append(el('p',fair))
 const detail=[['Host','Host_zone','Host_date','Host_time','UTC','Home','Home_zone','People','Home_date','Home_time','From_included','To_excluded','Counted_people','Host_offset_hours','Home_offset_hours']]
 for(const r of result){
  const box=el('details')
  box.append(el('summary',r.label+' · '+r.id+'　逐行看 · Check rows'))
  table(box,['活動日期 · Date','當地 · Host','符合人數 · In','未符合的家鄉 · Outside'],
   r.trace.map(t=>[t.event.date,t.event.time,t.count,rows.filter((_,i)=>!t.homes[i].ok).map(x=>x.place+' × '+x.count).join(', ')||'—']))
  table(box,['家鄉 · Home','人數 · N',...r.trace.map(t=>t.event.date.slice(5)+' '+t.event.time),'每人合計 · Each'],
   rows.map((x,i)=>[x.place,x.count,...r.trace.map(t=>t.homes[i].ok?1:0),r.seen[i]]))
  box.append(el('p','上表每格按一人計。下表及 CSV 的 Counted_people 已包括同城人數，毋須再乘。 · Each mark above is per person. Counted_people in the CSV and the counts below already include the headcount.'))
  const lines=[]
  for(const t of r.trace)t.homes.forEach((x,i)=>{
   const p=rows[i],count=x.ok?p.count:0
   lines.push([t.event.date,t.event.time,t.utc,p.place,p.count,x.date,x.time,count])
   detail.push([r.label,r.id,t.event.date,t.event.time,t.utc,p.place,p.zone,p.count,x.date,x.time,v('from'),v('until'),count,t.event.offset/60,x.offset/60])
  })
  table(box,['日期 · Date','當地 · Host','UTC','家鄉 · Home','人數 · N','家鄉日期 · Home date','時間 · Time','符合 · In','當地 UTC±h','家鄉 UTC±h'],lines.map((line,i)=>{
   const t=r.trace[Math.floor(i/rows.length)]
   return [...line,t.event.offset/60,t.homes[i%rows.length].offset/60]
  }))
  out.append(box)
 }
 saved=[info,v('people'),headings.join(' | '),...sums.map(r=>r.join(' | ')),fair].join('\n')
 trace=detail;$('trace').disabled=false;$('pin').disabled=false;$('report').disabled=false
})
$('report').onclick=()=>save('host-comparison.txt',[location.href.split('#')[0],'目前 · Current',saved,...($('saved').hidden?[]:['上一次 · Previous',$('saved').querySelector('pre').textContent])].join('\n\n'))
$('pin').onclick=()=>{
 if(!$('saved').hidden&&!confirm('取代對照？ · Replace comparison?'))return
 $('saved').querySelector('pre').textContent=saved;$('saved').hidden=false;$('saved').open=true
}
$('trace').onclick=()=>csv('clock-checks.csv',trace)
for(const k of ['size','X','Y'])$(k).oninput=()=>$('bounds').replaceChildren()
$('range').onclick=()=>guard('bounds',out=>{
 const scores=['X','Y'].map(k=>attendance(v(k),v('size')))
 table(out,['方案 · Plan','1','2','3','人日 · Total','最低日 · Least'],scores.map((r,i)=>['XY'[i],...r.lo.map((x,j)=>x+'–'+r.hi[j]),r.low+'–'+r.high,r.minLo+'–'+r.minHi]))
 const [x,y]=scores
 const state=r=>r.no.length?'未能符合 · Fails':r.pending.length?'仍待確認 · Unresolved':'肯定符合 · Confirmed'
 out.append(el('strong','若每人至少有一天可參與 · If everyone needs at least one day'))
 table(out,['方案 · Plan','是否符合 · Status','確定沒有的行號 · Zero rows','未確定的行號 · Pending rows'],scores.map((r,i)=>['XY'[i],state(r),r.no.join(', ')||'—',r.pending.join(', ')||'—']))
 out.append(el('strong','只比較人日合計 · Comparing total person-days alone'))
 out.append(el('p',x.low>y.high?'X 的總人日較多 · X has more person-days':y.low>x.high?'Y 的總人日較多 · Y has more person-days':x.low===x.high&&y.low===y.high&&x.low===y.low?'兩者總人日相同 · Equal person-days':'人日範圍相交，未能確定誰嚴格較高。 · Person-day ranges overlap. No strict winner established.'))
})
