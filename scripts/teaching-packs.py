"""Prepare student-facing XeLaTeX teaching packs. Input is restricted to public lesson fields."""
import argparse, concurrent.futures, hashlib, io, json, os, re, shutil, subprocess, sys, zipfile
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'src' / 'data'
EXPORT = ROOT / 'public' / 'foundation'
WORK = ROOT.parent / 'modeling-class-ops' / 'foundation' / 'typeset'
MAP = json.loads((SOURCE/'foundation-map.json').read_text(encoding='utf-8-sig'))
COLORS = json.loads((SOURCE/'colors.json').read_text(encoding='utf-8-sig'))
URL = 'https://skckenneth.github.io/modeling-class/core/unit/'
TEX = Path(__file__).with_name('typeset')
COVERS = json.loads((TEX/'covers.json').read_text(encoding='utf8'))
PREDICTIONS = json.loads((TEX/'predictions.json').read_text(encoding='utf8'))
groups = dict(now=('即時練習','Try it'),later=('延後變式','Revisit'),repair=('補底練習','Extra support'),stretch=('挑戰','Stretch'))
def escape(s):
    s=s.replace('’',"'").replace('“','"').replace('”','"').translate({0x2460+i:f'({i+1})' for i in range(20)})
    replacements={'%':r'\%', '&':r'\&', '#':r'\#','_':r'\_', '{':r'\{','}':r'\}', '\\':r'\textbackslash{}','~':r'\textasciitilde{}','^':r'\textasciicircum{}','×':r'\(\times\)','÷':r'\(\div\)','−':r'\(-\)','→':r'\(\to\)','≤':r'\(\le\)','≥':r'\(\ge\)','≈':r'\(\approx\)','∞':r'\(\infty\)','²':r'\textsuperscript{2}','³':r'\textsuperscript{3}','₀':r'\textsubscript{0}','₁':r'\textsubscript{1}','₂':r'\textsubscript{2}','π':r'\(\pi\)','✓':r'\(\checkmark\)'}
    return ''.join(chunk.replace('≤',r'\le ').replace('≥',r'\ge ') if i%2
                   else ''.join(replacements.get(c,c) for c in chunk)
                   for i,chunk in enumerate(re.split(r'(\$[^$]+\$)',s)))
def cmd(name,*parts):
    return '\\'+name+''.join('{'+str(p)+'}' for p in parts)+'\n'
def pair(v):
    def prose(t):
        # Allow long coordinate lists to break between complete pairs.
        text=escape(t)
        # Keep two literal hyphens in command line switches, even in a font with TeX ligatures.
        text=re.sub(r'--(pack|csv)\b',lambda m:r'\texttt{-{}-'+m[1]+'}',text)
        return re.sub(r'(?<=\),)(?=\()',lambda m:r'\allowbreak{}',text) if '),(' in t and len(t)>32 else text
    return cmd('Pair',*map(prose,v))
def code_line(j,s,single_line=False):
    pad=r'\phantom{'+'0'*(len(s)-len(s.lstrip()))+'}' if s.startswith(' ') else ''
    text=escape(s.lstrip())
    if single_line and len(s)>58:
        return cmd('CodeLine',j+1,r'\resizebox{\dimexpr\linewidth-9mm-2pt\relax}{!}{'+pad+text+'}')
    return cmd('CodeLine',j+1,pad+text)
def template(name,replacements):
    text=(TEX/(name+'.tex')).read_text(encoding='utf-8')
    for k,v in replacements.items():
        text=text.replace('@@'+k+'@@',v)
    assert '@@' not in text,name
    return text
def legible(hex_color,paper,ratio):
    """Keep each chapter's hue. Darken strokes and labels against its lightest fill."""
    def channels(s):return [int(s[k:k+2],16) for k in (0,2,4)]
    def luminance(rgb):
        def linear(c):
            x=c/255
            return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
        return sum(w*linear(c) for w,c in zip((.2126,.7152,.0722),rgb))
    bg=luminance(channels(paper))
    for percent in range(100,-1,-1):
        rgb=[round(x*percent/100) for x in channels(hex_color)]
        if (bg+.05)/(luminance(rgb)+.05)>=ratio:return ''.join('%02X'%c for c in rgb)
    raise ValueError('Invalid background '+paper)
