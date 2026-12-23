"""Build bilingual print notes and 16:9 slides from the same lesson data as Astro."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import argparse, hashlib, json, re, shutil, subprocess, tempfile, zipfile

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'src/data/writing'
OUT = ROOT / 'public/writing/packs'
def read(name):
    return json.loads((DATA / (name+'.json')).read_text('utf-8-sig'))
CHAPTERS = read('chapters')
PAPERS = read('readings')
CONTEXT = read('context')
LESSONS = {u['id']:u for track in ('competition','research') for u in read(track)}
STEPS = {**read('competition-steps'), **read('research-steps')}
EXHIBITS = read('exhibits')
CHECKPOINTS = read('milestones')
TEXT = {'%':r'\%', '&':r'\&', '#':r'\#','_':r'\_', '{':r'\{','}':r'\}', '\\':r'\textbackslash{}',
        '~':r'\textasciitilde{}','^':r'\textasciicircum{}','$':r'\$', '−':r'\(-\)','×':r'\(\times\)',
        '÷':r'\(\div\)','→':r'\(\to\)','≤':r'\(\leq\)','≥':r'\(\geq\)','≈':r'\(\approx\)',
        '²':r'\textsuperscript{2}','³':r'\textsuperscript{3}','₀':r'\textsubscript{0}',
        'π':r'\(\pi\)','‧':' · ','…':r'\ldots{}','≠':r'\(\ne\)','±':r'\(\pm\)','∞':r'\(\infty\)'}
def esc(text):
    return ''.join(TEXT.get(k,k) for k in text)
def cmd(m,*args):
    return '\\'+m+''.join('{'+x+'}' for x in args)+'\n'
def pair(m,p):
    return cmd(m,*map(esc,p))
COMMON = r"""
\usepackage{xeCJK,fontspec,amsmath,graphicx,xcolor,booktabs,tikz}
\xeCJKDeclareCharClass{Default}{"2018,"2019,"201C,"201D}
\setmainfont{TeX Gyre Pagella}
\setsansfont{TeX Gyre Heros}
\IfFontExistsTF{Microsoft JhengHei}{\def\Han{Microsoft JhengHei}}{%
  \IfFontExistsTF{Noto Sans CJK TC}{\def\Han{Noto Sans CJK TC}}{\def\Han{FandolHei-Regular}}}
