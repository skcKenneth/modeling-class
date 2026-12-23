"""Build bilingual print notes and 16:9 slides from the same lesson data as Astro."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import argparse, hashlib, json, os, re, shutil, subprocess, tempfile, zipfile

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'src/data/writing'
OUT = ROOT / 'public/writing/packs'
def read(name):
    return json.loads((DATA / (name+'.json')).read_text('utf-8-sig'))
CHAPTERS = read('chapters')
PAPERS = read('readings')
CONTEXT = read('context')
LESSONS = {u['id']:u for track in ('competition','research') for u in read(track)}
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
\usepackage{xeCJK,fontspec,amsmath,graphicx,xcolor,booktabs}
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
\newcommand{\linespace}[1]{\par\noindent{\color{line}\rule{\linewidth}{0.45pt}}\par\vspace{#1}}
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
\renewcommand{\baselinestretch}{1.15}
\newcommand{\pagetitle}[3]{\act{\small #1}\vspace{2mm}{\sffamily\LARGE\bfseries #2\par}\vspace{1mm}{\large\color{slate}#3\par}\vspace{4mm}}
\newcommand{\shead}[1]{\par\vspace{3mm}\act{#1}\vspace{1mm}}
\newcommand{\quoteitem}[1]{\par\begingroup\setlength{\fboxsep}{3mm}\noindent\colorbox{tint}{\parbox{\dimexpr\linewidth-6mm\relax}{\pen{#1}}}\par\endgroup}
\begin{document}\raggedright\color{ink}
@@BODY@@
\end{document}
"""
def pages(u):
    uid = u['id']
    def frame(n,topic,s):
        return cmd('entry',uid+'   /   '+f'{n:02}',esc(u['title'][0]),topic,s)
    def sl(p):return r'{\large '+pair('twotext',p)+'}'
    slides = frame(1,esc(u['title'][1]),pair('twotext',u['aim'])+r'\vspace{4mm}'+pair('twotext',u['context']))
    slides += frame(2,'帶著問題讀 \\quad Read with a purpose',sl(u['read']))
    for n,idea in enumerate(u['ideas'],1):
        slides += frame(2+n,'拆解寫法 \\quad Close reading   /   '+str(n),sl(idea))
    slides += frame(6,'英文表達 \\quad Language focus',sl(u['focus']))
    slides += frame(7,'試改這一句 \\quad Revise before revealing',r'{\Large '+cmd('pen',esc(u['before']))+r'}\vspace{4mm}'+pair('twotext',['指出一處含糊的地方，先寫自己的修訂。','Identify an ambiguity and draft your own revision.']))
    slides += frame(8,'修訂示例 \\quad One possible revision',r'{\Large '+cmd('pen',esc(u['after']))+r'}')
    slides += frame(9,'修訂理由 \\quad Why it works',sl(u['why']))
    slides += frame(10,'獨立寫作 \\quad Draft in English',sl(u['task']))
    slides += frame(11,'需要時才看 \\quad A hint',sl(u['hint']))
    slides += frame(12,'互評 \\quad Read a partner’s draft',''.join(pair('twotext',p)+r'\vspace{2mm}' for p in u['checks']))
    slides += frame(13,'參考寫法 \\quad Compare after revising',r'{\large '+cmd('pen',esc(u['model']))+r'}')
    slides += frame(14,'修改紀錄 \\quad Record your revision',sl(['保留初稿，記錄同伴意見，另寫修訂稿並交代理由。未收到回覆時標示自測。','Keep your draft, record peer comments and explain the changes in a separate revision. Label a self-check if feedback is pending.']))
    def head(n,t):return cmd('pagetitle',uid+'   /   '+n,*map(esc,t))
    def section(h,p):return cmd('shead',h)+pair('twotext',p)
    def turn():return '\\clearpage\n'
    notes=head('01',u['title'])+section('目標 · Aim',u['aim'])+pair('twotext',u['context'])+section('指定閱讀 · Read',u['read'])
    for n,p in enumerate(u['ideas'],1):
        notes+=r'\vfill'+section(f'0{n}   /   '+['辨認問題 · Identify','分析證據 · Examine','組織表達 · Apply'][n-1],p)
    notes+=r'\vfill\ruleline'+cmd('href','https://skckenneth.github.io/modeling-class/writing/'+uid.lower()+'/', '網上練習 · Open '+uid)+turn()
    notes+=head('02',['由初稿到修訂','From draft to revision'])+section('英文表達 · Language focus',u['focus'])
    notes+=cmd('shead','初稿 · First attempt')+cmd('quoteitem',esc(u['before']))
    notes+=r'\vspace{3mm}\act{先寫你的版本 · Try your own revision}\vspace{9mm}\linespace{8mm}\linespace{1mm}'
    notes+=cmd('shead','其中一種改法 · One possible revision')+cmd('quoteitem',esc(u['after']))+section('修改理由 · What changed',u['why'])
    notes+=r'\vfill'+section('英文寫作 · Now write in English',u['task'])+turn()
    notes+=head('03',['回饋與核對','Feedback and self-check'])+section('有需要才看 · Hint',u['hint'])
    for n,p in enumerate(u['checks'],1):notes+=section('0'+str(n)+'   /   Peer check',p)
    notes+=r'\vfill\act{同伴意見與修訂理由 · Feedback and reasons for revising}\vspace{9mm}\linespace{9mm}\linespace{9mm}\linespace{1mm}\vfill'
    notes+=cmd('shead','完成初稿後再比較 · Compare after drafting')+cmd('quoteitem',esc(u['model']))
    papers=[p for p in PAPERS if uid in p['units']]
    if papers:notes+=r'\vspace{3mm}{\small '+ ' \\enspace '.join(cmd('href',p['href'].split('#')[0],esc(p['label']+(' · 預印本 / preprint' if p.get('preprint') else ''))) for p in papers)+'}'
    return slides,notes