def identity(l):
    i=int(l['id'].split('.')[0])-1
    main,sub,accent,light,paper=COLORS[i][2].split()
    return dict(UNIT=l['id'],CHAPTER=str(i+1),ZH=escape(l['title'][0]),EN=escape(l['title'][1]),MAIN=main,
                TEXTTONE=legible(main,paper,4.6),SECOND=legible(accent,'FFFFFF',4.5),
                LIGHT=paper,MUTED=sub,URL=URL+l['id']+'/',STAGE=str(MAP['chapters'][i]['stage']),COVER=COVERS[str(i+1)])
def split_pair(v):
    # Keep translations paired at legitimate sentence boundaries.
    if len(v[1])<=372 and len(v[0])<=166:
        return [v]
    fragments=[]
    for text in v:
        parts=re.split(r'(?<=[。？！])|(?<=[.!?])\s+',text.strip())
        fragments.append([x.strip() for x in parts if x.strip()])
    z,e=fragments
    if len(z)<2 or len(e)<2:return [v]
    cuts=[(max(len(''.join(z[:i]))/150,len(''.join(z[i:]))/150,len(' '.join(e[:j]))/340,len(' '.join(e[j:]))/340)+abs(i/len(z)-j/len(e)),i,j) for i in range(1,len(z)) for j in range(1,len(e))]
    _,i,j=min(cuts)
    return [[''.join(z[:i]),' '.join(e[:j])],[''.join(z[i:]),' '.join(e[j:])]]
def figure(l):
    f=TEX/'figures'/(l['id']+'.tex')
    if f.exists():return f.read_text(encoding='utf-8')
    return r'\begin{tikzpicture}[font=\sffamily,align=center]'+'\n'+''.join(
        r'\node[fill=Paper,text=Ink,text width=36mm,minimum height=18mm] at ('+str(k*4.35)+',0) {\\small '+escape(c['name'][0])+r'\\[-1pt]{\footnotesize '+escape(c['name'][1])+'}};\n' for k,c in enumerate(l['concepts']))+r'\end{tikzpicture}'
def typeset_prose(uid, source):
    # Typeset paired quotations, but keep code quotes and data cells literal.
    lines=source.splitlines(keepends=True)
    for i,text in enumerate(lines):
        if not text.startswith((r'\Topic',r'\Pair',r'\Hint',r'\Statement')) or 'CodeLine' in text:continue
        if uid in ('2.2','6.4'):
            text=re.sub(r'print\("(stock|x)", (stock|x)\)',r'\\mbox{\\texttt{print(\\char34{}\1\\char34{}, \2)}}',text)
            text=text.replace('"old"',r'\texttt{\char34{}old\char34{}}')
        if uid!='12.2':
            text=re.sub(r'"([^"]+)"|“([^”]+)”',lambda m:chr(96)*2+(m[1] or m[2])+"''",text)
        lines[i]=text
    return ''.join(lines)

def focus_equation(text):
    """Emphasise an existing relation. Keep isolated cases in their original context."""
    skip={"f''=0","a=-1/2","a=-1","k^3=p","2u=3v","u=s-y","a_s\\ge0","e^u=b","f_x=f_y=0"}
    options=[expr for expr in re.findall(r'\$([^$]+)\$',text.split('}{',1)[0])
             if 4<=len(expr)<78 and expr not in skip
             and any(op in expr for op in ('=',r'\le',r'\ge',r'\min',r'\max',r'\frac'))]
    return cmd('RuleOfThumb',max(options,key=len)) if options else ''

