"""Build both classroom starter manuscripts. Python 3 + python-docx, xlsxwriter, lxml and TeX Live.

Usage from the repo: python scripts/writing/templates.py
Compiles each ZIP in a fresh folder twice with XeLaTeX. The working files
remain outside the repository. No office applications, network or API calls.
"""
from pathlib import Path
from datetime import datetime
from io import BytesIO
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import argparse
import os
import re
import shutil
import subprocess
import tempfile

import xlsxwriter
from lxml import etree as ET
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Mm, Pt, RGBColor

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "public/writing/templates"
STAMP = datetime(2026, 1, 1)
INK, TEAL, NAVY = "172333", "00655C", "213B54"

def exhibition(research):
    """Declares the toy data and calculates every worked value once for both formats."""
    if research:
        errors = [(4, 1), (-2, -3), (3, 2)]
        differences = [abs(a)-abs(b) for b, a in errors]
        avg = [sum(abs(x[k]) for x in errors)/len(errors) for k in range(2)]
        assert avg == [3, 2] and differences == [-3, 1, -1]
        return dict(axis="Mean absolute error (min)", categories=["Baseline", "Candidate"],
                    values=avg, scale=4, interval=1, places=0,
                    header=["Case", "Baseline (min)", "Candidate (min)", "Difference (min)"],
                    rows=[[str(i), f"{b:+}", f"{a:+}", f"{diff:+}"] for i, ((b,a),diff) in enumerate(zip(errors,differences),1)],
                    caption="Teaching example. Signed errors and paired differences in absolute error.",
                    figcap="Mean absolute error across three illustrative cases. Smaller values favour the method.")
    limits = [4, 5, 6]
    values = [max(3*x+2*y for x in range(3) for y in range(4) if x+y <= h) for h in limits]
    rent = [1.5*(h-4) for h in limits]
    net = [a-b for a,b in zip(values,rent)]
    assert net == [10,10.5,9]
    return dict(axis="Net earnings ($)",categories=[f"{h} hours" for h in limits],
                values=net,scale=12,interval=3,places=2,
                header=["Hours", "Earnings ($)", "Extra rent ($)", "Net ($)"],
                rows=[[str(h),f"{v:.2f}",f"{r:.2f}",f"{n:.2f}"] for h,v,r,n in zip(limits,values,rent,net)],
                caption="Teaching example. Oven bookings at $1.50 per additional hour.",
                figcap="Net earnings for the three classroom options, after additional rent.")

