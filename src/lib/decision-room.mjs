import {decisionLab} from '../components/projection/decisions.js'
import {stoppingTable,criteriaTable} from './strategies.mjs'

// Served as one HTML file so students can save the same activities for offline use.
export function decisionRoom(css,revision=''){
const pair=(zh,en)=>zh+'<span lang="en">'+en+'</span>'
const topics=['days','venue','forecast','draw','criteria']
const activities=[
 ['條件概率','Conditioning','7.1',
  ['兩個問題，分母一樣嗎？','Do the two questions have the same denominator?'],
  ['先數加場日中有幾天下雨，再數雨天中有幾天要加場。兩次都記下你保留了哪些日子。','Count wet days among those needing extra space. Then count days needing extra space among wet days. Record which days you kept each time.'],
  ['把每類日數加倍。哪兩個數字變了，但比例不變？','Double all the counts. Which two numbers change while their ratio stays fixed?']],
 ['選場地','Venue','11.1',
  ['能賺得最多，也能承受虧損嗎？','Can you afford the risk of the higher return?'],
  ['假設雨天概率為 30%。比較兩個場地的平均收益，再加入「每次最多蝕 30 元」的限制。','Start at a 30% chance of rain. Compare expected gains, then impose a maximum loss of $30 per event.'],
  ['保留限額，把下雨概率移到零。為甚麼此時又可以選露天？','Keep the cap and set rain probability to zero. Why is outdoors an option again?']],
 ['決策樹','Forecast','11.2',
  ['這份天氣預報值多少？','What would you pay for a forecast?'],
  ['跟着 100 個模擬日走到樹的末端，按警告決定場地，再倒推平均收益。記錄結果後只改動收費。','Follow 100 simulated days to the leaves. Choose a venue for each signal and work back to the mean. Record the result and change only the fee.'],
  ['把晴天、雨天的警告率調成一樣。觀察哪兩個決定變得相同。','Make alerts equally frequent on dry and wet days. Which two choices now coincide?']],
 ['停止規則','Stopping','G5-9.3-P-01',
  ['同是 4 分，何時該留下？','When is a four worth keeping?'],
  ['先憑直覺玩一輪。用同一列卡換一種決定，再由最後一張起逐步倒推。','Play once on instinct. Replay the same cards with a different decision. Work backward from the last draw.'],
  ['重玩已經知道牌序。一輪勝出能證明哪個規則的長期平均較高嗎？','You know the sequence on replay. Does winning one round establish which rule has the higher long-run mean?']],
 ['決策準則','Criteria','G5-9.4-P-04',
  ['同一批數字，誰會勝出？','Which stand wins with the same data?'],
  ['先選一個最差情況也能接受的攤位。按「保底」與「最好」比較，再試「樂觀」。','Pick a stand whose worst outcome you could accept. Compare Maximin and Maximax, then try Hurwicz.'],
  ['用方向鍵由 40% 調到 50%。哪一個攤位只在中間一小段勝出？','Use the arrow keys from 40% to 50%. Which stand leads only in a short interval in between?']]
]
const starts=[
 '<table><caption>'+pair('起始樣本 · 20 天','Starting sample · 20 days')+'</caption><thead><tr><th>'+pair('天氣','Weather')+'</th><th>'+pair('加場','Extra')+'</th><th>'+pair('不加場','No extra')+'</th></tr></thead><tbody><tr><th scope="row">'+pair('雨天','Wet')+'</th><td>6</td><td>2</td></tr><tr><th scope="row">'+pair('無雨','Dry')+'</th><td>1</td><td>11</td></tr></tbody></table>',
 '<table><caption>'+pair('每場淨收益（元）','Net gain per event ($)')+'</caption><thead><tr><th>'+pair('場地','Venue')+'</th><th>'+pair('晴天','Dry')+'</th><th>'+pair('雨天','Wet')+'</th></tr></thead><tbody><tr><th scope="row">'+pair('露天','Outside')+'</th><td>100</td><td>−50</td></tr><tr><th scope="row">'+pair('室內','Indoors')+'</th><td>40</td><td>40</td></tr></tbody></table>',
 '<div class="tree"><b>'+pair('先聽預報','Observe the signal')+'</b><svg viewBox="0 0 400 56" aria-hidden="true"><path d="M200 0 V24 H100 V56 M200 24 H300 V56"/></svg><div>'+pair('有警告','Alert')+'</div><div>'+pair('無警告','No alert')+'</div><p>'+pair('兩邊各自選擇露天或室內','Pick outside or inside on each branch')+'</p></div>'
]
const ready=`<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<link rel="icon" href="data:,"><title>概率與決策 · Probability and decision making</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f2f6f7;color:#1a3844;font:500 clamp(16px,1.28vw,24px)/1.48 system-ui,sans-serif}
[hidden]{display:none!important}
button,input{font:inherit}
header{background:#334b63;color:white;display:flex;justify-content:space-between;align-items:center;gap:.7em;padding:.6em max(3vw,1em)}
header b{font-size:1.12em}
span[lang=en]{display:block;font-size:.9em;font-weight:460;line-height:1.34}
button{background:white;border:1px solid #9cbab7;cursor:pointer;padding:.48em .85em;font-weight:640;line-height:1.32;color:#1d4247;border-radius:8px;min-height:43px}
button:hover:enabled{box-shadow:inset 0 0 0 2px currentColor}
button:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid #b5612f;outline-offset:3px}
main{width:min(94vw,1450px);margin:auto}
nav{display:flex;gap:.6em;margin:.8em 0}
nav button{flex:1}
nav button[aria-pressed=true],.launch{background:#396d63;color:white;border-color:#396d63}
.launch{font-size:1.1em;padding:.6em 1.12em}
.station{background:white;border:1px solid #d3e3e1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.28fr);align-items:center;gap:2em;border-radius:13px;padding:clamp(1em,2vw,2em)}
.station[data-station="3"],.station[data-station="4"]{grid-template-columns:minmax(0,1fr) minmax(0,1.63fr);gap:1.3em;padding:1em 1.25em}
.station .strategy-desk{margin:0;min-width:0;font-size:clamp(16px,1.12vw,22px);padding:.9em}
.unit{font-size:.96em;color:#35665c;letter-spacing:.04em}
h1{font-size:clamp(1.55em,2.5vw,2.45em);line-height:1.25;margin:.52em 0;text-wrap:balance}
h1 span[lang=en]{font:italic .84em/1.12 Georgia,serif;color:#5b487c;margin-top:.32em}
.brief p{margin:1em 0}
.brief p span{margin-top:.3em}
.board{background:#eff7f6;border:1px solid #cee5e2;padding:1.2em;border-radius:11px}
.board table{width:100%;border-spacing:.26em;text-align:center;table-layout:fixed}
.board caption,.tree b{font-size:1.22em;font-weight:680;line-height:1.35;margin-bottom:.5em}
.board th,.board td{padding:.65em .22em;border-radius:5px;background:#d9edeb}
.board td{background:#fff;color:#4f4169;font-weight:680;font-size:1.55em}
.tree{display:grid;grid-template-columns:1fr 1fr;gap:0 .62em;text-align:center;align-items:center}
.tree>*{grid-column:1/-1}
.tree svg{width:100%;stroke:#675881;fill:none;stroke-width:3.2}
.tree div{grid-column:auto;padding:.7em .2em;background:#e2ddef;color:#413664;border-radius:9px;font-weight:660;font-size:1.14em}
.tree p{margin:.8em auto 0;font-weight:650}
.compare{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.65em}
.compare:empty{display:none}
.compare article{background:white;padding:.9em;font-size:.94em;border:1px solid #c6dad6;overflow-wrap:anywhere;border-radius:9px}
.compare article:only-child{grid-column:1/-1}
.compare .choice-pair{display:flex;justify-content:space-between;flex-wrap:wrap;gap:.2em;border-bottom:1px solid #c8d3e2;padding:.42em 0;align-items:center}
.compare .choice-verdict{font-weight:650;color:#483763;margin-top:.5em}
.compare h2{font-size:1.1em;margin:0 0 .5em}
.compare .setting{font-size:.92em;color:#35665c}
.compare button{margin-top:.62em;padding:.33em .72em}
.notice{font-size:.93em;margin:1em 0 0}
details{margin:1em 0;padding:.75em 1em;border-left:4px solid #776898;background:#f1edf7;color:#43375c}
summary{cursor:pointer;font-weight:650}
details p{margin:1em 0 .15em}
footer{font-size:.82em;padding:.8em 0;color:#435d6a}
#decisions button#note{margin:0 .4em;background:#396d63;color:white;border-color:#396d63}
#decisions .save-help{display:block;font-size:.85em;margin-top:.5em}
@media(min-width:950px){header span[lang=en]{display:inline;margin-left:.85em}}
@media(min-width:1001px) and (max-height:840px){
 .station[data-station="3"],.station[data-station="4"]{padding:.65em 1em}
 .station .strategy-desk{padding:.5em .72em}
 .station .strategy-desk table{margin:.25em 0}
 .station .strategy-desk :is(th,td){padding:.27em .16em}
 .station .strategy-desk .sd-tools{margin:.24em 0}
 .station .strategy-desk .sd-hint{margin:.36em 0;padding:.32em .66em}
 .station .strategy-desk .sd-grid{margin:.55em 0}
 .station .strategy-desk .sd-scale{padding:.18em .45em}
 .station .strategy-desk .sd-working{margin-top:.45em;padding:.4em .7em}
 .station .strategy-desk .sd-working>div+div{margin-top:.3em;padding-top:.3em}
 .station .brief p{margin:.65em 0}
 .station .brief details{margin:.55em 0}
}
@media(max-width:1000px){
 .station,.station[data-station]{grid-template-columns:minmax(0,1fr);padding:1em;gap:1em}
 nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.32em}
 nav button{padding:.43em .08em;font-size:.94em}
 .board{padding:.7em}
 .brief p{margin:.65em 0}
}
@media(max-width:610px){
 header{font-size:.86em;padding:.7em .72em}
 header button{flex:0 0 7em}
 nav{display:flex;flex-wrap:wrap;gap:.32em}
 nav button{font-size:.89em;flex:1 1 30%}
 .station,.station[data-station]{padding:.77em}
 .station .strategy-desk{padding:.58em}
 .board{padding:.54em}
 .board table{font-size:.91em}
 .compare{display:block}
 .compare article+article{margin-top:.6em}
 #decisions button#note{margin:.42em 0 .1em}
}
@media(prefers-reduced-motion:no-preference){
 .station:not([hidden]) .compare article{animation:compareIn .36s ease-out}
 @keyframes compareIn{from{opacity:.55;transform:translateY(.5em)}to{opacity:1;transform:none}}
}
${css}
</style></head>
<body>
<header><b>${pair('概率與決策','Probability and decision making')}</b><button id="wide">全螢幕 · Fullscreen</button></header>
<main data-unit="7.1">
<nav aria-label="示範選單 · Demonstrations">
${activities.map(([zh,en],i)=>'<button id="'+topics[i]+'" data-view="'+i+'" aria-pressed="'+(i===0)+'" aria-controls="station'+i+'">0'+(i+1)+'　'+pair(zh,en)+'</button>').join('')}
</nav>
${activities.map(([zh,en,unit,title,task,challenge],i)=>'<section class="station" id="station'+i+'" data-station="'+i+'"'+(i?' hidden':'')+'>'+
 '<div class="brief"><b class="unit">'+unit+'　/　'+zh+' · '+en+'</b><h1>'+pair(...title)+'</h1><p>'+pair(...task)+'</p>'+
 (i<3?'<button class="launch" data-decision="'+i+'">動手試 · Explore →</button>':'')+
 '<details><summary>再想一步 · Go further</summary><p>'+pair(...challenge)+'</p></details></div>'+
 (i<3?'<div class="board"><div class="start">'+starts[i]+'</div><div class="compare" aria-live="polite"></div>'+
 '<p class="notice">'+pair('在示範中按「記錄」可在這裏並排比較兩次結果。','Use Record inside the demo to compare two results here.')+'</p></div>':i===3?stoppingTable():criteriaTable())+
 '</section>').join('')}
<dialog id="decisions" aria-labelledby="decision-title"></dialog>
<footer>${pair('模擬資料　/　決策教室　/　重新整理會清除全部記錄。','Simulated data　/　Decision classroom　/　Reload clears all records.')}　${revision}</footer>
</main>
<script>
(${decisionLab.toString()})(document.querySelector('main'),()=>{})
const views=[...document.querySelectorAll('[data-view]')]
const sections=[...document.querySelectorAll('[data-station]')]
const boards=[...document.querySelectorAll('.board')]
// Keep instructions beside each experiment while projecting the controls.
for(const desk of document.querySelectorAll('.strategy-desk')){
 const brief=desk.closest('section').querySelector('.brief')
 const notes=desk.querySelectorAll(':scope > span[lang=en]')
 if(notes.length!==2)continue
 const intro=notes[0], tip=notes[1]
 if(intro.previousSibling?.nodeType!==3||tip.previousSibling?.nodeType!==3)continue
 const context=document.createElement('p'), hint=document.createElement('p')
 context.append(intro.previousSibling,intro)
 hint.append(tip.previousSibling,tip)
 brief.querySelector('h1').after(context)
 brief.querySelector('details').append(hint)
 desk.querySelector('.sd-title').hidden=true
}
const modal=document.querySelector('#decisions')
const find=sel=>modal.querySelector(sel)
function show(i){
 views.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 sections.forEach((s,j)=>s.hidden=j!==i)
}
views.forEach((b,i)=>b.onclick=()=>show(i))
function linkedActivity(){
 const fromLesson=views.findIndex(b=>'#'+b.id===location.hash)
 if(fromLesson>=0)show(fromLesson)
}
linkedActivity()
addEventListener('hashchange',linkedActivity)
const record=document.createElement('button')
record.id='note'
const noteHelp=document.createElement('span')
noteHelp.className='save-help'
noteHelp.id='note-help'
record.setAttribute('aria-describedby',noteHelp.id)
find('[data-why]').after(record,noteHelp)
const activeTopic=()=>Number(find('[data-topic][aria-pressed=true]').dataset.topic)
function refresh(){
 const i=activeTopic()
 const list=boards[i].querySelector('.compare')
 const count=list.childElementCount
 const incomplete=i===2&&find('[data-step]').textContent!=='5 / 5'
 const full=count>=2
 record.textContent='記錄 · Record ('+count+'/2)'
 record.disabled=full||incomplete
 noteHelp.textContent=full?'已記錄兩次。返回後可移除其中一次。 · Two results saved. Return to remove one.':incomplete?'推到最後一步才記錄。 · Finish all five steps to record.':''
 noteHelp.hidden=!noteHelp.textContent
}
new MutationObserver(refresh).observe(find('.choice-result'),{childList:true})
document.querySelectorAll('[data-decision]').forEach((btn,i)=>{
 const open=btn.onclick
 btn.onclick=()=>{
  open()
  find('[data-topic="'+i+'"]').click()
  refresh()
 }
})
function save(){
 const i=activeTopic()
 const board=boards[i]
 const list=board.querySelector('.compare')
 const card=document.createElement('article')
 const settings=document.createElement('div')
 const val=k=>find('[data-val="'+k+'"]').textContent
 settings.className='setting'
 settings.textContent=[
  find('[data-filter][aria-pressed=true]')?.textContent,
  '雨 · Wet '+val('rain')+'　'+(find('[data-cap]').checked?'上限 · Cap $30':'無上限 · No cap'),
  '雨 · Wet '+val('rain')+'　命中 · Hit '+val('hit')+'　誤報 · False alarm '+val('false')+'　收費 · Fee '+val('fee')
 ][i]
 const title=document.createElement('h2')
 const result=find('.choice-result').cloneNode(true)
 result.removeAttribute('aria-live')
 const remove=document.createElement('button')
 remove.textContent='移除 · Remove'
 const update=()=>{
  for(const [j,item] of [...list.children].entries())item.querySelector('h2').textContent='記錄 '+(j+1)+' · Trial '+(j+1)
  board.querySelector('.start').hidden=!!list.childElementCount
  board.querySelector('.notice').hidden=list.childElementCount===2
  refresh()
 }
 remove.onclick=()=>{
  card.remove()
  update()
  sections[i].querySelector('.launch').focus({preventScroll:true})
 }
 card.append(title,settings,result,remove)
 list.append(card)
 show(i)
 update()
 modal.close()
 card.tabIndex=-1
 card.focus({preventScroll:true})
 card.scrollIntoView({block:'nearest'})
}
record.onclick=save
const wide=document.querySelector('#wide')
if(!document.fullscreenEnabled)wide.hidden=true
wide.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>wide.textContent=document.fullscreenElement?'退出 · Exit':'全螢幕 · Fullscreen'
</script></body></html>`
if(/teacher-guide|modeling-class-ops|solutions\.md|https?:\/\/|[A-Z]:\\/.test(ready))throw Error('Unexpected dependency')
return ready
}
