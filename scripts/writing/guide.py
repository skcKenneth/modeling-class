"""Render a bilingual syllabus and a searchable modeling lesson index."""
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import unicodedata

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'public/writing/course-guide.pdf'
def load(name):
    return json.loads((ROOT / 'src/data/writing' / (name+'.json')).read_text('utf-8-sig'))

units = load('competition') + load('research')
chapters = load('chapters')
bridges = load('links')
ids = [f'{t}{n:02}' for t in 'CR' for n in range(1,25)]
assert [u['id'] for u in units] == ids and len(chapters) == 12
assert len(bridges) == len({b['id'] for b in bridges}) == 58
assert all(i in ids for b in bridges for i in b['units'])

def cmd(name,*fields):
    return '\\'+name+''.join('{'+re.sub(r'([#%&_$])',r'\\\1',s)+'}' for s in fields)+'\n'

preamble = r"""
\documentclass[11pt,a4paper]{article}
\usepackage[margin=18mm,top=22mm,bottom=22mm,headheight=16pt,headsep=8pt,footskip=23pt]{geometry}
\usepackage{xeCJK,fontspec,xcolor,fancyhdr,hyperref}
\xeCJKDeclareCharClass{Default}{"2018,"2019,"201C,"201D}
\setmainfont{TeX Gyre Pagella}
\setsansfont{TeX Gyre Heros}
\IfFontExistsTF{Microsoft JhengHei}{\def\Han{Microsoft JhengHei}}{%
 \IfFontExistsTF{Noto Sans CJK TC}{\def\Han{Noto Sans CJK TC}}{\def\Han{FandolHei-Regular}}}
\setCJKmainfont{\Han}[AutoFakeBold=1.5]
\setCJKsansfont{\Han}[AutoFakeBold=1.5]
\definecolor{ink}{HTML}{202C35}
\definecolor{sub}{HTML}{425660}
\definecolor{wine}{HTML}{7A1E3A}
\definecolor{sea}{HTML}{12585A}
\definecolor{rulecolor}{HTML}{D3D8D6}
\definecolor{navy}{HTML}{274360}
\colorlet{accent}{wine}
\hypersetup{unicode=true,hidelinks,pdftitle={論文寫作 / Writing a modeling paper}}
\pagestyle{fancy}\fancyhf{}
\fancyhead[L]{\small\sffamily\bfseries\color{sub}數學建模班\quad / \quad Mathematical Modeling}
\fancyhead[R]{\small\sffamily\color{sub}論文寫作 \quad Paper writing}
\fancyfoot[L]{\hyperlink{start}{\sffamily\small\color{accent}課程指南 \enspace / \enspace Course guide}}
\fancyfoot[R]{\small\sffamily\bfseries\color{accent}\thepage\enspace / \enspace 14}
\renewcommand{\headrulewidth}{.5pt}
\renewcommand{\footrulewidth}{.5pt}
\setlength{\parindent}{0pt}
\setlength{\parskip}{0pt}
\setlength{\emergencystretch}{3em}
\hyphenpenalty=10000
\newcommand{\heading}[5]{
 \colorlet{accent}{#1}
 \pdfbookmark[0]{#3 / #4 / #5}{#2}
 \hypertarget{#2}{}{\Large\sffamily\bfseries\color{accent}#3\hfill{\normalsize #5}\par}
 \vspace{1mm}{\large\color{sub}#4\par}\vspace{3mm}}
\newcommand{\chapterbar}[3]{\par\begingroup\setlength{\fboxsep}{2.2mm}
 \noindent\colorbox{accent!8}{\parbox{\dimexpr\linewidth-2\fboxsep\relax}{\sffamily\bfseries\color{accent}#1\quad #2 \hfill\small #3}}\endgroup\par}
\newcommand{\english}[1]{\vspace{1mm}{\rmfamily\color{sub}\fontsize{10.5}{13.2}\selectfont #1\par}}
\newcommand{\unitrow}[5]{\vfill
 \noindent\begin{minipage}[t]{.083\linewidth}\hypertarget{#1}{}{\sffamily\bfseries\color{accent}#1}\end{minipage}%
 \begin{minipage}[t]{.309\linewidth}\raggedright\sffamily\fontsize{10.5}{13.7}\selectfont\bfseries #2\par\normalfont\english{#3}\end{minipage}\hfill
 \begin{minipage}[t]{.58\linewidth}\raggedright\sffamily\fontsize{10.5}{13.7}\selectfont #4\par\english{#5}\end{minipage}\par}
\newcommand{\code}[2]{\hyperlink{#1}{\sffamily\bfseries\color{#2}#1}}
\newcommand{\bridge}[4]{\vfill
 \begin{minipage}[t]{.09\linewidth}{\sffamily\bfseries\color{navy}#1}\end{minipage}%
 \begin{minipage}[t]{.676\linewidth}\raggedright\sffamily\fontsize{10.5}{13.2}\selectfont #2\par\english{#3}\end{minipage}\hfill
 \begin{minipage}[t]{.20\linewidth}\raggedright\small #4\end{minipage}\par}
\newcommand{\sectionline}[4]{\vfill
 {\sffamily\bfseries\color{accent}\large #1\quad\normalsize #2\par}
 \vspace{2mm}{\sffamily #3\par}\vspace{1mm}{\color{sub}#4\par}}
\newcommand{\jump}[3]{\hyperlink{#1}{{\sffamily\bfseries\color{accent}#2\hfill #3}}\par}
\begin{document}\color{ink}\raggedright
"""
start = r"""
\heading{wine}{start}{論文寫作}{Writing a modeling paper}{C01–R24}
\vspace{1mm}
{\sffamily\bfseries\LARGE 由一句英文到一篇論文\par}
\vspace{2mm}
{\Large\color{sub}From one sentence to a full paper\par}
\sectionline{第一層}{Competition papers}{從 C01 開始。先讀例子，試改一句英文，再按題目寫自己的段落。無須編程經驗。個人分章練習完成後，與隊友選定同一道題目，合寫英文全文。}{Start at C01. Read the example, revise one sentence and try the task in English. No coding experience is needed. Practise the sections individually before combining them into one team paper on a single problem.}
\sectionline{第二層}{Research articles}{由 R01 延伸賽題或另開專題。已有可核對結果的同學可直接從 R17 寫起，再補齊文獻、比較條件及限制。完成真實研究和英文論文後，由導師另評估投稿潛力。}{Extend a contest question or choose a new topic at R01. If you already have verifiable results, enter at R17 and check the literature, comparison conditions and limitations as you write. A mentor assesses publication potential separately.}
\sectionline{接續建模課}{Continue a modeling lesson}{在目錄搜尋課號，或在建模課按「英文寫作」。例如由 9.5 進入 C15，或直接開 C15 的義賣題，兩個入口可在同一瀏覽器接續同一份稿。}{Search the directory by lesson number or follow the writing link in a modeling lesson. Lesson 9.5 and the C15 bake sale share the same draft in the same browser.}
\vfill\chapterbar{PDF}{按下列項目跳頁}{Select a section}
\vspace{3mm}\jump{C01page}{建模比賽論文 \quad Competition syllabus}{2–4}
\vspace{2mm}\jump{R01page}{科研與學術論文 \quad Research syllabus}{5–7}
\vspace{2mm}\jump{work}{評核與交稿 \quad Assessment and handoff}{8}
\vspace{2mm}\jump{index1}{建模課號對照 \quad Modeling lesson index}{9–14}
"""
work = r"""
\heading{sea}{work}{評核與交稿}{Assessment and handoff}{C + R}
\sectionline{個人分章稿}{Individual sections}{各章保留英文初稿、核對結果、同伴意見、修訂稿與修改理由。未有隊友時可先自測，另記待互評項目。建模第 13 章須驗證、交分章稿及互評修訂。個人全文和雙語全文挑戰均為選修。}{Keep the first draft, checks, feedback, revision and reasons for each section. Label self-checks and flag outstanding peer review. Chapter 13 requires validation, sections and peer revision. A solo paper and the full bilingual challenge are optional.}
\sectionline{比賽團隊稿}{Team competition paper}{用同一版資料合寫完整英文論文。請非作者由原始資料重算一個摘要數值，核對圖表、假設、限制和行動建議。記錄分工及答辯後修訂。建模 15.2 另須核對雙語摘要。}{Use one input version. Ask a teammate who did not write the section to reproduce a summary value from the raw data. Check figures, assumptions, limits and advice. Record roles and post-defence edits. Modeling lesson 15.2 also calls for both summaries.}
\sectionline{科研成果}{Study and article}{提交實際研究、英文全文、可核對的證據與審稿回覆練習。說清楚研究問題、文獻缺口、比較或證明和結論界限。可信的負面結果亦可達標。完成課程、導師建議及實際投稿分開記錄。}{Submit a real study, a complete English article, traceable evidence and a practice response to reviewers. Explain the question, gap, comparison or proof, and limits of inference. Sound negative findings count. Record completion, mentor advice and submission separately.}
\sectionline{私人備份}{Private backup}{每次只下載目前稿件的 JSON，內含初稿和評語。清除瀏覽器資料或轉換裝置前，逐一備份要保留的版本。回到同一單元，預覽後以副本匯入。}{Download a JSON backup for each version before clearing browser data or switching devices. It contains private drafts and comments. Preview it in the same writing unit and import a copy.}
\sectionline{交給隊友}{Share the revision}{在修訂稿選段，填上圖表來源及適用條件。未選段會用整份修訂稿。核對預覽後複製或下載 TXT，貼到共用 Word 或 LaTeX 稿。}{Select a passage in the revision or use the whole revision. Add the source and conditions. Check the preview, then copy or download the TXT for your shared Word or LaTeX manuscript.}
"""

