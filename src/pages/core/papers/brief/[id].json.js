import {papers} from '../../../../lib/papers.mjs'

// On a public static site the clock is for practice, not access control.
export const getStaticPaths=()=>papers.filter(p=>p.key==='team').map(({id,source,ref,title,scope,data,delivery,records})=>
 ({params:{id},props:{source,ref,title,scope,data,delivery,records}}))
export function GET({props}){return Response.json(props)}
