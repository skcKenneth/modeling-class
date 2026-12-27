import {byId,link} from './course.mjs'
import {inquiryLink,route} from './inquiry.mjs'
import {unitLink,lookup} from './writing.mjs'

// Reuse original titles and routes. Optional links are attached to the point
// at which their techniques are useful, independently of chapter numbering.
const support={
 f1:['core-01 lecture-01 supplementary-01','G1','C01 C05 C03'],
 f2:['core-02 core-03 lecture-02 lecture-11 supplementary-02','M1 M2 M3 M4 P1 P2 P3','C02'],
 f3:['core-04 core-05 lecture-12 supplementary-03','P4 P5 P6 P7 G2 G4','C06 C07'],
 f4:['supplementary-04 supplementary-05 supplementary-07 supplementary-09 supplementary-08','M4','C02'],
 m1:['lecture-03 lecture-04','P6 P7','C04 C13 C14'],
 m2:['lecture-06 supplementary-06 lecture-10 supplementary-10','M3','C09 C15'],
 m3:['lecture-05','P5 G4','C11 C12'],
 m4:['supplementary-09 supplementary-08','P2','C10'],
 m5:['lecture-09','G4','C10 C11 C12'],
 m6:['lecture-07','M5 M6','C16 C17 C19'],
 e1:['lecture-06','P3','C09'],
 e2:['lecture-08','M5','C17'],
 report:['core-06 core-07 writing-01 writing-03 writing-04','G3 G4 G5','C08 C09 C10 C11 C12 C13 C14 C15 C16 C17 C20'],
 team:['core-08 writing-02 writing-05','G6','C21 C22 C23 C18 C19 C20 C24']
}
const labels=[['觀念與原課','Concepts and readings'],['動手驗算','Hands-on checks'],['用英文表達','Writing in English']]
export function supportFor(key){
 return support[key].map((group,i)=>({
  label:labels[i],
  items:group.split(' ').map(id=>{
   if(i===2)return {id,title:lookup[id].title,href:unitLink(id)}
   if(i===1)return {id,title:route.find(item=>item.id===id).title,href:inquiryLink(id)}
   return {id,title:byId[id].title,href:link(id)}
  })
 }))
}
