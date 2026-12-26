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
REVISION = read('revision-map')
FIRST_STEPS = read('first-steps')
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
% !TeX program = xelatex
% Each spread uses millimetres, measured from the upper left corner.
% Edit the wording in the individual spreads below. Keep the 20-page sequence.
\documentclass[aspectratio=169,11pt]{beamer}
@@COMMON@@
\usefonttheme{professionalfonts}
\setbeamertemplate{navigation symbols}{}
\setbeamercolor{normal text}{fg=ink,bg=white}
\setbeamersize{text margin left=0pt,text margin right=0pt}
\definecolor{navy}{HTML}{172D49}
\definecolor{mist}{HTML}{EFF4F7}
\definecolor{blush}{HTML}{F9EFF1}
\definecolor{amber}{HTML}{924113}
\definecolor{peach}{HTML}{F2C893}
\colorlet{shadow}{navy!72!white}
\newcommand{\type}[1]{\fontsize{#1}{\fpeval{1.31*#1}}\selectfont}
\newcommand{\zh}[2]{{\sffamily\type{#1}#2\par}}
\newcommand{\en}[2]{{\rmfamily\type{#1}#2\par}}
\newcommand{\duo}[4]{\zh{#1}{#3}\vspace{1.7mm}\en{#2}{#4}}
\newcommand{\captionline}[1]{{\sffamily\bfseries\type{9}#1\par}}
\newcommand{\markphrase}[2]{{\color{#1}\bfseries #2}}
\newcommand{\fillin}{{\color{wine}\bfseries[\ldots{}]}}
\newsavebox{\fieldbox}
% x, centre y, width, height, colour, material. Limit heights on longer activities.
\newcommand{\field}[6]{%
 \begin{pgfinterruptpicture}\sbox{\fieldbox}{\begin{minipage}{#3mm}\normalfont\normalsize\raggedright\color{#5}#6\end{minipage}}%
 \ifdim\dimexpr\ht\fieldbox+\dp\fieldbox\relax>#4mm%
   \typeout{FieldFit page \insertframenumber: #1 #2 #3 #4, height \the\dimexpr\ht\fieldbox+\dp\fieldbox\relax}%
   \sbox{\fieldbox}{\resizebox*{!}{#4mm}{\usebox{\fieldbox}}}%
 \fi
 \global\setbox\fieldbox=\copy\fieldbox\end{pgfinterruptpicture}\node[anchor=west] at (#1,#2){\usebox{\fieldbox}};}
\newcommand{\labelat}[5]{\node[anchor=#1,text=#4,font=\sffamily\bfseries\type{8.7}] at (#2,#3){#5};}
\newcommand{\band}[5]{\fill[#5] (#1,#2) rectangle (#3,#4);}
\newcommand{\hairline}[4]{\draw[line,line width=.42pt] (#1,#2)--(#3,#4);}
\newcommand{\spread}[1]{%
 \begin{frame}[plain]\nointerlineskip%
 \begin{tikzpicture}[x=1mm,y=-1mm,inner sep=0pt,outer sep=0pt]
 \useasboundingbox (0,0) rectangle (160,89.8);
 #1
 \end{tikzpicture}%
 \end{frame}}
\newcommand{\folio}[4]{
 \hairline{8}{81}{152}{81}
 \band{8}{80.65}{#3}{81.35}{wine}
 \labelat{west}{8}{85.4}{wine}{#1\quad /\quad #2}
 \labelat{west}{33}{85.4}{slate}{#4}
 \labelat{east}{152}{85.4}{slate}{\CID\quad /\quad \CTitle\hspace{4mm}\textcolor{navy}{\insertframenumber}}}
\newcommand{\heading}[2]{
 \band{8}{6}{9.5}{15}{wine}
 \field{12}{10.6}{138}{10}{navy}{\sffamily\bfseries\type{16}#1\hspace{3mm}{\rmfamily\mdseries\type{13}\color{wine}#2}}}
\newcommand{\stone}[4]{
 \fill[#3] (#1,#2) circle (4.35);
 \node[text=white,font=\sffamily\bfseries\type{11}] at (#1,#2){#4};}
\newcommand{\connector}[2]{\draw[->,>=stealth,line width=.8pt,shadow] (#1,#2)--++(5.2,0);}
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

def teaching_slides(u, checkpoint, revise):
    """Sequence diagrams and editable text share the same lesson data as the notes."""
    uid, step = u['id'], u['step']
    options = step['options']
    answer = 'AB'[step['correct']]
    zh_title, en_title = map(esc, u['title'])
    parts = []
    def add(name, *args):
        return cmd(name, *map(str, args))
    def box(x, y, w, ht, color, body):
        return add('field', x, y, w, ht, color, body)
    def band(x, y, end, bottom, color):
        return add('band', x, y, end, bottom, color)
    def line(x, y, end, bottom):
        return add('hairline', x, y, end, bottom)
    def label(x, y, color, text):
        return add('labelat', 'west', x, y, color, text)
    def duo(p, zh=12, en=12.5):
        return add('duo', zh, en, *map(esc, p))
    def english(size, text):
        return add('en', size, text)
    def english_frame(v):
        return english(13.5, r'\fillin{}'.join(esc(t) for t in v.split('[…]')))
    def slide(n, title, body):
        assert len(parts) == n-1
        stage = ['起步 · Start', '細讀 · Read', '改寫 · Revise', '寫作 · Draft', '覆核 · Review', '應用 · Apply']
        idx = sum(n > limit for limit in (4, 9, 12, 15, 19))
        header = add('heading', *title) if title else ''
        footer = add('folio', uid, f'{n:02}', round(8+7.2*n,1), stage[idx])
        parts.append(f'% {uid}   /   {n:02}\n'+add('spread', '\n'+header+body+footer))

    # Open with the goal and the intended reader, not a list of chapter headings.
    slide(1, None, band(0, 0, 160, 29, 'wine')
          +box(8, 14.6, 107, 24, 'white', r'\bfseries'+add('zh', 18, zh_title)
               +r'\vspace{1.6mm}\mdseries'+english(14, en_title))
          +add('labelat', 'east', 152, 14.6, 'white', r'\rmfamily\type{32}'+uid)
          +band(8, 28.5, 29, 29.7, 'peach')
          +label(8, 35, 'wine', '寫作目標 · Aim')+label(85, 35, 'wine', '寫給誰？ · Audience')
          +line(79.5, 34, 79.5, 76)
          +box(8, 58.7, 67, 38.4, 'ink', duo(u['aim'], 11.5, 11.8))
          +box(85, 58.7, 67, 38.4, 'ink', duo(u['context'], 11.5, 11.8)))

    starters = FIRST_STEPS[uid]
    width = (144 - 6*(len(starters)-1)) / len(starters)
    first = ''
    for i,entry in enumerate(starters):
        x=8+i*(width+6)
        last = i==len(starters)-1
        first += band(x, 19, x+width, 33, 'wine' if last else 'mist')
        first += box(x+1, 26, width-2, 12, 'white' if last else 'navy',
                     r'\bfseries\centering'+english(11.2, esc(entry)))
        if not last and uid != 'R14':
            first += add('connector', x+width+0.4,26)
    slide(2, ('先試一步', 'A first step'), first
          +box(8, 44.5, 144, 19, 'navy',add('zh', 12.5, esc(step['start'][0])))
          +line(8,55.5,152,55.5)+box(8, 67.5, 144, 21.5, 'ink',english(12.9, esc(step['start'][1]))))
    choices = box(8, 30, 144, 24, 'navy', duo(step['quiz'], 11.5, 12))
    for x, letter, option in zip([8, 82], 'AB', options):
        choices += band(x, 46, x+70, 77, 'mist')+add('stone', x+7.5, 53.5, 'navy', letter)
        choices += box(x+15, 61.5, 52, 27, 'ink', duo(option, 11.3, 11.7))
    slide(3, ('選一項，再說理由', 'Choose and explain'), choices)
    if len(options[step['correct']][1]) <= 60:
        slide(4, ('答案 '+answer, 'Why '+answer+' works'),
          band(8, 21, 64, 76, 'wine')
          +box(13, 32, 46, 16, 'peach', r'\bfseries'+english(25, answer))
          +box(13, 57, 46, 30, 'white', duo(options[step['correct']], 11.5, 11.8))
          +box(71, 48.5, 81, 54, 'navy', duo(step['explain'], 12.8, 13.4)))
    else:
        slide(4, ('答案 '+answer, 'Why '+answer+' works'),
              band(8, 19, 152, 41, 'wine')
              +box(13, 30, 14, 17, 'peach', r'\bfseries'+english(22, answer))
              +box(30, 30, 119, 19, 'white', duo(options[step['correct']], 11.5,12))
              +box(9, 60, 142, 33, 'navy', duo(step['explain'],12.3,13)))
    # The reading instruction remains intact. Sources open directly from the slide.
    sources = [p for p in PAPERS if uid in p['units']]
    read = band(8, 22, 9, 67, 'line')+band(8, 22, 9, 30, 'wine')
    read += box(15, 44.5, 134, 43, 'navy', duo(u['read'], 13, 14))
    if sources:
        refs = [cmd('href', p['href'].replace('#',r'\#'), esc(p['label'])+(' (preprint)' if p.get('preprint') else '')).strip()
                for p in sources]
        read += box(15, 73, 137, 10, 'wine', add('captionline',r'\qquad '.join(refs)))
    slide(5, ('帶著問題讀', 'Read with a purpose'), read)

    # Reuse the same path in all three frames to signal where the reasoning changes.
    for i, idea in enumerate(u['ideas']):
        ribbon = ''
        for j,(x,caption) in enumerate(zip([8, 58, 108], ['辨認問題 · Identify','分析證據 · Examine','組織表達 · Apply'])):
            active = i==j
            ribbon += band(x, 19, x+44, 28.3, 'wine' if active else 'mist')
            ribbon += add('labelat','center',x+22,23.7,'white' if active else 'slate',f'0{j+1}  '+caption)
            if j<2: ribbon += add('connector',x+44.4,23.7)
        slide(6+i, (zh_title, 'Close reading'),
              ribbon+box(8, 40.4, 144, 20.5, 'navy', add('zh', 12.3, esc(idea[0])))
              +line(8,52,152,52)+box(8, 65.5, 144, 23.8, 'ink', english(12.8, esc(idea[1]))))

    # Extract exact English language cues from the Chinese teaching note.
    terms = re.findall(r'[A-Za-z]+(?:[ .-]+[A-Za-z0-9]+)*', u['focus'][0])
    terms = {'R17':['We split', 'stayed'], 'C21':['will', 'verify'], 'R22':['Draft', 'pending']}.get(uid, terms)
    assert terms, uid
    language = band(0,20,160,35,'navy')
    language += box(9, 27.5, 142, 12, 'white', r'\bfseries'+english(14.2, r'\quad{\color{peach}/}\quad '.join(map(esc, terms))))
    language += box(9, 56.5, 142, 37, 'ink', duo(u['focus'], 13.2, 13.7))
    slide(9, ('英文表達', 'Language focus'), language)

    before, after = esc(u['before']), u['after']
    slide(10, ('試改這一句', 'Revise before revealing'),
          band(0, 21, 160, 48, 'blush')+box(10, 34.5, 140, 23, 'wine', english(18, before))
          +box(10, 61, 140, 19, 'navy', duo(['指出一處含糊的地方，先寫自己的修訂。','Identify an ambiguity and draft your own revision.'],12,12.6))
          +line(10, 74, 150, 74))
    revised, tags = '', ''
    for i, ((meaning, phrase), color) in enumerate(zip(REVISION[uid], ['wine','sea','amber'], strict=True)):
        lead, after = after.split(phrase, 1)
        revised += esc(lead)+add('markphrase',color,esc(phrase)).rstrip()
        x=8+50*i
        tags += band(x, 21, x+44, 22, color)+label(x, 27, color, esc(meaning))
        tags += box(x, 38, 44, 15, color, r'\bfseries'+english(12.6,esc(phrase)))
        if i<2: tags += add('connector',x+44.4,37.5)
    revised += esc(after)
    slide(11, ('修訂示例', 'One possible revision'),
          label(8, 24, 'slate', '原句 · Draft')+box(8, 33, 144, 13, 'slate', english(13, before))
          +line(8, 41, 152, 41)+label(8, 47, 'wine','改寫 · Revision')
          +box(8, 64, 144, 27, 'navy',english(14.6, revised)))
    slide(12, ('修訂理由', 'Why it works'),
          tags+band(0, 49, 160, 78, 'mist')+box(9, 63.5, 142, 26, 'navy', duo(u['why'], 11.6, 12.1)))
    slide(13, ('獨立寫作', 'Draft in English'),
          band(0, 20, 160, 78, 'navy')+band(8, 20, 29, 21, 'peach')
          +box(8, 48.5, 144, 50, 'white', duo(u['task'], 13.2, 13.4)))
    slide(14, ('有需要才看', 'A hint'),
          band(8, 21, 34, 76, 'blush')
          +add('labelat','center',21,48,'wine',r'\rmfamily\type{37}?')
          +box(41, 48, 111, 52, 'navy', duo(u['hint'],14,14.4)))
    slide(15, ('英文句框', 'Try this structure'),
          band(0, 19, 160, 41.5, 'blush')+box(8, 30, 144, 20, 'navy', english_frame(step['frame']))
          +box(8, 60, 144, 34, 'ink', duo(step['coach'], 11.5, 12.1)))
    checks=''
    for j,check in enumerate(u['checks']):
        y=28+20*j
        if j: checks+=line(22,y-10,152,y-10)
        checks+=add('stone',13,y,'wine',j+1)+box(22, y, 130, 17.8, 'navy', duo(check,12.2,12.7))
    slide(16, ('互評', 'Read a partner’s draft'), checks)
    slide(17, ('修改紀錄', 'Record your revision'),
          box(8, 28.4, 144, 21, 'navy', duo(revise,11.3,11.8))
          +band(0, 41, 160, 78, 'mist')+label(8, 45.5, 'wine', '章末 · '+' · '.join(map(esc,checkpoint['title'])))
          +box(8, 63, 144, 27.3, 'ink', duo(checkpoint['test'], 11.3,11.6)))
    if u['exhibit']:
        exhibit = u['exhibit']
        title = tuple(map(esc,exhibit['title']))
        if exhibit.get('plot') == 'fish':
            title = (r'{\type{13}'+title[0]+'}',r'{\type{11.4}'+title[1]+'}')
        slide(18, title,
              box(8, 48, 144, 56, 'navy', r'\centering\type{13}'+exhibit_body(exhibit)))
    else:
        mark=''
        for i,(zh,en) in enumerate([('遮住句框','Cover the frame'),('說出主張','Name the claim'),('圈出證據','Circle the evidence')]):
            x=8+50*i
            mark+=band(x,21,x+44,41,['mist','blush','mist'][i])
            mark+=box(x+2,31,40,17,'navy',r'\centering\bfseries'+duo([zh,en],12.5,11.4))
            if i<2: mark+=add('connector',x+44.4,31)
        slide(18, ('再讀一次', 'Read once more'), mark+box(8,60,144,32,'ink',
              duo(['遮住提示和句框，讀一次修訂稿。請讀者說出最重要的一點，圈起支持它的資料或理由。','Cover the hint and sentence frame. Read your revision. Ask a reader for the main point and circle the evidence or reason that supports it.'],12,12.7)))
    size=14.5 if len(u['model'])<210 else 13
    slide(19, ('參考寫法','Compare after revising'),
          band(8, 21, 9, 76, 'wine')+box(15, 48.5, 135, 55, 'navy', english(size,paragraphs(u['model']))))
    slide(20, ('帶回專題', 'Apply it to your paper'),
          box(8, 35.5, 144, 35, 'navy', duo(step['build'],12.5,12.7))
          +band(0,55,160,78,'blush')+label(8,60,'wine','專題句框 · Project writing')
          +box(8,70,144,14,'navy',english_frame(step['projectFrame'])))
    return '\n'.join(parts)


def pages(u,checkpoint):
    uid,step=u['id'],u['step']
    options=step['options']
    answer='AB'[step['correct']]
    exhibit=u['exhibit']
    milestone=' · '.join(map(esc,checkpoint['title']))
    model=paragraphs(u['model'])
    def option(letter,text):
        return cmd('act',letter)+pair('twotext',text)
    def prompt():
        cols=[r'\begin{minipage}[t]{.475\linewidth}\raggedright '+option(a,p)+r'\end{minipage}'
              for a,p in zip('AB',options)]
        return pair('twotext',step['quiz'])+r'\vspace{3mm}\noindent '+r'\hfill '.join(cols)
    revise=['保留初稿，記錄同伴意見，另寫修訂稿並交代理由。未收到回覆時標示自測。',
            'Keep your draft, record peer comments and explain the changes in a separate revision. Label a self-check if feedback is pending.']
    slides = teaching_slides(u, checkpoint, revise)
    transfer=esc(step['projectFrame'])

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