def manuscript(res, word):
    """Keep the instructional voice separate from students' own editable manuscript fields."""
    def t(s): return ('text',s)
    def h(s): return ('heading',s)
    def g(en,zh): return ('guide',en,zh)
    setup = (g("Save a copy. Replace brackets, examples and the running header. Remove the Tutor Note paragraphs. Select the text and refresh fields in Word with Ctrl+A, then F9.",
               "另存副本，替換方括號、示例及頁首。刪除 Tutor Note 樣式的提示段落。在 Word 按 Ctrl+A 再按 F9 更新欄位。")
             if word else
             g("In main.tex replace all brackets, examples and the running header. Set the guide switch to false to hide teaching notes. Compile twice with XeLaTeX.",
               "在 main.tex 替換方括號、示例及頁首。關閉提示開關，再用 XeLaTeX 編譯兩次。"))
    one = [
        ('title', '[A short title naming the comparison and setting]' if res else '[The decision, place and time horizon]'),
        t('[Author and affiliation if permitted by the venue]' if res else '[Team code and problem identifier, if requested]'),
        setup,
        g("This is a classroom draft. Check the current author instructions for style, anonymity and disclosures before submitting.",
          "這是課堂草稿。投稿前按當期作者指引核對格式、匿名要求及披露事項。") if res else
        g("This is a classroom draft. Use the current contest brief for required forms, anonymity, page limits and permitted tools.",
          "這是課堂草稿。按當屆賽例核對指定表格、匿名要求、頁數限制及可用工具。"),
        h("Abstract" if res else "Summary"),
        t("[State the question, the data and the comparator. Report an effect with units and uncertainty, then give the narrowest conclusion supported by the evidence.]" if res else
          "[Name the decision maker and the feasible choices. State the method, give the main numerical comparison and recommend an action with a condition that could reverse it.]"),
        g("Write this last. Trace each number to a table cell or calculation. Use the same definition of the outcome throughout.",
          "最後才寫本段。逐一追查數字來源，確保全文使用同一項結果定義。"),
    ]
    if res:
        one.extend([t("Keywords   [Search term, method, setting]"), h("1   Introduction"),
            t("[Explain the practical or theoretical problem. Identify the unit of analysis, the relevant population and the unresolved decision.]"),
            h("2   Related work and contribution"),
            t("[Describe what the closest study established] @src. [Name a condition left open and the comparison or proof that could resolve it.]"),
            g("Check the original article. Separate a replication, an extension and an independent finding. Say what evidence would change your claim.",
              "查閱原文，區分重現、延伸與獨立發現。說明哪些證據會改變你的判斷。")])
    else:
        one.extend([h("1   Problem and tasks"),
            t("[Describe the decision in your own words. Identify who acts, who is affected and which outcome matters.]"),
            t("[Task A]   [Question, measurable target and constraint.]"),
            t("[Task B]   [Alternative conditions and required deliverable.]"),
            h("2   Approach"),
            t("[Explain how the proposed method answers each task. Identify a simpler baseline and describe the evidence used to compare the options.]"),
            g("Match each part of the brief to an answer. Mark any task that the available information cannot resolve.",
              "逐項對照題目與答案。若現有資料不足以回應某一項，請明確指出。")])
    two = [
        h("3   Data and study design" if res else "3   Data and assumptions"),
        t("[Describe observations, units, inclusion rules, missing values, permissions and the separation of training and test cases. Include the data citation.]" if res else
          "[Identify the input, its units, date and origin] @src. [Separate measured values, stipulated limits and assumptions. Justify each assumption.]"),
        g("Record how you grouped repeated observations. Explain why the split tests the intended use." if res else
          "Give a counterexample to the strongest assumption. Identify which recommendation it would affect.",
          "說明重複量度如何分組，以及資料劃分如何配合預期用途。" if res else
          "為影響最大的假設找出一個反例，說明它會影響哪項建議。"),
        h("4   Methods" if res else "4   Model and solution"),
        t("[Define every symbol and index. Derive the model from the stated assumptions and give the range of each input.]"),
        g("Example only. On case i, a and b are the candidate and baseline signed errors in minutes. Subtract observation from prediction. A negative d favours the candidate." if res else
          "Example only. The first four hours are booked. Each batch needs one hour. Up to two cookie batches earn $3 each and three cake batches earn $2 each. V is the best earnings before extra rent, r the hourly rate and h the total hours booked.",
          "示例。第 i 個個案的 a、b 分別是候選及基準方法的有號誤差，以預測減觀測計算，單位為分鐘。d 為負時，候選方法的絕對誤差較小。" if res else
          "示例。已訂四小時，每批需一小時。曲奇最多兩批，每批賺 3 元。蛋糕最多三批，每批賺 2 元。V 為扣額外租金前的最高收益，r 為時租，h 為總時數。"),
        ('eq',),
        t("[Explain the role of Equation @eq. State how you obtained its inputs, which alternatives you considered and how to reproduce the calculation.]"),
        h("5   Validation plan" if res else "5   Checks and validation"),
        t("[Specify the shared test set, primary metric, failure criterion and source of uncertainty. For a theoretical study, state the claim, proof obligations and counterexamples.]" if res else
          "[Show a hand calculation or boundary case, then explain how a separate scenario or observation tests the model in use.]"),
        g("Keep a calculation check distinct from an independent test. Report the cases you excluded and why.",
          "分開記錄算式核對與獨立驗證，列明排除哪些個案及原因。")]
    chart_note = (g("In Word, select the chart and choose Edit Data. Replace the numbers in the table separately, then update both captions and the interpretation.",
                    "在 Word 選取圖表，使用「編輯資料」。另行替換表格中的數字，再更新兩項圖表說明及正文。") if word else
                  g("Edit the table rows and chart values in main.tex separately. Adjust units and axes, then update both captions and the interpretation.",
                    "在 main.tex 分別修改表格列與圖表數值，調整單位及座標軸，再更新兩項圖表說明及正文。"))
    three = [
        h("6   Results"),
        g("All values on this page are classroom examples. Replace them with your own evidence. A reader should be able to recover each result from the stated inputs.",
          "本頁數值全屬課堂示例。請替換成自己的證據，讓讀者可從已交代的輸入重算各項結果。"),
        ('table',), ('fig',), chart_note,
        t("[Use Table @tab to explain one case and Figure @fig to compare the alternatives. Give the difference, units, direction and applicable range.]"),
        g("Check the example. Average absolute error falls from 3 to 2 minutes, but the candidate performs worse on case 2. Three constructed cases cannot establish a population effect." if res else
          "Check the example. Hour five adds $0.50 after rent. Hour six adds no sales and costs $1.50. Check the break-even price under the same order limits.",
          "核對示例。平均絕對誤差由 3 分鐘降至 2 分鐘，但候選方法在個案 2 表現較差。三個構造個案不足以確定母體效應。" if res else
          "核對示例。第五小時扣租後多賺 0.50 元，第六小時沒有額外銷售而須多付 1.50 元。在相同訂單上限下核對收支平衡租金。")]
    four = [
        h("7   Discussion and limitations" if res else "7   Sensitivity and limitations"),
        t("[Compare the finding with the closest prior result. Explain one disagreement, one plausible alternative explanation and one condition under which the finding may fail.]" if res else
          "[Vary one input while holding others fixed. Recompute the plan. State the threshold for a change of action or the range you actually tested.]"),
        g("Identify which claims depend on assumptions or simulations. Retain null, mixed and adverse results. Explain any missing evidence.",
          "指出哪些論點依賴假設或模擬。保留未見改善、結果不一及負面結果，交代證據缺口。"),
        h("8   Conclusion" if res else "8   Recommendations"),
        t("[Answer the research question within the tested scope and name the next check that could change this conclusion.]" if res else
          "[Answer each task. Give the action, the responsible party, the timing and the trigger for reconsideration.]"),
        g("If the venue requires a statement on author contributions, funding, ethics, data or tool use, follow its instructions and report actual practice." if res else
          "Add a letter, memo or appendix only if called for. Check the current contest rules on citations, supporting files and disclosures.",
          "如目標刊物或會議要求報告作者貢獻、經費、倫理、資料或工具使用，請依指引如實填寫。" if res else
          "按題目需要附上信件、備忘錄或附錄。依當屆賽例核對引用、附件與披露事項。"),
        h("Reproducibility"),
        t("[List the input version, permitted access route, code version, environment, command, seed if applicable and one expected check value. Name any restricted material.]"),
        g("Keep a separate record of revisions and responses to reviewers. Remove identifying file names and metadata when anonymous review is required." if res else
          "Ask a teammate to rerun one result from a clean copy. Keep draft history, individual contributions and peer feedback in the team record.",
          "另存修改紀錄及審稿回覆。若採匿名評審，請移除可識別身分的檔名及文件中繼資料。" if res else
          "請隊友用乾淨副本重算一項結果。在團隊紀錄保留初稿、個人貢獻及同伴意見。"),
        h("References"), ('ref', "[Author or organisation]. [Year]. [Title]. [Publication or dataset version]. [DOI or stable URL]."),
        g("Replace the sample entry with a verified source. Match every citation to its entry and follow the required reference style.",
          "以核實過的資料來源替換示例。逐項核對文內引用與書目，並遵守指定的參考文獻格式。")]
    return [one,two,three,four]


