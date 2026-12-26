// A region label is not a prediction of fatigue. The local runtime supplies calendar rules.
export const examples=[
 ['America/New_York','New York 紐約|Boston 波士頓|Miami 邁阿密|Washington DC 華盛頓'],
 ['America/Los_Angeles','Los Angeles 洛杉磯|Monterey CA 蒙特雷|San Francisco 三藩市|Seattle 西雅圖'],
 ['Europe/Amsterdam','Amsterdam 阿姆斯特丹|Utrecht 烏得勒支|Zutphen 聚特芬|Rotterdam 鹿特丹'],
 ['Asia/Shanghai','Shanghai 上海|Beijing 北京|Guangzhou 廣州|Shenzhen 深圳'],
 ['Asia/Hong_Kong','Hong Kong 香港'],['Asia/Macau','Macau 澳門|Macao 澳門'],
 ['Australia/Melbourne','Melbourne 墨爾本'],['Asia/Singapore','Singapore 新加坡'],
 ['Europe/Moscow','Moscow 莫斯科'],['Europe/Warsaw','Warsaw 華沙'],['Europe/Copenhagen','Copenhagen 哥本哈根'],
 ['Europe/London','London 倫敦'],['Asia/Tokyo','Tokyo 東京'],['Asia/Kolkata','Delhi 德里|Mumbai 孟買'],
 ['Pacific/Auckland','Auckland 奧克蘭'],['Pacific/Honolulu','Honolulu 檀香山'],
 ['Europe/Lisbon','Lisbon 里斯本'],['Africa/Nairobi','Nairobi 內羅畢'],['America/Sao_Paulo','São Paulo 聖保羅'],
 ['America/Toronto','Toronto 多倫多'],['Asia/Dubai','Dubai 杜拜'],['Asia/Seoul','Seoul 首爾'],
 ['Europe/Paris','Paris 巴黎'],['Europe/Berlin','Berlin 柏林'],['America/Chicago','Chicago 芝加哥'],
 ['Australia/Sydney','Sydney 悉尼'],['Asia/Taipei','Taipei 臺北'],['Asia/Bangkok','Bangkok 曼谷'],
 ['UTC','UTC'],['Asia/Kathmandu','Kathmandu 加德滿都']
]
const aliases=new Map()
aliases.set('monterey','America/Los_Angeles')
function normal(name){return name.trim().replace(/[_\s]+/g,' ').toLowerCase()}
for(const [id,labels] of examples){
 for(const name of labels.split('|')){
  for(const key of [name,...name.split(/ (?=[\u3400-\u9fff])/u)])aliases.set(normal(key),id)
 }
}
export const places=[...new Set([...examples.flatMap(([,labels])=>labels.split('|')), ...Intl.supportedValuesOf?.('timeZone')||[]])].sort()
export function lookup(name){
 const id=aliases.get(normal(name))||name.trim()
 if(id.length>80||!id.includes('/')&&id!=='UTC')throw Error('找不到城市，請選列表中的名稱或時區編號 · Choose a listed city or region ID — '+name)
 try{return {id,format:new Intl.DateTimeFormat('en-GB',{timeZone:id,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}}
 catch{throw Error('瀏覽器無法識別此區 · Unknown zone — '+name)}
}
export function day(d){
 const ms=Date.parse(d+'T12:00:00Z')
 if(!Number.isFinite(ms)||!/^(?:20|21)\d\d-\d\d-\d\d$/.test(d)||new Date(ms).toISOString().slice(0,10)!==d)
  throw Error('請用完整日期，年份 2000–2199 · Use a date in 2000–2199')
 return ms
}
function pad(n){return String(n).padStart(2,'0')}
export function offset(m){return 'UTC'+(m<0?'−':'+')+pad(Math.floor(Math.abs(m)/60))+':'+pad(Math.abs(m)%60)}
export function instant(place,ms){
 const obj=Object.fromEntries(place.format.formatToParts(ms).map(p=>[p.type,p.value]))
 const {year:y,month:m,day:d,hour:h,minute:t}=obj
 return {date:y+'-'+m+'-'+d,time:h+':'+t,offset:(Date.UTC(+y,+m-1,+d,+h,+t)-ms)/60000}
}
export function gap(a,b){const x=Math.abs(a-b)%24;return Math.min(x,24-x)}
export function roster(text,expected,date){
 const raw=text.trim().split(/\r?\n/).map(t=>t.trim()).filter(Boolean)
 if(raw.length<1||raw.length>80)throw Error('填 1 至 80 行 · Use 1–80 rows')
 const ids=new Set(),start=day(date)
 const rows=raw.map((line,i)=>{
  const [place,v,...other]=line.split(/[,，\t]/).map(x=>x.trim())
  if(!place||other.length||!/^[1-9]\d{0,3}$/.test(v))throw Error('第 '+(i+1)+' 行填地點和正整數人數 · Enter place, count on row '+(i+1))
  const key=normal(place)
  if(ids.has(key))throw Error('重複地點，先核對人數 · Check repeated place — '+place)
  ids.add(key)
  const q=lookup(place)
  const days=[0,1,2].map(j=>instant(q,start+j*86400000))
  return {place,count:+v,zone:q.id,days,hours:days[0].offset/60,changed:days.some(d=>d.offset!==days[0].offset)}
 })
 const total=rows.reduce((t,r)=>t+r.count,0)
 if(!/^[1-9]\d{0,5}$/.test(String(expected))||total!==+expected)throw Error('人數合計 '+total+'，與預填人數不符 · Total '+total+' differs from the expected headcount')
 return rows
}
export function minutes(value){
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))throw Error('請填 24 小時鐘的時和分 · Enter HH:MM on a 24-hour clock')
 const [h,m]=value.split(':').map(Number)
 return h*60+m
}
export function inside(t,s,e){return s<e?t>=s&&t<e:t>=s||t<e}
// Invert an IANA wall time by round-tripping the offsets just before and after it.
function utcMinute(place,local){
 const possible=new Set([-36,0,36].map(h=>instant(place,local+h*3600000).offset))
 const choices=[...possible].map(m=>local-m*60000).filter(ms=>ms+instant(place,ms).offset*60000===local)
 if(choices.length!==1)throw Error(place.id+' 調鐘令時刻不存在或重複，請改時刻 · Skipped or repeated local time. Pick a different time.')
 return choices[0]
}
export function sessions(rows,date,hosts,starts,begin,end){
 const a=minutes(begin),b=minutes(end),hours=starts.split(/[,，\s]+/).filter(Boolean).map(minutes)
 if(a===b||hours.length===0||hours.length>8||new Set(hours).size!==hours.length)
  throw Error('起訖不可相同，填一至八個不同時刻 · Use distinct endpoints and 1–8 different check times')
 const labels=hosts.split(/[,，\n]/).map(s=>s.trim()).filter(Boolean)
 if(!labels.length||labels.length>50||new Set(labels.map(normal)).size!==labels.length)throw Error('列 1 至 50 個不同地點 · Enter 1–50 different sites')
 if(labels.length*hours.length*rows.length>16000)throw Error('請分批測試地點 · Test fewer hosts per run')
 const first=day(date)-12*3600000,people=rows.map(r=>lookup(r.zone))
 return labels.map(label=>{
  const host=lookup(label),seen=rows.map(()=>0),daily=[0,0,0],trace=[]
  for(let d=0;d<3;d++)for(const h of hours){
   const local=first+(1440*d+h)*60000
   const t=utcMinute(host,local),event=instant(host,t)
   let count=0
   const homes=people.map((q,i)=>{
    const x=instant(q,t),ok=inside(minutes(x.time),a,b)
    if(ok){seen[i]++;count+=rows[i].count}
    return {...x,ok}
   })
   daily[d]+=count
   trace.push({event,utc:new Date(t).toISOString().slice(0,16),homes,count})
  }
  const missed=rows.reduce((s,r,i)=>s+(seen[i]?0:r.count),0)
  return {label,id:host.id,daily,total:daily.reduce((s,x)=>s+x,0),min:Math.min(...trace.map(t=>t.count)),missed,seen,trace}
 })
}
export function attendance(raw,expected){
 const lines=raw.trim().split(/\r?\n/).map(s=>s.replace(/[,， \t]/g,'')).filter(Boolean)
 if(!lines.length||lines.length>1000||lines.length!==Number(expected)||!/^[1-9]\d*$/.test(String(expected)))throw Error('每人一行，請核對人數 · Use one row per person and check the total')
 const lo=[0,0,0],hi=[0,0,0],no=[],pending=[]
 lines.forEach((line,i)=>{
  if(!/^[01?]{3}$/.test(line))throw Error('第 '+(i+1)+' 行填三格，未知填 ? · Row '+(i+1)+' needs three marks, 0 1 or ?')
  if(!line.includes('1'))(line.includes('?')?pending:no).push(i+1)
  for(let d=0;d<3;d++){if(line[d]==='1')lo[d]++;if(line[d]!=='0')hi[d]++}
 })
 const sum=v=>v.reduce((s,n)=>s+n,0)
 return {lo,hi,low:sum(lo),high:sum(hi),minLo:Math.min(...lo),minHi:Math.min(...hi),no,pending}
}
