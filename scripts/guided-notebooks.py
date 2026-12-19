"""Build portable bilingual labs, preserving a separate execution record."""
from pathlib import Path
import sys, os, base64, hashlib, json, subprocess, argparse, textwrap
ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT.parent/'modeling-class-ops'/'foundation'/'notebooks'
PUBLIC = ROOT/'public'/'foundation'
DATA = ROOT/'src'/'data'
RECIPES = ROOT/'scripts'/'notebooks'
SKILLS = Path(os.environ.get('CODEX_HOME',Path.home()/'.codex'))/'skills'
WORK.mkdir(exist_ok=True,parents=True)
for k in ('IPYTHONDIR','MPLCONFIGDIR','JUPYTER_RUNTIME_DIR','JUPYTER_CONFIG_DIR'):
    os.environ.setdefault(k,str(WORK/k.lower()))
    Path(os.environ[k]).mkdir(exist_ok=True,parents=True)
os.environ.setdefault('PYDEVD_DISABLE_FILE_VALIDATION','1')
import nbformat as nb
from nbclient import NotebookClient
import asyncio
sys.path.insert(0,str(SKILLS/'academic-plotting'/'scripts'))
import publication_style as style

def read(f):return json.loads(f.read_text(encoding='utf-8-sig'))
def sha(data):return hashlib.sha256(data).hexdigest()
colors=read(DATA/'colors.json')
refs=read(DATA/'foundation-map.json')['refs']
template=WORK/'tutorial.ipynb'
if not template.exists():
    subprocess.run([sys.executable,str(SKILLS/'jupyter-notebook'/'scripts'/'new_notebook.py'),
                    '--kind','tutorial','--title','數學建模 / Mathematical modeling','--out',str(template)],check=True)
def draw(ch,body):
    name,swatches=colors[ch-1][1:3]
    ids=[next(k for k,v in style.PALETTES.items() if v['label_zh']==s) for s in name.split(' × ')]
    a,_,b,_,p=['#'+x for x in swatches.split()]
    strokes=[style._stroke_color(c) for c in [a,b]]
    spec=[{**style.series_style(i,palette=ids[0]),'color':strokes[i]} for i in range(2)]
    dims=tuple(round(v,3) for v in style.figure_size('sci',2,height_mm=86))
    setup=f'''# 章色與線型 / Chapter palette and line styles
import matplotlib.pyplot as plt
ink, accent = {strokes!r}
styles = {spec!r}
def series(i):
    return styles[i].copy()
'''
    plot=f'''# 只在這張圖套用格式 / Keep the style local to this figure
with plt.rc_context({{"font.size": 10, "axes.spines.top": False, "axes.spines.right": False,
                     "lines.linewidth": 1.8, "axes.edgecolor": "#45545C", "figure.dpi": 125}}):
    fig, ax = plt.subplots(figsize={dims!r}, layout="constrained")
    ax.set_axisbelow(True)
    ax.grid(axis="y", alpha=0.22)
{textwrap.indent(body,'    ')}
    plt.show()
    plt.close(fig)'''
    return ids,a,p,setup,plot