def slides(l):
    frames=[]
    def show(num,z,en,v,steps=None):
        role={'01':'PREDICT','02':'EXPLORE','03':'MODEL','04':'VERIFY','05':'WORKED SOLUTION',
              '06':'PRACTICE','PY':'PYTHON','+':'EXTENSION','✓':'REFLECT'}[num]
        shape={'01':'Ask','03':'Two','04':'Two'}.get(num,'Try')
        if z=='需要提示時才翻頁':role,shape='HINT','PauseHere'
        if z=='單元綜合題':role,shape='CHALLENGE','Two'
        parts=split_pair(v)
        for i,q in enumerate(parts):
            line=' ('+str(i+1)+'/'+str(len(parts))+')' if len(parts)>1 else ''
            body=pair(q)
            macro=cmd('Walk',*steps).strip() if steps else '\\'+shape
            lead=focus_equation(body) if num in ('03','04') else ''
            frames.append(cmd('Topic',role,escape(z),escape(en+line),lead+body.replace(r'\Pair',macro,1)))
    show('01','引入','Make a prediction',l['lead'])
    show('02','探索','Try it before calculating',l['explore'])
    frames.append(cmd('Topic','OBSERVE','一起觀察','Look closely',r'\centering\resizebox{0.993\linewidth}{!}{'+figure(l)+'}'))
    for k,p in enumerate(l['theory']):show('03','建立模型','Develop the model  /  '+str(k+1),p)
    for k,p in enumerate(l['proof']):show('04','簡單證明與檢驗','Justify the reasoning  /  '+str(k+1),p)
    for k,c in enumerate(l['concepts'],1):
        label=f"{l['id']}-{k}"
        example=PREDICTIONS[label]
        a,b=example['left']
        x,y=example['right']
        task=cmd('PredictTask',*map(escape,c['name']),*example['question'])
        task+=cmd('Steps',a,'?',x,'?').strip()
        frames.append(cmd('Topic','PREDICT',f'例題 {k}',f'Worked example {k}',task))
        if label=='13.2-1':
            show('05','例題 1　另繪新圖','Worked example 1 / Draw a new figure',c['example'],(a,b,x,y))
        else:
            show('05',f'例題 {k}　推演',f'Worked example {k}',c['example'],(a,b,x,y))
        show('06','即時練習',f'Try it  /  {label}-now',c['now']['prompt'])
        show('06','需要提示時才翻頁',f'Hint  /  {label}-now',c['now']['hint'])
    show('PY','先預測再執行','Predict, then run',l['lab'])
    lines=l['code'].splitlines()
    blocks=(len(lines)+9)//10
    size=(len(lines)+blocks-1)//blocks
    for pos in range(0,len(lines),size):
        body=''.join(code_line(j,s,single_line=(l['id']=='13.3')) for j,s in enumerate(lines[pos:pos+size],pos))
        frames.append(cmd('Topic','PYTHON','實驗室',f'Python  /  L{pos+1}–{min(pos+size,len(lines))}',cmd('Program',body)))
    for k,c in enumerate(l['concepts'],1):
        show('06','延後變式',f"Revisit  /  {l['id']}-{k}-later",c['later']['prompt'])
    show('06','單元綜合題',f"Unit challenge  /  {l['id']}-capstone",l['capstone']['prompt'])
    for p in l.get('extension',[]):show('+','延伸','Extension',p)
    show('✓','自我檢查','Check your reasoning',l['check'])
    return typeset_prose(l['id'],'\n'.join(frames))
