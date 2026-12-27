import {papers} from '../../../../lib/papers.mjs'
import {afterPaper} from '../../../../lib/pathway.mjs'

// Public self-checks are fetched only after an explicit action on the exercise.
export const getStaticPaths=()=>papers.filter(p=>p.stage!=='demo').map(({id,key,check})=>
 ({params:{id},props:{check,next:afterPaper(key)}}))
export function GET({props}){return Response.json(props)}
