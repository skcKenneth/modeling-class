import {strategyBoard} from '../../components/projection/strategy.js'
import css from '../../components/projection/strategy.css?raw'

export function GET(){
 const html=`<!doctype html><html lang="zh-Hant"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<link rel="icon" href="data:,"><title>尋寶攻防 · Strategy classroom</title>
<style>body{margin:0;background:#eaf2f2}footer{margin:1em auto;color:#405767;width:min(93vw,1230px);font:500 15px/1.5 system-ui}footer span{display:block}${css}</style>
</head><body><main id="strategy-room">
<nav aria-label="示範 · Activities">
<span id="saddle">純策略 · Pure</span>　<span id="mix">混合策略 · Mixed</span>　
<span id="sequence">規律 · Pattern</span>　<span id="nature">自然 · Nature</span>
</nav>
<noscript>啟用 JavaScript 即可操作示範。 · Enable JavaScript to use these demonstrations.</noscript></main>
<footer>11.4　博弈與策略　／　11.1　風險與決策　·　模擬例子。重載會重設示範。<span lang="en">11.4　Games and strategies　／　11.1　Risk and decisions　·　Simulated examples. Reload resets the activities.</span></footer>
<script>(${strategyBoard.toString()})(document)</script></body></html>`
 return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}})
}
