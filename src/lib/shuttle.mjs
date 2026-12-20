// The same accessible, script-free route layers work in the offline problem set.
export function shuttleMap() {
  const points={A:[50,45],B:[450,45],E:[650,45],D:[50,345],C:[450,345],F:[650,345]}
  const services=['ABEF','ADCF','ACBD']
  const colors=['#1d6053','#345f87','#835221']
  return `<aside class="shuttles" aria-label="校車線路圖 · Shuttle map">
   <style>
    .shuttles{padding:1em 0;margin:1em 0;background:#f1f8f5;border:1px solid #bde1d4;border-radius:12px;color:#163e35;text-align:center}
    .shuttles .lines{display:flex;flex-wrap:wrap;justify-content:center;gap:.65em;margin:.5em}
    .shuttles .lines label{display:inline-flex;align-items:center;padding:.5em;border-radius:6px;background:white;cursor:pointer;margin:0;font:700 .94rem system-ui}
    .shuttles .lines input{width:1.15em;height:1.15em;margin:0 .45em 0 0;accent-color:currentColor}
    .shuttles svg{display:block;margin:.5em auto 0;width:96%;max-width:660px;height:auto}
    .shuttles polyline{stroke-width:8;fill:none;stroke-linejoin:round}
    .shuttles text{font:bold 34px system-ui;text-anchor:middle;fill:#173e38}
    .shuttles circle{stroke:#406c61;stroke-width:4;fill:white}
    ${services.map(s=>'.shuttles:has(input[value="'+s+'"]:not(:checked)) .line-'+s+'{visibility:hidden}').join('')}
    @media print{.shuttles svg polyline{visibility:visible!important;opacity:1!important}}
    @media(prefers-reduced-motion:no-preference){.shuttles polyline{transition:opacity .25s}${services.map(s=>'.shuttles:has(input[value="'+s+'"]:not(:checked)) .line-'+s+'{opacity:0}').join('')}}
   </style>
   <b>逐線追蹤 · Trace one service at a time</b>
   <div class="lines">${services.map((s,i)=>`<label style="color:${colors[i]};border-bottom:4px ${['solid','dashed','dotted'][i]} currentColor"><input type="checkbox" value="${s}" checked>${[...s].join('–')}</label>`).join('')}</div>
   <svg viewBox="0 0 700 390" role="img" aria-label="上排 A B E，下排 D C F。轉車只限字母站。Top row A B E, bottom row D C F. Change at lettered stops only.">
    ${services.map((s,i)=>`<polyline class="line-${s}" points="${[...s].map(k=>points[k].join(',')).join(' ')}" stroke="${colors[i]}" stroke-dasharray="${['none','24 10','7 8'][i]}"/>`).join('')}
    ${Object.entries(points).map(([k,[x,y]])=>`<circle cx="${x}" cy="${y}" r="34"/><text x="${x}" y="${y+12}">${k}</text>`).join('')}
   </svg>
  </aside>`
}