def create(l,e):
    uid=l['id']
    ids,main,paper,setup,plot=draw(int(uid.split('.')[0]),e['plot'])
    skeleton=read(template)
    for i,cell in enumerate(skeleton['cells']):
        cell.setdefault('id','template-'+str(i))
    doc=nb.from_dict(skeleton)
    doc.cells=[]
    doc.metadata.language_info={'name':'python'}
    doc.metadata['modeling']={'unit':uid,'palettes':ids,'swatches':colors[int(uid.split('.')[0])-1][2].split(),'kind':'tutorial'}
    def md(key,s):
        doc.cells.append(nb.v4.new_markdown_cell(s.strip(),id=key))
    def pair(q):
        assert len(q)==2 and all(isinstance(s,str) and s.strip() for s in q),q
        return '\n\n'.join(q)
    def code(key,s):
        compile(s,key,'exec')
        doc.cells.append(nb.v4.new_code_cell(s.strip(),id=key))
    def part(key,n,z,en,q):
        md(key,f'## {n}　{z} · {en}\n\n'+pair(q))
    md('title',f'''<div style="border-left:6px solid {main};background:{paper};color:#24343d;padding:10px 16px"><strong>數學建模　/　MATHEMATICAL MODELING　 ·　{uid}</strong></div>

# {l["title"][0]}
### {l["title"][1]}

**學習目標 · Learning goals**

{pair(["、".join(c['name'][0] for c in l['concepts'])," · ".join(c['name'][1] for c in l['concepts'])])}

**高中建模實驗 · Secondary modeling lab**

跟第 {uid} 講一起使用。先備知識見同課講義「符號與定義」。課堂示例數值供練習使用。先預測，再重現算例、改一個條件、核對圖表，最後寫出決定。

Use with Lecture {uid}. Review its notation and definitions first. The numbers are teaching examples. Predict, reproduce the example, change one condition, check the plot and write a decision.''')
    md('start','''**Python 3 + Matplotlib · Jupyter / Colab**

按 Shift + Enter 由上而下執行。先用原值完整跑一次。每次改參數後，由該格起向下重跑。若見到 NameError，重新啟動核心並全部執行。繪圖需要 Matplotlib，無須下載資料檔。

Press Shift + Enter from the top. Start with the defaults. After changing a parameter, rerun that cell and all cells below. For a NameError, restart the kernel and run all cells. Plotting requires Matplotlib. No data files are needed.''')
    part('prediction',1,'先作預測','Predict',e['predict'])
    code('prediction-log','# 在引號內記下預測 / Write a prediction inside the quotes\nprediction = ""')
    if 'provenance' in e:
        md('provenance','**資料範圍及來源 · Data scope and provenance**\n\n'+pair(e['provenance']))
    ref=l['lab']
    if '"xy"' in l['code'] or "'xy'" in l['code']:
        note=['網頁會把每行 `xy` 後的兩個數畫成點。這一格只列出座標，例如 `xy 1 4` 表示橫座標 1、縱座標 4。先在紙上標出幾點。第 4 節會另畫實驗圖，請留意兩軸代表的量有沒有改變。',
              'The course website plots the two numbers after each `xy`. This cell lists coordinates only. For example, `xy 1 4` means 1 on the horizontal axis and 4 on the vertical axis. Sketch a few points by hand. Section 4 draws a separate experiment. Check whether the axes still represent the same quantities.']
        ref=[a+'\n\n'+b for a,b in zip(ref,note)]
    part('reference',2,'重現講義算例','Reproduce the example',ref)
    code('reference-code',l['code'])
    md('reference-reading',pair(e['baseline']))
    part('parameters',3,'只改一個條件','Change one condition',e['change'])
    code('inputs',e['control'])
    k={'1.1':2,'1.3':2,'2.1':2,'2.3':1,'3.1':3,'3.2':2,'3.3':1,
       '4.1':1,'4.2':1,'4.3':2,'5.1':1,'5.2':1,'5.3':2,'5.4':1,'5.5':1,
       '6.1':2,'6.2':1,'6.3':1,'7.1':1,'7.2':2,'7.3':1,'7.5':3}.get(uid,0)
    k=e.get('theoryIndex',k)
    rule=[l['theory'][k]]
    if 'bridge' in e:
        rule.append(e['bridge'])
    rule.append(['先用紙筆算一次。assert 檢查一個要求，失敗會停在該行。保留檢查，先核對輸入及假設。','Calculate one step by hand. An assert statement stops at a failed check. Keep it and check your inputs and assumptions.'])
    md('rule','\n\n'.join(map(pair,rule)))
    code('calculation',e['compute'])
    md('pitfall','**常見錯誤 · Common pitfall**\n\n'+pair(e['pitfall']))
    md('visual','## 4　圖像與證據 · Visual evidence\n\n先執行繪圖設定。下方圖表會用上面計算的數值。\n\nRun the plotting setup first. The chart uses the values computed above.')
    code('chart-style',setup)
    code('chart',plot)
    md('interpretation','**預設輸入的解讀 · Interpreting the defaults**\n\n'+pair(e['interpret']))
    part('transfer',5,'再試一次','Investigate',e['challenge'])
    md('record','''下格留給你。用一行算式或一個檢查，記錄改動的影響。在引號內寫出有單位的數值，以及哪項假設會改變建議。

Use the cell below for a calculation or check of your own. Inside the quotes, record a result with units and an assumption that could change your decision.''')
    code('student-work','# 寫下你的比較 / Record your comparison\nchanged_input = ""\nevidence = ""\nlimitation = ""\nconclusion = ""')
    md('self-check','**自我檢查 · Self-check**\n\n'+pair(l['check']))
    p=l['concepts'][0]['now']
    md('exercise',f'## 6　獨立練習 · Independent practice　{uid}-1-now\n\n'+pair(p['prompt']))
    code('exercise-work','# 另起變數並標示單位 / Use new variables and state the units\n# 在此完成練習 / Work here')
    sources=' · '.join(r['book']+' §'+r['section'] for r in refs if r['unit']==uid)
    md('reading',f'**延伸閱讀 · Further reading**\n\nLecture Notes {uid} · {sources or "課程自編 / Course investigation"}\n\nG — Giordano, Fox & Horton, *A First Course in Mathematical Modeling* (5e)  \nJ — 姜啟源、謝金星、葉俊，《數學模型》第五版')
    nb.validate(doc)
    return doc

