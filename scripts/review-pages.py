"""Build task -> PDF page links from the two public review editions (requires pdftotext)."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import re
import subprocess

root = Path(__file__).resolve().parents[1]
units = [lesson for source in sorted((root/'src/data/foundation').glob('*.json'))
         for lesson in json.loads(source.read_text(encoding='utf-8-sig'))]


def locate(lesson):
    key = lesson['id']
    tasks = [f'{key}-{i+1}-{t}' for i in range(len(lesson['concepts']))
             for t in ('now', 'repair', 'later', 'stretch')] + [key+'-capstone']
    index = {task: [] for task in tasks}
    for language in ('zh', 'en'):
        pdf = root/'public/notes-files'/f'{language}-study'/f'core-{key}.pdf'
        content = subprocess.check_output(['pdftotext', '-layout', str(pdf), '-']).decode()
        pages = [re.sub(r'\s+', '', p) for p in content.split('\f')]
        for task in tasks:
            hits = [i+1 for i, page in enumerate(pages) if task in page]
            if len(hits) != 1:
                raise ValueError((pdf.name, language, task, hits))
            index[task].append(hits[0])
    return index


with ThreadPoolExecutor(max_workers=4) as pool:
    entries = {k:v for index in pool.map(locate, units) for k,v in index.items()}
target = root/'src/data/review-pages.json'
target.write_text('{\n' + ',\n'.join(f'  "{k}": {v}' for k,v in entries.items()) + '\n}\n', encoding='utf8')
print(len(entries), 'exercise IDs in both public editions')