def seal(entries):
    data = BytesIO()
    with ZipFile(data,'w',compression=ZIP_DEFLATED) as z:
        for name, blob in entries.items():
            z.writestr(ZipInfo(name,(2026,1,1,0,0,0)),blob,compress_type=ZIP_DEFLATED)
    return data.getvalue()

def xml(node, **attrs):
    elem = OxmlElement(node)
    for key,value in attrs.items():
        elem.set(qn(key.replace('_',':')),str(value))
    return elem

def field(p, inst, cached='1', anchor=None):
    if anchor:
        name,idx=anchor
        p._p.append(xml('w:bookmarkStart',w_id=idx,w_name=name))
    r=p.add_run()
    r._r.append(xml("w:fldChar",w_fldCharType="begin"))
    code=xml("w:instrText")
    code.set('{http://www.w3.org/XML/1998/namespace}space','preserve')
    code.text=f" {inst} "
    r._r.append(code)
    r._r.append(xml("w:fldChar",w_fldCharType="separate"))
    p.add_run(cached)
    p.add_run()._r.append(xml("w:fldChar",w_fldCharType="end"))
    if anchor:
        p._p.append(xml('w:bookmarkEnd',w_id=idx))

labels={'src':('Source',1),'eq':('Equation',2),'tab':('Table',3),'fig':('Figure',4)}
def counter(p,key):
    name,idx=labels[key]
    field(p, f'SEQ {name} \\* ARABIC',anchor=('demo'+name,idx))

