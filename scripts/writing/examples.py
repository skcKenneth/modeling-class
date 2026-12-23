"""Typeset and check the two annotated teaching papers, with XeLaTeX and Poppler.

Run python scripts/writing/examples.py [--preview] from the repository root.
The optional previews and all TeX intermediates live outside the repository.
"""
import argparse
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import unicodedata

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT.parent / 'modeling-writing-qa/beginner/papers'
OUT = ROOT / 'public/writing'
SITE = 'https://skckenneth.github.io/modeling-class/'
COURSE = SITE + 'writing/'
TRACKS = {
    'C': ('competition', 'planetarium.csv', '建模比賽論文', 'Competition paper', 'wine'),
    'R': ('research', 'energy-v1.csv', '學術論文', 'Research article', 'sea'),
}
# Section numbers start at zero. The brief and the writing exercise frame the paper.
PAGES = {
    'C': [
        ('由問題到決定', 'The decision', (0, 1)),
        ('由入場人數到淨分', 'Building and checking the model', (2, 3, 4)),
        ('八個方案的取捨', 'Comparing the eight plans', (5, 6, 7)),
        ('重算、短箋與答辯', 'Reproduction, memo and response', (8, 9, 10)),
    ],
    'R': [
        ('研究問題與摘要', 'The research question', (0, 1)),
        ('文獻、資料與方法', 'From prior work to a test', (2, 3, 4, 5)),
        ('平均數與反例', 'Averages and exceptions', (6, 7)),
        ('結論與重現步驟', 'Conclusion and reproduction', (8, 9, 10)),
    ],
}
EXERCISE = {
    'C': (
        '遮住短箋。假如館長最重視免退補，仍可安排一人改期，按原來機會應售多少張票？用兩句英文寫下建議和代價，再對照第 3 頁。',
        'Cover the memo. The director wants to avoid compensation and can rebook one visitor. Under the original probabilities, what limit would you set? Write two sentences giving your advice and its cost, then check page 3.',
    ),
    'R': (
        '遮住摘要。用第 3 頁的表格寫兩句英文，先比較四天的平均誤差，再點出一日例外。標明單位和模擬資料的範圍，然後回到第 1 頁核對。',
        'Cover the abstract. Use the table on page 3 to compare the four-day averages in one sentence and give a daily exception in another. Include units and the scope of the simulation, then check page 1.',
    ),
}
SENTENCE = (
    '用全退補方案 F 試寫另一行。若售 12 張而有 1 人缺席，11 人到場，1 人要退補。用 With 起句交代情境，再寫誰要退補和剩下的分數。試把右方的句式改用於無人缺席的情境。',
    'With 12 tickets sold and one buyer absent, one visitor receives compensation, leaving 90 points. Check the sentence against 12 × 9 − 18 = 90. Start with “With” again and rewrite it for a full turnout under F.',
)