def notes(l):
    # These notes have a separate, hand-authored mathematical development.
    # Shared examples and task IDs preserve the correspondence with the web reader.
    source=TEX/'lectures'/(l['id']+'.tex')
    front,development=source.read_text(encoding='utf-8').split('% DEVELOPMENT')
    detail=TEX/'seminars'/(l['id']+'.tex')
    walkthrough,trace=detail.read_text(encoding='utf-8').split('% LAB')
    for section in (walkthrough,trace):
        if r'\Cue{' not in section or section.count(r'\Pair{') < 2:
            raise ValueError(f'Missing worked analysis or program trace for {detail}')
    content=[]
    add=content.append
    # Reserve the first bilingual block with the heading when its opening
    # statement or derivation is too tall for the standard heading allowance.
    keep_with_first = {
        'Mathematical development': {'12.3', '15.1'},
        'Worked examples': {'8.3', '10.2', '10.3', '14.3'},
        'Analysis and verification': {'7.3'},
    }
    def head(z,e):
        if l['id'] in keep_with_first.get(e, ()):
            add('\\Needspace{68mm}\n')
        add(cmd('Topic',escape(z),escape(e)))
    head('問題與假設','Problem formulation')
    add(pair(l['lead']))
    add(r'\begin{center}\resizebox{.69\textwidth}{!}{'+figure(l)+r'}\end{center}'+'\n')
    add(cmd('Cue','觀察','An initial investigation'))
    add(pair(l['explore']))
    head('符號與定義','Notation and definitions')
    add(front)
    head('模型建立','Formulation of the model')
    for p in l['theory']:add(pair(p))
    head('數學推導','Mathematical development')
    add(development)
    add(cmd('Cue','回到原來的情境','Connection to the original problem'))
    for p in l['proof']:add(pair(p))
    if l.get('extension'):
        head('延伸討論','Further analysis')
        for p in l['extension']:add(pair(p))
    head('算例','Worked examples')
    for k,c in enumerate(l['concepts'],1):
        add(cmd('Statement','例','Example',*map(escape,c['name'])))
        add(pair(c['example']))
    head('算例詳析與檢驗','Analysis and verification')
    add(walkthrough)
    add('\\Needspace{90mm}\n')
    head('數值實驗與核對','Computational experiment')
    add(pair(l['lab']))
    add(r'\begin{Verbatim}[fontsize=\small,numbers=left,numbersep=7pt,frame=lines,breaklines=true,breakanywhere=true]'+'\n'+l['code'].rstrip()+'\n'+r'\end{Verbatim}'+'\n')
    add(trace)
    add(cmd('Cue','檢核準則','What the calculation must establish'))
    add(pair(l['check']))
    refs=[r for r in MAP['refs'] if r['unit']==l['id']]
    add(cmd('Cue','參考與延伸閱讀','References and further reading'))
    for b,name in [('G','Giordano, Fox and Horton, A First Course in Mathematical Modeling (5e)'),('J','姜啟源、謝金星、葉俊，《數學模型》第五版')]:
        items=[r['section'] for r in refs if r['book']==b]
        if items:add(cmd('Source',name,'§ '+', '.join(items)))
    if not refs:
        add(cmd('Source','Giordano, Fox and Horton, A First Course in Mathematical Modeling (5e)','§ 2.1'))
        add(cmd('Source','姜啟源、謝金星、葉俊，《數學模型》第五版','§ 1.6'))
    add('\\Needspace{73mm}\n')
    head('習題','Problem set')
    for typ in ['now','later','repair','stretch']:
        for k,c in enumerate(l['concepts'],1):
            add(r'\begin{samepage}'+'\n')
            add(cmd('Task',f"{l['id']}-{k}-{typ}",*groups[typ]))
            add(pair(c[typ]['prompt']))
            add(r'\end{samepage}'+'\n')
    add('\\Needspace{89mm}\n')
    add(cmd('Task',l['id']+'-capstone','單元綜合題','Unit challenge'))
    add(pair(l['capstone']['prompt']))
    add('\\Working\n')
    # Keep the short final hints together when they would otherwise be split.
    add('\\clearpage\n' if l['id'] in {'4.1','4.3','4.4','11.1','11.4','14.3','15.1','15.3'} else '\\Needspace{62mm}\n')
    head('習題提示','Hints')
    for typ in ['now','later','repair','stretch']:
        for k,c in enumerate(l['concepts'],1):
            add(cmd('Hint',l['id']+'-'+str(k)+'-'+typ,*map(escape,c[typ]['hint'])))
    add(cmd('Hint',l['id']+'-capstone',*map(escape,l['capstone']['hint'])))
    return typeset_prose(l['id'],''.join(content))