def crossref(p,s):
    for chunk in re.split('(@[a-z]+)',s):
        if not chunk.startswith('@'):
            p.add_run(chunk)
            continue
        key=chunk[1:]
        if key=='src':p.add_run('[')
        field(p,'REF demo'+labels[key][0]+r' \h')
        if key=='src':p.add_run(']')

def math(p,res):
    m=xml('m:oMath')
    def mr(s):
        node=xml('m:r')
        text=xml('m:t')
        text.text=s
        node.append(text)
        return node
    def sub(var):
        node=xml('m:sSub')
        for tag,txt in [('m:e',var),('m:sub','i')]:
            part=xml(tag)
            part.append(mr(txt))
            node.append(part)
        return node
    if res:
        for x in [sub('d'),mr('=|'),sub('a'),mr('|−|'),sub('b'),mr('|')]:m.append(x)
    else:
        for x in ['N','(h)','=','V','(h)','−','r','(h−4)']:m.append(mr(x))
    p._p.append(m)

def add_chart(p):
    """A single neutral series. Categories and values are printed directly on the chart."""
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.keep_with_next=True
    p.paragraph_format.space_before=Pt(8)
    chart=ET.fromstring(b'''<w:drawing xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
      xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
      xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart"
      xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
      xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
      <wp:inline distT="0" distB="0" distL="0" distR="0">
      <wp:extent cx="5184000" cy="2376000"/>
      <wp:docPr id="1" name="Editable teaching example" descr="Numerical comparison. Values are given immediately above."/>
      <wp:cNvGraphicFramePr/><a:graphic>
      <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart">
      <c:chart r:id="rIdModelChart"/></a:graphicData></a:graphic></wp:inline></w:drawing>''')
    p.add_run()._r.append(chart)

def embed_chart(document,ex):
    data=BytesIO()
    wb=xlsxwriter.Workbook(data,{'in_memory':True})
    wb.set_properties({'created':STAMP,'author':'','title':'Teaching example'})
    ws=wb.add_worksheet('Data')
    ws.write_row('A1',['Option',ex['axis']])
    for i,(label,y) in enumerate(zip(ex['categories'],ex['values']),1):ws.write_row(i,0,[label,y])
    ws.set_column(0,1,30)
    column=wb.add_chart({'type':'column'})
    yfmt='0.00' if ex['places'] else '0'
    font={'name':'Times New Roman','size':11,'color':'#'+INK}
    n=len(ex['values'])
    column.add_series({'name':['Data',0,1],'categories':['Data',1,0,n,0],'values':['Data',1,1,n,1],
        'fill':{'color':'#'+TEAL},'border':{'none':True},'gap':96,
        'data_labels':{'value':True,'num_format':yfmt,'position':'outside_end','font':font}})
    column.set_legend({'none':True})
    column.set_x_axis({'num_font':font,'major_tick_mark':'none','line':{'color':'#465560'}})
    column.set_y_axis({'name':ex['axis'],'name_font':font,'num_font':font,'min':0,'max':ex['scale'],
        'major_unit':ex['interval'],'major_tick_mark':'none','major_gridlines':{'visible':True,'line':{'color':'#CFD9DD','width':0.5}}})
    for part in (column.set_chartarea,column.set_plotarea):
        part({'border':{'none':True},'fill':{'color':'#FFFFFF'}})
    ws.insert_chart('D2',column)
    wb.close()
    with ZipFile(data) as z: chart=ET.fromstring(z.read('xl/charts/chart1.xml'))
    workbook=BytesIO()
    plain=xlsxwriter.Workbook(workbook,{'in_memory':True})
    plain.set_properties({'created':STAMP,'author':'','title':'Teaching example'})
    sht=plain.add_worksheet('Data')
    sht.write_row('A1',['Option',ex['axis']])
    for i,(label,y) in enumerate(zip(ex['categories'],ex['values']),1):sht.write_row(i,0,[label,y])
    sht.set_column(0,1,30)
    plain.close()
    cns='{http://schemas.openxmlformats.org/drawingml/2006/chart}'
    # Word and Excel use different defaults for omitted chart properties.
    for name in ('catAx','valAx'):
        ax=chart.find('.//'+cns+name)
        ax.insert(2,ET.Element(cns+'delete',val='0'))
    title=chart.find('.//'+cns+'valAx/'+cns+'title')
    ET.SubElement(title,cns+'overlay',val='0')
    labels=chart.find('.//'+cns+'dLbls')
    flag=labels.find(cns+'showVal')
    if labels.find(cns+'dLblPos') is None:
        flag.addprevious(ET.Element(cns+'dLblPos',val='outEnd'))
    flag.addprevious(ET.Element(cns+'showLegendKey',val='0'))
    for name in ['showCatName','showSerName','showPercent','showBubbleSize']:
        ET.SubElement(labels,cns+name,val='0')
    rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
    pns='{http://schemas.openxmlformats.org/package/2006/relationships}'
    ctype='{http://schemas.openxmlformats.org/package/2006/content-types}'
    external=ET.Element(cns+'externalData',{'{'+rel+'}id':'rIdSheet'})
    ET.SubElement(external,cns+'autoUpdate',val='0')
    print_settings=chart.find(cns+'printSettings')
    if print_settings is not None:chart.remove(print_settings)
    chart.append(external)
    def out(el):return ET.tostring(el,encoding='UTF-8',xml_declaration=True,standalone=True)
    with ZipFile(document) as z:pkg={k:z.read(k) for k in z.namelist()}
    pkg['word/charts/chart1.xml']=out(chart)
    pkg['word/embeddings/TeachingData.xlsx']=workbook.getvalue()
    rr=ET.Element(pns+'Relationships',nsmap={None:pns[1:-1]})
    ET.SubElement(rr,pns+'Relationship',Id='rIdSheet',Type=rel+'/package',Target='../embeddings/TeachingData.xlsx')
    pkg['word/charts/_rels/chart1.xml.rels']=out(rr)
    drel='word/_rels/document.xml.rels'
    r=ET.fromstring(pkg[drel])
    ET.SubElement(r,pns+'Relationship',Id="rIdModelChart",Type=rel+'/chart',Target='charts/chart1.xml')
    pkg[drel]=out(r)
    types=ET.fromstring(pkg['[Content_Types].xml'])
    for name,ft in [('word/charts/chart1.xml','drawingml.chart+xml'),('word/embeddings/TeachingData.xlsx','spreadsheetml.sheet')]:
        ET.SubElement(types,ctype+'Override',PartName='/'+name,ContentType='application/vnd.openxmlformats-officedocument.'+ft)
    pkg['[Content_Types].xml']=out(types)
    return seal(pkg)