PREAMBLE = r"""
\documentclass[11pt,a4paper]{article}
\usepackage[margin=18mm,top=22mm,bottom=22mm,headheight=16pt,headsep=9pt,footskip=24pt]{geometry}
\usepackage{lmodern,xeCJK,fontspec,booktabs,fancyhdr,tikz,hyperref}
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
\definecolor{ruleAcolor}{HTML}{0B6563}
\definecolor{ruleBcolor}{HTML}{852D49}
\definecolor{hair}{HTML}{CBD5D6}
\setlength{\parskip}{0pt}
\setlength{\parindent}{0pt}
\setlength{\emergencystretch}{2em}
\hyphenpenalty=10000
\pagestyle{fancy}\fancyhf{}
\renewcommand{\headrulewidth}{.5pt}
\renewcommand{\footrulewidth}{.5pt}
\newcommand{\setup}[6]{
  \colorlet{accent}{#1}
  \hypersetup{unicode=true,hidelinks,pdftitle={#2},pdfauthor={Mathematical Modeling}}
  \fancyhead[L]{\sffamily\small\bfseries\color{sub}數學建模班\quad / \quad Mathematical Modeling}
  \fancyhead[R]{\sffamily\small\color{accent}#3 \quad / \quad #4}
  \fancyfoot[L]{\sffamily\small\bfseries\color{accent}\href{#5}{網上範文\enspace Online paper}\quad
    \href{#6}{寫作課程\enspace Writing course}}
  \fancyfoot[R]{\sffamily\small\bfseries\color{accent}\thepage\enspace / \enspace 4}}
\newcommand{\pagehead}[2]{
  \pdfbookmark[0]{#1 / #2}{part\thepage}
  {\sffamily\bfseries\color{accent}\fontsize{16}{21}\selectfont #2\hfill
   \fontsize{12}{15}\selectfont #1\par}}
\newcommand{\hero}[1]{{\raggedright\bfseries\fontsize{22}{27}\selectfont #1\par}}
\newcommand{\hairline}{\par{\color{hair}\hrule height .5pt}\vspace{3mm}}
\newcommand{\boxpair}[3]{
  \par\begingroup\setlength{\fboxsep}{3.5mm}
  \colorbox{accent!6}{\begin{minipage}{\dimexpr\linewidth-2\fboxsep}
    \sffamily\raggedright
    {\bfseries\color{accent}\fontsize{10.5}{14}\selectfont #1\par}\vspace{2mm}
    \begin{minipage}[t]{.455\linewidth}\raggedright\fontsize{10.4}{15.1}\selectfont #2\end{minipage}\hfill
    \begin{minipage}[t]{.515\linewidth}\raggedright\fontsize{10.1}{13.4}\selectfont #3\end{minipage}
  \end{minipage}}\par\endgroup}
\newcommand{\pair}[5]{
  \hairline
  \begin{minipage}[t]{.613\linewidth}
    \raggedright
    {\sffamily\bfseries\color{accent}\fontsize{13}{16}\selectfont #1\par}
    \vspace{2mm}\fontsize{11.3}{15.4}\selectfont #2
  \end{minipage}\hfill
  \begin{minipage}[t]{.348\linewidth}
    \raggedright\sffamily
    {\fontsize{10.2}{13}\selectfont\bfseries\color{accent}#3\par}
    \vspace{2mm}\color{sub}
    {\fontsize{10.1}{14.5}\selectfont #4\par}
    \vspace{1.7mm}{\fontsize{9.7}{13.1}\selectfont #5\par}
  \end{minipage}\par}
\newcommand{\captionline}[2]{
  {\sffamily\raggedright\color{sub}\fontsize{10}{13.1}\selectfont
  \textbf{\color{accent}#1}\enspace #2\par}}
\newcommand{\files}[2]{
  \sffamily\color{accent}\small
  \textbf{下載數據\enspace Download data}\enspace \href{#1}{#2}\par}
"""


def tex(s):
    return re.sub(r'([#%&_{}$])', r'\\\1', s).replace('−', r'\(-\)').replace('×', r'\(\times\)')


def macro(command, *args):
    return '\\' + command + ''.join('{' + arg + '}' for arg in args) + '\n'


def paragraph(text):
    result = []
    for line in text.splitlines():
        def href(match):
            url = match.group()
            return r'\par{\sffamily\small\color{accent}\href{' + url + '}{' + url + '}}'
        escaped = re.sub(r'https://\S+', href, tex(line))
        for expression in ('x = max(0, n − a − 10)', 'r = min(1, x)', 'c = x − r', '9n − 6r − 18c',
                           '0.35 × 81 + 0.40 × 99 + 0.25 × 99 = 92.7'):
            escaped = escaped.replace(tex(expression), r'\mbox{' + tex(expression) + '}')
        result.append(escaped)
    return r'\par\vspace{1.6mm}'.join(result)


def unit_url(unit):
    return COURSE + unit.lower() + '/'


def body(section):
    links = r'\enspace '.join(r'\href{' + unit_url(u) + '}{' + u + '}' for u in section['units'])
    return macro('pair', tex(section['heading']), paragraph(section['text']), links,
                 *map(tex, section['note']))


def caption(line):
    name, content = line.split('. ', 1)
    return macro('captionline', tex(name + '.'), tex(content))


