"""Collect student documents and an offline index. Only named student files enter the ZIP."""
from html import escape
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import json
import argparse
import re

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT/'src/data/writing'
MATERIAL = ROOT/'public/writing'

def read(name):
    return json.loads((DATA/(name+'.json')).read_text(encoding='utf-8-sig'))

def render():
    chapters = read('chapters')
    lessons = read('competition') + read('research')
    files = {}
    def doc(name, text):
        files[name] = (MATERIAL/name).read_bytes()
        return f'<a href="{escape(name)}">{escape(text)}</a>'

    parts = ['''<!doctype html><html lang="zh-Hant"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>英文論文寫作 · Paper writing</title>
<style>
body{max-width:980px;margin:0 auto;padding:4vw;color:#263638;background:#faf9f5;font:17px/1.6 system-ui,sans-serif}
header,h2,h3{color:var(--ink)}h1,h2{font-family:Georgia,"PMingLiU",serif}
header{border-top:5px solid;padding-top:12px}h1{font-size:clamp(2rem,5vw,3.5rem);line-height:1.2;margin:.4em 0}
h2{font-size:1.9rem;margin:2.1em 0 .4em}h3{margin:0 0 .45rem}
article{border-top:1px solid #c9c9bb;padding:1.3em 0}
small{display:block;color:#425662;font-size:.92em}
body{--ink:#76203d}#research{--ink:#0b5a5c}
a{color:var(--ink);font-weight:600;text-underline-offset:.22em;display:inline-block;margin:.3em 1.3em .3em 0}
a:hover{color:#18242d}a:focus{outline:3px solid #9b7941}
summary{cursor:pointer;color:var(--ink);padding:.55em 0}
li{margin:.6em 0}ul{padding-inline-start:1.2rem}p{max-width:80ch}
</style><header>數學建模班　/　Mathematical Modeling
<h1>英文論文寫作<small lang="en">Writing a modeling paper</small></h1>
<p>請先解壓整個教材包。從 C01 開始練英文，有研究結果可直入 R17。網站提供儲稿及互評功能。這份目錄可離線開啟教材。<small lang="en">Extract the whole folder. Start at C01 or bring existing results to R17. Use the website to save drafts and record feedback. The documents here work offline.</small></p>''',
             doc('project-notes.pdf','換題與研究紀錄 · Project sheets'),
             doc('solo-workbook.pdf','無答案自修練習冊 · Independent workbook'),
             doc('data/attendance-worksheet.csv','天象館空白計算表 · Planetarium worksheet'),
             doc('course-guide.pdf','課程指南與 58 課對照表 · Course guide and lesson map'),
             '<a href="#competition">比賽 · Competition</a><a href="#research">科研 · Research</a><a href="#sources">原文 · Readings</a></header>']
    for i,(slug,track,title,desc) in enumerate([
        ('competition','C','建模比賽論文 · Competition papers','個人分章練習，團隊完成英語論文。<small lang="en">Practise each section individually and submit one English paper as a team.</small>'),
        ('research','R','科研與學術論文 · Research articles','延伸賽題或另開專題。寫出可核對的英文研究論文，再與導師討論投稿。<small lang="en">Extend a contest problem or start a new study. Complete a verifiable paper and discuss submission separately.</small>')]):
        parts += [f'<section id="{slug}"><h2>{title}</h2><p>{desc}</p>',
                  doc(slug+'-example.pdf','英文範文導讀 · Annotated paper'),
                  doc('data/'+('planetarium' if i==0 else 'energy-v1')+'.csv','練習數據 · CSV'),
                  doc('templates/'+slug+'.docx','論文範本 · Word'),
                  doc('templates/'+slug+'-overleaf.zip','Overleaf · ZIP'),
                  doc('templates/'+slug+'.pdf','預覽 · PDF'),
                  '<p>先複製範本，移除提示及練習數據。LaTeX 選用 XeLaTeX。<small lang="en">Work on a copy. Replace sample data and remove prompts. Use XeLaTeX for the TeX version.</small></p>']
        for n in range(6):
            code=track+str(n+1)
            pair=chapters[6*i+n]
            path='packs/'+code
            parts += [f'<article><h3>{code}　{escape(pair[0])}<small lang="en">{escape(pair[1])}</small></h3>',
                      doc(path+'-notes.pdf','講義 · Notes'),doc(path+'-beamer.pdf','投影片 · Beamer'),doc(path+'-source.zip','原檔 · TeX'),
                      '<details><summary>本章四課 · Four units</summary><ul>']
            for u in lessons[24*i+4*n:24*i+4*n+4]:
                parts += [f'<li><b>{u["id"]}　{escape(u["title"][0])}</b>　{escape(u["aim"][0])}<small lang="en">{escape(u["title"][1])} · {escape(u["aim"][1])}</small></li>']
            parts += ['</ul></details></article>']
        parts += ['</section>']
    parts += ['<section id="sources"><h2>指定閱讀 · Source papers</h2><p>閱讀原文須連線，部分文章或需機構權限。<small lang="en">Original articles require internet access. Some may require a subscription.</small></p>']
    parts+=['<details><summary>完成後再看 · Simulated learner papers after practice</summary>',
            doc('trial/papers.zip','兩份試做稿和重算檔 · Both papers and rerun files'),'</details>']
    for p in read('readings'):
        parts += [f'<article><b>{escape(p["label"])}　{escape(p["where"])}</b><br>',
                  f'<a href="{escape(p["href"])}">{escape(" · ".join(p["title"]))} ↗</a>']
        for key,title in [('award','官方紀錄 · Outstanding'),('doi','DOI'),('preprint','預印本 · Preprint')]:
            if p.get(key):
                parts += [f'<a href="{escape(p[key])}">{title} ↗</a>']
        parts += [f'<p>{escape(p["guide"][0])}<small lang="en">{escape(p["guide"][1])}</small></p></article>']
    html='\n'.join(parts+['</section></html>'])
    assert {link for link in re.findall('href="([^"]+)"', html) if not link.startswith(('#','https://'))} == set(files)
    assert len(files)==51
    files['00-START.html']=html.encode('utf-8')
    return files

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('archive', type=Path)
    dest=parser.parse_args().archive.resolve()
    if dest.suffix!='.zip' or (ROOT/'public') in dest.parents:
        raise ValueError('Use a .zip destination outside public/')
    data=render()
    dest.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(dest, 'w') as z:
        for path,body in sorted(data.items()):
            z.writestr(ZipInfo(path),body,compress_type=ZIP_DEFLATED)
    with ZipFile(dest) as z:
        assert z.testzip() is None and sorted(z.namelist())==sorted(data)
        assert all(z.read(path)==body for path,body in data.items())
    print(dest,len(data),'files verified')
