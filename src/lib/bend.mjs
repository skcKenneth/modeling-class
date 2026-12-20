// An independent three-point example for the web and offline problem sets.
export function bendLab(){
  return `<aside class="bend-demo">
    <style>
      .bend-demo{background:#f4faf8;border:1px solid #bde1d4;padding:clamp(.6rem,2.6vw,1.6rem);margin:1rem 0;border-radius:14px;color:#153e37}
      .bend-demo .bend-plot{display:block;margin:.5rem auto;width:100%;max-width:600px;background:white;border-radius:9px}
      .bend-demo text{font:600 20px system-ui;fill:#193e39}
      .bend-demo [data-split]{stroke:#225b80;stroke-width:5;fill:none;stroke-dasharray:9 5}
      .bend-demo [data-residual]{fill:#f4e2bc;stroke:#8b5d23;stroke-dasharray:4 4;stroke-width:2}
      .bend-demo [data-mid]{cursor:ns-resize;touch-action:none}
      .bend-demo span[lang=en]{display:block;color:#35544e;font-size:.9em;line-height:1.42;margin-top:.12rem}
      .bend-demo .bend-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:1em;margin:.85rem 0}
      .bend-demo .bend-grid label{font-weight:600;margin:0}
      .bend-demo .bend-grid input{display:block;width:100%;padding:0;margin:0;accent-color:#1b6353;min-height:2.2rem;cursor:ew-resize}
      .bend-demo .bill{display:grid;grid-template-columns:1fr 1fr;gap:.7rem;margin:.75rem 0}
      .bend-demo .bill>div{background:white;padding:.7em;border-radius:7px}
      .bend-demo .cost-line{display:block;height:.55em;background:#e1eee8;border-radius:8px;overflow:hidden;margin-top:.45em}
      .bend-demo .cost-line i{display:block;height:100%;background:#1b6353;transition:width .3s}
      .bend-demo .bill div+div i{background:#225b80}
      .bend-demo .cost-math{font-weight:bold;font-size:1.16em;font-variant-numeric:tabular-nums;display:block;margin-top:.3em}
      .bend-demo .verdict{padding:.65rem .85rem;background:#efdbb7;color:#342913;border-radius:7px}
      .bend-demo button{padding:.6rem .9rem;margin:.55rem .4rem 0 0;border-radius:6px;background:white;color:#163f38;border:1px solid #72978a;cursor:pointer}
      @media(prefers-reduced-motion:reduce){.bend-demo .cost-line i{transition:none}}
    </style>
    <b>示範實驗　折一次要付多少？<span lang="en">Worked experiment · What is one bend worth?</span></b>
    拖動中間讀數，或用滑桿改價。兩段藍虛線通過全部觀測。綠直線只通過首尾，金色正方形的面積就是誤差平方。
    <span lang="en">Drag the middle reading or change the fee. The blue dashed segments fit every point. The green line joins the endpoints. The gold square shows the squared error.</span>
    <svg class="bend-plot" viewBox="0 0 490 324" role="img" aria-label="第 0、1、2 分鐘的讀數 · Readings at minutes 0, 1 and 2">
      ${[0,1,2,3,4,5].map(y=>`<path d="M44 ${264-y*43}H466" stroke="#cdded7"/><text x="16" y="${271-y*43}">${y}</text>`).join('')}
      <rect data-residual x="245" width="86" height="86" y="92"/>
      <path d="M65 221 L425 135" stroke="#1b6353" stroke-width="5" fill="none"/>
      <path data-split d="M65 221 L245 92 L425 135"/>
      <path data-gap d="M245 178 V92" stroke="#80541b" stroke-width="4"/>
      <g fill="#163b35"><circle cx="65" cy="221" r="8"/><circle cx="425" cy="135" r="8"/></g>
      <g data-mid transform="translate(245 92)"><circle r="25" fill="#225b80" fill-opacity=".13"/><circle r="12" fill="#a8cbe3" stroke="#173f5a" stroke-width="4"/></g>
      <text x="65" y="302" text-anchor="middle">0 min</text><text x="245" y="302" text-anchor="middle">1 min</text><text x="425" y="302" text-anchor="middle">2 min</text>
    </svg>
    <div class="bend-grid">
      <label>中間讀數 · Reading <b data-y>4</b><input data-level type="range" min="0" max="5" value="4"></label>
      <label>每段費用 · Fee <b data-price>3</b><input data-fee type="range" min="0" max="10" value="3"></label>
    </div>
    <div class="bill">
      <div>直線 · Straight<span class="cost-math" data-straight></span><span class="cost-line"><i></i></span></div>
      <div>折線 · Split<span class="cost-math" data-two></span><span class="cost-line"><i></i></span></div>
    </div>
    <div class="verdict" role="status"></div>
    <button data-tie type="button">試平手 · Find the tie</button>
    <button data-start type="button">還原 · Reset</button>
    <script>(${wireBend.toString()})(document.currentScript.parentElement)</script>
  </aside>`
}
function wireBend(box){
  const el=s=>box.querySelector(s), mid=el('[data-mid]'), plot=el('svg')
  const value=el('[data-level]'), fee=el('[data-fee]')
  function redraw(){
    const y=+value.value, f=+fee.value, pos=264-43*y, delta=Math.abs(y-2)
    const penalty=delta**2, a=f+penalty, b=2*f
    el('[data-y]').textContent=y
    el('[data-price]').textContent=f
    mid.setAttribute('transform','translate(245 '+pos+')')
    el('[data-split]').setAttribute('d','M65 221 L245 '+pos+' L425 135')
    el('[data-gap]').setAttribute('d','M245 178 V'+pos)
    const rect=el('[data-residual]')
    rect.setAttribute('y',Math.min(178,pos))
    for(const dim of ['width','height'])rect.setAttribute(dim,43*delta)
    el('[data-straight]').textContent=f+' + '+delta+'² = '+a
    el('[data-two]').textContent='2 × '+f+' = '+b
    box.querySelectorAll('.cost-line i').forEach((bar,i)=>bar.style.width=(i?b:a)*5+'%')
    el('.verdict').textContent=a===b?'兩者同價 · Equal cost':a<b?'直線較省 · Straight saves '+(b-a):'折線較省 · Split saves '+(a-b)
  }
  mid.onpointerdown=e=>mid.setPointerCapture(e.pointerId)
  mid.onpointermove=e=>{
    if(!mid.hasPointerCapture(e.pointerId))return
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(plot.getScreenCTM().inverse())
    value.value=Math.round((264-p.y)/43)
    redraw()
  }
  value.oninput=fee.oninput=redraw
  el('[data-tie]').onclick=()=>{fee.value=(+value.value-2)**2;redraw()}
  el('[data-start]').onclick=()=>{fee.value=3;value.value=4;redraw()}
  redraw()
}