def word_document(res, ex):
    d=Document()
    sec=d.sections[0]
    sec.page_width=Mm(210)
    sec.page_height=Mm(297)
    sec.left_margin=sec.right_margin=Mm(23)
    sec.top_margin=Mm(21)
    sec.bottom_margin=Mm(22)
    sec.header_distance=sec.footer_distance=Mm(10)
    d.core_properties.author=''
    d.core_properties.title='Research article' if res else 'Competition paper'
    d.core_properties.created=d.core_properties.modified=STAMP
    for name,size,color,bold,pre,post in [('Normal',12,INK,False,0,6),('Title',19,INK,True,0,7),
        ('Heading 1',15,INK,True,10,5),('Tutor Note',10.5,TEAL,False,0,7),('Caption',10.5,NAVY,True,3,5),('Table text',11,INK,False,2,2),
        ('Running',9,NAVY,True,0,0),('Display',14,INK,False,4,8)]:
        s=d.styles[name] if name in d.styles else d.styles.add_style(name,WD_STYLE_TYPE.PARAGRAPH)
        if name!='Normal':s.base_style=d.styles['Normal']
        s.font.name='Times New Roman'
        s.font.size=Pt(size)
        s.font.bold=bold
        s.font.italic=False
        s.font.color.rgb=RGBColor.from_string(color)
        fonts=s.element.get_or_add_rPr().rFonts
        for attr in list(fonts.attrib):
            if 'theme' in attr.lower():del fonts.attrib[attr]
        fonts.set(qn('w:eastAsia'),'Microsoft JhengHei')
        for border in s.element.xpath('./w:pPr/w:pBdr'):border.getparent().remove(border)
        fmt=s.paragraph_format
        fmt.space_before=Pt(pre)
        fmt.space_after=Pt(post)
        fmt.line_spacing=1.10
        fmt.keep_together=True
        fmt.keep_with_next=name in ('Title','Heading 1')
    guide=d.styles['Tutor Note']
    guide.paragraph_format.left_indent=Mm(3)
    guide.paragraph_format.right_indent=Mm(2)
    hp=sec.header.paragraphs[0]
    hp.style='Running'
    hp.add_run(('RESEARCH ARTICLE' if res else 'COMPETITION PAPER')+'     /     CLASSROOM TEMPLATE')
    fp=sec.footer.paragraphs[0]
    fp.style='Running'
    fp.alignment=WD_ALIGN_PARAGRAPH.CENTER
    field(fp,'PAGE')
    for j,section in enumerate(manuscript(res,True)):
        for i,(k,*a) in enumerate(section):
            if k in ('title','heading'):
                p=d.add_paragraph(a[0],'Title' if k=='title' else 'Heading 1')
                if i==0 and j:p.paragraph_format.page_break_before=True
            elif k=='text':crossref(d.add_paragraph(),a[0])
            elif k=='guide':
                p=d.add_paragraph(style='Tutor Note')
                p.add_run(a[0]+'\n'+a[1])
            elif k=='eq':
                p=d.add_paragraph(style='Display')
                p.paragraph_format.tab_stops.add_tab_stop(Mm(55))
                p.paragraph_format.tab_stops.add_tab_stop(Mm(150))
                p.add_run('\t')
                math(p,res)
                p.add_run('\t(')
                counter(p,'eq')
                p.add_run(')')
            elif k=='table':
                p=d.add_paragraph(style='Caption')
                p.paragraph_format.keep_with_next=True
                p.add_run('Table ')
                counter(p,'tab')
                p.add_run('.  '+ex['caption'])
                table=d.add_table(rows=4,cols=4)
                table.autofit=False
                widths=[28,42,46,48]
                for col,mm in zip(table.columns,widths):col.width=Mm(mm)
                border=xml('w:tblBorders')
                for direction in ['top','bottom','insideH']:
                    border.append(xml('w:'+direction,w_val='single',w_sz='5',w_color='D5DEE0'))
                table._tbl.tblPr.append(border)
                for ri,entries in enumerate([ex['header'],*ex['rows']]):
                    row=table.rows[ri]
                    row._tr.get_or_add_trPr().append(xml('w:cantSplit'))
                    if not ri:row._tr.get_or_add_trPr().append(xml('w:tblHeader'))
                    for ci,value in enumerate(entries):
                        cell=row.cells[ci]
                        cell.width=Mm(widths[ci])
                        cell._tc.get_or_add_tcPr().append(xml('w:shd',w_fill=NAVY if not ri else 'F0F5F5' if ri==2 else 'FFFFFF'))
                        p=cell.paragraphs[0]
                        p.style='Table text'
                        if ci:p.alignment=WD_ALIGN_PARAGRAPH.RIGHT
                        r=p.add_run(value)
                        if not ri:
                            r.bold=True
                            r.font.color.rgb=RGBColor.from_string('FFFFFF')
            elif k=='fig':
                add_chart(d.add_paragraph())
                p=d.add_paragraph(style='Caption')
                p.add_run('Figure ')
                counter(p,'fig')
                p.add_run('.  '+ex['figcap'])
            elif k=='ref':
                p=d.add_paragraph()
                p.add_run('[')
                counter(p,'src')
                p.add_run(']  '+a[0])
    buf=BytesIO()
    d.save(buf)
    return embed_chart(buf,ex)


