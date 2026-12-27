// Only shared-course IDs belong here. An advanced lesson with the same
// printed number has a different route and never replaces a foundation.
import {url} from './course.mjs'
import {byUnit,unitPath,available} from './foundation.mjs'
import {reviewLinks} from '../data/core-review.mjs'

export const pathways=[
 ['f1','1.1 1.2 1.3',
  ['讀題與假設','Reading a brief and testing assumptions'],
  ['找出誰要決定甚麼，列出選項和限制，再找一個能推翻假設的例子。','Name the decision maker, options and constraints. Look for a case that breaks an assumption.'],
  ['問題表與一條修訂過的假設。','A problem statement table and one revised assumption.']],
 ['f2','2.1 5.1 2.2 2.3',
  ['單位、尺度與程式','Units, scale and code'],
  ['估計量級，核對單位。手算一行，再把同一規則寫成條件、迴圈和函式。','Estimate the scale and check units. Calculate one row by hand, then use conditions, loops and functions.'],
  ['小程式、手算結果及改動輸入前的預測。','A short program, a hand check and a prediction for a changed input.']],
 ['f3','3.1 3.2 3.3',
  ['資料與基準','Data and baselines'],
  ['追查資料來源、缺值和分母。用相同資料跟一個簡單的做法比較。','Trace the sources, missing values and denominators. Compare with a simple rule on the same data.'],
  ['一張標明來源、單位和誤差的比較圖。','A comparison plot with sources, units and errors.']],
 ['f4','5.2 7.5 4.4 7.1',
  ['共用數學工具','Shared mathematics'],
  ['先按需要補底，依次學離散數學、微積分、線性代數和概率統計。以下四課可作重溫。','Check prerequisites as needed. Study discrete maths, calculus, linear algebra and statistics with probability. Use the four original lessons below for review.'],
  ['變化率和累積量的單位、一組方程的代回結果及一個期望值。','Units of a rate and its integral, a substitution check for a linear system and an expected value.']],
 ['m1','6.1 6.2 6.3 6.4 8.1 8.2 8.3',
  ['數據擬合與預測','Fitting and prediction'],
  ['分清預測數值與分類。先定基準、留出方法和誤差準則，再檢查抽樣偏差與殘差。','Distinguish prediction from classification. Choose the baseline, holdout and error metric before checking sampling bias and residuals.'],
  ['留出資料上的兩組誤差及一項外推或誤判風險。','Two sets of holdout errors and a risk of extrapolation or misclassification.']],
 ['m2','9.1 9.2 9.3 9.5 5.3 5.4 5.5',
  ['最優化與資源分配','Optimisation and resource allocation'],
  ['由不等式畫可行域，再做整數排程。連續決策另查邊界、偏導與數值搜尋。','Draw a feasible region from inequalities and build an integer schedule. For continuous decisions, check boundaries, partial derivatives and numerical search.'],
  ['各方案的限制檢查、目標值及改動資源上限後的選擇。','Feasibility checks, objective values and a new decision after changing a resource limit.']],
 ['m3','7.2 7.3 7.4',
  ['概率與模擬','Probability and simulation'],
  ['重用 7.1 的期望值，手算一次事件過程，再安排抽樣和重複試驗。','Reuse expectation from 7.1. Trace one sequence of events by hand before sampling and repeating trials.'],
  ['輸入、隨機設定、試驗次數及平均與極端結果的比較。','Inputs, random settings, trial count and a comparison of average and extreme outcomes.']],
 ['m4','4.1 4.2 4.3',
  ['離散變化與轉移','Discrete change and transitions'],
  ['重用 4.4 的矩陣，先算一個時段的收支，再更新狀態向量，研究長期變化。','Reuse matrices from 4.4. Balance flows over one period, then update a state vector and explore long-term behaviour.'],
  ['兩步手算、方向與總量檢查，以及對長期趨勢的解釋。','Two hand calculations, checks of direction and total, and an explanation of the long-term trend.']],
 ['m5','10.1 10.2 10.3 10.4 10.5',
  ['連續變化與微分方程','Continuous change and differential equations'],
  ['由差分推到變化率。用 5.2 和 7.5 的斜率與累積量檢查初值、平衡和數值近似。','Move from differences to rates. Use slopes and accumulation from 5.2 and 7.5 to check initial values, equilibria and approximations.'],
  ['標有初值和單位的走勢圖，以及同一時刻兩種步長的結果。','A plot with starting value and units, plus results at the same time for two step sizes.']],
 ['m6','8.4 11.1 11.2 11.3',
  ['綜合評價與決策','Evaluation and decision making'],
  ['統一指標方向和尺度，說明權重代表誰的偏好，考慮風險如何影響決定。','Align scales and directions. State whose preferences the weights express and how risk affects the choice.'],
  ['方案排序、依據及調整權重後改選的條件。','A ranking, its rationale and the weights that would reverse the choice.']],
 ['e1','9.4',
  ['圖論與網絡','Graphs and networks'],
  ['從資源分配延伸到節點和邊，分清路線成本與容量。','Extend resource allocation to nodes and edges. Distinguish route costs from capacity.'],
  ['路線比較、連通性及容量檢查。','A route comparison with connectivity and capacity checks.']],
 ['e2','11.4 11.5',
  ['博弈論','Game theory'],
  ['從一人的決策擴展至多人互動，列出參與者、策略、得益和規則。','Extend one decision to strategic interaction. List players, choices, payoffs and rules.'],
  ['個人和集體結果的比較，以及規則改動帶來的影響。','A comparison of individual and collective outcomes and the effect of changing a rule.']],
 ['report','12.1 12.2 12.3 13.1 13.2 13.3',
  ['跨模型短報告','Comparing models in a short report'],
  ['用兩種方法回答同一問題，統一輸入與衡量標準，交換重算並修訂。','Answer one question with two methods. Match inputs and metrics, exchange calculations and revise.'],
  ['英文短報告，附比較圖表、限制、修訂依據與重算記錄。','A short report in English with a comparison, limitations, revision reasons and a rerun log.']],
 ['team','14.1 14.2 14.3 15.1 15.2 15.3',
  ['分工與正式賽題演練','Teamwork and contest rehearsal'],
  ['用 14.3 雨水及 15.1 天象館兩個課堂例子練習交接。限時演練另用正式歷屆真題。','Practise handoffs with the rainwater and planetarium classroom examples in 14.3 and 15.1. Use a past contest paper for the timed rehearsal.'],
  ['三人各自讀題再合併方案，交英文論文、原題指定附件和重算記錄。','Three independent readings, one agreed approach, a full paper in English, required attachments and a rerun log.']]
].map(([key,ids,title,goal,output])=>({
 key,ids:ids.split(' '),title,goal,output,
 optional:key.startsWith('e'),paper:key.startsWith('f')?null:url('core/papers/#'+key)
}))

