const $=id=>document.getElementById(id)
const entries=[...document.querySelectorAll('article')].map(node=>[node,node.textContent.toLowerCase()])
function update(){
 const key=$('query').value.trim().toLowerCase()
 let count=0
 for (const [e,t] of entries){
  e.hidden=!!(($('lesson').value&&$('lesson').value!==e.dataset.unit)||($('kind').value&&$('kind').value!==e.dataset.kind)||!t.includes(key))
  if(!e.hidden)count++
 }
 document.querySelector('output').textContent=count+' 組'
 $('print').disabled=!count
}
document.querySelector('nav').addEventListener('input',update)
$('print').addEventListener('click',()=>window.print())
update()