TEX = r"""% !TeX program = xelatex
% Replace every example, including the chart, table and reference.
\documentclass[11pt,a4paper]{article}
\usepackage[margin=23mm,headheight=14pt,headsep=7mm,footskip=12mm]{geometry}
\usepackage{fontspec,xeCJK}
% TeX Live fonts, loaded by filename so no local desktop fonts are required.
\setmainfont{texgyretermes-regular.otf}[BoldFont=texgyretermes-bold.otf,
  ItalicFont=texgyretermes-italic.otf,BoldItalicFont=texgyretermes-bolditalic.otf]
\setCJKmainfont[BoldFont=bkai00mp.ttf]{bsmi00lp.ttf}
\usepackage{amsmath,booktabs,tabularx,caption,xcolor,fancyhdr,pgfplots}
\pgfplotsset{compat=1.18}
\usepackage[hidelinks]{hyperref}
\definecolor{ink}{HTML}{172333}
\definecolor{sea}{HTML}{00655C}
\definecolor{navy}{HTML}{213B54}
\newif\ifguide
\guidetrue % Set to \guidefalse to hide bilingual notes and allow page reflow.
\newcommand{\tutor}[2]{\ifguide
  \par\begingroup\small\color{sea}\leftskip=3mm\rightskip=2mm
  #1\par\nobreak\parskip=3pt #2\par\endgroup\fi}
\newcommand{\draftpage}{\ifguide\clearpage\fi}
\pagestyle{fancy}
\fancyhf{}
\newcommand{\runningtitle}{@@TITLE@@}
\fancyhead[L]{\footnotesize\bfseries\color{navy}\runningtitle}
\fancyfoot[C]{\footnotesize\thepage}
\renewcommand{\headrulewidth}{0pt}
\setlength{\parindent}{0pt}
\setlength{\parskip}{7pt}
\setlength{\emergencystretch}{1em}
\captionsetup{font=small,labelfont=bf,singlelinecheck=false,justification=raggedright}
\setlength{\abovedisplayskip}{5pt}
\setlength{\belowdisplayskip}{6pt}
\newcommand{\topic}[1]{\par\addvspace{13pt}{\large\bfseries #1\par}\nopagebreak}
\begin{document}
\color{ink}
"""

