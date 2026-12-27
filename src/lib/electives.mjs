import ode from '../data/electives/ode.mjs'
import ds from '../data/electives/ds.mjs'
import nm from '../data/electives/nm.mjs'
import pde from '../data/electives/pde.mjs'
import {readingList} from '../data/electives/readings.mjs'

export const stages = [
  ['補足先備','Bridge'],['建立模型','Build a model'],
  ['推導與核對','Derive and verify'],['獨立探究','Investigate']
]
export const modes = [['建模','Model'],['推導','Derive'],['實驗','Experiment']]
export const lessonID = (key,c,s=1) => key+'-'+String(c).padStart(2,'0')+'-'+s
export const tracks = [
  {
    key:'ode', slug:'differential-equations', title:['常微分方程建模','Differential Equations'], color:3,
    question:['清水流入水缸，要多久才洗得乾淨？','How long will it take to flush a tank?'],
    scope:['由收支、冷卻與振動建立方程，用觀測分辨不同機制。','Build balances and oscillators, then use measurements to distinguish competing mechanisms.'],
    chapters:ode, core:['10.1','10.3','10.5'], first:2,
    goals:[
      ['畫出流入與流出，用單位和收支建立方程。','Draw the flows. Build an equation from a balance and check the units.'],
      ['以解析特例或另一算法核對預測，交出殘差圖。','Check predictions against a special solution or a second method. Plot the residuals.'],
      ['列出假設和關鍵推導，附可重跑程式，設計能推翻原判斷的測試。','State assumptions and key steps. Supply runnable code and a test that could overturn your conclusion.']
    ],
    paths:[['水缸與量測','Tanks & sensors',[1,2,4,6,9,10,12]],['避震與振動','Vibration & damping',[1,5,'4.2',7,8,11]],['增長有上限嗎？','Limits to growth',[1,3]]],
    needs:[[],[0],[1],[1],[2],[1],[2,4],[5,'4.2'],[5],[4],[6,9],[5,8],[2,10,11]]
  },
  {
    key:'ds', slug:'dynamical-systems', title:['動力系統','Dynamical Systems'], color:7,
    question:['受到擾動之後，系統會回到原來的狀態嗎？','Will the system recover after a disturbance?'],
    scope:['由遞推走到相平面、穩定性、分岔、混沌與神經元簇發。','Explore recurrences, phase portraits, stability, bifurcations, chaos and bursting.'],
    chapters:ds, core:['4.1','4.4','10.5'], first:1,
    goals:[
      ['在同一坐標畫出不同初值的走勢，說明差異。','Plot several initial states on the same axes and explain their effects.'],
      ['分類一個平衡點，指出判據的條件與一個反例。','Classify an equilibrium. Give the conditions for your test and a counterexample.'],
      ['交出可重跑的參數掃描、解析判據和替代解釋。單一軌跡不足以證明全局穩定或混沌。','Supply a reproducible parameter sweep, an analytical test and a competing explanation. One trajectory cannot prove global stability or chaos.']
    ],
    paths:[['離散與倍週期','Maps & period doubling',[1,2,4,'10.1','10.2',11]],['連續系統與簇發','Flows & bursting',[0,3,4,5,6,7,8,9,12]],['辨認分岔','Identifying bifurcations',[0,3,4,5,6,8,10]]],
    needs:[[],[0],[1],[0],[1,3],[3],[4,5],[5,6],[3,6],[6,7],[2,6,8],[2,10],[5,7,8]]
  },
  {
    key:'nm', slug:'numerical-methods', title:['數值方法與誤差分析','Numerical Methods'], color:10,
    question:['計算多一位小數，會改變最後的決定嗎？','Could one more digit change the decision?'],
    scope:['由讀數和插值進入數值線性代數、誤差界、收斂與剛性。','Start with data and interpolation, then investigate linear solvers, error bounds, convergence and stiffness.'],
    chapters:nm, core:['6.3','10.4'], first:2,
    goals:[
      ['根據讀數和決策要求提出可解釋的容差。','Justify a tolerance using measurement precision and the intended decision.'],
      ['交出參考解、誤差圖及相同輸入和精度要求下的計算成本表。','Give a reference solution, error plot and cost table at matching inputs and accuracy targets.'],
      ['由定理假設預測一個失效區域，另用獨立算例核對，列出精度、環境與重跑方法。','Predict one failure region from the theorem assumptions and check an independent case. Report precision, environment and rerun instructions.']
    ],
    paths:[['資料與矩陣','Data & matrices',[0,1,2,5,6,9,10]],['動態模擬','Time stepping',[0,1,2,3,4,5,7,8,11,12]]],
    needs:[[],[0],[0],[0,1],[1,2],[1],[2,5],[0],[3,7],[5],[5,6],[1,7,8],[5,8,11]]
  },
  {
    key:'pde', slug:'spatial-modeling', title:['空間建模與偏微分方程','Spatial Modeling & PDEs'], color:12,
    question:['平均濃度達標，最遠的一格也達標嗎？','Does the far end meet the limit when the average does?'],
    scope:['由分格守恆到傳熱、波動、有限元素、有限體積與圖樣形成。','Study cell balances, heat, waves, finite elements, finite volumes and spatial patterns.'],
    chapters:pde, core:['10.4','10.5'], first:1,
    goals:[
      ['畫出各格收支，檢查內部交換在總量中抵消。','Draw a cell balance and check cancellation of internal transfers.'],
      ['列出方程、初始及邊界條件，用基準解作誤差圖。','State the equation, initial data and boundary conditions. Plot error against a reference.'],
      ['分開檢查時間、空間、求解器與邊界假設，附可重跑設定。大型網格可另在本機測試。','Vary time step, mesh, solver and boundary assumptions separately. Include settings for replication. Larger grids may run locally.']
    ],
    paths:[['擴散與圖樣','Diffusion & patterns',[1,2,3,4,5,8,9,12]],['水流與運輸','Flow & transport',[1,2,3,4,6,8,11]],['波動與網格','Waves & meshes',[1,2,3,4,5,7,8,10]]],
    needs:[[],[0],[1],[1,2],[1,2,3],[4],[3,4],[4,5],[4],[3,4,5],[8],[1,6,8],[5,8,9]]
  }
]
export const trackByKey = Object.fromEntries(tracks.map(t=>[t.key,t]))
export const optimization = {
  key:'opt', title:['最優化','Optimization'],color:0,route:'courses/optimization/',
  question:['成本和時間都有限，哪一個方案最合適？','Which choice meets the limits on cost and time?'],
  scope:['自主先修、Rao 第四版 14 章及附錄。','Self-paced prerequisites, 14 chapters of Rao and the appendices.']
}
export const allTracks=[optimization,...tracks]
export const connections = {
 '4.1':['ds-01-1'],'4.2':['ds-02-1'],'4.3':['ds-03-1'],'4.4':['ds-04-1'],
 '5.3':['5.1'],'5.4':['6.1'],'5.5':['7.1'],'6.3':['nm-02-1'],
 '9.1':['0.1'],'9.2':['3.9','1.1'],'9.3':['10.1'],'9.5':['4.3'],
 '10.1':['ode-00-1'],'10.2':['ds-03-1'],'10.3':['ode-02-1','nm-03-1'],
 '10.4':['nm-07-1','pde-03-1'],'10.5':['ode-06-1','ds-05-1','pde-01-1']
}
const cross = {
 'ode-2':['nm-03-1','pde-01-1'], 'ode-6':['ds-04-1','pde-01-1'], 'ode-10':['nm-06-1'], 'ode-12':['12.3'],
 'ds-4':['ode-06-1'], 'ds-5':['nm-07-1'], 'ds-8':['nm-03-1'], 'ds-10':['pde-12-1'], 'ds-12':['nm-12-1'],
 'nm-2':['ode-01-1'], 'nm-7':['ode-02-1'], 'nm-9':['pde-08-1'], 'nm-11':['pde-09-1'], 'nm-12':['ode-06-1'],
 'pde-1':['ode-06-1'], 'pde-8':['nm-09-1'], 'pde-9':['nm-11-1'], 'pde-11':['12.3'], 'pde-12':['ds-06-1']
}
export function chapterStart(key,value) {
  const [chapter,section]=String(value).split('.')
  return lessonID(key,chapter,section??1)
}
export const electiveLessons=tracks.flatMap(track=>{
  track.route='courses/'+track.slug+'/'
  return track.chapters.flatMap((ch,n)=>{
    ch.stage=n===0?0:n<4?1:n<9?2:3
    ch.refs=readingList(track.key,n)
    return ch.lessons.map((lesson,i)=>{
      const id=lessonID(track.key,n,i+1)
      return {...lesson,id,code:ch.code,chapter:n,slot:i,group:track.key,elective:true,
        label:track.title,route:track.route+id+'/',sub:[],related:cross[track.key+'-'+n]??[]}
    })
  })
})
