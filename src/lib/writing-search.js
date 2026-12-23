for(const section of document.querySelectorAll('[data-search-source]')){
 const field=section.querySelector('input')
 const button=section.querySelector('[data-find]')
 const download=section.querySelector('[data-log]')
 const status=section.querySelector('output')
 const list=section.querySelector('ol')
 const log=[]
 let index
 button.onclick=async()=>{
   const query=field.value.trim()
   if(!query){field.focus();return}
   button.disabled=true
   list.replaceChildren()
   try{
     if(!index){
       const response=await fetch(section.dataset.searchSource)
       if(!response.ok)throw Error()
       index=await response.json()
     }
     const hits=index.filter(item=>[item.id,...item.title,...item.text].join(' ').toLowerCase().includes(query.toLowerCase()))
     const date=new Date().toISOString()
     log.push({date,query,count:hits.length,units:hits.map(hit=>hit.id)})
     for(const hit of hits){
       const row=document.createElement('li')
       const link=document.createElement('a')
       link.href=hit.url
       link.target='_blank'
       link.rel='noopener'
       link.textContent=hit.id+'　'+hit.title.join(' · ')+' ↗'
       row.append(link)
       list.append(row)
     }
     status.textContent=date.slice(0,10)+' UTC　“'+query+'”　'+hits.length+' / '+index.length+'　·　檢索次數 / Searches '+log.length
     download.disabled=false
   }catch{
     status.textContent='未能載入目錄，請重試。 · Unable to load the index. Please retry.'
   }finally{button.disabled=false}
 }
 field.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();button.click()}}
 download.onclick=()=>{
   const text=['Mathematical Modeling · 48 writing exercises · classroom records only',...log.map(r=>
      [r.date,JSON.stringify(r.query),r.count+' results',r.units.join(', '),'Keep / exclude and why:'].join('\n'))].join('\n\n')
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
   a.download='course-search.txt'
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),20000)
 }
}