def table(section):
    columns, *rows = section['table']
    buf = [caption(section['caption']), r'\vspace{1mm}\begingroup\sffamily\fontsize{10.5}{13.2}\selectfont',
           r'\renewcommand{\arraystretch}{1.17}',
           r'\begin{tabular*}{\linewidth}{@{\extracolsep{\fill}}' + 'c' * len(columns) + '@{}}',
           r'\toprule', ' & '.join(r'\textbf{' + tex(c) + '}' for c in columns) + r'\\\midrule']
    for i, row in enumerate(rows):
        if 'Policy' in columns and i and rows[i - 1][1] != row[1]:
            buf.append(r'\midrule')
        buf.append(' & '.join(map(tex, row)) + r'\\')
    buf.append(r'\bottomrule\end{tabular*}\par\endgroup')
    return '\n'.join(buf)


def plot(section):
    # Match the axes, shapes and colors of WritingExhibit. Leave A open in print
    # so the two symbols remain distinct in grayscale.
    exhibits = json.loads((ROOT / 'src/data/writing/exhibits.json').read_text('utf-8-sig'))
    rows = [[d, a, b] for d, _, _, _, a, b in section['table'][1:]]
    if rows != exhibits['R18']['rows'][1:]:
        raise ValueError('The paper and R18 must show the same paired errors')
    buf = [r"""\begingroup\centering\sffamily\fontsize{10}{12}\selectfont
\begin{tikzpicture}[x=1mm,y=1mm,every node/.style={inner sep=1.2pt}]
  \newcommand{\ruleA}[2]{\draw[ruleAcolor,line width=1.1pt,fill=white] (#1,#2) circle[radius=1.45mm];}
  \newcommand{\ruleB}[2]{\fill[ruleBcolor] (#1,#2) ++(0,1.95) -- ++(1.95,-1.95)
                        -- ++(-1.95,-1.95) -- ++(-1.95,1.95) -- cycle;}
  \node[anchor=west] at (-6,42) {\textbf{Absolute error (kWh)}};
  \ruleA{84}{42}\node[anchor=west] at (87,42) {Rule A};
  \ruleB{110}{42}\node[anchor=west] at (113,42) {Rule B};
  \foreach \t in {0,...,6} {
    \draw[hair,line width=.5pt] (0,\t*6) -- (128,\t*6);
    \node[anchor=east] at (-3,\t*6) {\t};
  }
  \draw[sub,line width=.65pt] (0,0) -- (128,0);"""]
    for i, (day, a, b) in enumerate(rows):
        x, y, z = 16 + 32 * i, 6 * int(a), 6 * int(b)
        buf.append(rf"""\node at ({x},-4) {{Day {day}}};
  \draw[sub,line width=1pt] ({x},{y}) -- ({x},{z});
  \ruleA{{{x}}}{{{y}}}\ruleB{{{x}}}{{{z}}}""")
    buf += [r'\end{tikzpicture}\par\endgroup\vspace{1.5mm}', caption(section['figure'])]
    return '\n'.join(buf)


def compose(key, paper):
    slug, csv, zh, en, color = TRACKS[key]
    url = COURSE + 'paper/' + slug + '/'
    data = COURSE + 'data/' + csv
    opening = [
        PREAMBLE, macro('setup', color, tex(paper['title']), zh, en, url, COURSE),
        r'\begin{document}\color{ink}\raggedright',
    ]
    pages = []
    for n, (name, title, indices) in enumerate(PAGES[key], 1):
        if n == 1:
            title_text = tex(paper['title']).replace(' a ten-seat', r'\\a ten-seat')
            parts = [
                r'\pdfbookmark[0]{' + tex(name + ' / ' + title) + '}{part1}' +
                macro('hero', title_text),
                macro('boxpair', r'教學模擬題\quad / \quad Teaching brief',
                      *map(tex, paper['brief'])) +
                r'\vspace{1.5mm}{' + macro('files', data, tex(data.removeprefix('https://'))) + '}',
                r'{\sffamily\color{sub}\fontsize{10.1}{13.5}\selectfont '
                r'左欄讀英文範文，右欄看寫作提示。點選課號回到練習。\par '
                r'Read the paper on the left and the writing notes on the right. Select a lesson code for practice.\par}',
            ]
        else:
            parts = [macro('pagehead', tex(name), tex(title))]
        for i in indices:
            section = paper['sections'][i]
            parts.append(body(section))
            if 'table' in section:
                parts.append(table(section))
            if 'figure' in section:
                parts.append(plot(section))
            if key == 'C' and i == 8:
                parts[-1] += (
                    r'\vspace{1.5mm}{\sffamily\small\bfseries\color{accent}\href{' +
                    SITE + r'core/unit/15.1/}{原題\enspace / \enspace Foundations 15.1}\par}'
                )
        if n == 2 and key == 'C':
            parts.append(macro('boxpair', r'由算式寫成句子\quad / \quad Turn the calculation into a sentence',
                               *map(tex, SENTENCE)))
        if n == 4:
            parts.append(macro('boxpair', r'換你試寫\quad / \quad Your turn', *map(tex, EXERCISE[key])))
        pages.append('\n\\vspace{3mm}\\vfill\n'.join(parts) + r'\par\vspace*{3mm}')
    return '\n'.join(opening) + '\n\\newpage\n'.join(pages) + '\n\\end{document}\n'


