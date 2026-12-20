import {cooperationBoard} from '../../components/projection/cooperate.js'
import styles from '../../components/projection/cooperate.css?raw'

export function GET(){
 const html=`<!doctype html><html lang="zh-Hant"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<link rel="icon" href="data:,"><title>合作與談判 · Cooperation and bargaining</title>
<style>body{margin:0;background:#eaf2f2}footer{margin:1em auto;width:min(93vw,1240px);font:500 15px/1.5 system-ui;color:#344f66}footer span{display:block}${styles}</style>
</head><body><main id="cooperate">
<nav aria-label="示範 · Activities"><span id="promise">承諾 · Promise</span><span id="venue">相約 · Meeting</span><span id="signal">辨認 · Signal</span><span id="deal">談判 · Bargain</span></nav>
<noscript>請啟用 JavaScript · Enable JavaScript to interact.</noscript></main>
<footer>11.4　／　11.5　模擬示例。重新載入會重設選擇。<span lang="en">Simulated cases. Reloading resets the controls.</span></footer>
<script>(${cooperationBoard.toString()})(document)</script></body></html>`
 return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}})
}