def compile_one(l,args):
    uid=l['id']
    base=WORK/uid
    base.mkdir(parents=True,exist_ok=True)
    target=EXPORT/uid
    parts=identity(l)
    parts['SHARED']=template('common',parts)
    compiled={}
    for label,func in [('beamer',slides),('lecture-notes',notes)]:
        stem=label+'-'+uid
        tex=base/(stem+'.tex')
        text=template(label,{**parts,'BODY':func(l)})
        tex.write_text(text,encoding='utf-8')
        if args.tex_only:continue
        log=base/(stem+'.log')
        pdf=base/(stem+'.pdf')
        cmdline=['xelatex','-no-shell-escape','-interaction=nonstopmode','-halt-on-error','-file-line-error',tex.name]
        if args.wrapper:
            cmdline=[sys.executable,str(Path(args.wrapper).resolve()),str(tex),'--engine','xelatex','--compiler','texlive']
        env={**os.environ,'PYTHONIOENCODING':'utf8','SOURCE_DATE_EPOCH':'1767225600','FORCE_SOURCE_DATE':'1'}
        # The second pass positions the title artwork relative to the page.
        for _ in range(2 if label=='beamer' and not args.wrapper else 1):
            run=subprocess.run(cmdline,cwd=base,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,env=env,timeout=280)
            if run.returncode:break
        (base/(stem+'.console')).write_bytes(run.stdout)
        if run.returncode or not pdf.exists():
            raise RuntimeError(stem+' '+run.stdout.decode('utf-8','replace')[-1300:])
        issues=[s for s in log.read_text(encoding='utf-8',errors='replace').splitlines() if 'Missing character:' in s or 'Overfull ' in s or 'LaTeX Error' in s]
        if issues and not args.review: raise ValueError(stem+' '+str(issues[:8]))
        dump=subprocess.check_output(['pdftotext','-enc','UTF-8',str(pdf),'-'],stderr=subprocess.DEVNULL).decode('utf8')
        pages=dump.rstrip().split('\f')
        assert len(pages)>=5 and all(x.strip() for x in pages),stem
        for t in ['now','later']+(['repair','stretch'] if label=='lecture-notes' else []):
            for i in range(1,len(l['concepts'])+1):
                token=f'{uid}-{i}-{t}'
                assert token in re.sub(r'\s+','',dump),token
        assert uid+'-capstone' in re.sub(r'\s+','',dump),stem
        print(stem,len(pages),'pages',len(issues),'warnings',issues[:2],flush=True)
        compiled[label]=(tex,pdf,len(pages))
    if args.tex_only or args.review:return
    target.mkdir(parents=True,exist_ok=True)
    archive=target/('latex-'+uid+'.zip')
    with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED) as z:
        for label,(tex,pdf,count) in compiled.items():
            z.write(tex,tex.name)
            shutil.copyfile(pdf,target/pdf.name)
        z.writestr('README.txt','使用 XeLaTeX 分別編譯兩份 .tex，每份執行兩次以更新頁碼及封面。建議使用 Microsoft JhengHei 或 Noto Sans CJK TC。兩個檔案已包含圖像程式。\\nCompile each standalone .tex twice with XeLaTeX and a Traditional Chinese font. No external graphics are needed.\\n'.replace('\\n','\n'))
        z.writestr(uid+'.py',l['code'].strip()+'\n')
    key=hashlib.sha256(json.dumps(l,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()
    files={f.name:hashlib.sha256(f.read_bytes()).hexdigest() for f in [archive,*[target/p[1].name for p in compiled.values()]]}
    (target/'pack.json').write_text(json.dumps(dict(unit=uid,source=key,pages={k:v[-1] for k,v in compiled.items()},files=files),indent=2)+'\n',encoding='utf8')
if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('units',nargs='*')
    ap.add_argument('--jobs',type=int,default=2)
    ap.add_argument('--review',action='store_true',help='Compile only into the local review directory')
    ap.add_argument('--tex-only',action='store_true')
    ap.add_argument('--wrapper',help='Optional path to compile_latex.py')
    args=ap.parse_args()
    lessons=[u for path in sorted((SOURCE/'foundation').glob('??.json')) for u in json.loads(path.read_text(encoding='utf-8-sig')) if not args.units or u['id'] in args.units]
    missing=set(args.units)-{u['id'] for u in lessons}
    if missing:ap.error('Unknown lessons '+str(missing))
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.jobs) as pool:
        results=[pool.submit(compile_one,l,args) for l in lessons]
        errors=[]
        for f in results:
            try:f.result()
            except Exception as e:errors.append(str(e))
        if errors:raise SystemExit('\n'.join(errors))
