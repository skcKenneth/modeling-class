import {unitPath,byUnit} from '../../lib/foundation.mjs'
import {url} from '../../lib/course.mjs'
import {milestones} from '../../data/junior.mjs'

// Keep printed exercises and all journal IDs intact. Bound the work expected
// in the main lesson separately from extension activities in the same pack.
export function lessonTasks(id, tasks) {
 const scope={
  '9.2':[
   ['列基本可行解，以單純形代換核對收益','逐一代回限制，列可行角點和兩項目標值'],
   ['list basic feasible solutions, check profit by simplex substitution','check each constraint and tabulate both objectives at every feasible vertex']
  ],
  '15.1':[['模擬賽。','課內綜合例子。'],['Mock contest.','Classroom case.']]
 }[id]
 if(!scope)return tasks
 return tasks.map(t=>{
  if(t.type!=='capstone')return t
  const prompt=t.prompt.map((p,i)=>{
   const [oldText,newText]=scope[i]
   if(!p.includes(oldText))throw Error('Check the lesson scope against the revised task '+t.id)
   return p.replace(oldText,newText)
  })
  return {...t,prompt}
 })
}
export function firstProject(id){
 const index=milestones.findIndex(m=>m[0]===id)
 if(index<0)return
 const [,title,en,action,english,route]=milestones[index]
 const [next,z,e,, ,nextPath]=milestones[index+1]
 const onward=new URL(url(nextPath),'https://example.org')
 onward.searchParams.set('track','first')
 return {
  index:index+1,task:route.split('#task-')[1],
  title:[title,en],action:[action,english],next: onward.pathname+onward.search+onward.hash,
  nextTitle:[next+'　'+z,next+' · '+e]
 }
}
export const firstRow=[
 '天象館有 10 席，售出 12 張票，每張先收 9 點，今天全部人到場。方案甲每位超額觀眾退補 18 點。方案乙先替一人改期，花 6 點，其餘超額觀眾各退補 18 點。只算這一行，寫出兩個淨分、相差多少和本情境的建議。',
 'A planetarium has ten seats. All twelve ticket holders arrive after paying nine points each. Plan A pays 18 points to each excess arrival. Plan B rebooks one for six points and pays 18 to each remaining excess arrival. Work just this row. Compare the two net scores, their difference and your recommendation for this case.'
]
export const firstCheck=[
 '十二人到場，十人入座，必須交代餘下兩人。甲得 $12\\times9-2\\times18=72$ 點，乙得 $12\\times9-6-18=84$ 點。乙多 12 點。這一行能證明售 12 張且全部到場時乙較好，未能判斷其他到場情況或最佳售票量。',
 'Twelve arrive and ten sit. Account for the other two. A earns $12\\times9-2\\times18=72$ points and B earns $12\\times9-6-18=84$. B wins by twelve when all twelve arrive. This row alone cannot settle other turnouts or the best ticket limit.'
]
export function neighbour(lesson){
 if(!lesson)return {href:url('core/'),title:['課程目錄','Course directory']}
 const {id}=lesson
 return {href:unitPath(id),title:byUnit[id].title.map(t=>id+'　'+t)}
}
