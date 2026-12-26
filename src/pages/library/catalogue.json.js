import {catalogue} from '../../lib/materials.mjs'
export const GET=()=>new Response(JSON.stringify(catalogue),{headers:{'Content-Type':'application/json; charset=utf-8'}})
