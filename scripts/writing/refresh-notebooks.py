"""Refresh chapter 13 in both student bundles, keeping the original guide and all other units."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import subprocess
import sys
import json

root = Path(__file__).resolve().parents[2]
assets = root/'public'/'foundation'
archive = assets/'modeling-notebooks.zip'
with ZipFile(archive) as src:
    entries = {file:src.read(file) for file in src.namelist()}
for uid in ('13.2', '13.3'):
    key = f'{uid}/guided-{uid}.ipynb'
    assert key in entries
    entries[key] = (assets/key).read_bytes()
    doc = json.loads(entries[key])
    assert all(not c.get('outputs') and c.get('execution_count') is None for c in doc['cells'])
    assert b'complete personal draft' not in entries[key]
chapter = json.loads((root/'src/data/foundation-map.json').read_text(encoding='utf-8-sig'))['chapters'][12]
guide = entries['00-START.md'].decode()
entries['00-START.md'] = '\n'.join('## 13　'+' · '.join(chapter['title']) if s.startswith('## 13　') else s for s in guide.split('\n')).encode()
assert '完整個人論文' not in entries['00-START.md'].decode()
tmp = archive.with_suffix('.tmp')
with ZipFile(tmp, 'w') as out:
    for name, data in sorted(entries.items()):
        out.writestr(ZipInfo(name), data, compress_type=ZIP_DEFLATED)
with ZipFile(tmp) as z:
    assert all(z.read(n)==raw for n,raw in entries.items())
tmp.replace(archive)
subprocess.run([sys.executable, str(root/'scripts'/'chapter-notebooks.py'), '--write'],check=True)
