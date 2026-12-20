"""Check the published Jupyter download against the individual student files."""
from pathlib import Path, PurePosixPath
from zipfile import ZipFile
from hashlib import sha256
import json
import re

if not __debug__:
    raise RuntimeError('Run without -O to enable checks')
root = Path(__file__).resolve().parents[1]
assets = root / 'public' / 'foundation'
archive = assets / 'modeling-notebooks.zip'
assert archive.read_bytes() == (root / 'dist' / 'foundation' / archive.name).read_bytes()
labs = {}
for path in assets.rglob('*.ipynb'):
    raw = path.read_bytes()
    doc = json.loads(raw)
    unit = doc['metadata']['modeling']['unit'] if path.parent.name == 'practice' else path.parent.name
    name = unit + '/' + path.name
    assert re.fullmatch(r'start|\d+\.\d+', unit) and name not in labs, name
    assert all(not c.get('outputs') and c.get('execution_count') is None for c in doc['cells']), name
    labs[name] = raw
with ZipFile(archive) as z:
    names = z.namelist()
    assert len(names) == len(set(names)) and set(names) == set(labs) | {'00-START.md'}
    for name, raw in labs.items():
        assert PurePosixPath(name).name and z.read(name) == raw, name
    guide = z.read('00-START.md').decode('utf-8')
    links = re.findall(r'\]\(([^)\n]+)\)', guide)
    assert set(links) == set(labs) and 'start/guided-start.ipynb' in labs
    assert not re.search(r'https?:|file:|modeling-class-ops|[A-Za-z]:\\|teacher|answer key|教師|詳解', guide, re.I)
page = (root / 'dist' / 'core' / 'index.html').read_text(encoding='utf-8')
assert 'foundation/modeling-notebooks.zip' in page and f'下載 {len(labs)} 份實驗' in page
print(len(labs), 'clean notebooks and guide links checked', sha256(archive.read_bytes()).hexdigest())
import runpy
runpy.run_path(str(root/'scripts/chapter-notebooks.py'))
chapters = assets/'foundation-notebooks.zip'
assert chapters.read_bytes() == (root/'dist/foundation'/chapters.name).read_bytes()
assert 'foundation/foundation-notebooks.zip' in page