def run(uid,doc):
    d=WORK/uid
    d.mkdir(exist_ok=True)
    raw=nb.writes(doc).encode('utf8')+b'\n'
    local=d/('guided-'+uid+'.ipynb')
    local.write_bytes(raw)
    test=nb.read(local,as_version=4)
    client=NotebookClient(test,timeout=70,kernel_name='python3',resources={'metadata':{'path':str(d.resolve())}})
    # pyzmq needs add_reader on Windows. Close each event loop with its kernel.
    if sys.platform=='win32':
        with asyncio.Runner(loop_factory=asyncio.SelectorEventLoop) as runner:
            runner.run(client.async_execute())
    else:
        client.execute()
    nb.validate(test)
    outs=[o for c in test.cells if c.cell_type=='code' for o in c.outputs]
    for o in outs:
        if o.output_type=='error' or o.get('name')=='stderr':raise ValueError(str(o)[:600])
    png=[o.data['image/png'] for o in outs if 'image/png' in o.get('data',{})]
    assert len(png)==1,uid
    (d/'chart.png').write_bytes(base64.b64decode(png[0]))
    nb.write(test,d/'checked.ipynb')
    target=PUBLIC/uid
    target.mkdir(exist_ok=True,parents=True)
    (target/local.name).write_bytes(raw)
    info=dict(unit=uid,sha256=sha(raw),cells=len(doc.cells),executed=sum(c.cell_type=='code' and c.execution_count is not None for c in test.cells))
    assert info['executed']==sum(c.cell_type=='code' for c in doc.cells)
    (target/'notebook.json').write_text(json.dumps(info,indent=2)+'\n',encoding='utf8')
    print(uid,info['cells'],'cells,',info['executed'],'executed. Figure verified.',flush=True)

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('units',nargs='*')
    args=ap.parse_args()
    lessons={l['id']:l for f in sorted((DATA/'foundation').glob('??.json')) for l in read(f)}
    for uid in args.units or lessons:
        exp=read(RECIPES/(uid.split('.')[0].zfill(2)+'.json'))[uid]
        run(uid,create(lessons[uid],exp))
