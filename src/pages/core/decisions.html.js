import {decisionRoom} from '../../lib/decision-room.mjs'
import css from '../../components/projection/decisions.css?raw'

export function GET(){
  return new Response(decisionRoom(css),{headers:{'Content-Type':'text/html; charset=utf-8'}})
}