def esc(s):
    tokens={'$':r'\$', '&':r'\&','#':r'\#','%':r'\%','_':r'\_',
            '@eq':r'\ref{eq:main}', '@tab':r'\ref{tab:main}',
            '@fig':r'\ref{fig:main}', '@src':r'\cite{source}'}
    return re.sub(r'@[a-z]+|[$&#%_]',lambda m:tokens[m.group()],s)

def tex_document(res,ex):
    text=[TEX.replace('@@TITLE@@',('RESEARCH ARTICLE' if res else 'COMPETITION PAPER')+r'\ifguide\quad / \quad CLASSROOM TEMPLATE\fi')]
    for i,section in enumerate(manuscript(res,False)):
        if i:text.append(r'\draftpage')
        for k,*parts in section:
            if k=='title':text.append(r'{\LARGE\bfseries '+esc(parts[0])+r'\par}')
            elif k=='heading' and parts[0]!='References':
                title=re.sub(r'^\d+   ',lambda m:m[0].strip()+r'\quad ',parts[0])
                text.append(r'\topic{'+title+'}')
            elif k=='text':text.append(r'\noindent '+esc(parts[0])+r'\par')
            elif k=='guide':text.append(r'\tutor{'+esc(parts[0])+'}{'+esc(parts[1])+'}')
            elif k=='eq':
                text.extend([r'\begin{equation}\label{eq:main}',
                    r'd_i = |a_i|-|b_i|' if res else r'N(h) = V(h)-r(h-4)', r'\end{equation}'])
            elif k=='table':
                text.extend([r'% Replace the table and chart together. This table does not update the chart automatically.',
                    r'\begingroup\captionof{table}{'+esc(ex['caption'])+r'}\label{tab:main}\endgroup',
                    r'\begingroup\renewcommand{\arraystretch}{1.20}',
                    r'\begin{tabular*}{\linewidth}{@{\extracolsep{\fill}}lrrr@{}}\toprule',
                    ' & '.join(r'\textbf{'+esc(v)+'}' for v in ex['header'])+r'\\\midrule'])
                text.extend(' & '.join('$'+s+'$' for s in row)+r'\\' for row in ex['rows'])
                text.append(r'\bottomrule\end{tabular*}\endgroup\par')
            elif k=='fig':
                text.extend([r'\begin{center}\begin{tikzpicture}',
                    r'\begin{axis}[ybar, width=0.85\linewidth, height=58mm, bar width=14mm,',
                    r'axis lines*=left, tick style={draw=none},tick label style={font=\small},',
                    r'axis line style={draw=navy}, ymajorgrids, grid style={black!15},',
                    r'ymin=0, ymax='+str(ex['scale'])+', ytick distance='+str(ex['interval'])+',',
                    r'ylabel={'+esc(ex['axis'])+'}, enlarge x limits=0.35,',
                    r'xtick=data, xticklabels={'+','.join(ex['categories'])+'},',
                    r'nodes near coords, every node near coord/.append style={color=ink,font=\small},',
                    r'/pgf/number format/.cd,fixed,fixed zerofill,precision='+str(ex['places'])+']',
                    r'\addplot[draw=none,fill=sea] coordinates {'
                    + ' '.join(f'({j+1},{v})' for j,v in enumerate(ex['values']))+'};',
                    r'\end{axis}\end{tikzpicture}\end{center}',
                    r'\begingroup\captionof{figure}{'+esc(ex['figcap'])+r'}\label{fig:main}\endgroup'])
            elif k=='ref':
                text.extend([r'\begin{thebibliography}{9}',r'\bibitem{source} {'+esc(parts[0])+'}',r'\end{thebibliography}'])
    text.append(r'\end{document}')
    return '\n'.join(text)+'\n'

