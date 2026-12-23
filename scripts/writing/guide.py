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
milestones = load('milestones')
bridges = load('links')
ids = [f'{t}{n:02}' for t in 'CR' for n in range(1,25)]
assert [u['id'] for u in units] == ids and len(chapters) == len(milestones) == 12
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
\fancyfoot[R]{\small\sffamily\bfseries\color{accent}\thepage\enspace / \enspace 17}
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
\newcommand{\online}[2]{\href{https://skckenneth.github.io/modeling-class/writing/#1}{\sffamily\bfseries\color{accent}#2}}
\newcommand{\unitrow}[6]{\vfill
 \noindent\begin{minipage}[t]{.083\linewidth}\hypertarget{#1}{}\online{#6/}{#1}\end{minipage}%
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
\newcommand{\milestone}[6]{\vfill
 {\sffamily\bfseries\color{accent}\hyperlink{#1}{#1–#2}\quad #3\hfill #4\par}
 \vspace{1.5mm}{\sffamily\fontsize{10.5}{13.7}\selectfont #5\par}\english{#6}}
\begin{document}\color{ink}\raggedright
"""
start = r"""
\heading{wine}{start}{論文寫作}{Writing a modeling paper}{C01–R24}
\vspace{1mm}
{\sffamily\bfseries\LARGE 由一句英文到一篇論文\par}
\vspace{2mm}
{\Large\color{sub}From one sentence to a full paper\par}
\sectionline{第一層}{Competition papers}{由 \online{c01/}{C01} 起沿用一個賽題，可選建模 15.1 的天象館。先試選一句，讀解釋，再用英文句框起筆。練完短題，把寫法用在自己的賽題。保留個人分章稿，再合寫團隊英文全文。無須編程經驗。}{Keep one problem from C01, such as the planetarium in 15.1. Make a choice, read the explanation and try the sentence frame. Apply the lesson to your own problem. Keep individual drafts and write one team paper. No coding experience is needed.}
\sectionline{第二層}{Research articles}{由 \online{r01/}{R01} 延伸賽題或另開研究，逐課累積同一項研究的證據。已有可核對結果可從 \online{r17/?case=results}{R17} 寫起，補查文獻、方法和限制。完成真實研究及英文全文後，由導師另評估投稿潛力。}{At R01, extend the contest problem or start a new study. Build an evidence record for that project. With verifiable results, enter at R17 and review sources, methods and limits. A mentor assesses publication potential separately.}
\sectionline{接續建模課}{Continue a modeling lesson}{按第 2–7 頁課號打開網站，或按第 9–14 頁對照表跳回課綱。從建模 9.5 進入 C15，或直接選 C15 的義賣題，可在同一瀏覽器接續該題。}{Select a code on pages 2–7 to open a lesson online. Pages 9–14 link back to the syllabus. Modeling lesson 9.5 and the C15 bake sale share a draft in the same browser.}
\vfill\chapterbar{PDF}{按下列項目跳頁}{Select a section}
\vspace{3mm}\jump{C01page}{建模比賽論文 \quad Competition syllabus}{2–4}
\vspace{2mm}\jump{R01page}{科研與學術論文 \quad Research syllabus}{5–7}
\vspace{2mm}\jump{work}{評核與交稿 \quad Assessment and handoff}{8}
\vspace{2mm}\jump{index1}{建模課號對照 \quad Modeling lesson index}{9–14}
\vspace{2mm}\jump{portfolio}{範文與分章稿 \quad Examples and project drafts}{15}
\vspace{2mm}\jump{checkpointC}{每四課檢查一次 \quad Chapter checkpoints}{16–17}
"""
work = r"""
\heading{sea}{work}{評核與交稿}{Assessment and handoff}{C + R}
\sectionline{個人分章稿}{Individual sections}{各章保留英文初稿、核對結果、同伴意見、修訂稿與修改理由。未有隊友時可先自測，另記待互評項目。建模第 13 章須驗證、交分章稿及互評修訂。個人全文和雙語全文挑戰均為選修。}{Keep the first draft, checks, feedback, revision and reasons for each section. Label self-checks and flag outstanding peer review. Chapter 13 requires validation, sections and peer revision. A solo paper and the full bilingual challenge are optional.}
\sectionline{比賽團隊稿}{Team competition paper}{用同一版資料合寫完整英文論文和雙語摘要。由另一人從原始資料重算一個摘要數值，核對圖表、假設、限制和建議。附分工、指定附件及重跑步驟，保留答辯前後兩版。}{Use one input version for the English paper and both summaries. Ask a second reader to reproduce a summary value from the raw inputs. Check figures, assumptions, limits and advice. Attach roles, required files and rerun steps. Keep both versions after defence.}
\sectionline{科研成果}{Study and article}{提交實際研究、英文全文、可核對的證據與審稿回覆練習。說清楚研究問題、文獻缺口、比較或證明和結論界限。可信的負面結果亦可達標。完成課程、導師建議及實際投稿分開記錄。}{Submit a real study, a complete English article, traceable evidence and a practice response to reviewers. Explain the question, gap, comparison or proof, and limits of inference. Sound negative findings count. Record completion, mentor advice and submission separately.}
\sectionline{私人備份}{Private backup}{每次只下載目前稿件的 JSON，內含初稿和評語。清除瀏覽器資料或轉換裝置前，逐一備份要保留的版本。回到同一單元，預覽後以副本匯入。}{Download a JSON backup for each version before clearing browser data or switching devices. It contains private drafts and comments. Preview it in the same writing unit and import a copy.}
\sectionline{交給隊友}{Share the revision}{在修訂稿選段，填上圖表來源及適用條件。未選段會用整份修訂稿。核對預覽後複製或下載 TXT，貼到共用 Word 或 LaTeX 稿。}{Select a passage in the revision or use the whole revision. Add the source and conditions. Check the preview, then copy or download the TXT for your shared Word or LaTeX manuscript.}
"""

portfolio = r"""
\heading{wine}{portfolio}{範文與分章稿}{Examples and project drafts}{C + R}
\chapterbar{01}{先讀一段，再找它的證據}{Trace a claim to its source}
\sectionline{天象館售票}{Planetarium ticket sales}{先分清售票量和到場人數。找出一個售票量，按缺席情境核對兩種政策的得分，再看哪個結果寫入館長短箋。}{Choose a ticket count. Check the scores for both policies across attendance scenarios. Which result reached the director’s memo?}
\vspace{2mm}\online{paper/competition/}{比賽範文 / Annotated paper}\hfill\online{data/planetarium.csv}{數據 / CSV}\hfill\online{paper/competition/\#portfolio}{我的分章稿 / My drafts}\par
\sectionline{每日用電預測}{Daily energy forecasts}{用 V1 重算一日誤差，分清選方法與測試方法所用的日子。V1 是教學用模擬數列。正式研究須另交自己的證據。}{Use V1 to recalculate one error. Identify the days used for method selection and those used for testing. V1 is a simulated teaching series. Provide your own evidence for the research paper.}
\vspace{2mm}\online{paper/research/}{科研範文 / Annotated paper}\hfill\online{data/energy-v1.csv}{數據 / CSV}\hfill\online{paper/research/\#portfolio}{我的分章稿 / My drafts}\par
\vfill\chapterbar{02}{把各課修訂稿放在一起}{Collect your revisions}
\sectionline{沿用一個名稱}{Keep one project title}{短題和專題稿分開保留。每課在相同寫作路線和稿件範圍下使用同一個專題名稱。個人稿及團隊稿各自保存。每四課到「我的分章稿」逐份選取所需修訂稿。}{Keep practice separate. Use one title for each project in the same writing route and scope. Save individual and team drafts separately. Every four lessons, open My project drafts and select the revisions you want by hand.}
\sectionline{從選段到全文}{Edit the assembled text}{逐段核對資料版本和單位，刪去重複背景，補上過渡句、圖號和引文。把選好的文字放入 Word 或 LaTeX 範本。先按第 8 頁方法備份原稿。}{Back up the originals as on page 8. Check versions and units, remove repeated background and add transitions, figure numbers and citations. Move the selected passages into a Word or LaTeX template.}
\vfill\online{}{課程目錄 / Course directory}\hfill\online{\#templates}{論文範本 / Manuscript templates}\par
\vspace{1.8mm}每章四課，共 80 張投影片及 20 頁講義。\english{Each four-lesson chapter has 80 slides and 20 pages of notes.}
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
            page+=cmd('unitrow',*args,unit['id'].lower())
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
    pages.append(portfolio)
    checks.append(['Examples and project drafts','天象館售票','Daily energy forecasts','My drafts','80 slides','20 pages of notes'])
    for first, color, title, label in [(0,'wine','比賽論文章末檢查','Competition checkpoints'),
                                      (6,'sea','科研論文章末檢查','Research checkpoints')]:
        prefix = ids[first*4][0]
        page = cmd('heading',color,'checkpoint'+prefix,title,label,prefix+'01–'+prefix+'24')
        page += cmd('chapterbar','每四課','按課號回到課綱','Select a range to revisit the syllabus')
        fields = [label]
        for n in range(first,first+6):
            m = milestones[n]
            args = [ids[n*4],ids[n*4+3],*m['title'],*m['test']]
            page += cmd('milestone',*args)
            fields.extend(args)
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
    assert not warnings and len(pages)==len(checks)==17,(len(pages),warnings)
    for n,(text,fields) in enumerate(zip(pages,checks),1):
        for item in fields:
            assert norm(item) in norm(text),(n,item)
    OUT.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(pdf,OUT)
    print(len(pages),'pages verified, 48 units, 12 checkpoints, 58 bridges,',sum(len(b['units']) for b in bridges),'writing links')

if __name__=='__main__':
    with tempfile.TemporaryDirectory() as folder:
        build(Path(folder))