\setCJKmainfont{\Han}[AutoFakeBold=1.4]
\setCJKsansfont{\Han}[AutoFakeBold=1.4]
\definecolor{ink}{HTML}{202C35}
\definecolor{slate}{HTML}{445763}
\definecolor{wine}{HTML}{7A1E3A}
\definecolor{sea}{HTML}{135C60}
\definecolor{tint}{HTML}{F6F3EB}
\definecolor{line}{HTML}{D2D6D4}
\setlength{\parindent}{0pt}
\setlength{\emergencystretch}{3em}
\newcommand{\ruleline}{\par\noindent{\color{line}\rule{\linewidth}{0.5pt}}\par}
\newcommand{\pill}[1]{{\sffamily\bfseries\color{accent}#1}}
\newcommand{\pen}[1]{{\color{ink}\rmfamily #1\par}}
\newcommand{\act}[1]{{\sffamily\bfseries\color{accent}#1\par}}
\newcommand{\twotext}[2]{{\sffamily\color{ink}#1\par}\vspace{.35em}{\rmfamily\color{slate}#2\par}}
\newcommand{\linespace}{\par\vspace{8mm}{\color{line}\hrule height 0.45pt}}
"""
SLIDES = r"""
\documentclass[aspectratio=169,11pt]{beamer}
@@COMMON@@
\usefonttheme{professionalfonts}
\setbeamertemplate{navigation symbols}{}
\setbeamercolor{normal text}{fg=ink,bg=white}
\setbeamersize{text margin left=10mm,text margin right=10mm}
\setbeamercolor{structure}{fg=accent}
\setbeamertemplate{footline}{\hspace{10mm}\hbox to 140mm{\color{slate}\small \CID\quad / \quad \CTitle\hfill \insertframenumber}\vspace{4mm}}
\newcommand{\entry}[4]{
 \begin{frame}[t]\raggedright
 \vspace{4mm}\noindent\pill{#1}\hfill{\small\color{slate}#2}\par
 \vspace{1mm}\noindent{\color{accent}\rule{\linewidth}{1pt}}\par
 \vspace{3mm}{\large\bfseries #3\par}\vfill
 \begin{minipage}{\linewidth}\raggedright #4\end{minipage}
 \vfill\vspace{2mm}\end{frame}}
\begin{document}
@@BODY@@
\end{document}
"""
NOTES = r"""
\documentclass[11pt,a4paper]{article}
\usepackage[margin=20mm,top=22mm,bottom=23mm,headheight=16pt,headsep=7mm,footskip=12mm]{geometry}
\usepackage{fancyhdr,hyperref}
@@COMMON@@
\hypersetup{colorlinks=true,urlcolor=accent}
\pagestyle{fancy}\fancyhf{}
\fancyhead[L]{\pill{\CID}\quad{\sffamily\small \CTitle}}
\fancyhead[R]{{\color{slate}\small Mathematical Modeling \enspace / \enspace Writing}}
\fancyfoot[L]{{\small\sffamily\color{slate}英文論文寫作 \enspace / \enspace Paper writing}}
\fancyfoot[R]{\pill{\thepage}}
\renewcommand{\headrulewidth}{0.6pt}
\renewcommand{\footrulewidth}{0.35pt}
\renewcommand{\baselinestretch}{1.08}
\newcommand{\pagetitle}[3]{\act{\small #1}\vspace{2mm}{\sffamily\LARGE\bfseries #2\par}\vspace{1mm}{\large\color{slate}#3\par}\vspace{4mm}}
\newcommand{\shead}[1]{\par\vspace{3mm}\act{#1}\vspace{1mm}}
\newcommand{\quoteitem}[1]{\par\begingroup\setlength{\fboxsep}{3mm}\noindent\colorbox{tint}{\parbox{\dimexpr\linewidth-6mm\relax}{\pen{#1}}}\par\endgroup}
\begin{document}\raggedright\color{ink}
@@BODY@@
\end{document}
"""
def chart(exhibit):
    """Draw editable vector charts directly from the source rows."""
    rows = exhibit['rows'][1:]
    drawing = [r'\begin{tikzpicture}[x=1mm,y=1mm,every node/.style={font=\sffamily\small,text=ink}]']
    def put(x, y, text, anchor='center'):
        drawing.append(fr'\node[anchor={anchor}] at ({x},{y}) {{{esc(str(text))}}};')
    def path(x1, y1, x2, y2, style='line'):
        drawing.append(fr'\draw[{style}] ({x1},{y1}) -- ({x2},{y2});')
    def mark(x, y, triangle=False):
        if triangle:
            drawing.append(fr'\fill[wine] ({x},{y+1.8}) -- ++(-1.8,-3.1) -- ++(3.6,0) -- cycle;')
        else:
            drawing.append(fr'\fill[sea] ({x},{y}) circle (1.4mm);')
    if exhibit['plot']=='wait':
        put(0,33,'Mean wait (min)','west')
        for tick in [0,5,10]:
            path(0,3*tick,90,3*tick)
            put(0,3*tick,tick,'east')
        for i,(day,value,_) in enumerate(rows):
            x=15+30*i
            y=3*float(value)
            drawing.append(fr'\fill[wine] ({x-8},0) rectangle ({x+8},{y});')
            put(x,-3.6,day)
            drawing.append(fr'\node[text=white] at ({x},{y-3}) {{{esc(value)}}};')
        target=rows[0][2]
        y=3*float(target)
        path(0,y,90,y,'ink, thick, dashed')
        put(90,y,'Target '+target,'west')
    elif exhibit['plot']=='fish':
        put(0,33,'Observed minus predicted (g)','west')
        for tick in range(-2,9,2):
            y=3*(tick+2)
            path(0,y,92,y,'ink, dashed' if tick==0 else 'line')
            put(0,y,tick,'east')
        for i,(group,*values) in enumerate(rows):
            x=24+44*i
            put(x,-3.6,group)
            valid=[v for v in values if v!='—']
            for j,value in enumerate(valid):
                xx=x+10*(j-(len(valid)-1)/2)
                yy=3*(float(value.replace('−','-'))+2)
                mark(xx,yy)
                drawing.append(fr'\node[anchor=west,inner sep=.5mm,fill=white] at ({xx+2},{yy}) {{{esc(value)}}};')
    elif exhibit['plot']=='power':
        put(0,32,'Absolute error (kWh)','west')
        for x,letter in [(59,'A'),(76,'B')]:
            mark(x,32,letter=='B')
            put(x+2,32,letter,'west')
        for tick in range(6):
            path(tick*16,0,tick*16,28)
            put(tick*16,-3,tick)
        for i,(day,a,b) in enumerate(rows):
            y=25-i*7
            put(0,y,'Day '+day,'east')
            x1,x2=16*float(a),16*float(b)
            path(x1,y,x2,y,'slate, thick')
            mark(x1,y)
            mark(x2,y,True)
    else:
        raise ValueError(exhibit['plot'])
    return '\n'.join(drawing+[r'\end{tikzpicture}'])

def exhibit_body(exhibit):
    if exhibit.get('plot'):
        body=chart(exhibit)
    else:
        rows=exhibit['rows']
        body=r'\sffamily\renewcommand{\arraystretch}{1.35}\begin{tabular}{@{}'+'l'+'r'*(len(rows[0])-1)+r'@{}}\toprule '
        for i,row in enumerate(rows):
            body+=' & '.join(esc(v) for v in row)+r'\\'+('\n' if i else '\\midrule\n')
        body+=r'\bottomrule\end{tabular}'
    return r'\par\begingroup\centering '+body+r'\par\endgroup'

def paragraphs(text):
    parts=re.split(r'(\n+)',text)
    return ''.join((r'\par\smallskip ' if len(s)>1 else r'\par ') if s.startswith('\n') else esc(s) for s in parts)

def pages(u,checkpoint):
    uid,step=u['id'],u['step']
    options=step['options']
    answer='AB'[step['correct']]
    exhibit=u['exhibit']
    milestone=' · '.join(map(esc,checkpoint['title']))
    model=paragraphs(u['model'])
    def frame(n,topic,s):
        return cmd('entry',uid+'   /   '+f'{n:02}',esc(u['title'][0]),topic,s)
    def sl(p):
        return r'{\large '+pair('twotext',p)+'}'
    def option(letter,text):
        return cmd('act',letter)+pair('twotext',text)
    def prompt():
        cols=[r'\begin{minipage}[t]{.475\linewidth}\raggedright '+option(a,p)+r'\end{minipage}'
              for a,p in zip('AB',options)]
        return pair('twotext',step['quiz'])+r'\vspace{3mm}\noindent '+r'\hfill '.join(cols)
    revise=['保留初稿，記錄同伴意見，另寫修訂稿並交代理由。未收到回覆時標示自測。',
            'Keep your draft, record peer comments and explain the changes in a separate revision. Label a self-check if feedback is pending.']
    slides = frame(1,esc(u['title'][1]),pair('twotext',u['aim'])+r'\vspace{4mm}'+pair('twotext',u['context']))
    slides += frame(2,'先試一步 · A first step',sl(step['start']))
    quiz_size=r'\small ' if max(len(p[1]) for p in options)>65 else ''
    slides += frame(3,'選一項，再說理由 · Choose and explain',quiz_size+prompt())
    slides += frame(4,'答案 '+answer+' · Why '+answer+' works',sl(step['explain']))
    slides += frame(5,'帶著問題讀 · Read with a purpose',sl(u['read']))
    for n,idea in enumerate(u['ideas'],1):
        slides += frame(5+n,'拆解寫法 · Close reading   /   '+str(n),sl(idea))
    slides += frame(9,'英文表達 · Language focus',sl(u['focus']))
    slides += frame(10,'試改這一句 · Revise before revealing',r'{\Large '+cmd('pen',esc(u['before']))+r'}\vspace{4mm}'+pair('twotext',['指出一處含糊的地方，先寫自己的修訂。','Identify an ambiguity and draft your own revision.']))
    slides += frame(11,'修訂示例 · One possible revision',r'{\Large '+cmd('pen',esc(u['after']))+r'}')
    slides += frame(12,'修訂理由 · Why it works',sl(u['why']))
    slides += frame(13,'獨立寫作 · Draft in English',sl(u['task']))
    slides += frame(14,'有需要才看 · A hint',sl(u['hint']))
    slides += frame(15,'英文句框 · Try this structure',r'{\large '+cmd('pen',esc(step['frame']))+r'}\vspace{3mm}'+pair('twotext',step['coach']))
    slides += frame(16,'互評 · Read a partner’s draft',''.join(pair('twotext',p)+r'\vspace{2mm}' for p in u['checks']))
    slides += frame(17,'修改紀錄 · Record your revision',r'\small '+pair('twotext',revise)+r'\vspace{3mm}'+cmd('act','章末 · '+milestone)+pair('twotext',checkpoint['test']))
    if exhibit:
        slides += frame(18,' · '.join(map(esc,exhibit['title'])),exhibit_body(exhibit))
    else:
        slides += frame(18,'再讀一次 · Read once more',sl(['遮住提示和句框，讀一次修訂稿。請讀者說出最重要的一點，圈起支持它的資料或理由。','Cover the hint and sentence frame. Read your revision. Ask a reader for the main point and circle the evidence or reason that supports it.']))
    size=r'\normalsize ' if len(u['model'])>240 or '\n' in u['model'] else r'\large '
    slides += frame(19,'參考寫法 · Compare after revising','{'+size+cmd('pen',model)+'}')
    transfer=esc(step['projectFrame'])
    slides += frame(20,'帶回專題 · Apply it to your paper',pair('twotext',step['build'])+r'\vspace{4mm}'+cmd('act','專題句框 · Project writing')+cmd('pen',transfer))

    def head(n,t):
        return cmd('pagetitle',uid+'   /   '+n,*map(esc,t))
    def section(h,p):
        return cmd('shead',h)+pair('twotext',p)
    def turn():
        return '\\clearpage\n'
    def lines(n):
        return r'\linespace'*n+'\n'
    notes=head('01',u['title'])+section('目標 · Aim',u['aim'])+pair('twotext',u['context'])
    notes+=r'\vfill'+section('先試一步 · A first step',step['start'])+r'\vfill'+cmd('shead','選一項，再說理由 · Choose and explain')+prompt()
    notes+=r'\vfill'+cmd('shead','我的理由 · My reason')+lines(2)
    notes+=r'\vfill\ruleline'+cmd('href','https://skckenneth.github.io/modeling-class/writing/'+uid.lower()+'/', '網上練習 · Open '+uid)+turn()
    notes+=head('02',['帶著問題讀','Read with a purpose'])+section('答案 '+answer+' · Why '+answer+' works',step['explain'])+section('指定閱讀 · Read',u['read'])
    papers=[p for p in PAPERS if uid in p['units']]
    if papers:
        notes+=r'\vspace{2mm}{\small '+ ' \\enspace '.join(cmd('href',p['href'].split('#')[0],esc(p['label']+(' · 預印本 / preprint' if p.get('preprint') else ''))) for p in papers)+'}'
    for n,p in enumerate(u['ideas'],1):
        notes+=r'\vfill'+section(f'0{n}   /   '+['辨認問題 · Identify','分析證據 · Examine','組織表達 · Apply'][n-1],p)
    notes+=turn()+head('03',['由一句到初稿','From one sentence to a draft'])+section('英文表達 · Language focus',u['focus'])
    notes+=cmd('shead','原句 · First attempt')+cmd('quoteitem',esc(u['before']))
    notes+=cmd('shead','先試改寫 · Try your own revision')+lines(2)
    notes+=cmd('shead','其中一種改法 · One possible revision')+cmd('quoteitem',esc(u['after']))+section('修改理由 · What changed',u['why'])
    notes+=r'\vfill'+section('英文寫作 · Now write in English',u['task'])+turn()
    notes+=head('04',['獨立起稿與互評','Draft and review'])+section('有需要才看 · Hint',u['hint'])
    notes+=cmd('shead','英文句框 · Try this structure')+cmd('quoteitem',esc(step['frame']))+pair('twotext',step['coach'])
    notes+=cmd('shead','我的英文初稿 · My draft in English')+lines(4)
    for n,p in enumerate(u['checks'],1):
        notes+=section('0'+str(n)+'   /   同伴核對 · Peer check',p)
    notes+=r'\vfill'+cmd('shead','同伴意見或自評 · Feedback or self-check')+lines(2)+turn()
    notes+=head('05',['修訂與專題寫作','Revise and apply'])
    if not exhibit:
        notes+=pair('twotext',revise)+cmd('shead','修訂句及理由 · A revision and my reason')+lines(2)
    else:
        notes+=pair('twotext',['在原稿旁寫一處修訂和理由。','Add a revision and a reason beside your draft.'])
        notes+=cmd('shead',' · '.join(map(esc,exhibit['title'])))+exhibit_body(exhibit)
    notes+=r'\vfill'+cmd('shead','修訂後才比較 · Compare after revising')+cmd('quoteitem',model)
    notes+=r'\vfill'+section('帶回專題 · Apply it to your paper',step['build'])
    notes+=cmd('shead','專題句框 · Project writing')+cmd('quoteitem',transfer)
    notes+=r'\vfill\ruleline'+section('章末 · '+milestone,checkpoint['test'])
    return tuple(text.replace(' · ',r'\enspace\textperiodcentered\enspace ') for text in (slides,notes))

def make(code,work):
    offset=int(code[1:])-1
    chapter_index=offset+(6 if code[0]=='R' else 0)
    chapter=CHAPTERS[chapter_index]
    checkpoint=CHECKPOINTS[chapter_index]
    ids=[code[0]+f'{offset*4+i:02}' for i in range(1,5)]
    items=[dict(LESSONS[k],context=CONTEXT[k],step=STEPS[k],exhibit=EXHIBITS.get(k)) for k in ids]
    papers=[p for p in PAPERS if set(ids).intersection(p['units'])]
    dual=list(zip(*(pages(u,checkpoint) for u in items)))
    common=COMMON+cmd('colorlet','accent','wine' if code[0]=='C' else 'sea')+cmd('newcommand',r'\CID',code)+cmd('newcommand',r'\CTitle',esc(chapter[0]))
    path=work/code
    path.mkdir(exist_ok=True,parents=True)
    files=[]
    for i,(name,template,pages_expected) in enumerate([('beamer',SLIDES,80),('notes',NOTES,20)]):
        body=('\n' if not i else '\n\\clearpage\n').join(dual[i])
        stem=f'{code}-{name}'
        tex=path/(stem+'.tex')
        tex.write_text(template.replace('@@COMMON@@',common).replace('@@BODY@@',body),encoding='utf8')
        r=subprocess.run(['xelatex','-no-shell-escape','-interaction=nonstopmode','-halt-on-error',tex.name],cwd=path,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,timeout=220)
        log=(path/(stem+'.log')).read_text(encoding='utf8',errors='replace')
        defects=[v for v in log.splitlines() if 'Missing character:' in v or 'Overfull ' in v or 'LaTeX Error' in v]
        if r.returncode:raise ValueError(stem+' '+r.stdout.decode('utf8','replace')[-1000:])
        pdf=path/(stem+'.pdf')
        txt=subprocess.check_output(['pdftotext','-enc','UTF-8',str(pdf),'-'],stderr=subprocess.DEVNULL).decode('utf-8')
        content=txt.rstrip().split('\f')
        if len(content)!=pages_expected or defects or any(not s.strip() for s in content):
            extra=[(n+1,s[50:88].strip()) for n,s in enumerate(content) if not re.search(r'[RC]\d{2}\s*/\s*\d+',s)]
            raise ValueError(f'{stem}: {len(content)} pages. {defects[:8]} {extra[:10]}')
        for n,s in enumerate(content):
            uid = items[n//(pages_expected//4)]['id']
            if uid not in s:raise ValueError(f'{stem} page {n+1} missing {uid}')
        files.extend([tex,pdf])
    OUT.mkdir(parents=True,exist_ok=True)
    with zipfile.ZipFile(OUT/(code+'-source.zip'),'w') as archive:
        for f in files:
            if f.suffix=='.tex':archive.writestr(zipfile.ZipInfo(f.name),f.read_bytes(),compress_type=zipfile.ZIP_DEFLATED)
            else:shutil.copyfile(f,OUT/f.name)
    digest=hashlib.sha256(json.dumps(dict(items=items,chapter=chapter,papers=papers,checkpoint=checkpoint),ensure_ascii=False,separators=(',',':')).encode()).hexdigest()
    (OUT/(code+'.json')).write_text(json.dumps(dict(chapter=code,units=ids,sha256=digest,beamer=80,notes=20))+'\n',encoding='utf8')
    print(code,'80 slides + 20 note pages checked',flush=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('codes',nargs='*')
    parser.add_argument('--jobs',type=int,default=3)
    parser.add_argument('--work',type=Path,help='Keep intermediate TeX files and logs in the specified directory')
    args=parser.parse_args()
    codes=args.codes or [s+str(n) for s in 'CR' for n in range(1,7)]
    with tempfile.TemporaryDirectory(prefix='writing-packs-') as scratch, ThreadPoolExecutor(max_workers=args.jobs) as pool:
        jobs=[pool.submit(make,c,args.work or Path(scratch)) for c in codes]
        errors=[]
        for f in jobs:
            try:f.result()
            except Exception as e:errors.append(str(e))
        if errors:raise SystemExit('\n'.join(errors))