def make(code,work):
    offset=int(code[1:])-1
    chapter=CHAPTERS[offset+(6 if code[0]=='R' else 0)]
    ids=[code[0]+f'{offset*4+i:02}' for i in range(1,5)]
    items=[dict(LESSONS[k],context=CONTEXT[k]) for k in ids]
    papers=[p for p in PAPERS if set(ids).intersection(p['units'])]
    dual=list(zip(*(pages(u) for u in items)))
    common=COMMON+cmd('colorlet','accent','wine' if code[0]=='C' else 'sea')+cmd('newcommand',r'\CID',code)+cmd('newcommand',r'\CTitle',esc(chapter[0]))
    path=work/code
    path.mkdir(exist_ok=True,parents=True)
    files=[]
    for i,(name,template,pages_expected) in enumerate([('beamer',SLIDES,56),('notes',NOTES,12)]):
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
            raise ValueError(f'{stem}: {len(content)} pages. {defects[:8]}')
        for u in items:
            if u['id'] not in txt:raise ValueError('Missing '+u['id'])
        files.extend([tex,pdf])
    OUT.mkdir(parents=True,exist_ok=True)
    with zipfile.ZipFile(OUT/(code+'-source.zip'),'w') as archive:
        for f in files:
            if f.suffix=='.tex':archive.writestr(zipfile.ZipInfo(f.name),f.read_bytes(),compress_type=zipfile.ZIP_DEFLATED)
            else:shutil.copyfile(f,OUT/f.name)
    digest=hashlib.sha256(json.dumps(dict(items=items,chapter=chapter,papers=papers),ensure_ascii=False,separators=(',',':')).encode()).hexdigest()
    (OUT/(code+'.json')).write_text(json.dumps(dict(chapter=code,units=[u['id'] for u in items],sha256=digest,beamer=56,notes=12))+'\n',encoding='utf8')
    print(code,'56 slides + 12 note pages checked',flush=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('codes',nargs='*')
    parser.add_argument('--jobs',type=int,default=3)
    parser.add_argument('--work',type=Path,default=ROOT.parent/'modeling-writing-qa'/'packs')
    args=parser.parse_args()
    codes=args.codes or [s+str(n) for s in 'CR' for n in range(1,7)]
    with ThreadPoolExecutor(max_workers=args.jobs) as pool:
        jobs=[pool.submit(make,c,args.work) for c in codes]
        errors=[]
        for f in jobs:
            try:f.result()
            except Exception as e:errors.append(str(e))
        if errors:raise SystemExit('\n'.join(errors))