const assigned=new Map(pathways.flatMap(p=>p.ids.map(id=>[id,p])))
if(assigned.size!==available.length||pathways.flatMap(p=>p.ids).length!==assigned.size||
   available.some(({id})=>!assigned.has(id)))throw Error('Each foundation lesson needs one position on the course map.')
const main=pathways.filter(p=>!p.optional)
const electives={e1:'9.5',e2:'11.3'}
export const courseLesson=(id,mode='study')=>unitPath(id)+'?track=course&mode='+mode
const unit=id=>({href:courseLesson(id),title:byUnit[id].title.map(t=>id+' · '+t)})
const directory=key=>({href:url('core/#'+key),title:['課程目錄','Course map']})
function practice(p){
 const title=p.key==='team'?['三人限時演練','Timed team rehearsal']:
  p.key==='report'?['跨模型真題短報告','Past paper for the short report']:['真題練習','Past paper practice']
 return {title,href:p.paper}
}
export function afterPaper(key){
 if(electives[key])return unit(electives[key])
 const i=main.findIndex(p=>p.key===key)
 if(i<0)throw Error('Unknown pathway '+key)
 return main[i+1]?unit(main[i+1].ids[0]):directory(key)
}

// A few existing chapter reviews point forwards in the new route.
const reviewOrder={'7.5':['5.2','2.1'],'4.4':['1.2'],'4.3':['4.4','4.1'],'9.2':['4.4','9.1'],'9.4':['9.1','9.3'],'10.1':['5.2','7.5','4.1']}
export function pathwayFor(id){
 const p=assigned.get(id)
 if(!p)throw Error('Unknown foundation lesson '+id)
 const index=p.ids.indexOf(id)
 const before=main[main.indexOf(p)-1]
 const previous=index?unit(p.ids[index-1]):p.optional?unit(electives[p.key]):
  !before?directory(p.key):before.paper?practice(before):unit(before.ids.at(-1))
 const next=id==='3.3'?{href:url('core/maths/'),title:['數學先修','Mathematics for modeling']}:
  p.ids[index+1]?unit(p.ids[index+1]):p.paper?practice(p):afterPaper(p.key)
 const links=reviewOrder[id]?.map(unit=>reviewLinks[id].find(r=>r.unit===unit)||
  {unit,href:unitPath(unit)+'#concept-1',title:byUnit[unit].concepts[0].name})||reviewLinks[id]
 const branches=[]
 if(id==='9.3'||id==='9.5')branches.push(['選修 9.4 · 圖論與網絡','Optional 9.4 · Graphs and networks',courseLesson('9.4')])
 if(id==='11.3')branches.push(['選修 11.4 · 博弈論','Optional 11.4 · Game theory',courseLesson('11.4')])
 if(p.optional){
  const back=electives[p.key]
  branches.push(['返回主線 '+back,'Back to the main course · '+back,courseLesson(back)])
 }
 return {...p,index,next:next.href,nextTitle:next.title,previous:previous.href,previousTitle:previous.title,
  review:links.map(r=>r.unit),reviewLinks:links,branches}
}
