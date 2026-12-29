let api
function youtube(){
 if(window.YT?.Player)return Promise.resolve(window.YT)
 if(!api)api=new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(new Error('Player timeout')),15000)
   const prev=window.onYouTubeIframeAPIReady
   window.onYouTubeIframeAPIReady=()=>{clearTimeout(timeout);resolve(window.YT);prev?.()}
   const script=document.createElement('script')
   script.src='https://www.youtube.com/iframe_api'
   script.onerror=()=>{clearTimeout(timeout);reject(new Error('YouTube API'))}
   document.head.append(script)
 })
 return api
}
export function cueAt(cues,t){
 let lo=0,hi=cues.length
 while(lo<hi){
   const mid=(lo+hi)>>1
   if(cues[mid][0]<=t)lo=mid+1
   else hi=mid
 }
 const row=cues[lo-1]
 return row&&t<row[1]?row:null
}
export function bindLectures(doc){
 for(const detail of doc.querySelectorAll('details[data-film]')){
  if(detail.dataset.bound)continue
  detail.dataset.bound='yes'
  const id=detail.dataset.film
  const el=key=>detail.querySelector('[data-'+key+']')
  const screen=el('screen'),subs=el('subs'),mode=el('mode'),en=el('en'),zh=el('zh'),note=el('player-note')
  const links=Array.from(detail.querySelectorAll('a[data-time]'))
  const watch=el('watch')
  const loading='影片仍在載入。可按上方 YouTube 連結直接看這一節。 Still loading? Open this chapter on YouTube above.'
  let jumpTimer
  let started=false,player,timer,cues=[],current,ready=false,fail=false
  const blocked='已跳到所選章節，請按影片上的播放鍵。 Press Play in the video to start this chapter.'
  function report(message){note.hidden=false;note.textContent=message}
  function clearJump(){
    clearTimeout(jumpTimer)
    if(note.textContent===blocked||note.textContent===loading)note.hidden=true
  }
  function watchFrom(link){
    if(!link||link.href===watch.href)return
    watch.href=link.href
    watch.textContent='YouTube · '+link.querySelector('time').textContent+' ↗'
  }
  function refresh(){
    if(!ready||!detail.open||fail)return
    const t=player.getCurrentTime()
    if(!Number.isFinite(t))return
    const row=cueAt(cues,t)
    if(row!==current){
      en.textContent=row?.[2]||''
      zh.textContent=row?.[3]||''
      current=row
    }
    const active=links.findLast(a=>Number(a.dataset.time)<=t)
    for(const link of links){
      if(link===active)link.setAttribute('aria-current','time')
      else link.removeAttribute('aria-current')
    }
  }
  function option(){
    const m=mode.value
    subs.hidden=fail||!cues.length||m==='off'
    en.hidden=m==='zh';zh.hidden=m==='en'
    refresh()
  }
  mode.addEventListener('change',option)
  async function captions(){
    try{
      const req=await fetch(detail.dataset.cues)
      if(!req.ok)throw Error('missing cues')
      const rows=await req.json()
      if(!Array.isArray(rows)||!rows.length||!rows.every(([a,b,e,z],i)=>a>=0&&b>a&&e&&z&&(!i||a>=rows[i-1][1])))throw Error('invalid cues')
      cues=rows;option()
    }catch{
      report('字幕未能載入，請重新整理本頁。 Reload the page to try loading the captions again.')
    }
  }
  function broken(){
    fail=true;ready=false;clearInterval(timer);clearJump();subs.hidden=true
    report('未能在本頁播放，請按上方的 YouTube 連結。 Open the YouTube link above to watch.')
  }
  function run(){
    clearInterval(timer)
    if(detail.open&&ready&&!fail){refresh();timer=setInterval(refresh,125)}
  }
  async function init(){
    if(!detail.open){if(ready)player.pauseVideo();clearInterval(timer);clearJump();return}
    if(started){run();return}
    started=true
    if(!/^[A-Za-z0-9_-]{11}$/.test(id)){broken();return}
    const iframe=doc.createElement('iframe')
    const u=new URL('https://www.youtube-nocookie.com/embed/'+id)
    u.searchParams.set('enablejsapi','1')
    u.searchParams.set('origin',location.origin)
    u.searchParams.set('playsinline','1')
    iframe.title=detail.querySelector('summary').textContent.trim()
    // Delegate playback for chapter clicks. Expanding the lesson alone never starts it.
    iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
    iframe.referrerPolicy='strict-origin-when-cross-origin'
    iframe.allowFullscreen=true
    iframe.src=u.href
    screen.append(iframe)
    captions()
    try{
      const yt=await youtube()
      player=new yt.Player(iframe,{events:{
        onReady(ev){player=ev.target;ready=true;run()},
        onStateChange(ev){
          if(ev.data===1)clearJump()
          refresh()
        },
        onAutoplayBlocked(){if(!fail&&note.hidden)report(blocked)},
        onError(){broken()}
      }})
    }catch{broken()}
  }
  for(const link of links)link.addEventListener('click',e=>{
    if(!ready||fail||e.metaKey||e.shiftKey||e.ctrlKey||e.altKey||e.button!==0)return
    e.preventDefault()
    clearJump()
    watchFrom(link)
    jumpTimer=setTimeout(()=>{
      if(ready&&detail.open&&note.hidden&&player.getPlayerState()===3)report(loading)
    },8000)
    player.seekTo(Number(link.dataset.time),true)
    player.playVideo()
    screen.scrollIntoView({block:'nearest'})
    refresh()
  })
  detail.addEventListener('toggle',init)
  window.addEventListener('pagehide',()=>clearInterval(timer))
  window.addEventListener('pageshow',run)
  if(detail.open)init()
 }
}
