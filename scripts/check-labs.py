"""Re-run released student notebooks in clean temporary directories. Never save outputs."""
import asyncio
import hashlib
import json
import os
import platform
from importlib.metadata import version
from pathlib import Path
import sys
import tempfile

import nbformat
from nbclient import NotebookClient

root = Path(__file__).resolve().parents[1]
labs = root / 'public' / 'foundation'
practice = labs / 'practice'
parents = {t['id']:t['unit'] for p in (root/'src/data/practice').glob('*.json')
           for t in json.loads(p.read_bytes()) if not t['parent']}
colors = json.loads((root/'src/data/colors.json').read_bytes())

async def check(uid):
    extra = uid in parents
    path = practice / (uid + '.ipynb') if extra else labs / uid / ('guided-' + uid + '.ipynb')
    raw = path.read_bytes()
    if not extra:
        info = json.loads((path.parent / 'notebook.json').read_bytes())
        assert hashlib.sha256(raw).hexdigest() == info['sha256'], uid
    doc = nbformat.reads(raw.decode('utf8'), as_version=4)
    nbformat.validate(doc)
    if extra:
        meta = doc.metadata.modeling
        assert meta.exercise == uid and meta.unit == parents[uid], uid
        chapter = int(meta.unit.split('.')[0])
        assert meta.swatches == colors[chapter-1][2].split(), uid
    code = [c for c in doc.cells if c.cell_type == 'code']
    assert code and all(not c.outputs and c.execution_count is None for c in code), uid
    with tempfile.TemporaryDirectory(prefix='lab-') as tmp:
        client = NotebookClient(doc, timeout=100, kernel_name='python3', allow_errors=False,
                                resources={'metadata': {'path': tmp}}, record_timing=False)
        await client.async_execute()
    assert [c.execution_count for c in code] == list(range(1, len(code)+1)), uid
    assert not any(o.output_type == 'error' for c in code for o in c.outputs), uid
    images = [o for c in code for o in c.outputs if 'image/png' in o.get('data', {})]
    assert images, uid
    assert raw == path.read_bytes(), uid
    print('Notebook SHA256', uid, hashlib.sha256(raw).hexdigest(), flush=True)
    print(uid, len(code), 'code cells,', len(images), 'plots', flush=True)
    return len(code)

if __name__=='__main__':
    if not __debug__:
        raise RuntimeError('Validation requires assertions')
    packages = ['nbclient', 'nbformat', 'ipykernel', 'matplotlib', 'numpy']
    print('Runner', json.dumps(dict(python=platform.python_version(), system=platform.system(),
          libraries={pkg:version(pkg) for pkg in packages}), sort_keys=True), flush=True)
    os.environ.setdefault('PYDEVD_DISABLE_FILE_VALIDATION','1')
    units = ['start'] + [l['id'] for p in sorted((root/'src/data/foundation').glob('??.json'))
                         for l in json.loads(p.read_bytes())]
    for path in sorted(practice.glob('*.ipynb')):
        assert path.stem in parents and parents[path.stem] in units, path
        units.append(path.stem)
    if sys.argv[1:]:
        assert set(sys.argv[1:]) <= set(units)
        units = sys.argv[1:]
    count = 0
    for uid in units:
        with asyncio.Runner(loop_factory=asyncio.SelectorEventLoop if os.name=='nt' else None) as loop:
            count += loop.run(check(uid))
    print(len(units), 'notebooks,', count, 'code cells verified')