README = r"""Classroom paper template / 課堂論文範本

Upload this ZIP as a new Overleaf project. Select XeLaTeX and main.tex.
For a local build, install full TeX Live and run xelatex main.tex twice.
在 Overleaf 以此 ZIP 建立專案，選 XeLaTeX 及 main.tex。
本機請使用完整 TeX Live，執行 xelatex main.tex 兩次。

1. Work on a copy. Replace all bracketed fields, the running title, equation,
   numerical example, reference, data source and every example caption.
   另存副本，替換方括號、頁首、公式、示例數值、資料來源、書目及所有圖表說明。
2. Update both the table rows and the chart values in main.tex. Set the units,
   axis range and precision. A classroom calculation is not empirical evidence.
   分別更新表格及圖表，檢查單位、座標範圍及精度。課堂算例不能當作實測證據。
3. Change \guidetrue to \guidefalse in the preamble. This hides bilingual
   guidance and lets the paper flow. The illustration and prompts still need
   to be replaced. Compile twice to update the labels and bibliography.
   在導言區將 \guidetrue 改為 \guidefalse，隱藏雙語提示並讓正文自動分頁。
   仍要替換示例及提示文字。編譯兩次以更新交叉引用與參考文獻。
4. Follow the actual contest or venue instructions for identifiers, format,
   disclosure and submission. This teaching layout is not an official form.
   本範本用於教學。識別資料、格式、披露及提交方式均依當期官方指引。
"""

def compile_tex(base,filename):
    env={**os.environ,'SOURCE_DATE_EPOCH':'1767225600','FORCE_SOURCE_DATE':'1'}
    for turn in [1,2]:
        proc=subprocess.run(['xelatex','-no-shell-escape','-interaction=nonstopmode','-halt-on-error',
                             '-file-line-error',filename+'.tex'],cwd=base,stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT,env=env,timeout=160)
        (base/f"{filename}-{turn}.console").write_bytes(proc.stdout)
        if proc.returncode:
            raise RuntimeError(proc.stdout.decode('utf8','replace')[-1300:])
    bad=[line for line in (base/(filename+'.log')).read_text(encoding='utf8',errors='replace').splitlines()
         if re.search('Overfull|Missing character|undefined|multiply defined|LaTeX Font Warning|LaTeX Error|Rerun to',line)]
    if bad:raise RuntimeError(bad)
    pdf=base/(filename+'.pdf')
    data=subprocess.check_output(['pdftotext','-enc','UTF-8',str(pdf),'-'],stderr=subprocess.DEVNULL)
    pages=data.decode().strip().split('\f')
    assert all(page.strip() for page in pages)
    assert '??' not in data.decode()
    if filename=='main':
        assert len(pages)==4,(len(pages),[x[:60] for x in pages])
    return pdf

def make(name,work):
    res=name=="research"
    out=Path(tempfile.mkdtemp(prefix=name+'-',dir=work))
    print(name, out,flush=True)
    ex=exhibition(res)
    doc=out/(name+'.docx')
    doc.write_bytes(word_document(res,ex))
    with ZipFile(doc) as z:
        assert z.testzip() is None
        docxml=z.read('word/document.xml')
        assert b'REF demoFigure' in docxml and b'<m:oMath>' in docxml
        assert b'c:externalData' in z.read('word/charts/chart1.xml')
    assert len(Document(doc).tables)==1
    tex=tex_document(res,ex)
    archive=out/(name+'-overleaf.zip')
    archive.write_bytes(seal({'main.tex':tex,'README.txt':README}))
    clean=out/'unpacked'
    with ZipFile(archive) as zip_file:zip_file.extractall(clean)
    pdf=compile_tex(clean,'main')
    (clean/'noguide.tex').write_text(tex.replace(r'\guidetrue',r'\guidefalse'),encoding='utf8')
    compile_tex(clean,'noguide')
    PUBLIC.mkdir(parents=True,exist_ok=True)
    for source in (archive,doc):shutil.copyfile(source,PUBLIC/source.name)
    shutil.copyfile(pdf,PUBLIC/(name+'.pdf'))
    print(name,"ready",flush=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--work',type=Path,default=ROOT.parent/'modeling-writing-qa'/'templates')
    parser.add_argument('--only',choices=['competition','research'])
    args=parser.parse_args()
    args.work.mkdir(exist_ok=True,parents=True)
    for kind in [args.only] if args.only else ['competition','research']:
        make(kind,args.work)
