import {dynamicsRoom} from '../../components/projection/dynamics.js'
import styles from '../../components/projection/dynamics.css?raw'

export function GET(){
 const html=`<!doctype html><html lang="zh-Hant"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<link rel="icon" href="data:,"><title>連續變化 · Dynamics</title>
<style>body{margin:0;background:#eddce4}footer{margin:1em auto;width:min(93vw,1260px);font:500 15px/1.5 system-ui;color:#533d50}footer span{display:block}${styles}</style>
</head><body><main id="dynamics"><nav aria-label="模型 · Models"><span id="rate">割線 · Secant</span><span id="brake">制動 · Braking</span><span id="field">方向場 · Field</span><span id="mix">混合 · Mixing</span><span id="euler">步長 · Euler</span><span id="flow">流動 · Flow</span><span id="pulse">補光 · Pulse</span><span id="lag">延遲 · Lag</span><span id="floor">下界 · Floor</span><span id="steps">算法 · Methods</span><span id="area">累積 · Area</span><span id="branch">分支 · Branch</span></nav><noscript>請啟用 JavaScript · Enable JavaScript</noscript></main>
<footer>共同基礎 10　／　課堂模擬。重載會重設參數。<span lang="en">Foundations 10 · Classroom simulations. Reloading resets the models.</span></footer>
<script>(${dynamicsRoom.toString()})(document)</script></body></html>`
 return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}})
}