def normalize(text):
    return ''.join(c for c in unicodedata.normalize('NFKC', text) if c.isalnum())


def inspect(pdf, key, paper):
    """Check that all content survived typesetting, including notes and links."""
    raw = subprocess.check_output(['pdftotext', '-raw', '-enc', 'UTF-8', pdf, '-']).decode('utf-8')
    pages = [normalize(page) for page in raw.split('\f') if page.strip()]
    if len(pages) != 4:
        raise ValueError(f'{pdf} has {len(pages)} pages instead of 4')
    slug, csv, *_ = TRACKS[key]
    urls = {COURSE, COURSE + 'paper/' + slug + '/', COURSE + 'data/' + csv}
    if key == 'C':
        urls.add(SITE + 'core/unit/15.1/')
    for page, (_, _, indices) in enumerate(PAGES[key]):
        required = [paper['title'], *paper['brief']] if page == 0 else []
        if page == 1 and key == 'C':
            required.extend(SENTENCE)
        if page == 3:
            required.extend(EXERCISE[key])
        for i in indices:
            s = paper['sections'][i]
            required.extend([s['heading'], s['text'], *s['note'], s.get('caption', ''), s.get('figure', '')])
            required.extend(' '.join(row) for row in s.get('table', []))
            urls.update(unit_url(unit) for unit in s['units'])
            urls.update(re.findall(r'https://\S+', s['text']))
        for phrase in required:
            if normalize(phrase) not in pages[page]:
                raise ValueError(f'{pdf.name} page {page + 1} missing {phrase[:65]!r}')
    links = subprocess.check_output(['pdfinfo', '-url', pdf]).decode('utf-8')
    missing = urls - set(links.split())
    if missing:
        raise ValueError(f'{pdf.name} missing links {missing}')
    print(f'{pdf.name} passed 4 pages, all text, all table rows and {len(urls)} distinct URLs')


def render(key, paper, preview):
    work = WORK / key
    work.mkdir(parents=True, exist_ok=True)
    name = TRACKS[key][0] + '-example'
    source = work / (name + '.tex')
    pdf = source.with_suffix('.pdf')
    source.write_text(compose(key, paper), encoding='utf-8')
    for _ in range(2):
        run = subprocess.run(
            ['xelatex', '-no-shell-escape', '-halt-on-error', '-interaction=nonstopmode', source.name],
            cwd=work, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
        )
        if run.returncode:
            raise RuntimeError(run.stdout[-1500:].decode('utf-8', errors='replace'))
    log = source.with_suffix('.log').read_text('utf-8', errors='replace')
    failures = [line for line in log.splitlines()
                if re.search(r'Overfull |Missing character:|^! |LaTeX Font Warning:', line)]
    if failures:
        raise RuntimeError('\n'.join(failures[:12]))
    inspect(pdf, key, paper)
    if preview:
        subprocess.run(['pdftoppm', '-png', '-scale-to', '1080', pdf.name, 'page'], cwd=work, check=True)
    return pdf


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--preview', action='store_true', help='Also render PNGs for visual inspection')
    options = parser.parse_args()
    subprocess.run([sys.executable, Path(__file__).with_name('example-check.py')], check=True)
    papers = json.loads((ROOT / 'src/data/writing/paper-examples.json').read_text('utf-8-sig'))
    pdfs = [render(key, papers[key], options.preview) for key in TRACKS]
    for pdf in pdfs:
        shutil.copyfile(pdf, OUT / pdf.name)


if __name__ == '__main__':
    main()