def compose():
    pages = [start]
    checks = [['Writing a modeling paper']]
    for i in range(0,48,8):
        track = units[i]['id'][0]
        labels = ('wine','建模比賽論文','Competition syllabus') if track=='C' else ('sea','科研與學術論文','Research syllabus')
        page = cmd('heading',labels[0],ids[i]+'page',*labels[1:],ids[i]+'–'+ids[i+7])
        fields = []
        for n in range(i,i+8):
            if n%4==0:
                if i!=n:
                    page+=r'\vfill'
                page+=cmd('chapterbar',track+str(n//4%6+1),*chapters[n//4])
                fields.extend(chapters[n//4])
            unit = units[n]
            args = [unit['id'],*unit['title'],*unit['aim']]
            page+=cmd('unitrow',*args)
            fields.extend(args)
        pages.append(page)
        checks.append(fields)
    pages.append(work)
    checks.append(['Assessment and handoff','Private backup','Share the revision'])
    edges = [1,4,6,8,10,12,16]
    for lo,hi in zip(edges,edges[1:]):
        rows=[b for b in bridges if lo<=int(b['id'].split('.')[0])<hi]
        page = cmd('heading','navy','index'+str(lo),'建模課號對照','Modeling lesson index',rows[0]['id']+'–'+rows[-1]['id'])
        page+=cmd('chapterbar','課號','寫作練習 · Writing task','按單元跳頁 · Select a code')
        fields = []
        for b in rows:
            tags=r'\enspace '.join(r'\code{'+u+'}{'+('wine' if u[0]=='C' else 'sea')+'}' for u in b['units'])
            page+=cmd('bridge',b['id'],*b['bridge'],tags)
            fields.extend([b['id'],*b['bridge'],*b['units']])
        pages.append(page)
        checks.append(fields)
    return preamble+'\n\\clearpage\n'.join(pages)+r'\end{document}',checks

def norm(text):
    return re.sub(r'[\W_]+','',unicodedata.normalize('NFKC',text).lower())

def build(folder):
    tex, checks = compose()
    (folder/'guide.tex').write_text(tex,encoding='utf-8')
    for _ in range(2):
        run=subprocess.run(['xelatex','-no-shell-escape','-interaction=nonstopmode','-halt-on-error','guide.tex'],cwd=folder,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
        if run.returncode:
            raise RuntimeError(run.stdout.decode('utf-8',errors='replace')[-1200:])
    log=(folder/'guide.log').read_text('utf-8',errors='replace')
    pdf=folder/'guide.pdf'
    pages=subprocess.check_output(['pdftotext','-enc','UTF-8','-raw',str(pdf),'-']).decode('utf-8').rstrip().split('\f')
    warnings=[s for s in log.splitlines() if any(k in s for k in ('Overfull','Missing character','LaTeX Error','undefined references'))]
    assert not warnings and len(pages)==len(checks)==14,(len(pages),warnings)
    for n,(text,fields) in enumerate(zip(pages,checks),1):
        for item in fields:
            assert norm(item) in norm(text),(n,item)
    OUT.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(pdf,OUT)
    print('14 pages verified, 48 units, 58 bridges,',sum(len(b['units']) for b in bridges),'writing links')

if __name__=='__main__':
    with tempfile.TemporaryDirectory() as folder:
        build(Path(folder))
